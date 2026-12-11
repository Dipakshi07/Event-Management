
import { Check, LayoutTemplate } from "lucide-react";

const templateOptions = [
  {
    id: "modern",
    name: "Modern",
    description: "Creative gradients and modern layouts.",
    color: "#6c5ce7",
    background: "#f0edff",
  },
  {
    id: "elegant",
    name: "Elegant",
    description: "Premium and sophisticated appearance.",
    color: "#a66b43",
    background: "#f8efe6",
  },
  {
    id: "minimal",
    name: "Minimal",
    description: "Clean, simple and professional.",
    color: "#202938",
    background: "#eef1f5",
  },
];

const TemplateSelector = ({ selectedTemplate, onSelect }) => {
  return (
    <div className="template-selector">
      <div className="builder-panel-heading">
        <h3>Choose Template</h3>
        <p>Select a design for your event page.</p>
      </div>

      <div className="template-options">
        {templateOptions.map((template) => (
          <button
            key={template.id}
            className={`template-card ${
              selectedTemplate === template.id ? "selected" : ""
            }`}
            onClick={() => onSelect(template.id)}
          >
            <div
              className="template-thumbnail"
              style={{
                background: template.background,
                "--template-color": template.color,
              }}
            >
              <div className="template-thumbnail-nav" />
              <div className="template-thumbnail-content">
                <span />
                <strong />
                <small />
                <i />
              </div>
            </div>

            <div className="template-card-info">
              <div>
                <strong>{template.name}</strong>
                <p>{template.description}</p>
              </div>

              {selectedTemplate === template.id && (
                <span className="template-selected">
                  <Check size={15} />
                </span>
              )}
            </div>
          </button>
        ))}
      </div>
    </div>
  );
};

export default TemplateSelector;
