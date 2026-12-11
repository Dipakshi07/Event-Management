
import { useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { ArrowLeft, Save, ImagePlus, CalendarDays } from "lucide-react";
import { useEvents } from "../../hooks/useEvents";
import Loader from "../../Components/Loader";
import "./EditEvent.css";

const EditEvent = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const { getEventById, updateEvent } = useEvents();

  const [form, setForm] = useState(null);
  const [banner, setBanner] = useState(null);
  const [preview, setPreview] = useState("");
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    let active = true;

    const loadEvent = async () => {
      try {
        const data = await getEventById(id);
        if (!active) return;

        setForm({
          title: data.title || "",
          description: data.description || "",
          category: data.category || "",
          startDate: data.startDate?.slice(0, 10) || "",
          endDate: data.endDate?.slice(0, 10) || "",
          startTime: data.startTime || "",
          endTime: data.endTime || "",
          eventType: data.eventType || "Offline",
          location: data.location || "",
          venue: data.venue || "",
          organizer: data.organizer || "",
          contactEmail: data.contactEmail || "",
          capacity: data.capacity ?? "",
          status: data.status || "Draft",
        });

        setPreview(data.banner || "");
      } catch (err) {
        if (active) setError(err.message || "Unable to load event.");
      } finally {
        if (active) setLoading(false);
      }
    };

    loadEvent();

    return () => {
      active = false;
    };
  }, [id, getEventById]);

  const handleChange = (e) => {
    setForm((prev) => ({ ...prev, [e.target.name]: e.target.value }));
  };

  const handleBanner = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;

    if (!file.type.startsWith("image/") || file.size > 5 * 1024 * 1024) {
      setError("Choose a valid image smaller than 5 MB.");
      return;
    }

    setError("");
    setBanner(file);
    setPreview(URL.createObjectURL(file));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");

    if (!form.title.trim() || !form.description.trim()) {
      setError("Title and description are required.");
      return;
    }

    if (!form.startDate || !form.endDate ||
        new Date(form.endDate) < new Date(form.startDate)) {
      setError("Please enter valid event dates.");
      return;
    }

    if (form.eventType === "Offline" && !form.location.trim()) {
      setError("Please enter the event location.");
      return;
    }

    if (form.capacity !== "" && Number(form.capacity) < 1) {
      setError("Capacity must be at least 1.");
      return;
    }

    const payload = new FormData();
    Object.entries(form).forEach(([key, value]) => {
      payload.append(key, value);
    });

    if (banner) payload.append("banner", banner);

    try {
      setSaving(true);
      await updateEvent(id, payload);
      navigate(`/events/${id}`);
    } catch (err) {
      setError(err.message || "Unable to update event.");
    } finally {
      setSaving(false);
    }
  };

  if (loading) return <Loader />;

  if (!form) {
    return (
      <div className="edit-event-page">
        <p>{error || "Event not found."}</p>
        <button onClick={() => navigate("/events")}>Back to Events</button>
      </div>
    );
  }

  return (
    <div className="edit-event-page">
      <button className="edit-back-btn" onClick={() => navigate(`/events/${id}`)}>
        <ArrowLeft size={18} /> Back to Event
      </button>

      <div className="edit-event-heading">
        <span className="eyebrow">EVENT MANAGEMENT</span>
        <h1>Edit Event</h1>
        <p>Update your event information and save your changes.</p>
      </div>

      <form className="edit-event-form" onSubmit={handleSubmit}>
        {error && <div className="edit-error">{error}</div>}

        <section className="edit-section">
          <h2><CalendarDays size={19} /> Basic Information</h2>

          <label>Event Title *</label>
          <input name="title" value={form.title} onChange={handleChange} required />

          <label>Description *</label>
          <textarea
            name="description"
            rows="5"
            value={form.description}
            onChange={handleChange}
            required
          />

          <label>Category</label>
          <select name="category" value={form.category} onChange={handleChange}>
            {["Technology", "Education", "Business", "Workshop",
              "Conference", "Networking", "Entertainment", "Other"].map((item) => (
              <option key={item} value={item}>{item}</option>
            ))}
          </select>
        </section>

        <section className="edit-section">
          <h2>Date & Time</h2>

          <div className="edit-grid">
            <div>
              <label>Start Date *</label>
              <input type="date" name="startDate" value={form.startDate} onChange={handleChange} required />
            </div>
            <div>
              <label>End Date *</label>
              <input type="date" name="endDate" min={form.startDate} value={form.endDate} onChange={handleChange} required />
            </div>
            <div>
              <label>Start Time</label>
              <input type="time" name="startTime" value={form.startTime} onChange={handleChange} />
            </div>
            <div>
              <label>End Time</label>
              <input type="time" name="endTime" value={form.endTime} onChange={handleChange} />
            </div>
          </div>
        </section>

        <section className="edit-section">
          <h2>Location & Organizer</h2>

          <label>Event Type</label>
          <select name="eventType" value={form.eventType} onChange={handleChange}>
            <option value="Offline">Offline</option>
            <option value="Online">Online</option>
          </select>

          <div className="edit-grid">
            <div>
              <label>{form.eventType === "Online" ? "Meeting Link" : "City / Location"}</label>
              <input name="location" value={form.location} onChange={handleChange} />
            </div>
            <div>
              <label>Venue</label>
              <input name="venue" value={form.venue} onChange={handleChange} />
            </div>
            <div>
              <label>Organizer</label>
              <input name="organizer" value={form.organizer} onChange={handleChange} />
            </div>
            <div>
              <label>Contact Email</label>
              <input type="email" name="contactEmail" value={form.contactEmail} onChange={handleChange} />
            </div>
            <div>
              <label>Maximum Registrations</label>
              <input type="number" min="1" name="capacity" value={form.capacity} onChange={handleChange} />
            </div>
          </div>
        </section>

        <section className="edit-section">
          <h2><ImagePlus size={19} /> Event Banner</h2>
          <label className="edit-banner-upload">
            {preview ? (
              <img src={preview} alt="Event banner" />
            ) : (
              <span>Click to upload an event banner</span>
            )}
            <input type="file" accept="image/*" onChange={handleBanner} hidden />
          </label>
        </section>

        <div className="edit-actions">
          <button type="button" onClick={() => navigate(`/events/${id}`)}>
            Cancel
          </button>
          <button type="submit" disabled={saving}>
            <Save size={17} /> {saving ? "Saving..." : "Save Changes"}
          </button>
        </div>
      </form>
    </div>
  );
};

export default EditEvent;
