// Map standard registration, Google profile setup, and current-user authentication endpoints.
const express = require("express");
const router = express.Router();

const {
  registerUser,
  registerGoogleUser,
  getCurrentUser,
} = require("../controllers/authController");
const authMiddleware = require("../middleware/authMiddleware");

router.post("/register", registerUser);
router.post("/google-profile", authMiddleware, registerGoogleUser);
router.get("/me", authMiddleware, getCurrentUser);

module.exports = router;
