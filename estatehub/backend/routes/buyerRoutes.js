// Map authenticated buyer profile retrieval and update endpoints.
const express = require("express");
const router = express.Router();

const {
  getBuyerProfile,
  updateBuyerProfile,
} = require("../controllers/buyerController");
const authMiddleware = require("../middleware/authMiddleware");
const buyerMiddleware = require("../middleware/buyerMiddleware");

router.use(authMiddleware, buyerMiddleware);

router.get("/profile", getBuyerProfile);
router.put("/profile", updateBuyerProfile);

module.exports = router;
