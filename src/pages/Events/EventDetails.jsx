
import { useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";

import {
  ArrowLeft,
  Pencil,
  Users,
  CalendarDays,
  MapPin,
  Clock,
  Globe,
  Building2,
  BarChart3,
  ExternalLink,
  Trash2,
  Mail
} from "lucide-react";

import { useEvents } from "../../hooks/useEvents";
import Loader from "../../Components/Loader";
import "./EventDetails.css";

const EventDetails = () => {
  const { eventId } = useParams();
  const navigate = useNavigate();

  const { getEventById, deleteEvent } = useEvents();

  const [event, setEvent] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [deleting, setDeleting] = useState(false);

  // Fetch event details
  useEffect(() => {
    let isMounted = true;

    const fetchEvent = async () => {
      if (!eventId) {
        setError("Event ID is missing.");
        setLoading(false);
        return;
      }

      try {
        setLoading(true);
        setError("");

        // await works with both Promises and normal values
        const response = await getEventById(eventId);

        if (!isMounted) return;

        // Handle different API response structures
        const eventData =
          response?.event ||
          response?.data?.event ||
          response?.data ||
          response;

        if (!eventData || !eventData._id) {
          throw new Error(
            response?.message || "Event not found."
          );
        }

        setEvent(eventData);
      } catch (err) {
        console.error("Get Event Details Error:", err);

        if (isMounted) {
          setError(
            err?.response?.data?.message ||
            err?.message ||
            "Unable to load event."
          );
          setEvent(null);
        }
      } finally {
        if (isMounted) {
          setLoading(false);
        }
      }
    };

    fetchEvent();

    return () => {
      isMounted = false;
    };
  }, [eventId, getEventById]);

  // Delete event
  const handleDelete = async () => {
    const confirmed = window.confirm(
      "Are you sure you want to delete this event permanently?"
    );

    if (!confirmed) return;

    try {
      setDeleting(true);
      setError("");

      await deleteEvent(eventId);

      navigate("/events", { replace: true });
    } catch (err) {
      console.error("Delete Event Error:", err);

      setError(
        err?.response?.data?.message ||
        err?.message ||
        "Unable to delete event."
      );

      setDeleting(false);
    }
  };

  if (loading) {
    return <Loader />;
  }

  if (!event) {
    return (
      <div className="event-details-page">
        <div className="details-error">
          {error || "Event not found."}
        </div>

        <button
          type="button"
          onClick={() => navigate("/events")}
        >
          <ArrowLeft size={17} />
          Back to Events
        </button>
      </div>
    );
  }

  const status = event.status || "draft";

  const registrations = Number(
    event.totalRegistrations || 0
  );

  // Calculate ticket capacity
  const ticketCapacity = Array.isArray(event.tickets)
    ? event.tickets.reduce(
        (total, ticket) =>
          total + Number(ticket.quantity || 0),
        0
      )
    : 0;

  // Use maxRegistrations if ticket capacity is not configured
  const configuredCapacity = Number(
    event.registrationSettings?.maxRegistrations || 0
  );

  const capacity =
    ticketCapacity > 0
      ? ticketCapacity
      : configuredCapacity > 0
      ? configuredCapacity
      : 0;

  const seatsLeft =
    capacity > 0
      ? Math.max(capacity - registrations, 0)
      : null;

  const eventType = String(
    event.eventType || "offline"
  ).toLowerCase();

  const isOnline = eventType === "online";
  const isHybrid = eventType === "hybrid";

  const publicUrl = event.slug
    ? `/event/${event.slug}`
    : null;

  const openPublicPage = () => {
    if (!publicUrl) return;

    window.open(
      publicUrl,
      "_blank",
      "noopener,noreferrer"
    );
  };

  return (
    <div className="event-details-page">

      {/* Back Button */}
      <button
        type="button"
        className="details-back"
        onClick={() => navigate("/events")}
      >
        <ArrowLeft size={18} />
        All Events
      </button>

      {/* Heading */}
      <div className="details-heading">
        <div>
          <span className="eyebrow">
            EVENT OVERVIEW
          </span>

          <h1>{event.title}</h1>

          <p>
            Manage your event and monitor its performance.
          </p>
        </div>

        <div className="details-actions">
          <button
            type="button"
            onClick={() =>
              navigate(`/events/${eventId}/edit`)
            }
          >
            <Pencil size={17} />
            Edit
          </button>

          <button
            type="button"
            className="details-delete"
            onClick={handleDelete}
            disabled={deleting}
          >
            <Trash2 size={17} />
            {deleting ? "Deleting..." : "Delete"}
          </button>
        </div>
      </div>

      {/* Error Message */}
      {error && (
        <div className="details-error">
          {error}
        </div>
      )}

      {/* Event Banner */}
      <div className="details-banner">
        {event.banner ? (
          <img
            src={event.banner}
            alt={event.title || "Event banner"}
          />
        ) : (
          <div className="details-banner-placeholder">
            <CalendarDays size={50} />
            <span>YOUR EVENT</span>
          </div>
        )}

        <span
          className={`details-status ${status.toLowerCase()}`}
        >
          {status}
        </span>
      </div>

      {/* Statistics */}
      <div className="details-stats">

        <div className="details-stat">
          <Users size={21} />

          <div>
            <strong>{registrations}</strong>
            <span>Registrations</span>
          </div>
        </div>

        <div className="details-stat">
          <CalendarDays size={21} />

          <div>
            <strong>{event.category || "General"}</strong>
            <span>Category</span>
          </div>
        </div>

        <div className="details-stat">
          <BarChart3 size={21} />

          <div>
            <strong>
              {capacity > 0 ? capacity : "Unlimited"}
            </strong>
            <span>Ticket Capacity</span>
          </div>
        </div>

        <div className="details-stat">
          <Users size={21} />

          <div>
            <strong>
              {seatsLeft === null ? "—" : seatsLeft}
            </strong>
            <span>Seats Remaining</span>
          </div>
        </div>

      </div>

      {/* Main Content */}
      <div className="details-content-grid">

        {/* Event Information */}
        <section className="details-panel">

          <h2>About this event</h2>

          <p className="details-description">
            {event.description ||
              "No description provided."}
          </p>

          <div className="details-information">

            {/* Date */}
            <div>
              <CalendarDays />

              <span>
                <strong>Date</strong>

                {event.startDate
                  ? new Date(
                      event.startDate
                    ).toLocaleDateString("en-IN")
                  : "Not specified"}

                {event.endDate &&
                  ` – ${new Date(
                    event.endDate
                  ).toLocaleDateString("en-IN")}`}
              </span>
            </div>

            {/* Time */}
            <div>
              <Clock />

              <span>
                <strong>Time</strong>

                {event.startTime || "Not specified"}

                {event.endTime &&
                  ` – ${event.endTime}`}
              </span>
            </div>

            {/* Location */}
            <div>
              {isOnline ? <Globe /> : <MapPin />}

              <span>
                <strong>
                  {isOnline
                    ? "Online Event"
                    : isHybrid
                    ? "Hybrid Event"
                    : "Venue / Location"}
                </strong>

                {isOnline
                  ? event.onlineLink || event.venue || "Online"
                  : event.venue || "Not specified"}
              </span>
            </div>

            {/* Organizer */}
            <div>
              <Building2 />

              <span>
                <strong>Organizer</strong>
                {event.organizer || "Not specified"}
              </span>
            </div>

            {/* Contact */}
            <div>
              <Mail />

              <span>
                <strong>Contact</strong>
                {event.contactEmail || "Not specified"}
              </span>
            </div>

          </div>
        </section>

        {/* Quick Actions */}
        <aside className="details-panel details-sidebar">

          <h2>Quick Actions</h2>

          <button
            type="button"
            onClick={() =>
              navigate(`/events/${eventId}/analytics`)
            }
          >
            <BarChart3 size={18} />
            View Analytics
          </button>

          <button
            type="button"
            onClick={() =>
              navigate(`/events/${eventId}/participants`)
            }
          >
            <Users size={18} />
            Manage Participants
          </button>

          <button
            type="button"
            onClick={() =>
              navigate(`/events/${eventId}/tickets`)
            }
          >
            <Users size={18} />
            Manage Free Tickets
          </button>

          {publicUrl && (
            <button
              type="button"
              onClick={openPublicPage}
              disabled={status !== "published"}
              title={
                status !== "published"
                  ? "Publish the event to preview its public page."
                  : "Open public event page"
              }
            >
              <ExternalLink size={18} />
              Preview Public Page
            </button>
          )}

          <div className="details-tip">
            <strong>Pro tip</strong>

            <p>
              Keep your event details updated so attendees
              always have the right information.
            </p>
          </div>

        </aside>
      </div>
    </div>
  );
};

export default EventDetails;
