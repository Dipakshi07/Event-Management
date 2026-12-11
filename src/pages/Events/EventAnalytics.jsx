
import { useCallback, useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";

import {
  ArrowLeft,
  Users,
  TrendingUp,
  CalendarDays,
  Download,
  Ticket,
  BarChart3,
  AlertCircle,
  RefreshCw,
} from "lucide-react";

import {
  ResponsiveContainer,
  AreaChart,
  Area,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  PieChart,
  Pie,
  Cell,
} from "recharts";

// Hooks and Components
import { useEvents } from "../../hooks/useEvents";
import Loader from "../../Components/Loader";

import "./EventAnalytics.css";

const STATUS_COLORS = {
  Confirmed: "#20b981",
  Pending: "#f5a623",
  Cancelled: "#ef6464",
};

const EventAnalytics = () => {
  // Route parameter is :eventId in AppRoutes.jsx
  const { eventId } = useParams();
  const navigate = useNavigate();

  const { getEventById, getEventAnalytics } = useEvents();

  const [event, setEvent] = useState(null);
  const [analytics, setAnalytics] = useState(null);

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [exporting, setExporting] = useState(false);

  // Load event and analytics
  const loadAnalytics = useCallback(async () => {
    if (!eventId) {
      setError("Event ID is missing.");
      setLoading(false);
      return;
    }

    try {
      setLoading(true);
      setError("");

      const [eventData, analyticsData] = await Promise.all([
        getEventById(eventId),
        getEventAnalytics(eventId),
      ]);

      setEvent(eventData?.event || eventData);
      setAnalytics(analyticsData?.analytics || analyticsData);
    } catch (err) {
      console.error("Analytics loading error:", err);

      setError(
        err?.response?.data?.message ||
        err?.message ||
        "Unable to load event analytics."
      );

      setEvent(null);
      setAnalytics(null);
    } finally {
      setLoading(false);
    }
  }, [eventId, getEventById, getEventAnalytics]);

  useEffect(() => {
    loadAnalytics();
  }, [loadAnalytics]);

  // Analytics values
  const total = Number(analytics?.totalRegistrations || 0);
  const confirmed = Number(analytics?.confirmedRegistrations || 0);
  const pending = Number(analytics?.pendingRegistrations || 0);
  const cancelled = Number(analytics?.cancelledRegistrations || 0);
  const conversion = Number(analytics?.conversionRate || 0);

  const dailyRegistrations = Array.isArray(
    analytics?.dailyRegistrations
  )
    ? analytics.dailyRegistrations
    : [];

  const statusData = [
    { name: "Confirmed", value: confirmed },
    { name: "Pending", value: pending },
    { name: "Cancelled", value: cancelled },
  ].filter((item) => item.value > 0);

  // Date formatting
  const formatDate = (value) => {
    if (!value) return "";

    const date = new Date(value);

    if (Number.isNaN(date.getTime())) {
      return value;
    }

    return date.toLocaleDateString("en-IN", {
      day: "2-digit",
      month: "short",
    });
  };

  // Export CSV
  const handleExport = () => {
    if (!dailyRegistrations.length) return;

    try {
      setExporting(true);

      const headers = ["Date", "Registrations"];

      const rows = dailyRegistrations.map((item) => [
        item.date || "",
        item.count ?? 0,
      ]);

      const escapeCSV = (value) =>
        `"${String(value ?? "").replace(/"/g, '""')}"`;

      const csv = [
        headers.map(escapeCSV).join(","),
        ...rows.map((row) =>
          row.map(escapeCSV).join(",")
        ),
      ].join("\n");

      const blob = new Blob(["\uFEFF" + csv], {
        type: "text/csv;charset=utf-8;",
      });

      const url = URL.createObjectURL(blob);
      const link = document.createElement("a");

      link.href = url;
      link.download = "event-analytics.csv";

      document.body.appendChild(link);
      link.click();
      link.remove();

      URL.revokeObjectURL(url);
    } catch (err) {
      console.error("CSV export failed:", err);
    } finally {
      setExporting(false);
    }
  };

  // Loading
  if (loading) {
    return <Loader />;
  }

  // Error / unavailable state
  if (!event || !analytics) {
    return (
      <div className="analytics-page">
        <div className="analytics-error-state">
          <AlertCircle size={35} />

          <h2>Analytics Unavailable</h2>

          <p>
            {error ||
              "Analytics data could not be found for this event."}
          </p>

          <div className="analytics-error-actions">
            <button
              className="analytics-back"
              onClick={() => navigate(`/events/${eventId}`)}
            >
              <ArrowLeft size={17} />
              Back to Event
            </button>

            <button
              className="analytics-retry"
              onClick={loadAnalytics}
            >
              <RefreshCw size={16} />
              Try Again
            </button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="analytics-page">

      {/* Back Button */}
      <button
        className="analytics-back"
        onClick={() => navigate(`/events/${eventId}`)}
      >
        <ArrowLeft size={18} />
        Back to Event
      </button>

      {/* Page Header */}
      <div className="analytics-heading">
        <div>
          <span className="eyebrow">
            EVENT PERFORMANCE
          </span>

          <h1>Event Analytics</h1>

          <p>
            {event.title || event.name || "Event Overview"}
          </p>
        </div>

        <button
          className="analytics-export"
          onClick={handleExport}
          disabled={!dailyRegistrations.length || exporting}
        >
          <Download size={17} />
          {exporting ? "Exporting..." : "Export CSV"}
        </button>
      </div>

      {/* Error Message */}
      {error && (
        <div className="analytics-error">
          <AlertCircle size={17} />
          {error}
        </div>
      )}

      {/* Statistics */}
      <div className="analytics-stats">

        <div className="analytics-stat-card">
          <div className="analytics-icon purple">
            <Users size={21} />
          </div>

          <span>Total Registrations</span>

          <strong>
            {total.toLocaleString("en-IN")}
          </strong>

          <small>All registration records</small>
        </div>

        <div className="analytics-stat-card">
          <div className="analytics-icon green">
            <Ticket size={21} />
          </div>

          <span>Confirmed</span>

          <strong>
            {confirmed.toLocaleString("en-IN")}
          </strong>

          <small>Confirmed participants</small>
        </div>

        <div className="analytics-stat-card">
          <div className="analytics-icon orange">
            <TrendingUp size={21} />
          </div>

          <span>Conversion Rate</span>

          <strong>{conversion.toFixed(1)}%</strong>

          <small>As reported by the server</small>
        </div>

        <div className="analytics-stat-card">
          <div className="analytics-icon blue">
            <CalendarDays size={21} />
          </div>

          <span>Event Capacity</span>

          <strong>
            {event.capacity
              ? Number(event.capacity).toLocaleString("en-IN")
              : "Unlimited"}
          </strong>

          <small>Maximum registrations</small>
        </div>

      </div>

      {/* Charts */}
      <div className="analytics-charts">

        {/* Registration Trend */}
        <section className="analytics-panel registration-chart">

          <div className="analytics-panel-heading">
            <div>
              <h2>Registration Trend</h2>
              <p>Daily registrations over time</p>
            </div>

            <div className="analytics-heading-icon">
              <BarChart3 size={20} />
            </div>
          </div>

          <div className="chart-area">

            {dailyRegistrations.length > 0 ? (
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart
                  data={dailyRegistrations}
                  margin={{
                    top: 12,
                    right: 12,
                    left: -15,
                    bottom: 5,
                  }}
                >
                  <defs>
                    <linearGradient
                      id="registrationFill"
                      x1="0"
                      y1="0"
                      x2="0"
                      y2="1"
                    >
                      <stop
                        offset="0%"
                        stopColor="#7166ed"
                        stopOpacity={0.28}
                      />

                      <stop
                        offset="95%"
                        stopColor="#7166ed"
                        stopOpacity={0}
                      />
                    </linearGradient>
                  </defs>

                  <CartesianGrid
                    strokeDasharray="4 4"
                    vertical={false}
                    stroke="#edf0f6"
                  />

                  <XAxis
                    dataKey="date"
                    tickFormatter={formatDate}
                    tick={{
                      fontSize: 11,
                      fill: "#929bad",
                    }}
                    axisLine={false}
                    tickLine={false}
                  />

                  <YAxis
                    allowDecimals={false}
                    tick={{
                      fontSize: 11,
                      fill: "#929bad",
                    }}
                    axisLine={false}
                    tickLine={false}
                  />

                  <Tooltip
                    labelFormatter={formatDate}
                    contentStyle={{
                      border: "1px solid #eceef4",
                      borderRadius: "9px",
                      fontSize: "12px",
                    }}
                  />

                  <Area
                    type="monotone"
                    dataKey="count"
                    name="Registrations"
                    stroke="#7166ed"
                    strokeWidth={3}
                    fill="url(#registrationFill)"
                    activeDot={{ r: 5 }}
                  />
                </AreaChart>
              </ResponsiveContainer>
            ) : (
              <div className="chart-empty">
                <BarChart3 size={30} />
                <p>
                  Registration trend data will appear here.
                </p>
              </div>
            )}

          </div>
        </section>

        {/* Registration Status */}
        <section className="analytics-panel status-chart">

          <div className="analytics-panel-heading">
            <div>
              <h2>Registration Status</h2>
              <p>Participant status breakdown</p>
            </div>

            <div className="analytics-heading-icon">
              <Users size={20} />
            </div>
          </div>

          <div className="pie-chart-area">

            {statusData.length > 0 ? (
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={statusData}
                    dataKey="value"
                    nameKey="name"
                    cx="50%"
                    cy="50%"
                    innerRadius={58}
                    outerRadius={88}
                    paddingAngle={4}
                  >
                    {statusData.map((entry) => (
                      <Cell
                        key={entry.name}
                        fill={STATUS_COLORS[entry.name]}
                      />
                    ))}
                  </Pie>

                  <Tooltip />
                </PieChart>
              </ResponsiveContainer>
            ) : (
              <div className="chart-empty">
                <Users size={30} />
                <p>No registration status data yet.</p>
              </div>
            )}

          </div>

          {/* Legend */}
          <div className="status-legend">

            {["Confirmed", "Pending", "Cancelled"].map(
              (name) => {
                const item = statusData.find(
                  (statusItem) => statusItem.name === name
                );

                return (
                  <div key={name}>
                    <span>
                      <i
                        style={{
                          background: STATUS_COLORS[name],
                        }}
                      />
                      {name}
                    </span>

                    <strong>{item?.value || 0}</strong>
                  </div>
                );
              }
            )}

          </div>
        </section>

      </div>

    </div>
  );
};

export default EventAnalytics;
