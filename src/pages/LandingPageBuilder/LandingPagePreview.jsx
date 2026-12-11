
import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import {
  ArrowLeft,
  CalendarDays,
  MapPin,
  Users,
  Clock
} from "lucide-react";

import "./LandingPagePreview.css";

function LandingPagePreview() {
  const navigate = useNavigate();

  const [pageData, setPageData] = useState(null);

  useEffect(() => {
    try {
      const params = new URLSearchParams(window.location.search);
      const data = params.get("data");

      if (data) {
        setPageData(JSON.parse(data));
      }
    } catch (error) {
      console.error("Unable to load landing page preview:", error);
    }
  }, []);

  if (!pageData) {
    return (
      <div className="landing-preview-empty">
        <h2>Preview not available</h2>
        <p>No landing page preview data was found.</p>

        <button onClick={() => navigate(-1)}>
          <ArrowLeft size={17} />
          Go Back
        </button>
      </div>
    );
  }

  const event = pageData.event || pageData;
  const landingPage = pageData.landingPage || pageData;

  const theme = landingPage.theme || {};
  const sections = landingPage.sections || [];

  return (
    <div
      className="landing-preview-page"
      style={{
        "--preview-primary": theme.primaryColor || "#635bff",
        "--preview-background": theme.backgroundColor || "#ffffff",
        fontFamily: theme.fontFamily || "Inter, sans-serif"
      }}
    >
      <header className="landing-preview-navbar">
        <button onClick={() => navigate(-1)}>
          <ArrowLeft size={18} />
          Back to Editor
        </button>

        <span>Live Preview</span>
      </header>

      <section className="landing-preview-hero">
        {event.banner && (
          <img
            src={event.banner}
            alt={event.title || "Event banner"}
            className="landing-preview-banner"
          />
        )}

        <div className="landing-preview-hero-content">
          <span className="landing-preview-badge">
            {event.category || "Featured Event"}
          </span>

          <h1>
            {event.title || landingPage.title || "Your Event Title"}
          </h1>

          <p>
            {event.description ||
              landingPage.description ||
              "Your event description will appear here."}
          </p>

          <div className="landing-preview-meta">
            <span>
              <CalendarDays size={17} />
              {event.startDate
                ? new Date(event.startDate).toLocaleDateString()
                : "Event Date"}
            </span>

            <span>
              <MapPin size={17} />
              {event.venue || event.location || "Event Venue"}
            </span>
          </div>
        </div>
      </section>

      <main className="landing-preview-sections">
        {sections
          .filter((section) => section.enabled !== false)
          .map((section, index) => (
            <section
              key={section.id || index}
              className="landing-preview-section"
            >
              <h2>
                {section.title || section.name || "Event Information"}
              </h2>

              {section.description && (
                <p>{section.description}</p>
              )}

              {section.content && (
                <p>{section.content}</p>
              )}

              {section.items?.length > 0 && (
                <div className="landing-preview-items">
                  {section.items.map((item, itemIndex) => (
                    <div key={item.id || itemIndex}>
                      <h3>{item.title || item.name}</h3>
                      <p>{item.description || item.content}</p>
                    </div>
                  ))}
                </div>
              )}
            </section>
          ))}

        {sections.length === 0 && (
          <section className="landing-preview-section">
            <h2>About This Event</h2>
            <p>
              Your customized landing page sections will appear here.
            </p>
          </section>
        )}
      </main>

      <footer className="landing-preview-footer">
        <div>
          <h3>{event.title || "Event Management"}</h3>
          <p>We look forward to seeing you!</p>
        </div>

        <p>© {new Date().getFullYear()} All rights reserved.</p>
      </footer>
    </div>
  );
}

export default LandingPagePreview;
