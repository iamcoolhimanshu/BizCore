import api from "../../api/api";

/**
 * API service for the Time Zone module.
 * All endpoints live under /api/timezone.
 */
export const timezoneService = {
  /** Get the current user's timezone preferences. */
  getPreferences: () => api.get("/api/timezone/preferences").then((r) => r.data),

  /** Save / update the current user's timezone preferences. */
  savePreferences: (prefs) => api.post("/api/timezone/preferences", prefs).then((r) => r.data),

  /** List supported timezones. Pass common=true for the curated list only. */
  getZones: (common = false) => api.get("/api/timezone/zones", { params: { common } }).then((r) => r.data),

  /** Server-side UTC reference + the same instant in a zone. */
  getNow: (zone) => api.get("/api/timezone/now", { params: { zone } }).then((r) => r.data),
};

export default timezoneService;
