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

// Normalize property type query values (supports both UI labels and uppercase enums)
const normalizePropertyType = (value) => {
  if (!value) return "";
  const normalized = value.trim().toLowerCase().replace(/[\s_-]+/g, "");
  if (normalized === "apartment") return "apartment";
  if (normalized === "house" || normalized === "independenthouse") return "house";
  if (normalized === "villa") return "villa";
  if (normalized === "plot") return "plot";
  if (normalized === "commercial" || normalized === "commercialproperty") {
    return "commercial";
  }
  return normalized;
};

const normalizeListingType = (value) => {
  if (!value) return "";
  const normalized = value.trim().toLowerCase();
  if (normalized === "sale" || normalized === "buy") return "sale";
  if (normalized === "rent") return "rent";
  return normalized;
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

// Filter, sort, and paginate approved & available properties for Buyers
const searchPublicProperties = async ({
  search = "",
  city = "",
  type = "",
  listingType = "",
  minPrice = null,
  maxPrice = null,
  bedrooms = null,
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
  const cityLower = city.trim().toLowerCase();
  const normalizedType = normalizePropertyType(type);
  const normalizedListing = normalizeListingType(listingType);

  const filtered = allAvailable.filter((property) => {
    if (searchLower) {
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

      if (!haystack.includes(searchLower)) return false;
    }

    if (cityLower) {
      const locationText = [property.city, property.locality, property.address]
        .filter(Boolean)
        .join(" ")
        .toLowerCase();
      if (!locationText.includes(cityLower)) return false;
    }

    if (normalizedType) {
      if (normalizePropertyType(property.type) !== normalizedType) {
        return false;
      }
    }

    if (normalizedListing) {
      if (normalizeListingType(property.listingType) !== normalizedListing) {
        return false;
      }
    }

    if (minPrice !== null && Number(property.price) < minPrice) {
      return false;
    }

    if (maxPrice !== null && Number(property.price) > maxPrice) {
      return false;
    }

    if (bedrooms !== null) {
      if (bedrooms === "4+") {
        if (Number(property.bedrooms) < 4) return false;
      } else if (Number(property.bedrooms) !== Number(bedrooms)) {
        return false;
      }
    }

    return true;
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
  normalizePropertyType,
  normalizeListingType,
};
