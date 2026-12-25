package com.codewithhimanshu.leadscraping.dto;

import lombok.Data;

import javax.validation.constraints.Max;
import javax.validation.constraints.Min;
import javax.validation.constraints.NotBlank;
import javax.validation.constraints.Pattern;

@Data
public class StartLinkedInJobRequest {

	@NotBlank(message = "collectionMode is required")
	@Pattern(regexp = "EVENT_ATTENDEES|POST_ENGAGEMENT|PROFILE_SEARCH", message = "collectionMode must be one of EVENT_ATTENDEES, POST_ENGAGEMENT, PROFILE_SEARCH")
	private String collectionMode;

	private String targetUrl;

	@Pattern(regexp = "ATTENDEES|COMMENTS|LIKES|CONNECTIONS", message = "engagementType must be one of ATTENDEES, COMMENTS, LIKES, CONNECTIONS")
	private String engagementType;

	private String keyword;

	@Min(value = 1, message = "numberOfLeads must be at least 1")
	@Max(value = 1000, message = "numberOfLeads must not exceed 1000")
	private Integer numberOfLeads;

	private String scheduleCron;

	private String triggeredBy;

	// Target DataBank id to push scraped results into. If null, a DataBank is
	// auto-created/reused with source LINKEDIN + keyword.
	private Long databankId;
}