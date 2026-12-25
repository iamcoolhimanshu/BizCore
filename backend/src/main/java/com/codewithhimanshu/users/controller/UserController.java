package com.codewithhimanshu.users.controller;

import java.io.File;
import java.io.FileInputStream;
import java.io.IOException;
import java.util.Base64;
import java.util.Date;
import java.util.HashMap;
import java.util.List;
import java.util.Map;
import java.util.UUID;

import javax.servlet.http.HttpServletRequest;
import javax.validation.Valid;

import org.apache.commons.io.FilenameUtils;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.crypto.bcrypt.BCryptPasswordEncoder;
import org.springframework.web.bind.annotation.CrossOrigin;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;
import org.springframework.web.multipart.MultipartFile;

import com.codewithhimanshu.config.EmailService;
import com.codewithhimanshu.config.FileUploadProperties;
import com.codewithhimanshu.fnd.service.FileStorageService;
import com.codewithhimanshu.users.entity.PasswordResetRequest;
import com.codewithhimanshu.users.entity.PasswordResetToken;
import com.codewithhimanshu.users.entity.Sys_Accounts;
import com.codewithhimanshu.users.entity1.AppUser;
import com.codewithhimanshu.users.repository.SysAccountRepo;
import com.codewithhimanshu.users.repository.UserOrgAssignmentRepository;
import java.util.ArrayList;
import java.util.HashSet;
import java.util.Set;
import com.codewithhimanshu.users.repository1.AppUserRepository;
import com.codewithhimanshu.users.repository1.passwordTokenRepository;
import com.codewithhimanshu.users.response.MessageResponse;
import com.codewithhimanshu.users.service1.AppUserServiceImpl;
import com.codewithhimanshu.utils.Port_Constant;
import com.codewithhimanshu.groqAIAssistant.service.GroqProxyService;

import io.swagger.annotations.Api;
import io.swagger.annotations.ApiOperation;
import lombok.extern.slf4j.Slf4j;

@Slf4j
@RestController
@RequestMapping(value = "/api")
@Api(tags = { "User Mnagement" })
public class UserController {

	@Autowired
	private AppUserServiceImpl userService;
	@Autowired
	private AppUserRepository appUserRepository;

	@Autowired
	private SysAccountRepo sysAccountRepo;

	@Autowired
	private UserOrgAssignmentRepository userOrgAssignmentRepository;

	@Autowired
	private BCryptPasswordEncoder bcryptEncoder;

	@Autowired
	private passwordTokenRepository passwordTokenRepository;

	@Autowired
	private FileStorageService fileStorageService;

	@Autowired
	private FileUploadProperties fileUploadProperties;

	private AppUserServiceImpl appUserServiceImpl;
	private EmailService emailService;

	@Autowired
	public UserController(AppUserServiceImpl appUserServiceImpl, EmailService emailService) {
		super();
		this.appUserServiceImpl = appUserServiceImpl;
		this.emailService = emailService;
	}

	@ApiOperation(value = "Gets current user information", response = AppUser.class)
	@GetMapping("/user-profile")
	public ResponseEntity<?> getUserProfile() {
		AppUser user = userService.getLoggedInUser();
		return ResponseEntity.ok().body(user);
	}

	@ApiOperation(value = "Get user AI config (Google/Gemini/OpenAI keys)")
	@GetMapping("/user-ai-config")
	public ResponseEntity<?> getUserAiConfig() {
		AppUser user = userService.getLoggedInUser();
		Map<String, Object> config = new HashMap<>();
		config.put("aiGoogleApiKey", user.getAiGoogleApiKey() != null && !user.getAiGoogleApiKey().isEmpty());
		config.put("aiGeminiModel", user.getAiGeminiModel());
		config.put("aiOpenaiKey", user.getAiOpenaiKey() != null && !user.getAiOpenaiKey().isEmpty());
		config.put("aiOpenaiModel", user.getAiOpenaiModel() != null ? user.getAiOpenaiModel() : "gpt-4o-mini");
		config.put("aiGroqKey", user.getAiGroqKey() != null && !user.getAiGroqKey().isEmpty());
		String userGroqModel = user.getAiGroqModel();
		if (GroqProxyService.isInvalidGroqChatModel(userGroqModel)) {
			userGroqModel = "qwen/qwen3.8-27b";
		}
		config.put("aiGroqModel", userGroqModel);
		config.put("aiPreferredProvider", user.getAiPreferredProvider() != null ? user.getAiPreferredProvider() : "AUTO");

		config.put("aiGoogleApiKeyMasked", maskKey(user.getAiGoogleApiKey()));
		config.put("aiOpenaiKeyMasked", maskKey(user.getAiOpenaiKey()));
		config.put("aiGroqKeyMasked", maskKey(user.getAiGroqKey()));
		return ResponseEntity.ok().body(config);
	}

	@ApiOperation(value = "Save user AI config (Google/Gemini/OpenAI keys)")
	@PutMapping("/user-ai-config")
	public ResponseEntity<?> saveUserAiConfig(@RequestBody Map<String, String> body) {
		AppUser user = userService.getLoggedInUser();
		if (body.containsKey("aiGoogleApiKey")) {
			String key = body.get("aiGoogleApiKey");
			if (key == null || key.trim().isEmpty()) {
				user.setAiGoogleApiKey(null);
			} else if (!isMaskedKey(key)) {
				user.setAiGoogleApiKey(key.trim());
			}
		}
		if (body.containsKey("aiGeminiModel")) {
			String model = body.get("aiGeminiModel");
			user.setAiGeminiModel(model != null && !model.isBlank() ? model.trim() : "gemini-1.5-flash");
		}
		if (body.containsKey("aiOpenaiKey")) {
			String key = body.get("aiOpenaiKey");
			if (key == null || key.trim().isEmpty()) {
				user.setAiOpenaiKey(null);
			} else if (!isMaskedKey(key)) {
				user.setAiOpenaiKey(key.trim());
			}
		}
		if (body.containsKey("aiOpenaiModel")) {
			String model = body.get("aiOpenaiModel");
			user.setAiOpenaiModel(model != null && !model.isBlank() ? model.trim() : "gpt-4o-mini");
		}
		if (body.containsKey("aiPreferredProvider")) {
			String prov = body.get("aiPreferredProvider");
			user.setAiPreferredProvider(prov != null && !prov.isBlank() ? prov.trim().toUpperCase() : "AUTO");
		}
		if (body.containsKey("aiGroqKey")) {
			String key = body.get("aiGroqKey");
			if (key == null || key.trim().isEmpty()) {
				user.setAiGroqKey(null);
			} else if (!isMaskedKey(key)) {
				user.setAiGroqKey(key.trim());
			}
		}
		if (body.containsKey("aiGroqModel")) {
			String model = body.get("aiGroqModel");
			if (GroqProxyService.isInvalidGroqChatModel(model)) {
				user.setAiGroqModel("qwen/qwen3.8-27b");
			} else {
				user.setAiGroqModel(model.trim());
			}
		}
		userService.insertOrSaveUser(user);
		Map<String, Object> res = new HashMap<>();
		res.put("success", true);
		res.put("message", "AI configuration saved successfully");
		res.put("aiPreferredProvider", user.getAiPreferredProvider() != null ? user.getAiPreferredProvider() : "AUTO");
		res.put("aiOpenaiModel", user.getAiOpenaiModel() != null ? user.getAiOpenaiModel() : "gpt-4o-mini");
		res.put("aiGoogleApiKeyMasked", maskKey(user.getAiGoogleApiKey()));
		res.put("aiOpenaiKeyMasked", maskKey(user.getAiOpenaiKey()));
		res.put("aiGroqKeyMasked", maskKey(user.getAiGroqKey()));
		return ResponseEntity.ok().body(res);
	}

	@ApiOperation(value = "Get user Integration keys (Captcha/Apollo/OCR/Google Places/LinkedIn)")
	@GetMapping("/user-integration-config")
	public ResponseEntity<?> getUserIntegrationConfig() {
		AppUser user = userService.getLoggedInUser();
		Map<String, Object> config = new HashMap<>();

		config.put("captchaRecaptchaSecret",
				user.getCaptchaRecaptchaSecret() != null && !user.getCaptchaRecaptchaSecret().isEmpty());
		config.put("captchaTurnstileSecret",
				user.getCaptchaTurnstileSecret() != null && !user.getCaptchaTurnstileSecret().isEmpty());
		config.put("apolloApiKey", user.getApolloApiKey() != null && !user.getApolloApiKey().isEmpty());
		config.put("ocrSpaceApiKey", user.getOcrSpaceApiKey() != null && !user.getOcrSpaceApiKey().isEmpty());
		config.put("googlePlacesApiKey",
				user.getGooglePlacesApiKey() != null && !user.getGooglePlacesApiKey().isEmpty());
		config.put("linkedinConnectorApiUrl", user.getLinkedinConnectorApiUrl());
		config.put("linkedinConnectorApiKey",
				user.getLinkedinConnectorApiKey() != null && !user.getLinkedinConnectorApiKey().isEmpty());
		config.put("linkedinConnectorWebhookSecret", user.getLinkedinConnectorWebhookSecret() != null
				&& !user.getLinkedinConnectorWebhookSecret().isEmpty());

		config.put("captchaRecaptchaSecretMasked", maskKey(user.getCaptchaRecaptchaSecret()));
		config.put("captchaTurnstileSecretMasked", maskKey(user.getCaptchaTurnstileSecret()));
		config.put("apolloApiKeyMasked", maskKey(user.getApolloApiKey()));
		config.put("ocrSpaceApiKeyMasked", maskKey(user.getOcrSpaceApiKey()));
		config.put("googlePlacesApiKeyMasked", maskKey(user.getGooglePlacesApiKey()));
		config.put("linkedinConnectorApiKeyMasked", maskKey(user.getLinkedinConnectorApiKey()));
		config.put("linkedinConnectorWebhookSecretMasked", maskKey(user.getLinkedinConnectorWebhookSecret()));
		return ResponseEntity.ok().body(config);
	}

	@ApiOperation(value = "Save user Integration keys (Captcha/Apollo/OCR/Google Places/LinkedIn)")
	@PutMapping("/user-integration-config")
	public ResponseEntity<?> saveUserIntegrationConfig(@RequestBody Map<String, String> body) {
		AppUser user = userService.getLoggedInUser();
		if (body.containsKey("captchaRecaptchaSecret")) {
			String key = body.get("captchaRecaptchaSecret");
			if (key == null || key.trim().isEmpty()) {
				user.setCaptchaRecaptchaSecret(null);
			} else if (!isMaskedKey(key)) {
				user.setCaptchaRecaptchaSecret(key.trim());
			}
		}
		if (body.containsKey("captchaTurnstileSecret")) {
			String key = body.get("captchaTurnstileSecret");
			if (key == null || key.trim().isEmpty()) {
				user.setCaptchaTurnstileSecret(null);
			} else if (!isMaskedKey(key)) {
				user.setCaptchaTurnstileSecret(key.trim());
			}
		}
		if (body.containsKey("apolloApiKey")) {
			String key = body.get("apolloApiKey");
			if (key == null || key.trim().isEmpty()) {
				user.setApolloApiKey(null);
			} else if (!isMaskedKey(key)) {
				user.setApolloApiKey(key.trim());
			}
		}
		if (body.containsKey("ocrSpaceApiKey")) {
			String key = body.get("ocrSpaceApiKey");
			if (key == null || key.trim().isEmpty()) {
				user.setOcrSpaceApiKey(null);
			} else if (!isMaskedKey(key)) {
				user.setOcrSpaceApiKey(key.trim());
			}
		}
		if (body.containsKey("googlePlacesApiKey")) {
			String key = body.get("googlePlacesApiKey");
			if (key == null || key.trim().isEmpty()) {
				user.setGooglePlacesApiKey(null);
			} else if (!isMaskedKey(key)) {
				user.setGooglePlacesApiKey(key.trim());
			}
		}
		if (body.containsKey("linkedinConnectorApiUrl"))
			user.setLinkedinConnectorApiUrl(body.get("linkedinConnectorApiUrl"));
		if (body.containsKey("linkedinConnectorApiKey")) {
			String key = body.get("linkedinConnectorApiKey");
			if (key == null || key.trim().isEmpty()) {
				user.setLinkedinConnectorApiKey(null);
			} else if (!isMaskedKey(key)) {
				user.setLinkedinConnectorApiKey(key.trim());
			}
		}
		if (body.containsKey("linkedinConnectorWebhookSecret")) {
			String key = body.get("linkedinConnectorWebhookSecret");
			if (key == null || key.trim().isEmpty()) {
				user.setLinkedinConnectorWebhookSecret(null);
			} else if (!isMaskedKey(key)) {
				user.setLinkedinConnectorWebhookSecret(key.trim());
			}
		}
		userService.insertOrSaveUser(user);
		Map<String, Object> res = new HashMap<>();
		res.put("success", true);
		res.put("message", "Integration configuration saved successfully");
		return ResponseEntity.ok().body(res);
	}

	@ApiOperation(value = "Get user Email configuration (SMTP / IMAP)")
	@GetMapping("/user-email-config")
	public ResponseEntity<?> getUserEmailConfig() {
		AppUser user = userService.getLoggedInUser();
		Map<String, Object> config = new HashMap<>();

		config.put("mailProvider", user.getMailProvider());
		config.put("mailSenderName", user.getMailSenderName());
		config.put("mailSenderEmail", user.getMailSenderEmail());
		config.put("mailReplyTo", user.getMailReplyTo());
		config.put("mailSmtpHost", user.getMailSmtpHost());
		config.put("mailSmtpPort", user.getMailSmtpPort());
		config.put("mailSmtpUsername", user.getMailSmtpUsername());
		config.put("mailSmtpPasswordMasked", maskKey(user.getMailSmtpPassword()));
		config.put("mailSmtpEncryption", user.getMailSmtpEncryption());

		config.put("mailImapHost", user.getMailImapHost());
		config.put("mailImapPort", user.getMailImapPort());
		config.put("mailImapUsername", user.getMailImapUsername());
		config.put("mailImapPasswordMasked", maskKey(user.getMailImapPassword()));
		config.put("mailImapEncryption", user.getMailImapEncryption());

		return ResponseEntity.ok().body(config);
	}

	@ApiOperation(value = "Save user Email configuration (SMTP / IMAP)")
	@PutMapping("/user-email-config")
	public ResponseEntity<?> saveUserEmailConfig(@RequestBody Map<String, String> body) {
		AppUser user = userService.getLoggedInUser();

		if (body.containsKey("mailProvider"))
			user.setMailProvider(body.get("mailProvider"));
		if (body.containsKey("mailSenderName"))
			user.setMailSenderName(body.get("mailSenderName"));
		if (body.containsKey("mailSenderEmail"))
			user.setMailSenderEmail(body.get("mailSenderEmail"));
		if (body.containsKey("mailReplyTo"))
			user.setMailReplyTo(body.get("mailReplyTo"));
		if (body.containsKey("mailSmtpHost"))
			user.setMailSmtpHost(body.get("mailSmtpHost"));
		if (body.containsKey("mailSmtpPort"))
			user.setMailSmtpPort(body.get("mailSmtpPort"));
		if (body.containsKey("mailSmtpUsername"))
			user.setMailSmtpUsername(body.get("mailSmtpUsername"));
		if (body.containsKey("mailSmtpPassword")) {
			String pass = body.get("mailSmtpPassword");
			if (pass == null || pass.trim().isEmpty()) {
				user.setMailSmtpPassword(null);
			} else if (!isMaskedKey(pass)) {
				String cleanPass = pass.trim();
				if ("smtp.gmail.com".equalsIgnoreCase(user.getMailSmtpHost())
						|| (user.getMailSmtpUsername() != null && user.getMailSmtpUsername().endsWith("@gmail.com"))
						|| cleanPass.contains(" ")) {
					cleanPass = cleanPass.replaceAll("\\s+", "");
				}
				user.setMailSmtpPassword(cleanPass);
			}
		}
		if (body.containsKey("mailSmtpEncryption"))
			user.setMailSmtpEncryption(body.get("mailSmtpEncryption"));

		if (body.containsKey("mailImapHost"))
			user.setMailImapHost(body.get("mailImapHost"));
		if (body.containsKey("mailImapPort"))
			user.setMailImapPort(body.get("mailImapPort"));
		if (body.containsKey("mailImapUsername"))
			user.setMailImapUsername(body.get("mailImapUsername"));
		if (body.containsKey("mailImapPassword")) {
			String pass = body.get("mailImapPassword");
			if (pass == null || pass.trim().isEmpty()) {
				user.setMailImapPassword(null);
			} else if (!isMaskedKey(pass)) {
				String cleanPass = pass.trim();
				if (cleanPass.contains(" ")) {
					cleanPass = cleanPass.replaceAll("\\s+", "");
				}
				user.setMailImapPassword(cleanPass);
			}
		}
		if (body.containsKey("mailImapEncryption"))
			user.setMailImapEncryption(body.get("mailImapEncryption"));

		userService.insertOrSaveUser(user);
		Map<String, Object> res = new HashMap<>();
		res.put("success", true);
		res.put("message", "Email configuration saved successfully");
		res.put("mailSmtpPasswordMasked", maskKey(user.getMailSmtpPassword()));
		res.put("mailImapPasswordMasked", maskKey(user.getMailImapPassword()));
		return ResponseEntity.ok().body(res);
	}

	@ApiOperation(value = "Send a test email using provided/saved user SMTP settings")
	@PostMapping("/user-email-config/test")
	public ResponseEntity<?> testUserEmailConfig(@RequestBody Map<String, String> body) {
		AppUser user = userService.getLoggedInUser();
		Map<String, Object> res = new HashMap<>();

		String testTo = body.get("testTo");
		if (testTo == null || testTo.trim().isEmpty()) {
			res.put("success", false);
			res.put("message", "Recipient email address (testTo) is required.");
			return ResponseEntity.badRequest().body(res);
		}

		String host = body.containsKey("mailSmtpHost") && body.get("mailSmtpHost") != null && !body.get("mailSmtpHost").isBlank()
				? body.get("mailSmtpHost").trim() : user.getMailSmtpHost();
		String portStr = body.containsKey("mailSmtpPort") && body.get("mailSmtpPort") != null && !body.get("mailSmtpPort").isBlank()
				? body.get("mailSmtpPort").trim() : user.getMailSmtpPort();
		String username = body.containsKey("mailSmtpUsername") && body.get("mailSmtpUsername") != null && !body.get("mailSmtpUsername").isBlank()
				? body.get("mailSmtpUsername").trim() : user.getMailSmtpUsername();
		String rawBodyPass = body.get("mailSmtpPassword");
		String password = rawBodyPass;
		String passSource = "UI Request Body";
		if (password == null || password.trim().isEmpty() || isMaskedKey(password)) {
			password = user.getMailSmtpPassword();
			passSource = "Database (SEC_USERS table)";
		}
		if (password != null) {
			password = password.trim();
			if ("smtp.gmail.com".equalsIgnoreCase(host)
					|| (username != null && username.endsWith("@gmail.com"))
					|| password.contains(" ")) {
				password = password.replaceAll("\\s+", "");
			}
		}

		String encryption = body.containsKey("mailSmtpEncryption") && body.get("mailSmtpEncryption") != null
				? body.get("mailSmtpEncryption").trim() : (user.getMailSmtpEncryption() != null ? user.getMailSmtpEncryption() : "TLS");
		String senderEmail = body.containsKey("mailSenderEmail") && body.get("mailSenderEmail") != null && !body.get("mailSenderEmail").isBlank()
				? body.get("mailSenderEmail").trim() : (user.getMailSenderEmail() != null ? user.getMailSenderEmail() : username);
		String senderName = body.containsKey("mailSenderName") && body.get("mailSenderName") != null
				? body.get("mailSenderName").trim() : (user.getMailSenderName() != null ? user.getMailSenderName() : "SureCRM User");

		int port = 587;
		try {
			if (portStr != null && !portStr.isBlank()) {
				port = Integer.parseInt(portStr);
			}
		} catch (Exception e) {
			port = 587;
		}

		if (host == null || host.isBlank()) {
			res.put("success", false);
			res.put("message", "SMTP Host is missing.");
			return ResponseEntity.badRequest().body(res);
		}
		if (username == null || username.isBlank()) {
			res.put("success", false);
			res.put("message", "SMTP Username is missing.");
			return ResponseEntity.badRequest().body(res);
		}
		if (password == null || password.isBlank() || isMaskedKey(password)) {
			res.put("success", false);
			res.put("message", "SMTP Password is missing or invalid. Please enter your 16-character App password and click 'Save Email Configuration'.");
			return ResponseEntity.badRequest().body(res);
		}

		log.info("[SMTP TEST] Initiating test to '{}' | Host: {}:{} | Encryption: {}", testTo, host, port, encryption);
		log.info("[SMTP TEST] User: '{}' | Password Length: {} | StartsWith: '{}' | EndsWith: '{}'", 
				username, 
				(password != null ? password.length() : 0),
				(password != null && password.length() >= 2 ? password.substring(0, 2) : "??"),
				(password != null && password.length() >= 2 ? password.substring(password.length() - 2) : "??"));

		try {
			org.springframework.mail.javamail.JavaMailSenderImpl testSender = new org.springframework.mail.javamail.JavaMailSenderImpl();
			testSender.setHost(host);
			testSender.setPort(port);
			testSender.setUsername(username);
			testSender.setPassword(password);

			java.util.Properties props = testSender.getJavaMailProperties();
			props.put("mail.transport.protocol", "smtp");
			props.put("mail.smtp.auth", "true");
			props.put("mail.debug", "true");
			props.put("mail.smtp.connectiontimeout", "10000");
			props.put("mail.smtp.timeout", "10000");
			props.put("mail.smtp.writetimeout", "10000");

			if ("SSL".equalsIgnoreCase(encryption) || port == 465) {
				props.put("mail.smtp.ssl.enable", "true");
				props.put("mail.smtp.socketFactory.port", String.valueOf(port));
				props.put("mail.smtp.socketFactory.class", "javax.net.ssl.SSLSocketFactory");
				props.put("mail.smtp.socketFactory.fallback", "false");
				props.put("mail.smtp.ssl.trust", "*");
			} else {
				props.put("mail.smtp.starttls.enable", "true");
				props.put("mail.smtp.starttls.required", "true");
				props.put("mail.smtp.ssl.trust", "*");
				props.put("mail.smtp.ssl.protocols", "TLSv1.2");
			}

			org.springframework.mail.SimpleMailMessage msg = new org.springframework.mail.SimpleMailMessage();
			String effectiveFrom = username;
			if (senderEmail != null && senderEmail.contains("@") && !senderEmail.contains(" ")) {
				effectiveFrom = senderEmail.trim();
			}
			if (host != null && host.toLowerCase().contains("gmail") && username != null && username.contains("@")) {
				effectiveFrom = username.trim();
			}
			msg.setFrom(effectiveFrom);
			msg.setTo(testTo.trim());
			msg.setSubject("SureCRM Email Configuration Test");
			msg.setText("Hello,\n\nThis is a verification email sent from SureCRM using your personal SMTP email configuration.\n\n"
					+ "• Sender: " + senderName + " <" + senderEmail + ">\n"
					+ "• SMTP Host: " + host + ":" + port + "\n"
					+ "• Security: " + encryption + "\n"
					+ "• Timestamp: " + new Date() + "\n\n"
					+ "If you are reading this, your personal email configuration is working successfully!");

			testSender.send(msg);

			res.put("success", true);
			res.put("message", "Test email sent successfully to " + testTo);
			return ResponseEntity.ok().body(res);
		} catch (Exception e) {
			log.error("Failed to send test email: {}", e.getMessage(), e);
			res.put("success", false);
			res.put("message", "SMTP Test failed: " + (e.getMessage() != null ? e.getMessage() : e.toString()));
			return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR).body(res);
		}
	}

	private boolean isMaskedKey(String key) {
		if (key == null)
			return false;
		String trimmed = key.trim();
		return trimmed.startsWith("xxxx") || trimmed.contains("•") || trimmed.matches("^x{4,}.*");
	}

	private String maskKey(String key) {
		if (key == null || key.trim().isEmpty())
			return null;
		int visibleChars = Math.min(7, key.length());
		int maskedChars = Math.max(0, key.length() - visibleChars);
		String mask = "x".repeat(maskedChars);
		String tail = key.substring(key.length() - visibleChars);
		return mask + tail;
	}

	@PostMapping("/upload")
	public ResponseEntity<?> uploadProfilePic(@RequestParam("imageFile") MultipartFile file) throws IOException {
		AppUser user = userService.getLoggedInUser();
		String userId = String.valueOf(user.getUserId());

		String savedName = fileStorageService.uploadProfilePicture(file, null);
		log.info("Profile pic saved: {}", savedName);

		user.setPhotoName(savedName);
		boolean success = userService.insertOrSaveUser(user);
		Map<String, Boolean> res = new HashMap<>();
		if (success) {
			res.put("success", true);
			return new ResponseEntity<>(res, HttpStatus.OK);
		} else {
			res.put("success", false);
			return new ResponseEntity<>(res, HttpStatus.BAD_REQUEST);
		}
	}

	@GetMapping("/retrieve-image")
	public ResponseEntity<?> getProfilePic() {
		AppUser user = userService.getLoggedInUser();
		String imageName = user.getPhotoName();

		String imagePath = fileUploadProperties.getProfilePicturesPath() + imageName;
		File file = new File(imagePath);
		Map<String, String> res = new HashMap<>();

		try {
			String ext = FilenameUtils.getExtension(file.getName());
			byte[] bytes = new byte[(int) file.length()];
			try (FileInputStream fis = new FileInputStream(file)) {
				fis.read(bytes);
			}
			String encodeBase64 = Base64.getEncoder().encodeToString(bytes);
			String data = "data:/image/" + ext + ";base64," + encodeBase64;
			res.put("image", data);
			return new ResponseEntity<>(res, HttpStatus.OK);
		} catch (IOException e) {
			log.debug("File Not Found Exception Handled: {}", e.getMessage());
			res.put("image", "Not Found");
			return new ResponseEntity<>(res, HttpStatus.NOT_FOUND);
		}
	}

	@ApiOperation(value = "Get User Account Details", response = Sys_Accounts.class)
	@GetMapping("/user-account")
	public ResponseEntity<?> getUserAccountDetails() {
		AppUser user = userService.getLoggedInUser();
		Sys_Accounts sys_account = user.getAccount();
		return ResponseEntity.ok().body(sys_account);
	}

	@ApiOperation(value = "Reset Password", response = PasswordResetRequest.class)
	@PostMapping("/reset-password")
	public ResponseEntity<?> resetPassword(@Valid @RequestBody PasswordResetRequest passwordResetReq) {
		AppUser reset = userService.resetPassword(passwordResetReq.getUserId(), passwordResetReq.getHash(),
				passwordResetReq.getNewPassword());
		Map<String, AppUser> res = new HashMap<>();
		if (reset != null) {
			res.put("reset", reset);
			return new ResponseEntity<>(res, HttpStatus.ACCEPTED);
		} else {
			res.put("reset", reset);
			return new ResponseEntity<>(res, HttpStatus.BAD_REQUEST);
		}
	}

	@ApiOperation(value = "Reset Password", response = PasswordResetRequest.class)
	@PostMapping("/reset_password")
	public ResponseEntity<?> resetPasswordnew(@Valid @RequestBody PasswordResetRequest passwordResetReq) {
		AppUser reset = userService.resetPasswordnew(passwordResetReq);
		Map<String, AppUser> res = new HashMap<>();
		if (reset != null) {
			res.put("reset", reset);
			return new ResponseEntity<>(res, HttpStatus.ACCEPTED);
		} else {
			res.put("reset", reset);
			return new ResponseEntity<>(res, HttpStatus.BAD_REQUEST);
		}
	}

	@ApiOperation(value = "Forgot password", response = PasswordResetRequest.class)
	@PostMapping("/forgot_password")
	public ResponseEntity<?> forgotpassword(@Valid @RequestBody PasswordResetRequest passwordResetReq) {
		AppUser reset = userService.forgotpassword(passwordResetReq);
		Map<String, AppUser> res = new HashMap<>();
		if (reset != null) {
			res.put("reset", reset);
			return new ResponseEntity<>(res, HttpStatus.ACCEPTED);
		} else {
			res.put("reset", reset);
			return new ResponseEntity<>(res, HttpStatus.BAD_REQUEST);
		}
	}

	@PostMapping("/resources/forgotpassword")
	public ResponseEntity<?> resetPassword(HttpServletRequest request, @RequestParam("email") String email) {
		AppUser user = userService.findUserByEmail(email);
		if (user == null) {
			return ResponseEntity.badRequest().body(new MessageResponse(email + " not found"));
		} else {
			String token = UUID.randomUUID().toString();
			userService.createPasswordResetTokenForUser(user, token);
			String em = user.getEmail();
			String subject = "Pass reset";
			String url = "http://" + Port_Constant.LOCAL_HOST + ":" + Port_Constant.FRONTEND_PORT_9191
					+ "/#/forgotresetpassword/" + token;
			emailService.constructEmail(em, subject, url);
			return new ResponseEntity<>("Email sent success", HttpStatus.OK);
		}
	}

	@PostMapping("/resources/savePassword/{token}")
	public ResponseEntity<?> savePassword(@PathVariable String token,
			@Valid @RequestBody PasswordResetRequest passwordResetReq) {
		PasswordResetToken resetToken = passwordTokenRepository.findByToken(token);
		if (resetToken == null) {
			return ResponseEntity.badRequest().body(new MessageResponse("Token expire"));
		}
		AppUser a = appUserRepository.findByEmail(resetToken.getUser().getEmail());
		if (a != null) {
			if (passwordResetReq.getNewPassword().equals(passwordResetReq.getConfirmPassword())) {
				a.setUserPassw(bcryptEncoder.encode(passwordResetReq.getNewPassword()));
				a.setPwdChangedCnt(a.getPwdChangedCnt() != null ? (long) 1 + a.getPwdChangedCnt() : (long) 1);
				a.setLastPwdChangedDate(new Date());
				a.setChangePassw(passwordResetReq.getNewPassword());
				appUserRepository.save(a);
				passwordTokenRepository.delete(resetToken);
				return new ResponseEntity<>(a, HttpStatus.OK);
			}
			return ResponseEntity.badRequest().body(new MessageResponse("password and confirm password not match"));
		}
		return ResponseEntity.badRequest().body(new MessageResponse("user not found"));
	}

	@GetMapping("/all-users")
	public List<AppUser> getAll() {
		return appUserRepository.findAll();
	}

	@GetMapping("/get-one/{userId}")
	public ResponseEntity<?> getOne(@PathVariable("userId") Long userId) {
		AppUser byId = this.userService.getById(userId).orElse(null);
		return ResponseEntity.ok(byId);
	}

	@DeleteMapping("/org-users/{id}")
	public ResponseEntity<Map<String, Boolean>> deleteUser(@PathVariable(value = "id") Long id) {
		boolean deleted = userService.deleteById(id);
		Map<String, Boolean> response = new HashMap<>();
		response.put("deleted", deleted);
		return ResponseEntity.status(HttpStatus.OK).body(response);
	}

	@GetMapping("/organizations")
	@CrossOrigin("*")
	public ResponseEntity<?> getOrganizations() {
		AppUser loggedInUser = userService.getLoggedInUser();
		Long accountId = userService.getLoggedInUserAccountIdFromDb();
		List<Sys_Accounts> all = sysAccountRepo.findAll();
		if (loggedInUser == null || loggedInUser.getAccount() == null) {
			return ResponseEntity.ok(all);
		}
		boolean isAdminRole = loggedInUser.getUsrGrp() != null && loggedInUser.getUsrGrp().getGroupName() != null
				&& loggedInUser.getUsrGrp().getGroupName().toUpperCase().contains("ADMIN");
		if (Long.valueOf(1L).equals(accountId) || isAdminRole) {
			List<Sys_Accounts> adminOrgs = new java.util.ArrayList<>();
			for (Sys_Accounts a : all) {
				Long creator = a.getCreatedByAccountId();
				if (Long.valueOf(1L).equals(a.getAccount_id()) || Long.valueOf(1L).equals(creator)) {
					adminOrgs.add(a);
				}
			}
			return ResponseEntity.ok(adminOrgs);
		}
		List<Sys_Accounts> filtered = new java.util.ArrayList<>();
		for (Sys_Accounts a : all) {
			if (accountId != null) {
				if (accountId.equals(a.getAccount_id()) || accountId.equals(a.getCreatedByAccountId())) {
					filtered.add(a);
				}
			}
		}
		return ResponseEntity.ok(filtered);
	}

	@GetMapping("/organizations/switch-list")
	@CrossOrigin("*")
	public ResponseEntity<?> getSwitchOrgs() {
		AppUser loggedInUser = userService.getLoggedInUser();
		Long accountId = userService.getLoggedInUserAccountIdFromDb();
		List<Sys_Accounts> all = sysAccountRepo.findAll();

		if (loggedInUser == null || loggedInUser.getAccount() == null) {
			return ResponseEntity.ok(all);
		}

		boolean isAdminRole = loggedInUser.getUsrGrp() != null && loggedInUser.getUsrGrp().getGroupName() != null
				&& loggedInUser.getUsrGrp().getGroupName().toUpperCase().contains("ADMIN");

		if (Long.valueOf(1L).equals(accountId) || isAdminRole) {
			List<Sys_Accounts> adminOrgs = new ArrayList<>();
			for (Sys_Accounts a : all) {
				if (Long.valueOf(1L).equals(a.getAccount_id()) || Long.valueOf(1L).equals(a.getCreatedByAccountId())) {
					adminOrgs.add(a);
				}
			}
			return ResponseEntity.ok(adminOrgs);
		}

		Set<Long> orgIdSet = new HashSet<>();
		if (accountId != null) {
			orgIdSet.add(accountId);
		}

		List<Long> extraOrgIds = userOrgAssignmentRepository.findAccountIdsByUserId(loggedInUser.getUserId());
		orgIdSet.addAll(extraOrgIds);

		List<Sys_Accounts> userOrgs = new ArrayList<>();
		for (Sys_Accounts a : all) {
			if (orgIdSet.contains(a.getAccount_id())) {
				userOrgs.add(a);
			}
		}

		return ResponseEntity.ok(userOrgs);
	}

	@GetMapping("/organizations/assign-list")
	@CrossOrigin("*")
	public ResponseEntity<?> getOrgsForAssign() {
		Long accountId = userService.getLoggedInUserAccountIdFromDb();
		List<Sys_Accounts> all = sysAccountRepo.findAll();
		if (accountId == null || accountId.equals(1L)) {
			return ResponseEntity.ok(all);
		}
		List<Sys_Accounts> filtered = new java.util.ArrayList<>();
		for (Sys_Accounts a : all) {
			if (accountId.equals(a.getAccount_id()))
				filtered.add(a);
		}
		return ResponseEntity.ok(filtered);
	}

	@PutMapping("/organizations/{id}")
	@CrossOrigin("*")
	public ResponseEntity<?> updateOrganization(@PathVariable Long id, @RequestBody Map<String, Object> body) {
		java.util.Optional<Sys_Accounts> opt = sysAccountRepo.findById(id);
		if (!opt.isPresent()) {
			return ResponseEntity.notFound().build();
		}
		Sys_Accounts acc = opt.get();
		if (body.containsKey("org_type")) {
			acc.setOrg_type(String.valueOf(body.get("org_type")));
		}
		if (body.containsKey("companyName")) {
			acc.setCompanyName(String.valueOf(body.get("companyName")));
		}
		sysAccountRepo.save(acc);
		return ResponseEntity.ok(acc);
	}
}