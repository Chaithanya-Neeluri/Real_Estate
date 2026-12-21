// Verify Firebase bearer tokens and attach the authenticated user's identity to requests.
const { auth } = require("../config/firebase");

// Verify the Firebase ID token sent in the Authorization Bearer header
const authMiddleware = async (req, res, next) => {
  try {
    const authHeader = req.headers.authorization;

    if (!authHeader || !authHeader.startsWith("Bearer ")) {
      return res.status(401).json({
        success: false,
        message: "Unauthorized: No token provided.",
      });
    }

    const idToken = authHeader.split(" ")[1];

    // Verify the token using Firebase Admin SDK
    const decodedToken = await auth.verifyIdToken(idToken);

    req.user = {
      uid: decodedToken.uid,
      email: decodedToken.email,
      name: decodedToken.name || "",
      phone: decodedToken.phone_number || "",
      signInProvider: decodedToken.firebase?.sign_in_provider || "",
    };

    next();
  } catch (error) {
    return res.status(401).json({
      success: false,
      message: "Unauthorized: Invalid or expired token.",
    });
  }
};

module.exports = authMiddleware;
