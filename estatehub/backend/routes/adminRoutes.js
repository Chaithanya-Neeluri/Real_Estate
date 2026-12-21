// Map administrator login, property review, and report-management endpoints.
const express = require("express");
const router = express.Router();

const {
  adminLogin,
  getAllProperties,
  reviewProperty,
  getPropertyReports,
  updateReportStatus,
} = require("../controllers/adminController");
const { adminMiddleware } = require("../middleware/adminMiddleware");

router.post("/login", adminLogin);
router.get("/properties", adminMiddleware, getAllProperties);
router.put("/properties/:id/review", adminMiddleware, reviewProperty);
router.get("/reports", adminMiddleware, getPropertyReports);
router.put("/reports/:id/status", adminMiddleware, updateReportStatus);

module.exports = router;
