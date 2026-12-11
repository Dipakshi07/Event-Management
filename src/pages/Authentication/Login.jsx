
import { useState } from "react";
import {
  CalendarDays,
  Mail,
  Lock,
  Eye,
  EyeOff,
  ArrowRight,
  CheckCircle2
} from "lucide-react";

import { Link, useLocation, useNavigate } from "react-router-dom";
import { useAuth } from "../../hooks/useAuth";
import "./Login.css";

const Login = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const { login } = useAuth();

  const [form, setForm] = useState({
    email: "",
    password: ""
  });

  const [showPassword, setShowPassword] = useState(false);
  const [rememberMe, setRememberMe] = useState(true);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const handleChange = (e) => {
    setForm((prev) => ({
      ...prev,
      [e.target.name]: e.target.value
    }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");

    if (!form.email.trim() || !form.password) {
      setError("Please enter your email and password.");
      return;
    }

    setLoading(true);

    try {
      await login({
        email: form.email.trim(),
        password: form.password,
        rememberMe
      });

      const destination = location.state?.from?.pathname || "/dashboard";
      navigate(destination, { replace: true });
    } catch (err) {
      setError(
        err?.response?.data?.message ||
        err.message ||
        "Invalid email or password."
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="auth-page login-page">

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
              EVERYTHING IN ONE PLACE
            </span>

            <h1>
              Your events.
              <span> Your control.</span>
            </h1>

            <p>
              From event creation to participant management,
              take control of every detail with EventFlow.
            </p>

            <div className="visual-features">
              <div>
                <CheckCircle2 size={19} />
                <span>Manage all your events</span>
              </div>

              <div>
                <CheckCircle2 size={19} />
                <span>Track registrations instantly</span>
              </div>

              <div>
                <CheckCircle2 size={19} />
                <span>Grow your event community</span>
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
            <span className="auth-tag">WELCOME BACK</span>
            <h2>Sign in to your account</h2>
            <p>
              Enter your credentials to access your organization workspace.
            </p>
          </div>

          <form onSubmit={handleSubmit} className="auth-form">

            <div className="auth-input-group">
              <label>Email Address</label>

              <div className="auth-input-wrapper">
                <Mail size={18} />
                <input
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
              <label>Password</label>

              <div className="auth-input-wrapper">
                <Lock size={18} />

                <input
                  type={showPassword ? "text" : "password"}
                  name="password"
                  value={form.password}
                  onChange={handleChange}
                  placeholder="Enter your password"
                  autoComplete="current-password"
                  required
                />

                <button
                  type="button"
                  className="password-toggle"
                  onClick={() => setShowPassword(!showPassword)}
                  aria-label="Toggle password visibility"
                >
                  {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
                </button>
              </div>
            </div>

            <div className="login-options">
              <label className="remember-checkbox">
                <input
                  type="checkbox"
                  checked={rememberMe}
                  onChange={(e) => setRememberMe(e.target.checked)}
                />
                Remember me
              </label>

              <Link to="/forgot-password">Forgot password?</Link>
            </div>

            {error && (
              <div className="auth-error" role="alert">
                {error}
              </div>
            )}

            <button
              type="submit"
              className="auth-submit-btn"
              disabled={loading}
            >
              {loading ? "Signing in..." : "Sign In"}
              {!loading && <ArrowRight size={18} />}
            </button>

          </form>

          <div className="login-divider">
            <span>NEW TO EVENTFLOW?</span>
          </div>

          <p className="auth-switch">
            Don't have an organization account?
            <Link to="/signup"> Create account</Link>
          </p>

          <div className="login-security-note">
            <Lock size={14} />
            Your workspace is protected with secure authentication.
          </div>

        </div>
      </section>
    </div>
  );
};

export default Login;
