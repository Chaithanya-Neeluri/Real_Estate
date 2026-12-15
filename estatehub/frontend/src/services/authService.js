import api from "./api";

// Register a new owner via the Express backend (existing endpoint)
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

// Unified role-aware registration (supports 'buyer' or 'owner')
export const registerUserApi = async (registrationData) => {
  const response = await api.post("/v1/auth/register", registrationData);
  return response.data;
};

// Unified role-aware Google Auth (supports 'buyer' or 'owner')
export const googleAuthUserApi = async (payload = {}) => {
  const response = await api.post("/v1/auth/google-auth", payload);
  return response.data;
};

// Fetch current authenticated user profile regardless of role
export const getCurrentUserApi = async () => {
  const response = await api.get("/v1/auth/me");
  return response.data;
};
