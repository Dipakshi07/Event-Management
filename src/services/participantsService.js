
const API_URL = (
  import.meta.env.VITE_API_URL || "http://localhost:5000"
).replace(/\/$/, "");

const request = async (endpoint, options = {}) => {
  const response = await fetch(`${API_URL}/api${endpoint}`, {
    credentials: "include",
    ...options,
    headers: {
      ...(options.body instanceof FormData
        ? {}
        : { "Content-Type": "application/json" }),
      ...options.headers
    }
  });

  const contentType = response.headers.get("content-type");
  const data = contentType?.includes("application/json")
    ? await response.json()
    : await response.text();

  if (!response.ok || data?.success === false) {
    throw new Error(
      data?.message || "Something went wrong. Please try again."
    );
  }

  return data;
};

const participantService = {
  // Get all participants
  getAll: (params = {}) => {
    const query = new URLSearchParams(params).toString();

    return request(`/participants${query ? `?${query}` : ""}`);
  },

  // Get organization events for the form
  getEvents: () => request("/events"),

  // Add participant manually
  create: (payload) =>
    request("/participants", {
      method: "POST",
      body: JSON.stringify(payload)
    }),

  // Edit participant
  update: (registrationId, payload) =>
    request(`/participants/${encodeURIComponent(registrationId)}`, {
      method: "PUT",
      body: JSON.stringify(payload)
    }),

  // Approve / Reject participant
  updateStatus: (registrationId, status) =>
    request(`/participants/${encodeURIComponent(registrationId)}/status`, {
      method: "PATCH",
      body: JSON.stringify({ status })
    }),

  // Delete participant
  delete: (registrationId) =>
    request(`/participants/${encodeURIComponent(registrationId)}`, {
      method: "DELETE"
    }),

  // Check in participant
  checkIn: (registrationId) =>
    request(
      `/participants/${encodeURIComponent(registrationId)}/check-in`,
      { method: "PATCH" }
    ),

  // Export CSV
  exportUrl: (params = {}) => {
    const query = new URLSearchParams(params).toString();

    return `${API_URL}/api/participants/export${query ? `?${query}` : ""}`;
  },

  // Get public event
  getPublicEvent: (slug) =>
    request(`/public/events/${encodeURIComponent(slug)}`),

  // Public registration
  registerPublic: (slug, payload) =>
    request(`/public/events/${encodeURIComponent(slug)}/register`, {
      method: "POST",
      body: JSON.stringify(payload)
    })
};

export default participantService;
