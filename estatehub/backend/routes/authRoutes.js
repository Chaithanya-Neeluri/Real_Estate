const express = require("express");
const router = express.Router();

const {
  registerUser,
  getCurrentUser,
} = require("../controllers/authController");
const authMiddleware = require("../middleware/authMiddleware");

router.post("/register", registerUser);
router.get("/me", authMiddleware, getCurrentUser);

module.exports = router;
