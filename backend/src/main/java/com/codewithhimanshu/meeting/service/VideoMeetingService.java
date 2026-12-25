package com.codewithhimanshu.meeting.service;

import com.codewithhimanshu.meeting.entity.*;
import com.codewithhimanshu.meeting.repository.*;
import com.codewithhimanshu.users.service1.AppUserServiceImpl;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDate;
import java.time.LocalDateTime;
import java.time.Year;
import java.util.HashMap;
import java.util.List;
import java.util.Map;

@Service
public class VideoMeetingService {

	@Autowired
	private VideoMeetingRepository meetingRepo;

	@Autowired
	private VideoMeetingParticipantRepository participantRepo;

	@Autowired
	private VideoMeetingActionRepository actionRepo;

	@Autowired
	private VideoMeetingNoteRepository noteRepo;

	@Autowired
	private VideoMeetingAuditLogRepository auditRepo;

	@Autowired
	private AppUserServiceImpl appUserService;

	// ─────────────────────────────────────────────────────────────────────────
	// SEQUENCE NUMBER GENERATION
	// ─────────────────────────────────────────────────────────────────────────

	private String generateMeetingNumber(Long accountId) {
		int year = Year.now().getValue();
		List<String> latest = meetingRepo.findLatestMeetingNumbers(accountId);
		int next = 1;
		if (!latest.isEmpty() && latest.get(0) != null) {
			try {
				String last = latest.get(0);
				String[] parts = last.split("-");
				next = Integer.parseInt(parts[parts.length - 1]) + 1;
			} catch (Exception ignored) {
			}
		}
		return String.format("VM-%d-%06d", year, next);
	}

	// ─────────────────────────────────────────────────────────────────────────
	// AUDIT HELPER
	// ─────────────────────────────────────────────────────────────────────────

	private void logAudit(Integer meetingId, Long accountId, String action, String fieldChanged, String oldVal,
			String newVal, String remarks) {
		VideoMeetingAuditLog_t log = new VideoMeetingAuditLog_t();
		log.setMeetingId(meetingId);
		log.setAccountId(accountId);
		log.setAction(action);
		log.setFieldChanged(fieldChanged);
		log.setOldValue(oldVal);
		log.setNewValue(newVal);
		log.setRemarks(remarks);
		try {
			Long userId = appUserService.getLoggedInUserId();
			log.setPerformedByUserId(userId);
			log.setPerformedByName(appUserService.getLoggedInUserEmail());
		} catch (Exception ignored) {
		}
		auditRepo.save(log);
	}

	// ─────────────────────────────────────────────────────────────────────────
	// MEETING CRUD
	// ─────────────────────────────────────────────────────────────────────────

	@Transactional
	public VideoMeeting_t createMeeting(VideoMeeting_t data) {
		Long accountId = appUserService.getLoggedInUserAccountId();
		if (accountId != null) {
			data.setAccountId(accountId);
		}

		// Auto-generate meeting number
		data.setMeetingNumber(generateMeetingNumber(accountId));

		// Default status if not set
		if (data.getStatus() == null || data.getStatus().isBlank()) {
			data.setStatus("Planned");
		}

		// Stamp owner as logged-in user if not explicitly set
		if (data.getOwnerUserId() == null) {
			try {
				data.setOwnerUserId(appUserService.getLoggedInUserId());
			} catch (Exception ignored) {
			}
		}

		data.setIsActive(true);
		data.setLastActivityDate(LocalDateTime.now());

		VideoMeeting_t saved = meetingRepo.save(data);
		logAudit(saved.getId(), accountId, "CREATED", null, null, saved.getMeetingNumber(), "Meeting created");
		return saved;
	}

	public List<VideoMeeting_t> getAllMeetings() {
		Long accountId = appUserService.getLoggedInUserAccountId();
		if (accountId == null) {
			return meetingRepo.findAll();
		}
		return meetingRepo.findByAccountId(accountId);
	}

	public VideoMeeting_t getMeetingById(Integer id) {
		return meetingRepo.findById(id).orElseThrow(() -> new RuntimeException("Meeting not found with id: " + id));
	}

	@Transactional
	public VideoMeeting_t updateMeeting(Integer id, VideoMeeting_t data) {
		VideoMeeting_t existing = getMeetingById(id);
		Long accountId = existing.getAccountId();
		String oldStatus = existing.getStatus();

		// Preserve system fields
		data.setId(id);
		data.setMeetingNumber(existing.getMeetingNumber());
		data.setAccountId(accountId);
		data.setLastActivityDate(LocalDateTime.now());

		// Compute actual duration if times provided
		if (data.getActualStartTime() != null && data.getActualEndTime() != null
				&& data.getActualDurationMinutes() == null) {
			long mins = java.time.Duration.between(data.getActualStartTime(), data.getActualEndTime()).toMinutes();
			data.setActualDurationMinutes((int) mins);
		}

		VideoMeeting_t updated = meetingRepo.save(data);

		// Log status change separately
		if (!oldStatus.equals(data.getStatus())) {
			logAudit(id, accountId, "STATUS_CHANGED", "status", oldStatus, data.getStatus(), null);
		} else {
			logAudit(id, accountId, "UPDATED", null, null, null, "Meeting updated");
		}
		return updated;
	}

	@Transactional
	public void deleteMeeting(Integer id) {
		VideoMeeting_t existing = getMeetingById(id);
		existing.setIsActive(false);
		existing.setStatus("Cancelled");
		existing.setLastActivityDate(LocalDateTime.now());
		meetingRepo.save(existing);
		logAudit(id, existing.getAccountId(), "CANCELLED", "isActive", "true", "false", "Soft deleted");
	}

	// ─────────────────────────────────────────────────────────────────────────
	// STATUS TRANSITIONS
	// ─────────────────────────────────────────────────────────────────────────

	@Transactional
	public VideoMeeting_t updateStatus(Integer id, String newStatus, String remarks) {
		VideoMeeting_t meeting = getMeetingById(id);
		String old = meeting.getStatus();
		meeting.setStatus(newStatus);
		meeting.setLastActivityDate(LocalDateTime.now());

		if ("In Progress".equals(newStatus) && meeting.getActualStartTime() == null) {
			meeting.setActualStartTime(LocalDateTime.now());
		}
		if (("Completed".equals(newStatus) || "No Show".equals(newStatus)) && meeting.getActualEndTime() == null) {
			meeting.setActualEndTime(LocalDateTime.now());
			if (meeting.getActualStartTime() != null) {
				long mins = java.time.Duration.between(meeting.getActualStartTime(), meeting.getActualEndTime())
						.toMinutes();
				meeting.setActualDurationMinutes((int) mins);
			}
		}
		if ("Cancelled".equals(newStatus)) {
			meeting.setCancelledOn(LocalDateTime.now());
			if (remarks != null)
				meeting.setCancellationReason(remarks);
			try {
				meeting.setCancelledByUserId(appUserService.getLoggedInUserId());
			} catch (Exception ignored) {
			}
		}
		meetingRepo.save(meeting);
		logAudit(id, meeting.getAccountId(), "STATUS_CHANGED", "status", old, newStatus, remarks);
		return meeting;
	}

	@Transactional
	public VideoMeeting_t rescheduleMeeting(Integer id, LocalDate newDate, LocalDateTime newStart, LocalDateTime newEnd,
			String reason) {
		VideoMeeting_t old = getMeetingById(id);
		// Mark old as rescheduled
		old.setStatus("Rescheduled");
		old.setLastActivityDate(LocalDateTime.now());
		meetingRepo.save(old);

		// Clone into a new meeting
		VideoMeeting_t neo = new VideoMeeting_t();
		neo.setAccountId(old.getAccountId());
		neo.setMeetingTitle(old.getMeetingTitle());
		neo.setMeetingType(old.getMeetingType());
		neo.setMeetingCategory(old.getMeetingCategory());
		neo.setPurpose(old.getPurpose());
		neo.setDescription(old.getDescription());
		neo.setPriority(old.getPriority());
		neo.setStatus("Scheduled");
		neo.setSource(old.getSource());
		neo.setMeetingDate(newDate);
		neo.setStartTime(newStart);
		neo.setEndTime(newEnd);
		if (newStart != null && newEnd != null) {
			neo.setPlannedDurationMinutes((int) java.time.Duration.between(newStart, newEnd).toMinutes());
		}
		neo.setTimeZone(old.getTimeZone());
		neo.setLeadId(old.getLeadId());
		neo.setContactId(old.getContactId());
		neo.setAccountIdRef(old.getAccountIdRef());
		neo.setDealId(old.getDealId());
		neo.setTicketId(old.getTicketId());
		neo.setOwnerUserId(old.getOwnerUserId());
		neo.setHostUserId(old.getHostUserId());
		neo.setPlatform(old.getPlatform());
		neo.setMeetingLink(old.getMeetingLink());
		neo.setAgenda(old.getAgenda());
		neo.setRescheduledFromMeetingId(old.getId());
		neo.setIsActive(true);
		neo.setLastActivityDate(LocalDateTime.now());
		neo.setMeetingNumber(generateMeetingNumber(old.getAccountId()));

		VideoMeeting_t saved = meetingRepo.save(neo);

		// Back-link old → new
		old.setRescheduledToMeetingId(saved.getId());
		meetingRepo.save(old);

		logAudit(old.getId(), old.getAccountId(), "RESCHEDULED", "status", "Scheduled", "Rescheduled",
				"Rescheduled to " + saved.getMeetingNumber() + ". Reason: " + reason);
		logAudit(saved.getId(), saved.getAccountId(), "CREATED", null, null, saved.getMeetingNumber(),
				"Rescheduled from " + old.getMeetingNumber());
		return saved;
	}

	// ─────────────────────────────────────────────────────────────────────────
	// FILTER / SEARCH
	// ─────────────────────────────────────────────────────────────────────────

	public List<VideoMeeting_t> getMeetingsByStatus(String status) {
		Long accountId = appUserService.getLoggedInUserAccountId();
		return meetingRepo.findByAccountIdAndStatus(accountId, status);
	}

	public List<VideoMeeting_t> getMeetingsByType(String type) {
		Long accountId = appUserService.getLoggedInUserAccountId();
		return meetingRepo.findByAccountIdAndMeetingType(accountId, type);
	}

	public List<VideoMeeting_t> getMeetingsByPlatform(String platform) {
		Long accountId = appUserService.getLoggedInUserAccountId();
		return meetingRepo.findByAccountIdAndPlatform(accountId, platform);
	}

	public List<VideoMeeting_t> getMeetingsByOwner(Long ownerUserId) {
		Long accountId = appUserService.getLoggedInUserAccountId();
		return meetingRepo.findByAccountIdAndOwnerUserId(accountId, ownerUserId);
	}

	public List<VideoMeeting_t> getMeetingsByDate(LocalDate date) {
		Long accountId = appUserService.getLoggedInUserAccountId();
		return meetingRepo.findByAccountIdAndMeetingDate(accountId, date);
	}

	public List<VideoMeeting_t> getMeetingsByDateRange(LocalDate from, LocalDate to) {
		Long accountId = appUserService.getLoggedInUserAccountId();
		return meetingRepo.findByAccountIdAndDateRange(accountId, from, to);
	}

	// ─────────────────────────────────────────────────────────────────────────
	// CRM LINKAGES
	// ─────────────────────────────────────────────────────────────────────────

	public List<VideoMeeting_t> getMeetingsByLead(Integer leadId) {
		Long accountId = appUserService.getLoggedInUserAccountId();
		return meetingRepo.findByAccountIdAndLeadId(accountId, leadId);
	}

	public List<VideoMeeting_t> getMeetingsByContact(Integer contactId) {
		Long accountId = appUserService.getLoggedInUserAccountId();
		return meetingRepo.findByAccountIdAndContactId(accountId, contactId);
	}

	public List<VideoMeeting_t> getMeetingsByDeal(Integer dealId) {
		Long accountId = appUserService.getLoggedInUserAccountId();
		return meetingRepo.findByAccountIdAndDealId(accountId, dealId);
	}

	public List<VideoMeeting_t> getMeetingsByTicket(Integer ticketId) {
		Long accountId = appUserService.getLoggedInUserAccountId();
		return meetingRepo.findByAccountIdAndTicketId(accountId, ticketId);
	}

	public List<VideoMeeting_t> getFollowUpPending() {
		Long accountId = appUserService.getLoggedInUserAccountId();
		return meetingRepo.findFollowUpPending(accountId);
	}

	public List<VideoMeeting_t> getOverdueFollowUps() {
		Long accountId = appUserService.getLoggedInUserAccountId();
		return meetingRepo.findOverdueFollowUps(accountId, LocalDate.now());
	}

	// ─────────────────────────────────────────────────────────────────────────
	// PARTICIPANTS
	// ─────────────────────────────────────────────────────────────────────────

	@Transactional
	public VideoMeetingParticipant_t addParticipant(Integer meetingId, VideoMeetingParticipant_t p) {
		getMeetingById(meetingId); // validate meeting exists
		Long accountId = appUserService.getLoggedInUserAccountId();
		p.setMeetingId(meetingId);
		if (accountId != null)
			p.setAccountId(accountId);
		VideoMeetingParticipant_t saved = participantRepo.save(p);

		// Sync count on meeting
		syncParticipantCount(meetingId);
		return saved;
	}

	public List<VideoMeetingParticipant_t> getParticipants(Integer meetingId) {
		return participantRepo.findByMeetingId(meetingId);
	}

	public VideoMeetingParticipant_t updateParticipant(Integer participantId, VideoMeetingParticipant_t p) {
		VideoMeetingParticipant_t existing = participantRepo.findById(participantId)
				.orElseThrow(() -> new RuntimeException("Participant not found: " + participantId));
		p.setId(participantId);
		p.setMeetingId(existing.getMeetingId());
		p.setAccountId(existing.getAccountId());
		VideoMeetingParticipant_t saved = participantRepo.save(p);
		syncParticipantCount(existing.getMeetingId());
		return saved;
	}

	@Transactional
	public void deleteParticipant(Integer participantId) {
		VideoMeetingParticipant_t p = participantRepo.findById(participantId)
				.orElseThrow(() -> new RuntimeException("Participant not found: " + participantId));
		participantRepo.deleteById(participantId);
		syncParticipantCount(p.getMeetingId());
	}

	private void syncParticipantCount(Integer meetingId) {
		VideoMeeting_t meeting = getMeetingById(meetingId);
		long total = participantRepo.countByMeetingId(meetingId);
		long attended = participantRepo.countByMeetingIdAndAttendanceStatus(meetingId, "Attended");
		meeting.setTotalInvitedParticipants((int) total);
		meeting.setTotalAttendedParticipants((int) attended);
		if (total > 0) {
			meeting.setJoinRate((attended * 100.0) / total);
		}
		meetingRepo.save(meeting);
	}

	// ─────────────────────────────────────────────────────────────────────────
	// ACTION ITEMS
	// ─────────────────────────────────────────────────────────────────────────

	public VideoMeetingAction_t addAction(Integer meetingId, VideoMeetingAction_t action) {
		getMeetingById(meetingId);
		Long accountId = appUserService.getLoggedInUserAccountId();
		action.setMeetingId(meetingId);
		if (accountId != null)
			action.setAccountId(accountId);
		if (action.getStatus() == null)
			action.setStatus("Pending");
		return actionRepo.save(action);
	}

	public List<VideoMeetingAction_t> getActions(Integer meetingId) {
		return actionRepo.findByMeetingId(meetingId);
	}

	public VideoMeetingAction_t updateAction(Integer actionId, VideoMeetingAction_t action) {
		VideoMeetingAction_t existing = actionRepo.findById(actionId)
				.orElseThrow(() -> new RuntimeException("Action not found: " + actionId));
		action.setId(actionId);
		action.setMeetingId(existing.getMeetingId());
		action.setAccountId(existing.getAccountId());
		if ("Completed".equals(action.getStatus()) && existing.getCompletedOn() == null) {
			action.setCompletedOn(LocalDateTime.now());
		}
		return actionRepo.save(action);
	}

	public void deleteAction(Integer actionId) {
		actionRepo.deleteById(actionId);
	}

	public List<VideoMeetingAction_t> getMyActions() {
		Long accountId = appUserService.getLoggedInUserAccountId();
		Long userId = appUserService.getLoggedInUserId();
		return actionRepo.findByAccountIdAndAssignedToUserId(accountId, userId);
	}

	// ─────────────────────────────────────────────────────────────────────────
	// NOTES
	// ─────────────────────────────────────────────────────────────────────────

	public VideoMeetingNote_t addNote(Integer meetingId, VideoMeetingNote_t note) {
		getMeetingById(meetingId);
		Long accountId = appUserService.getLoggedInUserAccountId();
		note.setMeetingId(meetingId);
		if (accountId != null)
			note.setAccountId(accountId);
		try {
			note.setAddedByUserId(appUserService.getLoggedInUserId());
			note.setAddedByName(appUserService.getLoggedInUserEmail());
		} catch (Exception ignored) {
		}
		return noteRepo.save(note);
	}

	public List<VideoMeetingNote_t> getNotes(Integer meetingId) {
		return noteRepo.findByMeetingId(meetingId);
	}

	public VideoMeetingNote_t updateNote(Integer noteId, VideoMeetingNote_t note) {
		VideoMeetingNote_t existing = noteRepo.findById(noteId)
				.orElseThrow(() -> new RuntimeException("Note not found: " + noteId));
		note.setId(noteId);
		note.setMeetingId(existing.getMeetingId());
		note.setAccountId(existing.getAccountId());
		note.setAddedByUserId(existing.getAddedByUserId());
		note.setAddedByName(existing.getAddedByName());
		return noteRepo.save(note);
	}

	public void deleteNote(Integer noteId) {
		noteRepo.deleteById(noteId);
	}

	// ─────────────────────────────────────────────────────────────────────────
	// AUDIT LOG
	// ─────────────────────────────────────────────────────────────────────────

	public List<VideoMeetingAuditLog_t> getAuditLog(Integer meetingId) {
		return auditRepo.findByMeetingIdOrderByCreatedAtDesc(meetingId);
	}

	// ─────────────────────────────────────────────────────────────────────────
	// DASHBOARD / REPORTS
	// ─────────────────────────────────────────────────────────────────────────

	public Map<String, Object> getDashboardSummary() {
		Long accountId = appUserService.getLoggedInUserAccountId();
		Map<String, Object> summary = new HashMap<>();

		// Status breakdown
		List<Object[]> statusRows = meetingRepo.countByStatus(accountId);
		Map<String, Long> statusMap = new HashMap<>();
		for (Object[] row : statusRows) {
			statusMap.put((String) row[0], (Long) row[1]);
		}
		summary.put("byStatus", statusMap);

		// Type breakdown
		List<Object[]> typeRows = meetingRepo.countByType(accountId);
		Map<String, Long> typeMap = new HashMap<>();
		for (Object[] row : typeRows) {
			typeMap.put((String) row[0], (Long) row[1]);
		}
		summary.put("byType", typeMap);

		// Platform breakdown
		List<Object[]> platformRows = meetingRepo.countByPlatform(accountId);
		Map<String, Long> platformMap = new HashMap<>();
		for (Object[] row : platformRows) {
			platformMap.put((String) row[0], (Long) row[1]);
		}
		summary.put("byPlatform", platformMap);

		// Average duration
		summary.put("avgActualDurationMinutes", meetingRepo.avgActualDuration(accountId));

		// Pending follow-ups count
		summary.put("followUpPendingCount", meetingRepo.findFollowUpPending(accountId).size());

		// Overdue follow-ups count
		summary.put("overdueFollowUpCount", meetingRepo.findOverdueFollowUps(accountId, LocalDate.now()).size());

		// Today's meetings
		summary.put("todaysMeetings", meetingRepo.findByAccountIdAndMeetingDate(accountId, LocalDate.now()));

		// Upcoming 7-day meetings
		summary.put("upcomingMeetings",
				meetingRepo.findByAccountIdAndDateRange(accountId, LocalDate.now(), LocalDate.now().plusDays(7)));

		return summary;
	}
}