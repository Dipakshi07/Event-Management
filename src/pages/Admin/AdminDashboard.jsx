import { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import {
  LayoutDashboard,
  CalendarDays,
  Building2,
  Users,
  LogOut,
  TrendingUp,
  Ticket,
  RefreshCw,
  Menu,
  X
} from "lucide-react";
import "./AdminDashboard.css";

const API_URL = import.meta.env.VITE_API_URL || "";

function AdminDashboard() {
  const navigate = useNavigate();

  const [stats, setStats] = useState({
    totalEvents: 0,
    totalOrganizations: 0,
    totalRegistrations: 0,
    activeEvents: 0
  });

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [sidebarOpen, setSidebarOpen] = useState(false);

  const fetchDashboard = async () => {
    try {
      setLoading(true);
      setError("");

      const response = await fetch(`${API_URL}/api/admin/dashboard`, {
        credentials: "include"
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Unable to load dashboard");
      }

      setStats(data.stats || data.data?.stats || data.data || stats);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchDashboard();
  }, []);

  const handleLogout = async () => {
    try {
      await fetch(`${API_URL}/api/admin/logout`, {
        method: "POST",
        credentials: "include"
      });
    } catch (err) {
      console.error("Admin logout failed:", err);
    }

    navigate("/admin/login");
  };

  const statCards = [
    {
      title: "Total Events",
      value: stats.totalEvents,
      icon: CalendarDays,
      color: "purple"
    },
    {
      title: "Organizations",
      value: stats.totalOrganizations,
      icon: Building2,
      color: "blue"
    },
    {
      title: "Registrations",
      value: stats.totalRegistrations,
      icon: Users,
      color: "green"
    },
    {
      title: "Active Events",
      value: stats.activeEvents,
      icon: Ticket,
      color: "orange"
    }
  ];

  return (
    <div className="admin-layout">
      {sidebarOpen && (
        <div
          className="admin-sidebar-overlay"
          onClick={() => setSidebarOpen(false)}
        />
      )}

      <aside className={`admin-sidebar ${sidebarOpen ? "open" : ""}`}>
        <div className="admin-brand">
          <div className="admin-brand-icon">
            <CalendarDays size={23} />
          </div>
          <div>
            <h2>EventFlow</h2>
            <span>Admin Panel</span>
          </div>

          <button
            className="admin-close-sidebar"
            onClick={() => setSidebarOpen(false)}
          >
            <X size={20} />
          </button>
        </div>

        <div className="admin-menu-label">MAIN MENU</div>

        <nav className="admin-nav">
          <Link
            to="/admin/dashboard"
            className="admin-nav-link active"
            onClick={() => setSidebarOpen(false)}
          >
            <LayoutDashboard size={19} />
            Dashboard
          </Link>

          <Link
            to="/admin/events"
            className="admin-nav-link"
            onClick={() => setSidebarOpen(false)}
          >
            <CalendarDays size={19} />
            All Events
          </Link>

          <Link
            to="/admin/organizations"
            className="admin-nav-link"
            onClick={() => setSidebarOpen(false)}
          >
            <Building2 size={19} />
            Organizations
          </Link>
        </nav>

        <div className="admin-sidebar-bottom">
          <div className="admin-profile">
            <div className="admin-avatar">A</div>
            <div>
              <h4>Platform Admin</h4>
              <span>Administrator</span>
            </div>
          </div>

          <button className="admin-logout" onClick={handleLogout}>
            <LogOut size={18} />
            Logout
          </button>
        </div>
      </aside>

      <main className="admin-main">
        <header className="admin-topbar">
          <button
            className="admin-menu-toggle"
            onClick={() => setSidebarOpen(true)}
          >
            <Menu size={22} />
          </button>

          <div>
            <h3>Dashboard Overview</h3>
            <p>Welcome back! Here's what's happening on EventFlow.</p>
          </div>

          <button className="admin-refresh" onClick={fetchDashboard}>
            <RefreshCw size={17} />
            Refresh
          </button>
        </header>

        <section className="admin-content">
          {error && <div className="admin-error">{error}</div>}

          <div className="admin-welcome">
            <div>
              <span>PLATFORM OVERVIEW</span>
              <h1>Welcome to Admin Dashboard</h1>
              <p>Manage events, organizations and registrations.</p>
            </div>
            <div className="admin-welcome-icon">
              <TrendingUp size={42} />
            </div>
          </div>

          <div className="admin-stats-grid">
            {statCards.map((item) => {
              const Icon = item.icon;

              return (
                <div className="admin-stat-card" key={item.title}>
                  <div className={`admin-stat-icon ${item.color}`}>
                    <Icon size={23} />
                  </div>

                  <div>
                    <p>{item.title}</p>
                    <h2>
                      {loading ? "..." : Number(item.value || 0).toLocaleString()}
                    </h2>
                  </div>
                </div>
              );
            })}
          </div>

          <div className="admin-section-heading">
            <div>
              <h2>Quick Management</h2>
              <p>Choose what you want to manage.</p>
            </div>
          </div>

          <div className="admin-quick-grid">
            <Link to="/admin/events" className="admin-quick-card">
              <div className="quick-icon purple">
                <CalendarDays size={25} />
              </div>
              <h3>Manage Events</h3>
              <p>View and manage all platform events.</p>
              <span>View Events →</span>
            </Link>

            <Link to="/admin/organizations" className="admin-quick-card">
              <div className="quick-icon blue">
                <Building2 size={25} />
              </div>
              <h3>Manage Organizations</h3>
              <p>View registered organizations and their status.</p>
              <span>View Organizations →</span>
            </Link>
          </div>
        </section>
      </main>
    </div>
  );
}

export default AdminDashboard;