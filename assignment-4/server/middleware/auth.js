const jwt = require("jsonwebtoken");

// Custom Middleware #2: Protects routes using JWT Bearer token authentication
function authMiddleware(req, res, next) {
  const authHeader = req.headers.authorization;

  if (!authHeader || !authHeader.startsWith("Bearer ")) {
    return res.status(401).json({
      error: "Unauthorized: Please log in first to continue.",
    });
  }

  const token = authHeader.split(" ")[1];

  try {
    const secret = process.env.JWT_SECRET || "priceoye_dev_secret_key";
    const decoded = jwt.verify(token, secret);
    req.user = decoded; // { id, name, email }
    next();
  } catch (err) {
    return res.status(401).json({
      error: "Unauthorized: Invalid or expired token. Please log in again.",
    });
  }
}

module.exports = authMiddleware;
