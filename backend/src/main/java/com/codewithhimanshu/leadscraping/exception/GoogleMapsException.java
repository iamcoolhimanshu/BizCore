package com.codewithhimanshu.leadscraping.exception;

import org.springframework.http.HttpStatus;
import org.springframework.web.bind.annotation.ResponseStatus;

/** Thrown for Google Places/Maps API configuration or call failures. */
@ResponseStatus(value = HttpStatus.BAD_GATEWAY)
public class GoogleMapsException extends RuntimeException {
	private static final long serialVersionUID = 1L;

	public GoogleMapsException(String message) {
		super(message);
	}

	public GoogleMapsException(String message, Throwable cause) {
		super(message, cause);
	}
}
