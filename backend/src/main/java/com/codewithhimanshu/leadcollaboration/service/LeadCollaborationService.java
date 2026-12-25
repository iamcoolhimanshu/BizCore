package com.codewithhimanshu.leadcollaboration.service;

import com.codewithhimanshu.config.EmailService;
import com.codewithhimanshu.exceptions.ResourceNotFoundException;
import com.codewithhimanshu.leadcollaboration.entity.*;
import com.codewithhimanshu.leadcollaboration.repository.*;
import com.codewithhimanshu.users.service1.AppUserService;
import lombok.extern.slf4j.Slf4j;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDateTime;
import java.util.*;

@Slf4j
@Service("leadCollaborationService")
public class LeadCollaborationService {

	@Autowired
	private LeadCollaborationWorkspaceRepository workspaceRepository;

	@Autowired
	private LeadCollaborationUserRepository userRepository;

	@Autowired
	private LeadCollaborationSharedInfoRepository sharedInfoRepository;

	@Autowired
	private LeadCollaborationDocumentRepository documentRepository;

	@Autowired
	private LeadCollaborationMeetingRepository meetingRepository;

	@Autowired
	private LeadCollaborationActivityLogRepository activityLogRepository;

	@Autowired
	private LeadCollaborationSignalRepository signalRepository;

	@Autowired
	private AppUserService appUserService;

	@Autowired
	private EmailService emailService;

	// ─── Workspace Lifecycle Management ───

	public List<LeadCollaborationWorkspace> getAllWorkspaces() {
		Long accountId = appUserService.getLoggedInUserAccountId();
		if (accountId == null) {
			return workspaceRepository.findAllByOrderByIdDesc();
		}
		List<LeadCollaborationWorkspace> list = workspaceRepository.findByAccountIdOrderByIdDesc(accountId);
		if (list.isEmpty()) {
			return workspaceRepository.findAllByOrderByIdDesc();
		}
		return list;
	}

	public LeadCollaborationWorkspace getWorkspaceByLeadId(Long leadId) {
		if (leadId == null) return null;
		Long accountId = appUserService.getLoggedInUserAccountId();
		if (accountId != null) {
			Optional<LeadCollaborationWorkspace> opt = workspaceRepository.findFirstByAccountIdAndLeadIdOrderByIdDesc(accountId, leadId);
			if (opt.isPresent()) {
				return opt.get();
			}
		}
		return workspaceRepository.findFirstByLeadIdOrderByIdDesc(leadId).orElse(null);
	}

	@Transactional
	public synchronized LeadCollaborationWorkspace toggleLeadCollaboration(Long leadId, LeadCollaborationWorkspace details) {
		Long accountId = appUserService.getLoggedInUserAccountId();
		Long userId = appUserService.getLoggedInUserId();
		
		Optional<LeadCollaborationWorkspace> opt = Optional.empty();
		if (accountId != null) {
			opt = workspaceRepository.findFirstByAccountIdAndLeadIdOrderByIdDesc(accountId, leadId);
		}
		if (!opt.isPresent()) {
			opt = workspaceRepository.findFirstByLeadIdOrderByIdDesc(leadId);
		}

		if (opt.isPresent()) {
			LeadCollaborationWorkspace existing = opt.get();
			if ("Active".equalsIgnoreCase(existing.getStatus())) {
				existing.setStatus("Disabled");
			} else {
				existing.setStatus("Active");
			}
			if (accountId != null && existing.getAccountId() == null) {
				existing.setAccountId(accountId);
			}
			if (details != null) {
				if (details.getLeadTitle() != null && !details.getLeadTitle().trim().isEmpty()) existing.setLeadTitle(details.getLeadTitle());
				if (details.getCustomerName() != null && !details.getCustomerName().trim().isEmpty()) existing.setCustomerName(details.getCustomerName());
				if (details.getCompanyName() != null && !details.getCompanyName().trim().isEmpty()) existing.setCompanyName(details.getCompanyName());
				if (details.getAccountManagerName() != null && !details.getAccountManagerName().trim().isEmpty()) existing.setAccountManagerName(details.getAccountManagerName());
				if (details.getAccountManagerEmail() != null && !details.getAccountManagerEmail().trim().isEmpty()) existing.setAccountManagerEmail(details.getAccountManagerEmail());
				if (details.getAccountManagerPhone() != null && !details.getAccountManagerPhone().trim().isEmpty()) existing.setAccountManagerPhone(details.getAccountManagerPhone());
			}
			existing.setUpdatedBy(userId);
			existing.setUpdatedAt(LocalDateTime.now());
			return workspaceRepository.save(existing);
		} else {
			LeadCollaborationWorkspace ws = new LeadCollaborationWorkspace();
			ws.setAccountId(accountId != null ? accountId : 1L);
			ws.setLeadId(leadId);
			ws.setCreatedBy(userId);
			ws.setUpdatedBy(userId);
			ws.setWorkspaceToken(UUID.randomUUID().toString().replace("-", "").substring(0, 16));
			ws.setStatus("Active");
			ws.setEngagementScore(20);
			ws.setEngagementLevel("Low");

			if (details != null) {
				ws.setLeadTitle(details.getLeadTitle());
				ws.setCustomerName(details.getCustomerName());
				ws.setCompanyName(details.getCompanyName());
				ws.setAccountManagerName(details.getAccountManagerName());
				ws.setAccountManagerEmail(details.getAccountManagerEmail());
				ws.setAccountManagerPhone(details.getAccountManagerPhone());
			}
			if (ws.getLeadTitle() == null || ws.getLeadTitle().trim().isEmpty()) {
				ws.setLeadTitle("Lead #" + leadId);
			}
			LeadCollaborationWorkspace saved = workspaceRepository.save(ws);
			initializeDefaultFields(saved.getId(), ws.getAccountId(), userId);
			return saved;
		}
	}

	public LeadCollaborationWorkspace getWorkspaceById(Long id) {
		return workspaceRepository.findById(id)
				.orElseThrow(() -> new ResourceNotFoundException("Collaboration Workspace not found with id: " + id));
	}

	public LeadCollaborationWorkspace createWorkspace(LeadCollaborationWorkspace workspace) {
		Long accountId = appUserService.getLoggedInUserAccountId();
		Long userId = appUserService.getLoggedInUserId();

		if (workspace.getLeadId() != null) {
			Optional<LeadCollaborationWorkspace> existingOpt = Optional.empty();
			if (accountId != null) {
				existingOpt = workspaceRepository.findFirstByAccountIdAndLeadIdOrderByIdDesc(accountId, workspace.getLeadId());
			}
			if (!existingOpt.isPresent()) {
				existingOpt = workspaceRepository.findFirstByLeadIdOrderByIdDesc(workspace.getLeadId());
			}
			if (existingOpt.isPresent()) {
				LeadCollaborationWorkspace existing = existingOpt.get();
				existing.setStatus("Active");
				if (workspace.getLeadTitle() != null) existing.setLeadTitle(workspace.getLeadTitle());
				if (workspace.getCustomerName() != null) existing.setCustomerName(workspace.getCustomerName());
				if (workspace.getCompanyName() != null) existing.setCompanyName(workspace.getCompanyName());
				existing.setUpdatedBy(userId);
				existing.setUpdatedAt(LocalDateTime.now());
				return workspaceRepository.save(existing);
			}
		}

		workspace.setAccountId(accountId);
		workspace.setCreatedBy(userId);
		workspace.setUpdatedBy(userId);
		if (workspace.getWorkspaceToken() == null || workspace.getWorkspaceToken().trim().isEmpty()) {
			workspace.setWorkspaceToken(UUID.randomUUID().toString().replace("-", "").substring(0, 16));
		}
		if (workspace.getStatus() == null) workspace.setStatus("Active");
		if (workspace.getEngagementScore() == null) workspace.setEngagementScore(15);
		if (workspace.getEngagementLevel() == null) workspace.setEngagementLevel("Low");

		LeadCollaborationWorkspace saved = workspaceRepository.save(workspace);

		// Initialize default field visibility map per BRD Section 5
		initializeDefaultFields(saved.getId(), accountId, userId);

		return saved;
	}

	private void initializeDefaultFields(Long workspaceId, Long accountId, Long userId) {
		String[][] defaultFields = {
				{"Customer Name", "Customer Name", "Customer Visible"},
				{"Project Name", "Project Name", "Customer Visible"},
				{"Requirement", "Scope & Requirements", "Customer Visible"},
				{"Estimated Quantity", "Estimated Quantity", "Customer Visible"},
				{"Expected Order Value", "Expected Order Value", "Internal Only"},
				{"Competitor", "Competitor Evaluation", "Internal Only"},
				{"Probability", "Opportunity Win Probability", "Internal Only"},
				{"Internal Remarks", "Internal Sales Remarks", "Internal Only"},
				{"Customer Requirement Notes", "Customer Requirement Notes", "Customer Visible"},
				{"Meeting Notes", "Key Discussion Points", "Customer Visible"},
				{"Commercial Discussion", "Commercial Terms & Price", "Internal Only"},
				{"Next Follow-up Date", "Target Next Milestone", "Customer Visible"},
				{"Internal Strategy", "Internal Sales Strategy", "Internal Only"}
		};

		for (String[] field : defaultFields) {
			LeadCollaborationSharedInfo info = new LeadCollaborationSharedInfo();
			info.setAccountId(accountId);
			info.setWorkspaceId(workspaceId);
			info.setFieldKey(field[0]);
			info.setFieldLabel(field[1]);
			info.setVisibility(field[2]);
			info.setCreatedBy(userId);
			info.setUpdatedBy(userId);
			sharedInfoRepository.save(info);
		}
	}

	@Transactional
	public LeadCollaborationWorkspace updateWorkspace(Long id, LeadCollaborationWorkspace updated) {
		LeadCollaborationWorkspace existing = getWorkspaceById(id);
		Long userId = appUserService.getLoggedInUserId();

		existing.setLeadTitle(updated.getLeadTitle());
		existing.setCustomerName(updated.getCustomerName());
		existing.setCompanyName(updated.getCompanyName());
		existing.setStatus(updated.getStatus());
		existing.setAccountManagerName(updated.getAccountManagerName());
		existing.setAccountManagerEmail(updated.getAccountManagerEmail());
		existing.setAccountManagerPhone(updated.getAccountManagerPhone());
		existing.setAccountManagerRole(updated.getAccountManagerRole());
		existing.setCompanyPortfolioSummary(updated.getCompanyPortfolioSummary());
		existing.setSupportEmail(updated.getSupportEmail());
		existing.setSupportPhone(updated.getSupportPhone());
		existing.setUpdatedBy(userId);

		return workspaceRepository.save(existing);
	}

	@Transactional
	public void deleteWorkspace(Long id) {
		LeadCollaborationWorkspace workspace = getWorkspaceById(id);
		userRepository.deleteByWorkspaceId(id);
		sharedInfoRepository.deleteByWorkspaceId(id);
		documentRepository.deleteByWorkspaceId(id);
		meetingRepository.deleteByWorkspaceId(id);
		activityLogRepository.deleteByWorkspaceId(id);
		signalRepository.deleteByWorkspaceId(id);
		workspaceRepository.delete(workspace);
	}

	// ─── Shared Information Management ───

	public List<LeadCollaborationSharedInfo> getSharedInfoList(Long workspaceId) {
		return sharedInfoRepository.findByWorkspaceIdOrderByIdAsc(workspaceId);
	}

	@Transactional
	public LeadCollaborationSharedInfo updateSharedInfo(Long workspaceId, String fieldKey, String visibility, String fieldValue) {
		Long accountId = appUserService.getLoggedInUserAccountId();
		Long userId = appUserService.getLoggedInUserId();

		LeadCollaborationSharedInfo info = sharedInfoRepository.findByWorkspaceIdAndFieldKey(workspaceId, fieldKey)
				.orElseGet(() -> {
					LeadCollaborationSharedInfo n = new LeadCollaborationSharedInfo();
					n.setAccountId(accountId);
					n.setWorkspaceId(workspaceId);
					n.setFieldKey(fieldKey);
					n.setFieldLabel(fieldKey);
					n.setCreatedBy(userId);
					return n;
				});

		info.setVisibility(visibility != null ? visibility : "Internal Only");
		if (fieldValue != null) {
			info.setFieldValue(fieldValue);
		}
		info.setUpdatedBy(userId);
		return sharedInfoRepository.save(info);
	}

	// ─── Documents Repository ───

	public List<LeadCollaborationDocument> getDocuments(Long workspaceId) {
		return documentRepository.findByWorkspaceIdOrderByIdDesc(workspaceId);
	}

	public LeadCollaborationDocument getDocumentById(Long docId) {
		return documentRepository.findById(docId)
				.orElseThrow(() -> new ResourceNotFoundException("Document not found with id: " + docId));
	}

	@Transactional
	public LeadCollaborationDocument addDocument(Long workspaceId, LeadCollaborationDocument doc) {
		LeadCollaborationWorkspace workspace = getWorkspaceById(workspaceId);
		Long accountId = appUserService.getLoggedInUserAccountId();
		Long userId = appUserService.getLoggedInUserId();

		doc.setAccountId(accountId);
		doc.setWorkspaceId(workspaceId);
		doc.setCreatedBy(userId);
		doc.setUpdatedBy(userId);
		if (doc.getViewCount() == null) doc.setViewCount(0);
		if (doc.getDownloadCount() == null) doc.setDownloadCount(0);
		if (doc.getVisibility() == null) doc.setVisibility("Customer Visible");
		if (doc.getVersion() == null) doc.setVersion("v1.0");

		return documentRepository.save(doc);
	}

	@Autowired
	private com.codewithhimanshu.config.FileUploadProperties fileUploadProperties;

	@Transactional
	public LeadCollaborationDocument uploadDocument(
			Long workspaceId,
			org.springframework.web.multipart.MultipartFile file,
			String fileName,
			String category,
			String version,
			String visibility) {
		LeadCollaborationWorkspace workspace = getWorkspaceById(workspaceId);
		Long accountId = appUserService.getLoggedInUserAccountId();
		Long userId = appUserService.getLoggedInUserId();

		LeadCollaborationDocument doc = new LeadCollaborationDocument();
		doc.setAccountId(accountId);
		doc.setWorkspaceId(workspaceId);
		doc.setCreatedBy(userId);
		doc.setUpdatedBy(userId);
		doc.setCategory(category != null ? category : "Proposal");
		doc.setVersion(version != null ? version : "v1.0");
		doc.setVisibility(visibility != null ? visibility : "Customer Visible");
		doc.setViewCount(0);
		doc.setDownloadCount(0);

		if (file != null && !file.isEmpty()) {
			try {
				String originalName = file.getOriginalFilename();
				doc.setFileName(fileName != null && !fileName.trim().isEmpty() ? fileName : originalName);
				doc.setFileType(file.getContentType());
				doc.setFileSize(String.format("%.1f MB", file.getSize() / (1024.0 * 1024.0)));

				// Save file to disk
				String storageName = UUID.randomUUID().toString() + "_" + originalName;
				java.nio.file.Path targetPath = java.nio.file.Paths.get(fileUploadProperties.getDocumentsPath(), storageName);
				java.nio.file.Files.createDirectories(targetPath.getParent());
				java.nio.file.Files.copy(file.getInputStream(), targetPath, java.nio.file.StandardCopyOption.REPLACE_EXISTING);

				doc.setStorageFileName(storageName);
				doc.setFileUrl("/api/lead-collaboration/documents/" + storageName + "/view");
			} catch (java.io.IOException e) {
				log.error("Failed to store uploaded document", e);
				throw new RuntimeException("Failed to store file: " + e.getMessage());
			}
		} else {
			doc.setFileName(fileName != null ? fileName : "Shared Document.pdf");
			doc.setFileSize("1.2 MB");
		}

		return documentRepository.save(doc);
	}

	@Transactional
	public LeadCollaborationDocument updateDocumentVisibility(Long docId, String visibility) {
		LeadCollaborationDocument doc = documentRepository.findById(docId)
				.orElseThrow(() -> new ResourceNotFoundException("Document not found with id: " + docId));
		doc.setVisibility(visibility);
		doc.setUpdatedBy(appUserService.getLoggedInUserId());
		return documentRepository.save(doc);
	}

	@Transactional
	public void deleteDocument(Long docId) {
		LeadCollaborationDocument doc = documentRepository.findById(docId)
				.orElseThrow(() -> new ResourceNotFoundException("Document not found with id: " + docId));
		documentRepository.delete(doc);
	}

	// ─── Meetings & Reschedule Requests ───

	public List<LeadCollaborationMeeting> getMeetings(Long workspaceId) {
		return meetingRepository.findByWorkspaceIdOrderByScheduledStartTimeAsc(workspaceId);
	}

	@Transactional
	public LeadCollaborationMeeting addMeeting(Long workspaceId, LeadCollaborationMeeting meeting) {
		LeadCollaborationWorkspace workspace = getWorkspaceById(workspaceId);
		Long accountId = appUserService.getLoggedInUserAccountId();
		Long userId = appUserService.getLoggedInUserId();

		meeting.setAccountId(accountId);
		meeting.setWorkspaceId(workspaceId);
		meeting.setCreatedBy(userId);
		meeting.setUpdatedBy(userId);
		if (meeting.getStatus() == null) meeting.setStatus("Planned");
		if (meeting.getVisibility() == null) meeting.setVisibility("Customer Visible");

		return meetingRepository.save(meeting);
	}

	@Transactional
	public LeadCollaborationMeeting respondMeetingReschedule(Long workspaceId, Long meetingId, String decision) {
		LeadCollaborationMeeting meeting = meetingRepository.findById(meetingId)
				.orElseThrow(() -> new ResourceNotFoundException("Meeting not found with id: " + meetingId));

		if ("ACCEPT".equalsIgnoreCase(decision)) {
			if (meeting.getRequestedNewTime() != null) {
				meeting.setScheduledStartTime(meeting.getRequestedNewTime());
				meeting.setScheduledEndTime(meeting.getRequestedNewTime().plusHours(1));
			}
			meeting.setStatus("Accepted");
		} else {
			meeting.setStatus("Planned"); // Reject reschedule, keep original
		}
		meeting.setRequestedNewTime(null);
		meeting.setRescheduleReason(null);
		meeting.setUpdatedBy(appUserService.getLoggedInUserId());

		return meetingRepository.save(meeting);
	}

	// ─── Customer Users & Buying Committee ───

	public List<LeadCollaborationUser> getWorkspaceUsers(Long workspaceId) {
		return userRepository.findByWorkspaceIdOrderByIdDesc(workspaceId);
	}

	@Transactional
	public LeadCollaborationUser addCustomerUser(Long workspaceId, LeadCollaborationUser user) {
		LeadCollaborationWorkspace workspace = getWorkspaceById(workspaceId);
		Long accountId = appUserService.getLoggedInUserAccountId();
		Long userId = appUserService.getLoggedInUserId();

		user.setAccountId(accountId);
		user.setWorkspaceId(workspaceId);
		user.setCreatedBy(userId);
		user.setUpdatedBy(userId);
		if (user.getUserType() == null) user.setUserType("Known Contact");
		if (user.getRoleInOpportunity() == null) user.setRoleInOpportunity("Stakeholder");
		if (user.getLoginCount() == null) user.setLoginCount(0);

		return userRepository.save(user);
	}

	// ─── Public Customer Portal Flow (OTP & Activity Tracking) ───

	public LeadCollaborationWorkspace getWorkspaceByToken(String token) {
		return workspaceRepository.findByWorkspaceToken(token)
				.orElseThrow(() -> new ResourceNotFoundException("Invalid or expired collaboration workspace link."));
	}

	@Transactional
	public Map<String, Object> requestOtp(String workspaceToken, String identifier) {
		LeadCollaborationWorkspace workspace = getWorkspaceByToken(workspaceToken);
		String cleanId = identifier.trim().toLowerCase();

		LeadCollaborationUser user = userRepository.findByWorkspaceIdAndEmail(workspace.getId(), cleanId)
				.orElseGet(() -> {
					LeadCollaborationUser u = new LeadCollaborationUser();
					u.setWorkspaceId(workspace.getId());
					u.setAccountId(workspace.getAccountId());
					u.setEmail(cleanId);
					u.setFullName(cleanId.contains("@") ? cleanId.substring(0, cleanId.indexOf("@")) : cleanId);
					u.setUserType("New Customer Stakeholder");
					u.setRoleInOpportunity("Stakeholder");
					return u;
				});

		// Generate 6-digit numeric OTP
		String otp = String.format("%06d", new Random().nextInt(999999));
		user.setAuthOtp(otp);
		user.setOtpExpiry(LocalDateTime.now().plusMinutes(15));
		userRepository.save(user);

		// Send email if valid email address
		if (cleanId.contains("@")) {
			try {
				emailService.sendSimpleMessage(
						null,
						cleanId,
						"Your Verification Code - " + workspace.getLeadTitle(),
						"Hello,\n\nYour secure verification code to access the Customer Collaboration Workspace for '" + workspace.getLeadTitle() + "' is:\n\n"
								+ otp + "\n\nThis code will expire in 15 minutes.\n\nBest regards,\n"
								+ (workspace.getAccountManagerName() != null ? workspace.getAccountManagerName() : "Account Management Team")
				);
			} catch (Exception e) {
				log.warn("Could not dispatch OTP email: {}", e.getMessage());
			}
		}

		Map<String, Object> res = new HashMap<>();
		res.put("success", true);
		res.put("message", "Verification code sent to " + cleanId);
		res.put("debugOtp", otp); // For quick developer / test verification
		return res;
	}

	@Transactional
	public Map<String, Object> verifyOtp(String workspaceToken, String identifier, String otp) {
		LeadCollaborationWorkspace workspace = getWorkspaceByToken(workspaceToken);
		String cleanId = identifier.trim().toLowerCase();

		LeadCollaborationUser user = userRepository.findByWorkspaceIdAndEmail(workspace.getId(), cleanId)
				.orElseThrow(() -> new ResourceNotFoundException("User identity not found for " + identifier));

		if (user.getAuthOtp() == null || !user.getAuthOtp().equals(otp)) {
			throw new IllegalArgumentException("Invalid OTP code. Please enter the correct verification code.");
		}

		user.setIsVerified(true);
		user.setLastLoginTime(LocalDateTime.now());
		user.setLoginCount((user.getLoginCount() != null ? user.getLoginCount() : 0) + 1);
		userRepository.save(user);

		// Log activity with rich metadata
		String desig = user.getDesignation() != null ? user.getDesignation() : "Decision Maker";
		logActivity(workspace.getId(), user.getId(), user.getFullName(), desig, user.getEmail(), "LOGIN", null, null,
				0, "Customer Collaboration Portal", "Chrome / Windows", "NORMAL", "🟢 Customer Active", 1, "Customer logged into collaboration workspace");

		// Re-evaluate engagement score
		reevaluateEngagementScoreAndSignals(workspace.getId());

		Map<String, Object> res = new HashMap<>();
		res.put("success", true);
		res.put("user", user);
		res.put("workspace", workspace);
		return res;
	}

	public Map<String, Object> getPublicPortalData(String workspaceToken) {
		LeadCollaborationWorkspace workspace = getWorkspaceByToken(workspaceToken);
		Long wsId = workspace.getId();

		List<LeadCollaborationSharedInfo> visibleInfo = sharedInfoRepository.findByWorkspaceIdAndVisibilityNot(wsId, "Internal Only");
		List<LeadCollaborationDocument> visibleDocs = documentRepository.findByWorkspaceIdAndVisibilityNot(wsId, "Internal Only");
		List<LeadCollaborationMeeting> visibleMeetings = meetingRepository.findByWorkspaceIdAndVisibilityNotOrderByScheduledStartTimeAsc(wsId, "Internal Only");

		Map<String, Object> portalData = new HashMap<>();
		portalData.put("workspace", workspace);
		portalData.put("sharedInformation", visibleInfo);
		portalData.put("documents", visibleDocs);
		portalData.put("meetings", visibleMeetings);

		Map<String, String> accountManager = new HashMap<>();
		accountManager.put("name", workspace.getAccountManagerName() != null ? workspace.getAccountManagerName() : "Senior Sales Representative");
		accountManager.put("email", workspace.getAccountManagerEmail() != null ? workspace.getAccountManagerEmail() : "sales@company.com");
		accountManager.put("phone", workspace.getAccountManagerPhone() != null ? workspace.getAccountManagerPhone() : "+1 (800) 555-0199");
		accountManager.put("role", workspace.getAccountManagerRole() != null ? workspace.getAccountManagerRole() : "Account Director");
		portalData.put("accountManager", accountManager);

		// Project Template & Milestones integration disabled in BizCore
		List<Map<String, Object>> customerMilestones = new ArrayList<>();
		boolean hasProjectBlueprint = false;
		String templateTitle = null;

		portalData.put("hasProjectBlueprint", hasProjectBlueprint);
		portalData.put("templateTitle", templateTitle);
		portalData.put("projectMilestones", customerMilestones);

		return portalData;
	}

	@Transactional
	public Map<String, Object> logDocumentAccess(String workspaceToken, Long docId, String userEmail, String accessType) {
		return logDocumentAccessWithDetails(workspaceToken, docId, userEmail, accessType, null, null, null);
	}

	@Transactional
	public Map<String, Object> logDocumentAccessWithDetails(String workspaceToken, Long docId, String userEmail, String accessType, Integer durationSeconds, String deviceInfo, String userDesignation) {
		LeadCollaborationWorkspace workspace = getWorkspaceByToken(workspaceToken);
		LeadCollaborationDocument doc = documentRepository.findById(docId)
				.orElseThrow(() -> new ResourceNotFoundException("Document not found with id: " + docId));

		if ("DOWNLOAD".equalsIgnoreCase(accessType)) {
			doc.setDownloadCount((doc.getDownloadCount() != null ? doc.getDownloadCount() : 0) + 1);
		} else {
			doc.setViewCount((doc.getViewCount() != null ? doc.getViewCount() : 0) + 1);
		}
		doc.setLastAccessedAt(LocalDateTime.now());
		documentRepository.save(doc);

		// Resolve user details if present
		String userName = userEmail;
		String desig = userDesignation;
		Long uId = null;
		if (userEmail != null) {
			Optional<LeadCollaborationUser> userOpt = userRepository.findByWorkspaceIdAndEmail(workspace.getId(), userEmail.trim().toLowerCase());
			if (userOpt.isPresent()) {
				LeadCollaborationUser u = userOpt.get();
				uId = u.getId();
				if (u.getFullName() != null && !u.getFullName().isEmpty()) userName = u.getFullName();
				if (desig == null) desig = u.getDesignation();
			}
		}

		String actType = "DOWNLOAD".equalsIgnoreCase(accessType) ? "DOWNLOAD_DOCUMENT" : "VIEW_DOCUMENT";
		String signalType = "NORMAL";
		String signalResult = "📄 Document Activity";

		String cat = doc.getCategory() != null ? doc.getCategory() : "";
		int views = doc.getViewCount() != null ? doc.getViewCount() : 1;
		int downloads = doc.getDownloadCount() != null ? doc.getDownloadCount() : 1;

		if ("Proposal".equalsIgnoreCase(cat)) {
			actType = "DOWNLOAD".equalsIgnoreCase(accessType) ? "DOWNLOAD_PROPOSAL" : "VIEW_PROPOSAL";
			signalType = "BUYING_SIGNAL";
			signalResult = views >= 3 ? "🔥 Repeated Proposal View (" + views + " views)" : "🔥 Strong Proposal Interest";
		} else if ("Quotation".equalsIgnoreCase(cat)) {
			actType = "DOWNLOAD".equalsIgnoreCase(accessType) ? "DOWNLOAD_QUOTATION" : "VIEW_QUOTATION";
			signalType = "COMMERCIAL_SIGNAL";
			signalResult = "💰 Commercial Engagement Detected";
		} else if (cat.contains("Presentation") || cat.contains("Datasheet") || cat.contains("Technical")) {
			actType = "VIEW_PRESENTATION";
			signalType = "INTEREST_SIGNAL";
			signalResult = "🔵 Technical Evaluation Interest";
		}

		logActivity(workspace.getId(), uId, userName, desig, userEmail, actType, doc.getId(), doc.getFileName(),
				durationSeconds != null ? durationSeconds : 120, "Customer Collaboration Portal",
				deviceInfo != null ? deviceInfo : "Chrome / Windows", signalType, signalResult,
				"DOWNLOAD".equalsIgnoreCase(accessType) ? downloads : views,
				userName + ("DOWNLOAD".equalsIgnoreCase(accessType) ? " downloaded " : " viewed ") + doc.getFileName() + " (" + cat + ")");

		// Re-evaluate signals & triggers
		reevaluateEngagementScoreAndSignals(workspace.getId());

		Map<String, Object> res = new HashMap<>();
		res.put("success", true);
		res.put("document", doc);
		return res;
	}

	@Transactional
	public Map<String, Object> requestMeetingReschedule(String workspaceToken, Long meetingId, LocalDateTime newTime, String reason, String userName) {
		LeadCollaborationWorkspace workspace = getWorkspaceByToken(workspaceToken);
		LeadCollaborationMeeting meeting = meetingRepository.findById(meetingId)
				.orElseThrow(() -> new ResourceNotFoundException("Meeting not found with id: " + meetingId));

		meeting.setStatus("Reschedule Requested");
		meeting.setRequestedNewTime(newTime);
		meeting.setRescheduleReason(reason);
		meeting.setRequestedByUserName(userName);
		meetingRepository.save(meeting);

		logActivity(workspace.getId(), null, userName, "Customer SPOC", null, "REQUEST_RESCHEDULE", null, null,
				0, "Customer Collaboration Portal", "Chrome / Windows", "BUYING_SIGNAL", "📅 Meeting Reschedule Requested", 1,
				userName + " requested rescheduling '" + meeting.getTitle() + "' to " + newTime);

		// Trigger Buying Signal per BRD Section 20
		LeadCollaborationSignal sig = new LeadCollaborationSignal();
		sig.setAccountId(workspace.getAccountId());
		sig.setWorkspaceId(workspace.getId());
		sig.setSignalCategory("Buying Signal");
		sig.setSeverity("High");
		sig.setTitle("Customer Requested Meeting Reschedule");
		sig.setDescription(userName + " requested rescheduling '" + meeting.getTitle() + "' to " + newTime);
		sig.setRecommendedAction("Review requested date/time and confirm updated meeting schedule with customer.");
		signalRepository.save(sig);

		reevaluateEngagementScoreAndSignals(workspace.getId());

		Map<String, Object> res = new HashMap<>();
		res.put("success", true);
		res.put("meeting", meeting);
		return res;
	}

	@Transactional
	public Map<String, Object> registerCustomerStakeholder(String workspaceToken, LeadCollaborationUser newUser) {
		LeadCollaborationWorkspace workspace = getWorkspaceByToken(workspaceToken);

		newUser.setWorkspaceId(workspace.getId());
		newUser.setAccountId(workspace.getAccountId());
		newUser.setUserType("New Customer Stakeholder");
		newUser.setIsVerified(true);
		LeadCollaborationUser saved = userRepository.save(newUser);

		logActivity(workspace.getId(), saved.getId(), saved.getFullName(), saved.getDesignation(), saved.getEmail(),
				"REGISTER_STAKEHOLDER", null, null, 0, "Customer Collaboration Portal", "Chrome / Windows",
				"STAKEHOLDER_SIGNAL", "👥 Buying Committee Expansion", 1,
				"New stakeholder registered: " + saved.getFullName() + " (" + (saved.getDesignation() != null ? saved.getDesignation() : "Decision Maker") + ")");

		// Trigger Buying Signal per BRD Section 14 & 20
		LeadCollaborationSignal sig = new LeadCollaborationSignal();
		sig.setAccountId(workspace.getAccountId());
		sig.setWorkspaceId(workspace.getId());
		sig.setSignalCategory("Buying Signal");
		sig.setSeverity("High");
		sig.setTitle("New Customer Stakeholder Joined Buying Committee");
		sig.setDescription("New stakeholder " + saved.getFullName() + " (" + (saved.getDesignation() != null ? saved.getDesignation() : "Decision Maker") + ") joined the collaboration workspace.");
		sig.setRecommendedAction("Review stakeholder mapping and reach out with tailored introduction.");
		signalRepository.save(sig);

		reevaluateEngagementScoreAndSignals(workspace.getId());

		Map<String, Object> res = new HashMap<>();
		res.put("success", true);
		res.put("user", saved);
		return res;
	}

	// ─── Engagement Scoring Algorithm & Signals Engine ───

	@Transactional
	public void reevaluateEngagementScoreAndSignals(Long workspaceId) {
		LeadCollaborationWorkspace workspace = getWorkspaceById(workspaceId);

		List<LeadCollaborationUser> users = userRepository.findByWorkspaceIdOrderByIdDesc(workspaceId);
		List<LeadCollaborationDocument> docs = documentRepository.findByWorkspaceIdOrderByIdDesc(workspaceId);
		List<LeadCollaborationActivityLog> logs = activityLogRepository.findByWorkspaceIdOrderByIdDesc(workspaceId);

		int score = 10; // Base score

		// Verified Users score
		score += Math.min(30, users.size() * 10);

		// Document activity score
		int totalDocViews = 0;
		int totalDownloads = 0;
		for (LeadCollaborationDocument d : docs) {
			if (d.getViewCount() != null) totalDocViews += d.getViewCount();
			if (d.getDownloadCount() != null) totalDownloads += d.getDownloadCount();
		}
		score += Math.min(30, totalDocViews * 5);
		score += Math.min(20, totalDownloads * 10);

		// Login activity score
		score += Math.min(10, logs.size() * 2);

		score = Math.min(100, score);
		workspace.setEngagementScore(score);

		String level = "Low";
		if (score >= 85) level = "Very High";
		else if (score >= 60) level = "High";
		else if (score >= 35) level = "Medium";
		workspace.setEngagementLevel(level);

		workspaceRepository.save(workspace);

		// Check for Repeated Proposal View Trigger (BRD Section 20)
		for (LeadCollaborationDocument d : docs) {
			if ("Proposal".equalsIgnoreCase(d.getCategory()) && d.getViewCount() != null && d.getViewCount() >= 2) {
				boolean exists = signalRepository.findByWorkspaceIdOrderByIdDesc(workspaceId).stream()
						.anyMatch(s -> s.getTitle().contains("High Proposal Engagement"));
				if (!exists) {
					LeadCollaborationSignal sig = new LeadCollaborationSignal();
					sig.setAccountId(workspace.getAccountId());
					sig.setWorkspaceId(workspaceId);
					sig.setSignalCategory("Buying Signal");
					sig.setSeverity("High");
					sig.setTitle("High Proposal Engagement Detected");
					sig.setDescription("Proposal '" + d.getFileName() + "' has been viewed " + d.getViewCount() + " times by the customer.");
					sig.setRecommendedAction("Follow up immediately with customer Decision Maker / Engineering Head today.");
					signalRepository.save(sig);
				}
			}

			// Check for Quotation Download Trigger
			if ("Quotation".equalsIgnoreCase(d.getCategory()) && d.getDownloadCount() != null && d.getDownloadCount() >= 1) {
				boolean exists = signalRepository.findByWorkspaceIdOrderByIdDesc(workspaceId).stream()
						.anyMatch(s -> s.getTitle().contains("Commercial Quotation Downloaded"));
				if (!exists) {
					LeadCollaborationSignal sig = new LeadCollaborationSignal();
					sig.setAccountId(workspace.getAccountId());
					sig.setWorkspaceId(workspaceId);
					sig.setSignalCategory("Buying Signal");
					sig.setSeverity("High");
					sig.setTitle("Commercial Quotation Downloaded");
					sig.setDescription("Customer downloaded commercial quotation '" + d.getFileName() + "' " + d.getDownloadCount() + " time(s).");
					sig.setRecommendedAction("Contact Purchase Manager / Commercial Lead to discuss commercial terms and pricing.");
					signalRepository.save(sig);
				}
			}
		}

		// Inactivity Risk Trigger (>10 days without activity)
		if (!logs.isEmpty()) {
			LocalDateTime lastAct = logs.get(0).getTimestamp();
			if (lastAct != null && lastAct.isBefore(LocalDateTime.now().minusDays(10))) {
				boolean exists = signalRepository.findByWorkspaceIdOrderByIdDesc(workspaceId).stream()
						.anyMatch(s -> s.getTitle().contains("Customer Inactivity Alert"));
				if (!exists) {
					LeadCollaborationSignal sig = new LeadCollaborationSignal();
					sig.setAccountId(workspace.getAccountId());
					sig.setWorkspaceId(workspaceId);
					sig.setSignalCategory("Risk Signal");
					sig.setSeverity("Medium");
					sig.setTitle("Customer Inactivity Alert");
					sig.setDescription("No customer collaboration activity recorded in the last 10+ days.");
					sig.setRecommendedAction("Schedule re-engagement touchpoint with Account Manager.");
					signalRepository.save(sig);
				}
			}
		}
	}

	// ─── Activity Tracker, Timeline & Counters ───

	public Map<String, Object> getActivityCounters(Long workspaceId) {
		Long accountId = appUserService.getLoggedInUserAccountId();
		List<LeadCollaborationActivityLog> logs = (workspaceId != null && workspaceId > 0)
				? activityLogRepository.findByWorkspaceIdOrderByIdDesc(workspaceId)
				: (accountId != null ? activityLogRepository.findByAccountIdOrderByIdDesc(accountId) : activityLogRepository.findAllByOrderByIdDesc());

		LocalDateTime startOfToday = LocalDateTime.now().toLocalDate().atStartOfDay();

		int todayActivity = 0;
		int customerSessions = 0;
		int documentsViewed = 0;
		int downloads = 0;
		int buyingSignals = 0;
		int newStakeholders = 0;
		int riskSignals = 0;

		for (LeadCollaborationActivityLog log : logs) {
			if (log.getTimestamp() != null && log.getTimestamp().isAfter(startOfToday)) {
				todayActivity++;
			}
			String at = log.getActivityType() != null ? log.getActivityType().toUpperCase() : "";
			String st = log.getSignalType() != null ? log.getSignalType().toUpperCase() : "";

			if (at.contains("LOGIN") || at.contains("WORKSPACE")) {
				customerSessions++;
			}
			if (at.contains("VIEW_DOCUMENT") || at.contains("VIEW_PROPOSAL") || at.contains("VIEW_PRESENTATION")) {
				documentsViewed++;
			}
			if (at.contains("DOWNLOAD")) {
				downloads++;
			}
			if ("BUYING_SIGNAL".equals(st) || "COMMERCIAL_SIGNAL".equals(st) || at.contains("PROPOSAL") || at.contains("QUOTATION")) {
				buyingSignals++;
			}
			if (at.contains("STAKEHOLDER") || "STAKEHOLDER_SIGNAL".equals(st)) {
				newStakeholders++;
			}
			if ("RISK_SIGNAL".equals(st) || at.contains("RISK") || at.contains("INACTIVE")) {
				riskSignals++;
			}
		}

		Map<String, Object> counters = new HashMap<>();
		counters.put("todayActivity", todayActivity);
		counters.put("customerSessions", Math.max(customerSessions, logs.size() > 0 ? 1 : 0));
		counters.put("documentsViewed", documentsViewed);
		counters.put("downloads", downloads);
		counters.put("buyingSignals", buyingSignals);
		counters.put("newStakeholders", newStakeholders);
		counters.put("riskSignals", riskSignals);
		return counters;
	}

	public List<Map<String, Object>> getAllActivities(Long workspaceId, String activityType, String signalCategory, String customerUser, Long documentId, String dateRange) {
		Long accountId = appUserService.getLoggedInUserAccountId();
		List<LeadCollaborationActivityLog> logs = (workspaceId != null && workspaceId > 0)
				? activityLogRepository.findByWorkspaceIdOrderByIdDesc(workspaceId)
				: (accountId != null ? activityLogRepository.findByAccountIdOrderByIdDesc(accountId) : activityLogRepository.findAllByOrderByIdDesc());

		// Preload workspaces for metadata enrichment
		Map<Long, LeadCollaborationWorkspace> wsMap = new HashMap<>();
		for (LeadCollaborationWorkspace w : workspaceRepository.findAll()) {
			wsMap.put(w.getId(), w);
		}

		LocalDateTime now = LocalDateTime.now();
		LocalDateTime cutoff = null;
		if ("today".equalsIgnoreCase(dateRange)) {
			cutoff = now.toLocalDate().atStartOfDay();
		} else if ("7days".equalsIgnoreCase(dateRange)) {
			cutoff = now.minusDays(7);
		} else if ("30days".equalsIgnoreCase(dateRange)) {
			cutoff = now.minusDays(30);
		}

		List<Map<String, Object>> result = new ArrayList<>();
		for (LeadCollaborationActivityLog l : logs) {
			if (cutoff != null && l.getTimestamp() != null && l.getTimestamp().isBefore(cutoff)) {
				continue;
			}
			if (activityType != null && !activityType.isEmpty() && !"ALL".equalsIgnoreCase(activityType)) {
				if (l.getActivityType() == null || !l.getActivityType().equalsIgnoreCase(activityType)) {
					continue;
				}
			}
			if (signalCategory != null && !signalCategory.isEmpty() && !"ALL".equalsIgnoreCase(signalCategory)) {
				if (l.getSignalType() == null || !l.getSignalType().equalsIgnoreCase(signalCategory)) {
					continue;
				}
			}
			if (customerUser != null && !customerUser.isEmpty() && !"ALL".equalsIgnoreCase(customerUser)) {
				if (l.getUserEmail() == null || !l.getUserEmail().equalsIgnoreCase(customerUser)) {
					continue;
				}
			}
			if (documentId != null && documentId > 0) {
				if (l.getDocumentId() == null || !l.getDocumentId().equals(documentId)) {
					continue;
				}
			}

			Map<String, Object> item = new HashMap<>();
			item.put("id", l.getId());
			item.put("workspaceId", l.getWorkspaceId());
			LeadCollaborationWorkspace ws = wsMap.get(l.getWorkspaceId());
			if (ws != null) {
				item.put("leadTitle", ws.getLeadTitle());
				item.put("customerName", ws.getCustomerName());
				item.put("companyName", ws.getCompanyName());
			} else {
				item.put("leadTitle", "Lead #" + l.getWorkspaceId());
				item.put("customerName", l.getUserName());
				item.put("companyName", "Customer Company");
			}

			item.put("userName", l.getUserName() != null ? l.getUserName() : "Customer");
			item.put("userDesignation", l.getUserDesignation() != null ? l.getUserDesignation() : "Decision Maker");
			item.put("userEmail", l.getUserEmail());
			item.put("activityType", l.getActivityType());
			item.put("documentId", l.getDocumentId());
			item.put("documentName", l.getDocumentName());
			item.put("durationSeconds", l.getDurationSeconds() != null ? l.getDurationSeconds() : 0);
			item.put("source", l.getSource() != null ? l.getSource() : "Customer Collaboration Portal");
			item.put("deviceInfo", l.getDeviceInfo() != null ? l.getDeviceInfo() : "Chrome / Windows");
			item.put("signalType", l.getSignalType() != null ? l.getSignalType() : "NORMAL");
			item.put("signalResult", l.getSignalResult() != null ? l.getSignalResult() : "🟢 Normal Activity");
			item.put("viewCount", l.getViewCount() != null ? l.getViewCount() : 1);
			item.put("details", l.getDetails());
			item.put("timestamp", l.getTimestamp());
			result.add(item);
		}

		return result;
	}

	// ─── Recommended Next Actions ───

	public List<Map<String, Object>> getRecommendedActions(Long workspaceId) {
		List<Map<String, Object>> recs = new ArrayList<>();
		List<LeadCollaborationWorkspace> targets = new ArrayList<>();
		if (workspaceId != null && workspaceId > 0) {
			LeadCollaborationWorkspace w = workspaceRepository.findById(workspaceId).orElse(null);
			if (w != null) targets.add(w);
		} else {
			Long accountId = appUserService.getLoggedInUserAccountId();
			targets = accountId != null ? workspaceRepository.findByAccountIdOrderByIdDesc(accountId) : workspaceRepository.findAll();
		}

		for (LeadCollaborationWorkspace w : targets) {
			List<LeadCollaborationDocument> docs = documentRepository.findByWorkspaceIdOrderByIdDesc(w.getId());
			List<LeadCollaborationUser> users = userRepository.findByWorkspaceIdOrderByIdDesc(w.getId());
			List<LeadCollaborationActivityLog> logs = activityLogRepository.findByWorkspaceIdOrderByIdDesc(w.getId());

			// Rule 1: High Proposal Views
			for (LeadCollaborationDocument d : docs) {
				if ("Proposal".equalsIgnoreCase(d.getCategory()) && d.getViewCount() != null && d.getViewCount() >= 2) {
					Map<String, Object> r = new HashMap<>();
					r.put("id", "rec-prop-" + w.getId() + "-" + d.getId());
					r.put("workspaceId", w.getId());
					r.put("workspaceTitle", w.getLeadTitle());
					r.put("companyName", w.getCompanyName());
					r.put("signalIcon", "🔥");
					r.put("signalType", "BUYING_SIGNAL");
					r.put("title", "Contact " + (w.getCustomerName() != null ? w.getCustomerName() : "Engineering Head"));
					r.put("description", "Proposal '" + d.getFileName() + "' viewed " + d.getViewCount() + " times in the last 24 hours.");
					r.put("actionLabel", "Create Follow-up");
					r.put("actionType", "FOLLOW_UP");
					r.put("priority", "HIGH");
					recs.add(r);
					break;
				}
			}

			// Rule 2: Quotation Downloaded
			for (LeadCollaborationDocument d : docs) {
				if ("Quotation".equalsIgnoreCase(d.getCategory()) && d.getDownloadCount() != null && d.getDownloadCount() >= 1) {
					Map<String, Object> r = new HashMap<>();
					r.put("id", "rec-quote-" + w.getId() + "-" + d.getId());
					r.put("workspaceId", w.getId());
					r.put("workspaceTitle", w.getLeadTitle());
					r.put("companyName", w.getCompanyName());
					r.put("signalIcon", "💰");
					r.put("signalType", "COMMERCIAL_SIGNAL");
					r.put("title", "Commercial Follow-up with Purchase Team");
					r.put("description", "Commercial Quotation '" + d.getFileName() + "' was downloaded (" + d.getDownloadCount() + " download).");
					r.put("actionLabel", "Schedule Call");
					r.put("actionType", "SCHEDULE_CALL");
					r.put("priority", "HIGH");
					recs.add(r);
					break;
				}
			}

			// Rule 3: New Stakeholder Joined
			for (LeadCollaborationUser u : users) {
				if ("New Customer Stakeholder".equalsIgnoreCase(u.getUserType())) {
					Map<String, Object> r = new HashMap<>();
					r.put("id", "rec-stakeholder-" + w.getId() + "-" + u.getId());
					r.put("workspaceId", w.getId());
					r.put("workspaceTitle", w.getLeadTitle());
					r.put("companyName", w.getCompanyName());
					r.put("signalIcon", "👥");
					r.put("signalType", "STAKEHOLDER_SIGNAL");
					r.put("title", "Review New Stakeholder: " + u.getFullName());
					r.put("description", (u.getDesignation() != null ? u.getDesignation() : "New Stakeholder") + " from " + (u.getDepartment() != null ? u.getDepartment() : "Buying Committee") + " joined workspace.");
					r.put("actionLabel", "View Stakeholder");
					r.put("actionType", "VIEW_STAKEHOLDER");
					r.put("priority", "MEDIUM");
					recs.add(r);
					break;
				}
			}

			// Rule 4: Re-engagement risk
			if (!logs.isEmpty()) {
				LocalDateTime lastAct = logs.get(0).getTimestamp();
				if (lastAct != null && lastAct.isBefore(LocalDateTime.now().minusDays(8))) {
					Map<String, Object> r = new HashMap<>();
					r.put("id", "rec-risk-" + w.getId());
					r.put("workspaceId", w.getId());
					r.put("workspaceTitle", w.getLeadTitle());
					r.put("companyName", w.getCompanyName());
					r.put("signalIcon", "⚠️");
					r.put("signalType", "RISK_SIGNAL");
					r.put("title", "Re-engage Customer Account");
					r.put("description", "No customer interactions detected in the last 8+ days. Engagement declining.");
					r.put("actionLabel", "Create Follow-up");
					r.put("actionType", "FOLLOW_UP");
					r.put("priority", "CRITICAL");
					recs.add(r);
				}
			}
		}

		return recs;
	}

	// ─── Customer Buying Committee Intelligence ───

	public List<Map<String, Object>> getBuyingCommittee(Long workspaceId) {
		List<Map<String, Object>> committee = new ArrayList<>();
		List<LeadCollaborationUser> users = (workspaceId != null && workspaceId > 0)
				? userRepository.findByWorkspaceIdOrderByIdDesc(workspaceId)
				: userRepository.findAll();

		List<LeadCollaborationActivityLog> allLogs = (workspaceId != null && workspaceId > 0)
				? activityLogRepository.findByWorkspaceIdOrderByIdDesc(workspaceId)
				: activityLogRepository.findAll();

		for (LeadCollaborationUser u : users) {
			Map<String, Object> m = new HashMap<>();
			m.put("id", u.getId());
			m.put("workspaceId", u.getWorkspaceId());
			m.put("fullName", u.getFullName() != null ? u.getFullName() : u.getEmail());
			m.put("email", u.getEmail());
			m.put("mobile", u.getMobile());
			m.put("designation", u.getDesignation() != null ? u.getDesignation() : "Decision Stakeholder");
			m.put("department", u.getDepartment() != null ? u.getDepartment() : "General");
			m.put("roleInOpportunity", u.getRoleInOpportunity() != null ? u.getRoleInOpportunity() : "Stakeholder");
			m.put("userType", u.getUserType() != null ? u.getUserType() : "Known Contact");
			m.put("lastLoginTime", u.getLastLoginTime());
			m.put("loginCount", u.getLoginCount() != null ? u.getLoginCount() : 0);

			// Count user's activities
			int actCount = 0;
			int docsAccessed = 0;
			int proposalViews = 0;
			int quotationDownloads = 0;
			LocalDateTime latestActTime = u.getLastLoginTime();

			for (LeadCollaborationActivityLog l : allLogs) {
				boolean match = (l.getUserId() != null && l.getUserId().equals(u.getId()))
						|| (l.getUserEmail() != null && l.getUserEmail().equalsIgnoreCase(u.getEmail()));
				if (match) {
					actCount++;
					if (l.getDocumentId() != null) docsAccessed++;
					String at = l.getActivityType() != null ? l.getActivityType().toUpperCase() : "";
					if (at.contains("PROPOSAL")) proposalViews++;
					if (at.contains("QUOTATION")) quotationDownloads++;
					if (l.getTimestamp() != null && (latestActTime == null || l.getTimestamp().isAfter(latestActTime))) {
						latestActTime = l.getTimestamp();
					}
				}
			}

			m.put("totalActivities", actCount);
			m.put("documentsAccessed", docsAccessed);
			m.put("proposalViews", proposalViews);
			m.put("quotationDownloads", quotationDownloads);
			m.put("latestActivityTime", latestActTime);

			// Interest Level calculation
			String interest = "Medium";
			String interestBadge = "🟡 Medium Interest";
			if (proposalViews >= 3 || quotationDownloads >= 2) {
				interest = "Very High";
				interestBadge = "🔥 Very High Interest";
			} else if (proposalViews >= 1 || quotationDownloads >= 1 || actCount >= 5) {
				interest = "High";
				interestBadge = "🔥 High Interest";
			} else if (actCount >= 1) {
				interest = "Active";
				interestBadge = "🟢 Active Stakeholder";
			}
			m.put("interestLevel", interest);
			m.put("interestBadge", interestBadge);

			committee.add(m);
		}

		return committee;
	}

	// ─── Intelligence Cockpit Summary ───

	public Map<String, Object> getWorkspaceIntelligence(Long workspaceId) {
		LeadCollaborationWorkspace workspace = getWorkspaceById(workspaceId);
		List<LeadCollaborationUser> users = userRepository.findByWorkspaceIdOrderByIdDesc(workspaceId);
		List<LeadCollaborationDocument> docs = documentRepository.findByWorkspaceIdOrderByIdDesc(workspaceId);
		List<LeadCollaborationMeeting> meetings = meetingRepository.findByWorkspaceIdOrderByScheduledStartTimeAsc(workspaceId);
		List<LeadCollaborationActivityLog> logs = activityLogRepository.findByWorkspaceIdOrderByIdDesc(workspaceId);
		List<LeadCollaborationSignal> signals = signalRepository.findByWorkspaceIdOrderByIdDesc(workspaceId);

		Map<String, Object> intel = new HashMap<>();
		intel.put("workspace", workspace);
		intel.put("users", users);
		intel.put("documents", docs);
		intel.put("meetings", meetings);
		intel.put("activityLogs", logs);
		intel.put("signals", signals);

		int activeUsers = (int) users.stream().filter(u -> Boolean.TRUE.equals(u.getIsVerified())).count();
		int newStakeholders = (int) users.stream().filter(u -> "New Customer Stakeholder".equalsIgnoreCase(u.getUserType())).count();

		Map<String, Object> metrics = new HashMap<>();
		metrics.put("totalUsers", users.size());
		metrics.put("activeUsers", activeUsers);
		metrics.put("newStakeholders", newStakeholders);
		metrics.put("totalDocuments", docs.size());
		metrics.put("engagementScore", workspace.getEngagementScore());
		metrics.put("engagementLevel", workspace.getEngagementLevel());
		intel.put("metrics", metrics);

		return intel;
	}

	public Map<String, Object> getDashboardSummary() {
		Long accountId = appUserService.getLoggedInUserAccountId();
		List<LeadCollaborationWorkspace> workspaces = workspaceRepository.findByAccountIdOrderByIdDesc(accountId);

		int highEngagementCount = 0;
		int totalUsers = 0;
		int totalDocuments = 0;

		for (LeadCollaborationWorkspace w : workspaces) {
			if ("High".equalsIgnoreCase(w.getEngagementLevel()) || "Very High".equalsIgnoreCase(w.getEngagementLevel())) {
				highEngagementCount++;
			}
			totalUsers += userRepository.findByWorkspaceIdOrderByIdDesc(w.getId()).size();
			totalDocuments += documentRepository.findByWorkspaceIdOrderByIdDesc(w.getId()).size();
		}

		Map<String, Object> summary = new HashMap<>();
		summary.put("totalWorkspaces", workspaces.size());
		summary.put("highEngagementWorkspaces", highEngagementCount);
		summary.put("totalCustomerStakeholders", totalUsers);
		summary.put("totalSharedDocuments", totalDocuments);
		summary.put("workspaces", workspaces);
		return summary;
	}

	public LeadCollaborationActivityLog logActivity(
			Long workspaceId, Long userId, String userName, String userDesignation,
			String userEmail, String actType, Long docId, String docName,
			Integer durationSeconds, String source, String deviceInfo,
			String signalType, String signalResult, Integer viewCount, String details) {
		LeadCollaborationWorkspace workspace = workspaceRepository.findById(workspaceId).orElse(null);
		LeadCollaborationActivityLog log = new LeadCollaborationActivityLog();
		log.setWorkspaceId(workspaceId);
		if (workspace != null) {
			log.setAccountId(workspace.getAccountId());
			log.setLeadId(workspace.getLeadId());
			log.setOpportunityId(workspace.getOpportunityId());
		}
		log.setUserId(userId);
		log.setUserName(userName != null ? userName : "Customer");
		log.setUserDesignation(userDesignation);
		log.setUserEmail(userEmail);
		log.setActivityType(actType != null ? actType : "VIEW_WORKSPACE");
		log.setDocumentId(docId);
		log.setDocumentName(docName);
		log.setDurationSeconds(durationSeconds != null ? durationSeconds : 0);
		log.setSource(source != null ? source : "Customer Collaboration Portal");
		log.setDeviceInfo(deviceInfo != null ? deviceInfo : "Chrome / Windows");
		log.setSignalType(signalType != null ? signalType : "NORMAL");
		log.setSignalResult(signalResult);
		log.setViewCount(viewCount != null ? viewCount : 1);
		log.setDetails(details);
		log.setTimestamp(LocalDateTime.now());
		return activityLogRepository.save(log);
	}

	public void logActivity(Long workspaceId, Long userId, String userName, String userEmail, String actType, Long docId, String docName, String details) {
		logActivity(workspaceId, userId, userName, null, userEmail, actType, docId, docName, 0, "Customer Collaboration Portal", "Chrome / Windows", "NORMAL", null, 1, details);
	}
}
