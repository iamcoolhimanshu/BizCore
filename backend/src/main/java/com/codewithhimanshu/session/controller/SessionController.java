package com.codewithhimanshu.session.controller;

import java.net.InetAddress;
import java.net.NetworkInterface;
import java.net.UnknownHostException;
import java.util.ArrayList;
import java.util.Date;
import java.util.List;
import java.util.Random;
import java.util.Set;

import javax.servlet.http.HttpServletRequest;
import javax.servlet.http.HttpSession;

import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.slf4j.MDC;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.HttpStatus;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.mail.javamail.JavaMailSender;
import org.springframework.security.authentication.AuthenticationManager;
import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.security.core.Authentication;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.security.crypto.bcrypt.BCryptPasswordEncoder;
import org.springframework.util.StringUtils;
import org.springframework.web.bind.annotation.CrossOrigin;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestMethod;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.ResponseBody;
import org.springframework.web.bind.annotation.RestController;
import org.springframework.web.context.request.RequestContextHolder;

import com.codewithhimanshu.config.EmailService;
import com.codewithhimanshu.config.TokenProvider;
import com.codewithhimanshu.fnd.response.EntityResponse;
import com.codewithhimanshu.fnd.response.OperationResponse.ResponseStatusEnum;
import com.codewithhimanshu.logging1.entity.AppUserLog;
import com.codewithhimanshu.logging1.service.LoggingService;
import com.codewithhimanshu.session.entity.AboutWork;
import com.codewithhimanshu.session.entity.SessionItem;
import com.codewithhimanshu.session.response.SessionResponse;
import com.codewithhimanshu.users.entity.LoginUser;
import com.codewithhimanshu.users.entity.Role;
import com.codewithhimanshu.users.entity.Sys_Accounts;
import com.codewithhimanshu.users.entity1.AppUser;
import com.codewithhimanshu.users.entity1.AppUserSessions;
import com.codewithhimanshu.users.entity1.Registration;
import com.codewithhimanshu.users.entity1.UserLoginEvent;
import com.codewithhimanshu.users.repository.CompanyRepo;
import com.codewithhimanshu.users.repository1.AppUserRepository;
import com.codewithhimanshu.users.repository1.AppUserSessionsRepository;
import com.codewithhimanshu.users.repository1.UserLoginEventRepository;
import com.codewithhimanshu.users.response.MessageResponse;
import com.codewithhimanshu.users.service.AboutWorkService;
import com.codewithhimanshu.users.repository.SysAccountRepo;
import com.codewithhimanshu.users.entity.Sys_Accounts;
import com.codewithhimanshu.users.service1.AppUserServiceImpl;
import com.codewithhimanshu.users.service1.AppUserSessionsServiceImpl;
import com.codewithhimanshu.users.service1.EnterpriseAuditService;
import com.codewithhimanshu.users.service1.UserAgentParser;

import io.swagger.annotations.Api;
import io.swagger.annotations.ApiOperation;
import io.swagger.annotations.ApiResponse;
import io.swagger.annotations.ApiResponses;

@Api(tags = { "Authentication" })
@CrossOrigin(origins = "*", maxAge = 3600)
@RestController
@RequestMapping(value = "/token", produces = MediaType.APPLICATION_JSON_VALUE)
public class SessionController {

	private final Logger LOGGER = LoggerFactory.getLogger(getClass());

	@Autowired
	private AuthenticationManager authenticationManager;
	@Autowired
	private LoggingService loggingService;
	@Autowired
	private TokenProvider jwtTokenUtil;
	@Autowired
	private AppUserRepository appUserRepository;
	@Autowired
	private AppUserServiceImpl appUserServiceImpl;
	@Autowired
	private AppUserSessionsRepository appUserSessionsRepository;
	@Autowired
	private AppUserServiceImpl userService;
	@Autowired
	private EmailService emailService;
	@Autowired
	private JavaMailSender mailSender;
	@Autowired
	private AboutWorkService aboutworkservice;
	@Autowired
	private CompanyRepo sysrepo;
	@Autowired
	private BCryptPasswordEncoder bcryptEncoder;
	@Autowired
	private AppUserSessionsServiceImpl appUserSessionsServiceImpl;
	@Autowired
	private UserLoginEventRepository userLoginEventRepository;
	@Autowired
	private EnterpriseAuditService enterpriseAuditService;

	// =========================================================================
	// LOGIN — builds correct session response
	// =========================================================================
	@ApiResponses(value = {
			@ApiResponse(code = 200, message = "Returns security token", response = SessionResponse.class) })
	@RequestMapping(value = "/session", method = RequestMethod.POST, consumes = MediaType.APPLICATION_JSON_VALUE)
	@ResponseBody
	public SessionResponse newSession(@RequestBody LoginUser loginRequest, HttpServletRequest request,
			HttpSession session1) {
		try {
			final Authentication authentication = authenticationManager.authenticate(
					new UsernamePasswordAuthenticationToken(loginRequest.getEmail(), loginRequest.getPassword()));
			SecurityContextHolder.getContext().setAuthentication(authentication);
			final String token = jwtTokenUtil.generateToken(authentication);

			AppUser u = userService.getLoggedInUser();
			MDC.put("USER", u.getUsername());

			SessionItem item = new SessionItem();
			item.setToken(token);
			item.setUserId(u.getUserId());
			item.setFullname(u.getFullName());
			item.setFirstName(u.getFullName());
			item.setEmail(u.getEmail());

			// Short name for avatar
			if (u.getFullName() != null && !u.getFullName().isEmpty())
				item.setShortName(String.valueOf(u.getFullName().charAt(0)).toUpperCase());

			// Role name
			String roleName = "USER";
			if (u.getUsrGrp() != null && u.getUsrGrp().getGroupName() != null)
				roleName = u.getUsrGrp().getGroupName();

			String userEmail = u.getEmail() != null ? u.getEmail().trim().toLowerCase() : "";
			boolean isHimanshuAdmin = userEmail.equalsIgnoreCase("himanshu@dekatc.com");
			boolean isDekatcDomain = !isHimanshuAdmin && userEmail.endsWith("@dekatc.com");
			boolean isRisRole = !isHimanshuAdmin && (roleName.equalsIgnoreCase("RIS_USERS") || roleName.equalsIgnoreCase("ROLE_RIS_USERS"));
			boolean isRisUser = isDekatcDomain || isRisRole;

			if (isHimanshuAdmin) {
				roleName = "Admin";
			} else if (isRisUser) {
				roleName = "RIS_USERS";
			}
			item.setRoleName(roleName);

			// Roles list
			Set<Role> roles = u.getRoles();
			List<String> roleList = new ArrayList<>();
			if (roles != null)
				for (Role r : roles)
					roleList.add(r.getDescription() != null ? r.getDescription() : r.getName());
			if (isHimanshuAdmin) {
				if (!roleList.contains("ROLE_ADMIN")) roleList.add("ROLE_ADMIN");
				if (!roleList.contains("ADMIN")) roleList.add("ADMIN");
			} else if (isRisUser) {
				roleList.removeIf(r -> r != null && (r.toUpperCase().contains("ADMIN") || r.toUpperCase().contains("SUPER")));
				if (!roleList.contains("ROLE_RIS_USERS")) {
					roleList.add("ROLE_RIS_USERS");
				}
				if (!roleList.contains("RIS_USERS")) {
					roleList.add("RIS_USERS");
				}
			}
			item.setRoles(roleList);

			// Super Admin detection:
			// 1. account == null (old style — no account row linked)
			// 2. account.account_id <= 0 (account_id=0 row used as SA placeholder)
			boolean isSuperAdmin = !isRisUser && ((u.getAccount() == null)
					|| (u.getAccount().getAccount_id() != null && u.getAccount().getAccount_id() <= 0));

			if (isSuperAdmin) {
				// Super Admin → no accountId scope, sees ALL data
				item.setAccountId(null);
				item.setCompanyName("Super Admin");
				item.setWorkspace("superadmin");
				item.setSuperAdmin(true);
				item.setOrgType("B2B"); // Super Admin sees everything
			} else {
				// Has account → Admin or regular user
				item.setAccountId(u.getAccount() != null ? u.getAccount().getAccount_id() : 1L);
				item.setCompanyName(u.getAccount() != null ? u.getAccount().getCompanyName() : "Real IT Solutions");
				item.setWorkspace(u.getAccount() != null ? u.getAccount().getWorkspace() : "workspace");
				item.setSuperAdmin(false);
				if (isRisUser) {
					item.setOrgType("HRMS");
				} else {
					String orgType = u.getAccount() != null ? u.getAccount().getOrg_type() : "B2B";
					item.setOrgType((orgType != null && !orgType.trim().isEmpty()) ? orgType : "B2B");
				}
			}
			boolean isSupp = (u.getIsSupplier() != null && u.getIsSupplier()) || u.getSupplierId() != null;
			item.setIsSupplier(isSupp);
			item.setSupplierId(u.getSupplierId());

			boolean isDeall = (u.getIsDealer() != null && u.getIsDealer()) || u.getDealerId() != null;
			item.setIsDealer(isDeall);
			item.setDealerId(u.getDealerId());

			boolean isDeliv = (u.getIsDeliveryBoy() != null && u.getIsDeliveryBoy()) || u.getDeliveryBoyId() != null;
			item.setIsDeliveryBoy(isDeliv);
			item.setDeliveryBoyId(u.getDeliveryBoyId());

			SessionResponse resp = new SessionResponse();
			resp.setOperationStatus(ResponseStatusEnum.SUCCESS);
			resp.setOperationMessage("Login Success");
			resp.setItem(item);

			// Log session
			StringBuilder mac = new StringBuilder();
			try {
				InetAddress ip = InetAddress.getLocalHost();
				NetworkInterface ni = NetworkInterface.getByInetAddress(ip);
				if (ni != null && ni.getHardwareAddress() != null) {
					byte[] m = ni.getHardwareAddress();
					for (int i = 0; i < m.length; i++)
						mac.append(String.format("%02X%s", m[i], i < m.length - 1 ? ":" : ""));
				}
			} catch (Exception ignored) {
			}

			String clientIp = UserAgentParser.extractClientIp(request);
			String ua = UserAgentParser.extractUserAgent(request);
			String deviceType = UserAgentParser.parseDeviceType(ua);
			String osName = UserAgentParser.parseOs(ua);
			String browserName = UserAgentParser.parseBrowser(ua);
			Date now = new Date();

			// Update user login security metadata
			u.setFailedLoginAttempts(0);
			u.setLastLoginAt(now);
			u.setLastLoginIp(clientIp);
			appUserRepository.save(u);

			AppUserSessions sess = new AppUserSessions();
			sess.setUserId(u);
			sess.setLastAccessDate(now);
			sess.setLogintime(now);
			sess.setSessionId(RequestContextHolder.currentRequestAttributes().getSessionId());
			sess.setClientIp(clientIp != null ? clientIp : request.getRemoteAddr());
			sess.setMacid(mac.toString());
			sess.setUserAgent(ua);
			sess.setDeviceType(deviceType);
			sess.setOsName(osName);
			sess.setBrowserName(browserName);
			sess.setAuthMethod(Boolean.TRUE.equals(u.getTwoFactorEnabled()) ? "JWT + 2FA" : "JWT (Password)");
			sess.setActive(true);
			sess.setExpiresAt(new Date(now.getTime() + 10L * 60L * 60L * 1000L));
			appUserSessionsServiceImpl.add(sess);

			// Record login event
			UserLoginEvent loginEvent = new UserLoginEvent();
			loginEvent.setUserId(u.getUserId());
			loginEvent.setAccountId(u.getAccount() != null ? u.getAccount().getAccount_id() : null);
			loginEvent.setUserName(u.getFullName());
			loginEvent.setEmail(u.getEmail());
			loginEvent.setIpAddress(clientIp);
			loginEvent.setDeviceType(deviceType);
			loginEvent.setOsName(osName);
			loginEvent.setBrowserName(browserName);
			loginEvent.setUserAgent(ua);
			loginEvent.setAuthMethod(sess.getAuthMethod());
			loginEvent.setStatus("SUCCESS");
			loginEvent.setLoginTimestamp(now);
			userLoginEventRepository.save(loginEvent);

			enterpriseAuditService.recordForUser(
				u, u, "LOGIN", "AUTH", "User Session",
				String.valueOf(u.getUserId()), null,
				"IP: " + clientIp + " | " + deviceType + " (" + osName + ", " + browserName + ")",
				"SUCCESS", null
			);

			AppUserLog s = loggingService.generate(u);
			if (s != null) {
				session1.setAttribute("LogginLevel", s.getLogLevel());
				session1.setAttribute("generate_log", s.getGenerateLog());
				session1.setAttribute("LogFileName", s.getLogFileName());
			} else {
				session1.setAttribute("generate_log", "N");
			}

			return resp;

		} catch (Exception e) {
			LOGGER.error("Login Failed: " + e.getMessage());
			try {
				String identifier = loginRequest != null ? loginRequest.getEmail() : null;
				String clientIp = UserAgentParser.extractClientIp(request);
				String ua = UserAgentParser.extractUserAgent(request);
				String deviceType = UserAgentParser.parseDeviceType(ua);
				String osName = UserAgentParser.parseOs(ua);
				String browserName = UserAgentParser.parseBrowser(ua);
				AppUser target = null;
				if (identifier != null && !identifier.isBlank()) {
					target = appUserRepository.findByEmail(identifier);
					if (target == null) target = appUserRepository.findByUserName(identifier);
				}
				Date now = new Date();
				UserLoginEvent failEvt = new UserLoginEvent();
				failEvt.setIpAddress(clientIp);
				failEvt.setDeviceType(deviceType);
				failEvt.setOsName(osName);
				failEvt.setBrowserName(browserName);
				failEvt.setUserAgent(ua);
				failEvt.setAuthMethod("JWT (Password)");
				failEvt.setStatus("FAILED");
				failEvt.setFailureReason(e.getMessage() != null ? e.getMessage() : "Invalid credentials");
				failEvt.setLoginTimestamp(now);
				failEvt.setEmail(identifier);
				if (target != null) {
					failEvt.setUserId(target.getUserId());
					failEvt.setAccountId(target.getAccount() != null ? target.getAccount().getAccount_id() : null);
					failEvt.setUserName(target.getFullName());
					int fails = (target.getFailedLoginAttempts() != null ? target.getFailedLoginAttempts() : 0) + 1;
					target.setFailedLoginAttempts(fails);
					if (fails >= 5 && !target.isBlocked()) {
						target.setBlocked(true);
						target.setLockedAt(now);
						target.setLockReason("Auto-locked after 5 consecutive failed login attempts");
					}
					appUserRepository.save(target);
					enterpriseAuditService.recordForUser(
						target, target, "FAILED_LOGIN", "AUTH", "User Session",
						String.valueOf(target.getUserId()), null,
						"IP: " + clientIp + " | Attempts: " + fails,
						"FAILED", failEvt.getFailureReason()
					);
				}
				userLoginEventRepository.save(failEvt);
			} catch (Exception ignored) {}

			SessionResponse resp = new SessionResponse();
			resp.setOperationStatus(ResponseStatusEnum.ERROR);
			resp.setOperationMessage("Login Failed");
			return resp;
		}
	}

	@GetMapping("/logout")
	public ResponseEntity<?> logoutUser(HttpSession session2) {
		return new ResponseEntity<>("Logged out successfully", HttpStatus.OK);
	}

	@PostMapping("/addOneAppUser")
	public ResponseEntity<?> addOneUser(@RequestBody Registration reg) {
		AppUser a = appUserServiceImpl.addOneUser(reg);
		return new ResponseEntity<>(a, HttpStatus.OK);
	}

	@ApiOperation(value = "Send OTP for email verification")
	@PostMapping("/user/send_email")
	public ResponseEntity<?> sendEmailOtp(HttpServletRequest request, @RequestBody Registration reg) {
		String email = reg.getEmail();
		AppUser user = userService.findUserByEmail(email);
		if (user != null)
			return ResponseEntity.badRequest().body(new MessageResponse(email + " already exist"));
		Random random = new Random();
		int otp = 100000 + random.nextInt(900000);
		AppUser appUser = new AppUser();
		userService.adduserbyemail(appUser, String.valueOf(otp), email);
		emailService.adduserviaadmin(email, "Email Verification", String.valueOf(otp));
		return new ResponseEntity<>(new EntityResponse("Otp send successfully"), HttpStatus.OK);
	}

	@PostMapping("/user/resend_otp")
	public ResponseEntity<?> resendotp(@RequestParam String email) {
		AppUser user = userService.findUserByEmail(email);
		if (user == null)
			return ResponseEntity.badRequest().body(new MessageResponse(email + " not exist"));
		Random random = new Random();
		int otp = 100000 + random.nextInt(900000);
		userService.resendotp(otp, email);
		emailService.adduserviaadmin(email, "Email Verification", String.valueOf(otp));
		return new ResponseEntity<>(new EntityResponse("Resend OTP sent successfully"), HttpStatus.OK);
	}

	@PostMapping("/user/otp_verification")
	public ResponseEntity<?> otpVerification(@RequestParam String email, @RequestParam String otp) {
		AppUser user = userService.findUserByEmail(email);
		if (user == null)
			return ResponseEntity.badRequest().body(new MessageResponse("User not found"));
		if (user.getRandom_no() != null && user.getRandom_no().equalsIgnoreCase(otp))
			return new ResponseEntity<>(new EntityResponse("OTP Verified"), HttpStatus.OK);
		return new ResponseEntity<>(new EntityResponse("Wrong OTP"), HttpStatus.BAD_REQUEST);
	}

	@PostMapping("/aboutwork")
	public AppUser addNewCustomer(@RequestBody AboutWork aboutWork) {
		AboutWork about = aboutworkservice.adddata(aboutWork);
		Sys_Accounts sys = new Sys_Accounts();
		sys.setAccount_id(about.getId());
		sysrepo.save(sys);
		AppUser user = new AppUser();
		user.setChangePassw(aboutWork.getPassword());
		user.setEmail(aboutWork.getEmail());
		user.setMob_no(aboutWork.getMobile());
		return userService.userResister(user, about.getId());
	}

	// =========================================================================
	// SWITCH ORG — updates current user's account in DB, returns fresh session
	// Called by frontend when admin switches organisation context
	// POST /token/switch-org body: { "targetAccountId": 33 }
	// =========================================================================
	@Autowired
	private SysAccountRepo sysAccountRepo;

	@PostMapping("/switch-org")
	public ResponseEntity<?> switchOrg(@RequestBody java.util.Map<String, Long> body) {
		try {
			Long targetAccountId = body.get("targetAccountId");
			if (targetAccountId == null) {
				return ResponseEntity.badRequest().body(new MessageResponse("targetAccountId is required"));
			}

			AppUser u = userService.getLoggedInUser();
			if (u == null) {
				return ResponseEntity.status(HttpStatus.UNAUTHORIZED).body(new MessageResponse("Not authenticated"));
			}

			// Fetch the target org
			Sys_Accounts targetAccount = sysAccountRepo.findById(targetAccountId).orElse(null);
			if (targetAccount == null) {
				return ResponseEntity.badRequest()
						.body(new MessageResponse("Organisation not found: " + targetAccountId));
			}

			// DO NOT update the user's account in DB — that corrupts admin identity.
			// The frontend sends X-Account-Id header on every request to scope data.
			// No DB save needed.

			// Build and return a fresh SessionItem (same JWT token is fine — backend reads
			// DB)
			SessionItem item = new SessionItem();
			// Re-use the current token (no need to reissue — account_id comes from DB not
			// token)
			String existingToken = null;
			org.springframework.security.core.Authentication auth = SecurityContextHolder.getContext()
					.getAuthentication();
			if (auth != null && auth.getCredentials() != null) {
				existingToken = auth.getCredentials().toString();
			}
			item.setToken(existingToken);
			item.setUserId(u.getUserId());
			item.setFullname(u.getFullName());
			item.setEmail(u.getEmail());
			if (u.getFullName() != null && !u.getFullName().isEmpty())
				item.setShortName(String.valueOf(u.getFullName().charAt(0)).toUpperCase());
			String roleName = "USER";
			if (u.getUsrGrp() != null && u.getUsrGrp().getGroupName() != null)
				roleName = u.getUsrGrp().getGroupName();
			item.setRoleName(roleName);
			item.setAccountId(targetAccountId);
			item.setCompanyName(targetAccount.getCompanyName());
			item.setWorkspace(targetAccount.getWorkspace());
			item.setSuperAdmin(false);
			String switchOrgType = targetAccount.getOrg_type();
			item.setOrgType((switchOrgType != null && !switchOrgType.trim().isEmpty()) ? switchOrgType : "B2B");

			SessionResponse resp = new SessionResponse();
			resp.setOperationStatus(com.codewithhimanshu.fnd.response.OperationResponse.ResponseStatusEnum.SUCCESS);
			resp.setOperationMessage("Org switched to: " + targetAccount.getCompanyName());
			resp.setItem(item);

			return new ResponseEntity<>(resp, HttpStatus.OK);
		} catch (Exception e) {
			LOGGER.error("Switch org failed: " + e.getMessage());
			return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR)
					.body(new MessageResponse("Switch org failed: " + e.getMessage()));
		}
	}

	public String getClientIp(HttpServletRequest request) {
		String ip = request.getHeader("X-Forwarded-For");
		if (StringUtils.isEmpty(ip) || "unknown".equalsIgnoreCase(ip))
			ip = request.getHeader("Proxy-Client-IP");
		if (StringUtils.isEmpty(ip) || "unknown".equalsIgnoreCase(ip))
			ip = request.getRemoteAddr();
		if (!StringUtils.isEmpty(ip) && ip.length() > 15 && ip.indexOf(",") > 0)
			ip = ip.substring(0, ip.indexOf(","));
		return ip;
	}
}