// Create and verify administrator tokens and protect administrator-only requests.
const crypto = require("crypto");

const ADMIN_ID = process.env.ADMIN_ID || "987654321";
const ADMIN_SECRET = process.env.ADMIN_SECRET || "estatehub-admin-secret-key";

const createAdminToken = (adminId) => {
  const payload = Buffer.from(
    JSON.stringify({ adminId, role: "admin", iat: Date.now() })
  ).toString("base64url");
  const signature = crypto
    .createHmac("sha256", ADMIN_SECRET)
    .update(payload)
    .digest("base64url");
  return `${payload}.${signature}`;
};

const verifyAdminToken = (token) => {
  const parts = token.split(".");
  if (parts.length !== 2) return null;

  const [payload, signature] = parts;
  const expectedSig = crypto
    .createHmac("sha256", ADMIN_SECRET)
    .update(payload)
    .digest("base64url");

  const sigBuf = Buffer.from(signature);
  const expectedBuf = Buffer.from(expectedSig);
  if (
    sigBuf.length !== expectedBuf.length ||
    !crypto.timingSafeEqual(sigBuf, expectedBuf)
  ) {
    return null;
  }

  const decoded = JSON.parse(Buffer.from(payload, "base64url").toString("utf8"));
  if (decoded.adminId !== ADMIN_ID || decoded.role !== "admin") {
    return null;
  }

  return decoded;
};

// Verify the admin bearer token on protected /api/admin routes
const adminMiddleware = (req, res, next) => {
  try {
    const authHeader = req.headers.authorization;
    if (!authHeader || !authHeader.startsWith("Bearer ")) {
      return res.status(401).json({
        success: false,
        message: "Unauthorized: Admin token required.",
      });
    }

    const token = authHeader.split(" ")[1];
    const decoded = verifyAdminToken(token);
    if (!decoded) {
      return res.status(401).json({
        success: false,
        message: "Unauthorized: Invalid admin token.",
      });
    }

    req.admin = decoded;
    next();
  } catch (error) {
    return res.status(401).json({
      success: false,
      message: "Unauthorized: Invalid admin session.",
    });
  }
};

module.exports = { adminMiddleware, createAdminToken };
