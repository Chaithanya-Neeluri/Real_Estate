// Confirm the authenticated account has an owner profile and attach it to the request.
const { db } = require("../config/firebase");

// Ensure the authenticated user exists in Firestore and has the 'owner' role
const ownerMiddleware = async (req, res, next) => {
  try {
    const { uid } = req.user;
    const userDoc = await db.collection("users").doc(uid).get();

    if (!userDoc.exists) {
      return res.status(403).json({
        success: false,
        message: "Access denied: Owner profile not found.",
      });
    }

    const userData = userDoc.data();

    // Only allow accounts with the owner role
    if (userData.role !== "owner") {
      return res.status(403).json({
        success: false,
        message: "Access denied: Owner privileges required.",
      });
    }

    req.owner = {
      uid: userDoc.id,
      ...userData,
    };

    next();
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: "Failed to verify owner permissions.",
      error: error.message,
    });
  }
};

module.exports = ownerMiddleware;
