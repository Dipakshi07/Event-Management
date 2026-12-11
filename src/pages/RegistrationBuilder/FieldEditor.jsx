
import { useEffect, useState } from "react";
import {
  X,
  Plus,
  Trash2,
  Save,
  Type,
  List,
  Mail,
  Phone,
  Hash,
  Calendar,
  CheckSquare
} from "lucide-react";
import "./FieldEditor.css";

const fieldTypes = [
  { value: "text", label: "Short Text", icon: Type },
  { value: "textarea", label: "Long Text", icon: Type },
  { value: "email", label: "Email", icon: Mail },
  { value: "phone", label: "Phone Number", icon: Phone },
  { value: "number", label: "Number", icon: Hash },
  { value: "date", label: "Date", icon: Calendar },
  { value: "select", label: "Dropdown", icon: List },
  { value: "radio", label: "Multiple Choice", icon: CheckSquare },
  { value: "checkbox", label: "Checkbox", icon: CheckSquare }
];

const createEmptyField = () => ({
  id: `field-${Date.now()}`,
  label: "",
  name: "",
  type: "text",
  placeholder: "",
  required: false,
  options: [],
  helpText: ""
});

function FieldEditor({
  field,
  onSave,
  onClose
}) {
  const [form, setForm] = useState(
    field || createEmptyField()
  );

  const [newOption, setNewOption] = useState("");
  const [error, setError] = useState("");

  useEffect(() => {
    setForm(field || createEmptyField());
    setNewOption("");
    setError("");
  }, [field]);

  const handleChange = (e) => {
    const { name, value, type, checked } = e.target;

    setForm((prev) => ({
      ...prev,
      [name]: type === "checkbox" ? checked : value
    }));
  };

  const handleTypeChange = (e) => {
    const type = e.target.value;

    setForm((prev) => ({
      ...prev,
      type,
      options: ["select", "radio", "checkbox"].includes(type)
        ? prev.options || []
        : []
    }));
  };

  const addOption = () => {
    const value = newOption.trim();

    if (!value) return;

    if (form.options.includes(value)) {
      setError("This option already exists.");
      return;
    }

    setForm((prev) => ({
      ...prev,
      options: [...prev.options, value]
    }));

    setNewOption("");
    setError("");
  };

  const removeOption = (index) => {
    setForm((prev) => ({
      ...prev,
      options: prev.options.filter((_, i) => i !== index)
    }));
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    setError("");

    if (!form.label.trim()) {
      setError("Please enter a field label.");
      return;
    }

    if (
      ["select", "radio", "checkbox"].includes(form.type) &&
      form.options.length < 2
    ) {
      setError("Please add at least two options.");
      return;
    }

    const name =
      form.name.trim() ||
      form.label
        .trim()
        .toLowerCase()
        .replace(/[^a-z0-9]+/g, "_")
        .replace(/^_|_$/g, "");

    onSave({
      ...form,
      name
    });
  };

  const needsOptions = ["select", "radio", "checkbox"].includes(form.type);

  return (
    <div className="field-editor-overlay" onMouseDown={onClose}>
      <div
        className="field-editor-modal"
        onMouseDown={(e) => e.stopPropagation()}
      >
        <div className="field-editor-header">
          <div>
            <h2>{field ? "Edit Field" : "Add New Field"}</h2>
            <p>Customize your registration form field.</p>
          </div>

          <button
            type="button"
            className="field-editor-close"
            onClick={onClose}
            aria-label="Close editor"
          >
            <X size={20} />
          </button>
        </div>

        <form onSubmit={handleSubmit}>
          {error && (
            <div className="field-editor-error">{error}</div>
          )}

          <div className="field-editor-body">
            <label>
              Field Label *
              <input
                type="text"
                name="label"
                value={form.label}
                onChange={handleChange}
                placeholder="e.g. Your Full Name"
                required
              />
            </label>

            <label>
              Field Type *
              <select
                name="type"
                value={form.type}
                onChange={handleTypeChange}
              >
                {fieldTypes.map((item) => (
                  <option key={item.value} value={item.value}>
                    {item.label}
                  </option>
                ))}
              </select>
            </label>

            <label>
              Field Name / Key
              <input
                type="text"
                name="name"
                value={form.name}
                onChange={handleChange}
                placeholder="e.g. full_name"
              />
              <small>Used to identify this field in submitted data.</small>
            </label>

            <label>
              Placeholder Text
              <input
                type="text"
                name="placeholder"
                value={form.placeholder}
                onChange={handleChange}
                placeholder="Enter placeholder"
              />
            </label>

            <label>
              Help Text
              <input
                type="text"
                name="helpText"
                value={form.helpText}
                onChange={handleChange}
                placeholder="Additional instructions for participants"
              />
            </label>

            {needsOptions && (
              <div className="field-options-editor">
                <h3>Field Options</h3>

                <div className="field-option-input">
                  <input
                    value={newOption}
                    onChange={(e) => setNewOption(e.target.value)}
                    onKeyDown={(e) => {
                      if (e.key === "Enter") {
                        e.preventDefault();
                        addOption();
                      }
                    }}
                    placeholder="Enter option"
                  />

                  <button type="button" onClick={addOption}>
                    <Plus size={17} /> Add
                  </button>
                </div>

                <div className="field-option-list">
                  {form.options.map((option, index) => (
                    <div key={`${option}-${index}`}>
                      <span>{option}</span>
                      <button
                        type="button"
                        onClick={() => removeOption(index)}
                        aria-label={`Remove ${option}`}
                      >
                        <Trash2 size={16} />
                      </button>
                    </div>
                  ))}
                </div>
              </div>
            )}

            <label className="field-required-control">
              <input
                type="checkbox"
                name="required"
                checked={form.required}
                onChange={handleChange}
              />

              <span>
                <strong>Required Field</strong>
                <small>Participants must fill this field.</small>
              </span>
            </label>
          </div>

          <div className="field-editor-footer">
            <button
              type="button"
              className="field-editor-cancel"
              onClick={onClose}
            >
              Cancel
            </button>

            <button type="submit" className="field-editor-save">
              <Save size={17} />
              Save Field
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

export default FieldEditor;
