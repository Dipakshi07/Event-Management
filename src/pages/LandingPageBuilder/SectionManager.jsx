
import React from "react";
import {
  GripVertical,
  Eye,
  EyeOff,
  Plus,
  Trash2,
  ChevronUp,
  ChevronDown,
} from "lucide-react";

const sectionTypes = [
  "about",
  "schedule",
  "speakers",
  "sponsors",
  "venue",
  "faqs",
  "contact",
];

const SectionManager = ({
  sections,
  activeSection,
  onSelect,
  onToggle,
  onMove,
  onAdd,
  onRemove,
}) => {
  const existingTypes = sections.map((section) => section.type);

  const availableTypes = sectionTypes.filter(
    (type) => !existingTypes.includes(type)
  );

  return (
    <div className="section-manager">
      <div className="builder-panel-heading">
        <div>
          <h3>Page Sections</h3>
          <p>Manage your event page content</p>
        </div>
        <span className="section-count">{sections.length}</span>
      </div>

      <div className="section-manager-list">
        {sections.map((section, index) => (
          <div
            key={section.id}
            className={`section-manager-item ${
              activeSection === section.id ? "active" : ""
            }`}
          >
            <button
              type="button"
              className="section-select-button"
              onClick={() => onSelect(section.id)}
            >
              <GripVertical size={17} className="drag-icon" />
              <span className="section-item-name">
                {section.title || section.type}
              </span>
            </button>

            <div className="section-item-actions">
              <button
                type="button"
                title={index === 0 ? "Already first" : "Move up"}
                disabled={index === 0}
                onClick={() => onMove(index, -1)}
              >
                <ChevronUp size={16} />
              </button>

              <button
                type="button"
                title={
                  index === sections.length - 1
                    ? "Already last"
                    : "Move down"
                }
                disabled={index === sections.length - 1}
                onClick={() => onMove(index, 1)}
              >
                <ChevronDown size={16} />
              </button>

              <button
                type="button"
                title={section.enabled ? "Hide section" : "Show section"}
                onClick={() => onToggle(section.id)}
              >
                {section.enabled ? (
                  <Eye size={16} />
                ) : (
                  <EyeOff size={16} />
                )}
              </button>

              <button
                type="button"
                className="remove-section-btn"
                title="Remove section"
                onClick={() => onRemove(section.id)}
              >
                <Trash2 size={16} />
              </button>
            </div>
          </div>
        ))}
      </div>

      <div className="add-section-area">
        <label htmlFor="add-section-select">Add a section</label>
        <div className="add-section-control">
          <select id="add-section-select" defaultValue="">
            <option value="" disabled>
              Choose section...
            </option>
            {availableTypes.map((type) => (
              <option value={type} key={type}>
                {type.charAt(0).toUpperCase() + type.slice(1)}
              </option>
            ))}
          </select>

          <button
            type="button"
            onClick={() => {
              const select = document.getElementById("add-section-select");
              if (select?.value) {
                onAdd(select.value);
                select.value = "";
              }
            }}
            disabled={availableTypes.length === 0}
          >
            <Plus size={17} />
            Add
          </button>
        </div>
      </div>
    </div>
  );
};

export default SectionManager;
