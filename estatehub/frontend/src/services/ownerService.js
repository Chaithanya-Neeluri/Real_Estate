// Wraps owner dashboard-statistics and profile-update requests to the backend.
import api from "./api";

// Fetch owner dashboard statistics, recent properties, and recent enquiries
export const getOwnerDashboardApi = async () => {
  const response = await api.get("/owners/dashboard");
  return response.data;
};

// Update owner's name and phone number
export const updateOwnerProfileApi = async (profileData) => {
  const response = await api.put("/owners/profile", profileData);
  return response.data;
};
