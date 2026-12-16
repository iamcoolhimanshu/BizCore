import api from "./api";
import axios from "axios";
import environment from "../config/environment";

const BASE_URL = "/api/lead-collaboration";
const PUBLIC_BASE_URL = `${environment.backendUrl}/api/public/lead-collaboration`;

const leadCollaborationApi = {
  // ─── CRM Sales Rep Management Endpoints ───
  getAllWorkspaces: async () => {
    const res = await api.get(`${BASE_URL}/workspaces`);
    return res.data;
  },

  getDashboardSummary: async () => {
    const res = await api.get(`${BASE_URL}/dashboard-summary`);
    return res.data;
  },

  getWorkspaceById: async (id) => {
    const res = await api.get(`${BASE_URL}/workspaces/${id}`);
    return res.data;
  },

  getWorkspaceByLeadId: async (leadId) => {
    const res = await api.get(`${BASE_URL}/by-lead/${leadId}`);
    return res.data;
  },

  toggleLeadCollaboration: async (leadId, leadDetails) => {
    const res = await api.post(`${BASE_URL}/toggle-lead/${leadId}`, leadDetails);
    return res.data;
  },

  createWorkspace: async (workspaceData) => {
    const res = await api.post(`${BASE_URL}/workspaces`, workspaceData);
    return res.data;
  },

  updateWorkspace: async (id, workspaceData) => {
    const res = await api.put(`${BASE_URL}/workspaces/${id}`, workspaceData);
    return res.data;
  },

  deleteWorkspace: async (id) => {
    const res = await api.delete(`${BASE_URL}/workspaces/${id}`);
    return res.data;
  },

  getSharedInfoList: async (workspaceId) => {
    const res = await api.get(`${BASE_URL}/workspaces/${workspaceId}/shared-info`);
    return res.data;
  },

  updateSharedInfoVisibility: async (workspaceId, fieldKey, visibility, fieldValue) => {
    const res = await api.post(`${BASE_URL}/workspaces/${workspaceId}/shared-info`, {
      fieldKey,
      visibility,
      fieldValue,
    });
    return res.data;
  },

  getDocuments: async (workspaceId) => {
    const res = await api.get(`${BASE_URL}/workspaces/${workspaceId}/documents`);
    return res.data;
  },

  addDocument: async (workspaceId, docData) => {
    const res = await api.post(`${BASE_URL}/workspaces/${workspaceId}/documents`, docData);
    return res.data;
  },

  uploadDocument: async (workspaceId, formData) => {
    const res = await api.post(`${BASE_URL}/workspaces/${workspaceId}/documents/upload`, formData, {
      headers: { "Content-Type": "multipart/form-data" },
    });
    return res.data;
  },

  getDocumentDownloadUrl: (docId) => `${environment.backendUrl}${BASE_URL}/documents/${docId}/download`,
  getDocumentViewUrl: (docId) => `${environment.backendUrl}${BASE_URL}/documents/${docId}/view`,
  getPublicDocumentDownloadUrl: (token, docId, userEmail) => `${PUBLIC_BASE_URL}/portal/${token}/documents/${docId}/download?userEmail=${encodeURIComponent(userEmail || "")}`,
  getPublicDocumentViewUrl: (token, docId, userEmail) => `${PUBLIC_BASE_URL}/portal/${token}/documents/${docId}/view?userEmail=${encodeURIComponent(userEmail || "")}`,

  updateDocumentVisibility: async (docId, visibility) => {
    const res = await api.put(`${BASE_URL}/documents/${docId}/visibility`, { visibility });
    return res.data;
  },

  deleteDocument: async (docId) => {
    const res = await api.delete(`${BASE_URL}/documents/${docId}`);
    return res.data;
  },

  getMeetings: async (workspaceId) => {
    const res = await api.get(`${BASE_URL}/workspaces/${workspaceId}/meetings`);
    return res.data;
  },

  addMeeting: async (workspaceId, meetingData) => {
    const res = await api.post(`${BASE_URL}/workspaces/${workspaceId}/meetings`, meetingData);
    return res.data;
  },

  respondMeetingReschedule: async (workspaceId, meetingId, decision) => {
    const res = await api.post(`${BASE_URL}/workspaces/${workspaceId}/meetings/${meetingId}/respond-reschedule`, { decision });
    return res.data;
  },

  getWorkspaceUsers: async (workspaceId) => {
    const res = await api.get(`${BASE_URL}/workspaces/${workspaceId}/users`);
    return res.data;
  },

  addCustomerUser: async (workspaceId, userData) => {
    const res = await api.post(`${BASE_URL}/workspaces/${workspaceId}/users`, userData);
    return res.data;
  },

  getWorkspaceIntelligence: async (workspaceId) => {
    const res = await api.get(`${BASE_URL}/workspaces/${workspaceId}/intelligence`);
    return res.data;
  },

  getActivities: async (params) => {
    const res = await api.get(`${BASE_URL}/activities`, { params });
    return res.data;
  },

  getActivityCounters: async (workspaceId) => {
    const res = await api.get(`${BASE_URL}/activity-counters`, { params: { workspaceId } });
    return res.data;
  },

  getRecommendedActions: async (workspaceId) => {
    const res = await api.get(`${BASE_URL}/workspaces/${workspaceId}/recommended-actions`);
    return res.data;
  },

  getBuyingCommittee: async (workspaceId) => {
    const res = await api.get(`${BASE_URL}/workspaces/${workspaceId}/buying-committee`);
    return res.data;
  },

  // ─── Public Customer Portal Endpoints ───
  getPublicWorkspaceInfo: async (token) => {
    const res = await axios.get(`${PUBLIC_BASE_URL}/workspace-info/${token}`);
    return res.data;
  },

  requestOtp: async (workspaceToken, identifier) => {
    const res = await axios.post(`${PUBLIC_BASE_URL}/auth/request-otp`, { workspaceToken, identifier });
    return res.data;
  },

  verifyOtp: async (workspaceToken, identifier, otp) => {
    const res = await axios.post(`${PUBLIC_BASE_URL}/auth/verify-otp`, { workspaceToken, identifier, otp });
    return res.data;
  },

  getPublicPortalData: async (token) => {
    const res = await axios.get(`${PUBLIC_BASE_URL}/portal/${token}`);
    return res.data;
  },

  logDocumentAccess: async (token, docId, userEmail, accessType) => {
    const res = await axios.post(`${PUBLIC_BASE_URL}/portal/${token}/documents/${docId}/log-access`, { userEmail, accessType });
    return res.data;
  },

  requestMeetingReschedule: async (token, meetingId, requestedNewTime, reason, userName) => {
    const res = await axios.post(`${PUBLIC_BASE_URL}/portal/${token}/meetings/${meetingId}/reschedule`, {
      requestedNewTime,
      reason,
      userName,
    });
    return res.data;
  },

  registerCustomerStakeholder: async (token, userData) => {
    const res = await axios.post(`${PUBLIC_BASE_URL}/portal/${token}/register-stakeholder`, userData);
    return res.data;
  },
};

export default leadCollaborationApi;
