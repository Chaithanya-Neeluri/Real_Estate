// Add, list, and remove properties saved by the authenticated buyer.
const { admin, db } = require("../config/firebase");
const propertyService = require("../services/propertyService");

const wishlistCollection = db.collection("wishlists");

const toIsoString = (value) => {
  if (!value) return null;
  if (typeof value.toDate === "function") {
    return value.toDate().toISOString();
  }
  return new Date(value).toISOString();
};

// POST /api/v1/wishlist/:propertyId
const addToWishlist = async (req, res) => {
  try {
    const userId = req.buyer.uid;
    const { propertyId } = req.params;

    if (!propertyId) {
      return res.status(400).json({
        success: false,
        message: "Property ID is required.",
      });
    }

    const property = await propertyService.getPropertyById(propertyId);
    if (!propertyService.isPropertyPubliclyAvailable(property)) {
      return res.status(404).json({
        success: false,
        message: "Property not found or unavailable.",
      });
    }

    // Deterministic doc ID guarantees one entry per (userId, propertyId)
    const docId = `${userId}_${propertyId}`;
    const docRef = wishlistCollection.doc(docId);

    try {
      await docRef.create({
        userId,
        propertyId,
        createdAt: admin.firestore.FieldValue.serverTimestamp(),
      });
    } catch (createError) {
      if (createError.code === 6 || /already exists/i.test(createError.message)) {
        return res.status(409).json({
          success: false,
          message: "Property is already in your wishlist.",
        });
      }
      throw createError;
    }

    return res.status(201).json({
      success: true,
      message: "Property added to wishlist.",
      item: {
        id: docId,
        userId,
        propertyId,
      },
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: "Failed to add property to wishlist.",
      error: error.message,
    });
  }
};

// GET /api/v1/wishlist
const getMyWishlist = async (req, res) => {
  try {
    const userId = req.buyer.uid;
    const snapshot = await wishlistCollection
      .where("userId", "==", userId)
      .get();

    const rawEntries = [];
    snapshot.forEach((doc) => {
      const data = doc.data();
      rawEntries.push({
        id: doc.id,
        userId: data.userId,
        propertyId: data.propertyId,
        createdAt: toIsoString(data.createdAt),
      });
    });

    rawEntries.sort(
      (a, b) => new Date(b.createdAt || 0) - new Date(a.createdAt || 0)
    );

    const wishlist = await Promise.all(
      rawEntries.map(async (entry) => {
        const property = await propertyService.getPropertyById(entry.propertyId);
        const isAvailable = propertyService.isPropertyPubliclyAvailable(property);

        let unavailableReason = "";
        if (!property) {
          unavailableReason = "This property listing has been removed.";
        } else if (!isAvailable) {
          unavailableReason =
            (property.status || "").toLowerCase() !== "available"
              ? `This property is currently marked as ${property.status}.`
              : "This property is currently unavailable.";
        }

        return {
          ...entry,
          isAvailable,
          unavailableReason,
          property: property
            ? {
                id: property.id,
                title: property.title,
                type: property.type,
                listingType: property.listingType,
                city: property.city,
                state: property.state,
                locality: property.locality,
                price: property.price,
                area: property.area,
                bedrooms: property.bedrooms,
                bathrooms: property.bathrooms,
                imageUrl: property.imageUrl,
                status: property.status,
              }
            : null,
        };
      })
    );

    return res.status(200).json({
      success: true,
      count: wishlist.length,
      wishlist,
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: "Failed to fetch wishlist.",
      error: error.message,
    });
  }
};

// DELETE /api/v1/wishlist/:propertyId
const removeFromWishlist = async (req, res) => {
  try {
    const userId = req.buyer.uid;
    const { propertyId } = req.params;
    const docId = `${userId}_${propertyId}`;
    const docRef = wishlistCollection.doc(docId);
    const doc = await docRef.get();

    if (!doc.exists) {
      return res.status(404).json({
        success: false,
        message: "Wishlist item not found.",
      });
    }

    if (doc.data().userId !== userId) {
      return res.status(403).json({
        success: false,
        message: "Access denied: You can only modify your own wishlist.",
      });
    }

    await docRef.delete();

    return res.status(200).json({
      success: true,
      message: "Property removed from wishlist.",
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: "Failed to remove property from wishlist.",
      error: error.message,
    });
  }
};

module.exports = {
  addToWishlist,
  getMyWishlist,
  removeFromWishlist,
};
