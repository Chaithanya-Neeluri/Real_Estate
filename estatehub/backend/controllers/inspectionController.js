// Manage buyer inspection bookings and owner review actions for those requests.
const { admin, db } = require("../config/firebase");
const propertyService = require("../services/propertyService");
const {
  ALLOWED_SLOTS,
  ACTIVE_REQUEST_STATUSES,
  isValidDateString,
  isPastDate,
  validateInspectionRequestInput,
  buildSlotLockId,
} = require("../services/inspectionService");

const inspectionsCollection = db.collection("inspectionRequests");
const slotLocksCollection = db.collection("inspectionSlotLocks");

const toIsoString = (value) => {
  if (!value) return null;
  if (typeof value.toDate === "function") {
    return value.toDate().toISOString();
  }
  return new Date(value).toISOString();
};

const formatInspectionDoc = (doc, propertyInfo = null) => {
  const data = doc.data();
  return {
    id: doc.id,
    ...data,
    propertyTitle: propertyInfo?.title || data.propertyTitle || "Property",
    propertyImage: propertyInfo?.imageUrl || "",
    propertyLocation:
      propertyInfo?.city && propertyInfo?.state
        ? `${propertyInfo.city}, ${propertyInfo.state}`
        : "",
    propertyPrice: propertyInfo?.price ?? null,
    propertyListingType: propertyInfo?.listingType || "Sale",
    createdAt: toIsoString(data.createdAt),
    updatedAt: toIsoString(data.updatedAt),
  };
};

// POST /api/v1/inspection-requests - Buyer submits an inspection request
const createInspectionRequest = async (req, res) => {
  try {
    const buyerId = req.buyer.uid;
    const validation = validateInspectionRequestInput(req.body);
    if (!validation.valid) {
      return res.status(400).json({
        success: false,
        message: validation.message,
      });
    }

    const { propertyId, requestedDate, requestedSlot, message } = validation.data;
    const property = await propertyService.getPropertyById(propertyId);

    if (!propertyService.isPropertyPubliclyAvailable(property)) {
      return res.status(404).json({
        success: false,
        message: "Property not found or no longer available.",
      });
    }

    if (property.ownerId === buyerId) {
      return res.status(400).json({
        success: false,
        message: "You cannot request an inspection on your own property.",
      });
    }

    // Prevent duplicate active requests for the same buyer and property
    const existingSnap = await inspectionsCollection
      .where("buyerId", "==", buyerId)
      .get();

    const duplicate = existingSnap.docs.find((doc) => {
      const data = doc.data();
      return (
        data.propertyId === propertyId &&
        ACTIVE_REQUEST_STATUSES.has(data.status)
      );
    });

    if (duplicate) {
      return res.status(409).json({
        success: false,
        message:
          "You already have an active inspection request for this property.",
      });
    }

    const now = admin.firestore.FieldValue.serverTimestamp();
    const requestDoc = {
      buyerId,
      sellerId: property.ownerId,
      propertyId,
      propertyTitle: property.title || "Property",
      requestedDate,
      requestedSlot,
      confirmedDate: null,
      confirmedSlot: null,
      message,
      status: "PENDING",
      rejectionReason: "",
      buyerName: req.buyer.name || "Buyer",
      buyerEmail: req.buyer.email || "",
      buyerPhone: req.buyer.phone || "",
      createdAt: now,
      updatedAt: now,
    };

    const docRef = await inspectionsCollection.add(requestDoc);
    const savedDoc = await docRef.get();

    return res.status(201).json({
      success: true,
      message: "Inspection request submitted successfully.",
      request: formatInspectionDoc(savedDoc, property),
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: "Failed to submit inspection request.",
      error: error.message,
    });
  }
};

// GET /api/v1/inspection-requests/my-requests - Buyer views their own requests
const getBuyerInspectionRequests = async (req, res) => {
  try {
    const buyerId = req.buyer.uid;
    const snapshot = await inspectionsCollection
      .where("buyerId", "==", buyerId)
      .get();

    const propertyCache = {};
    const requests = [];

    for (const doc of snapshot.docs) {
      const data = doc.data();
      if (data.propertyId && !(data.propertyId in propertyCache)) {
        propertyCache[data.propertyId] = await propertyService.getPropertyById(
          data.propertyId
        );
      }
      requests.push(formatInspectionDoc(doc, propertyCache[data.propertyId]));
    }

    requests.sort(
      (a, b) => new Date(b.createdAt || 0) - new Date(a.createdAt || 0)
    );

    return res.status(200).json({
      success: true,
      requests,
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: "Failed to fetch your inspection requests.",
      error: error.message,
    });
  }
};

// PATCH /api/v1/inspection-requests/:id/cancel - Buyer cancels a PENDING request
const cancelBuyerInspectionRequest = async (req, res) => {
  try {
    const buyerId = req.buyer.uid;
    const docRef = inspectionsCollection.doc(req.params.id);
    const doc = await docRef.get();

    if (!doc.exists) {
      return res.status(404).json({
        success: false,
        message: "Inspection request not found.",
      });
    }

    const existing = doc.data();
    if (existing.buyerId !== buyerId) {
      return res.status(403).json({
        success: false,
        message: "Access denied: You can only cancel your own requests.",
      });
    }

    if (existing.status !== "PENDING") {
      return res.status(400).json({
        success: false,
        message:
          existing.status === "ACCEPTED"
            ? "Accepted inspection requests cannot be cancelled or modified directly."
            : `Cannot cancel request with status '${existing.status}'.`,
      });
    }

    await docRef.update({
      status: "CANCELLED",
      updatedAt: admin.firestore.FieldValue.serverTimestamp(),
    });

    const updatedDoc = await docRef.get();
    return res.status(200).json({
      success: true,
      message: "Inspection request cancelled.",
      request: formatInspectionDoc(updatedDoc),
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: "Failed to cancel inspection request.",
      error: error.message,
    });
  }
};

// GET /api/v1/seller/inspection-requests - Seller views incoming requests for their properties
const getSellerInspectionRequests = async (req, res) => {
  try {
    const sellerId = req.owner.uid;
    const snapshot = await inspectionsCollection
      .where("sellerId", "==", sellerId)
      .get();

    const propertyCache = {};
    const requests = [];

    for (const doc of snapshot.docs) {
      const data = doc.data();
      if (data.propertyId && !(data.propertyId in propertyCache)) {
        propertyCache[data.propertyId] = await propertyService.getPropertyById(
          data.propertyId
        );
      }
      requests.push(formatInspectionDoc(doc, propertyCache[data.propertyId]));
    }

    requests.sort(
      (a, b) => new Date(b.createdAt || 0) - new Date(a.createdAt || 0)
    );

    return res.status(200).json({
      success: true,
      requests,
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: "Failed to fetch inspection requests.",
      error: error.message,
    });
  }
};

// PATCH /api/v1/seller/inspection-requests/:id/accept - Atomic slot lock + accept
const acceptInspectionRequest = async (req, res) => {
  try {
    const sellerId = req.owner.uid;
    const requestId = req.params.id;
    const { confirmedDate: bodyDate, confirmedSlot: bodySlot } = req.body || {};

    if (bodyDate !== undefined && bodyDate !== "") {
      const cleanDate = String(bodyDate).trim();
      if (!isValidDateString(cleanDate) || isPastDate(cleanDate)) {
        return res.status(400).json({
          success: false,
          message: "Confirmed date must be a valid future or today date (YYYY-MM-DD).",
        });
      }
    }

    if (bodySlot !== undefined && bodySlot !== "") {
      if (!ALLOWED_SLOTS.includes(String(bodySlot).trim())) {
        return res.status(400).json({
          success: false,
          message: `Invalid time slot. Allowed slots: ${ALLOWED_SLOTS.join(", ")}.`,
        });
      }
    }

    const requestRef = inspectionsCollection.doc(requestId);

    const updatedRequest = await db.runTransaction(async (transaction) => {
      const requestSnap = await transaction.get(requestRef);
      if (!requestSnap.exists) {
        const err = new Error("Inspection request not found.");
        err.statusCode = 404;
        throw err;
      }

      const requestData = requestSnap.data();

      if (requestData.sellerId !== sellerId) {
        const err = new Error("Access denied: You can only manage your own property requests.");
        err.statusCode = 403;
        throw err;
      }

      if (requestData.status !== "PENDING") {
        const err = new Error(
          `Only PENDING requests can be accepted (current status: ${requestData.status}).`
        );
        err.statusCode = 400;
        throw err;
      }

      const propertyRef = db.collection("properties").doc(requestData.propertyId);
      const propertySnap = await transaction.get(propertyRef);

      if (!propertySnap.exists) {
        const err = new Error("Associated property no longer exists.");
        err.statusCode = 404;
        throw err;
      }

      const propertyData = propertySnap.data();
      if (propertyData.ownerId !== sellerId) {
        const err = new Error("Access denied: Property does not belong to you.");
        err.statusCode = 403;
        throw err;
      }

      if (
        propertyData.isDeleted ||
        propertyData.isArchived ||
        (propertyData.approvalStatus || "").toLowerCase() !== "approved" ||
        (propertyData.status || "Available").toLowerCase() !== "available"
      ) {
        const err = new Error("Cannot accept inspection: Property is no longer available.");
        err.statusCode = 400;
        throw err;
      }

      const finalDate =
        bodyDate && String(bodyDate).trim()
          ? String(bodyDate).trim()
          : requestData.requestedDate;
      const finalSlot =
        bodySlot && String(bodySlot).trim()
          ? String(bodySlot).trim()
          : requestData.requestedSlot;

      if (isPastDate(finalDate)) {
        const err = new Error("Cannot confirm an inspection for a past date.");
        err.statusCode = 400;
        throw err;
      }

      // Deterministic lock document prevents concurrent double-booking for same property + date + slot
      const lockId = buildSlotLockId(requestData.propertyId, finalDate, finalSlot);
      const lockRef = slotLocksCollection.doc(lockId);
      const lockSnap = await transaction.get(lockRef);

      if (lockSnap.exists) {
        const err = new Error(
          "This inspection slot is already booked for this property. Please suggest another date or time."
        );
        err.statusCode = 409;
        throw err;
      }

      const now = admin.firestore.FieldValue.serverTimestamp();
      transaction.set(lockRef, {
        requestId,
        propertyId: requestData.propertyId,
        sellerId,
        date: finalDate,
        slot: finalSlot,
        createdAt: now,
      });

      transaction.update(requestRef, {
        status: "ACCEPTED",
        confirmedDate: finalDate,
        confirmedSlot: finalSlot,
        updatedAt: now,
      });

      return {
        id: requestSnap.id,
        ...requestData,
        status: "ACCEPTED",
        confirmedDate: finalDate,
        confirmedSlot: finalSlot,
      };
    });

    return res.status(200).json({
      success: true,
      message: "Inspection request accepted and appointment confirmed.",
      request: updatedRequest,
    });
  } catch (error) {
    const statusCode = error.statusCode || 500;
    return res.status(statusCode).json({
      success: false,
      message: error.message || "Failed to accept inspection request.",
    });
  }
};

// PATCH /api/v1/seller/inspection-requests/:id/reject - Seller rejects request
const rejectInspectionRequest = async (req, res) => {
  try {
    const sellerId = req.owner.uid;
    const { rejectionReason = "" } = req.body || {};
    const docRef = inspectionsCollection.doc(req.params.id);
    const doc = await docRef.get();

    if (!doc.exists) {
      return res.status(404).json({
        success: false,
        message: "Inspection request not found.",
      });
    }

    const existing = doc.data();
    if (existing.sellerId !== sellerId) {
      return res.status(403).json({
        success: false,
        message: "Access denied: You can only manage your own property requests.",
      });
    }

    if (existing.status !== "PENDING") {
      return res.status(400).json({
        success: false,
        message: `Only PENDING requests can be rejected (current status: ${existing.status}).`,
      });
    }

    const cleanReason =
      typeof rejectionReason === "string" && rejectionReason.trim()
        ? rejectionReason.trim().slice(0, 500)
        : "Rejected by property owner.";

    await docRef.update({
      status: "REJECTED",
      rejectionReason: cleanReason,
      updatedAt: admin.firestore.FieldValue.serverTimestamp(),
    });

    const updatedDoc = await docRef.get();
    return res.status(200).json({
      success: true,
      message: "Inspection request rejected.",
      request: formatInspectionDoc(updatedDoc),
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: "Failed to reject inspection request.",
      error: error.message,
    });
  }
};

module.exports = {
  createInspectionRequest,
  getBuyerInspectionRequests,
  cancelBuyerInspectionRequest,
  getSellerInspectionRequests,
  acceptInspectionRequest,
  rejectInspectionRequest,
};
