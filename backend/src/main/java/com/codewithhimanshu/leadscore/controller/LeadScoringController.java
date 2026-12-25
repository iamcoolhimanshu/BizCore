package com.codewithhimanshu.leadscore.controller;

import com.codewithhimanshu.leadscore.entity.*;
import com.codewithhimanshu.leadscore.service.LeadScoringService;
import lombok.RequiredArgsConstructor;
import org.springframework.web.bind.annotation.*;
import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/lead-scoring")
@CrossOrigin("*")
@RequiredArgsConstructor
public class LeadScoringController {

	private final LeadScoringService service;

	/** Record engagement event and update score */
	@PostMapping("/event")
	public LeadScore recordEvent(@RequestBody Map<String, Object> payload) {
		Integer contactId = (Integer) payload.get("contactId");
		Integer leadId = (Integer) payload.get("leadId");
		String eventType = (String) payload.get("eventType"); // OPEN/CLICK/REPLY/NO_ENGAGEMENT
		String source = (String) payload.get("source"); // EMAIL/WHATSAPP/CAMPAIGN
		String referenceId = (String) payload.get("referenceId");
		return service.recordEvent(contactId, leadId, eventType, source, referenceId);
	}

	/** Get all scores (account-scoped) */
	@GetMapping("")
	public List<LeadScore> getAllScores() {
		return service.getAllScores();
	}

	/** Score for a specific contact */
	@GetMapping("/contact/{contactId}")
	public LeadScore getByContact(@PathVariable Integer contactId) {
		return service.getScoreByContactId(contactId);
	}

	/** Score for a specific lead */
	@GetMapping("/lead/{leadId}")
	public LeadScore getByLead(@PathVariable Integer leadId) {
		return service.getScoreByLeadId(leadId);
	}

	/** Score event history for a contact */
	@GetMapping("/contact/{contactId}/events")
	public List<ScoreEvent> getEventsByContact(@PathVariable Integer contactId) {
		return service.getEventsByContact(contactId);
	}

	/** Decision log for a contact */
	@GetMapping("/contact/{contactId}/decisions")
	public List<DecisionLog> getDecisionsByContact(@PathVariable Integer contactId) {
		return service.getDecisionsByContact(contactId);
	}

	/** All decision logs (account-scoped) */
	@GetMapping("/decisions")
	public List<DecisionLog> getAllDecisions() {
		return service.getAllDecisions();
	}
}