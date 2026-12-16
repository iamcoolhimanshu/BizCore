import dropdownData from "./bizcoreDropdowns.json";

const toKey = (typeCode = "") => String(typeCode).trim().toUpperCase();

/**
 * Returns full normalized option objects [{ label, value, code }] for a dropdown key
 * directly from the centralized frontend JSON (no backend lookup API calls).
 */
export function getDropdownOptions(typeCode) {
  const key = toKey(typeCode);
  const raw = dropdownData[key];
  if (!Array.isArray(raw)) return [];
  return raw.map((item) =>
    typeof item === "string"
      ? { label: item, value: item, code: item.toLowerCase().replace(/[^a-z0-9]+/g, "_") }
      : { label: item.label ?? item.value, value: item.value ?? item.label, code: item.code ?? String(item.value || "").toLowerCase() }
  );
}

/**
 * Returns plain string values array for a dropdown key from bizcoreDropdowns.json.
 */
export function getDropdownValues(typeCode) {
  return getDropdownOptions(typeCode).map((o) => o.value);
}

/**
 * Synchronous dropdown map builder matching legacy destructured API:
 *   const { getValues, getLookup, loading } = getDropdowns();
 */
export function getDropdowns() {
  return {
    getLookup: (typeCode) => getDropdownOptions(typeCode),
    getValues: (typeCode) => getDropdownValues(typeCode),
    loading: false,
  };
}

/**
 * Returns [{ label, value, code }] of countries from bizcoreDropdowns.json.
 */
export function getCountries() {
  return getDropdownOptions("COUNTRY");
}

/**
 * Resolves state/province list for a selected country (by name or code) from bizcoreDropdowns.json.
 */
export function getStatesByCountry(countryNameOrCode) {
  if (!countryNameOrCode) return [];
  const rawStr = typeof countryNameOrCode === "object"
    ? (countryNameOrCode.code || countryNameOrCode.value || countryNameOrCode.label || "")
    : String(countryNameOrCode);
  const normalized = rawStr.trim().toLowerCase().replace(/[^a-z0-9]+/g, "_");
  const statesMap = dropdownData.STATES_BY_COUNTRY || {};

  // Match exact code key, or match country entry code/name
  let list = statesMap[normalized];
  if (!list) {
    const matchedCountry = (dropdownData.COUNTRY || []).find(
      (c) =>
        String(c.code).toLowerCase() === normalized ||
        String(c.value).toLowerCase() === rawStr.trim().toLowerCase() ||
        String(c.label).toLowerCase() === rawStr.trim().toLowerCase()
    );
    if (matchedCountry) list = statesMap[matchedCountry.code];
  }
  return Array.isArray(list) ? list : getDropdownValues("STATE");
}

/**
 * Resolves city list for a selected state/province from bizcoreDropdowns.json.
 */
export function getCitiesByState(stateName) {
  if (!stateName) return [];
  const rawStr = typeof stateName === "object"
    ? (stateName.value || stateName.label || "")
    : String(stateName);
  const trimmed = rawStr.trim();
  const citiesMap = dropdownData.CITIES_BY_STATE || {};
  if (Array.isArray(citiesMap[trimmed])) return citiesMap[trimmed];
  const ciKey = Object.keys(citiesMap).find((k) => k.toLowerCase() === trimmed.toLowerCase());
  return ciKey ? citiesMap[ciKey] : getDropdownValues("CITY");
}

export default dropdownData;
