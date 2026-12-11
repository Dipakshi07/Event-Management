
import { CalendarDays, Heart } from "lucide-react";
import { Link } from "react-router-dom";
import "./Footer.css";

const Footer = () => {
  return (
    <footer className="app-footer">
      <div className="footer-brand">
        <CalendarDays size={17} />
        <strong>EventFlow</strong>
      </div>

      <p>
        © {new Date().getFullYear()} EventFlow. Made with
        <Heart size={13} className="footer-heart" />
        for better events.
      </p>

      <div className="footer-links">
        <Link to="/privacy">Privacy</Link>
        <Link to="/terms">Terms</Link>
        <Link to="/help">Help</Link>
      </div>
    </footer>
  );
};

export default Footer;
