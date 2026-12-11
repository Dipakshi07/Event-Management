
import { useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import {
  ArrowLeft,
  Save,
  Eye,
  Plus,
  CheckCircle,
  ClipboardList
} from "lucide-react";

import FieldEditor from "./FieldEditor";
import FieldList from "./FieldList";
import FieldOption from "./FieldOptions";

import "./FormBuilder.css";

const API_URL = import.meta.env.VITE_API_URL || "";

const defaultFields = [
  {
    id: "default-name",
    label: "Full Name",
    name: "full_name",
    type: "text",
    placeholder: "Enter your full name",
    required: true,
    options: [],
    helpText: ""
  },
  {
    id: "default-email",
    label: "Email Address",
    name: "email",
    type: "email",
    placeholder: "Enter your email",
    required: true,
    options: [],
    helpText: ""
  },
  {
    id: "default-phone",
    label: "Phone Number",
    name: "phone",
    type: "phone",
    placeholder: "Enter your phone number",
    required: true,
    options: [],
    helpText: ""
  }
];

function FormBuilder() {
  const { eventId } = useParams();
  const navigate = useNavigate();

  const [fields, setFields] = useState(defaultFields);
  const [formTitle, setFormTitle] = useState("Event Registration Form");
  const [formDescription, setFormDescription] = useState(
    "Please complete the form below to register for this event."
  );

  const [editingField, setEditingField] = useState(null);
  const [editorOpen, setEditorOpen] = useState(false);
  const [previewMode, setPreviewMode] = useState(false);

  const [previewValues, setPreviewValues] = useState({});
  const [loading, setLoading] = useState(Boolean(eventId));
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");

  useEffect(() => {
    if (!eventId) {
      setLoading(false);
      return;
    }

    const fetchForm = async () => {
      try {
        const response = await fetch(
          `${API_URL}/api/events/${eventId}/registration-form`,
          { credentials: "include" }
        );

        if (response.status === 404) return;

        const data = await response.json();

        if (!response.ok) {
          throw new Error(data.message || "Unable to load form");
        }

        const savedForm = data.form || data.data || data;

        if (savedForm.fields) {
          setFields(savedForm.fields);
        }

        if (savedForm.title) setFormTitle(savedForm.title);
        if (savedForm.description) {
          setFormDescription(savedForm.description);
        }
      } catch (err) {
        setError(err.message);
      } finally {
        setLoading(false);
      }
    };

    fetchForm();
  }, [eventId]);

  const openAddEditor = () => {
    setEditingField(null);
    setEditorOpen(true);
  };

  const openEditEditor = (field) => {
    setEditingField(field);
    setEditorOpen(true);
  };

  const saveField = (field) => {
    if (editingField) {
      setFields((prev) =>
        prev.map((item) =>
          item.id === editingField.id ? field : item
        )
      );
    } else {
      setFields((prev) => [...prev, field]);
    }

    setEditorOpen(false);
    setEditingField(null);
    setMessage("");
  };

  const deleteField = (fieldId) => {
    const confirmed = window.confirm(
      "Are you sure you want to delete this field?"
    );

    if (!confirmed) return;

    setFields((prev) =>
      prev.filter((field) => field.id !== fieldId)
    );
  };

  const duplicateField = (field) => {
    setFields((prev) => [...prev, field]);
  };

  const updatePreviewValue = (fieldName, value) => {
    setPreviewValues((prev) => ({
      ...prev,
      [fieldName]: value
    }));
  };

  const validateForm = () => {
    if (!formTitle.trim()) {
      setError("Please enter a form title.");
      return false;
    }

    if (fields.length === 0) {
      setError("Please add at least one field.");
      return false;
    }

    const names = fields.map((field) => field.name);

    if (new Set(names).size !== names.length) {
      setError("Every field must have a unique field name.");
      return false;
    }

    return true;
  };

  const saveForm = async () => {
    setError("");
    setMessage("");

    if (!validateForm()) return;

    if (!eventId) {
      setError("Event ID is missing. Open the builder from an event.");
      return;
    }

    setSaving(true);

    try {
      const response = await fetch(
        `${API_URL}/api/events/${eventId}/registration-form`,
        {
          method: "PUT",
          credentials: "include",
          headers: {
            "Content-Type": "application/json"
          },
          body: JSON.stringify({
            title: formTitle,
            description: formDescription,
            fields
          })
        }
      );

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Unable to save form");
      }

      setMessage("Registration form saved successfully!");
    } catch (err) {
      setError(err.message);
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return <div className="form-builder-loading">Loading form builder...</div>;
  }

  return (
    <div className="form-builder-page">
      <div className="form-builder-header">
        <div>
          <button
            className="form-builder-back"
            onClick={() => navigate(`/events/${eventId}`)}
          >
            <ArrowLeft size={18} /> Back to Event
          </button>

          <h1>Registration Form Builder</h1>
          <p>Create a personalized registration experience for participants.</p>
        </div>

        <div className="form-builder-header-actions">
          <button
            className={`form-builder-preview-btn ${
              previewMode ? "active" : ""
            }`}
            onClick={() => setPreviewMode((prev) => !prev)}
          >
            <Eye size={17} />
            {previewMode ? "Edit Form" : "Preview"}
          </button>

          <button
            className="form-builder-save-btn"
            onClick={saveForm}
            disabled={saving}
          >
            <Save size={17} />
            {saving ? "Saving..." : "Save Form"}
          </button>
        </div>
      </div>

      {error && <div className="form-builder-alert error">{error}</div>}
      {message && (
        <div className="form-builder-alert success">
          <CheckCircle size={17} /> {message}
        </div>
      )}

      <div className={`form-builder-layout ${previewMode ? "preview-active" : ""}`}>
        {!previewMode && (
          <main className="form-builder-main">
            <section className="form-builder-settings">
              <div className="form-builder-section-heading">
                <div className="form-builder-heading-icon">
                  <ClipboardList size={21} />
                </div>
                <div>
                  <h2>Form Settings</h2>
                  <p>Set the title and description for your form.</p>
                </div>
              </div>

              <label>
                Form Title
                <input
                  value={formTitle}
                  onChange={(e) => setFormTitle(e.target.value)}
                  placeholder="Registration Form"
                />
              </label>

              <label>
                Form Description
                <textarea
                  rows="3"
                  value={formDescription}
                  onChange={(e) => setFormDescription(e.target.value)}
                  placeholder="Tell participants what information is needed."
                />
              </label>
            </section>

            <section className="form-builder-fields-section">
              <FieldList
                fields={fields}
                onAdd={openAddEditor}
                onEdit={openEditEditor}
                onDelete={deleteField}
                onDuplicate={duplicateField}
                onReorder={setFields}
              />

              <button
                className="form-builder-add-bottom"
                onClick={openAddEditor}
              >
                <Plus size={18} /> Add Another Field
              </button>
            </section>
          </main>
        )}

        <aside className="form-builder-preview-panel">
          <div className="form-builder-preview-heading">
            <div>
              <h2>Live Preview</h2>
              <p>How participants will see your form</p>
            </div>
            <span><Eye size={15} /> Preview</span>
          </div>

          <div className="form-builder-preview-card">
            <div className="form-builder-preview-banner" />

            <div className="form-builder-preview-content">
              <h2>{formTitle}</h2>
              <p className="form-builder-preview-description">
                {formDescription}
              </p>

              <form onSubmit={(e) => e.preventDefault()}>
                {fields.map((field) => (
                  <FieldOption
                    key={field.id}
                    field={field}
                    value={previewValues[field.name]}
                    onChange={(value) =>
                      updatePreviewValue(field.name, value)
                    }
                    disabled={!previewMode}
                  />
                ))}

                <button
                  type="button"
                  className="form-builder-demo-submit"
                  disabled
                >
                  Complete Registration
                </button>

                <small className="form-builder-preview-note">
                  This is a preview. Test submissions are disabled.
                </small>
              </form>
            </div>
          </div>
        </aside>
      </div>

      {editorOpen && (
        <FieldEditor
          field={editingField}
          onSave={saveField}
          onClose={() => {
            setEditorOpen(false);
            setEditingField(null);
          }}
        />
      )}
    </div>
  );
}

export default FormBuilder;
