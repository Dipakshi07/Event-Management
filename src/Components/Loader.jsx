
import { CalendarDays } from "lucide-react";
import "./Loader.css";

const Loader = ({ fullScreen = false, text = "Loading your workspace..." }) => {
  return (
    <div className={`loader-container ${fullScreen ? "loader-fullscreen" : ""}`}>
      <div className="loader-content">
        <div className="loader-logo">
          <CalendarDays size={27} />
        </div>
        <div className="loader-spinner" />
        <h3>{text}</h3>
        <p>Please wait a moment</p>
      </div>
    </div>
  );
};

export default Loader;
