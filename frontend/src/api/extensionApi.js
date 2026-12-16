/**
 * extensionApi.js
 * All HTTP calls for the Dynamic Form Extension Engine.
 * Mirrors the backend endpoints in FormExtensionController.
 */
import API from "./api"; // existing axios instance with auth interceptor

// ─── Form Metadata ────────────────────────────────────────────────────────────

/** Fetch full form metadata (sections + fields + options + visibility rules) for a module. */
export const getFormMeta = (module) =>
  API.get(`/extension/meta/${module}`).then((r) => r.data);

// ─── Field Definitions ────────────────────────────────────────────────────────

export const getFields = (module) =>
  API.get(`/extension/fields/${module}`).then((r) => r.data);

export const createField = (payload) =>
  API.post("/extension/field/create", payload).then((r) => r.data);

export const updateField = (id, payload) =>
  API.put(`/extension/field/update/${id}`, payload).then((r) => r.data);

export const deleteField = (id) =>
  API.delete(`/extension/field/delete/${id}`);

// ─── Layout ───────────────────────────────────────────────────────────────────

export const getLayout = (module) =>
  API.get(`/extension/layout/${module}`).then((r) => r.data);

export const saveLayout = (payload) =>
  API.post("/extension/layout/save", payload).then((r) => r.data);

export const updateLayout = (id, payload) =>
  API.put(`/extension/layout/update/${id}`, payload).then((r) => r.data);

// ─── Dynamic Data ─────────────────────────────────────────────────────────────

/** Save dynamic field values for a record. */
export const saveExtensionData = (moduleName, recordId, fieldValues) =>
  API.post("/extension/data/save", { moduleName, recordId, fieldValues }).then((r) => r.data);

/** Get dynamic field values for a record. Returns { fieldKey: value, ... } */
export const getExtensionData = (module, recordId) =>
  API.get(`/extension/data/${module}/${recordId}`).then((r) => r.data);

/** Delete all dynamic data for a record (call on record delete). */
export const deleteExtensionData = (module, recordId) =>
  API.delete(`/extension/data/${module}/${recordId}`);

// ─── Dropdowns ────────────────────────────────────────────────────────────────

export const getDropdownOptions = (masterCode) =>
  API.get(`/extension/dropdown/${masterCode}`).then((r) => r.data);

export const saveDropdownOptions = (masterCode, options) =>
  API.post(`/extension/dropdown/${masterCode}`, options).then((r) => r.data);

// ─── Visibility Rules ─────────────────────────────────────────────────────────

export const getVisibilityRules = (module) =>
  API.get(`/extension/visibility/${module}`).then((r) => r.data);

export const saveVisibilityRule = (payload) =>
  API.post("/extension/visibility/save", payload).then((r) => r.data);

// ─── Validation ───────────────────────────────────────────────────────────────

/** Server-side validate without saving. Returns { valid, errors? }. */
export const validateExtensionData = (module, fieldValues) =>
  API.post(`/extension/validate/${module}`, fieldValues).then((r) => r.data);

// ─── Audit Log ────────────────────────────────────────────────────────────────

export const getAuditLog = (module, recordId) =>
  API.get(`/extension/audit/${module}/${recordId}`).then((r) => r.data);

// ─── Leads/Deals combined endpoints ──────────────────────────────────────────

export const getLeadWithExtension = (id) =>
  API.get(`/leads-extension/${id}`).then((r) => r.data);

export const createLeadWithExtension = (payload) =>
  API.post("/leads-extension", payload).then((r) => r.data);

export const updateLeadWithExtension = (id, payload) =>
  API.put(`/leads-extension/${id}`, payload).then((r) => r.data);

export const getDealExtensionData = (dealId) =>
  API.get(`/deals-extension/${dealId}/data`).then((r) => r.data);

export const saveDealExtensionData = (recordId, fieldValues) =>
  API.post("/deals-extension/data/save", { moduleName: "DEALS", recordId, fieldValues }).then(
    (r) => r.data
  );
