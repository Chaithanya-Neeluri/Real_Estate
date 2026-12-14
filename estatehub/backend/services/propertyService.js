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
  return {
    id: doc.id,
    ...data,
    createdAt: toIsoString(data.createdAt),
    updatedAt: toIsoString(data.updatedAt),
  };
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
    properties.push(formatPropertyDoc(doc));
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
  return formatPropertyDoc(doc);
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

module.exports = {
  createProperty,
  getPropertiesByOwner,
  getPropertyById,
  updatePropertyById,
  deletePropertyById,
};
