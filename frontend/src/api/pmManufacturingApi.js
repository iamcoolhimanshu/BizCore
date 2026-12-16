import api from "./api";

export const pmManufacturingApi = {
  // Projects Master
  getProjects: (params) => api.get("/api/pm/projects", { params }),
  getAllProjects: () => api.get("/api/pm/projects/all"),
  getProjectById: (id) => api.get(`/api/pm/projects/${id}`),
  createProject: (data) => api.post("/api/pm/projects", data),
  updateProject: (id, data) => api.put(`/api/pm/projects/${id}`, data),
  convertFromLead: (leadId, data) => api.post(`/api/pm/projects/convert-from-lead/${leadId}`, data),
  attachExecutionTemplate: (projectId, templateId) =>
    api.post(`/api/pm/projects/${projectId}/attach-execution-template/${templateId}`),
  getDashboardMetrics: (projectId) => api.get(`/api/pm/projects/${projectId}/dashboard-metrics`),
  validateCompletion: (projectId) => api.get(`/api/pm/projects/${projectId}/validate-completion`),
  completeAndHandover: (projectId, data) =>
    api.post(`/api/pm/projects/${projectId}/complete-and-handover`, data),

  // Activities & WBS Tasks
  getActivities: (projectId) => api.get(`/api/pm/projects/${projectId}/execution/activities`),
  createActivity: (projectId, data) => api.post(`/api/pm/projects/${projectId}/execution/activities`, data),
  updateActivity: (projectId, activityId, data) =>
    api.put(`/api/pm/projects/${projectId}/execution/activities/${activityId}`, data),
  deleteActivity: (projectId, activityId) =>
    api.delete(`/api/pm/projects/${projectId}/execution/activities/${activityId}`),
  releaseStep: (projectId, activityId, data) =>
    api.post(`/api/pm/projects/${projectId}/execution/activities/${activityId}/release-step`, data || {}),
  closeActivity: (projectId, activityId, data) =>
    api.post(`/api/pm/projects/${projectId}/execution/activities/${activityId}/close-activity`, data || {}),

  getTasks: (projectId) => api.get(`/api/pm/projects/${projectId}/execution/tasks`),
  getTasksByActivity: (projectId, activityId) =>
    api.get(`/api/pm/projects/${projectId}/execution/activities/${activityId}/tasks`),
  createTask: (projectId, data) => api.post(`/api/pm/projects/${projectId}/execution/tasks`, data),
  updateTask: (projectId, taskId, data) =>
    api.put(`/api/pm/projects/${projectId}/execution/tasks/${taskId}`, data),
  deleteTask: (projectId, taskId) =>
    api.delete(`/api/pm/projects/${projectId}/execution/tasks/${taskId}`),
  closeTask: (projectId, taskId, data) =>
    api.post(`/api/pm/projects/${projectId}/execution/tasks/${taskId}/close-task`, data || {}),
  releaseTask: (projectId, taskId, data) =>
    api.post(`/api/pm/projects/${projectId}/execution/tasks/${taskId}/release`, data || {}),

  // Gantt & Timeline
  getGanttData: (projectId) => api.get(`/api/pm/projects/${projectId}/execution/gantt`),
  getTimelineData: (projectId) => api.get(`/api/pm/projects/${projectId}/execution/timeline`),

  // Engineering & Drawings
  getDrawings: (projectId) => api.get(`/api/pm/projects/${projectId}/engineering/drawings`),
  uploadDrawing: (projectId, formData) =>
    api.post(`/api/pm/projects/${projectId}/engineering/drawings/upload`, formData, {
      headers: { "Content-Type": "multipart/form-data" },
    }),
  createDrawing: (projectId, data) => api.post(`/api/pm/projects/${projectId}/engineering/drawings`, data),
  createDrawingRevision: (projectId, drawingId, data) => {
    if (data instanceof FormData) {
      return api.post(`/api/pm/projects/${projectId}/engineering/drawings/${drawingId}/create-revision`, data, {
        headers: { "Content-Type": "multipart/form-data" },
      });
    }
    return api.post(`/api/pm/projects/${projectId}/engineering/drawings/${drawingId}/create-revision`, data);
  },
  updateDrawingStatus: (projectId, drawingId, data) =>
    api.put(`/api/pm/projects/${projectId}/engineering/drawings/${drawingId}/status`, data),

  // Project BOM & Lines
  getBoms: (projectId) => api.get(`/api/pm/projects/${projectId}/bom`),
  getCurrentBom: (projectId) => api.get(`/api/pm/projects/${projectId}/bom/current`),
  createBom: (projectId, data) => api.post(`/api/pm/projects/${projectId}/bom`, data),
  createBomRevision: (projectId, bomId, data) =>
    api.post(`/api/pm/projects/${projectId}/bom/${bomId}/create-revision`, data),
  getBomLines: (projectId, bomId) => api.get(`/api/pm/projects/${projectId}/bom/${bomId}/lines`),
  addBomLine: (projectId, bomId, data) => api.post(`/api/pm/projects/${projectId}/bom/${bomId}/lines`, data),
  updateBomLine: (projectId, lineId, data) =>
    api.put(`/api/pm/projects/${projectId}/bom/lines/${lineId}`, data),
  deleteBomLine: (projectId, lineId) =>
    api.delete(`/api/pm/projects/${projectId}/bom/lines/${lineId}`),

  // Routing & Operations
  getRoutings: (projectId) => api.get(`/api/pm/projects/${projectId}/ops/routings`),
  createRouting: (projectId, data) => api.post(`/api/pm/projects/${projectId}/ops/routings`, data),
  getRoutingOperations: (projectId, routingId) =>
    api.get(`/api/pm/projects/${projectId}/ops/routings/${routingId}/operations`),
  getOperations: (projectId) => api.get(`/api/pm/projects/${projectId}/ops/operations`),
  addOperation: (projectId, routingId, data) =>
    api.post(`/api/pm/projects/${projectId}/ops/routings/${routingId}/operations`, data),
  updateOperation: (projectId, opId, data) =>
    api.put(`/api/pm/projects/${projectId}/ops/operations/${opId}`, data),

  // Materials & Ledger
  getMaterials: (projectId) => api.get(`/api/pm/projects/${projectId}/ops/materials`),
  addMaterial: (projectId, data) => api.post(`/api/pm/projects/${projectId}/ops/materials`, data),
  recordMaterialMovement: (projectId, materialId, data) =>
    api.post(`/api/pm/projects/${projectId}/ops/materials/${materialId}/movement`, data),

  // Quality Inspections
  getQualityInspections: (projectId) => api.get(`/api/pm/projects/${projectId}/ops/quality`),
  recordQualityInspection: (projectId, data) =>
    api.post(`/api/pm/projects/${projectId}/ops/quality`, data),

  // Costing & Budget
  getProjectCost: (projectId) => api.get(`/api/pm/projects/${projectId}/ops/costing`),
  updateProjectCost: (projectId, data) =>
    api.put(`/api/pm/projects/${projectId}/ops/costing`, data),

  // Milestones, Documents, Audit
  getMilestones: (projectId) => api.get(`/api/pm/projects/${projectId}/ops/milestones`),
  createMilestone: (projectId, data) => api.post(`/api/pm/projects/${projectId}/ops/milestones`, data),
  getDocuments: (projectId, category) =>
    api.get(`/api/pm/projects/${projectId}/ops/documents`, { params: { category } }),
  uploadDocument: (projectId, data) => {
    if (data instanceof FormData) {
      return api.post(`/api/pm/projects/${projectId}/ops/documents/upload`, data, {
        headers: { "Content-Type": "multipart/form-data" },
      });
    }
    return api.post(`/api/pm/projects/${projectId}/ops/documents`, data);
  },
  getAuditHistory: (projectId) => api.get(`/api/pm/projects/${projectId}/ops/audit`),

  // Templates lookup
  getActiveExecutionTemplates: () =>
    api.get("/api/pm/templates/search", { params: { type: "PROJECT_EXECUTION", status: "Active" } }),

  // ──────────────────────────────────────────────────────────────
  // Drawing Markup & Annotations (Pin Comments)
  // ──────────────────────────────────────────────────────────────
  getDrawingMarkups: (drawingId, revision) => {
    const params = revision != null ? { revision } : {};
    return api.get(`/api/pm-drawing-markups/by-drawing/${drawingId}`, { params });
  },
  getDrawingMarkupsByProject: (projectId) => api.get(`/api/pm-drawing-markups/by-project/${projectId}`),
  createDrawingMarkup: (drawingId, data) => api.post(`/api/pm-drawing-markups/drawing/${drawingId}`, data),
  updateMarkupStatus: (markupId, status, notes) =>
    api.put(`/api/pm-drawing-markups/${markupId}/status`, null, { params: { status, notes } }),
  getMarkupComments: (markupId) => api.get(`/api/pm-drawing-markups/${markupId}/comments`),
  addMarkupComment: (markupId, commentText, file) => {
    const fd = new FormData();
    fd.append("commentText", commentText);
    if (file) fd.append("file", file);
    return api.post(`/api/pm-drawing-markups/${markupId}/comments`, fd, {
      headers: { "Content-Type": "multipart/form-data" },
    });
  },
  deleteMarkup: (markupId) => api.delete(`/api/pm-drawing-markups/${markupId}`),

  // ──────────────────────────────────────────────────────────────
  // Manpower Tracking
  // ──────────────────────────────────────────────────────────────
  getManpower: (projectId, from, to) => {
    const params = {};
    if (from) params.from = from;
    if (to) params.to = to;
    return api.get(`/api/pm-manpower/project/${projectId}`, { params });
  },
  getManpowerByDate: (projectId, date) => api.get(`/api/pm-manpower/project/${projectId}/date`, { params: { date } }),
  getManpowerSummary: (projectId, from, to) => {
    const params = {};
    if (from) params.from = from;
    if (to) params.to = to;
    return api.get(`/api/pm-manpower/project/${projectId}/summary`, { params });
  },
  createManpowerEntry: (projectId, data) => api.post(`/api/pm-manpower/project/${projectId}`, data),
  createManpowerBulk: (projectId, data) => api.post(`/api/pm-manpower/project/${projectId}/bulk`, data),
  updateManpowerEntry: (id, data) => api.put(`/api/pm-manpower/${id}`, data),
  deleteManpowerEntry: (id) => api.delete(`/api/pm-manpower/${id}`),

  // ──────────────────────────────────────────────────────────────
  // Progress & Weighted Calculation
  // ──────────────────────────────────────────────────────────────
  getProjectProgress: (projectId) => api.get(`/api/pm-progress/project/${projectId}`),
  getActivityProgressList: (projectId) => api.get(`/api/pm-progress/project/${projectId}/activities`),
  getBoqProgressList: (projectId) => api.get(`/api/pm-progress/project/${projectId}/boq`),

  // ──────────────────────────────────────────────────────────────
  // Reports & Export (Real XLSX via Apache POI)
  // ──────────────────────────────────────────────────────────────
  exportProgressReport: (projectId) =>
    api.get(`/api/pm-reports/project/${projectId}/progress/excel`, { responseType: "blob" }),
  exportManpowerReport: (projectId, from, to) => {
    const params = {};
    if (from) params.from = from;
    if (to) params.to = to;
    return api.get(`/api/pm-reports/project/${projectId}/manpower/excel`, { params, responseType: "blob" });
  },
  exportBoqReport: (projectId) => api.get(`/api/pm-reports/project/${projectId}/boq/excel`, { responseType: "blob" }),
  exportRfiReport: (projectId, status) => {
    const params = {};
    if (status) params.status = status;
    return api.get(`/api/pm-reports/project/${projectId}/rfi/excel`, { params, responseType: "blob" });
  },
  exportSnagReport: (projectId, status, severity) => {
    const params = {};
    if (status) params.status = status;
    if (severity) params.severity = severity;
    return api.get(`/api/pm-reports/project/${projectId}/snag/excel`, { params, responseType: "blob" });
  },
  exportMarkupReport: (projectId) => api.get(`/api/pm-reports/project/${projectId}/markup/excel`, { responseType: "blob" }),
};

export default pmManufacturingApi;
