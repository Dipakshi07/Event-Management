
import {
  CalendarDays,
  Users,
  Ticket,
  TrendingUp,
  TrendingDown,
  IndianRupee
} from "lucide-react";
import "./StatCard.css";

const iconMap = {
  events: CalendarDays,
  registrations: Users,
  tickets: Ticket,
  revenue: IndianRupee
};

const StatCard = ({
  title,
  value = 0,
  change,
  trend = "up",
  type = "events",
  description = "Compared to last month"
}) => {
  const Icon = iconMap[type] || CalendarDays;
  const isPositive = trend === "up";
  const TrendIcon = isPositive ? TrendingUp : TrendingDown;

  return (
    <article className="stat-card">
      <div className="stat-card-top">
        <div className={`stat-icon stat-${type}`}>
          <Icon size={22} />
        </div>

        {change !== undefined && change !== null && (
          <span className={`stat-change ${isPositive ? "positive" : "negative"}`}>
            <TrendIcon size={14} />
            {change}
          </span>
        )}
      </div>

      <div className="stat-details">
        <p>{title}</p>
        <h2>{value}</h2>
        <span>{description}</span>
      </div>
    </article>
  );
};

export default StatCard;
