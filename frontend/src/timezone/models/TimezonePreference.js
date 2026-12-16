/**
 * TimeZone preference model — mirrors backend TimezonePreferenceDto.
 */
export const DEFAULT_PREFERENCE = {
  userId: null,
  timezone: "Asia/Kolkata",
  dateFormat: "dd-MM-yyyy",
  timeFormat: "12",
  firstDayOfWeek: "monday",
  timezoneLabel: "Kolkata",
  utcOffset: "+05:30",
  offsetLabel: "GMT+5:30",
  serverUtcTime: null,
  convertedTime: null,
};

export function normalizePreference(raw) {
  if (!raw || typeof raw !== "object") return { ...DEFAULT_PREFERENCE };
  return {
    userId: raw.userId ?? DEFAULT_PREFERENCE.userId,
    timezone: raw.timezone || DEFAULT_PREFERENCE.timezone,
    dateFormat: raw.dateFormat || DEFAULT_PREFERENCE.dateFormat,
    timeFormat: raw.timeFormat || DEFAULT_PREFERENCE.timeFormat,
    firstDayOfWeek: raw.firstDayOfWeek || DEFAULT_PREFERENCE.firstDayOfWeek,
    timezoneLabel: raw.timezoneLabel || "",
    utcOffset: raw.utcOffset || "",
    offsetLabel: raw.offsetLabel || "",
    serverUtcTime: raw.serverUtcTime || null,
    convertedTime: raw.convertedTime || null,
  };
}

export const STORAGE_KEY = "surecrm_timezone_preferences";
