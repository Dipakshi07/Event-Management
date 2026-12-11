
import API from "./api";

const landingPageService = {
  getLandingPage: async (eventId) => {
    const response = await API.get(`/landing-pages/${eventId}`);
    return response.data;
  },

  updateLandingPage: async (eventId, data) => {
    const response = await API.put(`/landing-pages/${eventId}`, data);
    return response.data;
  }
};

export default landingPageService;
