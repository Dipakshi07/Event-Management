
import { useState } from "react";
import {
  Bell,
  Search,
  Menu,
  User,
  LogOut,
  Settings,
  ChevronDown,
} from "lucide-react";
import { useNavigate } from "react-router-dom";
import { useAuth } from "../hooks/useAuth";
import "./Navbar.css";

const Navbar = ({ onMenuClick }) => {
  const [profileOpen, setProfileOpen] = useState(false);
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  const handleLogout = async () => {
    try {
      await logout();
      setProfileOpen(false);
      navigate("/login");
    } catch (error) {
      console.error("Logout failed:", error);
    }
  };

  const handleNavigation = (path) => {
    setProfileOpen(false);
    navigate(path);
  };

  return (
    <header className="navbar">
      <div className="navbar-left">
        <button
          type="button"
          className="mobile-menu-btn"
          onClick={onMenuClick}
          aria-label="Open navigation menu"
        >
          <Menu size={22} />
        </button>

        <div className="navbar-search">
          <Search size={18} />
          <input
            type="text"
            placeholder="Search events, participants..."
            aria-label="Search events and participants"
          />
          <span className="search-shortcut">⌘ K</span>
        </div>
      </div>

      <div className="navbar-right">
        <button
          type="button"
          className="notification-btn"
          aria-label="Notifications"
        >
          <Bell size={20} />
          <span className="notification-dot" />
        </button>

        <div className="navbar-divider" />

        <div className="profile-wrapper">
          <button
            type="button"
            className="profile-trigger"
            onClick={() => setProfileOpen((prev) => !prev)}
            aria-expanded={profileOpen}
          >
            <div className="profile-avatar">
              {user?.name?.charAt(0)?.toUpperCase() || "O"}
            </div>

            <div className="profile-info">
              <strong>{user?.name || "Organization"}</strong>
              <span>Workspace Admin</span>
            </div>

            <ChevronDown
              size={16}
              className={profileOpen ? "profile-chevron-open" : ""}
            />
          </button>

          {profileOpen && (
            <div className="profile-dropdown">
              <button
                type="button"
                onClick={() => handleNavigation("/profile")}
              >
                <User size={17} />
                My Profile
              </button>

              <button
                type="button"
                onClick={() => handleNavigation("/settings")}
              >
                <Settings size={17} />
                Settings
              </button>

              <button
                type="button"
                className="logout-option"
                onClick={handleLogout}
              >
                <LogOut size={17} />
                Logout
              </button>
            </div>
          )}
        </div>
      </div>
    </header>
  );
};

export default Navbar;
