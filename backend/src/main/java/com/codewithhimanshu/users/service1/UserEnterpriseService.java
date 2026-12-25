package com.codewithhimanshu.users.service1;

import java.time.Instant;
import java.time.temporal.ChronoUnit;
import java.util.ArrayList;
import java.util.Comparator;
import java.util.Date;
import java.util.HashMap;
import java.util.LinkedHashMap;
import java.util.List;
import java.util.Map;
import java.util.Set;
import java.util.stream.Collectors;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageRequest;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import com.codewithhimanshu.users.entity.Role;
import com.codewithhimanshu.users.entity1.AppUser;
import com.codewithhimanshu.users.entity1.AppUserSessions;
import com.codewithhimanshu.users.entity1.UserLoginEvent;
import com.codewithhimanshu.users.repository.UserOrgAssignmentRepository;
import com.codewithhimanshu.users.repository1.AppUserRepository;
import com.codewithhimanshu.users.repository1.AppUserSessionsRepository;
import com.codewithhimanshu.users.repository1.UserLoginEventRepository;
import com.codewithhimanshu.usersettings.repository.RoleMasterRepository;

@Service
public class UserEnterpriseService {

	@Autowired
	private AppUserRepository appUserRepository;

	@Autowired
	private AppUserSessionsRepository sessionsRepository;

	@Autowired
	private UserLoginEventRepository loginEventRepository;

	@Autowired
	private UserOrgAssignmentRepository userOrgAssignmentRepository;

	@Autowired
	private RoleMasterRepository roleMasterRepository;

	@Autowired
	private EnterpriseAuditService auditService;

	public boolean isSuperAdmin(AppUser user) {
		if (user == null) return false;
		return user.getAccount() == null
			|| user.getAccount().getAccount_id() == null
			|| user.getAccount().getAccount_id() <= 0;
	}

	public boolean isAdmin(AppUser user) {
		if (user == null) return false;
		if (isSuperAdmin(user)) return true;
		if (user.getUsrGrp() != null && user.getUsrGrp().getGroupName() != null
				&& user.getUsrGrp().getGroupName().toUpperCase().contains("ADMIN")) {
			return true;
		}
		if (user.getRoles() != null) {
			for (Role r : user.getRoles()) {
				if (r.getName() != null && r.getName().toUpperCase().contains("ADMIN")) {
					return true;
				}
			}
		}
		return false;
	}

	public boolean canAccessTargetUser(AppUser caller, AppUser target) {
		if (caller == null || target == null) return false;
		if (isSuperAdmin(caller)) return true;
		Long callerAccId = caller.getAccount() != null ? caller.getAccount().getAccount_id() : null;
		Long targetAccId = target.getAccount() != null ? target.getAccount().getAccount_id() : null;
		if (callerAccId != null && callerAccId.equals(targetAccId)) return true;
		if (callerAccId != null) {
			List<Long> assigned = userOrgAssignmentRepository.findAccountIdsByUserId(target.getUserId());
			return assigned != null && assigned.contains(callerAccId);
		}
		return false;
	}

	public List<AppUser> getScopedUsers(Long scopedAccountId) {
		List<AppUser> users;
		if (scopedAccountId == null) {
			users = new ArrayList<>(appUserRepository.findAllActive());
		} else {
			users = new ArrayList<>(appUserRepository.getall(scopedAccountId));
			List<Long> extraUserIds = userOrgAssignmentRepository.findUserIdsByAccountId(scopedAccountId);
			Set<Long> existingIds = users.stream().map(AppUser::getUserId).collect(Collectors.toSet());
			for (Long extraId : extraUserIds) {
				if (!existingIds.contains(extraId)) {
					appUserRepository.findById(extraId).ifPresent(u -> {
						if (!"DELETED".equalsIgnoreCase(u.getStatus())) {
							users.add(u);
						}
					});
				}
			}
		}
		return users.stream()
				.filter(u -> u.getStatus() == null || !"DELETED".equalsIgnoreCase(u.getStatus()))
				.collect(Collectors.toList());
	}

	public String resolveUserStatusCategory(AppUser u) {
		if (u.isBlocked() || "LOCKED".equalsIgnoreCase(u.getStatus())) {
			return "LOCKED";
		}
		if ("PENDING_INVITE".equalsIgnoreCase(u.getStatus()) || "INVITED".equalsIgnoreCase(u.getStatus())
				|| "PENDING".equalsIgnoreCase(u.getStatus())) {
			return "PENDING";
		}
		if (!u.isActive() || "DEACTIVATED".equalsIgnoreCase(u.getStatus()) || "INACTIVE".equalsIgnoreCase(u.getStatus())) {
			return "INACTIVE";
		}
		return "ACTIVE";
	}

	public Map<String, Object> getOverviewStats(Long scopedAccountId) {
		List<AppUser> users = getScopedUsers(scopedAccountId);
		long total = users.size();
		long active = 0;
		long inactive = 0;
		long pending = 0;
		long locked = 0;
		long recentlyAdded = 0;

		Instant thirtyDaysAgo = Instant.now().minus(30, ChronoUnit.DAYS);

		Map<String, Long> byRole = new LinkedHashMap<>();
		Map<String, Long> byDept = new LinkedHashMap<>();
		Map<String, Long> byOrg = new LinkedHashMap<>();

		Map<Long, String> roleCache = new HashMap<>();

		for (AppUser u : users) {
			String cat = resolveUserStatusCategory(u);
			switch (cat) {
				case "LOCKED": locked++; break;
				case "PENDING": pending++; break;
				case "INACTIVE": inactive++; break;
				default: active++; break;
			}

			if (u.getCreatedate() != null) {
				Instant created = u.getCreatedate().atZone(java.time.ZoneId.systemDefault()).toInstant();
				if (created.isAfter(thirtyDaysAgo)) {
					recentlyAdded++;
				}
			}

			// Role aggregation
			String roleLabel = "Unassigned";
			if (u.getRoleMasterId() != null) {
				roleLabel = roleCache.computeIfAbsent(u.getRoleMasterId(), id ->
					roleMasterRepository.findById(id).map(r -> r.getName()).orElse("Role #" + id)
				);
			} else if (u.getUsrGrp() != null && u.getUsrGrp().getGroupName() != null) {
				roleLabel = u.getUsrGrp().getGroupName();
			} else if (u.getRoles() != null && !u.getRoles().isEmpty()) {
				roleLabel = u.getRoles().iterator().next().getName();
			}
			byRole.merge(roleLabel, 1L, Long::sum);

			// Department aggregation
			String deptLabel = (u.getDepartment() != null && !u.getDepartment().isBlank())
				? u.getDepartment()
				: (u.getDepartmentCode() != null && u.getDepartmentCode().getDescription() != null
					? u.getDepartmentCode().getDescription()
					: "Unassigned");
			byDept.merge(deptLabel, 1L, Long::sum);

			// Organization aggregation
			String orgLabel = (u.getAccount() != null && u.getAccount().getCompanyName() != null && !u.getAccount().getCompanyName().isBlank())
				? u.getAccount().getCompanyName()
				: (u.getAccount() != null && u.getAccount().getWorkspace() != null ? u.getAccount().getWorkspace() : "Unassigned");
			byOrg.merge(orgLabel, 1L, Long::sum);
		}

		List<Map<String, Object>> recentUsers = users.stream()
			.sorted(Comparator.comparing(AppUser::getCreatedate, Comparator.nullsLast(Comparator.reverseOrder())))
			.limit(8)
			.map(u -> {
				Map<String, Object> m = new HashMap<>();
				m.put("userId", u.getUserId());
				m.put("fullName", u.getFullName());
				m.put("email", u.getEmail());
				m.put("username", u.getUsername());
				m.put("empPhotoUrl", u.getEmpPhotoUrl());
				m.put("department", u.getDepartment());
				m.put("statusCategory", resolveUserStatusCategory(u));
				m.put("createdate", u.getCreatedate() != null ? u.getCreatedate().toString() : null);
				return m;
			})
			.collect(Collectors.toList());

		List<UserLoginEvent> recentLogins = (scopedAccountId == null)
			? loginEventRepository.findTop15ByOrderByLoginTimestampDesc()
			: loginEventRepository.findTop15ByAccountIdOrderByLoginTimestampDesc(scopedAccountId);

		Map<String, Object> res = new LinkedHashMap<>();
		res.put("totalUsers", total);
		res.put("activeUsers", active);
		res.put("inactiveUsers", inactive);
		res.put("pendingInvitations", pending);
		res.put("lockedAccounts", locked);
		res.put("recentlyAddedUsers", recentlyAdded);

		res.put("activePct", pct(active, total));
		res.put("inactivePct", pct(inactive, total));
		res.put("pendingPct", pct(pending, total));
		res.put("lockedPct", pct(locked, total));
		res.put("recentlyAddedPct", pct(recentlyAdded, total));

		res.put("usersByRole", toChartList(byRole));
		res.put("usersByDepartment", toChartList(byDept));
		res.put("usersByOrganization", toChartList(byOrg));

		List<Map<String, Object>> statusDist = new ArrayList<>();
		statusDist.add(Map.of("label", "Active", "count", active, "key", "ACTIVE"));
		statusDist.add(Map.of("label", "Inactive", "count", inactive, "key", "INACTIVE"));
		statusDist.add(Map.of("label", "Pending", "count", pending, "key", "PENDING"));
		statusDist.add(Map.of("label", "Locked", "count", locked, "key", "LOCKED"));
		res.put("statusDistribution", statusDist);

		res.put("recentlyAddedList", recentUsers);
		res.put("recentLoginActivity", recentLogins);
		return res;
	}

	private int pct(long part, long total) {
		if (total <= 0) return 0;
		return (int) Math.round((part * 100.0) / total);
	}

	private List<Map<String, Object>> toChartList(Map<String, Long> map) {
		return map.entrySet().stream()
			.sorted(Map.Entry.<String, Long>comparingByValue().reversed())
			.map(e -> {
				Map<String, Object> item = new LinkedHashMap<>();
				item.put("label", e.getKey());
				item.put("count", e.getValue());
				return item;
			})
			.collect(Collectors.toList());
	}

	public Map<String, Object> getUserSecurityDetails(AppUser target, int page, int size) {
		List<AppUserSessions> activeSessions = sessionsRepository.findActiveSessionsByUserId(target.getUserId());
		Page<UserLoginEvent> loginEvents = loginEventRepository.findByUserIdOrderByLoginTimestampDesc(
			target.getUserId(), PageRequest.of(Math.max(page, 0), Math.min(Math.max(size, 1), 50))
		);
		UserLoginEvent latestSuccess = loginEventRepository.findTop1ByUserIdAndStatusOrderByLoginTimestampDesc(
			target.getUserId(), "SUCCESS"
		);
		UserLoginEvent latestEvent = loginEvents.hasContent() ? loginEvents.getContent().get(0) : null;

		Map<String, Object> accountInfo = new LinkedHashMap<>();
		accountInfo.put("userId", target.getUserId());
		accountInfo.put("fullName", target.getFullName());
		accountInfo.put("email", target.getEmail());
		accountInfo.put("accountStatus", resolveUserStatusCategory(target));
		accountInfo.put("rawStatus", target.getStatus());
		accountInfo.put("active", target.isActive());
		accountInfo.put("createdate", target.getCreatedate() != null ? target.getCreatedate().toString() : null);
		accountInfo.put("lastLoginAt", target.getLastLoginAt() != null ? target.getLastLoginAt()
			: (latestSuccess != null ? latestSuccess.getLoginTimestamp() : null));
		accountInfo.put("lastPwdChangedDate", target.getLastPwdChangedDate());
		accountInfo.put("isBlocked", target.isBlocked());
		accountInfo.put("lockedAt", target.getLockedAt());
		accountInfo.put("lockReason", target.getLockReason());
		accountInfo.put("failedLoginAttempts", target.getFailedLoginAttempts() != null ? target.getFailedLoginAttempts() : 0);

		Map<String, Object> loginInfo = new LinkedHashMap<>();
		loginInfo.put("lastLoginIp", target.getLastLoginIp() != null ? target.getLastLoginIp()
			: (latestEvent != null ? latestEvent.getIpAddress() : null));
		loginInfo.put("deviceType", latestEvent != null ? latestEvent.getDeviceType() : null);
		loginInfo.put("osName", latestEvent != null ? latestEvent.getOsName() : null);
		loginInfo.put("browserName", latestEvent != null ? latestEvent.getBrowserName() : null);
		loginInfo.put("location", latestEvent != null ? latestEvent.getLocation() : null);
		loginInfo.put("lastLoginResult", latestEvent != null ? latestEvent.getStatus() : null);
		loginInfo.put("lastFailureReason", latestEvent != null ? latestEvent.getFailureReason() : null);

		Map<String, Object> authSecurity = new LinkedHashMap<>();
		authSecurity.put("twoFactorEnabled", Boolean.TRUE.equals(target.getTwoFactorEnabled()));
		authSecurity.put("passwordExpiryDays", target.getNoDaysMth() != null ? target.getNoDaysMth() : 90L);
		authSecurity.put("passwordExpiryDate", target.getExpiryDate());
		authSecurity.put("activeSessionsCount", activeSessions.size());
		authSecurity.put("sessionExpirationMinutes", 600);
		authSecurity.put("authMethod", Boolean.TRUE.equals(target.getTwoFactorEnabled()) ? "JWT + 2FA" : "JWT (Password)");
		authSecurity.put("forcePasswordReset", Boolean.TRUE.equals(target.getForcePasswordReset()));

		List<Map<String, Object>> safeSessions = activeSessions.stream().map(s -> {
			Map<String, Object> sm = new LinkedHashMap<>();
			sm.put("sessionId", s.getSessionId());
			sm.put("clientIp", s.getClientIp());
			sm.put("deviceType", s.getDeviceType() != null ? s.getDeviceType() : UserAgentParser.parseDeviceType(s.getUserAgent()));
			sm.put("osName", s.getOsName() != null ? s.getOsName() : UserAgentParser.parseOs(s.getUserAgent()));
			sm.put("browserName", s.getBrowserName() != null ? s.getBrowserName() : UserAgentParser.parseBrowser(s.getUserAgent()));
			sm.put("location", s.getLocation());
			sm.put("authMethod", s.getAuthMethod() != null ? s.getAuthMethod() : "JWT (Password)");
			sm.put("logintime", s.getLogintime());
			sm.put("lastAccessDate", s.getLastAccessDate());
			sm.put("expiresAt", s.getExpiresAt());
			sm.put("active", s.getActive() == null || Boolean.TRUE.equals(s.getActive()));
			return sm;
		}).collect(Collectors.toList());

		Map<String, Object> resp = new LinkedHashMap<>();
		resp.put("accountInfo", accountInfo);
		resp.put("loginInfo", loginInfo);
		resp.put("authSecurity", authSecurity);
		resp.put("activeSessions", safeSessions);
		resp.put("loginHistory", loginEvents.getContent());
		resp.put("loginHistoryTotal", loginEvents.getTotalElements());
		resp.put("loginHistoryPages", loginEvents.getTotalPages());
		return resp;
	}

	@Transactional
	public int revokeAllSessions(AppUser target, AppUser actor, String actionType) {
		Date now = new Date();
		String actorName = actor.getFullName() != null ? actor.getFullName() : actor.getEmail();
		int revoked = sessionsRepository.revokeAllSessionsForUser(target.getUserId(), now, actorName);
		long ver = target.getTokenVersion() != null ? target.getTokenVersion() : 0L;
		target.setTokenVersion(ver + 1L);
		appUserRepository.save(target);

		auditService.recordForUser(
			target, actor, actionType, "SECURITY", "User Sessions",
			String.valueOf(target.getUserId()),
			"Active sessions revoked: " + revoked,
			"tokenVersion=" + (ver + 1L),
			"SUCCESS", null
		);
		return revoked;
	}

	@Transactional
	public int revokeSingleSession(AppUser target, AppUser actor, String sessionId) {
		Date now = new Date();
		String actorName = actor.getFullName() != null ? actor.getFullName() : actor.getEmail();
		int revoked = sessionsRepository.revokeSingleSession(target.getUserId(), sessionId, now, actorName);
		auditService.recordForUser(
			target, actor, "SESSION_REVOKED", "SECURITY", "Session " + sessionId,
			String.valueOf(target.getUserId()),
			"Session active", "Session revoked by " + actorName,
			"SUCCESS", null
		);
		return revoked;
	}

	@Transactional
	public AppUser lockAccount(AppUser target, AppUser actor, String reason) {
		String prev = "isBlocked=" + target.isBlocked() + ", status=" + target.getStatus();
		target.setBlocked(true);
		target.setLockedAt(new Date());
		target.setLockReason(reason != null && !reason.isBlank() ? reason.trim() : "Locked by administrator");
		long ver = target.getTokenVersion() != null ? target.getTokenVersion() : 0L;
		target.setTokenVersion(ver + 1L);
		AppUser saved = appUserRepository.save(target);

		sessionsRepository.revokeAllSessionsForUser(target.getUserId(), new Date(),
			actor.getFullName() != null ? actor.getFullName() : actor.getEmail());

		auditService.recordForUser(
			saved, actor, "ACCOUNT_LOCKED", "SECURITY", "Account Lock",
			String.valueOf(saved.getUserId()),
			prev, "isBlocked=true, reason=" + saved.getLockReason(),
			"SUCCESS", null
		);
		return saved;
	}

	@Transactional
	public AppUser unlockAccount(AppUser target, AppUser actor) {
		String prev = "isBlocked=" + target.isBlocked() + ", failedAttempts=" + target.getFailedLoginAttempts();
		target.setBlocked(false);
		target.setLockedAt(null);
		target.setLockReason(null);
		target.setFailedLoginAttempts(0);
		if ("LOCKED".equalsIgnoreCase(target.getStatus())) {
			target.setStatus("ACTIVE");
		}
		AppUser saved = appUserRepository.save(target);

		auditService.recordForUser(
			saved, actor, "ACCOUNT_UNLOCKED", "SECURITY", "Account Unlock",
			String.valueOf(saved.getUserId()),
			prev, "isBlocked=false, failedAttempts=0",
			"SUCCESS", null
		);
		return saved;
	}

	@Transactional
	public AppUser forcePasswordReset(AppUser target, AppUser actor) {
		String prev = "forcePasswordReset=" + Boolean.TRUE.equals(target.getForcePasswordReset());
		target.setForcePasswordReset(true);
		target.setChangePassw("Y");
		AppUser saved = appUserRepository.save(target);

		auditService.recordForUser(
			saved, actor, "FORCE_PASSWORD_RESET", "SECURITY", "Password Policy",
			String.valueOf(saved.getUserId()),
			prev, "forcePasswordReset=true",
			"SUCCESS", null
		);
		return saved;
	}

	@Transactional
	public AppUser resetFailedAttempts(AppUser target, AppUser actor) {
		int prevCount = target.getFailedLoginAttempts() != null ? target.getFailedLoginAttempts() : 0;
		target.setFailedLoginAttempts(0);
		AppUser saved = appUserRepository.save(target);

		auditService.recordForUser(
			saved, actor, "FAILED_ATTEMPTS_RESET", "SECURITY", "Failed Login Counter",
			String.valueOf(saved.getUserId()),
			"failedLoginAttempts=" + prevCount, "failedLoginAttempts=0",
			"SUCCESS", null
		);
		return saved;
	}
}
