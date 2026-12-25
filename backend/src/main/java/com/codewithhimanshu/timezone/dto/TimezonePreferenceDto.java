package com.codewithhimanshu.timezone.dto;

import lombok.Data;

@Data
public class TimezonePreferenceDto {

	private Long userId;
	private String timezone;
	private String dateFormat;
	private String timeFormat;
	private String firstDayOfWeek;

	// Read-only, computed at response time
	private String timezoneLabel;
	private String utcOffset;
	private String offsetLabel;
	private String serverUtcTime;
	private String convertedTime;
}
