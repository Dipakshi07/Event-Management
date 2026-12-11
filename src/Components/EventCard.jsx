
import { useState } from "react";
import { useNavigate } from "react-router-dom";

import {
  CalendarDays,
  MapPin,
  Users,
  MoreHorizontal,
  Pencil,
  Eye,
  Trash2,
  Globe,
} from "lucide-react";

import "./EventCard.css";

const FALLBACK_BANNER =
  "https://images.unsplash.com/photo-1505373877841-8d25f7d46678?w=900";

const EventCard = ({ event, onDelete, onEdit }) => {
  const navigate = useNavigate();

  const [menuOpen, setMenuOpen] = useState(false);
  const [imageError, setImageError] = useState(false);

  if (!event) return null;

  // Event ID
  const eventId = event._id || event.id;

  // Event title
  const eventTitle = event.title || "Untitled Event";

  // Event status
  const status = String(event.status || "draft").toLowerCase();

  // Event category
  const category = event.category || "General";

  // Event banner
  const banner =
    event.banner ||
    event.bannerImage ||
    FALLBACK_BANNER;

  // Event date
  const formatDate = (date) => {
    if (!date) return "Date not set";

    const parsedDate = new Date(date);

    if (Number.isNaN(parsedDate.getTime())) {
      return "Date not set";
    }

    return parsedDate.toLocaleDateString("en-IN", {
      day: "numeric",
      month: "short",
      year: "numeric",
    });
  };

  const eventDate = formatDate(event.startDate);

  // Event location
  const eventType = String(
    event.eventType || "offline"
  ).toLowerCase();

  const isOnline = eventType === "online";

  const location = isOnline
    ? "Online Event"
    : event.venue || event.location || "Location TBA";

  // Registration count
  const registrations = Math.max(
    0,
    Number(event.totalRegistrations) || 0
  );

  // Navigate to event details
  const handleViewDetails = () => {
    setMenuOpen(false);

    if (!eventId) {
      console.error("Event ID is missing.");
      return;
    }

    navigate(`/events/${eventId}`);
  };

  // Edit event
  const handleEdit = () => {
    setMenuOpen(false);

    if (typeof onEdit === "function") {
      onEdit(event);
      return;
    }

    if (eventId) {
      navigate(`/events/${eventId}/edit`);
    }
  };

  // Delete event
  const handleDelete = () => {
    setMenuOpen(false);

    if (typeof onDelete === "function") {
      onDelete(event);
    }
  };

  return (
    <article className="event-card">

      {/* Event Image */}
      <div className="event-image-wrapper">

        <img
          src={imageError ? FALLBACK_BANNER : banner}
          alt={eventTitle}
          className="event-card-image"
          loading="lazy"
          onError={() => setImageError(true)}
        />

        {/* Event Status */}
        <span
          className={`event-status status-${status}`}
        >
          {status}
        </span>

        {/* Event Actions Menu */}
        <div className="event-menu-wrapper">

          <button
            type="button"
            className="event-menu-button"
            onClick={() => setMenuOpen((prev) => !prev)}
            aria-label="Event actions"
            aria-expanded={menuOpen}
          >
            <MoreHorizontal size={21} />
          </button>

          {menuOpen && (
            <div className="event-menu">

              <button
                type="button"
                onClick={handleViewDetails}
                disabled={!eventId}
              >
                <Eye size={15} />
                View details
              </button>

              <button
                type="button"
                onClick={handleEdit}
                disabled={!eventId && !onEdit}
              >
                <Pencil size={15} />
                Edit event
              </button>

              <button
                type="button"
                className="delete-action"
                onClick={handleDelete}
                disabled={!onDelete}
              >
                <Trash2 size={15} />
                Delete event
              </button>

            </div>
          )}

        </div>
      </div>

      {/* Event Content */}
      <div className="event-card-content">

        <div className="event-category">
          {category}
        </div>

        <h3>{eventTitle}</h3>

        {/* Event Information */}
        <div className="event-meta">

          <div>
            <CalendarDays size={15} />
            <span>{eventDate}</span>
          </div>

          <div>
            {isOnline ? (
              <Globe size={15} />
            ) : (
              <MapPin size={15} />
            )}

            <span>{location}</span>
          </div>

          <div>
            <Users size={15} />

            <span>
              {registrations} registrations
            </span>
          </div>

        </div>

        {/* Event Footer */}
        <div className="event-card-footer">

          <span className="event-type">
            {eventType}
          </span>

          <button
            type="button"
            onClick={handleViewDetails}
            className="event-view-button"
            disabled={!eventId}
          >
            Manage Event
          </button>

        </div>

      </div>
    </article>
  );
};

export default EventCard;
