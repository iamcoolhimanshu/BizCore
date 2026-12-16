import api from "./api";

const pmLeadApi = {
  /**
   * Check if a lead is eligible for Project Management Template attachment (MFG Type = PROJECT)
   */
  checkLeadEligibility: async (leadId) => {
    const res = await api.get(`/api/pm/templates/lead-eligibility/${leadId}`);
    return res.data;
  },

  /**
   * Get eligible active Pre-Sales templates for a lead
   */
  getEligibleTemplates: async (leadId) => {
    const res = await api.get(`/api/pm/templates/eligible-for-lead/${leadId}`);
    return res.data;
  },

  /**
   * Get current active attachment for a lead
   */
  getLeadAttachment: async (leadId) => {
    const res = await api.get(`/api/pm/templates/lead-attachment/${leadId}`);
    return res.data;
  },

  /**
   * Get attachment details including full template activity & task breakdown
   */
  getLeadAttachmentDetails: async (leadId) => {
    const res = await api.get(`/api/pm/templates/lead-attachment/${leadId}/details`);
    return res.data;
  },

  /**
   * Attach a selected template to a lead
   */
  attachTemplateToLead: async (payload) => {
    const res = await api.post("/api/pm/templates/attach-to-lead", payload);
    return res.data;
  },
};

export default pmLeadApi;
