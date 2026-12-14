const express = require("express");
const router = express.Router();

const { registerOwner, googleAuthOwner } = require("../controllers/authController");
const {
  getOwnerProfile,
  getOwnerDashboard,
  updateOwnerProfile,
} = require("../controllers/ownerController");
const authMiddleware = require("../middleware/authMiddleware");
const ownerMiddleware = require("../middleware/ownerMiddleware");

// Public registration route (role is enforced as 'owner' on the backend)
router.post("/register", registerOwner);

// Google Sign-In / Sign-Up route (verifies Google Firebase ID token)
router.post("/google-auth", authMiddleware, googleAuthOwner);

// Protected owner routes (verify ID token and owner role)
router.get("/profile", authMiddleware, ownerMiddleware, getOwnerProfile);
router.put("/profile", authMiddleware, ownerMiddleware, updateOwnerProfile);
router.get("/dashboard", authMiddleware, ownerMiddleware, getOwnerDashboard);

module.exports = router;
