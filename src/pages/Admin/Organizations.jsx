import { useEffect, useMemo, useState } from "react";
import { Link } from "react-router-dom";
import {
  Building2,
  Search,
  RefreshCw,
  ArrowLeft,
  Mail,
  Phone,
  ShieldCheck,
  ShieldOff
} from "lucide-react";
import "./Organizations.css";

const API_URL = import.meta.env.VITE_API_URL || "";

function Organization() {
  const [organizations, setOrganizations] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [search, setSearch] = useState("");
  const [filter, setFilter] = useState("all");
  const [updatingId, setUpdatingId] = useState(null);

  const fetchOrganizations = async () => {
    try {
      setLoading(true);
      setError("");

      const response = await fetch(`${API_URL}/api/admin/organizations`, {
        credentials: "include"
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Unable to fetch organizations.");
      }

      setOrganizations(
        Array.isArray(data.organizations)
          ? data.organizations
          : Array.isArray(data.data?.organizations)
            ? data.data.organizations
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
    fetchOrganizations();
  }, []);

  const filteredOrganizations = useMemo(() => {
    return organizations.filter((org) => {
      const name = (org.organizationName || org.name || "").toLowerCase();
      const email = (org.email || "").toLowerCase();

      const matchesSearch =
        name.includes(search.toLowerCase()) ||
        email.includes(search.toLowerCase());

      const isActive = org.isActive !== false && org.status !== "suspended";

      const matchesFilter =
        filter === "all" ||
        (filter === "active" && isActive) ||
        (filter === "suspended" && !isActive);

      return matchesSearch && matchesFilter;
    });
  }, [organizations, search, filter]);

  const handleStatusChange = async (org) => {
    const organizationId = org._id;
    const currentlyActive =
      org.isActive !== false && org.status !== "suspended";

    const newStatus = !currentlyActive;

    const confirmed = window.confirm(
      `Are you sure you want to ${newStatus ? "activate" : "suspend"} this organization?`
    );

    if (!confirmed) return;

    try {
      setUpdatingId(organizationId);

      const response = await fetch(
        `${API_URL}/api/admin/organizations/${organizationId}/status`,
        {
          method: "PATCH",
          headers: {
            "Content-Type": "application/json"
          },
          credentials: "include",
          body: JSON.stringify({
            isActive: newStatus
          })
        }
      );

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Unable to update organization.");
      }

      setOrganizations((prev) =>
        prev.map((item) =>
          item._id === organizationId
            ? {
                ...item,
                isActive: newStatus,
                status: newStatus ? "active" : "suspended"
              }
            : item
        )
      );
    } catch (err) {
      alert(err.message);
    } finally {
      setUpdatingId(null);
    }
  };

  const activeCount = organizations.filter(
    (org) => org.isActive !== false && org.status !== "suspended"
  ).length;

  const suspendedCount = organizations.length - activeCount;

  return (
    <div className="organizations-page">
      <div className="organizations-header">
        <div>
          <Link to="/admin/dashboard" className="admin-back-link">
            <ArrowLeft size={16} /> Dashboard
          </Link>

          <h1>Organizations</h1>
          <p>Manage all organizations registered on EventFlow.</p>
        </div>

        <button
          className="organization-refresh"
          onClick={fetchOrganizations}
        >
          <RefreshCw size={17} />
          Refresh
        </button>
      </div>

      <div className="organization-stats">
        <div className="organization-stat-card">
          <div className="organization-stat-icon purple">
            <Building2 size={22} />
          </div>
          <div>
            <span>Total Organizations</span>
            <h2>{organizations.length}</h2>
          </div>
        </div>

        <div className="organization-stat-card">
          <div className="organization-stat-icon green">
            <ShieldCheck size={22} />
          </div>
          <div>
            <span>Active Organizations</span>
            <h2>{activeCount}</h2>
          </div>
        </div>

        <div className="organization-stat-card">
          <div className="organization-stat-icon red">
            <ShieldOff size={22} />
          </div>
          <div>
            <span>Suspended Organizations</span>
            <h2>{suspendedCount}</h2>
          </div>
        </div>
      </div>

      <div className="organization-list-card">
        <div className="organization-toolbar">
          <div className="organization-search">
            <Search size={18} />
            <input
              type="text"
              placeholder="Search organization or email..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
          </div>

          <select
            value={filter}
            onChange={(e) => setFilter(e.target.value)}
          >
            <option value="all">All Organizations</option>
            <option value="active">Active</option>
            <option value="suspended">Suspended</option>
          </select>
        </div>

        {error && <div className="organization-error">{error}</div>}

        {loading ? (
          <div className="organization-empty">
            <RefreshCw className="organization-spinner" size={25} />
            <p>Loading organizations...</p>
          </div>
        ) : filteredOrganizations.length === 0 ? (
          <div className="organization-empty">
            <Building2 size={36} />
            <h3>No organizations found</h3>
            <p>Try changing your search or filter.</p>
          </div>
        ) : (
          <div className="organization-grid">
            {filteredOrganizations.map((org) => {
              const active =
                org.isActive !== false && org.status !== "suspended";

              return (
                <div className="organization-card" key={org._id}>
                  <div className="organization-card-top">
                    <div className="organization-logo">
                      {org.logo ? (
                        <img src={org.logo} alt={org.organizationName || org.name} />
                      ) : (
                        <Building2 size={25} />
                      )}
                    </div>

                    <span
                      className={`organization-status ${
                        active ? "active" : "suspended"
                      }`}
                    >
                      {active ? "Active" : "Suspended"}
                    </span>
                  </div>

                  <h3>{org.organizationName || org.name || "Unnamed Organization"}</h3>

                  <div className="organization-contact">
                    <p>
                      <Mail size={15} />
                      <span>{org.email || "Email not available"}</span>
                    </p>

                    <p>
                      <Phone size={15} />
                      <span>{org.phone || "Phone not available"}</span>
                    </p>
                  </div>

                  <div className="organization-card-footer">
                    <div>
                      <span>Registered</span>
                      <strong>
                        {org.createdAt
                          ? new Date(org.createdAt).toLocaleDateString()
                          : "—"}
                      </strong>
                    </div>

                    <button
                      className={active ? "suspend-btn" : "activate-btn"}
                      onClick={() => handleStatusChange(org)}
                      disabled={updatingId === org._id}
                    >
                      {updatingId === org._id
                        ? "Updating..."
                        : active
                          ? "Suspend"
                          : "Activate"}
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        )}

        <div className="organization-footer">
          Showing {filteredOrganizations.length} of {organizations.length} organizations
        </div>
      </div>
    </div>
  );
}

export default Organization;