
import API from "./api";

const eventService = {
  // Fetch all organization events
  getEvents: async (params = {}) => {
    const cleanParams = { ...params };

    if (
      typeof cleanParams.status === "string" &&
      cleanParams.status.toLowerCase() === "all"
    ) {
      delete cleanParams.status;
    }

    Object.keys(cleanParams).forEach((key) => {
      if (
        cleanParams[key] === "" ||
        cleanParams[key] === null ||
        cleanParams[key] === undefined
      ) {
        delete cleanParams[key];
      }
    });

    const response = await API.get("/events", {
      params: cleanParams
    });

    return response.data;
  },

  // Fetch single event
  getEventById: async (id) => {
    if (!id) {
      throw new Error("Event ID is required.");
    }

    const response = await API.get(
      `/events/${encodeURIComponent(id)}`
    );

    return response.data;
  },

  // Backward compatibility
  getEvent: async (id) => {
    return eventService.getEventById(id);
  },

  // Create event
  createEvent: async (data) => {
    const response = await API.post("/events", data);
    return response.data;
  },

  // Update event
  updateEvent: async (id, data) => {
    if (!id) {
      throw new Error("Event ID is required.");
    }

    const response = await API.put(
      `/events/${encodeURIComponent(id)}`,
      data
    );

    return response.data;
  },

  // Delete event
  deleteEvent: async (id) => {
    if (!id) {
      throw new Error("Event ID is required.");
    }

    const response = await API.delete(
      `/events/${encodeURIComponent(id)}`
    );

    return response.data;
  },

  // Publish event
  publishEvent: async (id) => {
    if (!id) {
      throw new Error("Event ID is required.");
    }

    const response = await API.patch(
      `/events/${encodeURIComponent(id)}/publish`
    );

    return response.data;
  }
};

export default eventService;
