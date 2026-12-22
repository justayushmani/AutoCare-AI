import express from "express";
import {
  SESSION_COOKIE_NAME,
  createSessionToken,
  getSessionCookieOptions,
  parseCookies,
  verifyAdminCredentials,
  verifySessionToken
} from "../services/authService.js";

const router = express.Router();

// POST /api/auth/login - Authenticate admin and issue HTTP-only session cookie
router.post("/login", (req, res) => {
  const { username, password } = req.body || {};

  if (!password || typeof password !== "string") {
    return res.status(400).json({
      success: false,
      message: "Access credential is required"
    });
  }

  if (!process.env.ADMIN_PASSWORD && !process.env.AUTOCARE_API_TOKEN) {
    return res.status(500).json({
      success: false,
      message: "Server authentication is not configured"
    });
  }

  const normalizedUser = (username && String(username).trim()) || process.env.ADMIN_USERNAME || "admin";

  if (!verifyAdminCredentials(normalizedUser, password)) {
    return res.status(401).json({
      success: false,
      message: "Invalid credentials"
    });
  }

  const token = createSessionToken(normalizedUser);
  res.cookie(SESSION_COOKIE_NAME, token, getSessionCookieOptions());

  return res.status(200).json({
    success: true,
    message: "Authenticated successfully",
    user: {
      username: normalizedUser,
      role: "admin"
    }
  });
});

// GET /api/auth/session - Verify active HTTP-only session cookie
router.get("/session", (req, res) => {
  const cookies = parseCookies(req.headers.cookie);
  const session = verifySessionToken(cookies[SESSION_COOKIE_NAME]);

  if (!session) {
    return res.status(401).json({
      success: false,
      authenticated: false,
      message: "Not authenticated"
    });
  }

  return res.status(200).json({
    success: true,
    authenticated: true,
    user: {
      username: session.sub,
      role: session.role
    }
  });
});

// POST /api/auth/logout - Clear HTTP-only session cookie
router.post("/logout", (req, res) => {
  const isProd = process.env.NODE_ENV === "production";
  res.clearCookie(SESSION_COOKIE_NAME, {
    httpOnly: true,
    sameSite: isProd ? "none" : "lax",
    secure: isProd,
    path: "/"
  });

  return res.status(200).json({
    success: true,
    message: "Logged out successfully"
  });
});

export default router;
