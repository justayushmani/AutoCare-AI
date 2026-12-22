import axios from "axios";

const API_BASE_URL = (import.meta.env.VITE_API_BASE_URL || "http://localhost:5000").replace(/\/+$/, "");

const api = axios.create({
  baseURL: API_BASE_URL,
  timeout: 15000,
  withCredentials: false,
  headers: {
    "Content-Type": "application/json"
  }
});

api.interceptors.response.use(
  (response) => response,
  (error) => {
    const status = error?.response?.status;
    const url = error?.config?.url || "";

    if (status === 401 && !url.includes("/api/auth/")) {
      window.dispatchEvent(new CustomEvent("autocare:unauthorized"));
    }

    return Promise.reject(error);
  }
);

export const getApiBaseUrl = () => API_BASE_URL;

export default api;
