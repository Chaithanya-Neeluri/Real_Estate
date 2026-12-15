const express = require("express");
const router = express.Router();

const {
  registerUser,
  googleAuthUser,
  getCurrentUser,
} = require("../controllers/authController");
const authMiddleware = require("../middleware/authMiddleware");

router.post("/register", registerUser);
router.post("/google-auth", authMiddleware, googleAuthUser);
router.get("/me", authMiddleware, getCurrentUser);

module.exports = router;
