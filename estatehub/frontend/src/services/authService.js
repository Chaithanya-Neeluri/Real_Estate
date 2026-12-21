// Wraps backend endpoints for owner compatibility and unified user registration and profile lookup.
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

// Unified role-aware registration (supports 'buyer' or 'owner')
export const registerUserApi = async (registrationData) => {
  const response = await api.post("/v1/auth/register", registrationData);
  return response.data;
};

// Create the app profile for a Firebase-authenticated Google user if needed
export const registerGoogleUserApi = async (role) => {
  const response = await api.post("/v1/auth/google-profile", { role });
  return response.data;
};

// Fetch current authenticated user profile regardless of role
export const getCurrentUserApi = async () => {
  const response = await api.get("/v1/auth/me");
  return response.data;
};
