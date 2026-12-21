// Map public read-only endpoints for browsing approved property listings.
const express = require("express");
const router = express.Router();

const {
  listApprovedProperties,
  getApprovedPropertyDetails,
} = require("../controllers/buyerPropertyController");

router.get("/", listApprovedProperties);
router.get("/:id", getApprovedPropertyDetails);

module.exports = router;
