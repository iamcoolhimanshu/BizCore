package com.codewithhimanshu.leadscraping.exception;

import org.springframework.http.HttpStatus;
import org.springframework.web.bind.annotation.ResponseStatus;

/** Thrown when a lead being created/promoted already exists (matched by the duplicate rules engine). */
@ResponseStatus(value = HttpStatus.CONFLICT)
public class DuplicateLeadException extends RuntimeException {
	private static final long serialVersionUID = 1L;

	public DuplicateLeadException(String message) {
		super(message);
	}
}
