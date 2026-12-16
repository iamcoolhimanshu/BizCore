import { COMMON_TIMEZONES, FALLBACK_TIMEZONE_IDS, TIMEZONE_FLAGS, ZONE_FLAG_FALLBACK, REGION_CODE_MAP } from "../constants/timezones";
import { DEFAULT_PREFERENCE, STORAGE_KEY } from "../models/TimezonePreference";

/** The browser's detected timezone (IANA id). */
export function getBrowserTimeZone() {
  try {
    const tz = Intl.DateTimeFormat().resolvedOptions().timeZone;
    return tz || DEFAULT_PREFERENCE.timezone;
  } catch {
    return DEFAULT_PREFERENCE.timezone;
  }
}

/** All IANA timezones supported by the runtime (with a static fallback list). */
export function getAllTimeZoneIds() {
  try {
    if (typeof Intl.supportedValuesOf === "function") {
      const zones = Intl.supportedValuesOf("timeZone");
      if (zones && zones.length > 0) return zones;
    }
  } catch { /* fall through */ }
  return [...new Set(FALLBACK_TIMEZONE_IDS)];
}

/** Curated common timezones list. */
export function getCommonTimeZones() {
  return COMMON_TIMEZONES;
}

export function isCommonTimeZone(zoneId) {
  return COMMON_TIMEZONES.some((t) => t.id === zoneId);
}

export function getZoneFlag(zoneId) {
  return TIMEZONE_FLAGS[zoneId] || ZONE_FLAG_FALLBACK;
}

/** Compact "IN Kolkata" style label for a zone, e.g. Asia/Kolkata -> IN Kolkata. */
export function getZoneShortLabel(zoneId) {
  if (!zoneId) return "";
  const code = REGION_CODE_MAP[zoneId];
  const name = getZoneName(zoneId);
  if (code === "UTC" || zoneId === "UTC" || zoneId === "GMT") return name === zoneId ? zoneId : `${code} ${name}`;
  return code ? `${code} ${name}` : name;
}

/** Human-friendly zone name, e.g. America/New_York -> New York. */
export function getZoneName(zoneId) {
  if (!zoneId) return "";
  if (zoneId === "Etc/UTC" || zoneId === "UTC" || zoneId === "GMT") return zoneId;
  const parts = zoneId.split("/");
  const city = parts[parts.length - 1].replace(/_/g, " ");
  return city;
}

function getZoneOffsetMinutes(zoneId) {
  try {
    const now = new Date();
    const utcTime = Date.UTC(
      now.getFullYear(), now.getMonth(), now.getDate(),
      now.getHours(), now.getMinutes(), now.getSeconds()
    );
    const parts = new Intl.DateTimeFormat("en-US", {
      timeZone: zoneId, hour12: false,
      year: "numeric", month: "2-digit", day: "2-digit",
      hour: "2-digit", minute: "2-digit", second: "2-digit",
    }).formatToParts(now);
    const p = {};
    parts.forEach((x) => { p[x.type] = parseInt(x.value, 10); });
    if (p.hour === 24) p.hour = 0;
    const zoneTime = Date.UTC(p.year, p.month - 1, p.day, p.hour, p.minute, p.second);
    return Math.round((zoneTime - utcTime) / 60000);
  } catch {
    return 0;
  }
}

/** UTC offset for a zone, e.g. "+05:30" / "-04:00". */
export function getUtcOffset(zoneId) {
  const mins = getZoneOffsetMinutes(zoneId);
  const sign = mins >= 0 ? "+" : "-";
  const abs = Math.abs(mins);
  const h = String(Math.floor(abs / 60)).padStart(2, "0");
  const m = String(abs % 60).padStart(2, "0");
  return `${sign}${h}:${m}`;
}

/** Offset label for a zone, e.g. "GMT+5:30" / "GMT-4". */
export function getOffsetLabel(zoneId) {
  const mins = getZoneOffsetMinutes(zoneId);
  const sign = mins >= 0 ? "+" : "-";
  const abs = Math.abs(mins);
  const h = Math.floor(abs / 60);
  const m = abs % 60;
  return `GMT${sign}${h}${m ? ":" + String(m).padStart(2, "0") : ""}`;
}

/** Format time in a zone. timeFormat: "12" (12-hour) or "24" (24-hour). */
export function formatTime(now, zoneId, timeFormat) {
  try {
    return new Intl.DateTimeFormat("en-US", {
      timeZone: zoneId,
      hour: "2-digit", minute: "2-digit", second: "2-digit",
      hour12: String(timeFormat) !== "24",
    }).format(now);
  } catch {
    return "--:--:--";
  }
}

/** Format time without seconds in a zone. */
export function formatTimeNoSeconds(now, zoneId, timeFormat) {
  try {
    return new Intl.DateTimeFormat("en-US", {
      timeZone: zoneId,
      hour: "2-digit", minute: "2-digit",
      hour12: String(timeFormat) !== "24",
    }).format(now);
  } catch {
    return "--:--";
  }
}

/** Format a date in a zone using tokenized format strings (dd/MM/yyyy/MMM/MMMM/EEE/EEEE). */
export function formatDate(now, zoneId, dateFormat) {
  try {
    const numeric = new Intl.DateTimeFormat("en-US", {
      timeZone: zoneId, year: "numeric", month: "2-digit", day: "2-digit",
    }).formatToParts(now);
    const named = new Intl.DateTimeFormat("en-US", {
      timeZone: zoneId, weekday: "long", month: "long",
    }).formatToParts(now);

    const p = { year: "", MM: "", dd: "", MMMM: "", MMM: "", EEEE: "", EEE: "" };
    numeric.forEach((x) => {
      if (x.type === "year") p.year = x.value;
      if (x.type === "month") p.MM = x.value;
      if (x.type === "day") p.dd = x.value;
    });
    named.forEach((x) => {
      if (x.type === "weekday") { p.EEEE = x.value; p.EEE = x.value.slice(0, 3); }
      if (x.type === "month") { p.MMMM = x.value; p.MMM = x.value.slice(0, 3); }
    });

    return String(dateFormat || DEFAULT_PREFERENCE.dateFormat)
      .replace("EEEE", p.EEEE)
      .replace("MMMM", p.MMMM)
      .replace("yyyy", p.year)
      .replace("MMM", p.MMM)
      .replace("EEEE", p.EEEE)
      .replace("EEE", p.EEE)
      .replace("MM", p.MM)
      .replace("dd", p.dd);
  } catch {
    return "--";
  }
}

/** Full formatted date/time string (for previews and tooltips). */
export function formatDateTime(now, zoneId, dateFormat, timeFormat) {
  return `${formatDate(now, zoneId, dateFormat)} ${formatTime(now, zoneId, timeFormat)}`;
}

/** A long date string e.g. "Wednesday, 13 August 2026". */
export function formatLongDate(now, zoneId) {
  try {
    return new Intl.DateTimeFormat("en-US", {
      timeZone: zoneId, weekday: "long", day: "numeric", month: "long", year: "numeric",
    }).format(now);
  } catch {
    return "--";
  }
}

/** Today's weekday number in a zone (0 = Sunday ... 6 = Saturday). */
export function getWeekdayInZone(now, zoneId) {
  try {
    return new Intl.DateTimeFormat("en-US", { timeZone: zoneId, weekday: "long" })
      .format(now);
  } catch {
    return "Monday";
  }
}

export const WEEKDAY_NAMES = ["Sunday", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"];

// ── storage helpers ───────────────────────────────────────────────────────────

export function loadPreferenceFromStorage() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw);
      if (parsed && typeof parsed === "object") return parsed;
    }
  } catch { /* ignore */ }
  return null;
}

export function savePreferenceToStorage(pref) {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(pref));
  } catch { /* ignore */ }
}

/** Build a merged preference from server + storage + browser defaults. */
export function resolvePreference(serverPref, storagePref) {
  const base = storagePref || {};
  const merged = {
    ...DEFAULT_PREFERENCE,
    ...base,
    ...(serverPref || {}),
  };
  if (!merged.timezone) merged.timezone = getBrowserTimeZone();
  if (!merged.offsetLabel) merged.offsetLabel = getOffsetLabel(merged.timezone);
  if (!merged.utcOffset) merged.utcOffset = getUtcOffset(merged.timezone);
  return merged;
}

export function prefChangedEventName() {
  return "timezonePrefsChanged";
}

export function notifyPreferenceChanged() {
  window.dispatchEvent(new Event("timezonePrefsChanged"));
}
