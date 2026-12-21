// Configure the Express app, register API routes, and expose its health endpoint.
const express = require("express");
const cors = require("cors");
require("dotenv").config();

// Initialize Firebase Admin SDK on startup
const { admin, isFirebaseConfigured } = require("./config/firebase");
const ownerRoutes = require("./routes/ownerRoutes");
const propertyRoutes = require("./routes/propertyRoutes");
const enquiryRoutes = require("./routes/enquiryRoutes");
const adminRoutes = require("./routes/adminRoutes");
const authRoutes = require("./routes/authRoutes");
const buyerRoutes = require("./routes/buyerRoutes");
const v1PropertyRoutes = require("./routes/v1PropertyRoutes");
const wishlistRoutes = require("./routes/wishlistRoutes");
const inspectionRoutes = require("./routes/inspectionRoutes");
const sellerInspectionRoutes = require("./routes/sellerInspectionRoutes");
const reportRoutes = require("./routes/reportRoutes");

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
      message: "EstateHub Backend is running.",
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

// Existing Owner & Admin API routes (preserved for backward compatibility)
app.use("/api/owners", ownerRoutes);
app.use("/api/properties", propertyRoutes);
app.use("/api/enquiries", enquiryRoutes);
app.use("/api/admin", adminRoutes);

// Versioned v1 API routes for Auth, Buyer/Tenant module, and Seller Inspections
app.use("/api/v1/auth", authRoutes);
app.use("/api/v1/buyer", buyerRoutes);
app.use("/api/v1/properties", v1PropertyRoutes);
app.use("/api/v1/wishlist", wishlistRoutes);
app.use("/api/v1/inspection-requests", inspectionRoutes);
app.use("/api/v1/seller/inspection-requests", sellerInspectionRoutes);
app.use("/api/v1/property-reports", reportRoutes);

// Handle unknown routes
app.use((req, res) => {
  res.status(404).json({
    success: false,
    message: "API route not found.",
  });
});

// Global error handler
app.use((err, req, res, next) => {
  console.error("Unhandled server error:", err);
  if (err.type === "entity.parse.failed") {
    return res.status(400).json({
      success: false,
      message: "Invalid JSON payload.",
    });
  }
  return res.status(err.statusCode || 500).json({
    success: false,
    message: err.message || "Internal server error.",
  });
});

const PORT = process.env.PORT || 5000;
if (require.main === module) {
  app.listen(PORT, () => {
    console.log(`EstateHub backend server running on http://localhost:${PORT}`);
  });
}

module.exports = app;
