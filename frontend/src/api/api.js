import axios from "axios";
import environment from "../config/environment";
import { clearAuthStorage, getAuthItem } from "../auth/authUtils";

const API = axios.create({
  baseURL: environment.backendUrl,  
});

API.interceptors.request.use((config) => {
  const token = getAuthItem("token");
  if (token && token.includes(".")) {
    config.headers.Authorization = `Bearer ${token}`;
  }

  const accountId = getAuthItem("accountId");
  if (accountId && accountId !== "null" && accountId !== "") {
    config.headers["X-Account-Id"] = accountId;
  }

  return config;
});

API.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response && error.response.status === 401) {
      clearAuthStorage();
      if (typeof window !== "undefined" && window.location.hash && !window.location.hash.includes("#/login")) {
        window.location.hash = "#/login";
      }
    }
    return Promise.reject(error);
  }
);

export default API;

