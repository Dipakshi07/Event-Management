
import React, { useEffect, useMemo, useState } from "react";
import { useParams } from "react-router-dom";
import { Save, Monitor, Smartphone, Eye } from "lucide-react";
import SectionManager from "./SectionManager";
import SectionEditor from "./SectionEditor";
import "./LandingPageEditor.css";

const defaultSections = [
  {
    id: "about",
    type: "about",
    title: "About This Event",
    description: "Discover what makes this event special.",
    enabled: true,
    content: {
      body: "Join us for an exciting event filled with learning, networking and new opportunities.",
      highlights: ["Expert speakers", "Networking opportunities", "Interactive sessions"],
    },
  },
  {
    id: "schedule",
    type: "schedule",
    title: "Event Schedule",
    description: "Explore the event agenda.",
    enabled: true,
    content: {
      items: [
        {
          time: "10:00 AM",
          title: "Opening Ceremony",
          description: "Welcome and introduction.",
        },
      ],
    },
  },
  {
    id: "speakers",
    type: "speakers",
    title: "Our Speakers",
    description: "Meet our special guests.",
    enabled: true,
    content: { items: [] },
  },
  {
    id: "sponsors",
    type: "sponsors",
    title: "Our Sponsors",
    description: "Proudly supported by our partners.",
    enabled: true,
    content: { items: [] },
  },
  {
    id: "venue",
    type: "venue",
    title: "Event Venue",
    description: "Find out where the event takes place.",
    enabled: true,
    content: {
      venueName: "",
      address: "",
      mapUrl: "",
    },
  },
  {
    id: "faqs",
    type: "faqs",
    title: "Frequently Asked Questions",
    description: "Everything you need to know.",
    enabled: true,
    content: { items: [] },
  },
  {
    id: "contact",
    type: "contact",
    title: "Contact Us",
    description: "Have questions? Get in touch.",
    enabled: true,
    content: {
      email: "",
      phone: "",
      website: "",
    },
  },
];

const LandingPageEditor = () => {
  const { eventId } = useParams();

  const [sections, setSections] = useState(defaultSections);
  const [activeSection, setActiveSection] = useState("about");
  const [eventTitle, setEventTitle] = useState("Your Event Name");
  const [eventDescription, setEventDescription] = useState(
    "A memorable experience starts here."
  );
  const [theme, setTheme] = useState({
    primaryColor: "#635bff",
    backgroundColor: "#ffffff",
  });
  const [device, setDevice] = useState("desktop");
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState("");

  useEffect(() => {
    const loadLandingPage = async () => {
      try {
        const response = await fetch(
          `/api/events/${eventId}/landing-page`,
          { credentials: "include" }
        );

        if (!response.ok) {
          if (response.status !== 404) {
            throw new Error("Unable to load landing page.");
          }
          return;
        }

        const result = await response.json();
        const page = result.landingPage || result.data || result;

        if (page.sections?.length) {
          setSections(page.sections);
        }

        if (page.eventTitle) setEventTitle(page.eventTitle);
        if (page.eventDescription) {
          setEventDescription(page.eventDescription);
        }
        if (page.theme) {
          setTheme((previous) => ({ ...previous, ...page.theme }));
        }
      } catch (error) {
        setMessage(error.message || "Could not load page data.");
      } finally {
        setLoading(false);
      }
    };

    if (eventId) loadLandingPage();
    else setLoading(false);
  }, [eventId]);

  const selectedSection = useMemo(
    () => sections.find((section) => section.id === activeSection),
    [sections, activeSection]
  );

  const updateSection = (updatedSection) => {
    setSections((previous) =>
      previous.map((section) =>
        section.id === updatedSection.id ? updatedSection : section
      )
    );
  };

  const toggleSection = (id) => {
    setSections((previous) =>
      previous.map((section) =>
        section.id === id
          ? { ...section, enabled: !section.enabled }
          : section
      )
    );
  };

  const moveSection = (index, direction) => {
    setSections((previous) => {
      const updated = [...previous];
      const newIndex = index + direction;

      if (newIndex < 0 || newIndex >= updated.length) return previous;

      [updated[index], updated[newIndex]] = [
        updated[newIndex],
        updated[index],
      ];

      return updated;
    });
  };

  const addSection = (type) => {
    const titles = {
      about: "About This Event",
      schedule: "Event Schedule",
      speakers: "Our Speakers",
      sponsors: "Our Sponsors",
      venue: "Event Venue",
      faqs: "Frequently Asked Questions",
      contact: "Contact Us",
    };

    const contentDefaults = {
      about: { body: "", highlights: [] },
      schedule: { items: [] },
      speakers: { items: [] },
      sponsors: { items: [] },
      venue: { venueName: "", address: "", mapUrl: "" },
      faqs: { items: [] },
      contact: { email: "", phone: "", website: "" },
    };

    const newSection = {
      id: `${type}-${Date.now()}`,
      type,
      title: titles[type] || "New Section",
      description: "",
      enabled: true,
      content: contentDefaults[type] || {},
    };

    setSections((previous) => [...previous, newSection]);
    setActiveSection(newSection.id);
  };

  const removeSection = (id) => {
    const remaining = sections.filter((section) => section.id !== id);
    setSections(remaining);

    if (activeSection === id) {
      setActiveSection(remaining[0]?.id || "");
    }
  };

  const saveLandingPage = async () => {
    if (!eventId) {
      setMessage("Event ID is missing.");
      return;
    }

    setSaving(true);
    setMessage("");

    try {
      const response = await fetch(
        `/api/events/${eventId}/landing-page`,
        {
          method: "PUT",
          credentials: "include",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            eventTitle,
            eventDescription,
            sections,
            theme,
          }),
        }
      );

      const result = await response.json();

      if (!response.ok) {
        throw new Error(result.message || "Failed to save landing page.");
      }

      setMessage("Landing page saved successfully!");
    } catch (error) {
      setMessage(error.message || "Something went wrong.");
    } finally {
      setSaving(false);
    }
  };

  const renderPreviewContent = (section) => {
    const content = section.content || {};

    switch (section.type) {
      case "about":
        return (
          <>
            <p>{content.body}</p>
            {content.highlights?.length > 0 && (
              <ul>
                {content.highlights.map((item, index) => (
                  <li key={index}>{item}</li>
                ))}
              </ul>
            )}
          </>
        );

      case "schedule":
        return (
          <div className="preview-schedule">
            {(content.items || []).map((item, index) => (
              <div className="preview-schedule-item" key={index}>
                <strong>{item.time}</strong>
                <div>
                  <h4>{item.title}</h4>
                  <p>{item.description}</p>
                </div>
              </div>
            ))}
          </div>
        );

      case "speakers":
      case "sponsors":
        return (
          <div className="preview-people-grid">
            {(content.items || []).map((item, index) => (
              <div className="preview-person" key={index}>
                {item.image || item.logo ? (
                  <img
                    src={item.image || item.logo}
                    alt={item.name || "Event guest"}
                  />
                ) : (
                  <div className="preview-image-placeholder">
                    {(item.name || "?").charAt(0)}
                  </div>
                )}
                <h4>{item.name}</h4>
                <p>{item.role || item.bio || item.website}</p>
              </div>
            ))}
          </div>
        );

      case "venue":
        return (
          <div className="preview-venue">
            <h4>{content.venueName}</h4>
            <p>{content.address}</p>
            {content.mapUrl && (
              <a href={content.mapUrl} target="_blank" rel="noreferrer">
                View location
              </a>
            )}
          </div>
        );

      case "faqs":
        return (content.items || []).map((item, index) => (
          <div className="preview-faq" key={index}>
            <h4>{item.question}</h4>
            <p>{item.answer}</p>
          </div>
        ));

      case "contact":
        return (
          <div className="preview-contact">
            {content.email && <p>Email: {content.email}</p>}
            {content.phone && <p>Phone: {content.phone}</p>}
            {content.website && <p>Website: {content.website}</p>}
          </div>
        );

      default:
        return <p>{section.description}</p>;
    }
  };

  if (loading) {
    return <div className="landing-editor-loading">Loading page editor...</div>;
  }

  return (
    <div className="landing-page-editor">
      <header className="landing-editor-topbar">
        <div>
          <span className="editor-eyebrow">EVENTFLOW BUILDER</span>
          <h2>Landing Page Editor</h2>
        </div>

        <div className="landing-editor-actions">
          <button
            type="button"
            className={`device-btn ${device === "desktop" ? "selected" : ""}`}
            onClick={() => setDevice("desktop")}
            title="Desktop preview"
          >
            <Monitor size={18} />
          </button>

          <button
            type="button"
            className={`device-btn ${device === "mobile" ? "selected" : ""}`}
            onClick={() => setDevice("mobile")}
            title="Mobile preview"
          >
            <Smartphone size={18} />
          </button>

          <button
            type="button"
            className="save-page-btn"
            onClick={saveLandingPage}
            disabled={saving}
          >
            <Save size={17} />
            {saving ? "Saving..." : "Save Page"}
          </button>
        </div>
      </header>

      {message && (
        <div className="landing-editor-message" role="status">
          {message}
        </div>
      )}

      <div className="landing-editor-workspace">
        <aside className="landing-editor-sidebar">
          <SectionManager
            sections={sections}
            activeSection={activeSection}
            onSelect={setActiveSection}
            onToggle={toggleSection}
            onMove={moveSection}
            onAdd={addSection}
            onRemove={removeSection}
          />
        </aside>

        <main className="landing-editor-main">
          <div className="event-basic-fields">
            <h3>Event Header</h3>
            <label>
              Event title
              <input
                value={eventTitle}
                onChange={(e) => setEventTitle(e.target.value)}
              />
            </label>

            <label>
              Event description
              <textarea
                rows="2"
                value={eventDescription}
                onChange={(e) => setEventDescription(e.target.value)}
              />
            </label>

            <div className="theme-fields">
              <label>
                Primary color
                <input
                  type="color"
                  value={theme.primaryColor}
                  onChange={(e) =>
                    setTheme({ ...theme, primaryColor: e.target.value })
                  }
                />
              </label>

              <label>
                Background
                <input
                  type="color"
                  value={theme.backgroundColor}
                  onChange={(e) =>
                    setTheme({ ...theme, backgroundColor: e.target.value })
                  }
                />
              </label>
            </div>
          </div>

          <SectionEditor
            section={selectedSection}
            onChange={updateSection}
          />
        </main>

        <aside className="landing-editor-preview-area">
          <div className="preview-heading">
            <div>
              <Eye size={17} />
              <strong>Live Preview</strong>
            </div>
            <span>{device === "desktop" ? "Desktop" : "Mobile"}</span>
          </div>

          <div className={`preview-frame ${device}`}>
            <div
              className="event-page-preview"
              style={{
                "--preview-primary": theme.primaryColor,
                backgroundColor: theme.backgroundColor,
              }}
            >
              <div className="preview-hero">
                <span>EVENT</span>
                <h1>{eventTitle}</h1>
                <p>{eventDescription}</p>
                <button type="button">Register Now</button>
              </div>

              {sections
                .filter((section) => section.enabled)
                .map((section) => (
                  <section className="preview-section" key={section.id}>
                    <h2>{section.title}</h2>
                    {section.description && <p>{section.description}</p>}
                    {renderPreviewContent(section)}
                  </section>
                ))}

              <footer className="preview-footer">
                Powered by EventFlow
              </footer>
            </div>
          </div>
        </aside>
      </div>
    </div>
  );
};

export default LandingPageEditor;
