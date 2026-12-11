
import { useState } from "react";
import {
  Monitor, Smartphone, Save, Eye, Palette,
  LayoutTemplate, Settings2, Type, ImagePlus,
  Plus, Trash2, ChevronUp, ChevronDown
} from "lucide-react";
import TemplateSelector from "./TemplateSelector";
import ThemeCustomizer from "./ThemeCustomizer";
import "./LandingPageBuilder.css";

const initialSections = [
  { id: 1, type: "hero", title: "Hero Section", enabled: true },
  { id: 2, type: "about", title: "About Event", enabled: true },
  { id: 3, type: "schedule", title: "Event Schedule", enabled: true },
  { id: 4, type: "speakers", title: "Speakers", enabled: true },
  { id: 5, type: "venue", title: "Venue", enabled: true },
  { id: 6, type: "faq", title: "FAQs", enabled: true },
  { id: 7, type: "contact", title: "Contact", enabled: true },
];

const templates = {
  modern: {
    name: "Modern",
    primaryColor: "#6c5ce7",
    secondaryColor: "#f2efff",
    font: "Inter",
  },
  elegant: {
    name: "Elegant",
    primaryColor: "#a66b43",
    secondaryColor: "#f8efe6",
    font: "Georgia",
  },
  minimal: {
    name: "Minimal",
    primaryColor: "#202938",
    secondaryColor: "#f2f4f7",
    font: "Arial",
  },
};

const LandingPageBuilder = () => {
  const [activeTab, setActiveTab] = useState("sections");
  const [selectedTemplate, setSelectedTemplate] = useState("modern");
  const [device, setDevice] = useState("desktop");
  const [sections, setSections] = useState(initialSections);
  const [saving, setSaving] = useState(false);

  const [pageData, setPageData] = useState({
    title: "The Future of Technology",
    subtitle: "Connect. Learn. Innovate.",
    description:
      "Join industry experts, innovators and professionals for an inspiring experience.",
    buttonText: "Register Now",
    primaryColor: templates.modern.primaryColor,
    secondaryColor: templates.modern.secondaryColor,
    font: templates.modern.font,
  });

  const updatePage = (key, value) => {
    setPageData((prev) => ({ ...prev, [key]: value }));
  };

  const changeTemplate = (templateKey) => {
    const template = templates[templateKey];
    setSelectedTemplate(templateKey);

    setPageData((prev) => ({
      ...prev,
      primaryColor: template.primaryColor,
      secondaryColor: template.secondaryColor,
      font: template.font,
    }));
  };

  const toggleSection = (id) => {
    setSections((prev) =>
      prev.map((section) =>
        section.id === id
          ? { ...section, enabled: !section.enabled }
          : section
      )
    );
  };

  const moveSection = (index, direction) => {
    setSections((prev) => {
      const next = [...prev];
      const target = index + direction;

      if (target < 0 || target >= next.length) return prev;

      [next[index], next[target]] = [next[target], next[index]];
      return next;
    });
  };

  const addSection = () => {
    const id = Date.now();

    setSections((prev) => [
      ...prev,
      {
        id,
        type: "custom",
        title: "Custom Section",
        enabled: true,
      },
    ]);
  };

  const removeSection = (id) => {
    setSections((prev) => prev.filter((section) => section.id !== id));
  };

  const saveLandingPage = async () => {
    try {
      setSaving(true);

      const payload = {
        pageData,
        sections,
        selectedTemplate,
      };

      const response = await fetch(
        `${import.meta.env.VITE_API_URL || "http://localhost:5000"}/api/events/landing-page`,
        {
          method: "PUT",
          headers: { "Content-Type": "application/json" },
          credentials: "include",
          body: JSON.stringify(payload),
        }
      );

      if (!response.ok) {
        throw new Error("Unable to save landing page.");
      }

      alert("Landing page saved successfully!");
    } catch (error) {
      alert(error.message || "Something went wrong.");
    } finally {
      setSaving(false);
    }
  };

  const previewPage = () => {
    const previewData = encodeURIComponent(
      JSON.stringify({ pageData, sections })
    );

    window.open(
      `/landing-preview?data=${previewData}`,
      "_blank",
      "noopener,noreferrer"
    );
  };

  return (
    <div className="landing-builder">
      <header className="builder-header">
        <div>
          <span className="eyebrow">EVENT PAGE DESIGNER</span>
          <h1>Landing Page Builder</h1>
          <p>Design a beautiful event page that attracts attendees.</p>
        </div>

        <div className="builder-header-actions">
          <button className="builder-preview-btn" onClick={previewPage}>
            <Eye size={17} /> Preview
          </button>

          <button
            className="builder-save-btn"
            onClick={saveLandingPage}
            disabled={saving}
          >
            <Save size={17} />
            {saving ? "Saving..." : "Save Changes"}
          </button>
        </div>
      </header>

      <div className="builder-workspace">
        <aside className="builder-sidebar">
          <div className="builder-tabs">
            <button
              className={activeTab === "sections" ? "active" : ""}
              onClick={() => setActiveTab("sections")}
            >
              <LayoutTemplate size={18} />
              Sections
            </button>

            <button
              className={activeTab === "templates" ? "active" : ""}
              onClick={() => setActiveTab("templates")}
            >
              <Palette size={18} />
              Templates
            </button>

            <button
              className={activeTab === "theme" ? "active" : ""}
              onClick={() => setActiveTab("theme")}
            >
              <Settings2 size={18} />
              Theme
            </button>
          </div>

          <div className="builder-sidebar-content">
            {activeTab === "sections" && (
              <>
                <div className="builder-panel-heading">
                  <h3>Page Sections</h3>
                  <p>Enable, disable or reorder sections.</p>
                </div>

                <div className="builder-section-list">
                  {sections.map((section, index) => (
                    <div className="builder-section-item" key={section.id}>
                      <div className="builder-section-info">
                        <input
                          type="checkbox"
                          checked={section.enabled}
                          onChange={() => toggleSection(section.id)}
                        />

                        <span>{section.title}</span>
                      </div>

                      <div className="builder-section-actions">
                        <button
                          onClick={() => moveSection(index, -1)}
                          disabled={index === 0}
                          title="Move up"
                        >
                          <ChevronUp size={15} />
                        </button>

                        <button
                          onClick={() => moveSection(index, 1)}
                          disabled={index === sections.length - 1}
                          title="Move down"
                        >
                          <ChevronDown size={15} />
                        </button>

                        <button
                          onClick={() => removeSection(section.id)}
                          title="Remove section"
                        >
                          <Trash2 size={14} />
                        </button>
                      </div>
                    </div>
                  ))}
                </div>

                <button className="add-section-btn" onClick={addSection}>
                  <Plus size={17} /> Add Section
                </button>
              </>
            )}

            {activeTab === "templates" && (
              <TemplateSelector
                selectedTemplate={selectedTemplate}
                onSelect={changeTemplate}
              />
            )}

            {activeTab === "theme" && (
              <ThemeCustomizer
                pageData={pageData}
                updatePage={updatePage}
              />
            )}
          </div>
        </aside>

        <main className="builder-preview-area">
          <div className="preview-toolbar">
            <span><Eye size={16} /> Live Preview</span>

            <div className="device-controls">
              <button
                className={device === "desktop" ? "active" : ""}
                onClick={() => setDevice("desktop")}
                title="Desktop preview"
              >
                <Monitor size={18} />
              </button>

              <button
                className={device === "mobile" ? "active" : ""}
                onClick={() => setDevice("mobile")}
                title="Mobile preview"
              >
                <Smartphone size={18} />
              </button>
            </div>
          </div>

          <div className={`preview-frame ${device}`}>
            <div
              className="landing-preview"
              style={{
                "--primary": pageData.primaryColor,
                "--secondary": pageData.secondaryColor,
                fontFamily: pageData.font,
              }}
            >
              {sections.filter((section) => section.enabled).map((section) => {
                if (section.type === "hero") {
                  return (
                    <section className="preview-hero" key={section.id}>
                      <div className="preview-nav">
                        <strong>EVENT<span>FLOW</span></strong>
                        <button>{pageData.buttonText}</button>
                      </div>

                      <div className="preview-hero-content">
                        <span className="preview-tag">UPCOMING EVENT</span>
                        <h1>{pageData.title}</h1>
                        <h3>{pageData.subtitle}</h3>
                        <p>{pageData.description}</p>
                        <button>{pageData.buttonText} →</button>
                      </div>
                    </section>
                  );
                }

                const content = {
                  about: {
                    title: "About The Event",
                    description: pageData.description,
                  },
                  schedule: {
                    title: "Event Schedule",
                    description: "Explore exciting sessions, activities and experiences.",
                  },
                  speakers: {
                    title: "Meet Our Speakers",
                    description: "Learn from experts and industry professionals.",
                  },
                  venue: {
                    title: "Event Venue",
                    description: "Discover the place where ideas come together.",
                  },
                  faq: {
                    title: "Frequently Asked Questions",
                    description: "Find answers to common questions about this event.",
                  },
                  contact: {
                    title: "Get In Touch",
                    description: "Contact our team for more information.",
                  },
                  custom: {
                    title: section.title,
                    description: "Add your custom event content here.",
                  },
                };

                const item = content[section.type] || content.custom;

                return (
                  <section className="preview-content-section" key={section.id}>
                    <span className="preview-section-label">EVENTFLOW</span>
                    <h2>{item.title}</h2>
                    <p>{item.description}</p>
                  </section>
                );
              })}
            </div>
          </div>
        </main>
      </div>
    </div>
  );
};

export default LandingPageBuilder;
