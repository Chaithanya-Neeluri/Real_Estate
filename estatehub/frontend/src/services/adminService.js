// Wraps admin API calls for authentication, listing review, and report status management.
import axios from "axios";

const adminApi = axios.create({
  baseURL: import.meta.env.VITE_API_BASE_URL || "http://localhost:5000/api",
  headers: {
    "Content-Type": "application/json",
  },
});

export const adminLoginApi = async (id, password) => {
  const response = await adminApi.post("/admin/login", { id, password });
  return response.data;
};

export const getAdminPropertiesApi = async (token) => {
  const response = await adminApi.get("/admin/properties", {
    headers: { Authorization: `Bearer ${token}` },
  });
  return response.data;
};

export const reviewPropertyApi = async (
  token,
  propertyId,
  approvalStatus,
  rejectionReason = ""
) => {
  const response = await adminApi.put(
    `/admin/properties/${propertyId}/review`,
    { approvalStatus, rejectionReason },
    { headers: { Authorization: `Bearer ${token}` } }
  );
  return response.data;
};

export const getAdminReportsApi = async (token) => {
  const response = await adminApi.get("/admin/reports", {
    headers: { Authorization: `Bearer ${token}` },
  });
  return response.data;
};

export const updateAdminReportStatusApi = async (token, reportId, status) => {
  const response = await adminApi.put(
    `/admin/reports/${reportId}/status`,
    { status },
    { headers: { Authorization: `Bearer ${token}` } }
  );
  return response.data;
};
