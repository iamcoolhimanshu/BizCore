package com.codewithhimanshu.leadscraping.exception;

import org.springframework.http.HttpStatus;
import org.springframework.web.bind.annotation.ResponseStatus;

/** Thrown when a CAPTCHA wall blocks a scraper job, or a CAPTCHA verification/resume call is invalid. */
@ResponseStatus(value = HttpStatus.UNPROCESSABLE_ENTITY)
public class CaptchaException extends RuntimeException {
	private static final long serialVersionUID = 1L;

	public CaptchaException(String message) {
		super(message);
	}
}
