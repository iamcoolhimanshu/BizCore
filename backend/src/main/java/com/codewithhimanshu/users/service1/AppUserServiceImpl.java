package com.codewithhimanshu.users.service1;

import java.math.BigDecimal;
import java.util.ArrayList;
import java.util.Calendar;
import java.util.Date;
import java.util.HashSet;
import java.util.List;
import java.util.Optional;
import java.util.Random;
import java.util.Set;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.security.core.Authentication;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.security.core.userdetails.UserDetails;
import org.springframework.security.core.userdetails.UserDetailsService;
import org.springframework.security.core.userdetails.UsernameNotFoundException;
import org.springframework.security.crypto.bcrypt.BCryptPasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.util.StringUtils;

import com.codewithhimanshu.pipeline.entity.DealPipelineMaster;
import com.codewithhimanshu.pipeline.repository.DealPipelineMasterRepository;
import com.codewithhimanshu.exceptions.ResourceNotFoundException;
import com.codewithhimanshu.userDTO.User;
import com.codewithhimanshu.users.entity.PasswordResetRequest;
import com.codewithhimanshu.users.entity.PasswordResetToken;
import com.codewithhimanshu.users.entity.Role;
import com.codewithhimanshu.users.entity.Sys_Accounts;
import com.codewithhimanshu.users.entity1.AppUser;
import com.codewithhimanshu.users.entity1.AppUserDepartment;
import com.codewithhimanshu.users.entity1.AppUserDto;
import com.codewithhimanshu.users.entity1.AppUserPosition;
import com.codewithhimanshu.users.entity1.AppUserPrinciple;
import com.codewithhimanshu.users.entity1.AppUserRole;
import com.codewithhimanshu.users.entity1.Registration;
import com.codewithhimanshu.users.repository.RoleRepo;
import com.codewithhimanshu.users.repository.SysAccountRepo;
import com.codewithhimanshu.users.repository1.AppUserDepartmentRepository;
import com.codewithhimanshu.users.repository1.AppUserPositionRepository;
import com.codewithhimanshu.users.repository1.AppUserRepository;
import com.codewithhimanshu.users.repository1.AppUserRoleRepository;
import com.codewithhimanshu.users.repository1.passwordTokenRepository;

import lombok.extern.slf4j.Slf4j;

@Service
@Slf4j
public class AppUserServiceImpl implements UserDetailsService, AppUserService {

	@Autowired
	private RoleRepo roleRepo;
	@Autowired
	private SysAccountRepo sysAccountRepo;
	@Autowired
	private DealPipelineMasterRepository dealPipelineRepo;

	private passwordTokenRepository passwordTokenRepository;
	private AppUserRepository appUserRepository;
	private AppUserRoleRepository appUserRoleRepository;
	private AppUserPositionRepository appUserPositionRepository;
	private AppUserDepartmentRepository appUserDepartmentRepository;
	private BCryptPasswordEncoder bcryptEncoder;

	@Autowired
	public AppUserServiceImpl(AppUserRepository appUserRepository, BCryptPasswordEncoder bCryptPasswordEncoder,
			AppUserRoleRepository appUserRoleRepository, AppUserPositionRepository appUserPositionRepository,
			AppUserDepartmentRepository appUserDepartmentRepository, passwordTokenRepository passwordTokenRepository) {
		this.appUserRepository = appUserRepository;
		this.bcryptEncoder = bCryptPasswordEncoder;
		this.appUserRoleRepository = appUserRoleRepository;
		this.appUserPositionRepository = appUserPositionRepository;
		this.appUserDepartmentRepository = appUserDepartmentRepository;
		this.passwordTokenRepository = passwordTokenRepository;
	}

	@Override
	public UserDetails loadUserByUsername(String username) throws UsernameNotFoundException {

		AppUser user = appUserRepository.findByUsername(username).orElse(null);

		if (user == null) {
			user = appUserRepository.findByUserName(username);
		}

		if (user == null) {
			user = appUserRepository.findByEmail(username);
		}

		if (user == null)
			throw new UsernameNotFoundException("Invalid username or password: " + username);

		return new AppUserPrinciple(user);
	}

	@Override
	public Long getLoggedInUserAccountId() {

		try {
			javax.servlet.http.HttpServletRequest request = ((org.springframework.web.context.request.ServletRequestAttributes) org.springframework.web.context.request.RequestContextHolder
					.currentRequestAttributes()).getRequest();
			String headerAccountId = request.getHeader("X-Account-Id");
			if (headerAccountId != null && !headerAccountId.isEmpty()) {
				try {
					Long hId = Long.parseLong(headerAccountId.trim());
					if (hId > 0)
						return hId;
				} catch (NumberFormatException ignored) {
				}
			}
		} catch (Exception ignored) {
		}

		String username = this.getLoggedInUserEmail();
		AppUser user = appUserRepository.findByUserName(username);
		if (user == null) {
			user = appUserRepository.findByEmail(username);
		}
		if (user == null)
			return null;

		if (user.getAccount() == null) {
			return null;
		}
		Long aid = user.getAccount().getAccount_id();
		if (aid == null || aid <= 0) {
			return null; // treat as Super Admin — no filter
		}

		return aid;
	}

	public Long getLoggedInUserAccountIdFromDb() {
		String username = this.getLoggedInUserEmail();
		AppUser user = appUserRepository.findByUserName(username);
		if (user == null)
			return null;
		if (user.getAccount() == null)
			return null; // SuperAdmin
		return user.getAccount().getAccount_id();
	}

	public List<AppUser> getAllAppUsers(Pageable page) {
		Long accountId = getLoggedInUserAccountId();
		Page<AppUser> p;

		if (accountId == null) {
			// Super Admin → all users
			p = appUserRepository.getallusers(page);
		} else {
			// Admin (1) or regular user → only their org
			p = appUserRepository.getUsersByAccountId(accountId, page);
		}

		List<AppUser> l = p.getContent();
		for (AppUser o : l)
			enrichUser(o);
		return l;
	}

	private void enrichUser(AppUser o) {
		if (o.getCustomerId() != null)
			o.setCustomerNumer(appUserRepository.getCustomerNumber(BigDecimal.valueOf(o.getCustomerId())));
		if (o.getUsrGrp() != null) {
			o.setUsrGrpId(o.getUsrGrp().getUsrGrp());
			o.setUsrGrpName(o.getUsrGrp().getGroupName());
			o.setUsrGrp(null);
		}
		if (o.getPositionCode() != null) {
			o.setPositionCodeString(o.getPositionCode().getPositionCode());
			o.setPositionCode(null);
		}
		if (o.getDepartmentCode() != null) {
			o.setDepartmentCodeString(o.getDepartmentCode().getDepartmentCode());
			o.setDepartmentCode(null);
		}
	}

	public AppUser addOneUser(Registration reg) {
		if (findUserByEmail(reg.getEmail()) != null)
			throw new RuntimeException("User already exists");

		AppUser appUser = new AppUser();
		appUser.setEmail(reg.getEmail());
		appUser.setCreatedate(java.time.LocalDateTime.now());
		appUser.setUpdatedate(new Date());

		if (reg.getNew_password() != null && reg.getNew_password().equals(reg.getConfirm_password())) {
			// Generate a unique username: use email, but append a suffix if taken
			String baseUsername = reg.getEmail();
			String username = baseUsername;
			int suffix = 1;
			while (appUserRepository.findByUsername(username).isPresent()) {
				username = baseUsername + "_" + suffix++;
			}
			appUser.setUsername(username);

			// Assign admin's account_id to new user — same org
			if (reg.getAccount_id() != null) {
				Sys_Accounts acc = sysAccountRepo.findById(reg.getAccount_id()).orElse(null);
				if (acc != null)
					appUser.setAccount(acc);
			}

			appUser.setFullName((reg.getFirst_name() != null ? reg.getFirst_name() : "") + " "
					+ (reg.getLast_name() != null ? reg.getLast_name() : ""));
			if (reg.getMob_no() != null)
				appUser.setMob_no(reg.getMob_no());
			appUser.setUserPassw(bcryptEncoder.encode(reg.getNew_password()));
			appUser.setActive(true);

			// Auto-create ROLE_USER if missing
			Set<Role> roles = new HashSet<>();
			Role userRole = roleRepo.findByName("ROLE_USER");
			if (userRole == null) {
				userRole = new Role();
				userRole.setName("ROLE_USER");
				userRole.setDescription("Default registered user role");
				userRole = roleRepo.save(userRole);
			}
			roles.add(userRole);
			appUser.setRoles(roles);
		}

		if (reg.getLevel() != null)
			appUser.setLevel(reg.getLevel());
		if (reg.getRoleMasterId() != null)
			appUser.setRoleMasterId(reg.getRoleMasterId());
		if (reg.getDepartment() != null)
			appUser.setDepartment(reg.getDepartment());
		if (reg.getSupplierId() != null)
			appUser.setSupplierId(reg.getSupplierId());
		if (reg.getIsSupplier() != null)
			appUser.setIsSupplier(reg.getIsSupplier());
		if (reg.getDealerId() != null)
			appUser.setDealerId(reg.getDealerId());
		if (reg.getIsDealer() != null)
			appUser.setIsDealer(reg.getIsDealer());
		if (reg.getReportTo() != null)
			appUser.setReportTo(reg.getReportTo());
		if (reg.getIsDeliveryBoy() != null)
			appUser.setIsDeliveryBoy(reg.getIsDeliveryBoy());
		if (Boolean.TRUE.equals(reg.getIsDealer())) {
			appUser.setDealerEntityName(reg.getDealerEntityName());
			appUser.setDealerGstNo(reg.getDealerGstNo());
			appUser.setDealerPrincipalCompanyId(reg.getDealerPrincipalCompanyId());
			appUser.setDealerPrincipalCompanyName(reg.getDealerPrincipalCompanyName());
		}
		Boolean se = reg.getServiceEngineer() != null ? reg.getServiceEngineer() : reg.getIsServiceUser();
		if (se != null && se) {
			appUser.setServiceEngineer(true);
			appUser.setIsServiceUser(true);
			appUser.setServiceManagementUser(true);
			appUser.setServiceSupervisorId(reg.getServiceSupervisorId());
			appUser.setServiceSupervisorName(reg.getServiceSupervisorName());
			appUser.setServiceFranchiseeId(reg.getServiceFranchiseeId());
			appUser.setServiceFranchiseeName(reg.getServiceFranchiseeName());
			appUser.setServiceBaseLocation(reg.getServiceBaseLocation());
		} else {
			appUser.setServiceEngineer(false);
			appUser.setIsServiceUser(false);
			appUser.setServiceManagementUser(false);
		}

		try {
			AppUser li = getLoggedInUser();
			if (li != null) {
				appUser.setCreateby(li.getFullName());
				appUser.setUpdateby(li.getFullName());
			}
		} catch (Exception ignored) {
		}

		AppUser saved = appUserRepository.save(appUser);
		return saved;
	}

	public AppUser addOneUserCustom(User ppUser) {
		// Reject duplicate email
		if (findUserByEmail(ppUser.getEmail()) != null)
			throw new RuntimeException("Email already registered");

		AppUser appUser = new AppUser();

		// Generate a unique username (email may already be taken as username)
		String baseUsername = ppUser.getUsername() != null && !ppUser.getUsername().isEmpty() ? ppUser.getUsername()
				: ppUser.getEmail();
		String username = baseUsername;
		int suffix = 1;
		while (appUserRepository.findByUsername(username).isPresent()) {
			username = baseUsername + "_" + suffix++;
		}
		appUser.setUsername(username);

		appUser.setFullName(ppUser.getFullName());
		appUser.setEmail(ppUser.getEmail());
		appUser.setUserPassw(bcryptEncoder.encode(ppUser.getPassword()));
		appUser.setActive(true);
		appUser.setCreatedate(java.time.LocalDateTime.now());
		appUser.setUpdatedate(new Date());

		// Fresh Sys_Accounts → DB auto-generates next id (2,3,4,5...)
		Sys_Accounts newAccount = new Sys_Accounts();
		newAccount.setEmail(ppUser.getEmail());
		newAccount.setCompanyName(ppUser.getFullName() != null ? ppUser.getFullName() : username);
		Sys_Accounts saved = sysAccountRepo.save(newAccount);
		appUser.setAccount(saved);

		Set<Role> roles = new HashSet<>();
		Role userRole = roleRepo.findByName("ROLE_USER");
		if (userRole == null) {
			// ROLE_USER DB mein nahi hai — auto create karo (one-time)
			userRole = new Role();
			userRole.setName("ROLE_USER");
			userRole.setDescription("Default registered user role");
			userRole = roleRepo.save(userRole);
		}
		roles.add(userRole);
		appUser.setRoles(roles);

		try {
			AppUser li = getLoggedInUser();
			if (li != null) {
				appUser.setCreateby(li.getFullName());
				appUser.setUpdateby(li.getFullName());
			}
		} catch (Exception ignored) {
		}

		AppUser savedUser = appUserRepository.save(appUser);

		// ── Create a default pipeline for the new user's org ─────────────────────────
		try {
			DealPipelineMaster defaultPipeline = new DealPipelineMaster();
			defaultPipeline.setAccountId(saved.getAccount_id());
			defaultPipeline.setPipelineName("Default Sales Pipeline");
			defaultPipeline.setBuCode("GEN");
			defaultPipeline.setProductCode("DEFAULT");
			// Unique code per account — avoids unique constraint violation
			defaultPipeline.setPipelineCode("PIPE_GEN_DEFAULT_" + saved.getAccount_id());
			defaultPipeline.setVersionNo("v1");
			defaultPipeline.setActive(true);
			String defaultStages = "[{\"stageOrder\":1,\"stageName\":\"Lead\",\"stageCode\":\"LEAD\"},"
					+ "{\"stageOrder\":2,\"stageName\":\"Qualified\",\"stageCode\":\"QUALIFIED\"},"
					+ "{\"stageOrder\":3,\"stageName\":\"Proposal\",\"stageCode\":\"PROPOSAL\"},"
					+ "{\"stageOrder\":4,\"stageName\":\"Negotiation\",\"stageCode\":\"NEGOTIATION\"},"
					+ "{\"stageOrder\":5,\"stageName\":\"Closed Won\",\"stageCode\":\"CLOSED_WON\"}]";
			defaultPipeline.setStagesJson(defaultStages);
			defaultPipeline.setPipelineSnapshotJson(defaultStages);
			dealPipelineRepo.save(defaultPipeline);
		} catch (Exception pipelineEx) {
			// Do not fail registration if pipeline creation fails — log and continue
			log.warn("Could not create default pipeline for account {}: {}", saved.getAccount_id(),
					pipelineEx.getMessage());
		}

		return savedUser;
	}

	public Optional<AppUser> getOneUser(Long id) {
		Optional<AppUser> o = appUserRepository.findById(id);
		o.ifPresent(this::enrichUser);
		return o;
	}

	@Override
	public boolean insertOrSaveUser(AppUser u) {
		appUserRepository.save(u);
		return true;
	}

	@Override
	public List<AppUser> getAllUsers() {
		return appUserRepository.findAll();
	}

	@Override
	public List<AppUser> getAll() {
		List<AppUser> l = new ArrayList<>();
		appUserRepository.findAll().iterator().forEachRemaining(l::add);
		return l;
	}

	@Override
	public void delete(long id) {
		appUserRepository.deleteById(id);
	}

	@Override
	public AppUser getByUserNameAndPassword(String username, String password) {
		return appUserRepository.findByUsernameAndUserPassw(username, bcryptEncoder.encode(password)).orElse(null);
	}

	@Override
	public Optional<AppUser> getByUserName(String u) {
		return appUserRepository.findByUsername(u);
	}

	@Override
	public AppUser getByEmail(String e) {
		return appUserRepository.findByEmail(e);
	}

	@Override
	public Optional<AppUser> getById(Long id) {
		return appUserRepository.findById(id);
	}

	@Override
	public boolean existsByEmail(String e) {
		return appUserRepository.existsByEmail(e);
	}

	@Override
	public String getLoggedInUserEmail() {
		Authentication auth = SecurityContextHolder.getContext().getAuthentication();
		return auth == null ? "noSession" : auth.getName();
	}

	@Override
	public Long getLoggedInUserId() {
		String email = getLoggedInUserEmail();
		AppUser u = appUserRepository.findByEmail(email);
		if (u == null)
			u = appUserRepository.findByUserName(email); // fallback for username-as-email case
		if (u == null)
			throw new UsernameNotFoundException("Logged in user not found");
		return u.getUserId();
	}

	@Override
	public AppUser getLoggedInUser() {
		String email = getLoggedInUserEmail();
		AppUser u = appUserRepository.findByEmail(email);
		if (u == null)
			u = appUserRepository.findByUserName(email); // fallback for username-as-email case
		if (u == null)
			throw new UsernameNotFoundException("Logged in user not found");
		return u;
	}

	@Override
	public AppUser getUserInfoByUserId(Long id) {
		return appUserRepository.findById(id).orElse(null);
	}

	@Override
	public AppUser userResister(AppUser u) {
		u.setUserPassw(bcryptEncoder.encode(u.getUserPassw()));
		return appUserRepository.save(u);
	}

	@Override
	public AppUser createUserByAdmin(AppUser u) {
		u.setUserPassw(bcryptEncoder.encode(u.getUserPassw()));
		return appUserRepository.save(u);
	}

	@Override
	public boolean deleteById(Long id) {
		if (!appUserRepository.existsById(id))
			throw new ResourceNotFoundException("User not exists");
		appUserRepository.deleteById(id);
		return true;
	}

	@Override
	public void sendEmail(String e, Long id, Long n) {
	}

	public User userResister(User u, Long id) {
		return null;
	}

	public AppUser updateOneUser(AppUser u) {
		try {
			AppUser li = getLoggedInUser();
			if (li != null)
				u.setUpdateby(li.getFullName());
		} catch (Exception ignored) {
		}
		return appUserRepository.save(u);
	}

	@Override
	public AppUser userResister(AppUser u, Long id) {
		return null;
	}

	public AppUser findUserByEmail(String e) {
		return appUserRepository.findByEmail(e);
	}

	public AppUser updateAppUserDto(Long userId, AppUserDto dto) {
		AppUser a = appUserRepository.findById(userId).orElse(null);
		if (a == null)
			return null;
		if (dto.getUserPassw() != null && !dto.getUserPassw().trim().isEmpty()) {
			a.setUserPassw(bcryptEncoder.encode(dto.getUserPassw()));
			a.setPwdChangedCnt(a.getPwdChangedCnt() != null ? a.getPwdChangedCnt() + 1 : 1L);
			a.setLastPwdChangedDate(new Date());
		}
		if (dto.getUsername() != null)
			a.setUsername(dto.getUsername());
		if (dto.getTitle() != null)
			a.setTitle(dto.getTitle());
		if (dto.getShortName() != null)
			a.setShortName(dto.getShortName());
		if (dto.getFullName() != null)
			a.setFullName(dto.getFullName());
		if (dto.getStatus() != null)
			a.setStatus(dto.getStatus());
		if (dto.getCustomerId() != null)
			a.setCustomerId(dto.getCustomerId());
		if (dto.getEmail() != null)
			a.setEmail(dto.getEmail());
		if (dto.getNotification() != null)
			a.setNotification(dto.getNotification());
		if (dto.getMob_no() != null)
			a.setMob_no(dto.getMob_no());
		if (dto.getDepartment() != null)
			a.setDepartment(dto.getDepartment());
		if (dto.getUsrGrpId() != null) {
			AppUserRole r = appUserRoleRepository.findById(dto.getUsrGrpId()).orElse(null);
			if (r != null)
				a.setUsrGrp(r);
		}
		if (dto.getPositionCodeId() != null) {
			AppUserPosition p = appUserPositionRepository.findById(dto.getPositionCodeId()).orElse(null);
			if (p != null)
				a.setPositionCode(p);
		}
		if (dto.getDepartmentCodeId() != null) {
			AppUserDepartment d = appUserDepartmentRepository.findById(dto.getDepartmentCodeId()).orElse(null);
			if (d != null)
				a.setDepartmentCode(d);
		}
		if (dto.getCountry() != null)
			a.setCountry(dto.getCountry());
		if (dto.getLevel() != null)
			a.setLevel(dto.getLevel());
		if (dto.getRoleMasterId() != null)
			a.setRoleMasterId(dto.getRoleMasterId());
		if (dto.getReportTo() != null)
			a.setReportTo(dto.getReportTo());
		a.setSupplierId(dto.getSupplierId());
		if (dto.getIsSupplier() != null)
			a.setIsSupplier(dto.getIsSupplier());
		a.setDealerId(dto.getDealerId());
		if (dto.getIsDealer() != null) {
			a.setIsDealer(dto.getIsDealer());
			if (Boolean.TRUE.equals(dto.getIsDealer())) {
				a.setDealerEntityName(dto.getDealerEntityName());
				a.setDealerGstNo(dto.getDealerGstNo());
				a.setDealerPrincipalCompanyId(dto.getDealerPrincipalCompanyId());
				a.setDealerPrincipalCompanyName(dto.getDealerPrincipalCompanyName());
			} else {
				a.setDealerEntityName(null);
				a.setDealerGstNo(null);
				a.setDealerPrincipalCompanyId(null);
				a.setDealerPrincipalCompanyName(null);
			}
		}
		Boolean seDto = dto.getServiceEngineer() != null ? dto.getServiceEngineer() : dto.getIsServiceUser();
		if (seDto != null) {
			a.setServiceEngineer(seDto);
			a.setIsServiceUser(seDto);
			a.setServiceManagementUser(seDto);
			if (Boolean.TRUE.equals(seDto)) {
				a.setServiceSupervisorId(dto.getServiceSupervisorId());
				a.setServiceSupervisorName(dto.getServiceSupervisorName());
				a.setServiceFranchiseeId(dto.getServiceFranchiseeId());
				a.setServiceFranchiseeName(dto.getServiceFranchiseeName());
				a.setServiceBaseLocation(dto.getServiceBaseLocation());
			} else {
				a.setServiceSupervisorId(null);
				a.setServiceSupervisorName(null);
				a.setServiceFranchiseeId(null);
				a.setServiceFranchiseeName(null);
				a.setServiceBaseLocation(null);
			}
		}
		if (dto.getIsDeliveryBoy() != null) {
			a.setIsDeliveryBoy(dto.getIsDeliveryBoy());
			if (!Boolean.TRUE.equals(dto.getIsDeliveryBoy())) {
				a.setDeliveryBoyId(null);
				if (a.getRoles() != null) {
					a.getRoles().removeIf(r -> r.getName() != null && r.getName().toUpperCase().contains("DELIVERY"));
				}
			}
		}
		a.setUpdatedate(new Date());
		try {
			AppUser li = getLoggedInUser();
			if (li != null)
				a.setUpdateby(li.getFullName());
		} catch (Exception ignored) {
		}

		AppUser saved = appUserRepository.save(a);
		return saved;
	}

	public AppUser resetPassword(Long userId, String hash, String newPassword) {
		AppUser a = appUserRepository.findById(userId).orElse(null);
		if (a != null && a.getPassword4() != null && a.getPassword4().equals(hash)) {
			a.setUserPassw(bcryptEncoder.encode(newPassword));
			a.setPwdChangedCnt(a.getPwdChangedCnt() != null ? 1L + a.getPwdChangedCnt() : 1L);
			a.setLastPwdChangedDate(new Date());
			return appUserRepository.save(a);
		}
		return null;
	}

	public AppUser resetPasswordnew(PasswordResetRequest p) {
		AppUser a = appUserRepository.findById(p.getUserId()).orElse(null);
		if (a != null && bcryptEncoder.matches(p.getOldPassword(), a.getUserPassw())
				&& p.getNewPassword().equals(p.getConfirmPassword())) {
			a.setUserPassw(bcryptEncoder.encode(p.getNewPassword()));
			a.setPwdChangedCnt(a.getPwdChangedCnt() != null ? 1L + a.getPwdChangedCnt() : 1L);
			a.setLastPwdChangedDate(new Date());
			a.setChangePassw(p.getNewPassword());
			return appUserRepository.save(a);
		}
		return null;
	}

	public AppUser forgotpassword(PasswordResetRequest p) {
		AppUser a = appUserRepository.findById(p.getUserId()).orElse(null);
		if (a != null && p.getNewPassword().equals(p.getConfirmPassword())) {
			a.setUserPassw(bcryptEncoder.encode(p.getNewPassword()));
			a.setPwdChangedCnt(a.getPwdChangedCnt() != null ? 1L + a.getPwdChangedCnt() : 1L);
			a.setLastPwdChangedDate(new Date());
			a.setChangePassw(p.getNewPassword());
			return appUserRepository.save(a);
		}
		return null;
	}

	public String generateRandomHash(int len) {
		String chars = "0123456789ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz!@#$%&";
		Random rnd = new Random();
		StringBuilder sb = new StringBuilder(len);
		for (int i = 0; i < len; i++)
			sb.append(chars.charAt(rnd.nextInt(chars.length())));
		return sb.toString();
	}

	public String getStatus(String tableName, String code) {
		String s = appUserRepository.getStatus(tableName, code);
		return StringUtils.hasText(s) ? s : null;
	}

	public void createPasswordResetTokenForUser(AppUser user, String token) {
		AppUser u = appUserRepository.findByEmail(user.getEmail());
		PasswordResetToken myToken = new PasswordResetToken(token);
		myToken.setUser(u);
		passwordTokenRepository.save(myToken);
	}

	public void adduserbyemail(AppUser user, String token, String email) {
		user.setRandom_no(token);
		user.setUsername(email);
		user.setEmail(email);
		if (user.getCreatedate() == null)
			user.setCreatedate(java.time.LocalDateTime.now());
		if (user.getUpdatedate() == null)
			user.setUpdatedate(new Date());
		appUserRepository.save(user);
	}

	public void resendotp(int otp, String email) {
		AppUser u = findUserByEmail(email);
		u.setRandom_no(String.valueOf(otp));
		appUserRepository.save(u);
	}

	public void adduserviaadmin(AppUser user, String token, String email, Long account_id) {
		Sys_Accounts acc = sysAccountRepo.findById(account_id)
				.orElseThrow(() -> new RuntimeException("Account not found"));
		user.setRandom_no(token);
		user.setUsername(email);
		user.setEmail(email);
		user.setAccount(acc);
		if (user.getCreatedate() == null)
			user.setCreatedate(java.time.LocalDateTime.now());
		if (user.getUpdatedate() == null)
			user.setUpdatedate(new Date());
		appUserRepository.save(user);
	}

	public void addguestviaadmin(AppUser user, String token, String email, Long account_id) {
		adduserviaadmin(user, token, email, account_id);
	}

	public String validatePasswordResetToken(String token) {
		final PasswordResetToken t = passwordTokenRepository.findByToken(token);
		if (t == null)
			return "invalidToken";
		final Calendar cal = Calendar.getInstance();
		return t.getExpiryDate().before(cal.getTime()) ? "expired" : null;
	}

	public void changeUserPassword(AppUser user, String newPassword) {
		user.setUserPassw(bcryptEncoder.encode(newPassword));
		appUserRepository.save(user);
	}

	public AppUser getUserByPasswordResetToken(String token) {
		return appUserRepository.findByToken(token);
	}
}