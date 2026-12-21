// Map owner-protected endpoints for reviewing and responding to inspection requests.
const express = require("express");
const router = express.Router();

const {
  getSellerInspectionRequests,
  acceptInspectionRequest,
  rejectInspectionRequest,
} = require("../controllers/inspectionController");
const authMiddleware = require("../middleware/authMiddleware");
const ownerMiddleware = require("../middleware/ownerMiddleware");

router.use(authMiddleware, ownerMiddleware);

router.get("/", getSellerInspectionRequests);
router.patch("/:id/accept", acceptInspectionRequest);
router.patch("/:id/reject", rejectInspectionRequest);

module.exports = router;
