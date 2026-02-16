import api from "./api";

const vehicleService = {
    getAll: () => api.get("/vehicles"),
    getById: (id) => api.get(`/vehicles/${id}`),
    create: (vehicleData) => api.post("/vehicles", vehicleData),
    update: (id, vehicleData) => api.put(`/vehicles/${id}`, vehicleData),
    delete: (id) => api.delete(`/vehicles/${id}`),
};

export default vehicleService;