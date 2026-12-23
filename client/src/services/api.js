import axios from "axios";

const configuredBaseUrl = (import.meta.env.VITE_API_BASE_URL || "http://localhost:5000").replace(/\/+$/, "");

// On Netlify, route Render API traffic through Netlify's same-origin /api/* proxy
// so browsers treat HTTP-only session cookies as first-party (not blocked as third-party).
const isNetlifyHost =
  typeof window !== "undefined" && window.location.hostname.endsWith(".netlify.app");

const API_BASE_URL =
  isNetlifyHost &&
  (!import.meta.env.VITE_API_BASE_URL ||
    configuredBaseUrl === "https://autocare-ai-1.onrender.com")
    ? ""
    : configuredBaseUrl;

const api = axios.create({
  baseURL: API_BASE_URL,
  timeout: 25000,
  withCredentials: true,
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

export const getApiBaseUrl = () => API_BASE_URL || window.location.origin;

export default api;
