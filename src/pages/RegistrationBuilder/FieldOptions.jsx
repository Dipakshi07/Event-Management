
import "./FieldOptions.css";

function FieldOption({
  field,
  value,
  onChange,
  disabled = false
}) {
  if (!field) return null;

  const commonProps = {
    disabled,
    required: field.required,
    placeholder: field.placeholder || `Enter ${field.label}`,
    onChange: (e) => onChange?.(e.target.value)
  };

  const renderInput = () => {
    switch (field.type) {
      case "text":
        return (
          <input
            {...commonProps}
            type="text"
            value={value ?? ""}
          />
        );

      case "email":
        return (
          <input
            {...commonProps}
            type="email"
            value={value ?? ""}
          />
        );

      case "phone":
        return (
          <input
            {...commonProps}
            type="tel"
            value={value ?? ""}
          />
        );

      case "number":
        return (
          <input
            {...commonProps}
            type="number"
            value={value ?? ""}
          />
        );

      case "date":
        return (
          <input
            {...commonProps}
            type="date"
            value={value ?? ""}
          />
        );

      case "textarea":
        return (
          <textarea
            {...commonProps}
            rows="4"
            value={value ?? ""}
          />
        );

      case "select":
        return (
          <select
            {...commonProps}
            value={value ?? ""}
          >
            <option value="">Select {field.label}</option>

            {(field.options || []).map((option, index) => (
              <option key={`${option}-${index}`} value={option}>
                {option}
              </option>
            ))}
          </select>
        );

      case "radio":
        return (
          <div className="field-option-choice-group">
            {(field.options || []).map((option, index) => (
              <label key={`${option}-${index}`}>
                <input
                  type="radio"
                  name={field.name}
                  value={option}
                  checked={value === option}
                  disabled={disabled}
                  required={field.required && index === 0 && !value}
                  onChange={(e) => onChange?.(e.target.value)}
                />
                <span>{option}</span>
              </label>
            ))}
          </div>
        );

      case "checkbox":
        return (
          <div className="field-option-choice-group">
            {(field.options || []).map((option, index) => {
              const selected = Array.isArray(value) ? value : [];

              return (
                <label key={`${option}-${index}`}>
                  <input
                    type="checkbox"
                    value={option}
                    checked={selected.includes(option)}
                    disabled={disabled}
                    onChange={(e) => {
                      const updated = e.target.checked
                        ? [...selected, option]
                        : selected.filter((item) => item !== option);

                      onChange?.(updated);
                    }}
                  />
                  <span>{option}</span>
                </label>
              );
            })}
          </div>
        );

      default:
        return (
          <input
            {...commonProps}
            type="text"
            value={value ?? ""}
          />
        );
    }
  };

  return (
    <div className="field-option-wrapper">
      <label className="field-option-label">
        {field.label}
        {field.required && <span>*</span>}
      </label>

      {renderInput()}

      {field.helpText && (
        <small className="field-option-help">
          {field.helpText}
        </small>
      )}
    </div>
  );
}

export default FieldOption;
