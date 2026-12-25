package com.codewithhimanshu.alerts.service;

import com.codewithhimanshu.alerts.entity.Alert;
import com.codewithhimanshu.alerts.entity.NotificationLog;
import com.codewithhimanshu.alerts.repository.AlertRepository;
import com.codewithhimanshu.alerts.repository.NotificationLogRepository;
import com.codewithhimanshu.users.service1.AppUserServiceImpl;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.scheduling.annotation.Scheduled;
import org.springframework.stereotype.Service;

import java.time.LocalDateTime;
import java.util.List;

@Slf4j
@Service
@RequiredArgsConstructor
public class AlertService {

	private final AlertRepository alertRepository;
	private final NotificationLogRepository notificationLogRepository;
	private final AppUserServiceImpl appUserService;

	public Alert createAlert(Integer userId, Integer contactId, Integer leadId, String type, String severity,
			String message, String actionUrl, String sourceModule, Integer cooldownMinutes) {

		Long accountId = appUserService.getLoggedInUserAccountId();

		if (contactId != null && alertRepository.existsActiveCooldown(contactId, type, LocalDateTime.now())) {
			log.debug("Alert suppressed by cooldown: contactId={} type={}", contactId, type);
			return null;
		}

		Alert alert = new Alert();
		alert.setUserId(userId);
		alert.setContactId(contactId);
		alert.setLeadId(leadId);
		alert.setType(type);
		alert.setSeverity(severity);
		alert.setPriority(severity);
		alert.setMessage(message);
		alert.setStatus("UNREAD");
		alert.setActionUrl(actionUrl);
		alert.setSourceModule(sourceModule != null ? sourceModule : "SYSTEM");
		alert.setEscalated(false);
		alert.setEscalationLevel(0);

		if (cooldownMinutes != null && cooldownMinutes > 0) {
			alert.setCooldownUntil(LocalDateTime.now().plusMinutes(cooldownMinutes));
		}
		if (accountId != null)
			alert.setAccountId(accountId);

		Alert saved = alertRepository.save(alert);

		dispatchChannels(saved);

		return saved;
	}

	public Alert createAlert(Integer userId, Integer contactId, Integer leadId, String type, String severity,
			String message, String actionUrl, String sourceModule) {
		return createAlert(userId, contactId, leadId, type, severity, message, actionUrl, sourceModule, null);
	}

	public Alert triggerHighIntentAlert(Integer contactId, Integer leadId, Integer score) {
		String msg = score != null
				? String.format("🔥 Lead score reached %d — high intent detected. Immediate follow-up required.", score)
				: "🔥 Reply received from prospect — high intent detected.";
		return createAlert(null, contactId, leadId, "HIGH_SCORE", "HIGH", msg, "/leads?highlight=" + leadId,
				"AI_ENGINE", 60);
	}

	public Alert triggerReplyAlert(Integer contactId, Integer leadId, String channel) {
		String msg = String.format("💬 Prospect replied via %s. Review and take action now.", channel);
		return createAlert(null, contactId, leadId, "REPLY_RECEIVED", "HIGH", msg, "/contact?highlight=" + contactId,
				channel.toUpperCase(), 30);
	}

	public Alert triggerInactivityAlert(Integer contactId, Integer leadId) {
		return createAlert(null, contactId, leadId, "INACTIVITY", "LOW",
				"❄️ No engagement detected after multiple follow-ups. Consider changing strategy.",
				"/leads?highlight=" + leadId, "EMAIL_SEQUENCE", 1440 /* 24 h */);
	}

	public Alert triggerTaskOverdueAlert(Integer userId, Integer taskId, String taskTitle) {
		String msg = String.format("⏰ Task overdue: %s", taskTitle);
		Alert a = createAlert(userId, null, null, "TASK_OVERDUE", "MEDIUM", msg, "/tasks?highlight=" + taskId,
				"TASK_MODULE", 120);
		if (a != null)
			a.setTaskId(taskId);
		return a != null ? alertRepository.save(a) : null;
	}

	public Alert triggerCrmOpportunityAlert(Integer userId, Integer contactId, Integer crmOpportunityId,
			String detail) {
		String msg = String.format("📋 CRM Opportunity update: %s", detail);
		Alert a = createAlert(userId, contactId, null, "CRM_OPPORTUNITY", "MEDIUM", msg,
				"/crm?opportunity=" + crmOpportunityId, "CRM", 60);
		if (a != null)
			a.setCrmOpportunityId(crmOpportunityId);
		return a != null ? alertRepository.save(a) : null;
	}

	public Alert triggerSequenceFailureAlert(Integer contactId, Integer campaignId, String channel, int failCount) {
		String msg = String.format("⚠️ %s delivery failed for %d contact(s) in Campaign %d.", channel, failCount,
				campaignId);
		Alert a = createAlert(null, contactId, null, "SEQUENCE_FAILURE", "CRITICAL", msg, "/campaign?id=" + campaignId,
				channel.toUpperCase(), 30);
		if (a != null)
			a.setCampaignId(campaignId);
		return a != null ? alertRepository.save(a) : null;
	}

	public Alert triggerSlaBreachAlert(Integer userId, Integer contactId, Integer leadId, Integer managerUserId) {
		String msg = "🚨 SLA breached — no response within the required window. Escalating to manager.";
		Alert a = createAlert(userId, contactId, leadId, "SLA_BREACH", "CRITICAL", msg, "/leads?highlight=" + leadId,
				"SLA_ENGINE", 0);
		if (a != null) {

			a.setEscalated(true);
			a.setEscalatedAt(LocalDateTime.now());
			a.setEscalatedToUserId(managerUserId);
			a.setEscalationLevel(1);
			alertRepository.save(a);
			logNotification(a.getId(), "EMAIL", "SENT", null);
		}
		return a;
	}

	public Alert triggerComplianceAlert(Integer userId, String detail) {
		String msg = String.format("🚫 Email send blocked due to compliance rule: %s", detail);
		return createAlert(userId, null, null, "COMPLIANCE", "HIGH", msg, "/compliance", "COMPLIANCE_ENGINE", 60);
	}

	public Alert triggerSystemAlert(String detail, String severity) {
		String msg = String.format("⚙️ System alert: %s", detail);
		return createAlert(null, null, null, "SYSTEM", severity, msg, "/admin/system", "SYSTEM", 15);
	}

	public List<Alert> getAllAlerts() {
		Long accountId = appUserService.getLoggedInUserAccountId();
		return accountId == null ? alertRepository.findAll() : alertRepository.findByAccountId(accountId);
	}

	public List<Alert> getUnreadAlerts() {
		Long accountId = appUserService.getLoggedInUserAccountId();
		return alertRepository.findByStatusAndAccountId("UNREAD", accountId != null ? accountId : 0L);
	}

	public List<Alert> getAlertsBySeverity(String severity) {
		Long accountId = appUserService.getLoggedInUserAccountId();
		return alertRepository.findBySeverityAndAccountId(severity, accountId != null ? accountId : 0L);
	}

	public List<Alert> getAlertsByContact(Integer contactId) {
		return alertRepository.findByContactIdOrderByCreatedAtDesc(contactId);
	}

	public List<Alert> getAlertsByLead(Integer leadId) {
		return alertRepository.findByLeadIdOrderByCreatedAtDesc(leadId);
	}

	public List<Alert> getAlertsByCampaign(Integer campaignId) {
		return alertRepository.findByCampaignIdOrderByCreatedAtDesc(campaignId);
	}

	public Alert markRead(Integer id) {
		Alert alert = alertRepository.findById(id).orElseThrow();
		alert.setStatus("READ");
		return alertRepository.save(alert);
	}

	public Alert acknowledge(Integer id) {
		Alert alert = alertRepository.findById(id).orElseThrow();
		alert.setStatus("ACKNOWLEDGED");
		alert.setAcknowledgedAt(LocalDateTime.now());
		return alertRepository.save(alert);
	}

	public Alert resolve(Integer id) {
		Alert alert = alertRepository.findById(id).orElseThrow();
		alert.setStatus("RESOLVED");
		return alertRepository.save(alert);
	}

	public Alert escalateManually(Integer id, Integer escalateToUserId) {
		Alert alert = alertRepository.findById(id).orElseThrow();
		alert.setEscalated(true);
		alert.setEscalatedAt(LocalDateTime.now());
		alert.setEscalatedToUserId(escalateToUserId);
		alert.setEscalationLevel(alert.getEscalationLevel() != null ? alert.getEscalationLevel() + 1 : 1);
		Alert saved = alertRepository.save(alert);
		logNotification(saved.getId(), "EMAIL", "SENT", "Escalation email triggered");
		return saved;
	}

	public void deleteAlert(Integer id) {
		alertRepository.deleteById(id);
	}

	public List<NotificationLog> getLogsByAlert(Integer alertId) {
		return notificationLogRepository.findByAlertId(alertId);
	}

	@Scheduled(fixedDelay = 600_000)
	public void autoEscalateAlerts() {
		Long accountId = appUserService.getLoggedInUserAccountId();
		if (accountId == null)
			return;

		LocalDateTime threshold = LocalDateTime.now().minusMinutes(60);
		List<Alert> candidates = alertRepository.findEscalationCandidates(threshold, accountId);

		for (Alert alert : candidates) {
			int nextLevel = alert.getEscalationLevel() != null ? alert.getEscalationLevel() + 1 : 1;
			alert.setEscalated(true);
			alert.setEscalatedAt(LocalDateTime.now());
			alert.setEscalationLevel(nextLevel);
			alertRepository.save(alert);
			logNotification(alert.getId(), "EMAIL", "SENT", "Auto-escalation level " + nextLevel);
			log.info("Auto-escalated alertId={} level={}", alert.getId(), nextLevel);
		}
	}

	@Scheduled(fixedDelay = 300_000)
	public void retryFailedNotifications() {
		List<NotificationLog> retryList = notificationLogRepository.findRetryEligible();
		for (NotificationLog log2 : retryList) {
			try {
				// TODO: plug real email/WhatsApp/push client here
				log2.setStatus("SENT");
				log2.setSentAt(LocalDateTime.now());
				log.info("Retried notification logId={} channel={}", log2.getId(), log2.getChannel());
			} catch (Exception ex) {
				log2.setRetryCount(log2.getRetryCount() + 1);
				log2.setStatus(log2.getRetryCount() >= log2.getMaxRetries() ? "FAILED" : "RETRYING");
				log2.setErrorMessage(ex.getMessage());
			}
			notificationLogRepository.save(log2);
		}
	}

	private void dispatchChannels(Alert alert) {
		String severity = alert.getSeverity();

		logNotification(alert.getId(), "IN_APP", "SENT", null);

		if (isAtLeast(severity, "MEDIUM")) {
			logNotification(alert.getId(), "EMAIL", "SENT", null);
		}

		if ("CRITICAL".equals(severity)) {
			logNotification(alert.getId(), "WHATSAPP", "SENT", null);
		}
	}

	private boolean isAtLeast(String severity, String floor) {
		List<String> order = List.of("LOW", "MEDIUM", "HIGH", "CRITICAL");
		return order.indexOf(severity) >= order.indexOf(floor);
	}

	private void logNotification(Integer alertId, String channel, String status, String error) {
		NotificationLog log2 = new NotificationLog();
		log2.setAlertId(alertId);
		log2.setChannel(channel);
		log2.setStatus(status);
		log2.setErrorMessage(error);
		log2.setSentAt(LocalDateTime.now());
		log2.setRetryCount(0);
		log2.setMaxRetries(3);
		Long accountId = appUserService.getLoggedInUserAccountId();
		if (accountId != null)
			log2.setAccountId(accountId);
		notificationLogRepository.save(log2);
	}
}