package com.codewithhimanshu.leadscraping.exception;

import org.springframework.http.HttpStatus;
import org.springframework.web.bind.annotation.ResponseStatus;

/** Thrown for LinkedIn connector configuration or call failures. */
@ResponseStatus(value = HttpStatus.BAD_GATEWAY)
public class LinkedInException extends RuntimeException {
	private static final long serialVersionUID = 1L;

	public LinkedInException(String message) {
		super(message);
	}

	public LinkedInException(String message, Throwable cause) {
		super(message, cause);
	}
}
