// Validate and process account registration, Google profile setup, and current-user requests.
const { admin, auth, db } = require("../config/firebase");

const ALLOWED_SIGNUP_ROLES = ["owner", "buyer"];

const validateRegistrationFields = ({
  name,
  email,
  phone,
  password,
  confirmPassword,
}) => {
  if (!name || !email || !phone || !password || !confirmPassword) {
    return {
      valid: false,
      message:
        "All fields (name, email, phone, password, confirmPassword) are required.",
    };
  }

  const trimmedName = name.trim();
  const trimmedEmail = email.trim().toLowerCase();
  const trimmedPhone = phone.trim();

  if (trimmedName.length < 2) {
    return { valid: false, message: "Full name must be at least 2 characters." };
  }

  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  if (!emailRegex.test(trimmedEmail)) {
    return { valid: false, message: "Please provide a valid email address." };
  }

  const phoneRegex = /^[0-9]{10,15}$/;
  if (!phoneRegex.test(trimmedPhone)) {
    return {
      valid: false,
      message: "Please provide a valid 10 to 15 digit phone number.",
    };
  }

  if (password.length < 6) {
    return {
      valid: false,
      message: "Password must be at least 6 characters long.",
    };
  }

  if (password !== confirmPassword) {
    return { valid: false, message: "Passwords do not match." };
  }

  return {
    valid: true,
    data: {
      name: trimmedName,
      email: trimmedEmail,
      phone: trimmedPhone,
      password,
    },
  };
};

// Shared registration helper for both 'owner' and 'buyer' roles
const registerWithRole = async (req, res, forcedRole = null) => {
  try {
    const requestedRole = forcedRole || (req.body.role || "buyer").trim().toLowerCase();

    if (!ALLOWED_SIGNUP_ROLES.includes(requestedRole)) {
      return res.status(400).json({
        success: false,
        message: "Invalid role. Account role must be 'buyer' or 'owner'.",
      });
    }

    const validation = validateRegistrationFields(req.body);
    if (!validation.valid) {
      return res.status(400).json({
        success: false,
        message: validation.message,
      });
    }

    const { name, email, phone, password } = validation.data;

    // Create the user in Firebase Authentication
    const userRecord = await auth.createUser({
      email,
      password,
      displayName: name,
    });

    // Role is always validated and assigned by the backend
    const userProfile = {
      uid: userRecord.uid,
      name,
      email,
      phone,
      role: requestedRole,
      createdAt: admin.firestore.FieldValue.serverTimestamp(),
    };

    try {
      await db.collection("users").doc(userRecord.uid).set(userProfile);
    } catch (firestoreError) {
      // Roll back the Firebase Auth user if Firestore write fails
      await auth.deleteUser(userRecord.uid);
      throw firestoreError;
    }

    const safeUser = {
      uid: userRecord.uid,
      name,
      email,
      phone,
      role: requestedRole,
    };

    const roleLabel = requestedRole === "owner" ? "Owner" : "Buyer";
    return res.status(201).json({
      success: true,
      message: `${roleLabel} registered successfully.`,
      user: safeUser,
      ...(requestedRole === "owner" ? { owner: safeUser } : {}),
    });
  } catch (error) {
    console.error("registerWithRole error:", error);
    if (error.code === "auth/email-already-exists") {
      return res.status(409).json({
        success: false,
        message: "An account with this email already exists.",
      });
    }

    return res.status(500).json({
      success: false,
      message: "Failed to register account.",
      error: error.message,
    });
  }
};

// Register a new property owner account (used by /api/owners/register)
const registerOwner = (req, res) => registerWithRole(req, res, "owner");

// Unified registration endpoint for Buyer or Owner (/api/v1/auth/register)
const registerUser = (req, res) => registerWithRole(req, res, null);

// Create a role profile for a Google-authenticated Firebase user
const registerGoogleUser = async (req, res) => {
  const requestedRole =
    typeof req.body?.role === "string"
      ? req.body.role.trim().toLowerCase()
      : "";

  if (!ALLOWED_SIGNUP_ROLES.includes(requestedRole)) {
    return res.status(400).json({
      success: false,
      message: "Invalid role. Account role must be 'buyer' or 'owner'.",
    });
  }

  if (req.user.signInProvider !== "google.com") {
    return res.status(403).json({
      success: false,
      message: "Google sign-in is required to create this profile.",
    });
  }

  const email = req.user.email?.trim().toLowerCase();
  if (!email) {
    return res.status(400).json({
      success: false,
      message: "A Google account with an email address is required.",
    });
  }

  const profileRef = db.collection("users").doc(req.user.uid);
  let userProfile;

  try {
    await db.runTransaction(async (transaction) => {
      const profileSnapshot = await transaction.get(profileRef);
      if (profileSnapshot.exists) {
        userProfile = profileSnapshot.data();
        return;
      }

      userProfile = {
        uid: req.user.uid,
        name: req.user.name.trim() || email.split("@")[0],
        email,
        phone: req.user.phone,
        role: requestedRole,
        createdAt: admin.firestore.FieldValue.serverTimestamp(),
      };
      transaction.create(profileRef, userProfile);
    });

    return res.status(200).json({
      success: true,
      user: {
        uid: profileRef.id,
        name: userProfile.name,
        email: userProfile.email,
        phone: userProfile.phone || "",
        role: userProfile.role,
      },
    });
  } catch (error) {
    console.error("registerGoogleUser error:", error);
    return res.status(500).json({
      success: false,
      message: "Failed to create Google account profile.",
    });
  }
};

// GET /api/v1/auth/me - Fetch authenticated user's profile regardless of role
const getCurrentUser = async (req, res) => {
  try {
    const userDoc = await db.collection("users").doc(req.user.uid).get();

    if (!userDoc.exists) {
      return res.status(404).json({
        success: false,
        message: "User profile not found.",
      });
    }

    const userData = userDoc.data();
    return res.status(200).json({
      success: true,
      user: {
        uid: userDoc.id,
        name: userData.name,
        email: userData.email,
        phone: userData.phone || "",
        role: userData.role,
      },
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: "Failed to fetch user profile.",
      error: error.message,
    });
  }
};

module.exports = {
  registerOwner,
  registerUser,
  registerGoogleUser,
  getCurrentUser,
  validateRegistrationFields,
};
