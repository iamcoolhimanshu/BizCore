package com.codewithhimanshu.leadcollaboration.controller;

import com.codewithhimanshu.leadcollaboration.entity.LeadCollaborationUser;
import com.codewithhimanshu.leadcollaboration.entity.LeadCollaborationWorkspace;
import com.codewithhimanshu.leadcollaboration.service.LeadCollaborationService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.time.LocalDateTime;
import java.util.Map;

@RestController
@CrossOrigin(origins = "*", maxAge = 3600)
@RequestMapping("/api/public/lead-collaboration")
public class LeadCollaborationPortalController {

	@Autowired
	private LeadCollaborationService collaborationService;

	@GetMapping("/workspace-info/{token}")
	public ResponseEntity<LeadCollaborationWorkspace> getWorkspaceByToken(@PathVariable String token) {
		return ResponseEntity.ok(collaborationService.getWorkspaceByToken(token));
	}

	@PostMapping("/auth/request-otp")
	public ResponseEntity<Map<String, Object>> requestOtp(@RequestBody Map<String, String> body) {
		String token = body.get("workspaceToken");
		String identifier = body.get("identifier");
		return ResponseEntity.ok(collaborationService.requestOtp(token, identifier));
	}

	@PostMapping("/auth/verify-otp")
	public ResponseEntity<Map<String, Object>> verifyOtp(@RequestBody Map<String, String> body) {
		String token = body.get("workspaceToken");
		String identifier = body.get("identifier");
		String otp = body.get("otp");
		return ResponseEntity.ok(collaborationService.verifyOtp(token, identifier, otp));
	}

	@GetMapping("/portal/{token}")
	public ResponseEntity<Map<String, Object>> getPublicPortalData(@PathVariable String token) {
		return ResponseEntity.ok(collaborationService.getPublicPortalData(token));
	}

	@Autowired
	private com.codewithhimanshu.config.FileUploadProperties fileUploadProperties;

	@GetMapping("/portal/{token}/documents/{docId}/download")
	public ResponseEntity<org.springframework.core.io.Resource> customerDownloadDocument(
			@PathVariable String token,
			@PathVariable Long docId,
			@RequestParam(value = "userEmail", required = false) String userEmail) throws java.io.IOException {
		com.codewithhimanshu.leadcollaboration.entity.LeadCollaborationDocument doc = collaborationService.getDocumentById(docId);
		if (doc.getStorageFileName() == null) {
			return ResponseEntity.notFound().build();
		}
		java.nio.file.Path path = java.nio.file.Paths.get(fileUploadProperties.getDocumentsPath(), doc.getStorageFileName());
		if (!java.nio.file.Files.exists(path)) {
			return ResponseEntity.notFound().build();
		}
		collaborationService.logDocumentAccess(token, docId, userEmail != null ? userEmail : "customer@portal.com", "DOWNLOAD");
		org.springframework.core.io.Resource res = new org.springframework.core.io.UrlResource(path.toUri());
		String ct = java.nio.file.Files.probeContentType(path);
		if (ct == null) ct = "application/octet-stream";
		return ResponseEntity.ok()
				.header(org.springframework.http.HttpHeaders.CONTENT_DISPOSITION, "attachment; filename=\"" + doc.getFileName() + "\"")
				.contentType(org.springframework.http.MediaType.parseMediaType(ct))
				.body(res);
	}

	@GetMapping("/portal/{token}/documents/{docId}/view")
	public ResponseEntity<org.springframework.core.io.Resource> customerViewDocument(
			@PathVariable String token,
			@PathVariable Long docId,
			@RequestParam(value = "userEmail", required = false) String userEmail) throws java.io.IOException {
		com.codewithhimanshu.leadcollaboration.entity.LeadCollaborationDocument doc = collaborationService.getDocumentById(docId);
		if (doc.getStorageFileName() == null) {
			return ResponseEntity.notFound().build();
		}
		java.nio.file.Path path = java.nio.file.Paths.get(fileUploadProperties.getDocumentsPath(), doc.getStorageFileName());
		if (!java.nio.file.Files.exists(path)) {
			return ResponseEntity.notFound().build();
		}
		collaborationService.logDocumentAccess(token, docId, userEmail != null ? userEmail : "customer@portal.com", "VIEW");
		org.springframework.core.io.Resource res = new org.springframework.core.io.UrlResource(path.toUri());
		String ct = java.nio.file.Files.probeContentType(path);
		if (ct == null) ct = "application/pdf";
		return ResponseEntity.ok()
				.header(org.springframework.http.HttpHeaders.CONTENT_DISPOSITION, "inline; filename=\"" + doc.getFileName() + "\"")
				.contentType(org.springframework.http.MediaType.parseMediaType(ct))
				.body(res);
	}

	@PostMapping("/portal/{token}/documents/{docId}/log-access")
	public ResponseEntity<Map<String, Object>> logDocumentAccess(
			@PathVariable String token,
			@PathVariable Long docId,
			@RequestBody Map<String, String> body) {
		String userEmail = body.get("userEmail");
		String accessType = body.get("accessType"); // "VIEW" or "DOWNLOAD"
		return ResponseEntity.ok(collaborationService.logDocumentAccess(token, docId, userEmail, accessType));
	}

	@PostMapping("/portal/{token}/meetings/{meetingId}/reschedule")
	public ResponseEntity<Map<String, Object>> requestMeetingReschedule(
			@PathVariable String token,
			@PathVariable Long meetingId,
			@RequestBody Map<String, String> body) {
		String newTimeStr = body.get("requestedNewTime");
		LocalDateTime newTime = newTimeStr != null ? LocalDateTime.parse(newTimeStr) : LocalDateTime.now().plusDays(2);
		String reason = body.get("reason");
		String userName = body.get("userName");
		return ResponseEntity.ok(collaborationService.requestMeetingReschedule(token, meetingId, newTime, reason, userName));
	}

	@PostMapping("/portal/{token}/register-stakeholder")
	public ResponseEntity<Map<String, Object>> registerCustomerStakeholder(
			@PathVariable String token,
			@RequestBody LeadCollaborationUser newUser) {
		return ResponseEntity.ok(collaborationService.registerCustomerStakeholder(token, newUser));
	}
}
