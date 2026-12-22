import api from "./api.js";

export const getAllBookings = async () => {
  const response = await api.get("/api/bookings");
  return response.data;
};

export const getAvailableSlots = async (date) => {
  const response = await api.get("/api/bookings/slots", {
    params: { date }
  });
  return response.data;
};

export const createBooking = async ({ phone_number, date, time }) => {
  const response = await api.post("/api/bookings", {
    phone_number,
    date,
    time
  });
  return response.data;
};
