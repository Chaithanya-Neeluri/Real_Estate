// Serve the authenticated owner's profile, dashboard data, and profile updates.
const { admin, auth, db } = require("../config/firebase");

// Convert Firestore Timestamp or Date value to an ISO string
const toIsoString = (value) => {
  if (!value) return null;
  if (typeof value.toDate === "function") {
    return value.toDate().toISOString();
  }
  return new Date(value).toISOString();
};

// Return the authenticated owner's profile fetched by ownerMiddleware
const getOwnerProfile = async (req, res) => {
  try {
    return res.status(200).json({
      success: true,
      owner: req.owner,
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: "Failed to fetch owner profile.",
      error: error.message,
    });
  }
};

// Fetch dashboard statistics, recent properties, enquiries, and pending inspections from Firestore
const getOwnerDashboard = async (req, res) => {
  try {
    const ownerId = req.owner.uid;

    // Fetch all properties, enquiries, and inspection requests belonging to this owner
    const [propertiesSnapshot, enquiriesSnapshot, inspectionsSnapshot] = await Promise.all([
      db.collection("properties").where("ownerId", "==", ownerId).get(),
      db.collection("enquiries").where("ownerId", "==", ownerId).get(),
      db.collection("inspectionRequests").where("sellerId", "==", ownerId).get(),
    ]);

    const properties = [];
    const propertyTitleMap = {};

    let approvedProperties = 0;
    let pendingProperties = 0;
    let rejectedProperties = 0;

    propertiesSnapshot.forEach((doc) => {
      const data = doc.data();
      const createdAt = toIsoString(data.createdAt);
      const updatedAt = toIsoString(data.updatedAt);

      if (data.approvalStatus === "approved") approvedProperties += 1;
      else if (data.approvalStatus === "rejected") rejectedProperties += 1;
      else pendingProperties += 1;

      propertyTitleMap[doc.id] = data.title || "Untitled Property";

      properties.push({
        id: doc.id,
        ...data,
        createdAt,
        updatedAt,
      });
    });

    // Sort newest properties first
    properties.sort((a, b) => new Date(b.createdAt || 0) - new Date(a.createdAt || 0));

    const enquiries = [];
    let newEnquiries = 0;

    enquiriesSnapshot.forEach((doc) => {
      const data = doc.data();
      if (data.status === "New") newEnquiries += 1;

      enquiries.push({
        id: doc.id,
        ...data,
        propertyTitle: propertyTitleMap[data.propertyId] || "Property",
        createdAt: toIsoString(data.createdAt),
      });
    });

    // Sort newest enquiries first
    enquiries.sort((a, b) => new Date(b.createdAt || 0) - new Date(a.createdAt || 0));

    let pendingInspections = 0;
    inspectionsSnapshot.forEach((doc) => {
      if (doc.data().status === "PENDING") pendingInspections += 1;
    });

    return res.status(200).json({
      success: true,
      stats: {
        totalProperties: properties.length,
        approvedProperties,
        pendingProperties,
        rejectedProperties,
        totalEnquiries: enquiries.length,
        newEnquiries,
        totalInspections: inspectionsSnapshot.size,
        pendingInspections,
      },
      recentProperties: properties.slice(0, 5),
      recentEnquiries: enquiries.slice(0, 5),
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: "Failed to load dashboard data.",
      error: error.message,
    });
  }
};

// PUT /api/owners/profile - Update only permitted owner fields (name and phone)
const updateOwnerProfile = async (req, res) => {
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

    const ownerId = req.owner.uid;

    // Only allow updating name and phone; never role, uid, or email
    await db.collection("users").doc(ownerId).update({
      name: trimmedName,
      phone: trimmedPhone,
      updatedAt: admin.firestore.FieldValue.serverTimestamp(),
    });

    // Keep Firebase Auth displayName in sync
    await auth.updateUser(ownerId, { displayName: trimmedName });

    const updatedDoc = await db.collection("users").doc(ownerId).get();

    return res.status(200).json({
      success: true,
      message: "Profile updated successfully.",
      owner: {
        uid: updatedDoc.id,
        ...updatedDoc.data(),
      },
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: "Failed to update owner profile.",
      error: error.message,
    });
  }
};

module.exports = { getOwnerProfile, getOwnerDashboard, updateOwnerProfile };
