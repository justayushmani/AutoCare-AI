
import {
  SESSION_COOKIE_NAME,
  parseCookies,
  verifySessionToken
} from "../services/authService.js";

export default function apiAuth(req, res, next) {
  const authHeader = req.headers.authorization;
  const expectedToken = process.env.AUTOCARE_API_TOKEN;

  // Allow authenticated browser dashboard requests via HTTP-only session cookie
  const cookies = parseCookies(req.headers.cookie);
  const session = verifySessionToken(cookies[SESSION_COOKIE_NAME]);
  if (session) {
    req.user = { username: session.sub, role: session.role };
    return next();
  }

  if (!expectedToken) {
    return res.status(500).json({
      success: false,
      message: "API authentication is not configured"
    });
  }

  if (authHeader !== `Bearer ${expectedToken}`) {
    return res.status(401).json({
      success: false,
      message: "Unauthorized"
    });
  }

  next();
}
