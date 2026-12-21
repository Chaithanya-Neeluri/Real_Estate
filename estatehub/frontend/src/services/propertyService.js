// Wraps owner listing requests for fetching, creating, updating, and deleting properties.
import api from "./api";

export const getMyPropertiesApi = async () => {
  const response = await api.get("/properties/my-properties");
  return response.data;
};

export const getPropertyByIdApi = async (propertyId) => {
  const response = await api.get(`/properties/${propertyId}`);
  return response.data;
};

export const createPropertyApi = async (propertyData) => {
  const response = await api.post("/properties", propertyData);
  return response.data;
};

export const updatePropertyApi = async (propertyId, propertyData) => {
  const response = await api.put(`/properties/${propertyId}`, propertyData);
  return response.data;
};

export const deletePropertyApi = async (propertyId) => {
  const response = await api.delete(`/properties/${propertyId}`);
  return response.data;
};
