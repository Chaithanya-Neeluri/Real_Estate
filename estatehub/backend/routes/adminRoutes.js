const express = require("express");
const router = express.Router();

const {
  adminLogin,
  getAllProperties,
  reviewProperty,
} = require("../controllers/adminController");
const { adminMiddleware } = require("../middleware/adminMiddleware");

router.post("/login", adminLogin);
router.get("/properties", adminMiddleware, getAllProperties);
router.put("/properties/:id/review", adminMiddleware, reviewProperty);

module.exports = router;
