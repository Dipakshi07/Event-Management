
import { useCallback, useEffect, useMemo, useState } from "react";
import {
  Users, UserPlus, Search, RefreshCw, Download,
  Pencil, Trash2, Check, X, CalendarDays,
  Mail, Phone, MoreHorizontal, ChevronLeft,
  ChevronRight, Loader2, ClipboardCheck
} from "lucide-react";

import participantService from "../../services/participantsService";
import ParticipantForm from "./ParticipantForm";
import "./Participants.css";

const getId = (value) =>
  typeof value === "object" && value !== null ? value._id : value;

const getArray = (response, keys) => {
  for (const key of keys) {
    if (Array.isArray(response?.[key])) return response[key];
    if (Array.isArray(response?.data?.[key])) return response.data[key];
  }

  if (Array.isArray(response?.data)) return response.data;
  return [];
};

const getEventName = (participant) => {
  if (participant.event && typeof participant.event === "object") {
    return participant.event.title || "Event";
  }
  return participant.eventTitle || "Event";
};

const getStatusClass = (status) => {
  switch (status) {
    case "confirmed": return "status-confirmed";
    case "pending": return "status-pending";
    case "rejected": return "status-rejected";
    case "cancelled": return "status-cancelled";
    default: return "status-pending";
  }
};

const Participants = () => {
  const [participants, setParticipants] = useState([]);
  const [events, setEvents] = useState([]);
  const [loading, setLoading] = useState(true);
  const [actionLoading, setActionLoading] = useState("");
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  const [search, setSearch] = useState("");
  const [status, setStatus] = useState("all");
  const [eventFilter, setEventFilter] = useState("all");
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [total, setTotal] = useState(0);

  const [showForm, setShowForm] = useState(false);
  const [editingParticipant, setEditingParticipant] = useState(null);

  const limit = 10;

  const loadData = useCallback(async () => {
    try {
      setLoading(true);
      setError("");

      const params = {
        page,
        limit,
        ...(search.trim() ? { search: search.trim() } : {}),
        ...(status !== "all" ? { status } : {}),
        ...(eventFilter !== "all" ? { eventId: eventFilter } : {})
      };

      const [participantResponse, eventResponse] = await Promise.all([
        participantService.getAll(params),
        participantService.getEvents()
      ]);

      const rows = getArray(participantResponse, [
        "participants", "registrations", "results"
      ]);

      setParticipants(rows);

      const eventRows = getArray(eventResponse, [
        "events", "results"
      ]);

      setEvents(eventRows);

      const pagination =
        participantResponse.pagination ||
        participantResponse.data?.pagination ||
        {};

      setTotal(Number(
        pagination.total ??
        participantResponse.total ??
        rows.length
      ));

      setTotalPages(Math.max(
        1,
        Number(pagination.totalPages || Math.ceil(
          Number(pagination.total ?? rows.length) / limit
        ))
      ));
    } catch (err) {
      setError(err.message || "Unable to load participants.");
    } finally {
      setLoading(false);
    }
  }, [page, search, status, eventFilter]);

  useEffect(() => {
    loadData();
  }, [loadData]);

  const stats = useMemo(() => {
    return {
      total,
      confirmed: participants.filter(
        (item) => item.status === "confirmed"
      ).length,
      pending: participants.filter(
        (item) => item.status === "pending"
      ).length,
      checkedIn: participants.filter(
        (item) => item.checkedIn
      ).length
    };
  }, [participants, total]);

  const showMessage = (message) => {
    setSuccess(message);
    setError("");
    window.setTimeout(() => setSuccess(""), 3000);
  };

  const handleAdd = async (payload) => {
    await participantService.create(payload);
    setPage(1);
    await loadData();
    showMessage("Participant added successfully.");
  };

  const handleEdit = async (payload) => {
    if (!editingParticipant) return;

    await participantService.update(
      editingParticipant.registrationId,
      payload
    );

    setEditingParticipant(null);
    await loadData();
    showMessage("Participant updated successfully.");
  };

  const handleApprove = async (participant) => {
    const id = participant.registrationId;

    if (!id) {
      setError("Registration ID is missing.");
      return;
    }

    try {
      setActionLoading(id);
      await participantService.updateStatus(id, "confirmed");
      await loadData();
      showMessage("Participant approved successfully.");
    } catch (err) {
      setError(err.message);
    } finally {
      setActionLoading("");
    }
  };

  const handleReject = async (participant) => {
    const id = participant.registrationId;

    if (!id) {
      setError("Registration ID is missing.");
      return;
    }

    if (!window.confirm("Are you sure you want to reject this participant?")) {
      return;
    }

    try {
      setActionLoading(id);
      await participantService.updateStatus(id, "rejected");
      await loadData();
      showMessage("Participant rejected.");
    } catch (err) {
      setError(err.message);
    } finally {
      setActionLoading("");
    }
  };

  const handleDelete = async (participant) => {
    const id = participant.registrationId;

    if (!id) {
      setError("Registration ID is missing.");
      return;
    }

    if (!window.confirm(
      `Delete registration of ${participant.attendeeName}? This cannot be undone.`
    )) {
      return;
    }

    try {
      setActionLoading(id);
      await participantService.delete(id);
      await loadData();
      showMessage("Participant deleted successfully.");
    } catch (err) {
      setError(err.message);
    } finally {
      setActionLoading("");
    }
  };

  const handleCheckIn = async (participant) => {
    try {
      setActionLoading(participant.registrationId);
      await participantService.checkIn(participant.registrationId);
      await loadData();
      showMessage("Participant checked in successfully.");
    } catch (err) {
      setError(err.message);
    } finally {
      setActionLoading("");
    }
  };

  const handleExport = async () => {
    try {
      const params = {
        ...(eventFilter !== "all" ? { eventId: eventFilter } : {}),
        ...(status !== "all" ? { status } : {}),
        ...(search.trim() ? { search: search.trim() } : {})
      };

      const response = await fetch(
        participantService.exportUrl(params),
        { credentials: "include" }
      );

      if (!response.ok) {
        throw new Error("Unable to export participants.");
      }

      const blob = await response.blob();
      const url = URL.createObjectURL(blob);
      const anchor = document.createElement("a");

      anchor.href = url;
      anchor.download = "participants.csv";
      anchor.click();

      URL.revokeObjectURL(url);
    } catch (err) {
      setError(err.message);
    }
  };

  const openAddForm = () => {
    setEditingParticipant(null);
    setShowForm(true);
  };

  const openEditForm = (participant) => {
    setEditingParticipant(participant);
    setShowForm(true);
  };

  const handleFormSubmit = async (payload) => {
    if (editingParticipant) {
      await handleEdit(payload);
    } else {
      await handleAdd(payload);
    }
  };

  return (
    <div className="participants-page">
      <div className="participants-heading">
        <div>
          <span className="participants-eyebrow">EVENT MANAGEMENT</span>
          <h1>Participants</h1>
          <p>Manage registrations, approvals and event attendees.</p>
        </div>

        <div className="participants-heading-actions">
          <button
            className="participants-outline-btn"
            onClick={handleExport}
            type="button"
          >
            <Download size={17} />
            Export CSV
          </button>

          <button
            className="participants-primary-btn"
            onClick={openAddForm}
            type="button"
          >
            <UserPlus size={17} />
            Add Participant
          </button>
        </div>
      </div>

      {success && (
        <div className="participants-alert success-alert">
          <Check size={17} /> {success}
        </div>
      )}

      {error && (
        <div className="participants-alert error-alert">
          <X size={17} /> {error}
        </div>
      )}

      <div className="participants-stats">
        <div className="participant-stat-card">
          <div className="participant-stat-icon purple">
            <Users size={21} />
          </div>
          <div>
            <span>Total Participants</span>
            <strong>{stats.total}</strong>
          </div>
        </div>

        <div className="participant-stat-card">
          <div className="participant-stat-icon green">
            <Check size={21} />
          </div>
          <div>
            <span>Confirmed</span>
            <strong>{stats.confirmed}</strong>
          </div>
        </div>

        <div className="participant-stat-card">
          <div className="participant-stat-icon orange">
            <CalendarDays size={21} />
          </div>
          <div>
            <span>Pending</span>
            <strong>{stats.pending}</strong>
          </div>
        </div>

        <div className="participant-stat-card">
          <div className="participant-stat-icon blue">
            <ClipboardCheck size={21} />
          </div>
          <div>
            <span>Checked In</span>
            <strong>{stats.checkedIn}</strong>
          </div>
        </div>
      </div>

      <div className="participants-content-card">
        <div className="participants-toolbar">
          <div className="participants-search">
            <Search size={18} />
            <input
              type="search"
              placeholder="Search name, email or phone..."
              value={search}
              onChange={(e) => {
                setSearch(e.target.value);
                setPage(1);
              }}
            />
          </div>

          <div className="participants-filters">
            <select
              value={eventFilter}
              onChange={(e) => {
                setEventFilter(e.target.value);
                setPage(1);
              }}
            >
              <option value="all">All Events</option>
              {events.map((event) => (
                <option key={event._id} value={event._id}>
                  {event.title}
                </option>
              ))}
            </select>

            <select
              value={status}
              onChange={(e) => {
                setStatus(e.target.value);
                setPage(1);
              }}
            >
              <option value="all">All Status</option>
              <option value="pending">Pending</option>
              <option value="confirmed">Confirmed</option>
              <option value="rejected">Rejected</option>
              <option value="cancelled">Cancelled</option>
            </select>

            <button
              className="participants-refresh-btn"
              onClick={loadData}
              type="button"
              title="Refresh"
            >
              <RefreshCw size={17} />
            </button>
          </div>
        </div>

        {loading ? (
          <div className="participants-loading">
            <Loader2 size={28} className="participants-spinner" />
            <span>Loading participants...</span>
          </div>
        ) : participants.length === 0 ? (
          <div className="participants-empty">
            <div className="participants-empty-icon">
              <Users size={30} />
            </div>
            <h3>No participants found</h3>
            <p>Add your first participant or change your search filters.</p>
            <button
              className="participants-primary-btn"
              onClick={openAddForm}
              type="button"
            >
              <UserPlus size={17} /> Add Participant
            </button>
          </div>
        ) : (
          <>
            <div className="participants-table-wrap">
              <table className="participants-table">
                <thead>
                  <tr>
                    <th>PARTICIPANT</th>
                    <th>EVENT</th>
                    <th>REGISTRATION ID</th>
                    <th>STATUS</th>
                    <th>CHECK-IN</th>
                    <th>ACTIONS</th>
                  </tr>
                </thead>

                <tbody>
                  {participants.map((participant) => {
                    const busy =
                      actionLoading === participant.registrationId;

                    return (
                      <tr key={participant._id || participant.registrationId}>
                        <td>
                          <div className="participant-person">
                            <div className="participant-avatar">
                              {(participant.attendeeName || "P")
                                .charAt(0).toUpperCase()}
                            </div>

                            <div className="participant-person-info">
                              <strong>{participant.attendeeName}</strong>
                              <span>
                                <Mail size={13} />
                                {participant.attendeeEmail}
                              </span>
                              {participant.phone && (
                                <span>
                                  <Phone size={13} />
                                  {participant.phone}
                                </span>
                              )}
                            </div>
                          </div>
                        </td>

                        <td>
                          <span className="participant-event-name">
                            {getEventName(participant)}
                          </span>
                        </td>

                        <td>
                          <span className="participant-registration-id">
                            {participant.registrationId || "—"}
                          </span>
                        </td>

                        <td>
                          <span className={`participant-status ${getStatusClass(participant.status)}`}>
                            {participant.status || "pending"}
                          </span>
                        </td>

                        <td>
                          {participant.checkedIn ? (
                            <span className="participant-checkin done">
                              <Check size={14} /> Checked In
                            </span>
                          ) : (
                            <span className="participant-checkin waiting">
                              Not Checked In
                            </span>
                          )}
                        </td>

                        <td>
                          <div className="participant-actions">
                            {participant.status === "pending" && (
                              <>
                                <button
                                  type="button"
                                  title="Approve"
                                  className="participant-action approve"
                                  disabled={busy}
                                  onClick={() => handleApprove(participant)}
                                >
                                  <Check size={16} />
                                </button>

                                <button
                                  type="button"
                                  title="Reject"
                                  className="participant-action reject"
                                  disabled={busy}
                                  onClick={() => handleReject(participant)}
                                >
                                  <X size={16} />
                                </button>
                              </>
                            )}

                            <button
                              type="button"
                              title="Edit"
                              className="participant-action edit"
                              disabled={busy}
                              onClick={() => openEditForm(participant)}
                            >
                              <Pencil size={15} />
                            </button>

                            {participant.status === "confirmed" &&
                              !participant.checkedIn && (
                                <button
                                  type="button"
                                  title="Check In"
                                  className="participant-action approve"
                                  disabled={busy}
                                  onClick={() => handleCheckIn(participant)}
                                >
                                  <ClipboardCheck size={15} />
                                </button>
                              )}

                            <button
                              type="button"
                              title="Delete"
                              className="participant-action delete"
                              disabled={busy}
                              onClick={() => handleDelete(participant)}
                            >
                              {busy ? (
                                <Loader2 size={15} className="participants-spinner" />
                              ) : (
                                <Trash2 size={15} />
                              )}
                            </button>
                          </div>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>

            <div className="participants-pagination">
              <span>
                Showing {participants.length} of {total} participants
              </span>

              <div>
                <button
                  type="button"
                  disabled={page <= 1}
                  onClick={() => setPage((prev) => prev - 1)}
                >
                  <ChevronLeft size={17} />
                </button>

                <span>Page {page} of {totalPages}</span>

                <button
                  type="button"
                  disabled={page >= totalPages}
                  onClick={() => setPage((prev) => prev + 1)}
                >
                  <ChevronRight size={17} />
                </button>
              </div>
            </div>
          </>
        )}
      </div>

      {showForm && (
        <ParticipantForm
          events={events}
          participant={editingParticipant}
          onClose={() => {
            setShowForm(false);
            setEditingParticipant(null);
          }}
          onSubmit={handleFormSubmit}
        />
      )}
    </div>
  );
};

export default Participants;
