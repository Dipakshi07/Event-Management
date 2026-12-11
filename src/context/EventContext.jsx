
import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState
} from "react";

import { useAuth } from "./AuthContext";
import "./EventContext.css";

const EventContext = createContext(null);

const API_URL = (
  import.meta.env.VITE_API_URL || "http://localhost:5000"
).replace(/\/$/, "");

// Parse API response
async function parseResponse(response) {
  const contentType = response.headers.get("content-type") || "";

  let data = {};

  if (contentType.includes("application/json")) {
    data = await response.json();
  } else {
    const text = await response.text();
    data = {
      message: text || "Invalid server response."
    };
  }

  if (!response.ok) {
    throw new Error(
      data.message ||
      data.error ||
      `Request failed with status ${response.status}`
    );
  }

  return data;
}

// Extract events from API response
function getEventsFromResponse(data) {
  if (Array.isArray(data)) return data;

  if (Array.isArray(data?.events)) {
    return data.events;
  }

  if (Array.isArray(data?.data?.events)) {
    return data.data.events;
  }

  if (Array.isArray(data?.data)) {
    return data.data;
  }

  return [];
}

// Extract single event from API response
function getEventFromResponse(data) {
  return (
    data?.event ||
    data?.data?.event ||
    data?.data ||
    null
  );
}

export function EventProvider({ children }) {
  const {
    isAuthenticated,
    loading: authLoading
  } = useAuth();

  const [events, setEvents] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  // Fetch organization events
  const fetchEvents = useCallback(async (params = {}) => {
    if (!isAuthenticated) {
      setEvents([]);
      setLoading(false);
      return [];
    }

    try {
      setLoading(true);
      setError("");

      const query = new URLSearchParams();

      Object.entries(params).forEach(([key, value]) => {
        if (
          value !== undefined &&
          value !== null &&
          value !== "" &&
          !(key === "status" && value === "all")
        ) {
          query.append(key, String(value));
        }
      });

      const queryString = query.toString();

      const url = `${API_URL}/api/events${
        queryString ? `?${queryString}` : ""
      }`;

      const response = await fetch(url, {
        method: "GET",
        credentials: "include",
        headers: {
          Accept: "application/json"
        }
      });

      const data = await parseResponse(response);
      const eventList = getEventsFromResponse(data);

      setEvents(eventList);

      return eventList;

    } catch (err) {
      setError(err.message || "Unable to fetch events.");
      throw err;

    } finally {
      setLoading(false);
    }
  }, [isAuthenticated]);

  // Automatically fetch events after authentication
  useEffect(() => {
    if (authLoading) return;

    if (isAuthenticated) {
      fetchEvents().catch((err) => {
        console.error("Unable to fetch events:", err);
      });
    } else {
      setEvents([]);
      setLoading(false);
      setError("");
    }
  }, [authLoading, isAuthenticated, fetchEvents]);

  // Create event
  const createEvent = useCallback(async (eventData) => {
    try {
      setError("");

      if (!eventData || typeof eventData !== "object") {
        throw new Error("Invalid event data.");
      }

      if (
        typeof eventData.title !== "string" ||
        !eventData.title.trim()
      ) {
        throw new Error("Please enter a valid event title.");
      }

      const response = await fetch(`${API_URL}/api/events`, {
        method: "POST",
        credentials: "include",
        headers: {
          "Content-Type": "application/json",
          Accept: "application/json"
        },
        body: JSON.stringify(eventData)
      });

      const data = await parseResponse(response);
      const newEvent = getEventFromResponse(data);

      if (newEvent?._id) {
        setEvents((prev) => [
          newEvent,
          ...prev.filter(
            (event) => event._id !== newEvent._id
          )
        ]);
      }

      return data;

    } catch (err) {
      setError(err.message || "Unable to create event.");
      throw err;
    }
  }, []);

  // Update event
  const updateEvent = useCallback(async (eventId, eventData) => {
    try {
      setError("");

      if (!eventId) {
        throw new Error("Event ID is required.");
      }

      const response = await fetch(
        `${API_URL}/api/events/${eventId}`,
        {
          method: "PUT",
          credentials: "include",
          headers: {
            "Content-Type": "application/json",
            Accept: "application/json"
          },
          body: JSON.stringify(eventData)
        }
      );

      const data = await parseResponse(response);
      const updatedEvent = getEventFromResponse(data);

      if (updatedEvent?._id) {
        setEvents((prev) =>
          prev.map((event) =>
            event._id === eventId
              ? updatedEvent
              : event
          )
        );
      }

      return data;

    } catch (err) {
      setError(err.message || "Unable to update event.");
      throw err;
    }
  }, []);

  // Delete event
  const deleteEvent = useCallback(async (eventId) => {
    try {
      setError("");

      if (!eventId) {
        throw new Error("Event ID is required.");
      }

      const response = await fetch(
        `${API_URL}/api/events/${eventId}`,
        {
          method: "DELETE",
          credentials: "include",
          headers: {
            Accept: "application/json"
          }
        }
      );

      const data = await parseResponse(response);

      setEvents((prev) =>
        prev.filter((event) => event._id !== eventId)
      );

      return data;

    } catch (err) {
      setError(err.message || "Unable to delete event.");
      throw err;
    }
  }, []);

  // Get event by ID from current state
  const getEventById = useCallback(
    (eventId) => {
      return (
        events.find(
          (event) => event._id === eventId
        ) || null
      );
    },
    [events]
  );

  // Clear error
  const clearError = useCallback(() => {
    setError("");
  }, []);

  // Context value
  const value = useMemo(() => ({
    events,
    loading,
    error,

    fetchEvents,
    refreshEvents: fetchEvents,

    createEvent,
    updateEvent,
    deleteEvent,

    getEventById,
    clearError,
    setEvents
  }), [
    events,
    loading,
    error,
    fetchEvents,
    createEvent,
    updateEvent,
    deleteEvent,
    getEventById,
    clearError
  ]);

  return (
    <EventContext.Provider value={value}>
      {children}
    </EventContext.Provider>
  );
}

// Custom hook
export function useEvents() {
  const context = useContext(EventContext);

  if (!context) {
    throw new Error(
      "useEvents must be used inside EventProvider."
    );
  }

  return context;
}

export default EventContext;
