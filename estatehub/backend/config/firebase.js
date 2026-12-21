// Initialize Firebase Admin and export the shared authentication and Firestore clients.
const admin = require("firebase-admin");
const path = require("path");
const fs = require("fs");
require("dotenv").config();

let isFirebaseConfigured = false;

// Initialize Firebase Admin SDK once
if (!admin.apps.length) {
  const serviceAccountPath = process.env.FIREBASE_SERVICE_ACCOUNT_PATH
    ? path.resolve(__dirname, "..", process.env.FIREBASE_SERVICE_ACCOUNT_PATH)
    : null;

  if (serviceAccountPath && fs.existsSync(serviceAccountPath)) {
    const serviceAccount = require(serviceAccountPath);
    admin.initializeApp({
      credential: admin.credential.cert(serviceAccount),
      projectId: process.env.FIREBASE_PROJECT_ID || serviceAccount.project_id,
    });
    isFirebaseConfigured = true;
  } else if (
    process.env.FIREBASE_PROJECT_ID &&
    process.env.FIREBASE_CLIENT_EMAIL &&
    process.env.FIREBASE_PRIVATE_KEY
  ) {
    admin.initializeApp({
      credential: admin.credential.cert({
        projectId: process.env.FIREBASE_PROJECT_ID,
        clientEmail: process.env.FIREBASE_CLIENT_EMAIL,
        // Replace escaped newlines from .env string
        privateKey: process.env.FIREBASE_PRIVATE_KEY.replace(/\\n/g, "\n"),
      }),
      projectId: process.env.FIREBASE_PROJECT_ID,
    });
    isFirebaseConfigured = true;
  } else {
    // Fallback to Application Default Credentials if available on the host
    console.warn(
      "[Warning] serviceAccountKey.json not found in backend/. Add it from Firebase Console before calling Auth/Firestore endpoints."
    );
    admin.initializeApp({
      credential: admin.credential.applicationDefault(),
      projectId: process.env.FIREBASE_PROJECT_ID || "real-estate-cc063",
    });
  }
}

const db = admin.firestore();
const auth = admin.auth();

module.exports = { admin, db, auth, isFirebaseConfigured };
