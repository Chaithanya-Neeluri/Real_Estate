const express = require("express");
const cors = require("cors");
require("dotenv").config();

// Initialize Firebase Admin SDK on startup
const { admin, isFirebaseConfigured } = require("./config/firebase");
const ownerRoutes = require("./routes/ownerRoutes");
const propertyRoutes = require("./routes/propertyRoutes");
const enquiryRoutes = require("./routes/enquiryRoutes");
const adminRoutes = require("./routes/adminRoutes");

const app = express();

// Configure CORS for the React frontend origin
app.use(
  cors({
    origin: process.env.CLIENT_URL || "http://localhost:5173",
    credentials: true,
  })
);

// Parse incoming JSON request bodies
app.use(express.json());

// Basic health check endpoint to verify backend and Firebase configuration
app.get("/api/health", async (req, res) => {
  try {
    const projectId = admin.app().options.projectId || process.env.FIREBASE_PROJECT_ID;
    res.status(200).json({
      success: true,
      message: "EstateHub Owner Backend is running.",
      firebaseProjectId: projectId,
      firebaseAdminConfigured: isFirebaseConfigured,
      timestamp: new Date().toISOString(),
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: "Backend health check failed.",
      error: error.message,
    });
  }
});

// Mount API routes
app.use("/api/owners", ownerRoutes);
app.use("/api/properties", propertyRoutes);
app.use("/api/enquiries", enquiryRoutes);
app.use("/api/admin", adminRoutes);

// Handle unknown routes
app.use((req, res) => {
  res.status(404).json({
    success: false,
    message: "API route not found.",
  });
});

const PORT = process.env.PORT || 5000;
app.listen(PORT, () => {
  console.log(`EstateHub backend server running on http://localhost:${PORT}`);
});
