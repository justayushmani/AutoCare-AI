import axios from "axios";
import api from "./api.js";

const DIRECT_BACKEND_URL = (import.meta.env.VITE_API_BASE_URL || "http://localhost:5000").replace(
  /\/+$/,
  ""
);

export const checkBackendRoot = async () => {
  const response = await axios.get(`${DIRECT_BACKEND_URL}/`, {
    timeout: 25000,
    withCredentials: false
  });
  return response.data;
};

export const checkKippsHealth = async () => {
  const response = await api.get("/api/health/kipps");
  return response.data;
};

export const checkWorkflowHealth = async () => {
  const response = await api.get("/api/health/workflow");
  return response.data;
};
