import api from "./api.js";

export const listContacts = async (params = {}) => {
  const response = await api.get("/api/contacts", {
    params,
    withCredentials: true
  });
  return response.data;
};

export const getContactByPhone = async (phone) => {
  const response = await api.get(`/api/contacts/${encodeURIComponent(phone)}`);
  return response.data;
};

export const createContact = async (payload) => {
  const response = await api.post("/api/contacts", payload);
  return response.data;
};

export const updateContact = async (id, payload) => {
  const response = await api.patch(`/api/contacts/${encodeURIComponent(id)}`, payload);
  return response.data;
};
