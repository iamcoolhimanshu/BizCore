package com.codewithhimanshu.timezone.dto;

import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;

@Data
@AllArgsConstructor
@NoArgsConstructor
public class TimezoneOptionDto {

	private String id;      // IANA id e.g. Asia/Kolkata
	private String name;    // city/region e.g. Kolkata
	private String region;  // country/region e.g. India
	private String utcOffset;  // e.g. +05:30
	private String offsetLabel; // e.g. GMT+5:30
	private String label;   // display label e.g. Kolkata (GMT+5:30)
	private boolean common; // curated "common" timezone
}
