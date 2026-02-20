import api from "./api";

const authService = {
    login: async (username, password) => {
        const response = await api.post("/auth/login", { username, password });
        if (response.data.token) {
            localStorage.setItem("token", response.data.token);
            localStorage.setItem("userRole", response.data.role); // Store for RBAC
        }
        return response.data;
    },
    logout: () => {
        localStorage.removeItem("token");
        localStorage.removeItem("userRole");
        window.location.href = "/login";
    }
};

export default authService;