package com.codewithhimanshu.alerts.controller;

import com.codewithhimanshu.alerts.entity.Alert;
import com.codewithhimanshu.alerts.entity.NotificationLog;
import com.codewithhimanshu.alerts.service.AlertService;
import lombok.RequiredArgsConstructor;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Map;

/**
 * MOD-014 — Alert Controller
 *
 * Endpoints: CRUD POST /alerts, GET /alerts, DELETE /alerts/{id} Filters GET
 * /alerts/unread, /alerts/severity/{s}, /alerts/contact/{id},
 * /alerts/lead/{id}, /alerts/campaign/{id} Actions PUT /alerts/{id}/read,
 * /acknowledge, /resolve, /escalate Triggers POST /alerts/trigger/high-intent
 * /alerts/trigger/reply /alerts/trigger/inactivity /alerts/trigger/task-overdue
 * /alerts/trigger/crm-opportunity /alerts/trigger/sequence-failure
 * /alerts/trigger/sla-breach /alerts/trigger/compliance /alerts/trigger/system
 * Logs GET /alerts/{id}/logs
 */
@RestController
@RequestMapping("/alerts")
@CrossOrigin("*")
@RequiredArgsConstructor
public class AlertController {

	private final AlertService service;

	// -------------------------------------------------------------------------
	// CRUD
	// -------------------------------------------------------------------------

	@PostMapping("")
	public Alert createAlert(@RequestBody Map<String, Object> payload) {
		return service.createAlert((Integer) payload.get("userId"), (Integer) payload.get("contactId"),
				(Integer) payload.get("leadId"), (String) payload.get("type"), (String) payload.get("severity"),
				(String) payload.get("message"), (String) payload.get("actionUrl"),
				(String) payload.get("sourceModule"), (Integer) payload.get("cooldownMinutes"));
	}

	@GetMapping("")
	public List<Alert> getAllAlerts() {
		return service.getAllAlerts();
	}

	@DeleteMapping("/{id}")
	public void deleteAlert(@PathVariable Integer id) {
		service.deleteAlert(id);
	}

	// -------------------------------------------------------------------------
	// Filters
	// -------------------------------------------------------------------------

	@GetMapping("/unread")
	public List<Alert> getUnreadAlerts() {
		return service.getUnreadAlerts();
	}

	@GetMapping("/severity/{severity}")
	public List<Alert> getBySeverity(@PathVariable String severity) {
		return service.getAlertsBySeverity(severity);
	}

	@GetMapping("/contact/{contactId}")
	public List<Alert> getByContact(@PathVariable Integer contactId) {
		return service.getAlertsByContact(contactId);
	}

	@GetMapping("/lead/{leadId}")
	public List<Alert> getByLead(@PathVariable Integer leadId) {
		return service.getAlertsByLead(leadId);
	}

	@GetMapping("/campaign/{campaignId}")
	public List<Alert> getByCampaign(@PathVariable Integer campaignId) {
		return service.getAlertsByCampaign(campaignId);
	}

	@PutMapping("/{id}/read")
	public Alert markRead(@PathVariable Integer id) {
		return service.markRead(id);
	}

	@PutMapping("/{id}/acknowledge")
	public Alert acknowledge(@PathVariable Integer id) {
		return service.acknowledge(id);
	}

	@PutMapping("/{id}/resolve")
	public Alert resolve(@PathVariable Integer id) {
		return service.resolve(id);
	}

	@PutMapping("/{id}/escalate")
	public Alert escalate(@PathVariable Integer id, @RequestBody Map<String, Object> p) {
		Integer escalateToUserId = (Integer) p.get("escalateToUserId");
		return service.escalateManually(id, escalateToUserId);
	}

	@GetMapping("/{id}/logs")
	public List<NotificationLog> getNotificationLogs(@PathVariable Integer id) {
		return service.getLogsByAlert(id);
	}

	@PostMapping("/trigger/high-intent")
	public Alert triggerHighIntent(@RequestBody Map<String, Object> p) {
		return service.triggerHighIntentAlert((Integer) p.get("contactId"), (Integer) p.get("leadId"),
				(Integer) p.get("score"));
	}

	@PostMapping("/trigger/reply")
	public Alert triggerReply(@RequestBody Map<String, Object> p) {
		return service.triggerReplyAlert((Integer) p.get("contactId"), (Integer) p.get("leadId"),
				(String) p.get("channel"));
	}

	@PostMapping("/trigger/inactivity")
	public Alert triggerInactivity(@RequestBody Map<String, Object> p) {
		return service.triggerInactivityAlert((Integer) p.get("contactId"), (Integer) p.get("leadId"));
	}

	@PostMapping("/trigger/task-overdue")
	public Alert triggerTaskOverdue(@RequestBody Map<String, Object> p) {
		return service.triggerTaskOverdueAlert((Integer) p.get("userId"), (Integer) p.get("taskId"),
				(String) p.get("taskTitle"));
	}

	@PostMapping("/trigger/crm-opportunity")
	public Alert triggerCrmOpportunity(@RequestBody Map<String, Object> p) {
		return service.triggerCrmOpportunityAlert((Integer) p.get("userId"), (Integer) p.get("contactId"),
				(Integer) p.get("crmOpportunityId"), (String) p.get("detail"));
	}

	@PostMapping("/trigger/sequence-failure")
	public Alert triggerSequenceFailure(@RequestBody Map<String, Object> p) {
		return service.triggerSequenceFailureAlert((Integer) p.get("contactId"), (Integer) p.get("campaignId"),
				(String) p.get("channel"), (Integer) p.get("failCount"));
	}

	@PostMapping("/trigger/sla-breach")
	public Alert triggerSlaBreach(@RequestBody Map<String, Object> p) {
		return service.triggerSlaBreachAlert((Integer) p.get("userId"), (Integer) p.get("contactId"),
				(Integer) p.get("leadId"), (Integer) p.get("managerUserId"));
	}

	@PostMapping("/trigger/compliance")
	public Alert triggerCompliance(@RequestBody Map<String, Object> p) {
		return service.triggerComplianceAlert((Integer) p.get("userId"), (String) p.get("detail"));
	}

	@PostMapping("/trigger/system")
	public Alert triggerSystem(@RequestBody Map<String, Object> p) {
		return service.triggerSystemAlert((String) p.get("detail"), (String) p.get("severity"));
	}
}