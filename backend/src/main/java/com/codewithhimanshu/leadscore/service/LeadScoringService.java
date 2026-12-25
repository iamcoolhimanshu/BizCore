package com.codewithhimanshu.leadscore.service;

import com.codewithhimanshu.leadscore.entity.*;
import com.codewithhimanshu.leadscore.repository.*;
import com.codewithhimanshu.users.service1.AppUserServiceImpl;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDateTime;
import java.util.Arrays;
import java.util.List;

@Service
@RequiredArgsConstructor
public class LeadScoringService {

	private final LeadScoreRepository leadScoreRepository;
	private final ScoreEventRepository scoreEventRepository;
	private final DecisionLogRepository decisionLogRepository;
	private final AppUserServiceImpl appUserService;

	// ── Score weights (MOD-010) ────────────────────────────────────────────
	private static final int SCORE_OPEN = 10;
	private static final int SCORE_CLICK = 20;
	private static final int SCORE_REPLY = 100;
	private static final int SCORE_NO_ENGAGEMENT = -5;

	// ── Decision thresholds (MOD-011) ──────────────────────────────────────
	private static final int THRESHOLD_HIGH = 80;
	private static final int THRESHOLD_MEDIUM = 20;

	// ─────────────────────────────────────────────────────────────────────────
	// Record an engagement event and update score
	// ─────────────────────────────────────────────────────────────────────────
	@Transactional
	public LeadScore recordEvent(Integer contactId, Integer leadId, String eventType, String source,
			String referenceId) {
		int delta = resolveScoreDelta(eventType);

		// Idempotency: skip duplicate events for the same reference within 5 min
		if (referenceId != null && !referenceId.isBlank()) {
			boolean exists = scoreEventRepository.findByContactIdAndEventType(contactId, eventType).stream()
					.anyMatch(e -> referenceId.equals(e.getReferenceId()) && e.getTimestamp() != null
							&& e.getTimestamp().isAfter(LocalDateTime.now().minusMinutes(5)));
			if (exists) {
				return getOrCreateScore(contactId, leadId);
			}
		}

		// Persist event
		ScoreEvent event = new ScoreEvent();
		event.setContactId(contactId);
		event.setLeadId(leadId);
		event.setEventType(eventType);
		event.setScoreDelta(delta);
		event.setSource(source);
		event.setReferenceId(referenceId);
		event.setTimestamp(LocalDateTime.now());
		Long accountId = appUserService.getLoggedInUserAccountId();
		if (accountId != null)
			event.setAccountId(accountId);
		scoreEventRepository.save(event);

		// Update lead score
		LeadScore score = getOrCreateScore(contactId, leadId);
		int newScore = Math.max(0, score.getCurrentScore() + delta);
		score.setCurrentScore(newScore);
		score.setLastUpdated(LocalDateTime.now());
		score.setStatus(resolveStatus(newScore));
		leadScoreRepository.save(score);

		// Run decision engine
		runDecisionEngine(score, eventType);

		return score;
	}

	// ─────────────────────────────────────────────────────────────────────────
	// Decision Engine (MOD-011)
	// ─────────────────────────────────────────────────────────────────────────
	private void runDecisionEngine(LeadScore score, String eventType) {
		String decision;
		List<String> actions;

		if (score.getCurrentScore() >= THRESHOLD_HIGH || "REPLY".equalsIgnoreCase(eventType)) {
			decision = "HIGH_INTENT";
			actions = Arrays.asList("STOP_SEQUENCE", "CREATE_CRM_LEAD", "ASSIGN_SALES_REP", "SEND_ALERT");
		} else if (score.getCurrentScore() >= THRESHOLD_MEDIUM) {
			decision = "MEDIUM_INTENT";
			actions = Arrays.asList("CONTINUE_SEQUENCE");
		} else {
			decision = "LOW_INTENT";
			actions = Arrays.asList("DROP_OR_NURTURE", "REDUCE_FREQUENCY");
		}

		DecisionLog log = new DecisionLog();
		log.setContactId(score.getContactId());
		log.setLeadId(score.getLeadId());
		log.setScore(score.getCurrentScore());
		log.setDecision(decision);
		log.setTriggeredActions(actions.toString());
		log.setTimestamp(LocalDateTime.now());
		Long accountId = appUserService.getLoggedInUserAccountId();
		if (accountId != null)
			log.setAccountId(accountId);
		decisionLogRepository.save(log);
	}

	// ─────────────────────────────────────────────────────────────────────────
	// CRUD
	// ─────────────────────────────────────────────────────────────────────────
	public List<LeadScore> getAllScores() {
		Long accountId = appUserService.getLoggedInUserAccountId();
		if (accountId == null)
			return leadScoreRepository.findAll();
		return leadScoreRepository.findByAccountId(accountId);
	}

	public LeadScore getScoreByContactId(Integer contactId) {
		return leadScoreRepository.findByContactId(contactId).orElse(null);
	}

	public LeadScore getScoreByLeadId(Integer leadId) {
		return leadScoreRepository.findByLeadId(leadId).orElse(null);
	}

	public List<ScoreEvent> getEventsByContact(Integer contactId) {
		return scoreEventRepository.findByContactIdOrderByTimestampDesc(contactId);
	}

	public List<DecisionLog> getDecisionsByContact(Integer contactId) {
		return decisionLogRepository.findByContactIdOrderByTimestampDesc(contactId);
	}

	public List<DecisionLog> getAllDecisions() {
		Long accountId = appUserService.getLoggedInUserAccountId();
		if (accountId == null)
			return decisionLogRepository.findAll();
		return decisionLogRepository.findByAccountId(accountId);
	}

	// ─────────────────────────────────────────────────────────────────────────
	// Helpers
	// ─────────────────────────────────────────────────────────────────────────
	private LeadScore getOrCreateScore(Integer contactId, Integer leadId) {
		return leadScoreRepository.findByContactId(contactId).orElseGet(() -> {
			LeadScore s = new LeadScore();
			s.setContactId(contactId);
			s.setLeadId(leadId);
			s.setCurrentScore(0);
			s.setStatus("LOW");
			s.setLastUpdated(LocalDateTime.now());
			Long accountId = appUserService.getLoggedInUserAccountId();
			if (accountId != null)
				s.setAccountId(accountId);
			return leadScoreRepository.save(s);
		});
	}

	private int resolveScoreDelta(String eventType) {
		if (eventType == null)
			return 0;
		switch (eventType.toUpperCase()) {
		case "OPEN":
			return SCORE_OPEN;
		case "CLICK":
			return SCORE_CLICK;
		case "REPLY":
			return SCORE_REPLY;
		case "NO_ENGAGEMENT":
			return SCORE_NO_ENGAGEMENT;
		default:
			return 0;
		}
	}

	private String resolveStatus(int score) {
		if (score >= THRESHOLD_HIGH)
			return "HIGH";
		if (score >= THRESHOLD_MEDIUM)
			return "MEDIUM";
		return "LOW";
	}
}