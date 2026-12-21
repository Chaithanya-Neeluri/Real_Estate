// Wraps backend requests for retrieving enquiries and updating their statuses.
import api from "./api";

export const getMyEnquiriesApi = async () => {
  const response = await api.get("/enquiries/my-enquiries");
  return response.data;
};

export const getEnquiryByIdApi = async (enquiryId) => {
  const response = await api.get(`/enquiries/${enquiryId}`);
  return response.data;
};

export const updateEnquiryStatusApi = async (enquiryId, status) => {
  const response = await api.put(`/enquiries/${enquiryId}/status`, { status });
  return response.data;
};
