// Wraps buyer catalogue and buyer-profile requests to the backend.
import api from "./api";

export const getBuyerPropertiesApi = async (params = {}) => {
  const response = await api.get("/v1/properties", { params });
  return response.data;
};

export const getBuyerPropertyByIdApi = async (propertyId) => {
  const response = await api.get(`/v1/properties/${propertyId}`);
  return response.data;
};

export const getBuyerProfileApi = async () => {
  const response = await api.get("/v1/buyer/profile");
  return response.data;
};

export const updateBuyerProfileApi = async (profileData) => {
  const response = await api.put("/v1/buyer/profile", profileData);
  return response.data;
};
