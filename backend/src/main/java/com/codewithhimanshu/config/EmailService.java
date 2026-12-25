package com.codewithhimanshu.config;

import java.io.IOException;
import java.nio.charset.StandardCharsets;
import java.util.Date;
import java.util.Properties;

import javax.activation.DataSource;
import javax.mail.MessagingException;
import javax.mail.internet.MimeMessage;
import javax.mail.util.ByteArrayDataSource;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.mail.MailException;
import org.springframework.mail.SimpleMailMessage;
import org.springframework.mail.javamail.JavaMailSender;
import org.springframework.mail.javamail.JavaMailSenderImpl;
import org.springframework.mail.javamail.MimeMessageHelper;
import org.springframework.stereotype.Service;

import com.codewithhimanshu.users.entity1.AppUser;
import com.codewithhimanshu.users.service1.AppUserServiceImpl;

import lombok.extern.slf4j.Slf4j;

@Slf4j
@Service
public class EmailService {

	@Autowired(required = false)
	private JavaMailSender defaultMailSender;

	@Autowired(required = false)
	private AppUserServiceImpl userService;

	@Autowired(required = false)
	private com.codewithhimanshu.users.repository1.AppUserRepository appUserRepo;

	private volatile AppUser cachedSmtpUser;

	/**
	 * Dynamically builds a JavaMailSender for the given AppUser's SMTP settings.
	 */
	public JavaMailSender buildSender(AppUser user) {
		if (user == null || user.getMailSmtpHost() == null || user.getMailSmtpHost().isBlank()
				|| user.getMailSmtpUsername() == null || user.getMailSmtpUsername().isBlank()) {
			return defaultMailSender;
		}

		JavaMailSenderImpl sender = new JavaMailSenderImpl();
		sender.setHost(user.getMailSmtpHost().trim());

		int port = 587;
		try {
			if (user.getMailSmtpPort() != null && !user.getMailSmtpPort().isBlank()) {
				port = Integer.parseInt(user.getMailSmtpPort().trim());
			}
		} catch (Exception ignored) {
		}
		sender.setPort(port);
		sender.setUsername(user.getMailSmtpUsername().trim());

		String pass = user.getMailSmtpPassword();
		if (pass != null) {
			pass = pass.trim();
			if ("smtp.gmail.com".equalsIgnoreCase(user.getMailSmtpHost())
					|| (user.getMailSmtpUsername() != null && user.getMailSmtpUsername().endsWith("@gmail.com"))
					|| pass.contains(" ")) {
				pass = pass.replaceAll("\\s+", "");
			}
		}
		sender.setPassword(pass);

		Properties props = sender.getJavaMailProperties();
		props.put("mail.transport.protocol", "smtp");
		props.put("mail.smtp.auth", "true");
		props.put("mail.smtp.connectiontimeout", "10000");
		props.put("mail.smtp.timeout", "10000");
		props.put("mail.smtp.writetimeout", "10000");

		String encryption = user.getMailSmtpEncryption() != null ? user.getMailSmtpEncryption().trim() : "TLS";
		if ("SSL".equalsIgnoreCase(encryption) || port == 465) {
			props.put("mail.smtp.ssl.enable", "true");
			props.put("mail.smtp.socketFactory.port", String.valueOf(port));
			props.put("mail.smtp.socketFactory.class", "javax.net.ssl.SSLSocketFactory");
			props.put("mail.smtp.socketFactory.fallback", "false");
			props.put("mail.smtp.ssl.trust", "*");
		} else {
			props.put("mail.smtp.starttls.enable", "true");
			props.put("mail.smtp.starttls.required", "true");
			props.put("mail.smtp.ssl.trust", "*");
			props.put("mail.smtp.ssl.protocols", "TLSv1.2 TLSv1.3");
		}
		return sender;
	}

	/**
	 * Resolves the active user whose SMTP credentials are valid and configured.
	 * Falls back gracefully to account owner or system admin if logged-in technician/user lacks SMTP.
	 */
	public AppUser resolveConfiguredSmtpUser() {
		try {
			if (userService != null) {
				AppUser loggedInUser = userService.getLoggedInUser();
				if (hasValidSmtp(loggedInUser)) {
					cachedSmtpUser = loggedInUser;
					return loggedInUser;
				}
				// Check account colleagues / admins
				Long accId = null;
				if (loggedInUser != null && loggedInUser.getAccount() != null) {
					accId = loggedInUser.getAccount().getAccount_id();
				}
				if (accId == null) {
					try {
						accId = userService.getLoggedInUserAccountId();
					} catch (Exception ignored) {}
				}
				if (accId != null && appUserRepo != null) {
					java.util.List<AppUser> accUsers = appUserRepo.getall(accId);
					if (accUsers != null) {
						for (AppUser u : accUsers) {
							if (hasValidSmtp(u)) {
								cachedSmtpUser = u;
								return u;
							}
						}
					}
				}
			}
		} catch (Exception ignored) {}

		// Check cache
		if (hasValidSmtp(cachedSmtpUser)) {
			return cachedSmtpUser;
		}

		// Fallback to any user in the system with valid SMTP (e.g. system admin who saved settings in System Settings)
		if (appUserRepo != null) {
			try {
				java.util.List<AppUser> allUsers = appUserRepo.findAll();
				for (AppUser u : allUsers) {
					if (hasValidSmtp(u)) {
						cachedSmtpUser = u;
						return u;
					}
				}
			} catch (Exception ignored) {}
		}
		return null;
	}

	public static boolean isValidEmailAddress(String email) {
		if (email == null) return false;
		String trimmed = email.trim();
		if (trimmed.isEmpty() || trimmed.contains(" ") || !trimmed.contains("@")) {
			return false;
		}
		int atIndex = trimmed.indexOf('@');
		return atIndex > 0 && atIndex < trimmed.lastIndexOf('.') && trimmed.lastIndexOf('.') < trimmed.length() - 1;
	}

	private boolean hasValidSmtp(AppUser u) {
		if (u == null) return false;
		if (u.getMailSmtpHost() == null || u.getMailSmtpHost().isBlank()) return false;
		if (u.getMailSmtpUsername() == null || u.getMailSmtpUsername().isBlank()) return false;
		if (u.getMailSmtpPassword() == null || u.getMailSmtpPassword().isBlank()) return false;
		String pass = u.getMailSmtpPassword().trim();
		if (pass.startsWith("xxxx") || pass.contains("•") || pass.matches("^x{4,}.*")) return false;
		return true;
	}

	/**
	 * Resolves the active JavaMailSender: checks the logged-in user or system-configured SMTP settings.
	 */
	public JavaMailSender getActiveMailSender() {
		try {
			AppUser smtpUser = resolveConfiguredSmtpUser();
			if (smtpUser != null) {
				return buildSender(smtpUser);
			}
		} catch (Exception e) {
			log.warn("Could not resolve user SMTP sender, falling back to default: {}", e.getMessage());
		}
		return defaultMailSender;
	}

	/**
	 * Resolves the active From email address for outgoing messages.
	 * Strictly guarantees a valid email format (no display names with spaces like "Real IT Solutions").
	 */
	public String getActiveSenderEmail() {
		try {
			AppUser smtpUser = resolveConfiguredSmtpUser();
			if (smtpUser != null) {
				// 1. If SMTP host is Gmail, Google STRICTLY enforces the authenticated username as the From address
				if (smtpUser.getMailSmtpHost() != null && smtpUser.getMailSmtpHost().toLowerCase().contains("gmail")
						&& isValidEmailAddress(smtpUser.getMailSmtpUsername())) {
					return smtpUser.getMailSmtpUsername().trim();
				}
				// 2. Explicit sender email IF strictly valid (must have @ and no whitespace)
				if (isValidEmailAddress(smtpUser.getMailSenderEmail())) {
					return smtpUser.getMailSenderEmail().trim();
				}
				// 3. SMTP username if it is a valid email
				if (isValidEmailAddress(smtpUser.getMailSmtpUsername())) {
					return smtpUser.getMailSmtpUsername().trim();
				}
				// 4. User profile email
				if (isValidEmailAddress(smtpUser.getEmail())) {
					return smtpUser.getEmail().trim();
				}
			}
		} catch (Exception e) {
			log.warn("Could not resolve active sender email: {}", e.getMessage());
		}
		return "noreply@surecrm.com";
	}

	/**
	 * Resolves the active From display name for the outgoing messages.
	 */
	public String getActiveSenderName() {
		try {
			AppUser smtpUser = resolveConfiguredSmtpUser();
			if (smtpUser != null) {
				if (smtpUser.getMailSenderName() != null && !smtpUser.getMailSenderName().isBlank()) {
					return smtpUser.getMailSenderName().trim();
				}
				// If mailSenderEmail was mistakenly filled with a display name (no @)
				if (smtpUser.getMailSenderEmail() != null && !smtpUser.getMailSenderEmail().isBlank()
						&& !smtpUser.getMailSenderEmail().contains("@")) {
					return smtpUser.getMailSenderEmail().trim();
				}
				if (smtpUser.getFullName() != null && !smtpUser.getFullName().isBlank()) {
					return smtpUser.getFullName().trim();
				}
				if (smtpUser.getUsername() != null && !smtpUser.getUsername().isBlank()) {
					return smtpUser.getUsername().trim();
				}
			}
		} catch (Exception e) {
			log.warn("Could not resolve active sender name: {}", e.getMessage());
		}
		return "SureCRM";
	}

	public void sendSimpleMessage(String from, String to, String subject, String text) throws MailException {
		JavaMailSender sender = getActiveMailSender();
		if (sender == null) {
			log.error("No JavaMailSender configured to send email to {}", to);
			return;
		}
		if (to == null || to.trim().isEmpty() || !to.contains("@")) {
			log.error("Cannot dispatch simple email: invalid recipient '{}'", to);
			return;
		}
		SimpleMailMessage message = new SimpleMailMessage();
		log.debug("Sending simple email to {}", to);
		String fromEmail = (from != null && isValidEmailAddress(from)) ? from.trim() : getActiveSenderEmail();
		if (!isValidEmailAddress(fromEmail)) {
			fromEmail = "noreply@surecrm.com";
		}
		message.setFrom(fromEmail);
		message.setTo(to.trim());
		message.setSubject(subject);
		message.setText(text);
		sender.send(message);
		log.debug("Simple email sent successfully to {}", to);
	}

	public void sendEmailWithAttachment(String to, String subject, String text) throws MessagingException, IOException {
		JavaMailSender sender = getActiveMailSender();
		if (sender == null) {
			log.error("No JavaMailSender configured to send email to {}", to);
			return;
		}
		if (to == null || to.trim().isEmpty() || !to.contains("@")) {
			log.error("Cannot dispatch HTML email: invalid recipient '{}'", to);
			return;
		}
		MimeMessage msg = sender.createMimeMessage();
		MimeMessageHelper helper = new MimeMessageHelper(msg, true, "UTF-8");
		String fromEmail = getActiveSenderEmail();
		if (!isValidEmailAddress(fromEmail)) {
			fromEmail = "noreply@surecrm.com";
		}
		String fromName = getActiveSenderName();
		log.info("Dispatching email via SMTP to {} from {} <{}>", to, fromName, fromEmail);
		try {
			helper.setFrom(new javax.mail.internet.InternetAddress(fromEmail, fromName));
		} catch (Exception e) {
			try {
				helper.setFrom(fromEmail);
			} catch (Exception ex2) {
				helper.setFrom("noreply@surecrm.com");
			}
		}
		helper.setTo(to.trim());
		helper.setSubject(subject);
		helper.setText(text, true);
		sender.send(msg);
		log.info("Email sent successfully via SMTP to {}", to);
	}

	public void constructEmail(String em, String subject, String url) {
		JavaMailSender sender = getActiveMailSender();
		if (sender == null) {
			log.error("No JavaMailSender configured to send email to {}", em);
			return;
		}
		if (em == null || !em.contains("@")) return;
		SimpleMailMessage email = new SimpleMailMessage();
		String fromEmail = getActiveSenderEmail();
		if (!isValidEmailAddress(fromEmail)) {
			fromEmail = "noreply@surecrm.com";
		}
		email.setFrom(fromEmail);
		email.setSubject(subject);
		email.setText(url);
		email.setTo(em.trim());
		sender.send(email);
		log.info("Plain text email sent successfully to {}", em);
	}

	/**
	 * Sends an HTML email with an optional .ics calendar invitation attached.
	 */
	public void sendEmailWithCalendarInvite(String to, String subject, String htmlBody, String icsContent)
			throws MessagingException, IOException {
		JavaMailSender sender = getActiveMailSender();
		if (sender == null) {
			log.error("No JavaMailSender configured to send calendar invite to {}", to);
			return;
		}
		if (to == null || to.trim().isEmpty() || !to.contains("@")) return;
		MimeMessage msg = sender.createMimeMessage();
		MimeMessageHelper helper = new MimeMessageHelper(msg, true, "UTF-8");
		String fromEmail = getActiveSenderEmail();
		if (!isValidEmailAddress(fromEmail)) {
			fromEmail = "noreply@surecrm.com";
		}
		String fromName = getActiveSenderName();
		try {
			helper.setFrom(new javax.mail.internet.InternetAddress(fromEmail, fromName));
		} catch (Exception e) {
			try {
				helper.setFrom(fromEmail);
			} catch (Exception ex2) {
				helper.setFrom("noreply@surecrm.com");
			}
		}
		helper.setTo(to.trim());
		helper.setSubject(subject);
		helper.setText(htmlBody == null ? "" : htmlBody, true);
		if (icsContent != null && !icsContent.isEmpty()) {
			byte[] bytes = icsContent.getBytes(StandardCharsets.UTF_8);
			DataSource ds = new ByteArrayDataSource(bytes, "text/calendar");
			helper.addAttachment("interview-invite.ics", ds);
		}
		if (msg.getAllRecipients() != null && msg.getAllRecipients().length > 0) {
			sender.send(msg);
		}
	}

	/**
	 * Sends an HTML email with a PDF attachment (used by the Joining Letter module).
	 */
	public void sendEmailWithPdfAttachment(String to, String subject, String htmlBody, byte[] pdfBytes,
			String attachmentFileName) throws MessagingException, IOException {
		JavaMailSender sender = getActiveMailSender();
		if (sender == null) {
			log.error("No JavaMailSender configured to send PDF email to {}", to);
			return;
		}
		if (to == null || to.trim().isEmpty() || !to.contains("@")) return;
		MimeMessage msg = sender.createMimeMessage();
		MimeMessageHelper helper = new MimeMessageHelper(msg, true, "UTF-8");
		String fromEmail = getActiveSenderEmail();
		if (!isValidEmailAddress(fromEmail)) {
			fromEmail = "noreply@surecrm.com";
		}
		String fromName = getActiveSenderName();
		try {
			helper.setFrom(new javax.mail.internet.InternetAddress(fromEmail, fromName));
		} catch (Exception e) {
			try {
				helper.setFrom(fromEmail);
			} catch (Exception ex2) {
				helper.setFrom("noreply@surecrm.com");
			}
		}
		helper.setTo(to.trim());
		helper.setSubject(subject);
		helper.setText(htmlBody == null ? "" : htmlBody, true);
		if (pdfBytes != null && pdfBytes.length > 0 && attachmentFileName != null) {
			DataSource ds = new ByteArrayDataSource(pdfBytes, "application/pdf");
			helper.addAttachment(attachmentFileName, ds);
		}
		if (msg.getAllRecipients() != null && msg.getAllRecipients().length > 0) {
			sender.send(msg);
		}
	}

	// FOR ADD USER VIA ADMIN
	public void adduserviaadmin(String em, String subject, String url) {
		JavaMailSender sender = getActiveMailSender();
		if (sender == null) {
			log.error("No JavaMailSender configured to add user via admin for {}", em);
			return;
		}
		SimpleMailMessage email = new SimpleMailMessage();
		email.setFrom(getActiveSenderEmail());
		email.setSubject(subject);
		email.setText(url);
		email.setTo(em);
		sender.send(email);
	}

}
