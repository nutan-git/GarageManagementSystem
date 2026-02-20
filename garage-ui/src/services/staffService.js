import api from "./api";

const staffService = {
    getAll: () => api.get('/users'),
    getById: (id) => api.get(`/users/${id}`),
    create: (staffData) => api.post('/users', staffData),
    update: (id, staffData) => api.put(`/users/${id}`, staffData),
    delete: (id) => api.delete(`/users/${id}`),
};

export default staffService;