import api from "./api";

const customerService = {
    getAll: () => api.get("/customers"),
    getById: (id) => api.get(`/customers/${id}`),
    create: (customerData) => api.post("/customers", customerData),
    update: (id, customerData) => api.put(`/customers/${id}`, customerData),
    delete: (id) => api.delete(`/customers/${id}`),
};

export default customerService;