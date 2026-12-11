
import { useEffect, useState } from "react";
import {
  X,
  Save,
  Ticket,
  IndianRupee,
  Users,
  CalendarDays,
  Tag
} from "lucide-react";
import "./TicketForm.css";

const initialForm = {
  name: "",
  description: "",
  type: "paid",
  price: "0",
  quantity: "",
  saleStartDate: "",
  saleEndDate: "",
  maxPerOrder: "5",
  status: "active"
};

function TicketForm({ ticket, onSave, onClose }) {
  const [form, setForm] = useState(initialForm);
  const [error, setError] = useState("");

  useEffect(() => {
    if (ticket) {
      setForm({
        name: ticket.name || "",
        description: ticket.description || "",
        type: ticket.type || "paid",
        price: String(ticket.price ?? 0),
        quantity: String(ticket.quantity ?? ""),
        saleStartDate: ticket.saleStartDate?.slice(0, 10) || "",
        saleEndDate: ticket.saleEndDate?.slice(0, 10) || "",
        maxPerOrder: String(ticket.maxPerOrder ?? 5),
        status: ticket.status || "active"
      });
    } else {
      setForm(initialForm);
    }

    setError("");
  }, [ticket]);

  const handleChange = (e) => {
    const { name, value } = e.target;

    setForm((prev) => ({
      ...prev,
      [name]: value,
      ...(name === "type" && value === "free" ? { price: "0" } : {})
    }));
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    setError("");

    if (!form.name.trim()) {
      setError("Please enter a ticket name.");
      return;
    }

    if (
      form.type === "paid" &&
      (!Number.isFinite(Number(form.price)) || Number(form.price) <= 0)
    ) {
      setError("Please enter a valid ticket price.");
      return;
    }

    if (
      !Number.isInteger(Number(form.quantity)) ||
      Number(form.quantity) <= 0
    ) {
      setError("Ticket quantity must be a positive whole number.");
      return;
    }

    if (
      !Number.isInteger(Number(form.maxPerOrder)) ||
      Number(form.maxPerOrder) <= 0
    ) {
      setError("Maximum tickets per order must be at least 1.");
      return;
    }

    if (Number(form.maxPerOrder) > Number(form.quantity)) {
      setError("Maximum tickets per order cannot exceed total quantity.");
      return;
    }

    if (
      form.saleStartDate &&
      form.saleEndDate &&
      form.saleEndDate < form.saleStartDate
    ) {
      setError("Sale end date cannot be before sale start date.");
      return;
    }

    onSave({
      ...form,
      price: form.type === "free" ? 0 : Number(form.price),
      quantity: Number(form.quantity),
      maxPerOrder: Number(form.maxPerOrder)
    });
  };

  return (
    <div className="ticket-form-overlay" onMouseDown={onClose}>
      <div
        className="ticket-form-modal"
        onMouseDown={(e) => e.stopPropagation()}
      >
        <div className="ticket-form-header">
          <div className="ticket-form-heading-icon">
            <Ticket size={23} />
          </div>

          <div className="ticket-form-heading-text">
            <h2>{ticket ? "Edit Ticket" : "Create New Ticket"}</h2>
            <p>Configure your event ticket details.</p>
          </div>

          <button
            type="button"
            className="ticket-form-close"
            onClick={onClose}
            aria-label="Close"
          >
            <X size={20} />
          </button>
        </div>

        <form onSubmit={handleSubmit}>
          <div className="ticket-form-body">
            {error && (
              <div className="ticket-form-error">{error}</div>
            )}

            <div className="ticket-form-group">
              <label>Ticket Name *</label>
              <div className="ticket-form-input-icon">
                <Ticket size={18} />
                <input
                  type="text"
                  name="name"
                  value={form.name}
                  onChange={handleChange}
                  placeholder="e.g. VIP Pass"
                  maxLength={80}
                  required
                />
              </div>
            </div>

            <div className="ticket-form-group">
              <label>Description</label>
              <textarea
                name="description"
                value={form.description}
                onChange={handleChange}
                placeholder="Describe what this ticket includes..."
                rows="3"
              />
            </div>

            <div className="ticket-form-grid">
              <div className="ticket-form-group">
                <label>Ticket Type *</label>
                <select
                  name="type"
                  value={form.type}
                  onChange={handleChange}
                >
                  <option value="paid">Paid Ticket</option>
                  <option value="free">Free Ticket</option>
                </select>
              </div>

              <div className="ticket-form-group">
                <label>Ticket Price *</label>
                <div className="ticket-form-input-icon">
                  <IndianRupee size={17} />
                  <input
                    type="number"
                    name="price"
                    value={form.price}
                    onChange={handleChange}
                    min="0"
                    step="0.01"
                    disabled={form.type === "free"}
                    required
                  />
                </div>
              </div>
            </div>

            <div className="ticket-form-grid">
              <div className="ticket-form-group">
                <label>Total Quantity *</label>
                <div className="ticket-form-input-icon">
                  <Users size={18} />
                  <input
                    type="number"
                    name="quantity"
                    value={form.quantity}
                    onChange={handleChange}
                    placeholder="e.g. 100"
                    min="1"
                    step="1"
                    required
                  />
                </div>
              </div>

              <div className="ticket-form-group">
                <label>Max Per Order *</label>
                <div className="ticket-form-input-icon">
                  <Tag size={18} />
                  <input
                    type="number"
                    name="maxPerOrder"
                    value={form.maxPerOrder}
                    onChange={handleChange}
                    min="1"
                    step="1"
                    required
                  />
                </div>
              </div>
            </div>

            <div className="ticket-form-divider" />

            <h3 className="ticket-form-section-title">
              <CalendarDays size={19} />
              Ticket Sale Period
            </h3>

            <div className="ticket-form-grid">
              <div className="ticket-form-group">
                <label>Sale Start Date</label>
                <input
                  type="date"
                  name="saleStartDate"
                  value={form.saleStartDate}
                  onChange={handleChange}
                />
              </div>

              <div className="ticket-form-group">
                <label>Sale End Date</label>
                <input
                  type="date"
                  name="saleEndDate"
                  value={form.saleEndDate}
                  onChange={handleChange}
                  min={form.saleStartDate || undefined}
                />
              </div>
            </div>

            <div className="ticket-form-group">
              <label>Ticket Status</label>
              <select
                name="status"
                value={form.status}
                onChange={handleChange}
              >
                <option value="active">Active</option>
                <option value="inactive">Inactive</option>
              </select>
            </div>
          </div>

          <div className="ticket-form-footer">
            <button
              type="button"
              className="ticket-form-cancel"
              onClick={onClose}
            >
              Cancel
            </button>

            <button type="submit" className="ticket-form-submit">
              <Save size={17} />
              {ticket ? "Update Ticket" : "Create Ticket"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

export default TicketForm;
