import { useState, useCallback } from "react";
import api from "./api";

export function useUploadManagement() {
  const [records, setRecords] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  const fetchAll = useCallback(async (module = "") => {
    setLoading(true);
    setError(null);
    try {
      const params = module ? { module } : {};
      const res = await api.get("/api/upload-management", { params });
      setRecords(res.data);
    } catch (e) {
      setError(e?.response?.data?.error || "Failed to fetch uploads");
    } finally {
      setLoading(false);
    }
  }, []);

  const uploadFile = useCallback(async (moduleName, file, onProgress) => {
    const formData = new FormData();
    formData.append("moduleName", moduleName);
    formData.append("file", file);
    const res = await api.post("/api/upload-management/upload", formData, {
      headers: { "Content-Type": "multipart/form-data" },
      onUploadProgress: (e) => {
        if (onProgress && e.total) {
          onProgress(Math.round((e.loaded * 100) / e.total));
        }
      },
    });
    return res.data;
  }, []);

  const downloadProcessed = useCallback(async (id, fileName) => {
    const res = await api.get(`/api/upload-management/${id}/download`, {
      responseType: "blob",
    });
    const url = window.URL.createObjectURL(new Blob([res.data]));
    const a = document.createElement("a");
    a.href = url;
    a.download = `processed_${fileName.replace(/\.csv$/, ".xlsx")}`;
    document.body.appendChild(a);
    a.click();
    a.remove();
    window.URL.revokeObjectURL(url);
  }, []);

  return { records, loading, error, fetchAll, uploadFile, downloadProcessed };
}
