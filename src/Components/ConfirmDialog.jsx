
import { AlertTriangle, Trash2, X } from "lucide-react";
import "./ConfirmDialog.css";

const ConfirmDialog = ({
  isOpen,
  onClose,
  onConfirm,
  title = "Are you sure?",
  message = "This action cannot be undone.",
  confirmText = "Confirm",
  cancelText = "Cancel",
  danger = true,
  loading = false
}) => {
  if (!isOpen) return null;

  return (
    <div className="confirm-backdrop" onMouseDown={onClose}>
      <div
        className="confirm-card"
        onMouseDown={(e) => e.stopPropagation()}
        role="alertdialog"
        aria-modal="true"
        aria-label={title}
      >
        <button
          className="confirm-close"
          onClick={onClose}
          aria-label="Close"
        >
          <X size={18} />
        </button>

        <div className={`confirm-icon ${danger ? "danger" : "warning"}`}>
          {danger ? <Trash2 size={25} /> : <AlertTriangle size={25} />}
        </div>

        <h3>{title}</h3>
        <p>{message}</p>

        <div className="confirm-actions">
          <button
            className="confirm-cancel"
            onClick={onClose}
            disabled={loading}
          >
            {cancelText}
          </button>

          <button
            className={`confirm-submit ${danger ? "danger-btn" : ""}`}
            onClick={onConfirm}
            disabled={loading}
          >
            {loading ? "Please wait..." : confirmText}
          </button>
        </div>
      </div>
    </div>
  );
};

export default ConfirmDialog;
