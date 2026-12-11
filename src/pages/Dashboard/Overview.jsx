
import { useEffect, useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";

import {
  CalendarDays,
  Plus,
  ArrowUpRight,
  ArrowRight,
  Clock,
  MapPin
} from "lucide-react";

import {
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell,
  Tooltip,
  Legend
} from "recharts";

import { useEvents } from "../../hooks/useEvents";
import { getDashboardStats } from "../../services/dashboardService";

import StatCard from "../../Components/StatCard";
import EventCard from "../../Components/EventCard";
import EmptyState from "../../Components/EmptyState";
import Loader from "../../Components/Loader";

import "./Overview.css";

const COLORS = [
  "#6652db",
  "#24a47c",
  "#f2a64a",
  "#3987d8",
  "#e66b83"
];

const formatDate = (date) => {
  if (!date) return "Date TBA";

  return new Date(date).toLocaleDateString("en-IN", {
    day: "numeric",
    month: "short",
    year: "numeric"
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

const Overview = () => {
  const navigate = useNavigate();

  const { events = [], loading: eventsLoading = false } = useEvents();

  const [dashboardData, setDashboardData] = useState(null);
  const [statsLoading, setStatsLoading] = useState(true);
  const [statsError, setStatsError] = useState("");

  useEffect(() => {
    let mounted = true;

    const loadStats = async () => {
      try {
        setStatsError("");

        const data = await getDashboardStats();

        if (mounted) {
          setDashboardData(data);
        }
      } catch (error) {
        if (mounted) {
          setStatsError(error.message || "Unable to load statistics.");
        }
      } finally {
        if (mounted) {
          setStatsLoading(false);
        }
      }
    };

    loadStats();

    const interval = setInterval(loadStats, 15000);

    return () => {
      mounted = false;
      clearInterval(interval);
    };
  }, []);

  const stats = dashboardData?.stats || {};

  const recentRegistrations =
    dashboardData?.recentRegistrations || [];

  const upcomingEvents =
    dashboardData?.upcomingEvents || [];

  const categoryData = useMemo(() => {
    const categoryCounts = {};

    events.forEach((event) => {
      const category = event.category || "General";

      categoryCounts[category] =
        (categoryCounts[category] || 0) + 1;
    });

    return Object.entries(categoryCounts).map(([name, value]) => ({
      name,
      value
    }));
  }, [events]);

  const sortedUpcomingEvents = useMemo(() => {
    return [...events]
      .filter((event) => {
        const eventDate = event.startDate
          ? new Date(event.startDate)
          : null;

        return (
          eventDate &&
          !Number.isNaN(eventDate.getTime()) &&
          eventDate >= new Date() &&
          (event.status || "").toLowerCase() === "published"
        );
      })
      .sort(
        (a, b) =>
          new Date(a.startDate) - new Date(b.startDate)
      )
      .slice(0, 3);
  }, [events]);

  const recentEvents = useMemo(() => {
    return [...events]
      .sort(
        (a, b) =>
          new Date(b.createdAt || 0) -
          new Date(a.createdAt || 0)
      )
      .slice(0, 3);
  }, [events]);

  const loading = eventsLoading || statsLoading;

  if (loading && !dashboardData) {
    return <Loader text="Loading your dashboard..." />;
  }

  return (
    <div className="overview-page">
      {/* WELCOME HEADER */}
      <div className="overview-header">
        <div>
          <span className="overview-eyebrow">
            WORKSPACE OVERVIEW
          </span>

          <h1>Welcome back! 👋</h1>

          <p>
            Here's what's happening with your events today.
          </p>
        </div>

        <button
          className="overview-create-btn"
          onClick={() => navigate("/events/create")}
          type="button"
        >
          <Plus size={18} />
          Create New Event
        </button>
      </div>

      {statsError && (
        <div className="overview-error">
          {statsError}
        </div>
      )}

      {/* REAL DATABASE STATISTICS */}
      <div className="overview-stats-grid">
        <StatCard
          title="Total Events"
          value={
            statsLoading
              ? "..."
              : Number(stats.totalEvents || 0).toLocaleString("en-IN")
          }
          type="events"
          description="All events created"
        />

        <StatCard
          title="Total Registrations"
          value={
            statsLoading
              ? "..."
              : Number(stats.totalRegistrations || 0).toLocaleString("en-IN")
          }
          type="registrations"
          description="Actual registrations"
        />

        <StatCard
          title="Tickets Sold"
          value={
            statsLoading
              ? "..."
              : Number(stats.ticketsSold || 0).toLocaleString("en-IN")
          }
          type="tickets"
          description="Actual ticket quantity"
        />

        <StatCard
          title="Total Revenue"
          value={
            statsLoading
              ? "..."
              : `₹${Number(stats.revenue || 0).toLocaleString("en-IN")}`
          }
          type="revenue"
          description="Successful paid registrations"
        />
      </div>

      {/* CHARTS */}
      <div className="overview-charts-grid">
        <section className="overview-panel registration-panel">
          <div className="panel-heading">
            <div>
              <h3>Registration Overview</h3>
              <p>Current registration summary</p>
            </div>

            <span className="panel-period">
              All time
            </span>
          </div>

          <div className="registration-chart">
            <div className="chart-placeholder">
              <CalendarDays size={35} />

              <h3>
                {Number(stats.totalRegistrations || 0).toLocaleString("en-IN")}
              </h3>

              <p>Total registrations</p>

              <span>
                Confirmed: {stats.confirmedRegistrations || 0}
                {" · "}
                Pending: {stats.pendingRegistrations || 0}
              </span>
            </div>
          </div>
        </section>

        <section className="overview-panel category-panel">
          <div className="panel-heading">
            <div>
              <h3>Event Categories</h3>
              <p>Distribution by category</p>
            </div>
          </div>

          <div className="category-chart">
            {categoryData.length > 0 ? (
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={categoryData}
                    dataKey="value"
                    nameKey="name"
                    innerRadius={57}
                    outerRadius={83}
                    paddingAngle={4}
                    stroke="none"
                  >
                    {categoryData.map((entry, index) => (
                      <Cell
                        key={entry.name}
                        fill={COLORS[index % COLORS.length]}
                      />
                    ))}
                  </Pie>

                  <Tooltip />
                  <Legend
                    verticalAlign="bottom"
                    iconType="circle"
                    iconSize={8}
                    wrapperStyle={{ fontSize: "10px" }}
                  />
                </PieChart>
              </ResponsiveContainer>
            ) : (
              <div className="chart-placeholder">
                <p>No category data available.</p>
              </div>
            )}
          </div>
        </section>
      </div>

      {/* RECENT REGISTRATIONS AND UPCOMING EVENTS */}
      <div className="overview-bottom-grid">
        <section className="overview-panel recent-panel">
          <div className="panel-heading">
            <div>
              <h3>Recent Registrations</h3>
              <p>Latest participant activity</p>
            </div>

            <button
              className="panel-link"
              onClick={() => navigate("/participants")}
              type="button"
            >
              View all <ArrowUpRight size={15} />
            </button>
          </div>

          {recentRegistrations.length > 0 ? (
            <div className="overview-recent-list">
              {recentRegistrations.map((registration) => (
                <div
                  className="overview-recent-item"
                  key={registration._id || registration.registrationId}
                >
                  <div>
                    <strong>
                      {registration.attendeeName}
                    </strong>

                    <span>
                      {registration.event?.title || "Event"}
                    </span>

                    <small>
                      {getRelativeTime(registration.createdAt)}
                    </small>
                  </div>

                  <span className={`registration-status ${
                    registration.status || "pending"
                  }`}>
                    {registration.status}
                  </span>
                </div>
              ))}
            </div>
          ) : (
            <div className="recent-empty">
              <p>No registrations received yet.</p>
            </div>
          )}
        </section>

        <section className="overview-panel upcoming-panel">
          <div className="panel-heading">
            <div>
              <h3>Upcoming Events</h3>
              <p>Your next scheduled events</p>
            </div>

            <button
              className="panel-link"
              onClick={() => navigate("/events")}
              type="button"
            >
              All <ArrowRight size={15} />
            </button>
          </div>

          {upcomingEvents.length > 0 ? (
            <div className="upcoming-list">
              {upcomingEvents.slice(0, 3).map((event) => (
                <div
                  className="upcoming-item"
                  key={event._id}
                  onClick={() => navigate(`/events/${event._id}`)}
                  role="button"
                  tabIndex={0}
                  onKeyDown={(e) => {
                    if (e.key === "Enter" || e.key === " ") {
                      navigate(`/events/${event._id}`);
                    }
                  }}
                >
                  <div className="upcoming-date-icon">
                    <CalendarDays size={20} />
                  </div>

                  <div className="upcoming-info">
                    <strong>{event.title}</strong>

                    <span>
                      <Clock size={12} />
                      {formatDate(event.startDate)}
                    </span>

                    <span>
                      <MapPin size={12} />
                      {event.venue || "Location TBA"}
                    </span>
                  </div>

                  <ArrowRight
                    size={16}
                    className="upcoming-arrow"
                  />
                </div>
              ))}
            </div>
          ) : (
            <EmptyState
              title="No upcoming events"
              description="Create an event to see your schedule here."
              actionText="Create Event"
              onAction={() => navigate("/events/create")}
            />
          )}
        </section>
      </div>

      {/* RECENT EVENTS */}
      <section className="overview-events-section">
        <div className="panel-heading">
          <div>
            <h3>Your Recent Events</h3>
            <p>Manage the events you have created</p>
          </div>

          <button
            className="panel-link"
            onClick={() => navigate("/events")}
            type="button"
          >
            View all events <ArrowRight size={15} />
          </button>
        </div>

        {recentEvents.length > 0 ? (
          <div className="overview-event-grid">
            {recentEvents.map((event) => (
              <EventCard
                key={event._id || event.id}
                event={event}
                onEdit={(item) =>
                  navigate(`/events/${item._id || item.id}/edit`)
                }
              />
            ))}
          </div>
        ) : (
          <EmptyState
            title="Your event journey starts here"
            description="You haven't created any events yet. Create your first event and start collecting registrations."
            actionText="Create Your First Event"
            onAction={() => navigate("/events/create")}
          />
        )}
      </section>
    </div>
  );
};

export default Overview;
