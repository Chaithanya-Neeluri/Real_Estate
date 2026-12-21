// Map buyer-protected endpoints for requesting, listing, and cancelling inspections.
const express = require("express");
const router = express.Router();

const {
  createInspectionRequest,
  getBuyerInspectionRequests,
  cancelBuyerInspectionRequest,
} = require("../controllers/inspectionController");
const authMiddleware = require("../middleware/authMiddleware");
const buyerMiddleware = require("../middleware/buyerMiddleware");

router.use(authMiddleware, buyerMiddleware);

router.post("/", createInspectionRequest);
router.get("/my-requests", getBuyerInspectionRequests);
router.patch("/:id/cancel", cancelBuyerInspectionRequest);

module.exports = router;
