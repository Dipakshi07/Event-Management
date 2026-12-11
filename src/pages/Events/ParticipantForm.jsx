
import { useEffect, useState } from "react";
import {
  X, User, Mail, Phone, CalendarDays,
  Ticket, Hash, FileText, Loader2
} from "lucide-react";
import "./ParticipantForm.css";

const initialForm = {
  attendeeName: "",
  attendeeEmail: "",
  phone: "",
  eventId: "",
  ticketId: "",
  quantity: 1,
  answers: {}
};

const ParticipantForm = ({
  events = [],
  participant = null,
  onClose,
  onSubmit
}) => {
  const [form, setForm] = useState(initialForm);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const selectedEvent = events.find(
    (event) => event._id === form.eventId
  );

  const tickets = selectedEvent?.tickets?.filter(
    (ticket) => ticket.isActive !== false
  ) || [];

  useEffect(() => {
    if (participant) {
      setForm({
        attendeeName: participant.attendeeName || "",
        attendeeEmail: participant.attendeeEmail || "",
        phone: participant.phone || "",
        eventId: participant.event?._id || participant.event || "",
        ticketId: participant.ticket?._id || participant.ticket || "",
        quantity: participant.quantity || 1,
        answers: participant.answers || {}
      });
    } else {
      setForm(initialForm);
    }
  }, [participant]);

  const handleChange = (e) => {
    const { name, value } = e.target;

    setForm((prev) => ({
      ...prev,
      [name]: name === "quantity" ? Math.max(1, Number(value)) : value,
      ...(name === "eventId" ? { ticketId: "" } : {})
    }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");

    if (!form.eventId) {
      setError("Please select an event.");
      return;
    }

    if (!form.attendeeName.trim() || !form.attendeeEmail.trim()) {
      setError("Name and email are required.");
      return;
    }

    if (selectedEvent?.tickets?.length && !form.ticketId) {
      setError("Please select a ticket.");
      return;
    }

    try {
      setLoading(true);

      await onSubmit({
        ...form,
        attendeeName: form.attendeeName.trim(),
        attendeeEmail: form.attendeeEmail.trim().toLowerCase(),
        phone: form.phone.trim(),
        quantity: Number(form.quantity)
      });

      onClose();
    } catch (err) {
      setError(err.message || "Unable to save participant.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="participant-modal-overlay" onMouseDown={(e) => {
      if (e.target === e.currentTarget) onClose();
    }}>
      <div className="participant-modal">
        <div className="participant-modal-header">
          <div>
            <span className="participant-eyebrow">
              PARTICIPANT MANAGEMENT
            </span>
            <h2>{participant ? "Edit Participant" : "Add Participant"}</h2>
            <p>
              {participant
                ? "Update participant information."
                : "Add a new participant to your event."}
            </p>
          </div>

          <button
            type="button"
            className="participant-close-btn"
            onClick={onClose}
            aria-label="Close form"
          >
            <X size={20} />
          </button>
        </div>

        <form onSubmit={handleSubmit}>
          <div className="participant-form-grid">
            <div className="participant-field">
              <label>Full Name *</label>
              <div className="participant-input-wrap">
                <User size={17} />
                <input
                  name="attendeeName"
                  value={form.attendeeName}
                  onChange={handleChange}
                  placeholder="Enter full name"
                  required
                />
              </div>
            </div>

            <div className="participant-field">
              <label>Email Address *</label>
              <div className="participant-input-wrap">
                <Mail size={17} />
                <input
                  type="email"
                  name="attendeeEmail"
                  value={form.attendeeEmail}
                  onChange={handleChange}
                  placeholder="name@example.com"
                  required
                />
              </div>
            </div>

            <div className="participant-field">
              <label>Phone Number</label>
              <div className="participant-input-wrap">
                <Phone size={17} />
                <input
                  type="tel"
                  name="phone"
                  value={form.phone}
                  onChange={handleChange}
                  placeholder="Enter phone number"
                />
              </div>
            </div>

            <div className="participant-field">
              <label>Select Event *</label>
              <div className="participant-input-wrap">
                <CalendarDays size={17} />
                <select
                  name="eventId"
                  value={form.eventId}
                  onChange={handleChange}
                  required
                  disabled={!!participant}
                >
                  <option value="">Choose an event</option>
                  {events.map((event) => (
                    <option key={event._id} value={event._id}>
                      {event.title}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            {tickets.length > 0 && (
              <div className="participant-field">
                <label>Select Ticket *</label>
                <div className="participant-input-wrap">
                  <Ticket size={17} />
                  <select
                    name="ticketId"
                    value={form.ticketId}
                    onChange={handleChange}
                    required
                  >
                    <option value="">Choose a ticket</option>
                    {tickets.map((ticket) => (
                      <option key={ticket._id} value={ticket._id}>
                        {ticket.name} - {ticket.price === 0
                          ? "Free"
                          : `₹${ticket.price}`}
                      </option>
                    ))}
                  </select>
                </div>
              </div>
            )}

            <div className="participant-field">
              <label>Quantity</label>
              <div className="participant-input-wrap">
                <Hash size={17} />
                <input
                  type="number"
                  name="quantity"
                  min="1"
                  max="20"
                  value={form.quantity}
                  onChange={handleChange}
                  required
                />
              </div>
            </div>
          </div>

          <div className="participant-form-note">
            <FileText size={17} />
            <span>
              Manual registrations will be saved in your event registration records.
            </span>
          </div>

          {error && (
            <div className="participant-form-error">{error}</div>
          )}

          <div className="participant-form-actions">
            <button
              type="button"
              className="participant-cancel-btn"
              onClick={onClose}
              disabled={loading}
            >
              Cancel
            </button>

            <button
              type="submit"
              className="participant-submit-btn"
              disabled={loading}
            >
              {loading ? (
                <>
                  <Loader2 className="spin" size={17} />
                  Saving...
                </>
              ) : (
                participant ? "Update Participant" : "Add Participant"
              )}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default ParticipantForm;
