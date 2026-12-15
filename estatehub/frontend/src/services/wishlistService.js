import api from "./api";

export const getWishlistApi = async () => {
  const response = await api.get("/v1/wishlist");
  return response.data;
};

export const addToWishlistApi = async (propertyId) => {
  const response = await api.post(`/v1/wishlist/${propertyId}`);
  return response.data;
};

export const removeFromWishlistApi = async (propertyId) => {
  const response = await api.delete(`/v1/wishlist/${propertyId}`);
  return response.data;
};
