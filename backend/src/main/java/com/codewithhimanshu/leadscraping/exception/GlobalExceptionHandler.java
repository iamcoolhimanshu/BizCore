package com.codewithhimanshu.leadscraping.exception;

import com.codewithhimanshu.exceptions.ResourceNotFoundException;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.validation.FieldError;
import org.springframework.web.bind.MethodArgumentNotValidException;
import org.springframework.web.bind.annotation.ExceptionHandler;
import org.springframework.web.bind.annotation.RestControllerAdvice;

import javax.validation.ConstraintViolationException;
import java.time.LocalDateTime;
import java.util.LinkedHashMap;
import java.util.Map;

/**
 * Central error handler for the whole leadscraping module (scrapers, jobs, raw capture,
 * lead master, campaigns, assignments, etc). Missing Features doc, section 3.
 *
 * Scoped with basePackages so it never intercepts exceptions thrown by unrelated modules
 * (e.g. fsa, inventory) that already have their own @RestControllerAdvice.
 */
@RestControllerAdvice(basePackages = "com.codewithhimanshu.leadscraping")
public class GlobalExceptionHandler {

	@ExceptionHandler(ResourceNotFoundException.class)
	public ResponseEntity<Map<String, Object>> handleNotFound(ResourceNotFoundException ex) {
		return build(HttpStatus.NOT_FOUND, "RESOURCE_NOT_FOUND", ex.getMessage(), null);
	}

	@ExceptionHandler(DuplicateLeadException.class)
	public ResponseEntity<Map<String, Object>> handleDuplicate(DuplicateLeadException ex) {
		return build(HttpStatus.CONFLICT, "DUPLICATE_LEAD", ex.getMessage(), null);
	}

	@ExceptionHandler(ValidationException.class)
	public ResponseEntity<Map<String, Object>> handleValidation(ValidationException ex) {
		return build(HttpStatus.BAD_REQUEST, "VALIDATION_ERROR", ex.getMessage(), null);
	}

	@ExceptionHandler(CaptchaException.class)
	public ResponseEntity<Map<String, Object>> handleCaptcha(CaptchaException ex) {
		return build(HttpStatus.UNPROCESSABLE_ENTITY, "CAPTCHA_ERROR", ex.getMessage(), null);
	}

	@ExceptionHandler(GoogleMapsException.class)
	public ResponseEntity<Map<String, Object>> handleGoogleMaps(GoogleMapsException ex) {
		return build(HttpStatus.BAD_GATEWAY, "GOOGLE_MAPS_ERROR", ex.getMessage(), null);
	}

	@ExceptionHandler(LinkedInException.class)
	public ResponseEntity<Map<String, Object>> handleLinkedIn(LinkedInException ex) {
		return build(HttpStatus.BAD_GATEWAY, "LINKEDIN_ERROR", ex.getMessage(), null);
	}

	/** DTO @Valid failures (@NotBlank, @NotNull, @Email, @Pattern, @Size, etc). */
	@ExceptionHandler(MethodArgumentNotValidException.class)
	public ResponseEntity<Map<String, Object>> handleBeanValidation(MethodArgumentNotValidException ex) {
		Map<String, Object> fieldErrors = new LinkedHashMap<>();
		for (FieldError fe : ex.getBindingResult().getFieldErrors()) {
			fieldErrors.put(fe.getField(), fe.getDefaultMessage());
		}
		return build(HttpStatus.BAD_REQUEST, "FIELD_VALIDATION_ERROR", "One or more fields are invalid", fieldErrors);
	}

	@ExceptionHandler(ConstraintViolationException.class)
	public ResponseEntity<Map<String, Object>> handleConstraintViolation(ConstraintViolationException ex) {
		return build(HttpStatus.BAD_REQUEST, "CONSTRAINT_VIOLATION", ex.getMessage(), null);
	}

	@ExceptionHandler(org.springframework.security.access.AccessDeniedException.class)
	public ResponseEntity<Map<String, Object>> handleAccessDenied(org.springframework.security.access.AccessDeniedException ex) {
		return build(HttpStatus.FORBIDDEN, "ACCESS_DENIED", "You do not have permission to perform this action", null);
	}

	/** Catch-all fallback so no leadscraping endpoint ever leaks a raw stack trace. */
	@ExceptionHandler(RuntimeException.class)
	public ResponseEntity<Map<String, Object>> handleRuntimeException(RuntimeException ex) {
		return build(HttpStatus.BAD_REQUEST, "LEAD_SCRAPING_ERROR", ex.getMessage(), null);
	}

	@ExceptionHandler(Exception.class)
	public ResponseEntity<Map<String, Object>> handleGenericException(Exception ex) {
		return build(HttpStatus.INTERNAL_SERVER_ERROR, "INTERNAL_ERROR",
				"Something went wrong while processing your request", null);
	}

	private ResponseEntity<Map<String, Object>> build(HttpStatus status, String error, String message,
			Map<String, Object> details) {
		Map<String, Object> body = new LinkedHashMap<>();
		body.put("timestamp", LocalDateTime.now());
		body.put("status", status.value());
		body.put("error", error);
		body.put("message", message);
		if (details != null && !details.isEmpty()) {
			body.put("details", details);
		}
		return ResponseEntity.status(status).body(body);
	}
}
