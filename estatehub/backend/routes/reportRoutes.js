// Map the authenticated buyer endpoint for submitting a property report.
const express = require("express");
const router = express.Router();

const { submitPropertyReport } = require("../controllers/reportController");
const authMiddleware = require("../middleware/authMiddleware");
const buyerMiddleware = require("../middleware/buyerMiddleware");

router.post("/", authMiddleware, buyerMiddleware, submitPropertyReport);

module.exports = router;
