package com.codewithhimanshu.users.controller1;

import java.text.SimpleDateFormat;
import java.util.Date;
import java.util.List;
import java.util.Map;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.data.domain.Page;
import org.springframework.http.HttpHeaders;
import org.springframework.http.HttpStatus;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.CrossOrigin;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

import com.codewithhimanshu.users.entity1.AppUser;
import com.codewithhimanshu.users.entity1.EnterpriseAuditLog;
import com.codewithhimanshu.users.repository1.AppUserRepository;
import com.codewithhimanshu.users.repository1.EnterpriseAuditLogRepository;
import com.codewithhimanshu.users.service1.AppUserServiceImpl;
import com.codewithhimanshu.users.service1.EnterpriseAuditService;
import com.codewithhimanshu.users.service1.UserEnterpriseService;

@RestController
@RequestMapping("/api/manage-users")
@CrossOrigin("*")
public class UserEnterpriseController {

	@Autowired
	private AppUserServiceImpl userService;

	@Autowired
	private AppUserRepository appUserRepository;

	@Autowired
	private UserEnterpriseService enterpriseService;

	@Autowired
	private EnterpriseAuditService auditService;

	@Autowired
	private EnterpriseAuditLogRepository auditRepo;

	private Long resolveScopedAccountId(AppUser caller, Long requestedAccountId) {
		if (enterpriseService.isSuperAdmin(caller)) {
			return requestedAccountId;
		}
		if (caller.getAccount() != null && caller.getAccount().getAccount_id() != null) {
			return caller.getAccount().getAccount_id();
		}
		return requestedAccountId;
	}

	@GetMapping("/overview-stats")
	public ResponseEntity<?> getOverviewStats(@RequestParam(value = "accountId", required = false) Long accountId) {
		try {
			AppUser caller = userService.getLoggedInUser();
			if (caller == null) {
				return ResponseEntity.status(HttpStatus.UNAUTHORIZED).body(Map.of("error", "Unauthorized"));
			}
			Long scopedAccountId = resolveScopedAccountId(caller, accountId);
			return ResponseEntity.ok(enterpriseService.getOverviewStats(scopedAccountId));
		} catch (Exception e) {
			return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR)
					.body(Map.of("error", "Failed to compute user overview statistics: " + e.getMessage()));
		}
	}

	@GetMapping("/{userId}/security")
	public ResponseEntity<?> getUserSecurity(
			@PathVariable Long userId,
			@RequestParam(value = "page", defaultValue = "0") int page,
			@RequestParam(value = "size", defaultValue = "10") int size) {
		AppUser caller = userService.getLoggedInUser();
		AppUser target = appUserRepository.findById(userId).orElse(null);
		if (target == null) return ResponseEntity.notFound().build();
		if (!enterpriseService.canAccessTargetUser(caller, target)) {
			return ResponseEntity.status(HttpStatus.FORBIDDEN).body(Map.of("error", "Access denied for this user"));
		}
		return ResponseEntity.ok(enterpriseService.getUserSecurityDetails(target, page, size));
	}

	@PostMapping("/{userId}/security/force-logout")
	public ResponseEntity<?> forceLogout(@PathVariable Long userId) {
		AppUser caller = userService.getLoggedInUser();
		if (!enterpriseService.isAdmin(caller)) {
			return ResponseEntity.status(HttpStatus.FORBIDDEN).body(Map.of("error", "Administrator privileges required"));
		}
		AppUser target = appUserRepository.findById(userId).orElse(null);
		if (target == null) return ResponseEntity.notFound().build();
		if (!enterpriseService.canAccessTargetUser(caller, target)) {
			return ResponseEntity.status(HttpStatus.FORBIDDEN).body(Map.of("error", "Cross-organisation access denied"));
		}
		int revoked = enterpriseService.revokeAllSessions(target, caller, "FORCE_LOGOUT");
		return ResponseEntity.ok(Map.of("message", "User forced out of all active sessions", "revokedCount", revoked));
	}

	@PostMapping("/{userId}/security/revoke-sessions")
	public ResponseEntity<?> revokeAllSessions(@PathVariable Long userId) {
		AppUser caller = userService.getLoggedInUser();
		if (!enterpriseService.isAdmin(caller)) {
			return ResponseEntity.status(HttpStatus.FORBIDDEN).body(Map.of("error", "Administrator privileges required"));
		}
		AppUser target = appUserRepository.findById(userId).orElse(null);
		if (target == null) return ResponseEntity.notFound().build();
		if (!enterpriseService.canAccessTargetUser(caller, target)) {
			return ResponseEntity.status(HttpStatus.FORBIDDEN).body(Map.of("error", "Cross-organisation access denied"));
		}
		int revoked = enterpriseService.revokeAllSessions(target, caller, "SESSIONS_REVOKED");
		return ResponseEntity.ok(Map.of("message", "All active sessions revoked", "revokedCount", revoked));
	}

	@DeleteMapping("/{userId}/security/sessions/{sessionId}")
	public ResponseEntity<?> revokeSingleSession(@PathVariable Long userId, @PathVariable String sessionId) {
		AppUser caller = userService.getLoggedInUser();
		if (!enterpriseService.isAdmin(caller)) {
			return ResponseEntity.status(HttpStatus.FORBIDDEN).body(Map.of("error", "Administrator privileges required"));
		}
		AppUser target = appUserRepository.findById(userId).orElse(null);
		if (target == null) return ResponseEntity.notFound().build();
		if (!enterpriseService.canAccessTargetUser(caller, target)) {
			return ResponseEntity.status(HttpStatus.FORBIDDEN).body(Map.of("error", "Cross-organisation access denied"));
		}
		int revoked = enterpriseService.revokeSingleSession(target, caller, sessionId);
		return ResponseEntity.ok(Map.of("message", "Session revoked", "revokedCount", revoked));
	}

	@PostMapping("/{userId}/security/lock")
	public ResponseEntity<?> lockAccount(@PathVariable Long userId, @RequestBody(required = false) Map<String, String> body) {
		AppUser caller = userService.getLoggedInUser();
		if (!enterpriseService.isAdmin(caller)) {
			return ResponseEntity.status(HttpStatus.FORBIDDEN).body(Map.of("error", "Administrator privileges required"));
		}
		AppUser target = appUserRepository.findById(userId).orElse(null);
		if (target == null) return ResponseEntity.notFound().build();
		if (!enterpriseService.canAccessTargetUser(caller, target)) {
			return ResponseEntity.status(HttpStatus.FORBIDDEN).body(Map.of("error", "Cross-organisation access denied"));
		}
		if (caller.getUserId().equals(target.getUserId())) {
			return ResponseEntity.badRequest().body(Map.of("error", "You cannot lock your own account"));
		}
		String reason = body != null ? body.get("reason") : null;
		enterpriseService.lockAccount(target, caller, reason);
		return ResponseEntity.ok(Map.of("message", "Account locked successfully", "isBlocked", true));
	}

	@PostMapping("/{userId}/security/unlock")
	public ResponseEntity<?> unlockAccount(@PathVariable Long userId) {
		AppUser caller = userService.getLoggedInUser();
		if (!enterpriseService.isAdmin(caller)) {
			return ResponseEntity.status(HttpStatus.FORBIDDEN).body(Map.of("error", "Administrator privileges required"));
		}
		AppUser target = appUserRepository.findById(userId).orElse(null);
		if (target == null) return ResponseEntity.notFound().build();
		if (!enterpriseService.canAccessTargetUser(caller, target)) {
			return ResponseEntity.status(HttpStatus.FORBIDDEN).body(Map.of("error", "Cross-organisation access denied"));
		}
		enterpriseService.unlockAccount(target, caller);
		return ResponseEntity.ok(Map.of("message", "Account unlocked successfully", "isBlocked", false));
	}

	@PostMapping("/{userId}/security/force-password-reset")
	public ResponseEntity<?> forcePasswordReset(@PathVariable Long userId) {
		AppUser caller = userService.getLoggedInUser();
		if (!enterpriseService.isAdmin(caller)) {
			return ResponseEntity.status(HttpStatus.FORBIDDEN).body(Map.of("error", "Administrator privileges required"));
		}
		AppUser target = appUserRepository.findById(userId).orElse(null);
		if (target == null) return ResponseEntity.notFound().build();
		if (!enterpriseService.canAccessTargetUser(caller, target)) {
			return ResponseEntity.status(HttpStatus.FORBIDDEN).body(Map.of("error", "Cross-organisation access denied"));
		}
		enterpriseService.forcePasswordReset(target, caller);
		return ResponseEntity.ok(Map.of("message", "Password reset required on next login", "forcePasswordReset", true));
	}

	@PostMapping("/{userId}/security/reset-failed-attempts")
	public ResponseEntity<?> resetFailedAttempts(@PathVariable Long userId) {
		AppUser caller = userService.getLoggedInUser();
		if (!enterpriseService.isAdmin(caller)) {
			return ResponseEntity.status(HttpStatus.FORBIDDEN).body(Map.of("error", "Administrator privileges required"));
		}
		AppUser target = appUserRepository.findById(userId).orElse(null);
		if (target == null) return ResponseEntity.notFound().build();
		if (!enterpriseService.canAccessTargetUser(caller, target)) {
			return ResponseEntity.status(HttpStatus.FORBIDDEN).body(Map.of("error", "Cross-organisation access denied"));
		}
		enterpriseService.resetFailedAttempts(target, caller);
		return ResponseEntity.ok(Map.of("message", "Failed login attempts reset to 0", "failedLoginAttempts", 0));
	}

	@GetMapping("/{userId}/audit-logs")
	public ResponseEntity<?> getUserAuditLogs(
			@PathVariable Long userId,
			@RequestParam(required = false) String moduleName,
			@RequestParam(required = false) String actionType,
			@RequestParam(required = false) String actionResult,
			@RequestParam(required = false) String recordReference,
			@RequestParam(required = false) String search,
			@RequestParam(required = false) String startDate,
			@RequestParam(required = false) String endDate,
			@RequestParam(defaultValue = "0") int page,
			@RequestParam(defaultValue = "20") int size,
			@RequestParam(defaultValue = "desc") String sortDir) {
		AppUser caller = userService.getLoggedInUser();
		AppUser target = appUserRepository.findById(userId).orElse(null);
		if (target == null) return ResponseEntity.notFound().build();
		if (!enterpriseService.canAccessTargetUser(caller, target)) {
			return ResponseEntity.status(HttpStatus.FORBIDDEN).body(Map.of("error", "Access denied"));
		}
		Long scopedAccountId = resolveScopedAccountId(caller, null);
		Page<EnterpriseAuditLog> result = auditService.search(
			scopedAccountId, userId, moduleName, actionType, actionResult, recordReference, search,
			parseDate(startDate, false), parseDate(endDate, true), page, size, sortDir
		);
		return ResponseEntity.ok(Map.of(
			"content", result.getContent(),
			"totalElements", result.getTotalElements(),
			"totalPages", result.getTotalPages(),
			"page", result.getNumber(),
			"size", result.getSize()
		));
	}

	@GetMapping("/audit-logs/filters")
	public ResponseEntity<?> getAuditFilterOptions() {
		return ResponseEntity.ok(Map.of(
			"modules", auditRepo.findDistinctModules(),
			"actionTypes", auditRepo.findDistinctActionTypes()
		));
	}

	@GetMapping("/audit-logs/export")
	public ResponseEntity<byte[]> exportAuditLogs(
			@RequestParam(required = false) Long userId,
			@RequestParam(required = false) String moduleName,
			@RequestParam(required = false) String actionType,
			@RequestParam(required = false) String actionResult,
			@RequestParam(required = false) String recordReference,
			@RequestParam(required = false) String search,
			@RequestParam(required = false) String startDate,
			@RequestParam(required = false) String endDate) {
		AppUser caller = userService.getLoggedInUser();
		Long scopedAccountId = resolveScopedAccountId(caller, null);
		List<EnterpriseAuditLog> rows = auditService.exportList(
			scopedAccountId, userId, moduleName, actionType, actionResult, recordReference, search,
			parseDate(startDate, false), parseDate(endDate, true)
		);

		StringBuilder sb = new StringBuilder();
		sb.append("Audit ID,User ID,User Name,Actor,Action Type,Module,Record Reference,Record ID,Previous Value,New Value,IP Address,Device Info,Timestamp,Result,Failure Reason\n");
		SimpleDateFormat sdf = new SimpleDateFormat("yyyy-MM-dd HH:mm:ss");
		for (EnterpriseAuditLog r : rows) {
			sb.append(csv(r.getAuditId())).append(',')
			  .append(csv(r.getUserId())).append(',')
			  .append(csv(r.getUserName())).append(',')
			  .append(csv(r.getActorUserName())).append(',')
			  .append(csv(r.getActionType())).append(',')
			  .append(csv(r.getModuleName())).append(',')
			  .append(csv(r.getRecordReference())).append(',')
			  .append(csv(r.getRecordId())).append(',')
			  .append(csv(r.getPreviousValue())).append(',')
			  .append(csv(r.getNewValue())).append(',')
			  .append(csv(r.getIpAddress())).append(',')
			  .append(csv(r.getDeviceInfo())).append(',')
			  .append(csv(r.getTimestamp() != null ? sdf.format(r.getTimestamp()) : "")).append(',')
			  .append(csv(r.getActionResult())).append(',')
			  .append(csv(r.getFailureReason())).append('\n');
		}
		byte[] bytes = sb.toString().getBytes(java.nio.charset.StandardCharsets.UTF_8);
		return ResponseEntity.ok()
			.header(HttpHeaders.CONTENT_DISPOSITION, "attachment; filename=\"user-audit-logs.csv\"")
			.contentType(MediaType.parseMediaType("text/csv; charset=UTF-8"))
			.body(bytes);
	}

	private Date parseDate(String raw, boolean endOfDay) {
		if (raw == null || raw.isBlank()) return null;
		try {
			SimpleDateFormat sdf = new SimpleDateFormat("yyyy-MM-dd");
			Date d = sdf.parse(raw.trim());
			if (endOfDay) {
				return new Date(d.getTime() + 86399999L);
			}
			return d;
		} catch (Exception e) {
			return null;
		}
	}

	private String csv(Object val) {
		if (val == null) return "\"\"";
		String s = String.valueOf(val).replace("\"", "\"\"");
		return "\"" + s + "\"";
	}
}
