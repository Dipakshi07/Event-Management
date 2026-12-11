
import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";

import {
  ArrowLeft,
  CalendarDays,
  MapPin,
  ImagePlus,
  Globe,
  Building2,
  Users,
  Clock,
  Save,
  Send,
  X,
  UploadCloud,
  Mail,
  Tag
} from "lucide-react";

import { useEvents } from "../../hooks/useEvents";
import "./CreateEvent.css";

const initialForm = {
  title: "",
  description: "",
  category: "",
  startDate: "",
  endDate: "",
  startTime: "",
  endTime: "",
  eventType: "Offline",
  location: "",
  venue: "",
  organizer: "",
  contactEmail: "",
  capacity: ""
};

const CreateEvent = () => {
  const navigate = useNavigate();
  const { createEvent } = useEvents();

  const [form, setForm] = useState(initialForm);
  const [banner, setBanner] = useState(null);
  const [preview, setPreview] = useState("");
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [successMessage, setSuccessMessage] = useState("");

  // Clean up previous banner preview URL
  useEffect(() => {
    return () => {
      if (preview) {
        URL.revokeObjectURL(preview);
      }
    };
  }, [preview]);

  // Handle input changes
  const handleChange = (e) => {
    const { name, value } = e.target;

    setForm((prev) => ({
      ...prev,
      [name]: value
    }));

    setError("");
  };

  // Handle event type
  const handleEventType = (type) => {
    setForm((prev) => ({
      ...prev,
      eventType: type
    }));

    setError("");
  };

  // Handle banner upload and preview
  const handleBanner = (e) => {
    const file = e.target.files?.[0];

    if (!file) return;

    if (!file.type.startsWith("image/")) {
      setError("Please select a valid image file.");
      e.target.value = "";
      return;
    }

    if (file.size > 5 * 1024 * 1024) {
      setError("Banner image must be smaller than 5 MB.");
      e.target.value = "";
      return;
    }

    setError("");
    setBanner(file);
    setPreview(URL.createObjectURL(file));
  };

  // Remove banner
  const removeBanner = () => {
    setBanner(null);
    setPreview("");
  };

  // Form validation
  const validateForm = () => {
    if (!form.title.trim()) {
      return "Please enter your event title.";
    }

    if (!form.description.trim()) {
      return "Please enter your event description.";
    }

    if (!form.category) {
      return "Please select an event category.";
    }

    if (!form.startDate || !form.endDate) {
      return "Please select the event start and end dates.";
    }

    if (form.endDate < form.startDate) {
      return "End date cannot be earlier than start date.";
    }

    if (
      form.startDate === form.endDate &&
      form.startTime &&
      form.endTime &&
      form.endTime <= form.startTime
    ) {
      return "End time must be later than start time.";
    }

    if (
      form.eventType === "Offline" &&
      !form.location.trim()
    ) {
      return "Please enter the event city or location.";
    }

    if (
      form.capacity &&
      (!Number.isInteger(Number(form.capacity)) ||
        Number(form.capacity) < 1)
    ) {
      return "Capacity must be a valid number greater than zero.";
    }

    if (
      form.contactEmail &&
      !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.contactEmail)
    ) {
      return "Please enter a valid contact email.";
    }

    if (
      form.eventType === "Online" &&
      form.location.trim() &&
      !/^https?:\/\/.+/i.test(form.location.trim())
    ) {
      return "Please enter a valid online meeting URL.";
    }

    return "";
  };

  // Submit form
  const handleSubmit = async (e, publish = false) => {
    e.preventDefault();

    if (saving) return;

    setError("");
    setSuccessMessage("");

    const validationError = validateForm();

    if (validationError) {
      setError(validationError);
      window.scrollTo({ top: 0, behavior: "smooth" });
      return;
    }

    // Map frontend fields to backend Event schema
    const payload = {
      title: form.title.trim(),
      description: form.description.trim(),
      category: form.category,

      startDate: form.startDate,
      endDate: form.endDate,
      startTime: form.startTime,
      endTime: form.endTime,

      // Backend enum values are lowercase
      eventType: form.eventType.toLowerCase(),

      // Backend Event schema has venue and onlineLink,
      // not a separate location field.
      venue:
        form.eventType === "Offline"
          ? [form.venue.trim(), form.location.trim()]
              .filter(Boolean)
              .join(", ")
          : "",

      onlineLink:
        form.eventType === "Online"
          ? form.location.trim()
          : "",

      organizer: form.organizer.trim(),
      contactEmail: form.contactEmail.trim(),

      timezone: "Asia/Kolkata",

      // Backend expects draft/published in lowercase
      status: publish ? "published" : "draft",

      registrationSettings: {
        enabled: true,
        ...(form.capacity
          ? {
              maxRegistrations: Number(form.capacity)
            }
          : {})
      }
    };

    try {
      setSaving(true);

      // Send JSON to backend
      await createEvent(payload);

      setSuccessMessage(
        publish
          ? "Event published successfully!"
          : "Event saved as draft successfully!"
      );

      navigate("/events");

    } catch (err) {
      console.error("Create event error:", err);

      setError(
        err.message ||
        "Something went wrong while creating the event."
      );

      window.scrollTo({
        top: 0,
        behavior: "smooth"
      });

    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="create-event-page">

      {/* Page Header */}
      <div className="create-event-top">

        <button
          type="button"
          className="back-btn"
          onClick={() => navigate("/events")}
        >
          <ArrowLeft size={18} />
          Back to Events
        </button>

        <div className="create-event-title">
          <span className="eyebrow">EVENT MANAGEMENT</span>

          <h1>Create New Event</h1>

          <p>
            Bring people together. Start by adding your event details.
          </p>
        </div>

      </div>

      {/* Main Form */}
      <form
        className="create-event-form"
        onSubmit={(e) => handleSubmit(e, false)}
      >

        {/* Error Message */}
        {error && (
          <div className="create-event-error">
            <X size={18} />
            <span>{error}</span>
          </div>
        )}

        {/* Basic Information */}
        <section className="form-section">

          <div className="form-section-heading">
            <div className="section-icon">
              <CalendarDays size={20} />
            </div>

            <div>
              <h2>Basic Information</h2>
              <p>
                Give your event a name and tell people what it is about.
              </p>
            </div>
          </div>

          <div className="form-field">
            <label htmlFor="title">
              Event Title <span>*</span>
            </label>

            <input
              id="title"
              type="text"
              name="title"
              value={form.title}
              onChange={handleChange}
              placeholder="e.g. Annual Technology Summit 2026"
              maxLength={120}
              required
            />
          </div>

          <div className="form-field">
            <label htmlFor="description">
              Event Description <span>*</span>
            </label>

            <textarea
              id="description"
              name="description"
              value={form.description}
              onChange={handleChange}
              placeholder="Describe your event, its purpose and what attendees can expect..."
              rows={5}
              maxLength={3000}
              required
            />

            <small className="field-hint">
              {form.description.length}/3000 characters
            </small>
          </div>

          <div className="form-field">
            <label htmlFor="category">
              <Tag size={14} />
              Category <span>*</span>
            </label>

            <select
              id="category"
              name="category"
              value={form.category}
              onChange={handleChange}
              required
            >
              <option value="">Select event category</option>
              <option value="Technology">Technology</option>
              <option value="Education">Education</option>
              <option value="Business">Business</option>
              <option value="Workshop">Workshop</option>
              <option value="Conference">Conference</option>
              <option value="Networking">Networking</option>
              <option value="Entertainment">Entertainment</option>
              <option value="Other">Other</option>
            </select>
          </div>

        </section>

        {/* Date & Time */}
        <section className="form-section">

          <div className="form-section-heading">
            <div className="section-icon">
              <Clock size={20} />
            </div>

            <div>
              <h2>Date & Time</h2>
              <p>When will your event take place?</p>
            </div>
          </div>

          <div className="form-two-columns">

            <div className="form-field">
              <label htmlFor="startDate">
                Start Date <span>*</span>
              </label>

              <input
                id="startDate"
                type="date"
                name="startDate"
                value={form.startDate}
                onChange={handleChange}
                required
              />
            </div>

            <div className="form-field">
              <label htmlFor="endDate">
                End Date <span>*</span>
              </label>

              <input
                id="endDate"
                type="date"
                name="endDate"
                value={form.endDate}
                min={form.startDate || undefined}
                onChange={handleChange}
                required
              />
            </div>

            <div className="form-field">
              <label htmlFor="startTime">Start Time</label>

              <input
                id="startTime"
                type="time"
                name="startTime"
                value={form.startTime}
                onChange={handleChange}
              />
            </div>

            <div className="form-field">
              <label htmlFor="endTime">End Time</label>

              <input
                id="endTime"
                type="time"
                name="endTime"
                value={form.endTime}
                onChange={handleChange}
              />
            </div>

          </div>

          <p className="section-note">
            <Clock size={14} />
            Select the event dates and timings carefully.
          </p>

        </section>

        {/* Location & Format */}
        <section className="form-section">

          <div className="form-section-heading">
            <div className="section-icon">
              <MapPin size={20} />
            </div>

            <div>
              <h2>Location & Format</h2>
              <p>
                Tell attendees where they can join your event.
              </p>
            </div>
          </div>

          <div className="event-type-options">

            <button
              type="button"
              className={
                form.eventType === "Offline"
                  ? "event-type active"
                  : "event-type"
              }
              onClick={() => handleEventType("Offline")}
            >
              <Building2 size={21} />

              <span>
                <strong>In Person</strong>
                <small>Physical venue</small>
              </span>
            </button>

            <button
              type="button"
              className={
                form.eventType === "Online"
                  ? "event-type active"
                  : "event-type"
              }
              onClick={() => handleEventType("Online")}
            >
              <Globe size={21} />

              <span>
                <strong>Online</strong>
                <small>Virtual event</small>
              </span>
            </button>

          </div>

          {form.eventType === "Offline" ? (

            <div className="form-two-columns">

              <div className="form-field">
                <label htmlFor="venue">Venue Name</label>

                <input
                  id="venue"
                  type="text"
                  name="venue"
                  value={form.venue}
                  onChange={handleChange}
                  placeholder="e.g. Convention Centre"
                />
              </div>

              <div className="form-field">
                <label htmlFor="location">
                  City / Location <span>*</span>
                </label>

                <input
                  id="location"
                  type="text"
                  name="location"
                  value={form.location}
                  onChange={handleChange}
                  placeholder="e.g. Lucknow, Uttar Pradesh"
                  required
                />
              </div>

            </div>

          ) : (

            <div className="form-field">
              <label htmlFor="location">
                Online Meeting Link
              </label>

              <input
                id="location"
                type="url"
                name="location"
                value={form.location}
                onChange={handleChange}
                placeholder="https://meet.google.com/..."
              />

              <small className="field-hint">
                You can add or update the meeting link later.
              </small>
            </div>

          )}

        </section>

        {/* Organizer & Capacity */}
        <section className="form-section">

          <div className="form-section-heading">
            <div className="section-icon">
              <Users size={20} />
            </div>

            <div>
              <h2>Organizer & Capacity</h2>
              <p>
                Provide organizer details and registration capacity.
              </p>
            </div>
          </div>

          <div className="form-two-columns">

            <div className="form-field">
              <label htmlFor="organizer">Organizer Name</label>

              <input
                id="organizer"
                type="text"
                name="organizer"
                value={form.organizer}
                onChange={handleChange}
                placeholder="Organization or host name"
              />
            </div>

            <div className="form-field">
              <label htmlFor="contactEmail">
                <Mail size={14} />
                Contact Email
              </label>

              <input
                id="contactEmail"
                type="email"
                name="contactEmail"
                value={form.contactEmail}
                onChange={handleChange}
                placeholder="contact@example.com"
              />
            </div>

            <div className="form-field">
              <label htmlFor="capacity">
                Maximum Registrations
              </label>

              <input
                id="capacity"
                type="number"
                name="capacity"
                min="1"
                step="1"
                value={form.capacity}
                onChange={handleChange}
                placeholder="e.g. 200"
              />

              <small className="field-hint">
                Leave empty for unlimited registrations.
              </small>
            </div>

          </div>

        </section>

        {/* Event Banner */}
        <section className="form-section">

          <div className="form-section-heading">
            <div className="section-icon">
              <ImagePlus size={20} />
            </div>

            <div>
              <h2>Event Banner</h2>
              <p>
                Upload an attractive cover image for your event page.
              </p>
            </div>
          </div>

          <div className="banner-upload-wrapper">

            <label
              className={`banner-upload ${preview ? "has-preview" : ""}`}
              htmlFor="event-banner"
            >

              {preview ? (

                <img
                  src={preview}
                  alt="Event banner preview"
                />

              ) : (

                <div className="banner-upload-content">
                  <div className="banner-upload-icon">
                    <UploadCloud size={29} />
                  </div>

                  <strong>Click to upload event banner</strong>

                  <span>
                    PNG, JPG or WEBP · Maximum 5 MB
                  </span>
                </div>

              )}

              <input
                id="event-banner"
                type="file"
                accept="image/png,image/jpeg,image/webp"
                onChange={handleBanner}
                hidden
              />

            </label>

            {preview && (
              <button
                type="button"
                className="remove-banner-btn"
                onClick={removeBanner}
              >
                <X size={15} />
                Remove Image
              </button>
            )}

            {banner && (
              <small className="field-hint">
                Selected: {banner.name}. Image preview only;
                upload integration is not enabled yet.
              </small>
            )}

          </div>

        </section>

        {/* Form Actions */}
        <div className="create-event-actions">

          <button
            type="button"
            className="cancel-event-btn"
            onClick={() => navigate("/events")}
            disabled={saving}
          >
            Cancel
          </button>

          <button
            type="submit"
            className="save-draft-btn"
            disabled={saving}
          >
            <Save size={17} />
            {saving ? "Saving..." : "Save as Draft"}
          </button>

          <button
            type="button"
            className="publish-event-btn"
            disabled={saving}
            onClick={(e) => handleSubmit(e, true)}
          >
            <Send size={17} />
            {saving ? "Please wait..." : "Create & Publish"}
          </button>

        </div>

      </form>
    </div>
  );
};

export default CreateEvent;
