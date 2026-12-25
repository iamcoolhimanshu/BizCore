package com.codewithhimanshu.users.controller1;

import com.codewithhimanshu.config.FileUploadProperties;
import com.codewithhimanshu.exceptions.StorageException;
import com.codewithhimanshu.users.entity.Sys_Accounts;
import com.codewithhimanshu.users.entity.UserOrgAssignment;
import com.codewithhimanshu.users.entity1.AppUser;
import com.codewithhimanshu.users.entity1.AppUserDto;
import com.codewithhimanshu.users.repository.SysAccountRepo;
import com.codewithhimanshu.users.repository.UserOrgAssignmentRepository;
import com.codewithhimanshu.users.repository1.AppUserRepository;
import com.codewithhimanshu.users.service1.AppUserServiceImpl;
import com.codewithhimanshu.users.service1.EnterpriseAuditService;
import com.codewithhimanshu.usersettings.repository.RoleMasterRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.multipart.MultipartFile;

import java.io.File;
import java.io.IOException;
import java.nio.file.Files;
import java.nio.file.Path;
import java.nio.file.Paths;
import java.nio.file.StandardCopyOption;
import java.util.*;
import java.util.stream.Collectors;

@RestController
@RequestMapping("/api/manage-users")
@CrossOrigin("*")
public class ManageUserController {

	@Autowired
	private AppUserRepository appUserRepository;

	@Autowired
	private AppUserServiceImpl userService;

	@Autowired
	private SysAccountRepo sysAccountRepo;

	@Autowired
	private UserOrgAssignmentRepository userOrgAssignmentRepository;

	@Autowired
	private RoleMasterRepository roleMasterRepository;

	@Autowired
	private FileUploadProperties fileUploadProperties;

	@Autowired
	private EnterpriseAuditService enterpriseAuditService;

	private static final Set<String> ALLOWED_PHOTO_EXTENSIONS = Set.of("jpg", "jpeg", "png", "webp");

	private Map<String, Object> toSafeDto(AppUser u) {
		Map<String, Object> dto = new HashMap<>();
		dto.put("userId", u.getUserId());
		dto.put("username", u.getUsername());
		dto.put("fullName", u.getFullName());
		dto.put("shortName", u.getShortName());
		dto.put("email", u.getEmail());
		dto.put("status", u.getStatus());
		boolean isActive = u.isActive() && !"DELETED".equalsIgnoreCase(u.getStatus()) && !"DEACTIVATED".equalsIgnoreCase(u.getStatus());
		dto.put("active", isActive);
		String statusCategory = u.isBlocked() || "LOCKED".equalsIgnoreCase(u.getStatus()) ? "LOCKED"
				: ("PENDING_INVITE".equalsIgnoreCase(u.getStatus()) || "INVITED".equalsIgnoreCase(u.getStatus()) || "PENDING".equalsIgnoreCase(u.getStatus()) ? "PENDING"
				: (!isActive ? "INACTIVE" : "ACTIVE"));
		dto.put("statusCategory", statusCategory);
		dto.put("failedLoginAttempts", u.getFailedLoginAttempts() != null ? u.getFailedLoginAttempts() : 0);
		dto.put("lastLoginAt", u.getLastLoginAt());
		dto.put("lastLoginIp", u.getLastLoginIp());
		dto.put("twoFactorEnabled", Boolean.TRUE.equals(u.getTwoFactorEnabled()));
		dto.put("forcePasswordReset", Boolean.TRUE.equals(u.getForcePasswordReset()));
		dto.put("mob_no", u.getMob_no());
		dto.put("title", u.getTitle());
		dto.put("country", u.getCountry());
		dto.put("level", u.getLevel());
		dto.put("provider", u.getProvider());
		dto.put("accesstype", u.getAccesstype());
		dto.put("createdate", u.getCreatedate() != null ? u.getCreatedate().toString() : null);
		dto.put("updatedate", u.getUpdatedate() != null ? u.getUpdatedate().toString() : null);
		dto.put("photoName", u.getPhotoName());
		dto.put("isBlocked", u.isBlocked());
		dto.put("IsComplete", u.isIsComplete());
		dto.put("empPhotoUrl", u.getEmpPhotoUrl());
		dto.put("roleMasterId", u.getRoleMasterId());
		if (u.getRoleMasterId() != null) {
			roleMasterRepository.findById(u.getRoleMasterId()).ifPresent(rm -> dto.put("roleMasterName", rm.getName()));
		}

		if (u.getUsrGrp() != null) {
			dto.put("usrGrpId", u.getUsrGrp().getUsrGrp());
			dto.put("usrGrpName", u.getUsrGrp().getGroupName());
		} else {
			dto.put("usrGrpId", u.getUsrGrpId());
			dto.put("usrGrpName", null);
		}

		if (u.getRoles() != null) {
			List<Map<String, Object>> roles = u.getRoles().stream().map(r -> {
				Map<String, Object> rm = new HashMap<>();
				rm.put("id", r.getId());
				rm.put("name", r.getName());
				return rm;
			}).collect(Collectors.toList());
			dto.put("roles", roles);
		}

		if (u.getPositionCode() != null) {
			dto.put("positionCode", u.getPositionCode().getPositionCode());
			dto.put("positionCodeString", u.getPositionCode().getDescription());
		}

		if (u.getDepartmentCode() != null) {
			dto.put("departmentCode", u.getDepartmentCode().getDepartmentCode());
			dto.put("departmentCodeString", u.getDepartmentCode().getDescription());
		}
		dto.put("department", u.getDepartment());
		boolean isSupp = Boolean.TRUE.equals(u.getIsSupplier());
		dto.put("supplierId", isSupp ? u.getSupplierId() : null);
		dto.put("isSupplier", isSupp);
		boolean isDeall = Boolean.TRUE.equals(u.getIsDealer());
		dto.put("dealerId", isDeall ? u.getDealerId() : null);
		dto.put("isDealer", isDeall);
		boolean isService = Boolean.TRUE.equals(u.getServiceEngineer()) || Boolean.TRUE.equals(u.getIsServiceUser()) || Boolean.TRUE.equals(u.getServiceManagementUser());
		dto.put("serviceEngineer", isService);
		dto.put("isServiceUser", isService);

		dto.put("report_to", u.getReportTo());
		dto.put("reportTo", u.getReportTo());
		dto.put("dealerEntityName", u.getDealerEntityName());
		dto.put("dealerGstNo", u.getDealerGstNo());
		dto.put("dealerPrincipalCompanyId", u.getDealerPrincipalCompanyId());
		dto.put("dealerPrincipalCompanyName", u.getDealerPrincipalCompanyName());
		dto.put("serviceSupervisorId", u.getServiceSupervisorId());
		dto.put("serviceSupervisorName", u.getServiceSupervisorName());
		dto.put("serviceFranchiseeId", u.getServiceFranchiseeId());
		dto.put("serviceFranchiseeName", u.getServiceFranchiseeName());
		dto.put("serviceBaseLocation", u.getServiceBaseLocation());
		boolean isDeliv = Boolean.TRUE.equals(u.getIsDeliveryBoy());
		dto.put("isDeliveryBoy", isDeliv);
		dto.put("deliveryBoyId", isDeliv ? u.getDeliveryBoyId() : null);

		if (u.getAccount() != null) {
			Map<String, Object> acc = new HashMap<>();
			acc.put("account_id", u.getAccount().getAccount_id());
			acc.put("companyName", u.getAccount().getCompanyName());
			acc.put("workspace", u.getAccount().getWorkspace());
			dto.put("account", acc);
		}

		List<Long> extraOrgIds = userOrgAssignmentRepository.findAccountIdsByUserId(u.getUserId());
		dto.put("assignedOrgIds", extraOrgIds);

		return dto;
	}

	@GetMapping
	public ResponseEntity<?> getUsersBase(@RequestParam(value = "accountId", required = false) Long queryAccountId) {
		try {
			Long accountId = queryAccountId;
			if (accountId == null) {
				accountId = userService.getLoggedInUserAccountId();
			}
			if (accountId == null) {
				AppUser loggedIn = userService.getLoggedInUser();
				if (loggedIn != null && loggedIn.getAccount() != null) {
					accountId = loggedIn.getAccount().getAccount_id();
				}
			}
			List<AppUser> users;
			if (accountId == null) {
				users = appUserRepository.findAllActive();
			} else {
				users = appUserRepository.getallActive(accountId);

				List<Long> extraUserIds = userOrgAssignmentRepository.findUserIdsByAccountId(accountId);
				Set<Long> existingIds = users.stream().map(AppUser::getUserId).collect(Collectors.toSet());
				for (Long extraUserId : extraUserIds) {
					if (!existingIds.contains(extraUserId)) {
						appUserRepository.findById(extraUserId).ifPresent(u -> {
							if (!"DELETED".equals(u.getStatus())) {
								users.add(u);
							}
						});
					}
				}
			}
			return ResponseEntity.ok(users.stream().map(this::toSafeDto).collect(Collectors.toList()));
		} catch (Exception e) {
			return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR)
					.body(Map.of("error", "Failed to get users: " + e.getMessage()));
		}
	}

	@GetMapping("/{accountId}")
	public ResponseEntity<?> getUsersByOrg(@PathVariable Long accountId) {
		List<AppUser> users = appUserRepository.getallActive(accountId);
		List<Long> extraUserIds = userOrgAssignmentRepository.findUserIdsByAccountId(accountId);
		Set<Long> existingIds = users.stream().map(AppUser::getUserId).collect(Collectors.toSet());
		for (Long extraUserId : extraUserIds) {
			if (!existingIds.contains(extraUserId)) {
				appUserRepository.findById(extraUserId).ifPresent(u -> {
					if (u.isActive() && !"DELETED".equals(u.getStatus())) {
						users.add(u);
					}
				});
			}
		}
		return ResponseEntity.ok(users.stream().map(this::toSafeDto).collect(Collectors.toList()));
	}

	@GetMapping("/all-users")
	public ResponseEntity<?> getAllUsers() {
		try {
			AppUser caller = userService.getLoggedInUser();
			Long callerAccountId = (caller.getAccount() != null) ? caller.getAccount().getAccount_id() : null;
			List<AppUser> users;
			if (callerAccountId == null) {
				users = appUserRepository.findAllActive();
			} else {
				users = appUserRepository.getall(callerAccountId);
			}
			return ResponseEntity.ok(users.stream().map(this::toSafeDto).collect(Collectors.toList()));
		} catch (Exception e) {
			return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR)
					.body(Map.of("error", "Failed to get users: " + e.getMessage()));
		}
	}

	@GetMapping("/my-org")
	public ResponseEntity<?> getMyOrgUsers() {
		try {
			Long accountId = userService.getLoggedInUserAccountId();
			if (accountId == null) {
				AppUser loggedIn = userService.getLoggedInUser();
				if (loggedIn != null && loggedIn.getAccount() != null) {
					accountId = loggedIn.getAccount().getAccount_id();
				}
			}
			List<AppUser> users;
			if (accountId == null) {
				users = appUserRepository.findAllActive();
			} else {
				users = appUserRepository.getallActive(accountId);
			}
			return ResponseEntity.ok(users.stream().map(this::toSafeDto).collect(Collectors.toList()));
		} catch (Exception e) {
			return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR)
					.body(Map.of("error", "Failed to get org users: " + e.getMessage()));
		}
	}

	@PutMapping("/{userId}/activate")
	public ResponseEntity<?> activateUser(@PathVariable Long userId) {
		AppUser user = appUserRepository.findById(userId).orElse(null);
		if (user == null)
			return ResponseEntity.notFound().build();
		String prev = "active=" + user.isActive() + ", status=" + user.getStatus();
		user.setActive(true);
		user.setStatus("ACTIVE");
		user.setUpdatedate(new Date());
		appUserRepository.save(user);
		AppUser actor = null;
		try { actor = userService.getLoggedInUser(); } catch (Exception ignored) {}
		enterpriseAuditService.recordForUser(user, actor, "USER_UPDATED", "USERS", "User Activation",
				String.valueOf(userId), prev, "active=true, status=ACTIVE", "SUCCESS", null);
		return ResponseEntity.ok(Map.of("message", "User activated", "userId", userId));
	}

	@PutMapping("/{userId}/deactivate")
	public ResponseEntity<?> deactivateUser(@PathVariable Long userId) {
		AppUser user = appUserRepository.findById(userId).orElse(null);
		if (user == null)
			return ResponseEntity.notFound().build();
		String prev = "active=" + user.isActive() + ", status=" + user.getStatus();
		user.setActive(false);
		user.setStatus("DEACTIVATED");
		user.setUpdatedate(new Date());
		appUserRepository.save(user);
		AppUser actor = null;
		try { actor = userService.getLoggedInUser(); } catch (Exception ignored) {}
		enterpriseAuditService.recordForUser(user, actor, "USER_UPDATED", "USERS", "User Deactivation",
				String.valueOf(userId), prev, "active=false, status=DEACTIVATED", "SUCCESS", null);
		return ResponseEntity.ok(Map.of("message", "User deactivated", "userId", userId));
	}

	@PutMapping("/{userId}/update")
	public ResponseEntity<?> updateUser(@PathVariable Long userId, @RequestBody AppUserDto dto) {
		AppUser before = appUserRepository.findById(userId).orElse(null);
		String prev = before != null ? ("roleMasterId=" + before.getRoleMasterId() + ", dept=" + before.getDepartment() + ", fullName=" + before.getFullName()) : null;
		AppUser updated = userService.updateAppUserDto(userId, dto);
		if (updated == null)
			return ResponseEntity.notFound().build();
		AppUser actor = null;
		try { actor = userService.getLoggedInUser(); } catch (Exception ignored) {}
		String next = "roleMasterId=" + updated.getRoleMasterId() + ", dept=" + updated.getDepartment() + ", fullName=" + updated.getFullName();
		enterpriseAuditService.recordForUser(updated, actor, "USER_UPDATED", "USERS", "User Profile",
				String.valueOf(userId), prev, next, "SUCCESS", null);
		return ResponseEntity.ok(toSafeDto(updated));
	}

	@PutMapping("/{userId}/delete")
	public ResponseEntity<?> deleteUser2(@PathVariable Long userId) {
		AppUser user = appUserRepository.findById(userId).orElse(null);
		if (user == null)
			return ResponseEntity.notFound().build();
		user.setStatus("DELETED");
		user.setActive(false);
		appUserRepository.save(user);
		return ResponseEntity.ok(Map.of("message", "User deleted"));
	}

	@DeleteMapping("/{userId}")
	public ResponseEntity<?> deleteUser(@PathVariable Long userId) {
		AppUser user = appUserRepository.findById(userId).orElse(null);
		if (user == null)
			return ResponseEntity.notFound().build();
		user.setStatus("DELETED");
		user.setActive(false);
		appUserRepository.save(user);
		return ResponseEntity.ok(Map.of("message", "User deleted"));
	}

	@PutMapping("/{userId}/assign-org")
	public ResponseEntity<?> assignOrg(@PathVariable Long userId, @RequestBody Map<String, Object> body) {

		AppUser user = appUserRepository.findById(userId).orElse(null);
		if (user == null)
			return ResponseEntity.notFound().build();

		Object accIdObj = body.get("accountId");
		if (accIdObj == null)
			return ResponseEntity.badRequest().body(Map.of("error", "accountId is required in request body"));

		Long newAccountId;
		try {
			newAccountId = Long.parseLong(accIdObj.toString());
		} catch (NumberFormatException e) {
			return ResponseEntity.badRequest().body(Map.of("error", "accountId must be a number"));
		}

		Sys_Accounts account = sysAccountRepo.findById(newAccountId).orElse(null);
		if (account == null)
			return ResponseEntity.badRequest().body(Map.of("error", "Organisation not found: " + newAccountId));

		Long callerAccountId = null;
		Long callerUserId = null;
		try {
			AppUser caller = userService.getLoggedInUser();
			callerUserId = caller.getUserId();
			if (caller.getAccount() != null) {
				callerAccountId = caller.getAccount().getAccount_id();
			}
		} catch (Exception ignored) {
		}

		if (!userOrgAssignmentRepository.existsByUserIdAndAccountId(userId, newAccountId)) {
			UserOrgAssignment assignment = new UserOrgAssignment();
			assignment.setUserId(userId);
			assignment.setAccountId(newAccountId);
			assignment.setAssignedBy(callerUserId);
			assignment.setAssignedAt(new Date());
			userOrgAssignmentRepository.save(assignment);
		}

		String orgName = account.getCompanyName() != null ? account.getCompanyName()
				: (account.getWorkspace() != null ? account.getWorkspace() : "Org #" + newAccountId);

		final Long finalCallerAccountId = callerAccountId;
		List<AppUser> updatedUsers;
		if (finalCallerAccountId == null) {
			updatedUsers = appUserRepository.findAllActive();
		} else {
			updatedUsers = new ArrayList<>(appUserRepository.getallActive(finalCallerAccountId));

			List<Long> extraUserIds = userOrgAssignmentRepository.findUserIdsByAccountId(finalCallerAccountId);
			Set<Long> existingIds = updatedUsers.stream().map(AppUser::getUserId).collect(Collectors.toSet());
			for (Long extraUserId : extraUserIds) {
				if (!existingIds.contains(extraUserId)) {
					appUserRepository.findById(extraUserId).ifPresent(u -> {
						if (!"DELETED".equals(u.getStatus()))
							updatedUsers.add(u);
					});
				}
			}
		}

		return ResponseEntity.ok(Map.of("message", "User assigned to organisation successfully", "userId", userId,
				"accountId", newAccountId, "orgName", orgName, "users",
				updatedUsers.stream().map(this::toSafeDto).collect(Collectors.toList())));
	}

	@PostMapping("/{userId}/upload-photo")
	public ResponseEntity<?> uploadEmployeePhoto(@PathVariable Long userId, @RequestParam("file") MultipartFile file) {
		AppUser user = appUserRepository.findById(userId).orElse(null);
		if (user == null) {
			return ResponseEntity.notFound().build();
		}
		if (file == null || file.isEmpty()) {
			return ResponseEntity.badRequest().body(Map.of("error", "No file provided"));
		}

		String originalName = file.getOriginalFilename() != null ? file.getOriginalFilename().toLowerCase() : "";
		String ext = originalName.contains(".") ? originalName.substring(originalName.lastIndexOf('.') + 1) : "";
		if (!ALLOWED_PHOTO_EXTENSIONS.contains(ext)) {
			return ResponseEntity.badRequest()
					.body(Map.of("error", "Invalid file type '" + ext + "'. Allowed: JPG, JPEG, PNG, WEBP"));
		}

		try {
			Path dir = Paths.get(fileUploadProperties.getEmployeePhotosPath());
			Files.createDirectories(dir);

			String savedName = UUID.randomUUID() + "." + ext;
			Path destination = dir.resolve(savedName);
			try (java.io.InputStream is = file.getInputStream()) {
				Files.copy(is, destination, StandardCopyOption.REPLACE_EXISTING);
			}

			deleteEmployeePhotoFile(user.getEmpPhotoUrl());

			user.setEmpPhotoUrl(
					FileUploadProperties.URL_PREFIX + "/" + FileUploadProperties.EMPLOYEE_PHOTOS + "/" + savedName);
			appUserRepository.save(user);

			return ResponseEntity.ok(toSafeDto(user));
		} catch (IOException e) {
			throw new StorageException("Failed to store employee photo", e);
		}
	}

	@DeleteMapping("/{userId}/photo")
	public ResponseEntity<?> removeEmployeePhoto(@PathVariable Long userId) {
		AppUser user = appUserRepository.findById(userId).orElse(null);
		if (user == null) {
			return ResponseEntity.notFound().build();
		}
		deleteEmployeePhotoFile(user.getEmpPhotoUrl());
		user.setEmpPhotoUrl(null);
		appUserRepository.save(user);
		return ResponseEntity.ok(toSafeDto(user));
	}

	private void deleteEmployeePhotoFile(String photoUrl) {
		if (photoUrl == null || !photoUrl.startsWith(FileUploadProperties.URL_PREFIX)) {
			return;
		}
		try {
			String relative = photoUrl.substring(FileUploadProperties.URL_PREFIX.length() + 1);
			File f = new File(fileUploadProperties.getUploadRoot() + relative);
			if (f.exists()) {
				f.delete();
			}
		} catch (Exception ignored) {
		}
	}

	@DeleteMapping("/{userId}/assign-org/{orgId}")
	public ResponseEntity<?> removeOrgAssignment(@PathVariable Long userId, @PathVariable Long orgId) {
		userOrgAssignmentRepository.deleteByUserIdAndAccountId(userId, orgId);
		return ResponseEntity.ok(Map.of("message", "Org assignment removed"));
	}

	@GetMapping("/{userId}/assigned-orgs")
	public ResponseEntity<?> getAssignedOrgs(@PathVariable Long userId) {
		List<Long> orgIds = userOrgAssignmentRepository.findAccountIdsByUserId(userId);
		List<Map<String, Object>> orgs = new ArrayList<>();
		for (Long orgId : orgIds) {
			sysAccountRepo.findById(orgId).ifPresent(a -> {
				Map<String, Object> m = new HashMap<>();
				m.put("account_id", a.getAccount_id());
				m.put("companyName", a.getCompanyName());
				m.put("workspace", a.getWorkspace());
				orgs.add(m);
			});
		}
		return ResponseEntity.ok(orgs);
	}
}