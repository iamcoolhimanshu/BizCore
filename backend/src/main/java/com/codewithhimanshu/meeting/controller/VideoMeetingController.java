package com.codewithhimanshu.meeting.controller;

import com.codewithhimanshu.meeting.entity.*;
import com.codewithhimanshu.meeting.service.GoogleMeetService;
import com.codewithhimanshu.meeting.service.JitsiMeetService;
import com.codewithhimanshu.meeting.service.VideoMeetingService;
import com.codewithhimanshu.partnerportal.service.PartnerPortalService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.format.annotation.DateTimeFormat;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.time.LocalDate;
import java.time.LocalDateTime;
import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/video-meeting")
@CrossOrigin("*")
public class VideoMeetingController {

	@Autowired
	private VideoMeetingService service;
	@Autowired
	private GoogleMeetService googleMeetService;
	@Autowired
	private JitsiMeetService jitsiMeetService;
	@Autowired
	private PartnerPortalService partnerPortalService;

	@Value("${projectPath}")
	private String projectPath;

	@GetMapping("/google/auth-url")
	public ResponseEntity<Map<String, String>> getGoogleAuthUrl() {
		String url = googleMeetService.buildAuthorizationUrl();
		return ResponseEntity.ok(Map.of("authUrl", url));
	}

	@GetMapping("/google/callback")
	public ResponseEntity<String> handleGoogleCallback(@RequestParam String code) {
		try {
			googleMeetService.exchangeCodeForTokens(code);
			return ResponseEntity.ok().header("Content-Type", "text/html").body("<html><body><script>"
					+ "window.opener && window.opener.postMessage({type:'GOOGLE_CONNECTED',status:'success'}, '*');"
					+ "window.close();" + "</script><p>Google connected! You can close this tab.</p></body></html>");
		} catch (Exception e) {
			return ResponseEntity.ok().header("Content-Type", "text/html").body("<html><body><script>"
					+ "window.opener && window.opener.postMessage({type:'GOOGLE_CONNECTED',status:'error',error:'"
					+ e.getMessage() + "'}, '*');" + "window.close();" + "</script><p>Error: " + e.getMessage()
					+ "</p></body></html>");
		}
	}

	@GetMapping("/google/status")
	public ResponseEntity<Map<String, Object>> getGoogleStatus() {
		return ResponseEntity.ok(googleMeetService.getConnectionStatus());
	}

	@DeleteMapping("/google/disconnect")
	public ResponseEntity<Map<String, String>> disconnectGoogle() {
		googleMeetService.disconnect();
		return ResponseEntity.ok(Map.of("status", "disconnected"));
	}

	@GetMapping("/jitsi/info")
	public ResponseEntity<Map<String, String>> getJitsiInfo() {
		return ResponseEntity
				.ok(Map.of("serverUrl", jitsiMeetService.getServerUrl(), "platform", "Jitsi Meet", "status", "ready"));
	}

	@GetMapping("/jitsi/links/{roomName}")
	public ResponseEntity<Map<String, String>> getJitsiLinks(@PathVariable String roomName) {
		try {
			return ResponseEntity.ok(jitsiMeetService.getMeetLinks(roomName));
		} catch (Exception e) {
			return ResponseEntity.status(500).body(Map.of("error", e.getMessage()));
		}
	}

	@PostMapping("/{id}/create-jitsi-meet")
	public ResponseEntity<?> createJitsiMeetForExisting(@PathVariable Integer id) {
		VideoMeeting_t meeting = service.getMeetingById(id);
		try {
			Map<String, String> meetDetails = jitsiMeetService.createMeetLink(meeting);
			meeting.setMeetingLink(meetDetails.get("meetLink"));
			meeting.setPlatformMeetingId(meetDetails.get("roomName")); // store roomName as ID
			meeting.setHostLink(meetDetails.get("hostLink"));
			meeting.setPlatform("Jitsi Meet");
			meeting.setSource("Jitsi Meet");
			VideoMeeting_t updated = service.updateMeeting(id, meeting);
			return ResponseEntity.ok(updated);
		} catch (Exception e) {
			return ResponseEntity.status(500).body(Map.of("error", e.getMessage()));
		}
	}

	@PostMapping("")
	public ResponseEntity<VideoMeeting_t> createMeeting(@RequestBody VideoMeeting_t data) {
		VideoMeeting_t saved = service.createMeeting(data);

		if (Boolean.TRUE.equals(data.getAutoCreateMeeting())) {

			if ("Google Meet".equalsIgnoreCase(saved.getPlatform())) {

				try {
					Map<String, String> meetDetails = googleMeetService.createMeetEvent(saved);
					saved.setMeetingLink(meetDetails.get("meetLink"));
					saved.setPlatformMeetingId(meetDetails.get("googleEventId"));
					saved.setHostLink(meetDetails.get("htmlLink"));
					saved.setSource("Google Meet API");
					saved = service.updateMeeting(saved.getId(), saved);
				} catch (Exception e) {
					System.err.println("Google Meet creation failed: " + e.getMessage());
				}

			} else if ("Jitsi Meet".equalsIgnoreCase(saved.getPlatform())) {

				try {
					Map<String, String> meetDetails = jitsiMeetService.createMeetLink(saved);
					saved.setMeetingLink(meetDetails.get("meetLink"));
					saved.setPlatformMeetingId(meetDetails.get("roomName"));
					saved.setHostLink(meetDetails.get("hostLink"));
					saved.setSource("Jitsi Meet");
					saved = service.updateMeeting(saved.getId(), saved);
				} catch (Exception e) {
					System.err.println("Jitsi Meet creation failed: " + e.getMessage());
				}
			}
		}

		return ResponseEntity.ok(saved);
	}

	@GetMapping("")
	public ResponseEntity<List<VideoMeeting_t>> getAllMeetings() {
		return ResponseEntity.ok(service.getAllMeetings());
	}

	@GetMapping("/{id}")
	public ResponseEntity<VideoMeeting_t> getMeetingById(@PathVariable Integer id) {
		return ResponseEntity.ok(service.getMeetingById(id));
	}

	@PutMapping("/{id}")
	public ResponseEntity<VideoMeeting_t> updateMeeting(@PathVariable Integer id, @RequestBody VideoMeeting_t data) {
		VideoMeeting_t updated = service.updateMeeting(id, data);

		if ("Google Meet".equalsIgnoreCase(updated.getPlatform()) && updated.getPlatformMeetingId() != null
				&& !updated.getPlatformMeetingId().isBlank()) {
			try {
				Map<String, String> meetDetails = googleMeetService.updateMeetEvent(updated.getPlatformMeetingId(),
						updated);
				updated.setMeetingLink(meetDetails.get("meetLink"));
				updated = service.updateMeeting(id, updated);
			} catch (Exception e) {
				System.err.println("Google Meet update failed: " + e.getMessage());
			}

		} else if ("Jitsi Meet".equalsIgnoreCase(updated.getPlatform()) && updated.getPlatformMeetingId() != null
				&& !updated.getPlatformMeetingId().isBlank()) {
			try {

				Map<String, String> meetDetails = jitsiMeetService.updateMeetLink(updated.getPlatformMeetingId(),
						updated);
				updated.setMeetingLink(meetDetails.get("meetLink"));
				updated = service.updateMeeting(id, updated);
			} catch (Exception e) {
				System.err.println("Jitsi Meet update failed: " + e.getMessage());
			}
		}

		return ResponseEntity.ok(updated);
	}

	@DeleteMapping("/{id}")
	public ResponseEntity<Void> deleteMeeting(@PathVariable Integer id) {
		VideoMeeting_t meeting = service.getMeetingById(id);

		if ("Google Meet".equalsIgnoreCase(meeting.getPlatform()) && meeting.getPlatformMeetingId() != null
				&& !meeting.getPlatformMeetingId().isBlank()) {
			try {
				googleMeetService.deleteMeetEvent(meeting.getPlatformMeetingId());
			} catch (Exception e) {
				System.err.println("Google event delete failed: " + e.getMessage());
			}

		} else if ("Jitsi Meet".equalsIgnoreCase(meeting.getPlatform()) && meeting.getPlatformMeetingId() != null) {

			jitsiMeetService.deleteMeetRoom(meeting.getPlatformMeetingId());
		}

		service.deleteMeeting(id);
		return ResponseEntity.noContent().build();
	}

	@PostMapping("/{id}/create-google-meet")
	public ResponseEntity<?> createGoogleMeetForExisting(@PathVariable Integer id) {
		VideoMeeting_t meeting = service.getMeetingById(id);
		try {
			Map<String, String> meetDetails = googleMeetService.createMeetEvent(meeting);
			meeting.setMeetingLink(meetDetails.get("meetLink"));
			meeting.setPlatformMeetingId(meetDetails.get("googleEventId"));
			meeting.setHostLink(meetDetails.get("htmlLink"));
			meeting.setPlatform("Google Meet");
			VideoMeeting_t updated = service.updateMeeting(id, meeting);
			return ResponseEntity.ok(updated);
		} catch (Exception e) {
			return ResponseEntity.status(500).body(Map.of("error", e.getMessage()));
		}
	}

	@PatchMapping("/{id}/status")
	public ResponseEntity<VideoMeeting_t> updateStatus(@PathVariable Integer id,
			@RequestBody Map<String, String> body) {
		String newStatus = body.get("status");
		String remarks = body.get("remarks");
		if (newStatus == null || newStatus.isBlank()) {
			return ResponseEntity.badRequest().build();
		}
		return ResponseEntity.ok(service.updateStatus(id, newStatus, remarks));
	}

	@PostMapping("/{id}/reschedule")
	public ResponseEntity<VideoMeeting_t> rescheduleMeeting(@PathVariable Integer id,
			@RequestBody Map<String, String> body) {

		LocalDate newDate = body.containsKey("newDate") ? LocalDate.parse(body.get("newDate")) : null;
		LocalDateTime newStart = body.containsKey("newStartTime") ? LocalDateTime.parse(body.get("newStartTime"))
				: null;
		LocalDateTime newEnd = body.containsKey("newEndTime") ? LocalDateTime.parse(body.get("newEndTime")) : null;
		String reason = body.get("reason");

		VideoMeeting_t rescheduled = service.rescheduleMeeting(id, newDate, newStart, newEnd, reason);
		VideoMeeting_t original = service.getMeetingById(id);

		if ("Google Meet".equalsIgnoreCase(original.getPlatform()) && original.getPlatformMeetingId() != null) {
			try {
				rescheduled.setStartTime(newStart);
				rescheduled.setEndTime(newEnd);
				Map<String, String> meetDetails = googleMeetService.updateMeetEvent(original.getPlatformMeetingId(),
						rescheduled);
				rescheduled.setPlatformMeetingId(original.getPlatformMeetingId());
				rescheduled.setMeetingLink(meetDetails.get("meetLink"));
				service.updateMeeting(rescheduled.getId(), rescheduled);
			} catch (Exception e) {
				System.err.println("Google Meet reschedule failed: " + e.getMessage());
			}
		} else if ("Jitsi Meet".equalsIgnoreCase(original.getPlatform()) && original.getPlatformMeetingId() != null) {

			rescheduled.setMeetingLink(original.getMeetingLink());
			rescheduled.setPlatformMeetingId(original.getPlatformMeetingId());
			service.updateMeeting(rescheduled.getId(), rescheduled);
		}

		return ResponseEntity.ok(rescheduled);
	}

	@GetMapping("/by-status/{status}")
	public ResponseEntity<List<VideoMeeting_t>> getByStatus(@PathVariable String status) {
		return ResponseEntity.ok(service.getMeetingsByStatus(status));
	}

	@GetMapping("/by-type/{type}")
	public ResponseEntity<List<VideoMeeting_t>> getByType(@PathVariable String type) {
		return ResponseEntity.ok(service.getMeetingsByType(type));
	}

	@GetMapping("/by-platform/{platform}")
	public ResponseEntity<List<VideoMeeting_t>> getByPlatform(@PathVariable String platform) {
		return ResponseEntity.ok(service.getMeetingsByPlatform(platform));
	}

	@GetMapping("/by-owner/{ownerUserId}")
	public ResponseEntity<List<VideoMeeting_t>> getByOwner(@PathVariable Long ownerUserId) {
		return ResponseEntity.ok(service.getMeetingsByOwner(ownerUserId));
	}

	@GetMapping("/by-date")
	public ResponseEntity<List<VideoMeeting_t>> getByDate(
			@RequestParam @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate date) {
		return ResponseEntity.ok(service.getMeetingsByDate(date));
	}

	@GetMapping("/by-date-range")
	public ResponseEntity<List<VideoMeeting_t>> getByDateRange(
			@RequestParam @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate from,
			@RequestParam @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate to) {
		return ResponseEntity.ok(service.getMeetingsByDateRange(from, to));
	}

	@GetMapping("/by-lead/{leadId}")
	public ResponseEntity<List<VideoMeeting_t>> getByLead(@PathVariable Integer leadId) {
		return ResponseEntity.ok(service.getMeetingsByLead(leadId));
	}

	@GetMapping("/by-contact/{contactId}")
	public ResponseEntity<List<VideoMeeting_t>> getByContact(@PathVariable Integer contactId) {
		return ResponseEntity.ok(service.getMeetingsByContact(contactId));
	}

	@GetMapping("/by-deal/{dealId}")
	public ResponseEntity<List<VideoMeeting_t>> getByDeal(@PathVariable Integer dealId) {
		return ResponseEntity.ok(service.getMeetingsByDeal(dealId));
	}

	@GetMapping("/by-ticket/{ticketId}")
	public ResponseEntity<List<VideoMeeting_t>> getByTicket(@PathVariable Integer ticketId) {
		return ResponseEntity.ok(service.getMeetingsByTicket(ticketId));
	}

	@GetMapping("/follow-up-pending")
	public ResponseEntity<List<VideoMeeting_t>> getFollowUpPending() {
		return ResponseEntity.ok(service.getFollowUpPending());
	}

	@GetMapping("/overdue-follow-ups")
	public ResponseEntity<List<VideoMeeting_t>> getOverdueFollowUps() {
		return ResponseEntity.ok(service.getOverdueFollowUps());
	}

	@PostMapping("/{meetingId}/participants")
	public ResponseEntity<VideoMeetingParticipant_t> addParticipant(@PathVariable Integer meetingId,
			@RequestBody VideoMeetingParticipant_t p) {
		return ResponseEntity.ok(service.addParticipant(meetingId, p));
	}

	@GetMapping("/{meetingId}/participants")
	public ResponseEntity<List<VideoMeetingParticipant_t>> getParticipants(@PathVariable Integer meetingId) {
		return ResponseEntity.ok(service.getParticipants(meetingId));
	}

	@PutMapping("/participants/{participantId}")
	public ResponseEntity<VideoMeetingParticipant_t> updateParticipant(@PathVariable Integer participantId,
			@RequestBody VideoMeetingParticipant_t p) {
		return ResponseEntity.ok(service.updateParticipant(participantId, p));
	}

	@DeleteMapping("/participants/{participantId}")
	public ResponseEntity<Void> deleteParticipant(@PathVariable Integer participantId) {
		service.deleteParticipant(participantId);
		return ResponseEntity.noContent().build();
	}

	@PostMapping("/{meetingId}/actions")
	public ResponseEntity<VideoMeetingAction_t> addAction(@PathVariable Integer meetingId,
			@RequestBody VideoMeetingAction_t action) {
		return ResponseEntity.ok(service.addAction(meetingId, action));
	}

	@GetMapping("/{meetingId}/actions")
	public ResponseEntity<List<VideoMeetingAction_t>> getActions(@PathVariable Integer meetingId) {
		return ResponseEntity.ok(service.getActions(meetingId));
	}

	@PutMapping("/actions/{actionId}")
	public ResponseEntity<VideoMeetingAction_t> updateAction(@PathVariable Integer actionId,
			@RequestBody VideoMeetingAction_t action) {
		return ResponseEntity.ok(service.updateAction(actionId, action));
	}

	@DeleteMapping("/actions/{actionId}")
	public ResponseEntity<Void> deleteAction(@PathVariable Integer actionId) {
		service.deleteAction(actionId);
		return ResponseEntity.noContent().build();
	}

	@GetMapping("/my-actions")
	public ResponseEntity<List<VideoMeetingAction_t>> getMyActions() {
		return ResponseEntity.ok(service.getMyActions());
	}

	@PostMapping("/{meetingId}/notes")
	public ResponseEntity<VideoMeetingNote_t> addNote(@PathVariable Integer meetingId,
			@RequestBody VideoMeetingNote_t note) {
		return ResponseEntity.ok(service.addNote(meetingId, note));
	}

	@GetMapping("/{meetingId}/notes")
	public ResponseEntity<List<VideoMeetingNote_t>> getNotes(@PathVariable Integer meetingId) {
		return ResponseEntity.ok(service.getNotes(meetingId));
	}

	@PutMapping("/notes/{noteId}")
	public ResponseEntity<VideoMeetingNote_t> updateNote(@PathVariable Integer noteId,
			@RequestBody VideoMeetingNote_t note) {
		return ResponseEntity.ok(service.updateNote(noteId, note));
	}

	@DeleteMapping("/notes/{noteId}")
	public ResponseEntity<Void> deleteNote(@PathVariable Integer noteId) {
		service.deleteNote(noteId);
		return ResponseEntity.noContent().build();
	}

	@GetMapping("/{meetingId}/audit-log")
	public ResponseEntity<List<VideoMeetingAuditLog_t>> getAuditLog(@PathVariable Integer meetingId) {
		return ResponseEntity.ok(service.getAuditLog(meetingId));
	}

	@GetMapping("/dashboard")
	public ResponseEntity<Map<String, Object>> getDashboard() {
		return ResponseEntity.ok(service.getDashboardSummary());
	}

	
	@PostMapping(value = "/{id}/send-email", consumes = { "multipart/form-data", "application/json" })
	public ResponseEntity<Map<String, String>> sendMeetingEmail(@PathVariable Integer id,
			@RequestParam(required = false) String to, @RequestParam(required = false) String subject,
			@RequestParam(required = false) String body, @RequestParam(required = false) String emailType,
			@RequestParam(value = "attachments", required = false) List<org.springframework.web.multipart.MultipartFile> attachments) {
		try {
			partnerPortalService.sendMeetingEmailWithAttachments(id, to, subject, body, emailType, attachments);
			int attCount = attachments != null ? attachments.size() : 0;
			return ResponseEntity.ok(
					Map.of("status", "sent", "meetingId", String.valueOf(id), "attachments", String.valueOf(attCount)));
		} catch (Exception e) {
			return ResponseEntity.status(500).body(Map.of("error", e.getMessage()));
		}
	}
}