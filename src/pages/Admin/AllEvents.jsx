import { useEffect, useMemo, useState } from "react";
import { Link } from "react-router-dom";
import {
  CalendarDays,
  Search,
  Trash2,
  RefreshCw,
  ArrowLeft,
  Eye
} from "lucide-react";
import "./AllEvents.css";

const API_URL = import.meta.env.VITE_API_URL || "";

function AllEvents() {
  const [events, setEvents] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");
  const [deletingId, setDeletingId] = useState(null);

  const fetchEvents = async () => {
    try {
      setLoading(true);
      setError("");

      const response = await fetch(`${API_URL}/api/admin/events`, {
        credentials: "include"
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Unable to fetch events.");
      }

      setEvents(
        Array.isArray(data.events)
          ? data.events
          : Array.isArray(data.data?.events)
            ? data.data.events
            : Array.isArray(data.data)
              ? data.data
              : []
      );
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchEvents();
  }, []);

  const filteredEvents = useMemo(() => {
    return events.filter((event) => {
      const searchText = search.toLowerCase();

      const matchesSearch =
        (event.title || "").toLowerCase().includes(searchText) ||
        (event.category || "").toLowerCase().includes(searchText) ||
        (event.organization?.name || event.organizationName || "")
          .toLowerCase()
          .includes(searchText);

      const status = String(event.status || "").toLowerCase();

      const matchesStatus =
        statusFilter === "all" ||
        (statusFilter === "published" &&
          (event.isPublished === true || status === "published")) ||
        (statusFilter === "draft" &&
          (!event.isPublished || status === "draft")) ||
        (statusFilter === "closed" && status === "closed");

      return matchesSearch && matchesStatus;
    });
  }, [events, search, statusFilter]);

  const handleDelete = async (eventId) => {
    const confirmed = window.confirm(
      "Are you sure you want to delete this event? This action cannot be undone."
    );

    if (!confirmed) return;

    try {
      setDeletingId(eventId);

      const response = await fetch(`${API_URL}/api/admin/events/${eventId}`, {
        method: "DELETE",
        credentials: "include"
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Failed to delete event.");
      }

      setEvents((prev) => prev.filter((event) => event._id !== eventId));
    } catch (err) {
      alert(err.message);
    } finally {
      setDeletingId(null);
    }
  };

  const getStatus = (event) => {
    if (event.status === "closed") return "closed";
    if (event.status === "cancelled") return "cancelled";
    if (event.isPublished || event.status === "published") return "published";
    return "draft";
  };

  return (
    <div className="all-events-page">
      <div className="all-events-header">
        <div>
          <Link to="/admin/dashboard" className="admin-back-link">
            <ArrowLeft size={16} /> Dashboard
          </Link>
          <h1>All Events</h1>
          <p>View and manage events created across the platform.</p>
        </div>

        <button className="events-refresh-btn" onClick={fetchEvents}>
          <RefreshCw size={17} /> Refresh
        </button>
      </div>

      <div className="events-summary">
        <div>
          <span>Total Events</span>
          <h2>{events.length}</h2>
        </div>
        <div>
          <span>Published Events</span>
          <h2>{events.filter((event) => getStatus(event) === "published").length}</h2>
        </div>
        <div>
          <span>Draft Events</span>
          <h2>{events.filter((event) => getStatus(event) === "draft").length}</h2>
        </div>
      </div>

      <div className="events-table-card">
        <div className="events-toolbar">
          <div className="events-search">
            <Search size={18} />
            <input
              type="text"
              placeholder="Search event or organization..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
          </div>

          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
          >
            <option value="all">All Status</option>
            <option value="published">Published</option>
            <option value="draft">Draft</option>
            <option value="closed">Closed</option>
          </select>
        </div>

        {error && <div className="events-error">{error}</div>}

        {loading ? (
          <div className="events-empty">
            <RefreshCw className="events-spinner" size={25} />
            <p>Loading events...</p>
          </div>
        ) : filteredEvents.length === 0 ? (
          <div className="events-empty">
            <CalendarDays size={35} />
            <h3>No events found</h3>
            <p>Try changing your search or status filter.</p>
          </div>
        ) : (
          <div className="events-table-wrapper">
            <table className="events-table">
              <thead>
                <tr>
                  <th>Event</th>
                  <th>Organization</th>
                  <th>Date</th>
                  <th>Registrations</th>
                  <th>Status</th>
                  <th>Actions</th>
                </tr>
              </thead>

              <tbody>
                {filteredEvents.map((event) => {
                  const status = getStatus(event);

                  return (
                    <tr key={event._id}>
                      <td>
                        <div className="event-name-cell">
                          <div className="event-table-icon">
                            <CalendarDays size={19} />
                          </div>
                          <div>
                            <strong>{event.title}</strong>
                            <span>{event.category || "General"}</span>
                          </div>
                        </div>
                      </td>

                      <td>
                        {event.organization?.name ||
                          event.organizationName ||
                          "Unknown"}
                      </td>

                      <td>
                        {event.startDate
                          ? new Date(event.startDate).toLocaleDateString()
                          : event.date
                            ? new Date(event.date).toLocaleDateString()
                            : "—"}
                      </td>

                      <td>
                        {event.registrationCount ??
                          event.totalRegistrations ??
                          0}
                      </td>

                      <td>
                        <span className={`event-status ${status}`}>
                          {status}
                        </span>
                      </td>

                      <td>
                        <div className="event-action-buttons">
                          <button
                            title="View event"
                            onClick={() =>
                              window.open(`/event/${event.slug}`, "_blank")
                            }
                            disabled={!event.slug}
                          >
                            <Eye size={17} />
                          </button>

                          <button
                            className="delete-event-btn"
                            title="Delete event"
                            onClick={() => handleDelete(event._id)}
                            disabled={deletingId === event._id}
                          >
                            <Trash2 size={17} />
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}

        <div className="events-table-footer">
          Showing {filteredEvents.length} of {events.length} events
        </div>
      </div>
    </div>
  );
}

export default AllEvents;