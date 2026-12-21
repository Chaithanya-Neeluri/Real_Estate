// Map owner-protected endpoints for listing, viewing, and updating property enquiries.
const express = require("express");
const router = express.Router();

const {
  getMyEnquiries,
  getEnquiryDetails,
  updateEnquiryStatus,
} = require("../controllers/enquiryController");
const authMiddleware = require("../middleware/authMiddleware");
const ownerMiddleware = require("../middleware/ownerMiddleware");

// All enquiry routes require an authenticated owner
router.use(authMiddleware, ownerMiddleware);

router.get("/my-enquiries", getMyEnquiries);
router.get("/:id", getEnquiryDetails);
router.put("/:id/status", updateEnquiryStatus);

module.exports = router;
