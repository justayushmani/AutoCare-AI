import api from "./api.js";

export const listCustomers = async (params = {}) => {
  const response = await api.get("/api/customers", {
    params,
    withCredentials: true
  });
  return response.data;
};

export const getCustomerByPhone = async (phoneNumber) => {
  const response = await api.get("/api/customers/vehicle", {
    params: { phone_number: phoneNumber },
    withCredentials: true
  });
  return response.data;
};

export const createCustomer = async (payload) => {
  const response = await api.post("/api/customers", payload, {
    withCredentials: true
  });
  return response.data;
};

export const tagCustomer = async ({ phone_number, tag_name }) => {
  const response = await api.post(
    "/api/customers/tag",
    {
      phone_number,
      tag_name
    },
    { withCredentials: true }
  );
  return response.data;
};
