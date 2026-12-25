package com.codewithhimanshu.leadcollaboration.controller;

import com.codewithhimanshu.leadcollaboration.entity.*;
import com.codewithhimanshu.leadcollaboration.service.LeadCollaborationService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Map;

@RestController
@CrossOrigin(origins = "*", maxAge = 3600)
@RequestMapping("/api/lead-collaboration")
public class LeadCollaborationController {

	@Autowired
	private LeadCollaborationService collaborationService;

	// ─── Workspaces ───
	@GetMapping("/workspaces")
	public ResponseEntity<List<LeadCollaborationWorkspace>> getAllWorkspaces() {
		return ResponseEntity.ok(collaborationService.getAllWorkspaces());
	}

	@GetMapping("/dashboard-summary")
	public ResponseEntity<Map<String, Object>> getDashboardSummary() {
		return ResponseEntity.ok(collaborationService.getDashboardSummary());
	}

	@GetMapping("/workspaces/{id}")
	public ResponseEntity<LeadCollaborationWorkspace> getWorkspaceById(@PathVariable Long id) {
		return ResponseEntity.ok(collaborationService.getWorkspaceById(id));
	}

	@PostMapping("/workspaces")
	public ResponseEntity<LeadCollaborationWorkspace> createWorkspace(@RequestBody LeadCollaborationWorkspace workspace) {
		return ResponseEntity.ok(collaborationService.createWorkspace(workspace));
	}

	@PutMapping("/workspaces/{id}")
	public ResponseEntity<LeadCollaborationWorkspace> updateWorkspace(@PathVariable Long id, @RequestBody LeadCollaborationWorkspace workspace) {
		return ResponseEntity.ok(collaborationService.updateWorkspace(id, workspace));
	}

	@DeleteMapping("/workspaces/{id}")
	public ResponseEntity<Void> deleteWorkspace(@PathVariable Long id) {
		collaborationService.deleteWorkspace(id);
		return ResponseEntity.ok().build();
	}

	@GetMapping("/by-lead/{leadId}")
	public ResponseEntity<LeadCollaborationWorkspace> getWorkspaceByLeadId(@PathVariable Long leadId) {
		return ResponseEntity.ok(collaborationService.getWorkspaceByLeadId(leadId));
	}

	@PostMapping("/toggle-lead/{leadId}")
	public ResponseEntity<LeadCollaborationWorkspace> toggleLeadCollaboration(
			@PathVariable Long leadId,
			@RequestBody(required = false) LeadCollaborationWorkspace leadDetails) {
		return ResponseEntity.ok(collaborationService.toggleLeadCollaboration(leadId, leadDetails));
	}

	// ─── Shared Info & Visibility ───
	@GetMapping("/workspaces/{id}/shared-info")
	public ResponseEntity<List<LeadCollaborationSharedInfo>> getSharedInfoList(@PathVariable Long id) {
		return ResponseEntity.ok(collaborationService.getSharedInfoList(id));
	}

	@PostMapping("/workspaces/{id}/shared-info")
	public ResponseEntity<LeadCollaborationSharedInfo> updateSharedInfo(
			@PathVariable Long id,
			@RequestBody Map<String, String> body) {
		String fieldKey = body.get("fieldKey");
		String visibility = body.get("visibility");
		String fieldValue = body.get("fieldValue");
		return ResponseEntity.ok(collaborationService.updateSharedInfo(id, fieldKey, visibility, fieldValue));
	}

	@Autowired
	private com.codewithhimanshu.config.FileUploadProperties fileUploadProperties;

	// ─── Documents ───
	@GetMapping("/workspaces/{id}/documents")
	public ResponseEntity<List<LeadCollaborationDocument>> getDocuments(@PathVariable Long id) {
		return ResponseEntity.ok(collaborationService.getDocuments(id));
	}

	@PostMapping("/workspaces/{id}/documents")
	public ResponseEntity<LeadCollaborationDocument> addDocument(
			@PathVariable Long id,
			@RequestBody LeadCollaborationDocument doc) {
		return ResponseEntity.ok(collaborationService.addDocument(id, doc));
	}

	@PostMapping(value = "/workspaces/{id}/documents/upload", consumes = { "multipart/form-data" })
	public ResponseEntity<LeadCollaborationDocument> uploadDocument(
			@PathVariable Long id,
			@RequestParam(value = "file", required = false) org.springframework.web.multipart.MultipartFile file,
			@RequestParam(value = "fileName", required = false) String fileName,
			@RequestParam(value = "category", required = false) String category,
			@RequestParam(value = "version", required = false) String version,
			@RequestParam(value = "visibility", required = false) String visibility) {
		return ResponseEntity.ok(collaborationService.uploadDocument(id, file, fileName, category, version, visibility));
	}

	@GetMapping("/documents/{docId}/download")
	public ResponseEntity<org.springframework.core.io.Resource> downloadDocument(@PathVariable Long docId) throws java.io.IOException {
		LeadCollaborationDocument doc = collaborationService.getDocumentById(docId);
		if (doc.getStorageFileName() == null) {
			return ResponseEntity.notFound().build();
		}
		java.nio.file.Path path = java.nio.file.Paths.get(fileUploadProperties.getDocumentsPath(), doc.getStorageFileName());
		if (!java.nio.file.Files.exists(path)) {
			return ResponseEntity.notFound().build();
		}
		org.springframework.core.io.Resource res = new org.springframework.core.io.UrlResource(path.toUri());
		String ct = java.nio.file.Files.probeContentType(path);
		if (ct == null) ct = "application/octet-stream";
		return ResponseEntity.ok()
				.header(org.springframework.http.HttpHeaders.CONTENT_DISPOSITION, "attachment; filename=\"" + doc.getFileName() + "\"")
				.contentType(org.springframework.http.MediaType.parseMediaType(ct))
				.body(res);
	}

	@GetMapping("/documents/{docId}/view")
	public ResponseEntity<org.springframework.core.io.Resource> viewDocument(@PathVariable Long docId) throws java.io.IOException {
		LeadCollaborationDocument doc = collaborationService.getDocumentById(docId);
		if (doc.getStorageFileName() == null) {
			return ResponseEntity.notFound().build();
		}
		java.nio.file.Path path = java.nio.file.Paths.get(fileUploadProperties.getDocumentsPath(), doc.getStorageFileName());
		if (!java.nio.file.Files.exists(path)) {
			return ResponseEntity.notFound().build();
		}
		org.springframework.core.io.Resource res = new org.springframework.core.io.UrlResource(path.toUri());
		String ct = java.nio.file.Files.probeContentType(path);
		if (ct == null) ct = "application/pdf";
		return ResponseEntity.ok()
				.header(org.springframework.http.HttpHeaders.CONTENT_DISPOSITION, "inline; filename=\"" + doc.getFileName() + "\"")
				.contentType(org.springframework.http.MediaType.parseMediaType(ct))
				.body(res);
	}

	@PutMapping("/documents/{docId}/visibility")
	public ResponseEntity<LeadCollaborationDocument> updateDocumentVisibility(
			@PathVariable Long docId,
			@RequestBody Map<String, String> body) {
		String visibility = body.get("visibility");
		return ResponseEntity.ok(collaborationService.updateDocumentVisibility(docId, visibility));
	}

	@DeleteMapping("/documents/{docId}")
	public ResponseEntity<Void> deleteDocument(@PathVariable Long docId) {
		collaborationService.deleteDocument(docId);
		return ResponseEntity.ok().build();
	}

	// ─── Meetings ───
	@GetMapping("/workspaces/{id}/meetings")
	public ResponseEntity<List<LeadCollaborationMeeting>> getMeetings(@PathVariable Long id) {
		return ResponseEntity.ok(collaborationService.getMeetings(id));
	}

	@PostMapping("/workspaces/{id}/meetings")
	public ResponseEntity<LeadCollaborationMeeting> addMeeting(
			@PathVariable Long id,
			@RequestBody LeadCollaborationMeeting meeting) {
		return ResponseEntity.ok(collaborationService.addMeeting(id, meeting));
	}

	@PostMapping("/workspaces/{id}/meetings/{meetingId}/respond-reschedule")
	public ResponseEntity<LeadCollaborationMeeting> respondMeetingReschedule(
			@PathVariable Long id,
			@PathVariable Long meetingId,
			@RequestBody Map<String, String> body) {
		String decision = body.get("decision");
		return ResponseEntity.ok(collaborationService.respondMeetingReschedule(id, meetingId, decision));
	}

	// ─── Users / Stakeholders ───
	@GetMapping("/workspaces/{id}/users")
	public ResponseEntity<List<LeadCollaborationUser>> getWorkspaceUsers(@PathVariable Long id) {
		return ResponseEntity.ok(collaborationService.getWorkspaceUsers(id));
	}

	@PostMapping("/workspaces/{id}/users")
	public ResponseEntity<LeadCollaborationUser> addCustomerUser(
			@PathVariable Long id,
			@RequestBody LeadCollaborationUser user) {
		return ResponseEntity.ok(collaborationService.addCustomerUser(id, user));
	}

	// ─── Intelligence Cockpit ───
	@GetMapping("/workspaces/{id}/intelligence")
	public ResponseEntity<Map<String, Object>> getWorkspaceIntelligence(@PathVariable Long id) {
		return ResponseEntity.ok(collaborationService.getWorkspaceIntelligence(id));
	}

	// ─── Activity Tracker & Signals Endpoints ───
	@GetMapping("/activities")
	public ResponseEntity<List<Map<String, Object>>> getAllActivities(
			@RequestParam(value = "workspaceId", required = false) Long workspaceId,
			@RequestParam(value = "activityType", required = false) String activityType,
			@RequestParam(value = "signalCategory", required = false) String signalCategory,
			@RequestParam(value = "customerUser", required = false) String customerUser,
			@RequestParam(value = "documentId", required = false) Long documentId,
			@RequestParam(value = "dateRange", required = false) String dateRange) {
		return ResponseEntity.ok(collaborationService.getAllActivities(workspaceId, activityType, signalCategory, customerUser, documentId, dateRange));
	}

	@GetMapping("/activity-counters")
	public ResponseEntity<Map<String, Object>> getActivityCounters(@RequestParam(value = "workspaceId", required = false) Long workspaceId) {
		return ResponseEntity.ok(collaborationService.getActivityCounters(workspaceId));
	}

	@GetMapping("/workspaces/{id}/recommended-actions")
	public ResponseEntity<List<Map<String, Object>>> getRecommendedActions(@PathVariable Long id) {
		return ResponseEntity.ok(collaborationService.getRecommendedActions(id));
	}

	@GetMapping("/workspaces/{id}/buying-committee")
	public ResponseEntity<List<Map<String, Object>>> getBuyingCommittee(@PathVariable Long id) {
		return ResponseEntity.ok(collaborationService.getBuyingCommittee(id));
	}
}
