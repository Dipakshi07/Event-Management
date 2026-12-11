
import axios from "axios";

const API = axios.create({
  baseURL: import.meta.env.VITE_API_URL || "https://event-management-backend-d4dl.onrender.com/api",
  withCredentials: true,
  headers: {
    "Content-Type": "application/json"
  },
  timeout: 15000
});

// Request interceptor
API.interceptors.request.use(
  (config) => {
    // Cookie-based authentication is handled automatically
    // by the browser when withCredentials is enabled.

    return config;
  },
  (error) => Promise.reject(error)
);

// Response interceptor
API.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401) {
      console.warn("Authentication required or session expired");
    }

    return Promise.reject(error);
  }
);

export default API;
