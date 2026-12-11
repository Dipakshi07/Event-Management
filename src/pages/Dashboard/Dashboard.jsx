
import { useCallback, useEffect, useState } from "react";
import { Link } from "react-router-dom";

import {
  CalendarDays,
  Users,
  Ticket,
  ArrowUpRight,
  ArrowRight,
  Plus,
  Clock,
  MapPin,
  MoreHorizontal,
  CalendarCheck,
  Sparkles,
  Activity,
  CircleCheck,
  RefreshCw
} from "lucide-react";

import { getDashboardStats } from "../../services/dashboardService";
import "./Dashboard.css";

const formatDate = (date) => {
  if (!date) return "Date TBA";

  return new Date(date).toLocaleDateString("en-IN", {
    day: "numeric",
    month: "short",
    year: "numeric"
  });
};

const formatTime = (date) => {
  if (!date) return "";

  return new Date(date).toLocaleTimeString("en-IN", {
    hour: "2-digit",
    minute: "2-digit"
  });
};

const getRelativeTime = (date) => {
  if (!date) return "";

  const seconds = Math.floor(
    (Date.now() - new Date(date).getTime()) / 1000
  );

  if (seconds < 60) return "Just now";
  if (seconds < 3600) return `${Math.floor(seconds / 60)} min ago`;
  if (seconds < 86400) return `${Math.floor(seconds / 3600)} hours ago`;

  return `${Math.floor(seconds / 86400)} days ago`;
};

const Dashboard = () => {
  const [dashboardData, setDashboardData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState("");

  const loadDashboard = useCallback(async (background = false) => {
    try {
      if (background) {
        setRefreshing(true);
      } else {
        setLoading(true);
      }

      setError("");

      const response = await getDashboardStats();
      setDashboardData(response);
    } catch (err) {
      setError(err.message || "Unable to load dashboard.");
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, []);

  useEffect(() => {
    loadDashboard();

    const interval = setInterval(() => {
      loadDashboard(true);
    }, 15000);

    return () => clearInterval(interval);
  }, [loadDashboard]);

  const today = new Date().toLocaleDateString("en-IN", {
    weekday: "long",
    day: "numeric",
    month: "long",
    year: "numeric"
  });

  const statsData = dashboardData?.stats || {};

  const stats = [
    {
      title: "Total Events",
      value: statsData.totalEvents ?? 0,
      description: "All events created",
      icon: CalendarDays,
      color: "purple"
    },
    {
      title: "Total Registrations",
      value: statsData.totalRegistrations ?? 0,
      description: "Participant registration records",
      icon: Users,
      color: "blue"
    },
    {
      title: "Tickets Booked",
      value: statsData.ticketsBooked ?? 0,
      description: "Total ticket quantity reserved",
      icon: Ticket,
      color: "orange"
    },
    {
      title: "Checked In",
      value: statsData.checkedInParticipants ?? 0,
      description: "Participants checked in",
      icon: CircleCheck,
      color: "green"
    }
  ];

  const recentRegistrations =
    dashboardData?.recentRegistrations || [];

  const upcomingEvents =
    dashboardData?.upcomingEvents || [];

  const recentEvents =
    dashboardData?.recentEvents || [];

  return (
    <div className="ef-dashboard">
      <section className="ef-welcome">
        <div className="ef-welcome-content">
          <div className="ef-welcome-label">
            <Sparkles size={15} />
            YOUR EVENT COMMAND CENTER
          </div>

          <h1>
            Welcome back! <span>👋</span>
          </h1>

          <p>
            Here's what's happening with your events.
            Let's make something amazing today.
          </p>

          <div className="ef-welcome-date">
            <CalendarDays size={16} />
            {today}
          </div>

          <div className="ef-welcome-actions">
            <Link to="/events/create" className="ef-primary-btn">
              <Plus size={18} />
              Create Event
            </Link>

            <Link to="/events" className="ef-outline-btn">
              View Events
              <ArrowUpRight size={17} />
            </Link>
          </div>
        </div>

        <div className="ef-welcome-visual">
          <div className="ef-visual-circle circle-one" />
          <div className="ef-visual-circle circle-two" />

          <div className="ef-visual-card">
            <div className="ef-visual-icon">
              <CalendarCheck size={30} />
            </div>

            <span>Events made simple</span>
            <strong>Plan. Manage. Grow.</strong>

            <div className="ef-visual-mini">
              <span />
              <span />
              <span />
              <span />
              <span />
            </div>
          </div>

          <div className="ef-floating-star">
            <Sparkles size={22} />
          </div>
        </div>
      </section>

      {loading && (
        <div className="ef-dashboard-message">
          Loading your dashboard data...
        </div>
      )}

      {error && (
        <div className="ef-dashboard-message ef-dashboard-error">
          <span>{error}</span>

          <button type="button" onClick={() => loadDashboard()}>
            Retry
          </button>
        </div>
      )}

      {/* STATS */}
      <section className="ef-stats-grid">
        {stats.map((item) => {
          const Icon = item.icon;

          return (
            <div className="ef-stat-card" key={item.title}>
              <div className="ef-stat-top">
                <div className={`ef-stat-icon ${item.color}`}>
                  <Icon size={21} />
                </div>

                <button
                  className="ef-more-btn"
                  type="button"
                  title={item.title}
                  aria-label={item.title}
                >
                  <MoreHorizontal size={20} />
                </button>
              </div>

              <p className="ef-stat-title">{item.title}</p>

              <h2>
                {loading
                  ? "..."
                  : Number(item.value).toLocaleString("en-IN")}
              </h2>

              <div className="ef-stat-bottom">
                <span>{item.description}</span>
              </div>
            </div>
          );
        })}
      </section>

      {/* RECENT REGISTRATIONS */}
      <section className="ef-middle-grid">
        <div className="ef-panel ef-activity-panel">
          <div className="ef-panel-header">
            <div>
              <span className="ef-section-kicker">LIVE UPDATES</span>
              <h2>Recent Registrations</h2>
              <p>Latest participant activity from your events.</p>
            </div>

            <Activity size={21} className="ef-activity-heading-icon" />
          </div>

          <div className="ef-activity-list">
            {recentRegistrations.length > 0 ? (
              recentRegistrations.map((item) => (
                <div
                  className="ef-activity-item"
                  key={item._id || item.registrationId}
                >
                  <div className="ef-activity-icon purple">
                    <Users size={17} />
                  </div>

                  <div className="ef-activity-text">
                    <h4>{item.attendeeName || "New participant"}</h4>

                    <p>
                      Registered for {item.event?.title || "an event"}
                    </p>

                    <span>
                      <Clock size={12} />
                      {getRelativeTime(item.createdAt)}
                    </span>
                  </div>
                </div>
              ))
            ) : (
              <div className="ef-dashboard-empty">
                No registrations received yet.
              </div>
            )}
          </div>

          <Link to="/participants" className="ef-activity-link">
            View all participants
            <ArrowRight size={15} />
          </Link>
        </div>

        {/* RECENT EVENTS */}
        <div className="ef-panel ef-activity-panel">
          <div className="ef-panel-header">
            <div>
              <span className="ef-section-kicker">YOUR WORKSPACE</span>
              <h2>Recent Events</h2>
              <p>Recently created or updated events.</p>
            </div>

            <CalendarCheck size={21} />
          </div>

          <div className="ef-activity-list">
            {recentEvents.length > 0 ? (
              recentEvents.map((event) => (
                <div className="ef-activity-item" key={event._id}>
                  <div className="ef-activity-icon blue">
                    <CalendarDays size={17} />
                  </div>

                  <div className="ef-activity-text">
                    <h4>{event.title}</h4>

                    <p>
                      {event.category || "General"} · {event.status || "draft"}
                    </p>

                    <span>
                      <Clock size={12} />
                      {formatDate(event.createdAt)}
                    </span>
                  </div>
                </div>
              ))
            ) : (
              <div className="ef-dashboard-empty">
                No events created yet.
              </div>
            )}
          </div>

          <Link to="/events" className="ef-activity-link">
            View all events
            <ArrowRight size={15} />
          </Link>
        </div>
      </section>

      {/* UPCOMING EVENTS */}
      <section className="ef-panel ef-events-panel">
        <div className="ef-panel-header ef-events-heading">
          <div>
            <span className="ef-section-kicker">YOUR SCHEDULE</span>
            <h2>Upcoming Events</h2>
            <p>Your next scheduled published events.</p>
          </div>

          <Link to="/events" className="ef-view-all">
            View all
            <ArrowUpRight size={16} />
          </Link>
        </div>

        <div className="ef-events-list">
          {upcomingEvents.length > 0 ? (
            upcomingEvents.map((event, index) => {
              const registrations = Number(
                event.totalRegistrations || 0
              );

              const capacity = Array.isArray(event.tickets)
                ? event.tickets.reduce(
                    (sum, ticket) =>
                      sum + Number(ticket.quantity || 0),
                    0
                  )
                : 0;

              const percentage = capacity > 0
                ? Math.min(
                    100,
                    Math.round((registrations / capacity) * 100)
                  )
                : 0;

              const colors = ["purple", "orange", "blue"];
              const color = colors[index % colors.length];

              return (
                <article className="ef-event-row" key={event._id}>
                  <div className={`ef-event-avatar ${color}`}>
                    {(event.title || "EV")
                      .split(" ")
                      .slice(0, 2)
                      .map((word) => word[0])
                      .join("")
                      .toUpperCase()}
                  </div>

                  <div className="ef-event-details">
                    <div className="ef-event-title-line">
                      <h3>{event.title}</h3>

                      <span className="ef-event-status">
                        <span />
                        {event.status}
                      </span>
                    </div>

                    <span className="ef-event-category">
                      {event.category || "General"}
                    </span>

                    <div className="ef-event-meta">
                      <span>
                        <CalendarDays size={14} />
                        {formatDate(event.startDate)}
                      </span>

                      <span>
                        <Clock size={14} />
                        {event.startTime || formatTime(event.startDate)}
                      </span>

                      <span>
                        <MapPin size={14} />
                        {event.venue || "Location TBA"}
                      </span>
                    </div>
                  </div>

                  <div className="ef-event-progress">
                    <div className="ef-progress-heading">
                      <span>Registrations</span>
                      <strong>{registrations}</strong>
                    </div>

                    <div className="ef-progress-track">
                      <div
                        className="ef-progress-fill"
                        style={{ width: `${percentage}%` }}
                      />
                    </div>

                    <span className="ef-progress-percent">
                      {capacity > 0
                        ? `${percentage}% of ticket capacity`
                        : "Capacity not set"}
                    </span>
                  </div>

                  <Link
                    to={`/events/${event._id}`}
                    className="ef-event-action"
                    aria-label={`View ${event.title}`}
                  >
                    <ArrowUpRight size={19} />
                  </Link>
                </article>
              );
            })
          ) : (
            <div className="ef-dashboard-empty">
              No upcoming published events.
              <Link to="/events/create">Create an event</Link>
            </div>
          )}
        </div>
      </section>

      {/* QUICK ACTIONS */}
      <section className="ef-bottom-grid">
        <div className="ef-quick-card">
          <div className="ef-quick-heading">
            <div>
              <span className="ef-section-kicker">SHORTCUTS</span>
              <h2>Quick Actions</h2>
            </div>

            <Sparkles size={20} />
          </div>

          <div className="ef-quick-actions">
            <Link to="/events/create" className="ef-quick-action">
              <span className="ef-quick-icon purple">
                <Plus size={21} />
              </span>

              <span>
                <strong>Create Event</strong>
                <small>Create and publish events</small>
              </span>

              <ArrowRight size={17} />
            </Link>

            <Link to="/participants" className="ef-quick-action">
              <span className="ef-quick-icon blue">
                <Users size={21} />
              </span>

              <span>
                <strong>Registrations</strong>
                <small>Manage participants</small>
              </span>

              <ArrowRight size={17} />
            </Link>

            <Link to="/events" className="ef-quick-action">
              <span className="ef-quick-icon orange">
                <Ticket size={21} />
              </span>

              <span>
                <strong>Ticket Management</strong>
                <small>Manage free ticket categories</small>
              </span>

              <ArrowRight size={17} />
            </Link>

            <Link to="/dashboard/overview" className="ef-quick-action">
              <span className="ef-quick-icon green">
                <CalendarCheck size={21} />
              </span>

              <span>
                <strong>View Reports</strong>
                <small>Explore event performance</small>
              </span>

              <ArrowRight size={17} />
            </Link>
          </div>
        </div>

        <div className="ef-insight-card">
          <div className="ef-insight-icon">
            <Sparkles size={24} />
          </div>

          <span className="ef-section-kicker">
            YOUR NEXT BIG MOVE
          </span>

          <h2>Make your next event unforgettable.</h2>

          <p>
            Keep your events organized, engage your audience
            and turn every registration into a great experience.
          </p>

          <Link to="/events" className="ef-insight-btn">
            Explore your events
            <ArrowRight size={17} />
          </Link>

          <div className="ef-insight-decoration">
            <CalendarDays size={110} />
          </div>
        </div>
      </section>

      <div className="ef-dashboard-footer">
        <span>© 2026 EventFlow. Made for better experiences.</span>

        <span>
          {refreshing ? (
            <RefreshCw size={14} className="ef-refresh-icon" />
          ) : (
            <CircleCheck size={14} />
          )}

          {refreshing ? "Updating dashboard..." : "Dashboard data synced"}
        </span>
      </div>
    </div>
  );
};

export default Dashboard;
