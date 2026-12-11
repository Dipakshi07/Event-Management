
import API from "./api";

const formService = {
  getForm: async (eventId) => {
    const response = await API.get(`/forms/${eventId}`);
    return response.data;
  },

  updateForm: async (eventId, fields) => {
    const response = await API.put(`/forms/${eventId}`, {
      fields
    });

    return response.data;
  }
};

export default formService;
