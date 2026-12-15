import api from "./api";

export const submitPropertyReportApi = async (payload) => {
  const response = await api.post("/v1/property-reports", payload);
  return response.data;
};
