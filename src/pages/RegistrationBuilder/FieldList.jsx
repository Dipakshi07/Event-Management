
import { useState } from "react";
import {
  GripVertical,
  Pencil,
  Trash2,
  Copy,
  Type,
  Mail,
  Phone,
  Hash,
  Calendar,
  List,
  AlignLeft,
  CheckSquare,
  Plus,
  Eye
} from "lucide-react";
import "./FieldList.css";

const typeIcons = {
  text: Type,
  textarea: AlignLeft,
  email: Mail,
  phone: Phone,
  number: Hash,
  date: Calendar,
  select: List,
  radio: CheckSquare,
  checkbox: CheckSquare
};

const FieldList = ({
  fields = [],
  onEdit,
  onDelete,
  onDuplicate,
  onReorder,
  onAdd
}) => {
  const [draggedId, setDraggedId] = useState(null);
  const [dragOverId, setDragOverId] = useState(null);

  const handleDragStart = (e, fieldId) => {
    setDraggedId(fieldId);
    e.dataTransfer.effectAllowed = "move";
    e.dataTransfer.setData("text/plain", fieldId);
  };

  const handleDragOver = (e, fieldId) => {
    e.preventDefault();
    setDragOverId(fieldId);
  };

  const handleDrop = (e, targetId) => {
    e.preventDefault();

    const sourceId = draggedId || e.dataTransfer.getData("text/plain");

    if (!sourceId || sourceId === targetId) {
      setDraggedId(null);
      setDragOverId(null);
      return;
    }

    const updated = [...fields];
    const sourceIndex = updated.findIndex(
      (field) => field.id === sourceId
    );
    const targetIndex = updated.findIndex(
      (field) => field.id === targetId
    );

    if (sourceIndex !== -1 && targetIndex !== -1) {
      const [movedField] = updated.splice(sourceIndex, 1);
      updated.splice(targetIndex, 0, movedField);
      onReorder?.(updated);
    }

    setDraggedId(null);
    setDragOverId(null);
  };

  const handleDragEnd = () => {
    setDraggedId(null);
    setDragOverId(null);
  };

  const handleDuplicate = (field) => {
    const duplicatedField = {
      ...field,
      id: `field-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
      label: `${field.label} (Copy)`,
      name: `${field.name}_copy`,
      options: [...(field.options || [])]
    };

    onDuplicate?.(duplicatedField);
  };

  return (
    <div className="field-list-container">
      <div className="field-list-header">
        <div>
          <h3>Form Fields</h3>
          <p>{fields.length} fields added to your form</p>
        </div>

        <button className="field-list-add-btn" onClick={onAdd}>
          <Plus size={17} /> Add Field
        </button>
      </div>

      {fields.length === 0 ? (
        <div className="field-list-empty">
          <span><Eye size={28} /></span>
          <h3>No fields added yet</h3>
          <p>Start building your registration form by adding a field.</p>
          <button onClick={onAdd}>
            <Plus size={17} /> Add Your First Field
          </button>
        </div>
      ) : (
        <div className="field-list-items">
          {fields.map((field, index) => {
            const Icon = typeIcons[field.type] || Type;

            return (
              <div
                key={field.id}
                className={`field-list-item ${
                  draggedId === field.id ? "dragging" : ""
                } ${dragOverId === field.id ? "drag-over" : ""}`}
                draggable
                onDragStart={(e) => handleDragStart(e, field.id)}
                onDragOver={(e) => handleDragOver(e, field.id)}
                onDrop={(e) => handleDrop(e, field.id)}
                onDragEnd={handleDragEnd}
              >
                <div className="field-list-drag">
                  <GripVertical size={19} />
                </div>

                <div className="field-list-icon">
                  <Icon size={19} />
                </div>

                <div className="field-list-info">
                  <div className="field-list-title">
                    <strong>{field.label}</strong>
                    {field.required && (
                      <span className="field-list-required">Required</span>
                    )}
                  </div>

                  <div className="field-list-meta">
                    <span>{field.type}</span>
                    <span>•</span>
                    <span>{field.name}</span>
                  </div>

                  {field.options?.length > 0 && (
                    <div className="field-list-options">
                      {field.options.slice(0, 3).map((option, i) => (
                        <span key={`${option}-${i}`}>{option}</span>
                      ))}
                      {field.options.length > 3 && (
                        <span>+{field.options.length - 3} more</span>
                      )}
                    </div>
                  )}
                </div>

                <div className="field-list-actions">
                  <button
                    title="Duplicate field"
                    onClick={() => handleDuplicate(field)}
                  >
                    <Copy size={16} />
                  </button>

                  <button
                    title="Edit field"
                    onClick={() => onEdit?.(field)}
                  >
                    <Pencil size={16} />
                  </button>

                  <button
                    title="Delete field"
                    className="field-list-delete"
                    onClick={() => onDelete?.(field.id)}
                  >
                    <Trash2 size={16} />
                  </button>
                </div>

                <span className="field-list-number">
                  {String(index + 1).padStart(2, "0")}
                </span>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
};

export default FieldList;
