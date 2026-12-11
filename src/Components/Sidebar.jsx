
import { NavLink, useNavigate } from "react-router-dom";
import {
  LayoutDashboard,
  CalendarDays,
  PlusCircle,
  Users,
  BarChart3,
  Settings,
  LogOut,
  X,
  Ticket,
  Building2,
} from "lucide-react";

import { useAuth } from "../hooks/useAuth";
import "./Sidebar.css";

const Sidebar = ({ isOpen = false, onClose }) => {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  const links = [
    {
      label: "Overview",
      path: "/dashboard",
      icon: LayoutDashboard,
    },
    {
      label: "My Events",
      path: "/events",
      icon: CalendarDays,
    },
    {
      label: "Create Event",
      path: "/events/create",
      icon: PlusCircle,
    },
    {
      label: "Participants",
      path: "/participants",
      icon: Users,
    },
    {
      label: "Analytics",
      path: "/events",
      icon: BarChart3,
    },
    {
      label: "Tickets",
      path: "/events",
      icon: Ticket,
    },
  ];

  const handleLogout = async () => {
    try {
      await logout();
      onClose?.();
      navigate("/login", { replace: true });
    } catch (error) {
      console.error("Logout failed:", error);
    }
  };

  const handleHelp = () => {
    onClose?.();
    navigate("/dashboard");
  };

  return (
    <>
      {isOpen && (
        <div
          className="sidebar-overlay"
          onClick={onClose}
          aria-hidden="true"
        />
      )}

      <aside className={`sidebar ${isOpen ? "sidebar-open" : ""}`}>
        <div className="sidebar-brand">
          <div className="brand-icon">
            <CalendarDays size={23} />
          </div>

          <span>
            Event<span className="brand-highlight">Flow</span>
          </span>

          <button
            type="button"
            className="sidebar-close"
            onClick={onClose}
            aria-label="Close sidebar"
          >
            <X size={20} />
          </button>
        </div>

        <div className="workspace-card">
          <div className="workspace-icon">
            <Building2 size={19} />
          </div>

          <div className="workspace-info">
            <strong>
              {user?.organizationName || "Your Workspace"}
            </strong>
            <span>Organization</span>
          </div>
        </div>

        <div className="sidebar-label">WORKSPACE</div>

        <nav className="sidebar-nav">
          {links.map(({ label, path, icon: Icon }) => (
            <NavLink
              key={label}
              to={path}
              end={path === "/dashboard"}
              onClick={onClose}
              className={({ isActive }) =>
                `sidebar-link ${isActive ? "active" : ""}`
              }
            >
              <Icon size={19} />
              <span>{label}</span>
            </NavLink>
          ))}
        </nav>

        <div className="sidebar-bottom">
          <div className="sidebar-label">PREFERENCES</div>

          <NavLink
            to="/dashboard/profile"
            onClick={onClose}
            className={({ isActive }) =>
              `sidebar-link ${isActive ? "active" : ""}`
            }
          >
            <Settings size={19} />
            <span>Profile Settings</span>
          </NavLink>

          <div className="sidebar-help-card">
            <div className="help-icon">✦</div>

            <strong>Need some help?</strong>

            <p>
              Explore our help center and learn how to manage events.
            </p>

            <button type="button" onClick={handleHelp}>
              Visit Help Center
            </button>
          </div>

          <button
            type="button"
            className="sidebar-logout"
            onClick={handleLogout}
          >
            <LogOut size={19} />
            <span>Log out</span>
          </button>
        </div>
      </aside>
    </>
  );
};

export default Sidebar;
