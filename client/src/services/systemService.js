import api from "./api.js";

export const checkBackendRoot = async () => {
  const response = await api.get("/");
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
