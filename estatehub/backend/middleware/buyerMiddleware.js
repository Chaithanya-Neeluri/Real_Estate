// Confirm the authenticated account has a buyer profile and attach it to the request.
const { db } = require("../config/firebase");

// Ensure the authenticated user exists in Firestore and has the 'buyer' role
const buyerMiddleware = async (req, res, next) => {
  try {
    const { uid } = req.user;
    const userDoc = await db.collection("users").doc(uid).get();

    if (!userDoc.exists) {
      return res.status(403).json({
        success: false,
        message: "Access denied: Buyer profile not found.",
      });
    }

    const userData = userDoc.data();

    if (userData.role !== "buyer") {
      return res.status(403).json({
        success: false,
        message: "Access denied: Buyer privileges required.",
      });
    }

    req.buyer = {
      uid: userDoc.id,
      ...userData,
    };

    next();
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: "Failed to verify buyer permissions.",
      error: error.message,
    });
  }
};

module.exports = buyerMiddleware;
