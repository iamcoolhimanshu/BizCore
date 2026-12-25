package com.codewithhimanshu.timezone.service;

import com.codewithhimanshu.timezone.config.TimezoneConstants;
import com.codewithhimanshu.timezone.dto.TimezoneOptionDto;
import com.codewithhimanshu.timezone.dto.TimezonePreferenceDto;
import com.codewithhimanshu.timezone.entity.TimezonePreference;
import com.codewithhimanshu.timezone.repository.TimezonePreferenceRepository;
import com.codewithhimanshu.users.service1.AppUserServiceImpl;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.Instant;
import java.time.ZoneId;
import java.time.ZoneOffset;
import java.time.ZonedDateTime;
import java.time.format.DateTimeFormatter;
import java.util.ArrayList;
import java.util.Comparator;
import java.util.HashMap;
import java.util.List;
import java.util.Map;
import java.util.Set;
import java.util.TreeSet;

@Service
public class TimezoneService {

	private static final Logger log = LoggerFactory.getLogger(TimezoneService.class);

	@Autowired
	private TimezonePreferenceRepository preferenceRepo;
	@Autowired
	private AppUserServiceImpl appUserService;

	// ── USER HELPERS ──────────────────────────────────────────────────────────

	private Long currentUserId() {
		try {
			return appUserService.getLoggedInUserId();
		} catch (Exception e) {
			return null;
		}
	}

	private Long currentAccountId() {
		try {
			return appUserService.getLoggedInUserAccountId();
		} catch (Exception e) {
			return null;
		}
	}

	// ── PREFERENCES ───────────────────────────────────────────────────────────

	public TimezonePreferenceDto getPreferences() {
		Long uid = currentUserId();
		TimezonePreference pref = null;
		if (uid != null) {
			pref = preferenceRepo.findByUserId(uid).orElse(null);
		}
		if (pref == null) {
			pref = new TimezonePreference();
			pref.setUserId(uid);
		}
		return toDto(pref);
	}

	@Transactional
	public TimezonePreferenceDto savePreferences(TimezonePreferenceDto dto) {
		Long uid = currentUserId();
		if (uid == null) {
			throw new RuntimeException("Cannot save preferences: no authenticated user");
		}

		TimezonePreference pref = preferenceRepo.findByUserId(uid).orElseGet(TimezonePreference::new);
		pref.setUserId(uid);
		pref.setAccountId(currentAccountId());

		pref.setTimezone(validTimezone(dto.getTimezone()));
		pref.setDateFormat(validDateFormat(dto.getDateFormat()));
		pref.setTimeFormat(validTimeFormat(dto.getTimeFormat()));
		pref.setFirstDayOfWeek(validFirstDay(dto.getFirstDayOfWeek()));

		TimezonePreference saved = preferenceRepo.save(pref);
		log.info("Saved timezone preferences for user {}", uid);
		return toDto(saved);
	}

	private TimezonePreferenceDto toDto(TimezonePreference pref) {
		TimezonePreferenceDto dto = new TimezonePreferenceDto();
		dto.setUserId(pref.getUserId());
		dto.setTimezone(pref.getTimezone() != null ? pref.getTimezone() : TimezoneConstants.DEFAULT_TIMEZONE);
		dto.setDateFormat(pref.getDateFormat() != null ? pref.getDateFormat() : TimezoneConstants.DEFAULT_DATE_FORMAT);
		dto.setTimeFormat(pref.getTimeFormat() != null ? pref.getTimeFormat() : TimezoneConstants.DEFAULT_TIME_FORMAT);
		dto.setFirstDayOfWeek(pref.getFirstDayOfWeek() != null ? pref.getFirstDayOfWeek()
				: TimezoneConstants.DEFAULT_FIRST_DAY_OF_WEEK);

		String zone = dto.getTimezone();
		dto.setTimezoneLabel(zoneLabel(zone));
		dto.setUtcOffset(utcOffset(zone));
		dto.setOffsetLabel(offsetLabel(zone));
		dto.setServerUtcTime(Instant.now().toString());
		dto.setConvertedTime(convertInstant(Instant.now(), zone));
		return dto;
	}

	// ── TIMEZONE LISTING ──────────────────────────────────────────────────────

	public List<TimezoneOptionDto> getZones(boolean commonOnly) {
		List<TimezoneOptionDto> result = new ArrayList<>();

		if (commonOnly) {
			for (String[] tz : TimezoneConstants.COMMON_TIMEZONES) {
				result.add(buildOption(tz[0], tz[1], tz[2], true));
			}
			result.sort(Comparator.comparing(TimezoneOptionDto::getRegion)
					.thenComparing(TimezoneOptionDto::getName));
			return result;
		}

		// All IANA zones
		Set<String> zoneIds = new TreeSet<>(ZoneId.getAvailableZoneIds());
		Map<String, String[]> meta = commonMeta();
		for (String zoneId : zoneIds) {
			String[] m = meta.get(zoneId);
			if (m != null) {
				result.add(buildOption(zoneId, m[0], m[1], true));
			} else {
				String name = friendlyZoneName(zoneId);
				result.add(buildOption(zoneId, "—", name, false));
			}
		}
		result.sort(Comparator.comparing(TimezoneOptionDto::getRegion)
				.thenComparing(TimezoneOptionDto::getName));
		return result;
	}

	public List<TimezoneOptionDto> getCommonZones() {
		return getZones(true);
	}

	private Map<String, String[]> commonMeta() {
		Map<String, String[]> map = new HashMap<>();
		for (String[] tz : TimezoneConstants.COMMON_TIMEZONES) {
			map.put(tz[0], new String[] { tz[1], tz[2] });
		}
		return map;
	}

	private TimezoneOptionDto buildOption(String zoneId, String region, String name, boolean common) {
		TimezoneOptionDto dto = new TimezoneOptionDto();
		dto.setId(zoneId);
		dto.setRegion(region);
		dto.setName(name);
		dto.setUtcOffset(utcOffset(zoneId));
		dto.setOffsetLabel(offsetLabel(zoneId));
		dto.setLabel(name + " (" + offsetLabel(zoneId) + ")");
		dto.setCommon(common);
		return dto;
	}

	// ── SERVER UTC / CONVERSION ───────────────────────────────────────────────

	/** Returns server UTC time plus the same instant converted to a zone. */
	public Map<String, Object> getNow(String zone) {
		String safeZone = validTimezone(zone);
		Instant now = Instant.now();
		Map<String, Object> out = new HashMap<>();
		out.put("serverUtcTime", now.toString());
		out.put("convertedTime", convertInstant(now, safeZone));
		out.put("timezone", safeZone);
		out.put("utcOffset", utcOffset(safeZone));
		out.put("offsetLabel", offsetLabel(safeZone));
		return out;
	}

	private String convertInstant(Instant instant, String zone) {
		try {
			ZonedDateTime zdt = instant.atZone(ZoneId.of(zone));
			return zdt.format(DateTimeFormatter.ofPattern("yyyy-MM-dd'T'HH:mm:ssXXX'['VV']'"));
		} catch (Exception e) {
			return instant.toString();
		}
	}

	// ── OFFSET HELPERS ────────────────────────────────────────────────────────

	private String utcOffset(String zone) {
		try {
			ZoneOffset offset = ZoneId.of(zone).getRules().getOffset(Instant.now());
			return offset.getId(); // e.g. +05:30, Z
		} catch (Exception e) {
			return "+00:00";
		}
	}

	private String offsetLabel(String zone) {
		String offset = utcOffset(zone);
		if ("Z".equals(offset)) {
			return "GMT+0";
		}
		// +05:30 -> GMT+5:30
		String sign = offset.startsWith("-") ? "-" : "+";
		String rest = offset.startsWith("-") ? offset.substring(1) : offset.substring(1);
		String[] parts = rest.split(":");
		int h = Integer.parseInt(parts[0]);
		int m = parts.length > 1 ? Integer.parseInt(parts[1]) : 0;
		return "GMT" + sign + h + (m != 0 ? ":" + String.format("%02d", m) : "");
	}

	private String zoneLabel(String zone) {
		try {
			return friendlyZoneName(zone);
		} catch (Exception e) {
			return zone;
		}
	}

	/** Converts "America/New_York" -> "New York". */
	private String friendlyZoneName(String zone) {
		String cleaned = zone;
		if (cleaned.startsWith("Etc/") || cleaned.startsWith("GMT")) {
			return cleaned;
		}
		String[] parts = cleaned.split("/");
		String city = parts[parts.length - 1].replace("_", " ");
		return city;
	}

	// ── VALIDATION ────────────────────────────────────────────────────────────

	private String validTimezone(String zone) {
		if (zone == null || zone.trim().isEmpty()) {
			return TimezoneConstants.DEFAULT_TIMEZONE;
		}
		try {
			ZoneId.of(zone.trim());
			return zone.trim();
		} catch (Exception e) {
			return TimezoneConstants.DEFAULT_TIMEZONE;
		}
	}

	private String validDateFormat(String fmt) {
		if (fmt == null || !TimezoneConstants.SUPPORTED_DATE_FORMATS.contains(fmt)) {
			return TimezoneConstants.DEFAULT_DATE_FORMAT;
		}
		return fmt;
	}

	private String validTimeFormat(String fmt) {
		if (fmt == null || !TimezoneConstants.SUPPORTED_TIME_FORMATS.contains(fmt)) {
			return TimezoneConstants.DEFAULT_TIME_FORMAT;
		}
		return fmt;
	}

	private String validFirstDay(String day) {
		if (day == null || !TimezoneConstants.SUPPORTED_FIRST_DAYS.contains(day)) {
			return TimezoneConstants.DEFAULT_FIRST_DAY_OF_WEEK;
		}
		return day;
	}

	// ── RESOLUTION HELPERS (SINGLE SOURCE OF TRUTH) ───────────────────────────

	/**
	 * Returns the current user's/organization's configured IANA timezone ID
	 * from Global Time Zone Settings (falls back to TimezoneConstants.DEFAULT_TIMEZONE
	 * only when no preference is stored yet).
	 */
	public String getEffectiveTimezoneId() {
		TimezonePreferenceDto prefs = getPreferences();
		String tz = prefs != null ? prefs.getTimezone() : null;
		String extracted = extractValidZoneId(tz);
		return extracted != null ? extracted : TimezoneConstants.DEFAULT_TIMEZONE;
	}

	/**
	 * Extracts a valid IANA ZoneId string from values like "Asia/Kolkata" or
	 * "Asia/Kolkata (IST)". Returns null if blank or invalid.
	 */
	public String extractValidZoneId(String candidate) {
		if (candidate == null || candidate.trim().isEmpty()) {
			return null;
		}
		String cleaned = candidate.trim();
		int parenIdx = cleaned.indexOf(" (");
		if (parenIdx > 0) {
			cleaned = cleaned.substring(0, parenIdx).trim();
		}
		try {
			ZoneId.of(cleaned);
			return cleaned;
		} catch (Exception e) {
			return null;
		}
	}

	/**
	 * Resolves the effective IANA timezone ID: uses locationTimezone if valid,
	 * otherwise inherits the global preference from Global Time Zone Settings.
	 */
	public String resolveEffectiveTimezone(String locationTimezone) {
		String locTz = extractValidZoneId(locationTimezone);
		if (locTz != null) {
			return locTz;
		}
		return getEffectiveTimezoneId();
	}
}
