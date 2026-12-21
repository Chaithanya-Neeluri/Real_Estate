// Retrieve owner enquiries and update their contact status.
const { db } = require("../config/firebase");

const ALLOWED_STATUSES = ["New", "Contacted", "Closed"];

// Convert Firestore Timestamp or Date value to an ISO string
const toIsoString = (value) => {
  if (!value) return null;
  if (typeof value.toDate === "function") {
    return value.toDate().toISOString();
  }
  return new Date(value).toISOString();
};

// GET /api/enquiries/my-enquiries - Fetch enquiries for the logged-in owner
const getMyEnquiries = async (req, res) => {
  try {
    const ownerId = req.owner.uid;

    const [enquiriesSnapshot, propertiesSnapshot] = await Promise.all([
      db.collection("enquiries").where("ownerId", "==", ownerId).get(),
      db.collection("properties").where("ownerId", "==", ownerId).get(),
    ]);

    const propertyMap = {};
    propertiesSnapshot.forEach((doc) => {
      const data = doc.data();
      propertyMap[doc.id] = {
        title: data.title || "Untitled Property",
        city: data.city || "",
        state: data.state || "",
      };
    });

    const enquiries = [];
    enquiriesSnapshot.forEach((doc) => {
      const data = doc.data();
      const propertyInfo = propertyMap[data.propertyId] || {};

      enquiries.push({
        id: doc.id,
        ...data,
        propertyTitle: propertyInfo.title || "Property",
        propertyLocation:
          propertyInfo.city && propertyInfo.state
            ? `${propertyInfo.city}, ${propertyInfo.state}`
            : "",
        createdAt: toIsoString(data.createdAt),
      });
    });

    // Sort newest enquiries first
    enquiries.sort((a, b) => new Date(b.createdAt || 0) - new Date(a.createdAt || 0));

    return res.status(200).json({
      success: true,
      enquiries,
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: "Failed to fetch enquiries.",
      error: error.message,
    });
  }
};

// GET /api/enquiries/:id - Get complete details for a single enquiry
const getEnquiryDetails = async (req, res) => {
  try {
    const doc = await db.collection("enquiries").doc(req.params.id).get();

    if (!doc.exists) {
      return res.status(404).json({
        success: false,
        message: "Enquiry not found.",
      });
    }

    const data = doc.data();

    // Only allow the owner to view enquiries for their own properties
    if (data.ownerId !== req.owner.uid) {
      return res.status(403).json({
        success: false,
        message: "Access denied: You do not have permission to view this enquiry.",
      });
    }

    let propertyTitle = "Property";
    let propertyLocation = "";
    if (data.propertyId) {
      const propDoc = await db.collection("properties").doc(data.propertyId).get();
      if (propDoc.exists) {
        const propData = propDoc.data();
        propertyTitle = propData.title || "Property";
        propertyLocation =
          propData.city && propData.state
            ? `${propData.city}, ${propData.state}`
            : "";
      }
    }

    return res.status(200).json({
      success: true,
      enquiry: {
        id: doc.id,
        ...data,
        propertyTitle,
        propertyLocation,
        createdAt: toIsoString(data.createdAt),
      },
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: "Failed to fetch enquiry details.",
      error: error.message,
    });
  }
};

// PUT /api/enquiries/:id/status - Update enquiry status (New, Contacted, Closed)
const updateEnquiryStatus = async (req, res) => {
  try {
    const { status } = req.body;

    if (!status || !ALLOWED_STATUSES.includes(status)) {
      return res.status(400).json({
        success: false,
        message: `Status must be one of: ${ALLOWED_STATUSES.join(", ")}.`,
      });
    }

    const docRef = db.collection("enquiries").doc(req.params.id);
    const doc = await docRef.get();

    if (!doc.exists) {
      return res.status(404).json({
        success: false,
        message: "Enquiry not found.",
      });
    }

    const existing = doc.data();

    // Only allow the owner to update enquiries for their own properties
    if (existing.ownerId !== req.owner.uid) {
      return res.status(403).json({
        success: false,
        message: "Access denied: You cannot update this enquiry.",
      });
    }

    await docRef.update({ status });

    return res.status(200).json({
      success: true,
      message: "Enquiry status updated.",
      enquiry: {
        id: doc.id,
        ...existing,
        status,
        createdAt: toIsoString(existing.createdAt),
      },
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: "Failed to update enquiry status.",
      error: error.message,
    });
  }
};

module.exports = {
  getMyEnquiries,
  getEnquiryDetails,
  updateEnquiryStatus,
};
