
import React from "react";
import { Plus, Trash2 } from "lucide-react";

const SectionEditor = ({ section, onChange }) => {
  if (!section) {
    return (
      <div className="section-editor-empty">
        <h3>Select a section to edit</h3>
        <p>Choose any section from the left panel.</p>
      </div>
    );
  }

  const updateField = (field, value) => {
    onChange({ ...section, [field]: value });
  };

  const updateItem = (field, index, key, value) => {
    const updated = [...(section.content?.[field] || [])];
    updated[index] = { ...updated[index], [key]: value };

    onChange({
      ...section,
      content: { ...section.content, [field]: updated },
    });
  };

  const addItem = (field, item) => {
    const updated = [...(section.content?.[field] || []), item];

    onChange({
      ...section,
      content: { ...section.content, [field]: updated },
    });
  };

  const removeItem = (field, index) => {
    const updated = (section.content?.[field] || []).filter(
      (_, i) => i !== index
    );

    onChange({
      ...section,
      content: { ...section.content, [field]: updated },
    });
  };

  const content = section.content || {};

  return (
    <div className="section-editor">
      <div className="section-editor-heading">
        <div>
          <span className="editor-eyebrow">SECTION SETTINGS</span>
          <h2>Edit {section.title}</h2>
          <p>Customize the content displayed on your event page.</p>
        </div>
      </div>

      <div className="editor-form">
        <div className="editor-field">
          <label>Section title</label>
          <input
            value={section.title || ""}
            onChange={(e) => updateField("title", e.target.value)}
            placeholder="Enter section title"
          />
        </div>

        <div className="editor-field">
          <label>Section description</label>
          <textarea
            rows="3"
            value={section.description || ""}
            onChange={(e) => updateField("description", e.target.value)}
            placeholder="Write a short description..."
          />
        </div>

        {section.type === "about" && (
          <>
            <div className="editor-field">
              <label>About content</label>
              <textarea
                rows="6"
                value={content.body || ""}
                onChange={(e) =>
                  onChange({
                    ...section,
                    content: { ...content, body: e.target.value },
                  })
                }
                placeholder="Tell visitors about your event..."
              />
            </div>

            <div className="editor-field">
              <label>Highlights (one per line)</label>
              <textarea
                rows="4"
                value={(content.highlights || []).join("\n")}
                onChange={(e) =>
                  onChange({
                    ...section,
                    content: {
                      ...content,
                      highlights: e.target.value
                        .split("\n")
                        .filter((item) => item.trim()),
                    },
                  })
                }
                placeholder={"Expert speakers\nNetworking opportunities\nLive sessions"}
              />
            </div>
          </>
        )}

        {section.type === "schedule" && (
          <div className="repeatable-editor">
            <div className="repeatable-heading">
              <h3>Schedule items</h3>
              <button
                type="button"
                onClick={() =>
                  addItem("items", {
                    time: "",
                    title: "",
                    description: "",
                  })
                }
              >
                <Plus size={16} /> Add item
              </button>
            </div>

            {(content.items || []).map((item, index) => (
              <div className="repeatable-card" key={index}>
                <div className="repeatable-card-top">
                  <strong>Session {index + 1}</strong>
                  <button
                    type="button"
                    className="delete-item-btn"
                    onClick={() => removeItem("items", index)}
                  >
                    <Trash2 size={16} />
                  </button>
                </div>

                <div className="editor-field">
                  <label>Time</label>
                  <input
                    value={item.time || ""}
                    onChange={(e) =>
                      updateItem("items", index, "time", e.target.value)
                    }
                    placeholder="10:00 AM"
                  />
                </div>

                <div className="editor-field">
                  <label>Session title</label>
                  <input
                    value={item.title || ""}
                    onChange={(e) =>
                      updateItem("items", index, "title", e.target.value)
                    }
                    placeholder="Opening ceremony"
                  />
                </div>

                <div className="editor-field">
                  <label>Description</label>
                  <textarea
                    rows="2"
                    value={item.description || ""}
                    onChange={(e) =>
                      updateItem(
                        "items",
                        index,
                        "description",
                        e.target.value
                      )
                    }
                  />
                </div>
              </div>
            ))}
          </div>
        )}

        {section.type === "speakers" && (
          <div className="repeatable-editor">
            <div className="repeatable-heading">
              <h3>Speakers</h3>
              <button
                type="button"
                onClick={() =>
                  addItem("items", {
                    name: "",
                    role: "",
                    bio: "",
                    image: "",
                  })
                }
              >
                <Plus size={16} /> Add speaker
              </button>
            </div>

            {(content.items || []).map((item, index) => (
              <div className="repeatable-card" key={index}>
                <div className="repeatable-card-top">
                  <strong>Speaker {index + 1}</strong>
                  <button
                    type="button"
                    className="delete-item-btn"
                    onClick={() => removeItem("items", index)}
                  >
                    <Trash2 size={16} />
                  </button>
                </div>

                {[
                  ["name", "Speaker name"],
                  ["role", "Designation / Organization"],
                  ["image", "Image URL"],
                ].map(([key, label]) => (
                  <div className="editor-field" key={key}>
                    <label>{label}</label>
                    <input
                      value={item[key] || ""}
                      onChange={(e) =>
                        updateItem("items", index, key, e.target.value)
                      }
                    />
                  </div>
                ))}

                <div className="editor-field">
                  <label>Short bio</label>
                  <textarea
                    rows="2"
                    value={item.bio || ""}
                    onChange={(e) =>
                      updateItem("items", index, "bio", e.target.value)
                    }
                  />
                </div>
              </div>
            ))}
          </div>
        )}

        {section.type === "sponsors" && (
          <div className="repeatable-editor">
            <div className="repeatable-heading">
              <h3>Sponsors</h3>
              <button
                type="button"
                onClick={() =>
                  addItem("items", { name: "", logo: "", website: "" })
                }
              >
                <Plus size={16} /> Add sponsor
              </button>
            </div>

            {(content.items || []).map((item, index) => (
              <div className="repeatable-card" key={index}>
                <div className="repeatable-card-top">
                  <strong>Sponsor {index + 1}</strong>
                  <button
                    type="button"
                    className="delete-item-btn"
                    onClick={() => removeItem("items", index)}
                  >
                    <Trash2 size={16} />
                  </button>
                </div>

                {[
                  ["name", "Sponsor name"],
                  ["logo", "Logo URL"],
                  ["website", "Website URL"],
                ].map(([key, label]) => (
                  <div className="editor-field" key={key}>
                    <label>{label}</label>
                    <input
                      value={item[key] || ""}
                      onChange={(e) =>
                        updateItem("items", index, key, e.target.value)
                      }
                    />
                  </div>
                ))}
              </div>
            ))}
          </div>
        )}

        {section.type === "venue" && (
          <>
            {[
              ["venueName", "Venue name"],
              ["address", "Full address"],
              ["mapUrl", "Google Maps URL"],
            ].map(([key, label]) => (
              <div className="editor-field" key={key}>
                <label>{label}</label>
                <input
                  value={content[key] || ""}
                  onChange={(e) =>
                    onChange({
                      ...section,
                      content: { ...content, [key]: e.target.value },
                    })
                  }
                />
              </div>
            ))}
          </>
        )}

        {section.type === "faqs" && (
          <div className="repeatable-editor">
            <div className="repeatable-heading">
              <h3>Frequently asked questions</h3>
              <button
                type="button"
                onClick={() =>
                  addItem("items", { question: "", answer: "" })
                }
              >
                <Plus size={16} /> Add FAQ
              </button>
            </div>

            {(content.items || []).map((item, index) => (
              <div className="repeatable-card" key={index}>
                <div className="repeatable-card-top">
                  <strong>Question {index + 1}</strong>
                  <button
                    type="button"
                    className="delete-item-btn"
                    onClick={() => removeItem("items", index)}
                  >
                    <Trash2 size={16} />
                  </button>
                </div>

                <div className="editor-field">
                  <label>Question</label>
                  <input
                    value={item.question || ""}
                    onChange={(e) =>
                      updateItem("items", index, "question", e.target.value)
                    }
                  />
                </div>

                <div className="editor-field">
                  <label>Answer</label>
                  <textarea
                    rows="3"
                    value={item.answer || ""}
                    onChange={(e) =>
                      updateItem("items", index, "answer", e.target.value)
                    }
                  />
                </div>
              </div>
            ))}
          </div>
        )}

        {section.type === "contact" && (
          <>
            {[
              ["email", "Contact email"],
              ["phone", "Contact phone"],
              ["website", "Website URL"],
            ].map(([key, label]) => (
              <div className="editor-field" key={key}>
                <label>{label}</label>
                <input
                  value={content[key] || ""}
                  onChange={(e) =>
                    onChange({
                      ...section,
                      content: { ...content, [key]: e.target.value },
                    })
                  }
                />
              </div>
            ))}
          </>
        )}
      </div>
    </div>
  );
};

export default SectionEditor;
