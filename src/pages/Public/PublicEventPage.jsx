
import React, { useCallback, useEffect, useState } from "react";
import { useParams, Link } from "react-router-dom";

import {
  CalendarDays,
  Clock3,
  MapPin,
  Users,
  Ticket,
  ArrowRight,
  Mail,
  Phone,
  Globe,
  LoaderCircle,
  AlertCircle,
  RefreshCw,
} from "lucide-react";

import PublicRegistrationForm from "./PublicRegistrationForm";
import "./PublicEventPage.css";

const API_URL = (
  import.meta.env.VITE_API_URL || "http://localhost:5000"
).replace(/\/+$/, "");

const PublicEventPage = () => {
  const { eventId } = useParams();

  const [event, setEvent] = useState(null);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState("");
  const [showForm, setShowForm] = useState(false);
  const [registrationCompleted, setRegistrationCompleted] =
    useState(false);

  // Fetch event using MongoDB ID
  const fetchEvent = useCallback(
    async (signal, isRefresh = false) => {
      if (!eventId) {
        setError("Event ID is missing.");
        setLoading(false);
        return;
      }

      try {
        if (isRefresh) {
          setRefreshing(true);
        } else {
          setLoading(true);
        }

        setError("");

        const response = await fetch(
          `${API_URL}/api/public/events/id/${encodeURIComponent(
            eventId
          )}`,
          {
            method: "GET",
            headers: {
              Accept: "application/json",
            },
            signal,
          }
        );

        const result = await response.json().catch(() => ({}));

        if (!response.ok || result.success === false) {
          throw new Error(
            result.message ||
              (response.status === 404
                ? "This event does not exist or is not publicly available."
                : "Unable to load this event.")
          );
        }

        const eventData =
          result.event ||
          result.data?.event ||
          result.data ||
          result;

        if (!eventData?._id) {
          throw new Error("Event information is missing or invalid.");
        }

        if (
          String(eventData.status).toLowerCase() !== "published"
        ) {
          throw new Error("This event is not currently published.");
        }

        setEvent(eventData);
      } catch (err) {
        if (err.name !== "AbortError") {
          setError(
            err.message ||
              "Something went wrong while loading the event."
          );
        }
      } finally {
        if (!signal.aborted) {
          setLoading(false);
          setRefreshing(false);
        }
      }
    },
    [eventId]
  );

  useEffect(() => {
    const controller = new AbortController();

    fetchEvent(controller.signal);

    return () => controller.abort();
  }, [fetchEvent]);

  const retryFetch = () => {
    const controller = new AbortController();
    fetchEvent(controller.signal);
  };

  // Refresh event details after registration.
  // Do not show the full loading screen during refresh.
  const refreshEventData = async () => {
    try {
      const response = await fetch(
        `${API_URL}/api/public/events/id/${encodeURIComponent(
          eventId
        )}`,
        {
          headers: {
            Accept: "application/json",
          },
        }
      );

      const result = await response.json().catch(() => ({}));

      if (!response.ok || result.success === false) {
        throw new Error(
          result.message || "Unable to refresh event."
        );
      }

      const updatedEvent =
        result.event ||
        result.data?.event ||
        result.data ||
        result;

      if (
        updatedEvent?._id &&
        String(updatedEvent.status).toLowerCase() === "published"
      ) {
        setEvent(updatedEvent);
      }
    } catch (err) {
      console.error("Event refresh error:", err);
    }
  };

  // Called after successful registration
  const handleRegistrationSuccess = (registrationData) => {
    setRegistrationCompleted(true);

    // Refresh counts without unmounting the form
    refreshEventData();
  };

  const formatDate = (date) => {
    if (!date) return "To be announced";

    const parsedDate = new Date(date);

    if (Number.isNaN(parsedDate.getTime())) {
      return "To be announced";
    }

    return parsedDate.toLocaleDateString("en-IN", {
      day: "numeric",
      month: "long",
      year: "numeric",
    });
  };

  const tickets = Array.isArray(event?.tickets)
    ? event.tickets.filter(
        (ticket) => ticket.isActive !== false
      )
    : [];

  const getTicketAvailability = (ticket) => {
    const quantity = Number(ticket.quantity || 0);
    const sold = Number(ticket.sold || 0);

    return Math.max(quantity - sold, 0);
  };

  const isRegistrationOpen = () => {
    if (!event || event.status !== "published") {
      return false;
    }

    const settings = event.registrationSettings || {};
    const now = new Date();

    if (settings.enabled === false) return false;

    if (
      settings.registrationStart &&
      now < new Date(settings.registrationStart)
    ) {
      return false;
    }

    if (
      settings.registrationEnd &&
      now > new Date(settings.registrationEnd)
    ) {
      return false;
    }

    const maxRegistrations = Number(
      settings.maxRegistrations || 0
    );

    if (
      maxRegistrations > 0 &&
      Number(event.totalRegistrations || 0) >= maxRegistrations
    ) {
      return false;
    }

    if (
      tickets.length > 0 &&
      !tickets.some(
        (ticket) => getTicketAvailability(ticket) > 0
      )
    ) {
      return false;
    }

    return true;
  };

  const openRegistration = () => {
    if (!isOpen) return;

    setShowForm(true);

    window.setTimeout(() => {
      document
        .getElementById("public-register")
        ?.scrollIntoView({
          behavior: "smooth",
          block: "start",
        });
    }, 100);
  };

  const renderSection = (section) => {
    const content =
      section.content && typeof section.content === "object"
        ? section.content
        : {};

    const items = Array.isArray(content.items)
      ? content.items
      : [];

    switch (section.type) {
      case "about":
        return (
          <div className="public-about-content">
            <p>
              {content.body ||
                section.description ||
                "More information about this event will be available soon."}
            </p>

            {Array.isArray(content.highlights) &&
              content.highlights.length > 0 && (
                <div className="public-highlights">
                  {content.highlights.map((item, index) => (
                    <div key={index}>
                      <span className="highlight-check">✓</span>
                      {item}
                    </div>
                  ))}
                </div>
              )}
          </div>
        );

      case "schedule":
        return (
          <div className="public-schedule">
            {items.map((item, index) => (
              <div className="public-schedule-item" key={index}>
                <span className="schedule-time">
                  {item.time || "TBA"}
                </span>

                <div>
                  <h4>{item.title}</h4>
                  <p>{item.description}</p>
                </div>
              </div>
            ))}
          </div>
        );

      case "speakers":
        return (
          <div className="public-people-grid">
            {items.map((person, index) => (
              <article className="public-person-card" key={index}>
                {person.image ? (
                  <img
                    src={person.image}
                    alt={person.name || "Speaker"}
                  />
                ) : (
                  <div className="public-person-placeholder">
                    {(person.name || "?").charAt(0).toUpperCase()}
                  </div>
                )}

                <h3>{person.name}</h3>
                <span>{person.role}</span>
                <p>{person.bio}</p>
              </article>
            ))}
          </div>
        );

      case "sponsors":
        return (
          <div className="public-sponsors-grid">
            {items.map((sponsor, index) => (
              <div className="public-sponsor-card" key={index}>
                {sponsor.logo ? (
                  <img
                    src={sponsor.logo}
                    alt={sponsor.name || "Sponsor"}
                  />
                ) : (
                  <strong>{sponsor.name}</strong>
                )}
              </div>
            ))}
          </div>
        );

      case "venue":
        return (
          <div className="public-venue-card">
            <MapPin size={25} />

            <div>
              <h3>
                {content.venueName || event.venue || "Event Venue"}
              </h3>

              <p>
                {content.address ||
                  event.venue ||
                  "Location to be announced"}
              </p>

              {content.mapUrl && (
                <a
                  href={content.mapUrl}
                  target="_blank"
                  rel="noreferrer"
                >
                  View Location <ArrowRight size={15} />
                </a>
              )}
            </div>
          </div>
        );

      case "faqs":
        return (
          <div className="public-faq-list">
            {items.map((faq, index) => (
              <details className="public-faq" key={index}>
                <summary>{faq.question}</summary>
                <p>{faq.answer}</p>
              </details>
            ))}
          </div>
        );

      case "contact":
        return (
          <div className="public-contact-details">
            {content.email && (
              <a href={`mailto:${content.email}`}>
                <Mail size={17} />
                {content.email}
              </a>
            )}

            {content.phone && (
              <a href={`tel:${content.phone}`}>
                <Phone size={17} />
                {content.phone}
              </a>
            )}

            {content.website && (
              <a
                href={content.website}
                target="_blank"
                rel="noreferrer"
              >
                <Globe size={17} />
                Website
              </a>
            )}
          </div>
        );

      default:
        return (
          <div className="public-custom-content">
            <p>
              {content.body || section.description || ""}
            </p>
          </div>
        );
    }
  };

  // Initial loading screen
  if (loading && !event) {
    return (
      <div className="public-event-state">
        <LoaderCircle className="public-spinner" size={38} />
        <p>Loading event details...</p>
      </div>
    );
  }

  // Event error screen
  if (error && !event) {
    return (
      <div className="public-event-state">
        <AlertCircle size={42} />

        <h2>Event Not Found</h2>

        <p>{error}</p>

        <button
          type="button"
          className="public-primary-button"
          onClick={retryFetch}
        >
          <RefreshCw size={17} />
          Try Again
        </button>

        <Link to="/login">Go to Login</Link>
      </div>
    );
  }

  if (!event) return null;

  const landingPage = event.landingPage || {};
  const theme = landingPage.theme || {};

  const sections = Array.isArray(landingPage.sections)
    ? [...landingPage.sections]
        .filter((section) => section.enabled !== false)
        .sort(
          (a, b) =>
            Number(a.order || 0) - Number(b.order || 0)
        )
    : [];

  const banner = event.banner || "";
  const isOpen = isRegistrationOpen();

  const primaryColor = theme.primaryColor || "#635bff";
  const backgroundColor = theme.backgroundColor || "#ffffff";

  const eventType = String(
    event.eventType || "offline"
  ).toLowerCase();

  const isOnline = eventType === "online";
  const isHybrid = eventType === "hybrid";

  const eventLocation = isOnline
    ? "Online Event"
    : event.venue || event.location || "Location to be announced";

  return (
    <div
      className="public-event-page"
      style={{
        "--event-primary": primaryColor,
        "--event-background": backgroundColor,
        fontFamily: theme.fontFamily || "Inter, sans-serif",
      }}
    >
      <header className="public-event-navbar">
        <Link to="/" className="public-event-brand">
          <span className="public-brand-icon">E</span>
          EventFlow
        </Link>

        <button
          className="public-nav-register"
          onClick={openRegistration}
          disabled={!isOpen || registrationCompleted}
        >
          {registrationCompleted
            ? "Registration Submitted"
            : isOpen
              ? "Book Free Ticket"
              : "Registration Closed"}
          <ArrowRight size={16} />
        </button>
      </header>

      <section
        className={`public-event-hero ${banner ? "has-banner" : ""}`}
        style={
          banner
            ? { backgroundImage: `url("${banner}")` }
            : {}
        }
      >
        <div className="public-event-hero-overlay">
          <div className="public-event-hero-content">
            <span className="public-event-category">
              {event.category || "FEATURED EVENT"}
            </span>

            <h1>{event.title}</h1>

            <p>
              {event.description ||
                "Join us for an amazing experience."}
            </p>

            <div className="public-event-meta">
              <span>
                <CalendarDays size={17} />
                {formatDate(event.startDate)}
              </span>

              <span>
                <Clock3 size={17} />
                {event.startTime || "Time TBA"}
              </span>

              <span>
                {isOnline ? <Globe size={17} /> : <MapPin size={17} />}
                {eventLocation}
              </span>
            </div>

            <button
              className="public-primary-button"
              disabled={!isOpen || registrationCompleted}
              onClick={openRegistration}
            >
              {registrationCompleted
                ? "Registration Submitted"
                : isOpen
                  ? "Book Your Free Ticket"
                  : "Registration Closed"}
              <ArrowRight size={18} />
            </button>
          </div>
        </div>
      </section>

      <section className="public-event-info">
        <div>
          <CalendarDays />
          <span>Event Date</span>
          <strong>{formatDate(event.startDate)}</strong>
        </div>

        <div>
          {isOnline ? <Globe /> : <MapPin />}
          <span>{isOnline ? "Event Type" : "Location"}</span>
          <strong>
            {isOnline
              ? "Online"
              : isHybrid
                ? `${event.venue || "Venue TBA"} (Hybrid)`
                : eventLocation}
          </strong>
        </div>

        <div>
          <Ticket />
          <span>Registration</span>
          <strong>
            {registrationCompleted
              ? "Submitted"
              : isOpen
                ? "Free & Open"
                : "Closed"}
          </strong>
        </div>

        <div>
          <Users />
          <span>Registrations</span>
          <strong>
            {Number(event.totalRegistrations || 0)}
          </strong>
        </div>
      </section>

      <main className="public-event-content">
        {sections.map((section, index) => (
          <section
            className="public-content-section"
            key={section._id || section.id || index}
          >
            <div className="public-section-heading">
              <span>EVENT INFORMATION</span>
              <h2>{section.title || "Event Details"}</h2>

              {section.description && (
                <p>{section.description}</p>
              )}
            </div>

            {renderSection(section)}
          </section>
        ))}

        {tickets.length > 0 && (
          <section className="public-content-section">
            <div className="public-section-heading">
              <span>CHOOSE YOUR PASS</span>
              <h2>Available Free Tickets</h2>
              <p>
                Select the pass that suits you. All tickets for
                this event are free.
              </p>
            </div>

            <div className="public-ticket-grid">
              {tickets.map((ticket) => {
                const available = getTicketAvailability(ticket);

                return (
                  <article
                    className="public-ticket-card"
                    key={ticket._id || ticket.name}
                  >
                    <h3>{ticket.name}</h3>
                    <strong>Free</strong>
                    <p>{ticket.description}</p>

                    <span
                      className={
                        available > 0
                          ? "ticket-available"
                          : "ticket-sold-out"
                      }
                    >
                      {available > 0
                        ? `${available} available`
                        : "Sold out"}
                    </span>
                  </article>
                );
              })}
            </div>
          </section>
        )}

        <section
          className="public-registration-section"
          id="public-register"
        >
          <div className="public-section-heading">
            <span>BE PART OF THE EVENT</span>
            <h2>Reserve Your Free Spot</h2>
            <p>
              Complete the registration form to secure your place.
              No payment is required.
            </p>
          </div>

          {/* Keep mounted after successful registration */}
          {showForm ? (
            <PublicRegistrationForm
              event={event}
              onSuccess={handleRegistrationSuccess}
            />
          ) : !isOpen ? (
            <div className="registration-locked">
              <Ticket size={32} />
              <h3>Registration is currently unavailable</h3>
              <p>
                This event may be full or registration may have
                closed. Please check back later.
              </p>
            </div>
          ) : (
            <div className="registration-locked">
              <Ticket size={32} />
              <h3>Ready to join us?</h3>
              <p>
                Reserve your spot for free. No payment or card
                details are required.
              </p>

              <button
                className="public-primary-button"
                onClick={() => setShowForm(true)}
              >
                Book Free Ticket
                <ArrowRight size={18} />
              </button>
            </div>
          )}
        </section>
      </main>

      <footer className="public-event-footer">
        <Link to="/" className="public-event-brand">
          <span className="public-brand-icon">E</span>
          EventFlow
        </Link>

        <p>
          Powered by EventFlow Event Management Platform
        </p>
      </footer>
    </div>
  );
};

export default PublicEventPage;
