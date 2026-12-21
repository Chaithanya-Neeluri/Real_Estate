// Accept buyer-submitted reports about property listings.
const { admin, db } = require("../config/firebase");
const propertyService = require("../services/propertyService");

const reportsCollection = db.collection("propertyReports");

const ALLOWED_REASONS = [
  "INCORRECT_INFO",
  "DUPLICATE_LISTING",
  "SUSPICIOUS_MISLEADING",
  "UNAVAILABLE_PROPERTY",
  "OTHER",
];

// POST /api/v1/property-reports
const submitPropertyReport = async (req, res) => {
  try {
    const reporterId = req.buyer.uid;
    const { propertyId, reason, details = "" } = req.body;

    if (!propertyId || !reason) {
      return res.status(400).json({
        success: false,
        message: "Property ID and report reason are required.",
      });
    }

    const normalizedReason = String(reason).trim().toUpperCase();
    if (!ALLOWED_REASONS.includes(normalizedReason)) {
      return res.status(400).json({
        success: false,
        message: `Invalid report reason. Allowed: ${ALLOWED_REASONS.join(", ")}.`,
      });
    }

    const property = await propertyService.getPropertyById(propertyId);
    if (!property) {
      return res.status(404).json({
        success: false,
        message: "Property not found.",
      });
    }

    // Prevent duplicate accidental report submissions from the same buyer for the same property
    const docId = `${reporterId}_${propertyId}`;
    const docRef = reportsCollection.doc(docId);

    try {
      await docRef.create({
        propertyId,
        propertyTitle: property.title || "Property",
        sellerId: property.ownerId || "",
        reporterId,
        reporterName: req.buyer.name || "",
        reason: normalizedReason,
        details: typeof details === "string" ? details.trim().slice(0, 1000) : "",
        status: "PENDING",
        createdAt: admin.firestore.FieldValue.serverTimestamp(),
      });
    } catch (createError) {
      if (createError.code === 6 || /already exists/i.test(createError.message)) {
        return res.status(409).json({
          success: false,
          message: "You have already submitted a report for this property.",
        });
      }
      throw createError;
    }

    return res.status(201).json({
      success: true,
      message: "Thank you. Your report has been submitted for administrator review.",
      report: {
        id: docId,
        propertyId,
        reason: normalizedReason,
        status: "PENDING",
      },
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: "Failed to submit property report.",
      error: error.message,
    });
  }
};

module.exports = {
  ALLOWED_REASONS,
  submitPropertyReport,
};
