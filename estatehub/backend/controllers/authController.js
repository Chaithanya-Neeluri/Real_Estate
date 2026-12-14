const { admin, auth, db } = require("../config/firebase");

// Register a new property owner account
const registerOwner = async (req, res) => {
  try {
    const { name, email, phone, password, confirmPassword } = req.body;

    // Validate all required registration fields
    if (!name || !email || !phone || !password || !confirmPassword) {
      return res.status(400).json({
        success: false,
        message: "All fields (name, email, phone, password, confirmPassword) are required.",
      });
    }

    const trimmedName = name.trim();
    const trimmedEmail = email.trim().toLowerCase();
    const trimmedPhone = phone.trim();

    if (trimmedName.length < 2) {
      return res.status(400).json({
        success: false,
        message: "Full name must be at least 2 characters.",
      });
    }

    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(trimmedEmail)) {
      return res.status(400).json({
        success: false,
        message: "Please provide a valid email address.",
      });
    }

    const phoneRegex = /^[0-9]{10,15}$/;
    if (!phoneRegex.test(trimmedPhone)) {
      return res.status(400).json({
        success: false,
        message: "Please provide a valid 10 to 15 digit phone number.",
      });
    }

    if (password.length < 6) {
      return res.status(400).json({
        success: false,
        message: "Password must be at least 6 characters long.",
      });
    }

    if (password !== confirmPassword) {
      return res.status(400).json({
        success: false,
        message: "Passwords do not match.",
      });
    }

    // Create the user in Firebase Authentication
    const userRecord = await auth.createUser({
      email: trimmedEmail,
      password,
      displayName: trimmedName,
    });

    // Store the owner profile in Firestore; role is always assigned by the backend
    const ownerProfile = {
      uid: userRecord.uid,
      name: trimmedName,
      email: trimmedEmail,
      phone: trimmedPhone,
      role: "owner",
      createdAt: admin.firestore.FieldValue.serverTimestamp(),
    };

    try {
      await db.collection("users").doc(userRecord.uid).set(ownerProfile);
    } catch (firestoreError) {
      // Roll back the Firebase Auth user if Firestore write fails
      await auth.deleteUser(userRecord.uid);
      throw firestoreError;
    }

    return res.status(201).json({
      success: true,
      message: "Owner registered successfully.",
      owner: {
        uid: userRecord.uid,
        name: trimmedName,
        email: trimmedEmail,
        phone: trimmedPhone,
        role: "owner",
      },
    });
  } catch (error) {
    console.error("registerOwner error:", error);
    if (error.code === "auth/email-already-exists") {
      return res.status(409).json({
        success: false,
        message: "An account with this email already exists.",
      });
    }

    return res.status(500).json({
      success: false,
      message: "Failed to register owner.",
      error: error.message,
    });
  }
};

// Sign in or register an owner using a verified Google Firebase ID token
const googleAuthOwner = async (req, res) => {
  try {
    const { uid, email, name: tokenName } = req.user;
    const userRef = db.collection("users").doc(uid);
    const userDoc = await userRef.get();

    if (userDoc.exists) {
      const existingUser = userDoc.data();

      // Block non-owner accounts from using the owner portal
      if (existingUser.role !== "owner") {
        return res.status(403).json({
          success: false,
          message: "Access denied: Owner privileges required.",
        });
      }

      return res.status(200).json({
        success: true,
        message: "Signed in with Google successfully.",
        owner: {
          uid: userDoc.id,
          ...existingUser,
        },
      });
    }

    // Create a new owner profile in Firestore on first Google sign-in
    const displayName = (tokenName || req.body?.name || "Owner").trim();
    const ownerProfile = {
      uid,
      name: displayName,
      email: (email || "").toLowerCase(),
      phone: "",
      role: "owner",
      createdAt: admin.firestore.FieldValue.serverTimestamp(),
    };

    await userRef.set(ownerProfile);

    return res.status(201).json({
      success: true,
      message: "Owner account created with Google.",
      owner: {
        uid,
        name: displayName,
        email: ownerProfile.email,
        phone: "",
        role: "owner",
      },
    });
  } catch (error) {
    console.error("googleAuthOwner error:", error);
    return res.status(500).json({
      success: false,
      message: "Failed to authenticate with Google.",
      error: error.message,
    });
  }
};

module.exports = { registerOwner, googleAuthOwner };
