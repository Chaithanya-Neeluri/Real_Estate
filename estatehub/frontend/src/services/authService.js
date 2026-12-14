import api from "./api";

// Register a new owner via the Express backend
export const registerOwnerApi = async (registrationData) => {
  const response = await api.post("/owners/register", registrationData);
  return response.data;
};

// Verify Firebase ID token and fetch the owner's Firestore profile
export const getOwnerProfileApi = async () => {
  const response = await api.get("/owners/profile");
  return response.data;
};

// Sign in or register an owner with a Google Firebase ID token
export const googleAuthOwnerApi = async (payload = {}) => {
  const response = await api.post("/owners/google-auth", payload);
  return response.data;
};
