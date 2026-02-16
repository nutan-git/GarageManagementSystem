import axios from 'axios';

const API_URL = "https://localhost:44353/api";

const api = axios.create({
    baseURL: API_URL,
    headers: {
        'Content-Type': 'application/json',
    },
});

export default api;