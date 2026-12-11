
import { useCallback, useEffect, useMemo, useState } from "react";
import { useParams } from "react-router-dom";
import {
  Plus,
  Ticket,
  Users,
  IndianRupee,
  Search,
  Pencil,
  Trash2,
  MoreVertical,
  CalendarDays,
  TrendingUp,
  X,
  RefreshCw,
  AlertCircle,
} from "lucide-react";

import TicketForm from "./TicketForm";
import "./TicketManager.css";

const API_URL = import.meta.env.VITE_API_URL || "http://localhost:5000";

function TicketManager() {
  const { eventId } = useParams();

  const [tickets, setTickets] = useState([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState("");
  const [search, setSearch] = useState("");
  const [filter, setFilter] = useState("all");

  const [showForm, setShowForm] = useState(false);
  const [editingTicket, setEditingTicket] = useState(null);
  const [openMenu, setOpenMenu] = useState(null);
  const [deletingId, setDeletingId] = useState(null);
  const [saving, setSaving] = useState(false);

  const fetchTickets = useCallback(async (showRefresh = false) => {
    if (!eventId) {
      setError("Event ID is missing.");
      setLoading(false);
      return;
    }

    try {
      if (showRefresh) {
        setRefreshing(true);
      } else {
        setLoading(true);
      }

      setError("");

      const response = await fetch(
        `${API_URL}/api/events/${eventId}/tickets`,
        { credentials: "include" }
      );

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Unable to load tickets.");
      }

      const ticketList = Array.isArray(data)
        ? data
        : data.tickets || data.data || [];

      setTickets(ticketList);
    } catch (err) {
      setError(err.message || "Unable to load tickets.");
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, [eventId]);

  useEffect(() => {
    fetchTickets();
  }, [fetchTickets]);

  const totalTickets = useMemo(
    () =>
      tickets.reduce(
        (sum, ticket) => sum + Number(ticket.quantity || 0),
        0
      ),
    [tickets]
  );

  const totalSold = useMemo(
    () =>
      tickets.reduce(
        (sum, ticket) => sum + Number(ticket.sold || 0),
        0
      ),
    [tickets]
  );

  const totalRevenue = useMemo(
    () =>
      tickets.reduce(
        (sum, ticket) =>
          sum +
          Number(ticket.price || 0) *
            Number(ticket.sold || 0),
        0
      ),
    [tickets]
  );

  const filteredTickets = useMemo(() => {
    return tickets.filter((ticket) => {
      const name = (ticket.name || "").toLowerCase();
      const description = (ticket.description || "").toLowerCase();
      const searchValue = search.trim().toLowerCase();

      const matchesSearch =
        name.includes(searchValue) ||
        description.includes(searchValue);

      const ticketStatus = (ticket.status || "inactive").toLowerCase();

      const matchesFilter =
        filter === "all" ||
        (filter === "active" && ticketStatus === "active") ||
        (filter === "inactive" && ticketStatus !== "active");

      return matchesSearch && matchesFilter;
    });
  }, [tickets, search, filter]);

  const openCreateForm = () => {
    setEditingTicket(null);
    setShowForm(true);
    setError("");
    setOpenMenu(null);
  };

  const openEditForm = (ticket) => {
    setEditingTicket(ticket);
    setShowForm(true);
    setError("");
    setOpenMenu(null);
  };

  const closeForm = () => {
    setShowForm(false);
    setEditingTicket(null);
  };

  const handleSaveTicket = async (ticketData) => {
    if (saving) return;

    try {
      setSaving(true);
      setError("");

      const isEditing = Boolean(editingTicket);

      const url = isEditing
        ? `${API_URL}/api/events/${eventId}/tickets/${editingTicket._id}`
        : `${API_URL}/api/events/${eventId}/tickets`;

      const response = await fetch(url, {
        method: isEditing ? "PUT" : "POST",
        credentials: "include",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(ticketData),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Unable to save ticket.");
      }

      const savedTicket = data.ticket || data.data;

      if (!savedTicket) {
        await fetchTickets(true);
      } else if (isEditing) {
        setTickets((prev) =>
          prev.map((item) =>
            item._id === editingTicket._id
              ? savedTicket
              : item
          )
        );
      } else {
        setTickets((prev) => [savedTicket, ...prev]);
      }

      closeForm();
    } catch (err) {
      setError(err.message || "Unable to save ticket.");
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (ticketId) => {
    if (!ticketId || deletingId) return;

    const confirmed = window.confirm(
      "Are you sure you want to delete this ticket?"
    );

    if (!confirmed) return;

    try {
      setDeletingId(ticketId);
      setError("");

      const response = await fetch(
        `${API_URL}/api/events/${eventId}/tickets/${ticketId}`,
        {
          method: "DELETE",
          credentials: "include",
        }
      );

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Unable to delete ticket.");
      }

      setTickets((prev) =>
        prev.filter((ticket) => ticket._id !== ticketId)
      );

      setOpenMenu(null);
    } catch (err) {
      setError(err.message || "Unable to delete ticket.");
    } finally {
      setDeletingId(null);
    }
  };

  const formatCurrency = (amount) =>
    Number(amount || 0).toLocaleString("en-IN", {
      maximumFractionDigits: 2,
    });

  const formatDate = (date) => {
    if (!date) return "No sale end date";

    const parsedDate = new Date(date);

    if (Number.isNaN(parsedDate.getTime())) return "No sale end date";

    return parsedDate.toLocaleDateString("en-IN", {
      day: "2-digit",
      month: "short",
      year: "numeric",
    });
  };

  if (loading) {
    return (
      <div className="ticket-manager-loading">
        <div className="ticket-manager-spinner" />
        <p>Loading ticket categories...</p>
      </div>
    );
  }

  return (
    <div className="ticket-manager-page">

      {/* Header */}
      <div className="ticket-manager-header">
        <div>
          <span className="ticket-manager-eyebrow">
            EVENT MANAGEMENT
          </span>

          <h1>Ticket Management</h1>

          <p>
            Create, organize and manage ticket categories for your event.
          </p>
        </div>

        <div className="ticket-header-actions">
          <button
            className="ticket-refresh-btn"
            onClick={() => fetchTickets(true)}
            disabled={refreshing}
            title="Refresh tickets"
          >
            <RefreshCw
              size={17}
              className={refreshing ? "ticket-spinning" : ""}
            />
          </button>

          <button
            className="ticket-manager-create-btn"
            onClick={openCreateForm}
          >
            <Plus size={19} />
            Create Ticket
          </button>
        </div>
      </div>

      {/* Error */}
      {error && (
        <div className="ticket-manager-error" role="alert">
          <AlertCircle size={18} />
          <span>{error}</span>

          <button
            onClick={() => setError("")}
            aria-label="Dismiss error"
          >
            <X size={17} />
          </button>
        </div>
      )}

      {/* Statistics */}
      <div className="ticket-manager-stats">

        <div className="ticket-manager-stat-card">
          <div className="ticket-stat-icon purple">
            <Ticket size={21} />
          </div>

          <div>
            <span>Total Ticket Capacity</span>
            <h2>{totalTickets.toLocaleString("en-IN")}</h2>
          </div>
        </div>

        <div className="ticket-manager-stat-card">
          <div className="ticket-stat-icon green">
            <Users size={21} />
          </div>

          <div>
            <span>Tickets Sold</span>
            <h2>{totalSold.toLocaleString("en-IN")}</h2>
          </div>
        </div>

        <div className="ticket-manager-stat-card">
          <div className="ticket-stat-icon orange">
            <TrendingUp size={21} />
          </div>

          <div>
            <span>Available Tickets</span>
            <h2>
              {Math.max(totalTickets - totalSold, 0).toLocaleString("en-IN")}
            </h2>
          </div>
        </div>

        <div className="ticket-manager-stat-card">
          <div className="ticket-stat-icon blue">
            <IndianRupee size={21} />
          </div>

          <div>
            <span>Gross Ticket Revenue</span>
            <h2>₹{formatCurrency(totalRevenue)}</h2>
          </div>
        </div>

      </div>

      {/* Ticket Content */}
      <div className="ticket-manager-content">

        <div className="ticket-manager-toolbar">
          <div className="ticket-toolbar-heading">
            <h2>Ticket Categories</h2>
            <p>Manage all your event ticket types.</p>
          </div>

          <div className="ticket-manager-controls">

            <div className="ticket-manager-search">
              <Search size={18} />

              <input
                type="text"
                placeholder="Search tickets..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
              />

              {search && (
                <button
                  onClick={() => setSearch("")}
                  aria-label="Clear search"
                >
                  <X size={15} />
                </button>
              )}
            </div>

            <select
              value={filter}
              onChange={(e) => setFilter(e.target.value)}
            >
              <option value="all">All Tickets</option>
              <option value="active">Active</option>
              <option value="inactive">Inactive</option>
            </select>

          </div>
        </div>

        {/* Empty State */}
        {filteredTickets.length === 0 ? (
          <div className="ticket-manager-empty">
            <div className="ticket-empty-icon">
              <Ticket size={31} />
            </div>

            <h3>No tickets found</h3>

            <p>
              {tickets.length === 0
                ? "Create your first ticket category to start managing event tickets."
                : "No tickets match your current search or filter."}
            </p>

            {tickets.length === 0 ? (
              <button onClick={openCreateForm}>
                <Plus size={17} />
                Create Your First Ticket
              </button>
            ) : (
              <button
                className="ticket-clear-filter-btn"
                onClick={() => {
                  setSearch("");
                  setFilter("all");
                }}
              >
                Clear Filters
              </button>
            )}
          </div>
        ) : (
          <>
            <div className="ticket-results-count">
              Showing {filteredTickets.length} of {tickets.length} ticket categories
            </div>

            <div className="ticket-manager-grid">
              {filteredTickets.map((ticket) => {
                const quantity = Number(ticket.quantity || 0);
                const sold = Number(ticket.sold || 0);
                const available = Math.max(quantity - sold, 0);

                const percentage = quantity > 0
                  ? Math.min((sold / quantity) * 100, 100)
                  : 0;

                const isActive =
                  (ticket.status || "").toLowerCase() === "active";

                return (
                  <article
                    className="ticket-manager-card"
                    key={ticket._id}
                  >
                    <div className="ticket-card-top">
                      <div className="ticket-card-icon">
                        <Ticket size={22} />
                      </div>

                      <div className="ticket-card-menu-wrapper">
                        <button
                          className="ticket-card-menu-btn"
                          onClick={() =>
                            setOpenMenu(
                              openMenu === ticket._id ? null : ticket._id
                            )
                          }
                          aria-label="Ticket actions"
                        >
                          <MoreVertical size={19} />
                        </button>

                        {openMenu === ticket._id && (
                          <div className="ticket-card-dropdown">
                            <button onClick={() => openEditForm(ticket)}>
                              <Pencil size={15} />
                              Edit Ticket
                            </button>

                            <button
                              className="delete"
                              disabled={deletingId === ticket._id}
                              onClick={() => handleDelete(ticket._id)}
                            >
                              <Trash2 size={15} />
                              Delete Ticket
                            </button>
                          </div>
                        )}
                      </div>
                    </div>

                    <div className="ticket-card-title-row">
                      <div>
                        <h3>{ticket.name || "Untitled Ticket"}</h3>
                        <p>
                          {ticket.description || "No description available."}
                        </p>
                      </div>

                      <span
                        className={`ticket-card-status ${
                          isActive ? "active" : "inactive"
                        }`}
                      >
                        {ticket.status || "Inactive"}
                      </span>
                    </div>

                    <div className="ticket-card-price">
                      {Number(ticket.price) === 0 ? (
                        <strong>Free</strong>
                      ) : (
                        <>
                          <span>₹</span>
                          <strong>
                            {formatCurrency(ticket.price)}
                          </strong>
                        </>
                      )}

                      <small>/ person</small>
                    </div>

                    <div className="ticket-card-progress-info">
                      <span>Ticket Sales</span>
                      <strong>
                        {sold.toLocaleString("en-IN")} /{" "}
                        {quantity.toLocaleString("en-IN")}
                      </strong>
                    </div>

                    <div
                      className="ticket-card-progress"
                      role="progressbar"
                      aria-valuenow={Math.round(percentage)}
                      aria-valuemin="0"
                      aria-valuemax="100"
                    >
                      <div style={{ width: `${percentage}%` }} />
                    </div>

                    <div className="ticket-card-progress-percent">
                      {Math.round(percentage)}% sold
                    </div>

                    <div className="ticket-card-details">
                      <div>
                        <Users size={16} />
                        <span>{available} available</span>
                      </div>

                      <div>
                        <CalendarDays size={16} />
                        <span>{formatDate(ticket.saleEndDate)}</span>
                      </div>
                    </div>

                    <div className="ticket-card-footer">
                      <span>
                        {Number(ticket.price) === 0
                          ? "Free ticket"
                          : "Paid ticket"}
                      </span>

                      <button onClick={() => openEditForm(ticket)}>
                        <Pencil size={15} />
                        Edit
                      </button>
                    </div>
                  </article>
                );
              })}
            </div>
          </>
        )}

      </div>

      {/* Create / Edit Ticket Modal */}
      {showForm && (
        <TicketForm
          ticket={editingTicket}
          onSave={handleSaveTicket}
          onClose={closeForm}
          saving={saving}
        />
      )}

    </div>
  );
}

export default TicketManager;
