// Return and update the authenticated buyer's profile information.
const { admin, auth, db } = require("../config/firebase");

// GET /api/v1/buyer/profile
const getBuyerProfile = async (req, res) => {
  try {
    return res.status(200).json({
      success: true,
      buyer: req.buyer,
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: "Failed to fetch buyer profile.",
      error: error.message,
    });
  }
};

// PUT /api/v1/buyer/profile - Update only name and phone
const updateBuyerProfile = async (req, res) => {
  try {
    const { name, phone } = req.body;

    if (!name || !phone) {
      return res.status(400).json({
        success: false,
        message: "Name and phone number are required.",
      });
    }

    const trimmedName = name.trim();
    const trimmedPhone = phone.trim();

    if (trimmedName.length < 2) {
      return res.status(400).json({
        success: false,
        message: "Full name must be at least 2 characters.",
      });
    }

    const phoneRegex = /^[0-9]{10,15}$/;
    if (!phoneRegex.test(trimmedPhone)) {
      return res.status(400).json({
        success: false,
        message: "Please provide a valid 10 to 15 digit phone number.",
      });
    }

    const buyerId = req.buyer.uid;

    await db.collection("users").doc(buyerId).update({
      name: trimmedName,
      phone: trimmedPhone,
      updatedAt: admin.firestore.FieldValue.serverTimestamp(),
    });

    await auth.updateUser(buyerId, { displayName: trimmedName });

    const updatedDoc = await db.collection("users").doc(buyerId).get();

    return res.status(200).json({
      success: true,
      message: "Profile updated successfully.",
      buyer: {
        uid: updatedDoc.id,
        ...updatedDoc.data(),
      },
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: "Failed to update buyer profile.",
      error: error.message,
    });
  }
};

module.exports = { getBuyerProfile, updateBuyerProfile };
