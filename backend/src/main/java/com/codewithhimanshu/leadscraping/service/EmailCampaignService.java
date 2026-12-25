package com.codewithhimanshu.leadscraping.service;

import com.codewithhimanshu.config.EmailService;
import com.codewithhimanshu.demo.Entity.Leads;
import com.codewithhimanshu.demo.Repository.LeadsRepository;
import com.codewithhimanshu.leadscraping.entity.EmailCampaign;
import com.codewithhimanshu.leadscraping.entity.EmailCampaignRecipient;
import com.codewithhimanshu.leadscraping.repository.EmailCampaignRecipientRepository;
import com.codewithhimanshu.leadscraping.repository.EmailCampaignRepository;
import com.codewithhimanshu.users.service1.AppUserServiceImpl;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;

import java.security.SecureRandom;
import java.time.LocalDateTime;
import java.util.ArrayList;
import java.util.Base64;
import java.util.List;
import java.util.Optional;

@Service
public class EmailCampaignService {

	@Autowired
	private EmailCampaignRepository campaignRepo;

	@Autowired
	private EmailCampaignRecipientRepository recipientRepo;

	@Autowired
	private LeadsRepository leadsRepository;

	@Autowired
	private EmailService emailService;

	@Autowired
	private AppUserServiceImpl appUserService;

	private static final SecureRandom RANDOM = new SecureRandom();

	private Long orgId() {
		try {
			return appUserService.getLoggedInUserAccountId();
		} catch (Exception e) {
			return null;
		}
	}

	private String currentUserEmail() {
		try {
			return appUserService.getLoggedInUserEmail();
		} catch (Exception e) {
			return null;
		}
	}

	private String generateToken() {
		byte[] bytes = new byte[24];
		RANDOM.nextBytes(bytes);
		return Base64.getUrlEncoder().withoutPadding().encodeToString(bytes);
	}

	public List<EmailCampaign> getAll() {
		Long org = orgId();
		return org != null ? campaignRepo.findByOrgIdOrderByCreatedAtDesc(org) : campaignRepo.findAll();
	}

	public EmailCampaign getById(Long id) {
		return campaignRepo.findById(id).orElseThrow(() -> new RuntimeException("Email campaign not found: " + id));
	}

	public EmailCampaign create(EmailCampaign in) {
		in.setCampaignId(null);
		in.setStatus("DRAFT");
		in.setOrgId(orgId());
		in.setCreatedBy(currentUserEmail());
		return campaignRepo.save(in);
	}

	public EmailCampaign addRecipientsFromLeads(Long campaignId, List<Integer> leadIds) {
		EmailCampaign campaign = getById(campaignId);
		int added = 0;
		for (Integer leadId : leadIds) {
			Optional<Leads> leadOpt = leadsRepository.findById(leadId);
			if (leadOpt.isEmpty() || leadOpt.get().getEmail() == null || leadOpt.get().getEmail().isBlank()) {
				continue;
			}
			Leads lead = leadOpt.get();
			if (lead.isEmail_opt_out()) {
				continue;
			}
			EmailCampaignRecipient recipient = new EmailCampaignRecipient();
			recipient.setCampaignId(campaignId);
			recipient.setLeadId(leadId);
			recipient.setEmail(lead.getEmail());
			recipient.setStatus("PENDING");
			recipient.setTrackingToken(generateToken());
			recipient.setOrgId(orgId());
			recipientRepo.save(recipient);
			added++;
		}
		campaign.setTotalRecipients(
				(campaign.getTotalRecipients() == null ? 0 : campaign.getTotalRecipients()) + added);
		return campaignRepo.save(campaign);
	}

	public List<EmailCampaignRecipient> getRecipients(Long campaignId) {
		return recipientRepo.findByCampaignId(campaignId);
	}

	public EmailCampaign send(Long campaignId, String trackingBaseUrl) {
		EmailCampaign campaign = getById(campaignId);
		campaign.setStatus("SENDING");
		campaignRepo.save(campaign);

		int sent = 0;
		List<EmailCampaignRecipient> recipients = recipientRepo.findByCampaignId(campaignId);
		List<EmailCampaignRecipient> toSave = new ArrayList<>();
		for (EmailCampaignRecipient recipient : recipients) {
			if (!"PENDING".equals(recipient.getStatus())) {
				continue;
			}
			try {
				String body = personalize(campaign.getTemplate(), recipient, trackingBaseUrl);
				emailService.sendEmailWithAttachment(recipient.getEmail(), campaign.getSubject(), body);
				recipient.setStatus("SENT");
				recipient.setSentAt(LocalDateTime.now());
				sent++;
			} catch (Exception e) {
				recipient.setStatus("FAILED");
				recipient.setErrorMessage(e.getMessage());
			}
			toSave.add(recipient);
		}
		if (!toSave.isEmpty()) {
			recipientRepo.saveAll(toSave);
		}

		campaign.setSentCount((campaign.getSentCount() == null ? 0 : campaign.getSentCount()) + sent);
		campaign.setStatus("SENT");
		campaign.setSentAt(LocalDateTime.now());
		return campaignRepo.save(campaign);
	}

	private String personalize(String template, EmailCampaignRecipient recipient, String trackingBaseUrl) {
		String body = template == null ? "" : template;
		if (trackingBaseUrl != null && !trackingBaseUrl.isBlank()) {
			String openPixel = "<img src=\"" + trackingBaseUrl + "/leadscraping/email-campaigns/track/open/"
					+ recipient.getTrackingToken() + "\" width=\"1\" height=\"1\" style=\"display:none\" />";
			body = body + openPixel;
		}
		return body;
	}

	public void trackOpen(String token) {
		recipientRepo.findByTrackingToken(token).ifPresent(recipient -> {
			if (recipient.getOpenedAt() == null) {
				recipient.setOpenedAt(LocalDateTime.now());
				recipient.setStatus("OPENED");
				recipientRepo.save(recipient);
				EmailCampaign campaign = getById(recipient.getCampaignId());
				campaign.setOpenCount((campaign.getOpenCount() == null ? 0 : campaign.getOpenCount()) + 1);
				campaignRepo.save(campaign);
			}
		});
	}

	public String trackClick(String token) {
		Optional<EmailCampaignRecipient> opt = recipientRepo.findByTrackingToken(token);
		if (opt.isEmpty()) {
			return null;
		}
		EmailCampaignRecipient recipient = opt.get();
		if (recipient.getClickedAt() == null) {
			recipient.setClickedAt(LocalDateTime.now());
			recipient.setStatus("CLICKED");
			recipientRepo.save(recipient);
			EmailCampaign campaign = getById(recipient.getCampaignId());
			campaign.setClickCount((campaign.getClickCount() == null ? 0 : campaign.getClickCount()) + 1);
			campaignRepo.save(campaign);
		}
		return recipient.getEmail();
	}

	public EmailCampaign pause(Long id) {
		EmailCampaign c = getById(id);
		c.setStatus("PAUSED");
		return campaignRepo.save(c);
	}
}
