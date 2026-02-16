import api from "./api";

const serviceRecordService = {
  getAll: () => api.get("/serviceRecords"),
  getById: (id) => api.get(`/serviceRecords/${id}`),
  create: (data) => api.post("/serviceRecords", data),
  update: (id, data) => api.put(`/serviceRecords/${id}`, data),
  delete: (id) => api.delete(`/serviceRecords/${id}`),
};

export default serviceRecordService;