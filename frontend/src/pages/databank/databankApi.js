import API from "../../api/api";

export const databankApi = {
  create: (data) => API.post("/api/databank/create", data),
  getAll: () => API.get("/api/databank"),
  getById: (id) => API.get(`/api/databank/${id}`),
  delete: (id) => API.delete(`/api/databank/${id}`),

  getDocuments: (databankId) => API.get(`/api/databank/${databankId}/documents`),
  getDocument: (documentId) => API.get(`/api/databank/document/${documentId}`),
  updateDocument: (documentId, data) => API.put(`/api/databank/document/${documentId}`, data),
  scrapeDocument: (documentId) => API.post(`/api/databank/document/${documentId}/scrape`),
  scrapeAll: (databankId) => API.post(`/api/databank/${databankId}/scrape-all`),
  convertToLead: (documentId) => API.post(`/api/databank/document/${documentId}/convert-to-lead`),
};

export default databankApi;