
import React, { useMemo, useState } from "react";
import {
  User,
  Mail,
  Phone,
  Ticket,
  Send,
  LoaderCircle,
  CheckCircle2,
  Clock3,
  CalendarCheck,
  Copy,
} from "lucide-react";

import "./PublicRegistrationForm.css";

const API_URL = (
  import.meta.env.VITE_API_URL || "http://localhost:5000"
).replace(/\/+$/, "");

const PublicRegistrationForm = ({ event, onSuccess }) => {
  const [formData, setFormData] = useState({
    attendeeName: "",
    attendeeEmail: "",
    phone: "",
    ticketId: "",
    quantity: 1,
  });

  const [answers, setAnswers] = useState({});
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const [registration, setRegistration] = useState(null);
  const [copied, setCopied] = useState(false);

  // Active tickets only
  const tickets = useMemo(() => {
    return Array.isArray(event?.tickets)
      ? event.tickets.filter(
          (ticket) => ticket.isActive !== false
        )
      : [];
  }, [event]);

  // Dynamic registration fields
  const fields = useMemo(() => {
    return Array.isArray(event?.registrationForm?.fields)
      ? [...event.registrationForm.fields].sort(
          (a, b) =>
            Number(a.order || 0) - Number(b.order || 0)
        )
      : [];
  }, [event]);

  const selectedTicket = tickets.find(
    (ticket) => String(ticket._id) === String(formData.ticketId)
  );

  const getAvailability = (ticket) => {
    return Math.max(
      Number(ticket.quantity || 0) -
        Number(ticket.sold || 0),
      0
    );
  };

  const updateForm = (name, value) => {
    setFormData((previous) => ({
      ...previous,
      [name]: value,
    }));
  };

  const updateAnswer = (name, value) => {
    setAnswers((previous) => ({
      ...previous,
      [name]: value,
    }));
  };

  const getOptionValue = (option) => {
    return typeof option === "string"
      ? option
      : option?.value ?? "";
  };

  const getOptionLabel = (option) => {
    return typeof option === "string"
      ? option
      : option?.label ?? option?.value ?? "";
  };

  // Validate participant details and custom fields
  const validateForm = () => {
    // Use MongoDB Event ID instead of slug
    if (!event?._id) {
      return "Invalid event information. Please refresh the event page.";
    }

    if (event.status !== "published") {
      return "This event is not available for registration.";
    }

    if (!formData.attendeeName.trim()) {
      return "Please enter your full name.";
    }

    if (!formData.attendeeEmail.trim()) {
      return "Please enter your email address.";
    }

    if (
      !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(
        formData.attendeeEmail.trim()
      )
    ) {
      return "Please enter a valid email address.";
    }

    if (
      formData.phone &&
      !/^\+?[0-9\s()-]{7,18}$/.test(
        formData.phone.trim()
      )
    ) {
      return "Please enter a valid phone number.";
    }

    const quantity = Number(formData.quantity);

    if (!Number.isSafeInteger(quantity) || quantity < 1) {
      return "Please enter a valid ticket quantity.";
    }

    if (tickets.length > 0 && !formData.ticketId) {
      return "Please select a ticket category.";
    }

    if (tickets.length > 0 && !selectedTicket) {
      return "Selected ticket is not available.";
    }

    if (selectedTicket) {
      const available = getAvailability(selectedTicket);

      if (available < quantity) {
        return `Only ${available} tickets are currently available.`;
      }

      const now = new Date();

      if (
        selectedTicket.saleStart &&
        now < new Date(selectedTicket.saleStart)
      ) {
        return "Ticket registration has not started yet.";
      }

      if (
        selectedTicket.saleEnd &&
        now > new Date(selectedTicket.saleEnd)
      ) {
        return "Registration for this ticket category has ended.";
      }
    }

    // Validate dynamic fields
    for (const field of fields) {
      if (!field.required) continue;

      const answer = answers[field.name];

      if (
        answer === undefined ||
        answer === null ||
        answer === "" ||
        (Array.isArray(answer) && answer.length === 0)
      ) {
        return `Please complete ${field.label || field.name}.`;
      }
    }

    return "";
  };

  // Submit public registration using MongoDB Event ID
  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");

    if (loading) return;

    const validationError = validateForm();

    if (validationError) {
      setError(validationError);
      return;
    }

    try {
      setLoading(true);

      const payload = {
        attendeeName: formData.attendeeName.trim(),
        attendeeEmail: formData.attendeeEmail
          .trim()
          .toLowerCase(),

        // Backend expects attendeePhone
        attendeePhone: formData.phone.trim(),

        quantity: Number(formData.quantity),
        answers,
      };

      if (formData.ticketId) {
        payload.ticketId = formData.ticketId;
      }

      const response = await fetch(
        `${API_URL}/api/public/events/id/${encodeURIComponent(
          event._id
        )}/register`,
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify(payload),
        }
      );

      const result = await response.json();

      if (!response.ok || result.success === false) {
        throw new Error(
          result.message ||
            "Registration failed. Please try again."
        );
      }

      const registrationData =
        result.registration ||
        result.data?.registration ||
        result.data ||
        result;

      if (
        !registrationData ||
        (!registrationData.registrationId &&
          !registrationData._id)
      ) {
        throw new Error(
          "Registration was submitted, but confirmation details were not received. Please contact the event organizer."
        );
      }

      // Show registration success screen
      setRegistration(registrationData);

      if (onSuccess) {
        onSuccess(registrationData);
      }
    } catch (err) {
      setError(
        err.message || "Unable to complete registration."
      );
    } finally {
      setLoading(false);
    }
  };

  // Render dynamic fields
  const renderDynamicField = (field) => {
    const name = field.name;
    const value = answers[name] ?? "";
    const options = Array.isArray(field.options)
      ? field.options
      : [];

    const inputId = `custom-${name}`;

    return (
      <div
        className="public-form-field"
        key={field._id || name}
      >
        <label htmlFor={inputId}>
          {field.label || name}
          {field.required && <span>*</span>}
        </label>

        {field.type === "textarea" ? (
          <textarea
            id={inputId}
            value={value}
            required={Boolean(field.required)}
            placeholder={
              field.placeholder || "Enter your answer"
            }
            rows={4}
            onChange={(e) =>
              updateAnswer(name, e.target.value)
            }
          />
        ) : ["dropdown", "select"].includes(field.type) ? (
          <select
            id={inputId}
            value={value}
            required={Boolean(field.required)}
            onChange={(e) =>
              updateAnswer(name, e.target.value)
            }
          >
            <option value="">Select an option</option>

            {options.map((option, index) => (
              <option
                value={getOptionValue(option)}
                key={index}
              >
                {getOptionLabel(option)}
              </option>
            ))}
          </select>
        ) : field.type === "radio" ? (
          <div className="public-form-options">
            {options.map((option, index) => {
              const optionValue = getOptionValue(option);

              return (
                <label
                  className="public-form-option"
                  key={index}
                >
                  <input
                    type="radio"
                    name={inputId}
                    value={optionValue}
                    checked={value === optionValue}
                    onChange={() =>
                      updateAnswer(name, optionValue)
                    }
                    required={
                      Boolean(field.required) && index === 0
                    }
                  />

                  {getOptionLabel(option)}
                </label>
              );
            })}
          </div>
        ) : field.type === "checkbox" ? (
          <div className="public-form-options">
            {options.map((option, index) => {
              const optionValue = getOptionValue(option);
              const selected = Array.isArray(value)
                ? value
                : [];

              return (
                <label
                  className="public-form-option"
                  key={index}
                >
                  <input
                    type="checkbox"
                    checked={selected.includes(optionValue)}
                    onChange={(e) => {
                      const updated = e.target.checked
                        ? [...selected, optionValue]
                        : selected.filter(
                            (item) => item !== optionValue
                          );

                      updateAnswer(name, updated);
                    }}
                  />

                  {getOptionLabel(option)}
                </label>
              );
            })}
          </div>
        ) : (
          <input
            id={inputId}
            type={
              ["text", "email", "number", "date"].includes(
                field.type
              )
                ? field.type
                : field.type === "phone"
                  ? "tel"
                  : "text"
            }
            value={value}
            required={Boolean(field.required)}
            placeholder={
              field.placeholder ||
              `Enter ${field.label || name}`
            }
            onChange={(e) =>
              updateAnswer(name, e.target.value)
            }
          />
        )}
      </div>
    );
  };

  // Copy registration ID
  const copyRegistrationId = async () => {
    const id = registration?.registrationId;

    if (!id) return;

    try {
      await navigator.clipboard.writeText(String(id));
      setCopied(true);

      window.setTimeout(() => {
        setCopied(false);
      }, 2000);
    } catch {
      setError(
        "Unable to copy registration ID. Please copy it manually."
      );
    }
  };

  // Registration success screen
  if (registration) {
    const registrationId =
      registration.registrationId ||
      registration._id ||
      "Generated";

    const isPending =
      String(registration.status || "confirmed").toLowerCase() ===
      "pending";

    return (
      <div className="public-registration-success">
        <div className="registration-success-icon">
          {isPending ? (
            <Clock3 size={42} />
          ) : (
            <CheckCircle2 size={42} />
          )}
        </div>

        <span className="registration-success-label">
          {isPending
            ? "REGISTRATION SUBMITTED"
            : "REGISTRATION CONFIRMED"}
        </span>

        <h2>
          {isPending
            ? "Your registration is awaiting approval!"
            : "You're successfully registered!"}
        </h2>

        <p className="public-registration-success-message">
          Thank you for registering for{" "}
          <strong>{event.title}</strong>.
          {isPending
            ? " Your registration has been received and is awaiting approval from the organizer."
            : " Your free registration has been recorded successfully."}
        </p>

        <div className="registration-id-card">
          <span>Your Registration ID</span>

          <div>
            <strong>{registrationId}</strong>

            {registration.registrationId && (
              <button
                type="button"
                onClick={copyRegistrationId}
                title="Copy registration ID"
                aria-label="Copy registration ID"
              >
                <Copy size={17} />
              </button>
            )}
          </div>

          <small>
            {copied
              ? "Copied successfully!"
              : "Keep this ID safe for future reference."}
          </small>
        </div>

        <div className="registration-status-card">
          {isPending ? (
            <Clock3 size={20} />
          ) : (
            <CalendarCheck size={20} />
          )}

          <div>
            <strong>
              {isPending
                ? "Pending Approval"
                : "Registration Confirmed"}
            </strong>

            <p>
              {isPending
                ? "The organizer will review your registration and update its status."
                : "Your registration is complete. You are on the participant list."}
            </p>
          </div>
        </div>

        {registration.attendeeEmail && (
          <p className="registration-save-note">
            Registration details: {registration.attendeeEmail}
          </p>
        )}

        <p className="registration-save-note">
          No payment is required for this event. Please save your
          Registration ID for future reference.
        </p>
      </div>
    );
  }

  // Registration form
  return (
    <form
      className="public-registration-form"
      onSubmit={handleSubmit}
    >
      <div className="public-form-heading">
        <div className="public-form-heading-icon">
          <User size={23} />
        </div>

        <div>
          <h3>Participant Information</h3>
          <p>
            Enter your details to complete your free registration.
          </p>
        </div>
      </div>

      {error && (
        <div className="public-form-error" role="alert">
          {error}
        </div>
      )}

      <div className="public-form-grid">
        {/* Full Name */}
        <div className="public-form-field">
          <label htmlFor="attendeeName">
            Full Name <span>*</span>
          </label>

          <div className="public-input-with-icon">
            <User size={17} />

            <input
              id="attendeeName"
              type="text"
              value={formData.attendeeName}
              placeholder="Your full name"
              autoComplete="name"
              required
              maxLength={100}
              onChange={(e) =>
                updateForm("attendeeName", e.target.value)
              }
            />
          </div>
        </div>

        {/* Email */}
        <div className="public-form-field">
          <label htmlFor="attendeeEmail">
            Email Address <span>*</span>
          </label>

          <div className="public-input-with-icon">
            <Mail size={17} />

            <input
              id="attendeeEmail"
              type="email"
              value={formData.attendeeEmail}
              placeholder="you@example.com"
              autoComplete="email"
              required
              onChange={(e) =>
                updateForm("attendeeEmail", e.target.value)
              }
            />
          </div>
        </div>

        {/* Phone */}
        <div className="public-form-field">
          <label htmlFor="attendeePhone">
            Phone Number
          </label>

          <div className="public-input-with-icon">
            <Phone size={17} />

            <input
              id="attendeePhone"
              type="tel"
              value={formData.phone}
              placeholder="Your phone number"
              autoComplete="tel"
              onChange={(e) =>
                updateForm("phone", e.target.value)
              }
            />
          </div>
        </div>

        {/* Ticket Category */}
        {tickets.length > 0 && (
          <div className="public-form-field">
            <label htmlFor="ticketId">
              Ticket Category <span>*</span>
            </label>

            <div className="public-input-with-icon">
              <Ticket size={17} />

              <select
                id="ticketId"
                value={formData.ticketId}
                required
                onChange={(e) => {
                  updateForm("ticketId", e.target.value);
                  updateForm("quantity", 1);
                }}
              >
                <option value="">Choose your free ticket</option>

                {tickets.map((ticket) => {
                  const available = getAvailability(ticket);

                  return (
                    <option
                      key={ticket._id}
                      value={ticket._id}
                      disabled={available <= 0}
                    >
                      {ticket.name} — Free
                      {available <= 0
                        ? " (Sold out)"
                        : ` (${available} available)`}
                    </option>
                  );
                })}
              </select>
            </div>
          </div>
        )}

        {/* Ticket Quantity */}
        {selectedTicket && (
          <div className="public-form-field">
            <label htmlFor="ticketQuantity">
              Number of Tickets <span>*</span>
            </label>

            <input
              id="ticketQuantity"
              type="number"
              min="1"
              max={getAvailability(selectedTicket)}
              value={formData.quantity}
              required
              onChange={(e) =>
                updateForm("quantity", e.target.value)
              }
            />

            <small className="public-field-help">
              {getAvailability(selectedTicket)} tickets available
            </small>
          </div>
        )}

        {/* Quantity when no ticket categories exist */}
        {tickets.length === 0 && (
          <div className="public-form-field">
            <label htmlFor="ticketQuantity">
              Number of Participants
            </label>

            <input
              id="ticketQuantity"
              type="number"
              min="1"
              value={formData.quantity}
              onChange={(e) =>
                updateForm("quantity", e.target.value)
              }
            />
          </div>
        )}
      </div>

      {/* Dynamic Form Fields */}
      {fields.length > 0 && (
        <div className="public-custom-fields">
          <h3>Additional Information</h3>

          {fields.map(renderDynamicField)}
        </div>
      )}

      {/* Free Registration Notice */}
      <div className="public-form-note">
        <Ticket size={17} />
        <span>
          This is a free event registration. No payment is required.
        </span>
      </div>

      <button
        type="submit"
        className="public-submit-button"
        disabled={loading}
      >
        {loading ? (
          <>
            <LoaderCircle
              className="public-spinner"
              size={18}
            />
            Submitting...
          </>
        ) : (
          <>
            Complete Free Registration
            <Send size={17} />
          </>
        )}
      </button>
    </form>
  );
};

export default PublicRegistrationForm;
