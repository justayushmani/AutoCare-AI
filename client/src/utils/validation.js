export const normalizePhone = (value = "") => value.replace(/[\s()-]/g, "").trim();

export const isValidPhone = (value = "") => {
  const cleaned = normalizePhone(value);
  return /^\+?[0-9]{8,15}$/.test(cleaned);
};

export const isValidEmail = (value = "") => {
  if (!value) return true; // optional where allowed
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value.trim());
};

export const extractApiError = (error, fallback = "An unexpected error occurred") => {
  if (!error) return fallback;
  if (!error.response) {
    if (error.code === "ECONNABORTED") {
      return "Request timed out while contacting the AutoCare AI server.";
    }
    return "Cannot connect to AutoCare AI backend. Please verify the server is running.";
  }

  const data = error.response.data;
  if (typeof data === "string" && data.trim()) return data;
  if (data?.message) return data.message;
  if (typeof data?.error === "string") return data.error;
  if (data?.error?.detail) return data.error.detail;
  return `Server responded with status ${error.response.status}`;
};

export const extractTagNames = (tags = []) => {
  if (!Array.isArray(tags)) return [];
  return tags
    .map((tag) => (typeof tag === "string" ? tag : tag?.name))
    .filter(Boolean);
};
