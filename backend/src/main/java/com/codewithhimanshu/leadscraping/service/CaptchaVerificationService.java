package com.codewithhimanshu.leadscraping.service;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Service;
import org.springframework.util.LinkedMultiValueMap;
import org.springframework.util.MultiValueMap;
import org.springframework.web.client.RestTemplate;

import com.codewithhimanshu.users.entity1.AppUser;
import com.codewithhimanshu.users.service1.AppUserServiceImpl;

import java.util.Map;

@Service
public class CaptchaVerificationService {

	@Value("${captcha.turnstile.secret:}")
	private String turnstileSecret;

	@Value("${captcha.recaptcha.secret:}")
	private String recaptchaSecret;

	@Autowired
	private AppUserServiceImpl userService;

	private final RestTemplate restTemplate = new RestTemplate();

	/**
	 * Prefers the logged-in user's account-level key; falls back to
	 * application.properties.
	 */
	private String resolveTurnstileSecret() {
		try {
			AppUser user = userService.getLoggedInUser();
			if (user != null && user.getCaptchaTurnstileSecret() != null
					&& !user.getCaptchaTurnstileSecret().isBlank()) {
				return user.getCaptchaTurnstileSecret();
			}
		} catch (Exception ignored) {
		}
		return turnstileSecret;
	}

	private String resolveRecaptchaSecret() {
		try {
			AppUser user = userService.getLoggedInUser();
			if (user != null && user.getCaptchaRecaptchaSecret() != null
					&& !user.getCaptchaRecaptchaSecret().isBlank()) {
				return user.getCaptchaRecaptchaSecret();
			}
		} catch (Exception ignored) {
		}
		return recaptchaSecret;
	}

	public static class CaptchaResult {
		public boolean verified;
		public Double score;
		public String errorCode;

		public CaptchaResult(boolean verified, Double score, String errorCode) {
			this.verified = verified;
			this.score = score;
			this.errorCode = errorCode;
		}
	}

	public CaptchaResult verify(String provider, String token, String remoteIp) {
		if (token == null || token.isBlank()) {
			return new CaptchaResult(false, null, "missing-token");
		}

		try {
			if ("turnstile".equalsIgnoreCase(provider)) {
				return verifyTurnstile(token, remoteIp);
			} else if ("recaptcha".equalsIgnoreCase(provider)) {
				return verifyRecaptcha(token, remoteIp);
			}
			return new CaptchaResult(false, null, "unknown-provider");
		} catch (Exception e) {
			return new CaptchaResult(false, null, "verify-request-failed");
		}
	}

	@SuppressWarnings("unchecked")
	private CaptchaResult verifyTurnstile(String token, String remoteIp) {
		String secret = resolveTurnstileSecret();
		if (secret == null || secret.isBlank()) {
			return new CaptchaResult(true, null, "NOT_CONFIGURED");
		}
		MultiValueMap<String, String> form = new LinkedMultiValueMap<>();
		form.add("secret", secret);
		form.add("response", token);
		if (remoteIp != null) {
			form.add("remoteip", remoteIp);
		}
		Map<String, Object> resp = restTemplate
				.postForObject("https://challenges.cloudflare.com/turnstile/v0/siteverify", form, Map.class);
		boolean success = resp != null && Boolean.TRUE.equals(resp.get("success"));
		return new CaptchaResult(success, null, success ? null : "turnstile-rejected");
	}

	@SuppressWarnings("unchecked")
	private CaptchaResult verifyRecaptcha(String token, String remoteIp) {
		String secret = resolveRecaptchaSecret();
		if (secret == null || secret.isBlank()) {
			return new CaptchaResult(true, null, "NOT_CONFIGURED");
		}
		MultiValueMap<String, String> form = new LinkedMultiValueMap<>();
		form.add("secret", secret);
		form.add("response", token);
		if (remoteIp != null) {
			form.add("remoteip", remoteIp);
		}
		Map<String, Object> resp = restTemplate.postForObject("https://www.google.com/recaptcha/api/siteverify", form,
				Map.class);
		boolean success = resp != null && Boolean.TRUE.equals(resp.get("success"));
		Double score = resp != null && resp.get("score") != null ? ((Number) resp.get("score")).doubleValue() : null;
		return new CaptchaResult(success, score, success ? null : "recaptcha-rejected");
	}
}