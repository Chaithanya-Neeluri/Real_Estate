// Map owner-protected endpoints for managing the owner's property listings.
const express = require("express");
const router = express.Router();

const {
  addProperty,
  getMyProperties,
  getPropertyDetails,
  updateProperty,
  deleteProperty,
} = require("../controllers/propertyController");
const authMiddleware = require("../middleware/authMiddleware");
const ownerMiddleware = require("../middleware/ownerMiddleware");

// All property management routes require a verified owner
router.use(authMiddleware, ownerMiddleware);

router.post("/", addProperty);
router.get("/my-properties", getMyProperties);
router.get("/:id", getPropertyDetails);
router.put("/:id", updateProperty);
router.delete("/:id", deleteProperty);

module.exports = router;
