package com.codewithhimanshu.emailsequence.service;

import com.codewithhimanshu.alerts.service.AlertService;
import com.codewithhimanshu.calendar.service.CalendarRuleService;
import com.codewithhimanshu.config.EmailService;
import com.codewithhimanshu.emailsequence.entity.EmailCampaignRun;
import com.codewithhimanshu.emailsequence.entity.EmailContact;
import com.codewithhimanshu.emailsequence.entity.EmailStep;
import com.codewithhimanshu.emailsequence.repository.EmailCampaignRunRepository;
import com.codewithhimanshu.users.service1.AppUserServiceImpl;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.scheduling.annotation.Async;
import org.springframework.stereotype.Service;

import java.time.LocalDateTime;
import java.util.List;

@Service
public class EmailCampaignRunService {
	private static final Logger log = LoggerFactory.getLogger(EmailCampaignRunService.class);

	@Autowired
	private EmailCampaignRunRepository repository;
	@Autowired
	private AppUserServiceImpl appUserService;

	// ── NEW WIRING ───────────────────────────────────────────────────────────
	@Autowired
	private CalendarRuleService calendarRuleService;
	@Autowired
	private AlertService alertService;
	@Autowired
	private EmailService emailService;
	@Autowired
	private EmailContactService emailContactService;
	@Autowired
	private EmailStepService emailStepService;

	public EmailCampaignRun save(EmailCampaignRun data) {
		Long accountId = appUserService.getLoggedInUserAccountId();
		if (accountId != null)
			data.setAccountId(accountId);
		return repository.save(data);
	}

	public List<EmailCampaignRun> getAll() {
		Long accountId = appUserService.getLoggedInUserAccountId();
		if (accountId == null)
			return repository.findAll();
		return repository.findByAccountId(accountId);
	}

	public List<EmailCampaignRun> getBySequenceId(String sequenceId) {
		return repository.findBySequenceId(sequenceId);
	}

	public EmailCampaignRun getById(Integer id) {
		return repository.findById(id).orElse(null);
	}

	public EmailCampaignRun update(EmailCampaignRun data, Integer id) {
		EmailCampaignRun old = repository.findById(id).orElse(null);
		if (old == null)
			return data;
		if (data.getSequence_id() != null)
			old.setSequence_id(data.getSequence_id());
		if (data.getList_id() != null)
			old.setList_id(data.getList_id());
		if (data.getRun_name() != null)
			old.setRun_name(data.getRun_name());
		if (data.getScheduled_at() != null)
			old.setScheduled_at(data.getScheduled_at());
		if (data.getStatus() != null)
			old.setStatus(data.getStatus());
		if (data.getSend_limit_per_day() != null)
			old.setSend_limit_per_day(data.getSend_limit_per_day());
		if (data.getNotes() != null)
			old.setNotes(data.getNotes());
		return repository.save(old);
	}

	public void delete(Integer id) {
		repository.deleteById(id);
	}

	@Async
	public void executeRun(Integer runId) {
		EmailCampaignRun run = repository.findById(runId).orElse(null);
		if (run == null) {
			log.warn("[EmailCampaignRun] Run #{} not found.", runId);
			return;
		}

		run.setStatus("RUNNING");
		repository.save(run);

		List<EmailStep> steps = emailStepService.getBySequenceId(run.getSequence_id());
		List<EmailContact> contacts = emailContactService.getByListId(run.getList_id());

		if (steps.isEmpty()) {
			log.debug("[EmailCampaignRun] No steps for sequence {}", run.getSequence_id());
			run.setStatus("COMPLETED");
			repository.save(run);
			return;
		}

		int sent = 0, deferred = 0, failed = 0;

		for (EmailContact contact : contacts) {
			// Per-contact timezone (falls back to account default in CalendarRuleService)
			String recipientTimezone = null; // extend: pull from contact record when timezone field added

			for (EmailStep step : steps) {
				if (Boolean.FALSE.equals(step.getActive()))
					continue;

				// ── MOD-015 GATE ─────────────────────────────────────────
				boolean allowed = calendarRuleService.isAllowedToSend("EMAIL", recipientTimezone);
				if (!allowed) {
					LocalDateTime nextSlot = calendarRuleService.nextValidSendTime("EMAIL", recipientTimezone,
							contact.getRecipient_email());
					log.debug("[EmailCampaignRun] DEFERRED -> {} to {} (next valid: {})",
							contact.getRecipient_email(), step.getEmail_subject(), nextSlot);
					deferred++;
					continue; // skip — scheduler will retry at nextSlot
				}

				try {
					String body = personalise(step.getEmail_body(), contact);
					emailService.sendEmailWithAttachment(contact.getRecipient_email(), step.getEmail_subject(), body);
					log.debug("[EmailCampaignRun] SENT -> {} | {}", contact.getRecipient_email(),
							step.getEmail_subject());
					sent++;
				} catch (Exception ex) {
					log.error("[EmailCampaignRun] FAILED -> {}: {}", contact.getRecipient_email(), ex.getMessage());
					failed++;
				}
			}
		}

		run.setStatus("COMPLETED");
		run.setNotes(String.format("sent=%d deferred=%d failed=%d", sent, deferred, failed));
		repository.save(run);

		log.debug("[EmailCampaignRun] Run #{} complete - sent={} deferred={} failed={}", runId, sent, deferred, failed);
	}

	public void onReplyReceived(Integer contactId, Integer leadId) {
		log.debug("[EmailCampaignRun] Reply received - contactId={} leadId={}", contactId, leadId);

		alertService.triggerReplyAlert(contactId, leadId, "EMAIL");

	}

	private String personalise(String template, EmailContact contact) {
		if (template == null)
			return "";
		return template.replace("{{first_name}}", contact.getFirst_name() != null ? contact.getFirst_name() : "")
				.replace("{{last_name}}", contact.getLast_name() != null ? contact.getLast_name() : "")
				.replace("{{company}}", contact.getCompany() != null ? contact.getCompany() : "")
				.replace("{{email}}", contact.getRecipient_email() != null ? contact.getRecipient_email() : "");
	}
}