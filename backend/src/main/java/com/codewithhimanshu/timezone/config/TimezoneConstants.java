package com.codewithhimanshu.timezone.config;

import java.util.Arrays;
import java.util.LinkedHashSet;
import java.util.Set;

/**
 * Central configuration for the Time Zone module.
 */
public final class TimezoneConstants {

	private TimezoneConstants() {
	}

	/** Default timezone used when nothing is configured yet. */
	public static final String DEFAULT_TIMEZONE = "Asia/Kolkata";

	/** Default display date format. */
	public static final String DEFAULT_DATE_FORMAT = "dd-MM-yyyy";

	/** "12" = 12 hour, "24" = 24 hour. */
	public static final String DEFAULT_TIME_FORMAT = "12";

	/** monday / sunday / saturday. */
	public static final String DEFAULT_FIRST_DAY_OF_WEEK = "monday";

	/** Supported date formats exposed in the settings UI. */
	public static final Set<String> SUPPORTED_DATE_FORMATS = new LinkedHashSet<>(Arrays.asList(
			"dd-MM-yyyy",
			"MM/dd/yyyy",
			"dd/MM/yyyy",
			"yyyy-MM-dd",
			"dd MMM yyyy",
			"MMM dd, yyyy",
			"EEEE, dd MMMM yyyy"));

	/** Supported time formats. */
	public static final Set<String> SUPPORTED_TIME_FORMATS = new LinkedHashSet<>(Arrays.asList("12", "24"));

	/** Supported first-day-of-week values. */
	public static final Set<String> SUPPORTED_FIRST_DAYS = new LinkedHashSet<>(
			Arrays.asList("monday", "sunday", "saturday"));

	/**
	 * Curated "common" timezones shown as quick picks in the UI.
	 * Format: { IANA id, region, city/name }
	 */
	public static final String[][] COMMON_TIMEZONES = {
			{ "Asia/Kolkata", "India", "Kolkata" },
			{ "Asia/Dubai", "UAE", "Dubai" },
			{ "Asia/Singapore", "Singapore", "Singapore" },
			{ "Asia/Kuala_Lumpur", "Malaysia", "Kuala Lumpur" },
			{ "Asia/Hong_Kong", "Hong Kong", "Hong Kong" },
			{ "Asia/Shanghai", "China", "Shanghai" },
			{ "Asia/Taipei", "Taiwan", "Taipei" },
			{ "Asia/Tokyo", "Japan", "Tokyo" },
			{ "Asia/Seoul", "South Korea", "Seoul" },
			{ "Asia/Bangkok", "Thailand", "Bangkok" },
			{ "Asia/Jakarta", "Indonesia", "Jakarta" },
			{ "Asia/Manila", "Philippines", "Manila" },
			{ "Asia/Karachi", "Pakistan", "Karachi" },
			{ "Asia/Dhaka", "Bangladesh", "Dhaka" },
			{ "Asia/Riyadh", "Saudi Arabia", "Riyadh" },
			{ "Asia/Tel_Aviv", "Israel", "Tel Aviv" },
			{ "Asia/Ho_Chi_Minh", "Vietnam", "Ho Chi Minh" },
			{ "Europe/London", "UK", "London" },
			{ "Europe/Paris", "France", "Paris" },
			{ "Europe/Berlin", "Germany", "Berlin" },
			{ "Europe/Madrid", "Spain", "Madrid" },
			{ "Europe/Rome", "Italy", "Rome" },
			{ "Europe/Amsterdam", "Netherlands", "Amsterdam" },
			{ "Europe/Istanbul", "Turkey", "Istanbul" },
			{ "Europe/Moscow", "Russia", "Moscow" },
			{ "Africa/Cairo", "Egypt", "Cairo" },
			{ "Africa/Lagos", "Nigeria", "Lagos" },
			{ "Africa/Johannesburg", "South Africa", "Johannesburg" },
			{ "America/New_York", "USA", "New York" },
			{ "America/Chicago", "USA", "Chicago" },
			{ "America/Denver", "USA", "Denver" },
			{ "America/Los_Angeles", "USA", "Los Angeles" },
			{ "America/Toronto", "Canada", "Toronto" },
			{ "America/Mexico_City", "Mexico", "Mexico City" },
			{ "America/Sao_Paulo", "Brazil", "Sao Paulo" },
			{ "America/Buenos_Aires", "Argentina", "Buenos Aires" },
			{ "America/Bogota", "Colombia", "Bogota" },
			{ "Australia/Sydney", "Australia", "Sydney" },
			{ "Australia/Melbourne", "Australia", "Melbourne" },
			{ "Pacific/Auckland", "New Zealand", "Auckland" },
			{ "Pacific/Honolulu", "Hawaii", "Honolulu" },
			{ "Etc/UTC", "International", "UTC" },
	};
}
