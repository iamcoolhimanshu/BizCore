import axios from "axios";
import environment from "../config/environment";

// Token-less axios instance for public career endpoints.
// Public pages must never send the CRM bearer token or account header.
const publicApi = axios.create({
  baseURL: environment.backendUrl,
});

export default publicApi;
