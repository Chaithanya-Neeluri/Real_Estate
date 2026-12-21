// Handle administrator login, property moderation, and property-report management.
const { admin, db } = require("../config/firebase");
const { createAdminToken } = require("../middleware/adminMiddleware");

const ADMIN_ID = process.env.ADMIN_ID || "987654321";
const ADMIN_PASSWORD = process.env.ADMIN_PASSWORD || "qwerty";

const toIsoString = (value) => {
  if (!value) return null;
  if (typeof value.toDate === "function") {
    return value.toDate().toISOString();
  }
  return new Date(value).toISOString();
};

// POST /api/admin/login - Authenticate admin with prefixed credentials
const adminLogin = async (req, res) => {
  const { id, password } = req.body;

  if (!id || !password) {
    return res.status(400).json({
      success: false,
      message: "Admin ID and password are required.",
    });
  }

  if (id.trim() !== ADMIN_ID || password !== ADMIN_PASSWORD) {
    return res.status(401).json({
      success: false,
      message: "Invalid Admin ID or password.",
    });
  }

  const token = createAdminToken(ADMIN_ID);
  return res.status(200).json({
    success: true,
    message: "Admin logged in successfully.",
    token,
    admin: { id: ADMIN_ID, role: "admin" },
  });
};

// GET /api/admin/properties - Fetch all property listings for review
const getAllProperties = async (req, res) => {
  try {
    const [propertiesSnapshot, usersSnapshot] = await Promise.all([
      db.collection("properties").get(),
      db.collection("users").get(),
    ]);

    const ownersMap = {};
    usersSnapshot.forEach((doc) => {
      const data = doc.data();
      ownersMap[doc.id] = {
        name: data.name || "Owner",
        email: data.email || "",
      };
    });

    const properties = [];
    propertiesSnapshot.forEach((doc) => {
      const data = doc.data();
      const ownerInfo = ownersMap[data.ownerId] || { name: "Unknown", email: "" };
      properties.push({
        id: doc.id,
        ...data,
        ownerName: ownerInfo.name,
        ownerEmail: ownerInfo.email,
        createdAt: toIsoString(data.createdAt),
        updatedAt: toIsoString(data.updatedAt),
      });
    });

    // Sort newest first
    properties.sort((a, b) => new Date(b.createdAt || 0) - new Date(a.createdAt || 0));

    return res.status(200).json({
      success: true,
      properties,
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: "Failed to fetch properties for admin review.",
      error: error.message,
    });
  }
};

// PUT /api/admin/properties/:id/review - Approve or reject a property in Firestore
const reviewProperty = async (req, res) => {
  try {
    const { approvalStatus, rejectionReason } = req.body;

    if (!["approved", "rejected"].includes(approvalStatus)) {
      return res.status(400).json({
        success: false,
        message: "approvalStatus must be 'approved' or 'rejected'.",
      });
    }

    const propRef = db.collection("properties").doc(req.params.id);
    const propDoc = await propRef.get();

    if (!propDoc.exists) {
      return res.status(404).json({
        success: false,
        message: "Property not found.",
      });
    }

    const nextReason =
      approvalStatus === "rejected"
        ? (rejectionReason || "").trim() || "Rejected by administrator."
        : "";

    await propRef.update({
      approvalStatus,
      rejectionReason: nextReason,
      updatedAt: admin.firestore.FieldValue.serverTimestamp(),
    });

    const updatedDoc = await propRef.get();
    const updatedData = updatedDoc.data();

    return res.status(200).json({
      success: true,
      message:
        approvalStatus === "approved"
          ? "Property approved successfully."
          : "Property rejected.",
      property: {
        id: updatedDoc.id,
        ...updatedData,
        createdAt: toIsoString(updatedData.createdAt),
        updatedAt: toIsoString(updatedData.updatedAt),
      },
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: "Failed to update property approval status.",
      error: error.message,
    });
  }
};

// GET /api/admin/reports - Fetch buyer-submitted property reports
const getPropertyReports = async (req, res) => {
  try {
    const snapshot = await db.collection("propertyReports").get();
    const reports = [];
    snapshot.forEach((doc) => {
      const data = doc.data();
      reports.push({
        id: doc.id,
        ...data,
        createdAt: toIsoString(data.createdAt),
      });
    });

    reports.sort((a, b) => new Date(b.createdAt || 0) - new Date(a.createdAt || 0));

    return res.status(200).json({
      success: true,
      reports,
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: "Failed to fetch property reports.",
      error: error.message,
    });
  }
};

// PUT /api/admin/reports/:id/status - Update report review status
const updateReportStatus = async (req, res) => {
  try {
    const { status } = req.body;
    if (!["PENDING", "REVIEWED", "DISMISSED"].includes(status)) {
      return res.status(400).json({
        success: false,
        message: "status must be 'PENDING', 'REVIEWED', or 'DISMISSED'.",
      });
    }

    const reportRef = db.collection("propertyReports").doc(req.params.id);
    const reportDoc = await reportRef.get();

    if (!reportDoc.exists) {
      return res.status(404).json({
        success: false,
        message: "Report not found.",
      });
    }

    await reportRef.update({
      status,
      updatedAt: admin.firestore.FieldValue.serverTimestamp(),
    });

    return res.status(200).json({
      success: true,
      message: `Report marked as ${status}.`,
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: "Failed to update report status.",
      error: error.message,
    });
  }
};

module.exports = {
  adminLogin,
  getAllProperties,
  reviewProperty,
  getPropertyReports,
  updateReportStatus,
};
