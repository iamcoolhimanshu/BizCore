package com.codewithhimanshu.partnerportal.service;

import com.codewithhimanshu.config.EmailService;
import com.codewithhimanshu.meeting.entity.VideoMeeting_t;
import com.codewithhimanshu.meeting.repository.VideoMeetingRepository;
import com.codewithhimanshu.partnerportal.entity.PartnerCredential_t;
import com.codewithhimanshu.partnerportal.repository.PartnerCredentialRepository;
import com.codewithhimanshu.users.service1.AppUserServiceImpl;
import lombok.extern.slf4j.Slf4j;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.mail.javamail.JavaMailSender;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import javax.crypto.Cipher;
import javax.crypto.spec.IvParameterSpec;
import javax.crypto.spec.SecretKeySpec;
import java.nio.charset.StandardCharsets;
import java.time.LocalDateTime;
import java.time.format.DateTimeFormatter;
import java.util.*;

@Slf4j
@Service
public class PartnerPortalService {

	// ── AES-128 CBC encryption ───────────────────────────────────────────
	// Key + IV come from application.properties; fall back to defaults if missing.
	private static final String AES_ALGORITHM = "AES/CBC/PKCS5Padding";

	@Value("${partner.portal.enc.key:RealNet@Secure16}") // exactly 16 chars
	private String encKey;

	@Value("${partner.portal.enc.iv:RealNetIV@123456}") // exactly 16 chars
	private String encIv;

	@Autowired
	private PartnerCredentialRepository repo;
	@Autowired
	private AppUserServiceImpl appUserService;
	@Autowired
	private EmailService emailService;
	@Autowired
	private VideoMeetingRepository videoMeetingRepo;
	@Autowired
	private JavaMailSender mailSender;

	private SecretKeySpec keySpec() {
		byte[] key = encKey.getBytes(StandardCharsets.UTF_8);
		return new SecretKeySpec(Arrays.copyOf(key, 16), "AES");
	}

	private IvParameterSpec ivSpec() {
		byte[] iv = encIv.getBytes(StandardCharsets.UTF_8);
		return new IvParameterSpec(Arrays.copyOf(iv, 16));
	}

	public String encrypt(String plainText) {
		if (plainText == null || plainText.isBlank())
			return null;
		try {
			Cipher cipher = Cipher.getInstance(AES_ALGORITHM);
			cipher.init(Cipher.ENCRYPT_MODE, keySpec(), ivSpec());
			byte[] encrypted = cipher.doFinal(plainText.getBytes(StandardCharsets.UTF_8));
			return Base64.getEncoder().encodeToString(encrypted);
		} catch (Exception e) {
			log.error("Encryption failed", e);
			return null;
		}
	}

	public String decrypt(String cipherText) {
		if (cipherText == null || cipherText.isBlank())
			return null;
		try {
			Cipher cipher = Cipher.getInstance(AES_ALGORITHM);
			cipher.init(Cipher.DECRYPT_MODE, keySpec(), ivSpec());
			byte[] decoded = Base64.getDecoder().decode(cipherText);
			return new String(cipher.doFinal(decoded), StandardCharsets.UTF_8);
		} catch (Exception e) {
			log.error("Decryption failed", e);
			return null;
		}
	}

	@Transactional
	public PartnerCredential_t saveCredential(PartnerCredential_t incoming) {
		Long accountId = appUserService.getLoggedInUserAccountId();
		Long userId = appUserService.getLoggedInUserId();

		// Look for existing active credential for same platform
		Optional<PartnerCredential_t> existing = repo.findByAccountIdAndUserIdAndPlatformKeyAndIsActiveTrue(accountId,
				userId, incoming.getPlatformKey());

		PartnerCredential_t cred = existing.orElse(new PartnerCredential_t());

		cred.setAccountId(accountId);
		cred.setUserId(userId);
		cred.setPlatformKey(incoming.getPlatformKey());
		cred.setPlatformName(incoming.getPlatformName());
		cred.setCustomName(incoming.getCustomName());
		cred.setPortalUrl(incoming.getPortalUrl());
		cred.setUsername(incoming.getUsername());
		cred.setEmail(incoming.getEmail());
		cred.setNotes(incoming.getNotes());
		cred.setSsoEnabled(incoming.getSsoEnabled() != null && incoming.getSsoEnabled());
		cred.setAutoLogin(incoming.getAutoLogin() != null && incoming.getAutoLogin());
		cred.setIsConnected(true);
		cred.setIsActive(true);
		cred.setAccountIdExt(incoming.getAccountIdExt());

		// Encrypt sensitive fields — only update if frontend sent a non-empty value
		if (incoming.getPasswordEnc() != null && !incoming.getPasswordEnc().isBlank())
			cred.setPasswordEnc(encrypt(incoming.getPasswordEnc()));

		if (incoming.getApiKeyEnc() != null && !incoming.getApiKeyEnc().isBlank())
			cred.setApiKeyEnc(encrypt(incoming.getApiKeyEnc()));

		if (incoming.getApiSecretEnc() != null && !incoming.getApiSecretEnc().isBlank())
			cred.setApiSecretEnc(encrypt(incoming.getApiSecretEnc()));

		PartnerCredential_t saved = repo.save(cred);
		log.info("Partner credential saved: user={} platform={}", userId, saved.getPlatformKey());
		return sanitize(saved);
	}

	/** All credentials for logged-in user (passwords masked) */
	public List<PartnerCredential_t> getMyCredentials() {
		Long accountId = appUserService.getLoggedInUserAccountId();
		Long userId = appUserService.getLoggedInUserId();
		List<PartnerCredential_t> list = repo.findByAccountIdAndUserIdAndIsActiveTrue(accountId, userId);
		list.forEach(this::sanitize);
		return list;
	}

	/** Get one credential with decrypted fields (for SSO launch only) */
	public Map<String, String> getDecryptedCredential(Long id) {
		Long accountId = appUserService.getLoggedInUserAccountId();
		Long userId = appUserService.getLoggedInUserId();

		PartnerCredential_t c = repo.findById(id)
				.filter(cr -> cr.getAccountId().equals(accountId) && cr.getUserId().equals(userId))
				.orElseThrow(() -> new RuntimeException("Credential not found or access denied"));

		// Record last login timestamp
		c.setLastLoginAt(LocalDateTime.now());
		repo.save(c);

		Map<String, String> result = new HashMap<>();
		result.put("platformKey", c.getPlatformKey());
		result.put("platformName", c.getPlatformName());
		result.put("portalUrl", c.getPortalUrl());
		result.put("email", c.getEmail());
		result.put("username", c.getUsername());
		result.put("password", decrypt(c.getPasswordEnc()));
		result.put("apiKey", decrypt(c.getApiKeyEnc()));
		result.put("apiSecret", decrypt(c.getApiSecretEnc()));
		result.put("accountIdExt", c.getAccountIdExt());
		return result;
	}

	/** Soft-delete */
	@Transactional
	public void deleteCredential(Long id) {
		Long accountId = appUserService.getLoggedInUserAccountId();
		Long userId = appUserService.getLoggedInUserId();
		repo.findById(id).filter(c -> c.getAccountId().equals(accountId) && c.getUserId().equals(userId))
				.ifPresent(c -> {
					c.setIsActive(false);
					c.setIsConnected(false);
					repo.save(c);
				});
	}

	/** Wipe all credentials for user */
	@Transactional
	public void deleteAllMyCredentials() {
		Long accountId = appUserService.getLoggedInUserAccountId();
		Long userId = appUserService.getLoggedInUserId();
		List<PartnerCredential_t> list = repo.findByAccountIdAndUserIdAndIsActiveTrue(accountId, userId);
		list.forEach(c -> {
			c.setIsActive(false);
			c.setIsConnected(false);
		});
		repo.saveAll(list);
	}

	public void sendMeetingEmailWithAttachments(Integer meetingId, String to, String subject, String body,
			String emailType, List<org.springframework.web.multipart.MultipartFile> attachments) {

		VideoMeeting_t meeting = videoMeetingRepo.findById(meetingId).orElse(null);

		String finalBody = (body != null && !body.isBlank()) ? body
				: (meeting != null ? buildEmailBody(meeting, emailType) : "");
		String finalSubject = (subject != null && !subject.isBlank()) ? subject
				: (meeting != null ? buildEmailSubject(meeting, emailType) : "Meeting Email");

		try {
			if (attachments == null || attachments.isEmpty()) {
				// plain email — no attachments
				emailService.sendEmailWithAttachment(to, finalSubject, finalBody);
			} else {
				// email with file attachments via MimeMessage
				javax.mail.internet.MimeMessage msg = mailSender.createMimeMessage();
				org.springframework.mail.javamail.MimeMessageHelper helper = new org.springframework.mail.javamail.MimeMessageHelper(
						msg, true, "UTF-8");
				helper.setTo(to);
				helper.setSubject(finalSubject);
				helper.setText(finalBody, false); // false = plain text; set true for HTML
				for (org.springframework.web.multipart.MultipartFile file : attachments) {
					if (file != null && !file.isEmpty()) {
						helper.addAttachment(
								file.getOriginalFilename() != null ? file.getOriginalFilename() : "attachment",
								new org.springframework.core.io.ByteArrayResource(file.getBytes()));
					}
				}
				mailSender.send(msg);
			}
			log.info("Meeting email sent: meetingId={} type={} to={} attachments={}", meetingId, emailType, to,
					attachments != null ? attachments.size() : 0);
		} catch (Exception e) {
			log.error("Failed to send meeting email: meetingId={} to={} error={}", meetingId, to, e.getMessage());
			throw new RuntimeException("Email send failed: " + e.getMessage(), e);
		}
	}

	public void sendMeetingEmail(Integer meetingId, String to, String subject, String body, String emailType) {
		sendMeetingEmailWithAttachments(meetingId, to, subject, body, emailType, null);
	}

	private String buildEmailBody(VideoMeeting_t m, String emailType) {
		String title = m.getMeetingTitle() != null ? m.getMeetingTitle() : "the meeting";
		String date = m.getMeetingDate() != null
				? m.getMeetingDate().format(DateTimeFormatter.ofPattern("EEEE, dd MMMM yyyy"))
				: "";
		String time = m.getStartTime() != null ? m.getStartTime().format(DateTimeFormatter.ofPattern("hh:mm a")) : "";
		String link = m.getMeetingLink() != null ? m.getMeetingLink() : "";
		String platform = m.getPlatform() != null ? m.getPlatform() : "Video";

		switch (emailType == null ? "invite" : emailType) {
		case "reminder":
			return String.format(
					"Dear Participant,\n\nThis is a friendly reminder about \"%s\".\n\n"
							+ "📅 Date: %s\n⏰ Time: %s\n💻 Platform: %s%s\n\n"
							+ "Please be ready a few minutes early.\n\nBest regards",
					title, date, time, platform, link.isBlank() ? "" : "\n🔗 Join Link: " + link);

		case "won":
			return String.format(
					"Dear Team,\n\n🎉🏆 We are thrilled to announce that the deal discussed in \"%s\" has been WON!\n\n"
							+ "Thank you for your outstanding efforts. Let's keep up the momentum!\n\nBest regards",
					title);

		case "followup":
			return String.format("Dear Participant,\n\nThank you for attending \"%s\" on %s.\n\n"
					+ "Key Takeaways & Next Steps:\n• [Action Item 1]\n• [Action Item 2]\n• [Next Meeting: TBD]\n\n"
					+ "Please reach out if you have questions.\n\nBest regards", title, date);

		case "cancel":
			return String.format(
					"Dear Participant,\n\nWe regret to inform you that \"%s\" scheduled for %s has been cancelled.\n\n"
							+ "We apologise for any inconvenience and will reach out to reschedule.\n\nBest regards",
					title, date);

		default: // invite
			return String.format(
					"Dear Participant,\n\nYou are cordially invited to \"%s\".\n\n"
							+ "📅 Date: %s\n⏰ Time: %s\n💻 Platform: %s%s\n\n"
							+ "Please confirm your attendance. Looking forward to connecting with you!\n\nBest regards",
					title, date, time, platform, link.isBlank() ? "" : "\n🔗 Join Link: " + link);
		}
	}

	private String buildEmailSubject(VideoMeeting_t m, String emailType) {
		String title = m.getMeetingTitle() != null ? m.getMeetingTitle() : "Meeting";
		String date = m.getMeetingDate() != null
				? " — " + m.getMeetingDate().format(DateTimeFormatter.ofPattern("dd MMM yyyy"))
				: "";
		switch (emailType == null ? "invite" : emailType) {
		case "reminder":
			return "Reminder: " + title + date;
		case "won":
			return "🏆 Deal Won! — " + title;
		case "followup":
			return "Follow-up: " + title;
		case "cancel":
			return "Cancellation Notice: " + title;
		default:
			return "Meeting Invitation: " + title + date;
		}
	}

	private PartnerCredential_t sanitize(PartnerCredential_t c) {
		c.setPasswordEnc("••••••••");
		c.setApiKeyEnc(c.getApiKeyEnc() != null
				? "****" + c.getApiKeyEnc().substring(Math.max(0, c.getApiKeyEnc().length() - 4))
				: null);
		c.setApiSecretEnc(null);
		return c;
	}
}