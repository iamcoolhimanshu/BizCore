package com.codewithhimanshu.leadscraping.dto;

import lombok.Data;

import javax.validation.constraints.Max;
import javax.validation.constraints.Min;
import javax.validation.constraints.NotBlank;
import javax.validation.constraints.Pattern;
import javax.validation.constraints.Size;

@Data
public class StartDirectoryJobRequest {

	@Pattern(regexp = "GOOGLE_MAPS|INDIAMART|JUSTDIAL|YELLOW_PAGES|COMPANY_WEBSITE|APOLLO", message = "sourceType must be one of GOOGLE_MAPS, INDIAMART, JUSTDIAL, YELLOW_PAGES, COMPANY_WEBSITE, APOLLO")
	private String sourceType;

	@NotBlank(message = "keyword is required")
	@Size(max = 300, message = "keyword must be at most 300 characters")
	private String keyword;

	@Size(max = 150, message = "category must be at most 150 characters")
	private String category;

	@Size(max = 150, message = "city must be at most 150 characters")
	private String city;

	@Size(max = 150, message = "state must be at most 150 characters")
	private String state;

	@Size(max = 150, message = "country must be at most 150 characters")
	private String country;

	@Min(value = 1, message = "numberOfLeads must be at least 1")
	@Max(value = 1000, message = "numberOfLeads must not exceed 1000")
	private Integer numberOfLeads;

	private String scheduleCron;

	private String triggeredBy;

	private Long databankId;
}