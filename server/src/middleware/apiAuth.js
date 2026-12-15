
export default function apiAuth(req, res, next) {
  const authHeader = req.headers.authorization;
  const expectedToken = process.env.AUTOCARE_API_TOKEN;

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
