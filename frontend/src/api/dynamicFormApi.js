import API from "./api";

// ─── Dashboard & Extension Management ───────────────────────────────────────

export const getDashboardStats = async () => {
  const res = await API.get("/api/dynamic-form/extensions/stats");
  return res.data;
};

export const getExtensions = async (params = {}) => {
  const res = await API.get("/api/dynamic-form/extensions", { params });
  return res.data;
};

export const getExtensionById = async (id) => {
  const res = await API.get(`/api/dynamic-form/extensions/${id}`);
  return res.data;
};

export const createExtension = async (payload) => {
  const res = await API.post("/api/dynamic-form/extensions", payload);
  return res.data;
};

export const updateExtension = async (id, payload) => {
  const res = await API.put(`/api/dynamic-form/extensions/${id}`, payload);
  return res.data;
};

export const deleteExtension = async (id) => {
  const res = await API.delete(`/api/dynamic-form/extensions/${id}`);
  return res.data;
};

export const cloneExtension = async (id) => {
  const res = await API.post(`/api/dynamic-form/extensions/${id}/clone`);
  return res.data;
};

export const validateExtension = async (id) => {
  const res = await API.post(`/api/dynamic-form/extensions/${id}/validate`);
  return res.data;
};

export const publishExtension = async (id) => {
  const res = await API.post(`/api/dynamic-form/extensions/${id}/publish`);
  return res.data;
};

export const unpublishExtension = async (id) => {
  const res = await API.post(`/api/dynamic-form/extensions/${id}/unpublish`);
  return res.data;
};

export const getVersions = async (id) => {
  const res = await API.get(`/api/dynamic-form/extensions/${id}/versions`);
  return res.data;
};

export const rollbackVersion = async (id, versionId) => {
  const res = await API.post(`/api/dynamic-form/extensions/${id}/rollback/${versionId}`);
  return res.data;
};

export const getAuditLogs = async (id) => {
  const res = await API.get(`/api/dynamic-form/extensions/${id}/audit`);
  return res.data;
};

// ─── Module Discovery & Assets ──────────────────────────────────────────────

export const getAvailableModules = async () => {
  const res = await API.get("/api/dynamic-form/modules");
  return res.data;
};

export const uploadDynamicFile = async (file, moduleName = "dynamic") => {
  const formData = new FormData();
  formData.append("file", file);
  formData.append("module", moduleName);
  const res = await API.post("/api/dynamic-form/upload", formData, {
    headers: { "Content-Type": "multipart/form-data" },
  });
  return res.data;
};

// ─── Runtime Integration for Existing Forms ─────────────────────────────────

export const getRuntimeSchema = async (module, entity, recordId = null) => {
  const url = recordId
    ? `/api/dynamic-form/runtime/${encodeURIComponent(module)}/${encodeURIComponent(entity)}/${encodeURIComponent(recordId)}`
    : `/api/dynamic-form/runtime/${encodeURIComponent(module)}/${encodeURIComponent(entity)}`;
  const res = await API.get(url);
  return res.data;
};

export const saveRuntimeValues = async (module, entity, recordId, values) => {
  const res = await API.post(
    `/api/dynamic-form/runtime/${encodeURIComponent(module)}/${encodeURIComponent(entity)}/${encodeURIComponent(recordId)}/values`,
    values
  );
  return res.data;
};

export const updateRuntimeValues = async (module, entity, recordId, values) => {
  const res = await API.put(
    `/api/dynamic-form/runtime/${encodeURIComponent(module)}/${encodeURIComponent(entity)}/${encodeURIComponent(recordId)}/values`,
    values
  );
  return res.data;
};

export const deleteRuntimeValues = async (module, entity, recordId) => {
  const res = await API.delete(
    `/api/dynamic-form/runtime/${encodeURIComponent(module)}/${encodeURIComponent(entity)}/${encodeURIComponent(recordId)}/values`
  );
  return res.data;
};
