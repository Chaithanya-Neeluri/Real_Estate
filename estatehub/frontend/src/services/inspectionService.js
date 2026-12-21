// Wraps buyer and owner API calls for creating and managing property inspections.
import api from "./api";

// Buyer APIs
export const createInspectionRequestApi = async (payload) => {
  const response = await api.post("/v1/inspection-requests", payload);
  return response.data;
};

export const getBuyerInspectionsApi = async () => {
  const response = await api.get("/v1/inspection-requests/my-requests");
  return response.data;
};

export const cancelBuyerInspectionApi = async (requestId) => {
  const response = await api.patch(`/v1/inspection-requests/${requestId}/cancel`);
  return response.data;
};

// Seller/Owner APIs
export const getSellerInspectionsApi = async () => {
  const response = await api.get("/v1/seller/inspection-requests");
  return response.data;
};

export const acceptSellerInspectionApi = async (requestId, payload = {}) => {
  const response = await api.patch(
    `/v1/seller/inspection-requests/${requestId}/accept`,
    payload
  );
  return response.data;
};

export const rejectSellerInspectionApi = async (requestId, payload = {}) => {
  const response = await api.patch(
    `/v1/seller/inspection-requests/${requestId}/reject`,
    payload
  );
  return response.data;
};
