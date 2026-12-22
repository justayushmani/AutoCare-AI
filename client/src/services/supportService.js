import api from "./api.js";

export const getSupportRequests = async () => {
  const response = await api.get("/api/support", {
    withCredentials: true
  });
  return response.data;
};

export const createSupportEscalation = async ({
  phone_number,
  customer_name,
  reason,
  conversation_summary,
  priority
}) => {
  const response = await api.post(
    "/api/support/escalate",
    {
      phone_number,
      customer_name,
      reason,
      conversation_summary,
      priority
    },
    { withCredentials: true }
  );
  return response.data;
};
