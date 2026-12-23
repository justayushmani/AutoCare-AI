import express from "express";
import {
  SESSION_COOKIE_NAME,
  createSessionToken,
  getSessionCookieOptions,
  isAdminAuthConfigured,
  parseCookies,
  verifyAdminCredentials,
  verifySessionToken
} from "../services/authService.js";

const router = express.Router();

// POST /api/auth/login - Authenticate admin and issue HTTP-only session cookie
router.post("/login", (req, res) => {
  const { username, password } = req.body || {};

  if (!isAdminAuthConfigured()) {
    return res.status(500).json({
      success: false,
      message: "Admin authentication is not configured on the server"
    });
  }

  if (
    !username ||
    !password ||
    typeof username !== "string" ||
    typeof password !== "string" ||
    !username.trim()
  ) {
    return res.status(400).json({
      success: false,
      message: "Username and password are required"
    });
  }

  const normalizedUser = username.trim();

  if (!verifyAdminCredentials(normalizedUser, password)) {
    return res.status(401).json({
      success: false,
      message: "Invalid username or password"
    });
  }

  const token = createSessionToken(normalizedUser);
  res.cookie(SESSION_COOKIE_NAME, token, getSessionCookieOptions(req));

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
  const { maxAge, ...clearOptions } = getSessionCookieOptions(req);
  res.clearCookie(SESSION_COOKIE_NAME, clearOptions);

  return res.status(200).json({
    success: true,
    message: "Logged out successfully"
  });
});

export default router;
