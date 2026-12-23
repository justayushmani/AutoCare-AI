import crypto from "crypto";

export const SESSION_COOKIE_NAME = "autocare_session";
const SESSION_TTL_MS = 8 * 60 * 60 * 1000; // 8 hours

const getSessionSecret = () => {
  if (process.env.SESSION_SECRET) {
    return process.env.SESSION_SECRET;
  }
  if (process.env.AUTOCARE_API_TOKEN) {
    return crypto
      .createHmac("sha256", process.env.AUTOCARE_API_TOKEN)
      .update("autocare-ai-session-signing-key")
      .digest("hex");
  }
  if (process.env.ADMIN_PASSWORD) {
    return crypto
      .createHmac("sha256", `${process.env.ADMIN_USERNAME || ""}:${process.env.ADMIN_PASSWORD}`)
      .update("autocare-ai-session-signing-key")
      .digest("hex");
  }
  return null;
};

const safeEqual = (a, b) => {
  if (typeof a !== "string" || typeof b !== "string") return false;
  const bufA = Buffer.from(a, "utf8");
  const bufB = Buffer.from(b, "utf8");
  if (bufA.length !== bufB.length) return false;
  return crypto.timingSafeEqual(bufA, bufB);
};

export const isAdminAuthConfigured = () =>
  Boolean(process.env.ADMIN_USERNAME && process.env.ADMIN_PASSWORD);

export const verifyAdminCredentials = (username, password) => {
  const configuredUsername = process.env.ADMIN_USERNAME;
  const configuredPassword = process.env.ADMIN_PASSWORD;

  if (!configuredUsername || !configuredPassword) {
    return false;
  }

  return (
    safeEqual(String(username || "").trim(), configuredUsername) &&
    safeEqual(String(password || ""), configuredPassword)
  );
};

export const createSessionToken = (username) => {
  const secret = getSessionSecret();
  if (!secret) {
    throw new Error("Session signing is not configured on the server");
  }

  const payload = {
    sub: username || "admin",
    role: "admin",
    exp: Date.now() + SESSION_TTL_MS
  };

  const encodedPayload = Buffer.from(JSON.stringify(payload)).toString("base64url");
  const signature = crypto
    .createHmac("sha256", secret)
    .update(encodedPayload)
    .digest("base64url");

  return `${encodedPayload}.${signature}`;
};

export const verifySessionToken = (token) => {
  if (!token || typeof token !== "string") return null;
  const secret = getSessionSecret();
  if (!secret) return null;

  const parts = token.split(".");
  if (parts.length !== 2) return null;

  const [encodedPayload, signature] = parts;
  const expectedSig = crypto
    .createHmac("sha256", secret)
    .update(encodedPayload)
    .digest("base64url");

  if (!safeEqual(signature, expectedSig)) return null;

  try {
    const payload = JSON.parse(Buffer.from(encodedPayload, "base64url").toString("utf8"));
    if (!payload.exp || Date.now() > payload.exp) return null;
    return payload;
  } catch {
    return null;
  }
};

export const parseCookies = (cookieHeader = "") => {
  const cookies = {};
  if (!cookieHeader) return cookies;

  for (const pair of cookieHeader.split(";")) {
    const idx = pair.indexOf("=");
    if (idx === -1) continue;
    const key = pair.slice(0, idx).trim();
    const val = pair.slice(idx + 1).trim();
    if (key) {
      try {
        cookies[key] = decodeURIComponent(val);
      } catch {
        cookies[key] = val;
      }
    }
  }
  return cookies;
};

export const getSessionCookieOptions = (req) => {
  const isCrossSiteHttps =
    process.env.NODE_ENV === "production" ||
    Boolean(req?.secure) ||
    req?.headers?.["x-forwarded-proto"] === "https";
  return {
    httpOnly: true,
    sameSite: isCrossSiteHttps ? "none" : "lax",
    secure: isCrossSiteHttps,
    path: "/",
    maxAge: SESSION_TTL_MS
  };
};
