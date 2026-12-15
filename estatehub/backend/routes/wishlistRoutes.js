const express = require("express");
const router = express.Router();

const {
  addToWishlist,
  getMyWishlist,
  removeFromWishlist,
} = require("../controllers/wishlistController");
const authMiddleware = require("../middleware/authMiddleware");
const buyerMiddleware = require("../middleware/buyerMiddleware");

router.use(authMiddleware, buyerMiddleware);

router.get("/", getMyWishlist);
router.post("/:propertyId", addToWishlist);
router.delete("/:propertyId", removeFromWishlist);

module.exports = router;
