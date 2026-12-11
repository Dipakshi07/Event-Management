
import API from "./api";

const authService = {
  signup: async (data) => {
    const response = await API.post("/auth/signup", data);
    return response.data;
  },

  login: async (data) => {
    const response = await API.post("/auth/login", data);
    return response.data;
  },

  getMe: async () => {
    const response = await API.get("/auth/me");
    return response.data;
  },

  updateProfile: async (data) => {
    const response = await API.put("/auth/profile", data);
    return response.data;
  },

  logout: async () => {
    const response = await API.post("/auth/logout");
    return response.data;
  },

  adminLogin: async (data) => {
    const response = await API.post("/auth/admin/login", data);
    return response.data;
  },

  adminLogout: async () => {
    const response = await API.post("/auth/admin/logout");
    return response.data;
  }
};

export default authService;
