package com.codewithhimanshu.users.controller1;

import java.util.Date;
import java.util.HashSet;
import java.util.List;
import java.util.Optional;
import java.util.Set;
import java.util.UUID;

import javax.servlet.http.HttpServletRequest;
import javax.validation.Valid;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Pageable;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.crypto.bcrypt.BCryptPasswordEncoder;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

import com.codewithhimanshu.config.EmailService;
import com.codewithhimanshu.userDTO.User;
import com.codewithhimanshu.users.entity.PasswordResetRequest;
import com.codewithhimanshu.users.entity.Role;
import com.codewithhimanshu.users.entity1.AppUser;
import com.codewithhimanshu.users.entity1.AppUserDto;
import com.codewithhimanshu.users.entity1.AppUserRole;
import com.codewithhimanshu.users.entity1.Registration;
import com.codewithhimanshu.users.entity1.SignUp;
import com.codewithhimanshu.users.repository.RoleRepo;
import com.codewithhimanshu.users.repository1.AppUserRepository;
import com.codewithhimanshu.users.repository1.AppUserRoleRepository;
import com.codewithhimanshu.users.response.MessageResponse;
import com.codewithhimanshu.users.service1.AppUserServiceImpl;
import com.codewithhimanshu.utils.Port_Constant;

import io.swagger.annotations.ApiOperation;

@RestController
@RequestMapping(value = "/api")
public class AppUserController {

	@Autowired
	private AppUserServiceImpl userService;
	@Autowired
	private BCryptPasswordEncoder bcryptEncoder;
	@Autowired
	private AppUserRepository appUserRepository;
	@Autowired
	private RoleRepo roleRepo;
	@Autowired
	private AppUserRoleRepository appUserRoleRepository;

	private AppUserServiceImpl appUserServiceImpl;
	private EmailService emailService;

	@Autowired
	public AppUserController(AppUserServiceImpl appUserServiceImpl, EmailService emailService) {
		super();
		this.appUserServiceImpl = appUserServiceImpl;
		this.emailService = emailService;
	}

	@GetMapping("/getAllAppUser")
	public ResponseEntity<?> getAllUsers(
			@RequestParam(value = "page", defaultValue = "0", required = false) Integer page,
			@RequestParam(value = "size", defaultValue = "1000", required = false) Integer size) {
		Pageable p = PageRequest.of(page, size);
		List<AppUser> users = appUserServiceImpl.getAllAppUsers(p);
		return new ResponseEntity<>(users, HttpStatus.OK);
	}

	@GetMapping("/getOneAppUser/{id}")
	public ResponseEntity<?> getOneAppUser(@PathVariable("id") Long id) {
		Optional<AppUser> a = appUserServiceImpl.getOneUser(id);
		return a.map(appUser -> new ResponseEntity<Object>(appUser, HttpStatus.OK))
				.orElseGet(() -> new ResponseEntity<>("User not found", HttpStatus.NOT_FOUND));
	}

	@PostMapping("/addOneAppUser")
	public ResponseEntity<?> addOneUser(@RequestBody Registration reg) {

		AppUser loggedIn = userService.getLoggedInUser();
		if (loggedIn == null) {
			return ResponseEntity.status(HttpStatus.UNAUTHORIZED)
					.body(new MessageResponse("You are not authorized to perform this action"));
		}

		boolean isAdmin = loggedIn.getRoles() != null && loggedIn.getRoles().stream()
				.anyMatch(r -> r.getName() != null && r.getName().toUpperCase().contains("ADMIN"));
		if (!isAdmin) {
			return ResponseEntity.status(HttpStatus.FORBIDDEN).body(new MessageResponse(
					"You are not authorized to create new users. Only administrators can add users."));
		}

		if (appUserRepository.findByEmail(reg.getEmail()) != null) {
			return ResponseEntity.badRequest().body(new MessageResponse("Email already exists"));
		}

		if (reg.getNew_password() == null || reg.getNew_password().trim().isEmpty()) {
			return ResponseEntity.badRequest().body(new MessageResponse("Password is required"));
		}
		if (!reg.getNew_password().equals(reg.getConfirm_password())) {
			return ResponseEntity.badRequest().body(new MessageResponse("Password and confirm password do not match"));
		}

		Long targetAccountId = null;
		if (reg.getAccount_id() != null && reg.getAccount_id() > 0) {
			targetAccountId = reg.getAccount_id();
		} else {
			targetAccountId = userService.getLoggedInUserAccountId();
		}
		if (targetAccountId == null && loggedIn.getAccount() != null) {
			targetAccountId = loggedIn.getAccount().getAccount_id();
		}
		if (targetAccountId != null) {
			reg.setAccount_id(targetAccountId);
		}

		try {
			AppUser saved = appUserServiceImpl.addOneUser(reg);

			return new ResponseEntity<>(toSafeDto(saved), HttpStatus.OK);
		} catch (RuntimeException e) {
			return ResponseEntity.badRequest().body(new MessageResponse(e.getMessage()));
		} catch (Exception e) {
			return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR)
					.body(new MessageResponse("Failed to create user: " + e.getMessage()));
		}
	}

	@PostMapping("/addOneAppUserCustom")
	public ResponseEntity<?> addOneUserCustom(@RequestBody User appUser) {
		try {
			AppUser saved = appUserServiceImpl.addOneUserCustom(appUser);
			return new ResponseEntity<>(toSafeDto(saved), HttpStatus.OK);
		} catch (RuntimeException e) {
			return ResponseEntity.badRequest().body(new MessageResponse(e.getMessage()));
		} catch (Exception e) {
			return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR)
					.body(new MessageResponse("Registration failed: " + e.getMessage()));
		}
	}

	@GetMapping("/test")
	public void test() {
	}

	@PutMapping("/updateAppUser")
	public ResponseEntity<?> updateOneUser(@RequestBody AppUser appUser) {
		AppUser a = appUserServiceImpl.updateOneUser(appUser);
		return new ResponseEntity<>(a, HttpStatus.OK);
	}

	@PutMapping("/updateAppUserDto/{userId}")
	public ResponseEntity<?> updateAppUser(@PathVariable Long userId, @RequestBody AppUserDto appUserDto) {
		AppUser a = appUserServiceImpl.updateAppUserDto(userId, appUserDto);
		if (a != null)
			return new ResponseEntity<>(a, HttpStatus.OK);
		return new ResponseEntity<>("No user found", HttpStatus.BAD_REQUEST);
	}

	@PostMapping("/resetPasswordEmail/{userId}")
	public ResponseEntity<?> sendEmailForResetPassword(@PathVariable("userId") Long userId) {
		AppUser a = appUserServiceImpl.getUserInfoByUserId(userId);
		String hash = appUserServiceImpl.generateRandomHash(8);
		if (a != null) {
			String email = a.getEmail();
			String subject = "Pass reset";
			String link = "http://" + hash + "/" + a.getUserId();
			emailService.sendSimpleMessage(null, email, subject, link);
			return new ResponseEntity<>("Email sent success", HttpStatus.OK);
		}
		return new ResponseEntity<>("User not found", HttpStatus.BAD_REQUEST);
	}

	@PostMapping("/resetPassword/{userId}/{hash}")
	public ResponseEntity<?> resetPassword(@PathVariable("userId") Long userId, @PathVariable("hash") String hash,
			@RequestBody PasswordResetRequest passwordResetRequest) {
		AppUser a = appUserServiceImpl.resetPassword(userId, hash, passwordResetRequest.getNewPassword());
		if (a != null)
			return new ResponseEntity<>("Password Reset Successful", HttpStatus.OK);
		return new ResponseEntity<>("Password Not changed", HttpStatus.BAD_REQUEST);
	}

	@ApiOperation(value = "Add user Via Admin")
	@PostMapping("/userviaadmin")
	public ResponseEntity<?> userviaadmin(HttpServletRequest request, @RequestParam("email") String email) {
		AppUser loggedInUser = userService.getLoggedInUser();
		Long account_id = loggedInUser.getAccount() != null ? loggedInUser.getAccount().getAccount_id() : null;

		if (account_id == null) {
			return ResponseEntity.badRequest()
					.body(new MessageResponse("Super Admin cannot invite users. Login as Admin first."));
		}

		AppUser user = userService.findUserByEmail(email);
		if (user != null) {
			return ResponseEntity.badRequest().body(new MessageResponse(email + " already exist"));
		}

		String token = UUID.randomUUID().toString();
		AppUser appUser = new AppUser();
		userService.adduserviaadmin(appUser, token, email, account_id);

		String url = "http://" + Port_Constant.LOCAL_HOST + ":" + Port_Constant.BACKEND_PORT_9191
				+ "/api/admin/adduser/" + token;
		emailService.adduserviaadmin(email, "add user", url);
		return new ResponseEntity<>("Email sent success", HttpStatus.OK);
	}

	@PostMapping("/admin/adduser/{token}")
	public ResponseEntity<?> saveuser(@PathVariable String token, @Valid @RequestBody SignUp signUp) {
		AppUser a = appUserRepository.findByToken(token);
		if (a == null) {
			return ResponseEntity.ok().body(new MessageResponse("registration already done"));
		}
		if (!signUp.getPassword().equals(signUp.getConfirm_password())) {
			return ResponseEntity.badRequest().body(new MessageResponse("password and confirm password not match"));
		}

		a.setFullName(signUp.getFirst_name() + " " + signUp.getLast_name());
		a.setMob_no(signUp.getMob_no());
		a.setUserPassw(bcryptEncoder.encode(signUp.getPassword()));
		a.setPwdChangedCnt(a.getPwdChangedCnt() != null ? 1L + a.getPwdChangedCnt() : 1L);
		a.setLastPwdChangedDate(new Date());
		a.setChangePassw(signUp.getPassword());
		a.setIsComplete(true);
		a.setActive(true);

		AppUserRole grp = appUserRoleRepository.findById(42L).orElse(null);
		a.setUsrGrp(grp);

		Set<Role> roles = new HashSet<>();
		Role userRole = roleRepo.findByName("ROLE_Developer");
		if (userRole != null)
			roles.add(userRole);
		a.setRoles(roles);
		a.setRandom_no(null);

		AppUser save = appUserRepository.save(a);
		return new ResponseEntity<>(toSafeDto(save), HttpStatus.CREATED);
	}

	@ApiOperation(value = "Add Guest Via Admin")
	@PostMapping("/guest_via_admin")
	public ResponseEntity<?> guestviaadmin(HttpServletRequest request, @RequestParam("email") String email) {
		AppUser loggedInUser = userService.getLoggedInUser();
		Long account_id = loggedInUser.getAccount() != null ? loggedInUser.getAccount().getAccount_id() : null;

		if (account_id == null) {
			return ResponseEntity.badRequest()
					.body(new MessageResponse("Super Admin cannot invite guests. Login as Admin first."));
		}

		AppUser user = userService.findUserByEmail(email);
		if (user != null) {
			return ResponseEntity.badRequest().body(new MessageResponse(email + " already exist"));
		}

		String token = UUID.randomUUID().toString();
		AppUser appUser = new AppUser();
		userService.addguestviaadmin(appUser, token, email, account_id);

		String url = "http://" + Port_Constant.LOCAL_HOST + ":" + Port_Constant.BACKEND_PORT_9191
				+ "/api/admin/addguest/" + token;
		emailService.adduserviaadmin(email, "add guest", url);
		return new ResponseEntity<>("Email sent success", HttpStatus.OK);
	}

	@PostMapping("/admin/addguest/{token}")
	public ResponseEntity<?> saveguest(@PathVariable String token, @Valid @RequestBody SignUp signUp) {
		AppUser a = appUserRepository.findByToken(token);
		if (a == null) {
			return ResponseEntity.ok().body(new MessageResponse("registration already done"));
		}
		if (!signUp.getPassword().equals(signUp.getConfirm_password())) {
			return ResponseEntity.badRequest().body(new MessageResponse("password and confirm password not match"));
		}

		a.setFullName(signUp.getFirst_name() + " " + signUp.getLast_name());
		a.setMob_no(signUp.getMob_no());
		a.setUserPassw(bcryptEncoder.encode(signUp.getPassword()));
		a.setPwdChangedCnt(a.getPwdChangedCnt() != null ? 1L + a.getPwdChangedCnt() : 1L);
		a.setLastPwdChangedDate(new Date());
		a.setChangePassw(signUp.getPassword());
		a.setIsComplete(true);
		a.setActive(true);

		AppUserRole grp = appUserRoleRepository.findById(45L).orElse(null);
		a.setUsrGrp(grp);

		Set<Role> roles = new HashSet<>();
		Role userRole = roleRepo.findByName("ROLE_GUEST");
		if (userRole != null)
			roles.add(userRole);
		a.setRoles(roles);
		a.setRandom_no(null);

		AppUser save = appUserRepository.save(a);
		return new ResponseEntity<>(toSafeDto(save), HttpStatus.CREATED);
	}

	@GetMapping("/token/getalluser_chat")
	public ResponseEntity<?> getAllUsersForChat() {
		List<AppUser> u = appUserRepository.findAll();
		return new ResponseEntity<>(u, HttpStatus.OK);
	}

	@GetMapping("/token/getuser_chat/{userName}")
	public ResponseEntity<?> getUserForChat(@PathVariable String userName) {
		AppUser u = appUserRepository.findByUserName(userName);
		return new ResponseEntity<>(u, HttpStatus.OK);
	}

	@GetMapping("/token/getchatuser_byid/{id}")
	public ResponseEntity<?> getChatUserById(@PathVariable Long id) {
		AppUser u = appUserRepository.findByUserId(id);
		return new ResponseEntity<>(u, HttpStatus.OK);
	}

	@DeleteMapping("/delete_usr/{user_id}")
	public ResponseEntity<?> deleteusr(@PathVariable Long user_id) {
		Optional<AppUser> r = appUserRepository.findById(user_id);
		if (r.isEmpty())
			return new ResponseEntity<>("User not found", HttpStatus.NOT_FOUND);
		r.get().setActive(false);
		r.get().setStatus("DELETED");
		AppUser save = appUserRepository.save(r.get());
		return new ResponseEntity<>(toSafeDto(save), HttpStatus.OK);
	}

	private java.util.Map<String, Object> toSafeDto(AppUser u) {
		java.util.Map<String, Object> map = new java.util.LinkedHashMap<>();
		map.put("userId", u.getUserId());
		map.put("username", u.getUsername());
		map.put("fullName", u.getFullName());
		map.put("email", u.getEmail());
		map.put("mob_no", u.getMob_no());
		map.put("active", u.isActive());
		map.put("report_to", u.getReportTo());
		map.put("reportTo", u.getReportTo());
		map.put("isSupplier", u.getIsSupplier());
		map.put("isDealer", u.getIsDealer());
		map.put("serviceEngineer", u.getServiceEngineer());
		map.put("dealerEntityName", u.getDealerEntityName());
		map.put("dealerGstNo", u.getDealerGstNo());
		map.put("dealerPrincipalCompanyId", u.getDealerPrincipalCompanyId());
		map.put("dealerPrincipalCompanyName", u.getDealerPrincipalCompanyName());
		map.put("serviceSupervisorId", u.getServiceSupervisorId());
		map.put("serviceSupervisorName", u.getServiceSupervisorName());
		map.put("serviceFranchiseeId", u.getServiceFranchiseeId());
		map.put("serviceFranchiseeName", u.getServiceFranchiseeName());
		map.put("serviceBaseLocation", u.getServiceBaseLocation());
		map.put("isDeliveryBoy", u.getIsDeliveryBoy() != null ? u.getIsDeliveryBoy() : false);
		map.put("deliveryBoyId", u.getDeliveryBoyId());
		map.put("roles",
				u.getRoles() != null
						? u.getRoles().stream().map(Role::getName).collect(java.util.stream.Collectors.toList())
						: java.util.Collections.emptyList());
		return map;
	}
}