// Centralize Firestore property formatting, availability checks, and listing data operations.
const { admin, db } = require("../config/firebase");

const propertiesCollection = db.collection("properties");

// Convert Firestore Timestamp or Date value to an ISO string
const toIsoString = (value) => {
  if (!value) return null;
  if (typeof value.toDate === "function") {
    return value.toDate().toISOString();
  }
  return new Date(value).toISOString();
};

const formatPropertyDoc = (doc) => {
  const data = doc.data();
  const images =
    Array.isArray(data.images) && data.images.length > 0
      ? data.images
      : data.imageUrl
      ? [data.imageUrl]
      : [];

  return {
    id: doc.id,
    ...data,
    listingType: data.listingType || "Sale",
    locality: data.locality || "",
    amenities: Array.isArray(data.amenities) ? data.amenities : [],
    images,
    createdAt: toIsoString(data.createdAt),
    updatedAt: toIsoString(data.updatedAt),
  };
};

const isPropertyPubliclyAvailable = (property) => {
  if (!property) return false;
  if (property.isDeleted || property.isArchived) return false;
  if ((property.approvalStatus || "").toLowerCase() !== "approved") return false;
  if ((property.status || "Available").toLowerCase() !== "available") return false;
  return true;
};

// Create a new property in Firestore
const createProperty = async (propertyData) => {
  const now = admin.firestore.FieldValue.serverTimestamp();
  const docRef = await propertiesCollection.add({
    ...propertyData,
    createdAt: now,
    updatedAt: now,
  });

  const savedDoc = await docRef.get();
  return formatPropertyDoc(savedDoc);
};

// Get all properties submitted by a specific owner
const getPropertiesByOwner = async (ownerId) => {
  const snapshot = await propertiesCollection
    .where("ownerId", "==", ownerId)
    .get();

  const properties = [];
  snapshot.forEach((doc) => {
    const formatted = formatPropertyDoc(doc);
    if (!formatted.isDeleted) {
      properties.push(formatted);
    }
  });

  // Sort newest first in JS to avoid requiring composite Firestore indexes
  properties.sort(
    (a, b) => new Date(b.createdAt || 0) - new Date(a.createdAt || 0)
  );
  return properties;
};

// Get a single property by document ID
const getPropertyById = async (propertyId) => {
  const doc = await propertiesCollection.doc(propertyId).get();
  if (!doc.exists) return null;
  const formatted = formatPropertyDoc(doc);
  if (formatted.isDeleted) return null;
  return formatted;
};

// Update an existing property document
const updatePropertyById = async (propertyId, updates) => {
  const docRef = propertiesCollection.doc(propertyId);
  await docRef.update({
    ...updates,
    updatedAt: admin.firestore.FieldValue.serverTimestamp(),
  });

  const updatedDoc = await docRef.get();
  return formatPropertyDoc(updatedDoc);
};

// Delete a property document
const deletePropertyById = async (propertyId) => {
  await propertiesCollection.doc(propertyId).delete();
};

// Search, sort, and paginate approved & available properties for Buyers
const searchPublicProperties = async ({
  search = "",
  sort = "newest",
  page = 1,
  limit = 12,
}) => {
  // Single-field equality query avoids requiring composite Firestore indexes
  const snapshot = await propertiesCollection
    .where("approvalStatus", "==", "approved")
    .get();

  const allAvailable = [];
  snapshot.forEach((doc) => {
    const property = formatPropertyDoc(doc);
    if (isPropertyPubliclyAvailable(property)) {
      allAvailable.push(property);
    }
  });

  const searchLower = search.trim().toLowerCase();
  const filtered = allAvailable.filter((property) => {
    if (!searchLower) return true;

    const haystack = [
      property.title,
      property.city,
      property.state,
      property.locality,
      property.address,
    ]
      .filter(Boolean)
      .join(" ")
      .toLowerCase();

    return haystack.includes(searchLower);
  });

  // Allowlisted sorting
  filtered.sort((a, b) => {
    if (sort === "price_asc") {
      return Number(a.price) - Number(b.price);
    }
    if (sort === "price_desc") {
      return Number(b.price) - Number(a.price);
    }
    // Default: newest first
    return new Date(b.createdAt || 0) - new Date(a.createdAt || 0);
  });

  const total = filtered.length;
  const totalPages = Math.max(1, Math.ceil(total / limit));
  const safePage = Math.min(page, totalPages);
  const startIndex = (safePage - 1) * limit;
  const paginated = filtered.slice(startIndex, startIndex + limit);

  return {
    properties: paginated,
    pagination: {
      page: safePage,
      limit,
      total,
      totalPages,
    },
  };
};

// Fetch public property details along with safe seller summary
const getPublicPropertyDetails = async (propertyId) => {
  const property = await getPropertyById(propertyId);
  if (!isPropertyPubliclyAvailable(property)) {
    return null;
  }

  let sellerInfo = {
    name: "Verified Property Owner",
  };

  if (property.ownerId) {
    const ownerDoc = await db.collection("users").doc(property.ownerId).get();
    if (ownerDoc.exists) {
      const ownerData = ownerDoc.data();
      sellerInfo = {
        name: ownerData.name || "Verified Property Owner",
      };
    }
  }

  return {
    ...property,
    seller: sellerInfo,
  };
};

module.exports = {
  createProperty,
  getPropertiesByOwner,
  getPropertyById,
  updatePropertyById,
  deletePropertyById,
  searchPublicProperties,
  getPublicPropertyDetails,
  isPropertyPubliclyAvailable,
};
