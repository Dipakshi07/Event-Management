
import {
  useEvents as useEventsContext
} from "../context/EventContext";

function useEvents() {
  const eventsContext = useEventsContext();

  return {
    // State
    events: eventsContext.events,
    loading: eventsContext.loading,
    error: eventsContext.error,

    // Fetch operations
    fetchEvents: eventsContext.fetchEvents,
    refreshEvents: eventsContext.refreshEvents,

    // CRUD operations
    createEvent: eventsContext.createEvent,
    updateEvent: eventsContext.updateEvent,
    deleteEvent: eventsContext.deleteEvent,

    // Utility functions
    getEventById: eventsContext.getEventById,
    clearError: eventsContext.clearError,
    setEvents: eventsContext.setEvents
  };
}

export { useEvents };

export default useEvents;
