
import { useState } from "react";
import {
  CalendarDays,
  Building2,
  Mail,
  Phone,
  Lock,
  Eye,
  EyeOff,
  ArrowRight,
  CheckCircle2
} from "lucide-react";

import { Link, useNavigate } from "react-router-dom";
import { useAuth } from "../../hooks/useAuth";
import "./Signup.css";

const initialForm = {
  organizationName: "",
  email: "",
  phone: "",
  password: "",
  confirmPassword: ""
};

const Signup = () => {
  const navigate = useNavigate();
  const { signup } = useAuth();

  const [form, setForm] = useState(initialForm);
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirm, setShowConfirm] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const handleChange = (e) => {
    const { name, value } = e.target;

    setForm((prev) => ({
      ...prev,
      [name]: value
    }));

    if (error) setError("");
  };

  const validateForm = () => {
    if (!form.organizationName.trim()) {
      return "Organization name is required.";
    }

    const email = form.email.trim().toLowerCase();

    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      return "Please enter a valid email address.";
    }

    if (!/^[0-9+\-\s()]{7,15}$/.test(form.phone.trim())) {
      return "Please enter a valid phone number.";
    }

    // Backend validator accepts passwords with at least 6 characters.
    if (form.password.length < 6) {
      return "Password must contain at least 6 characters.";
    }

    if (form.password !== form.confirmPassword) {
      return "Passwords do not match.";
    }

    return "";
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");

    const validationError = validateForm();

    if (validationError) {
      setError(validationError);
      return;
    }

    setLoading(true);

    try {
      // Send JSON data, not FormData.
      // Backend expects "name", not "organizationName".
      const payload = {
        name: form.organizationName.trim(),
        email: form.email.trim().toLowerCase(),
        phone: form.phone.trim(),
        password: form.password
      };

      const response = await signup(payload);

      console.log("Signup successful:", response);

      navigate("/dashboard", { replace: true });
    } catch (err) {
      console.error("Signup failed:", err);

      setError(
        err?.message ||
        "Unable to create your account. Please try again."
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="auth-page signup-page">
      <section className="auth-visual">
        <div className="auth-visual-content">
          <Link to="/" className="auth-brand">
            <span className="auth-brand-icon">
              <CalendarDays size={23} />
            </span>
            EventFlow
          </Link>

          <div className="auth-visual-main">
            <span className="visual-eyebrow">
              YOUR EVENT. YOUR COMMUNITY.
            </span>

            <h1>
              Bring your events
              <span> to life.</span>
            </h1>

            <p>
              Create unforgettable experiences, manage registrations
              and grow your event community — all from one workspace.
            </p>

            <div className="visual-features">
              <div>
                <CheckCircle2 size={19} />
                <span>Beautiful event landing pages</span>
              </div>

              <div>
                <CheckCircle2 size={19} />
                <span>Easy participant management</span>
              </div>

              <div>
                <CheckCircle2 size={19} />
                <span>Real-time event analytics</span>
              </div>
            </div>
          </div>

          <div className="visual-footer">
            © 2026 EventFlow. All rights reserved.
          </div>
        </div>

        <div className="visual-decoration decoration-one" />
        <div className="visual-decoration decoration-two" />
      </section>

      <section className="auth-form-section">
        <div className="auth-form-wrapper">
          <div className="mobile-auth-brand">
            <CalendarDays size={23} />
            <strong>EventFlow</strong>
          </div>

          <div className="auth-heading">
            <span className="auth-tag">GET STARTED FOR FREE</span>
            <h2>Create your workspace</h2>
            <p>
              Set up your organization and start creating amazing events.
            </p>
          </div>

          <form onSubmit={handleSubmit} className="auth-form">
            <div className="auth-input-group">
              <label htmlFor="organizationName">
                Organization Name *
              </label>

              <div className="auth-input-wrapper">
                <Building2 size={18} />

                <input
                  id="organizationName"
                  type="text"
                  name="organizationName"
                  value={form.organizationName}
                  onChange={handleChange}
                  placeholder="e.g. Creative Events Studio"
                  autoComplete="organization"
                  required
                />
              </div>
            </div>

            <div className="auth-input-group">
              <label htmlFor="email">Work Email *</label>

              <div className="auth-input-wrapper">
                <Mail size={18} />

                <input
                  id="email"
                  type="email"
                  name="email"
                  value={form.email}
                  onChange={handleChange}
                  placeholder="name@organization.com"
                  autoComplete="email"
                  required
                />
              </div>
            </div>

            <div className="auth-input-group">
              <label htmlFor="phone">Phone Number *</label>

              <div className="auth-input-wrapper">
                <Phone size={18} />

                <input
                  id="phone"
                  type="tel"
                  name="phone"
                  value={form.phone}
                  onChange={handleChange}
                  placeholder="+91 98765 43210"
                  autoComplete="tel"
                  required
                />
              </div>
            </div>

            <div className="auth-input-group">
              <label htmlFor="password">Password *</label>

              <div className="auth-input-wrapper">
                <Lock size={18} />

                <input
                  id="password"
                  type={showPassword ? "text" : "password"}
                  name="password"
                  value={form.password}
                  onChange={handleChange}
                  placeholder="Create a password"
                  autoComplete="new-password"
                  required
                />

                <button
                  type="button"
                  className="password-toggle"
                  onClick={() => setShowPassword((prev) => !prev)}
                  aria-label="Toggle password visibility"
                >
                  {showPassword ? (
                    <EyeOff size={18} />
                  ) : (
                    <Eye size={18} />
                  )}
                </button>
              </div>
            </div>

            <div className="auth-input-group">
              <label htmlFor="confirmPassword">
                Confirm Password *
              </label>

              <div className="auth-input-wrapper">
                <Lock size={18} />

                <input
                  id="confirmPassword"
                  type={showConfirm ? "text" : "password"}
                  name="confirmPassword"
                  value={form.confirmPassword}
                  onChange={handleChange}
                  placeholder="Enter password again"
                  autoComplete="new-password"
                  required
                />

                <button
                  type="button"
                  className="password-toggle"
                  onClick={() => setShowConfirm((prev) => !prev)}
                  aria-label="Toggle confirm password visibility"
                >
                  {showConfirm ? (
                    <EyeOff size={18} />
                  ) : (
                    <Eye size={18} />
                  )}
                </button>
              </div>
            </div>

            {error && (
              <div className="auth-error" role="alert">
                {error}
              </div>
            )}

            <label className="terms-checkbox">
              <input type="checkbox" required />

              <span>
                I agree to the <a href="/terms">Terms of Service</a>
                {" "}and <a href="/privacy">Privacy Policy</a>.
              </span>
            </label>

            <button
              type="submit"
              className="auth-submit-btn"
              disabled={loading}
            >
              {loading ? "Creating account..." : "Create Account"}

              {!loading && <ArrowRight size={18} />}
            </button>
          </form>

          <p className="auth-switch">
            Already have an account?
            <Link to="/login"> Sign in</Link>
          </p>
        </div>
      </section>
    </div>
  );
};

export default Signup;
