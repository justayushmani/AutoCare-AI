import api from "./api.js";

export const probeSessionSupport = async () => {
  const response = await api.get("/api/auth/session", { withCredentials: false });
  return response.data;
};

export const getSession = async () => {
  const response = await api.get("/api/auth/session", { withCredentials: true });
  return response.data;
};

export const login = async ({ username, password }) => {
  const response = await api.post(
    "/api/auth/login",
    { username, password },
    { withCredentials: true }
  );
  return response.data;
};

export const logout = async () => {
  const response = await api.post("/api/auth/logout", {}, { withCredentials: true });
  return response.data;
};
