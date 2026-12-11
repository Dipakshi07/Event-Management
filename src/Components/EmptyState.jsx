
import { CalendarDays, Plus, SearchX } from "lucide-react";
import "./EmptyState.css";

const EmptyState = ({
  title = "Nothing here yet",
  description = "There is no data to display right now.",
  actionText,
  onAction,
  type = "default",
  icon: CustomIcon
}) => {
  const Icon = CustomIcon || (
    type === "search" ? SearchX : CalendarDays
  );

  return (
    <div className="empty-state">
      <div className="empty-illustration">
        <div className="empty-circle empty-circle-one" />
        <div className="empty-circle empty-circle-two" />

        <div className="empty-icon">
          <Icon size={34} />
        </div>
      </div>

      <h3>{title}</h3>
      <p>{description}</p>

      {actionText && onAction && (
        <button className="empty-action" onClick={onAction}>
          <Plus size={17} />
          {actionText}
        </button>
      )}
    </div>
  );
};

export default EmptyState;
