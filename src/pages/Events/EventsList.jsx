
import { useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";

import {
  Plus,
  Search,
  CalendarDays,
  MapPin,
  Users,
  MoreVertical,
  Eye,
  Pencil,
  Trash2,
  Filter,
  ArrowUpRight,
  ExternalLink,
} from "lucide-react";

import { useEvents } from "../../hooks/useEvents";
import Loader from "../../Components/Loader";
import EmptyState from "../../Components/EmptyState";

import "./EventsList.css";

const EventsList = () => {
  const navigate = useNavigate();

  const {
    events = [],
    loading = false,
    deleteEvent,
  } = useEvents();

  const [search, setSearch] = useState("");
  const [status, setStatus] = useState("All");
  const [category, setCategory] = useState("All");
  const [menuId, setMenuId] = useState(null);
  const [deletingId, setDeletingId] = useState(null);

  const categories = useMemo(() => {
    return [
      "All",
      ...new Set(
        events
          .map((event) => event.category)
          .filter(Boolean)
      ),
    ];
  }, [events]);

  const getEventStatus = (event) => {
    return String(
      event.status ||
      (event.isPublished ? "published" : "draft")
    ).toLowerCase();
  };

  const filteredEvents = useMemo(() => {
    return events.filter((event) => {
      const searchText = search.toLowerCase().trim();

      const title = (event.title || "").toLowerCase();
      const venue = (event.venue || "").toLowerCase();
      const location = (event.location || "").toLowerCase();
      const eventCategory = (event.category || "").toLowerCase();

      const matchesSearch =
        title.includes(searchText) ||
        venue.includes(searchText) ||
        location.includes(searchText) ||
        eventCategory.includes(searchText);

      const eventStatus = getEventStatus(event);

      const matchesStatus =
        status === "All" ||
        eventStatus === status.toLowerCase();

      const matchesCategory =
        category === "All" ||
        event.category === category;

      return (
        matchesSearch &&
        matchesStatus &&
        matchesCategory
      );
    });
  }, [events, search, status, category]);

  const handleDelete = async (eventId) => {
    const confirmed = window.confirm(
      "Are you sure you want to delete this event? This action cannot be undone."
    );

    if (!confirmed) return;

    try {
      setDeletingId(eventId);

      await deleteEvent(eventId);

      setMenuId(null);
    } catch (error) {
      window.alert(
        error.message || "Unable to delete event."
      );
    } finally {
      setDeletingId(null);
    }
  };

  
const openPublicEvent = (event) => {
  setMenuId(null);

  const slug = String(event?.slug || "").trim();

  if (!slug) {
    window.alert(
      "Public URL is not available. Please edit and save the event, then publish it."
    );
    return;
  }

  if (getEventStatus(event) !== "published") {
    window.alert(
      "Please publish this event before opening its public page."
    );
    return;
  }

  navigate(`/event/${encodeURIComponent(slug)}`);
};


  const openEditEvent = (eventId) => {
    if (!eventId) {
      window.alert("Event ID is missing.");
      return;
    }

    setMenuId(null);
    navigate(`/events/${eventId}/edit`);
  };

  const openPublicEvent = (event) => {
    setMenuId(null);

    const slug = String(event?.slug || "").trim();

    if (!slug) {
      window.alert(
        "Public URL is not available. Please edit and save the event, then publish it."
      );
      return;
    }

    if (getEventStatus(event) !== "published") {
      window.alert(
        "Please publish this event before opening its public page."
      );
      return;
    }

    const publicUrl =
      `${window.location.origin}/event/${encodeURIComponent(slug)}`;

    window.open(
      publicUrl,
      "_blank",
      "noopener,noreferrer"
    );
  };

  if (loading) {
    return <Loader text="Loading events..." />;
  }

  return (
    <div className="events-page">
      <div className="events-heading">
        <div>
          <span className="eyebrow">
            EVENT MANAGEMENT
          </span>

          <h1>My Events</h1>

          <p>
            Create, manage and track all your events in one place.
          </p>
        </div>

        <button
          className="create-event-btn"
          onClick={() => navigate("/events/create")}
        >
          <Plus size={19} />
          Create Event
        </button>
      </div>

      <div className="events-toolbar">
        <div className="events-search">
          <Search size={19} />

          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search events or locations..."
          />

          {search && (
            <button
              type="button"
              className="clear-search-btn"
              onClick={() => setSearch("")}
              aria-label="Clear search"
            >
              ×
            </button>
          )}
        </div>

        <div className="events-filters">
          <div className="filter-control">
            <Filter size={17} />

            <select
              value={status}
              onChange={(e) => setStatus(e.target.value)}
            >
              <option value="All">All Status</option>
              <option value="Published">Published</option>
              <option value="Draft">Draft</option>
              <option value="Cancelled">Cancelled</option>
              <option value="Completed">Completed</option>
            </select>
          </div>

          <select
            className="category-filter"
            value={category}
            onChange={(e) => setCategory(e.target.value)}
          >
            {categories.map((item) => (
              <option value={item} key={item}>
                {item === "All" ? "All Categories" : item}
              </option>
            ))}
          </select>
        </div>
      </div>

      <div className="events-results">
        <span>
          Showing{" "}
          <strong>{filteredEvents.length}</strong>{" "}
          of {events.length} events
        </span>

        {(search || status !== "All" || category !== "All") && (
          <button
            className="clear-filters-btn"
            onClick={() => {
              setSearch("");
              setStatus("All");
              setCategory("All");
            }}
          >
            Clear filters
          </button>
        )}
      </div>

      {filteredEvents.length === 0 ? (
        <EmptyState
          title={
            events.length === 0
              ? "No events created yet"
              : "No events found"
          }
          description={
            events.length === 0
              ? "Create your first event and start managing registrations."
              : "Try changing your search or filters to find events."
          }
          actionText={
            events.length === 0
              ? "Create Event"
              : undefined
          }
          onAction={() => navigate("/events/create")}
        />
      ) : (
        <div className="events-grid">
          {filteredEvents.map((event) => {
            const eventId = event._id || event.id;
            const eventStatus = getEventStatus(event);

            const registrationCount =
              event.totalRegistrations ??
              (Array.isArray(event.registrations)
                ? event.registrations.length
                : Number(event.registrations) || 0);

            const isPublished =
              eventStatus === "published";

            return (
              <article
                className="event-card"
                key={eventId}
              >
                <div className="event-cover">
                  {event.banner ? (
                    <img
                      src={event.banner}
                      alt={event.title || "Event banner"}
                    />
                  ) : (
                    <div className="event-cover-placeholder">
                      <CalendarDays size={42} />
                      <span>EVENT</span>
                    </div>
                  )}

                  <span
                    className={`event-status ${eventStatus}`}
                  >
                    {eventStatus}
                  </span>

                  <button
                    className="event-menu-btn"
                    onClick={() =>
                      setMenuId(
                        menuId === eventId ? null : eventId
                      )
                    }
                    aria-label="Event options"
                    aria-expanded={menuId === eventId}
                  >
                    <MoreVertical size={20} />
                  </button>

                  {menuId === eventId && (
                    <div className="event-menu">
                      <button
                        onClick={() => openEventDetails(eventId)}
                      >
                        <Eye size={16} />
                        View details
                      </button>

                      {isPublished && (
                        <button
                          onClick={() => openPublicEvent(event)}
                          disabled={!event.slug}
                        >
                          <ExternalLink size={16} />
                          View public page
                        </button>
                      )}

                      <button
                        onClick={() => openEditEvent(eventId)}
                      >
                        <Pencil size={16} />
                        Edit event
                      </button>

                      <button
                        className="delete-option"
                        disabled={deletingId === eventId}
                        onClick={() => handleDelete(eventId)}
                      >
                        <Trash2 size={16} />
                        {deletingId === eventId
                          ? "Deleting..."
                          : "Delete event"}
                      </button>
                    </div>
                  )}
                </div>

                <div className="event-card-content">
                  <span className="event-category">
                    {event.category || "General"}
                  </span>

                  <h3>
                    {event.title || "Untitled Event"}
                  </h3>

                  <div className="event-meta">
                    <span>
                      <CalendarDays size={16} />

                      {event.startDate
                        ? new Date(
                            event.startDate
                          ).toLocaleDateString("en-IN", {
                            day: "numeric",
                            month: "short",
                            year: "numeric",
                          })
                        : "Date not set"}
                    </span>

                    <span>
                      <MapPin size={16} />

                      {String(event.eventType).toLowerCase() === "online"
                        ? "Online Event"
                        : event.venue ||
                          event.location ||
                          "Location not set"}
                    </span>
                  </div>

                  <div className="event-card-footer">
                    <div className="event-attendees">
                      <Users size={17} />

                      <span>
                        {registrationCount} registrations
                      </span>
                    </div>

                    <button
                      className="event-open-btn"
                      onClick={() => openEventDetails(eventId)}
                      aria-label="Open event details"
                    >
                      <ArrowUpRight size={19} />
                    </button>
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      )}
    </div>
  );
};

export default EventsList;
