
import React, { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import {
  FaShieldAlt,
  FaEnvelope,
  FaLock,
  FaEye,
  FaEyeSlash,
  FaArrowLeft,
  FaUserGraduate,
} from "react-icons/fa";
import "./AdminLogin.css";

const AdminLogin = () => {
  const navigate = useNavigate();

  const [showPassword, setShowPassword] = useState(false);
  const [isTrustedWorkstation, setIsTrustedWorkstation] = useState(false);

  const [formData, setFormData] = useState({
    email: "",
    password: "",
  });

  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value,
    });
    setError("");
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    setError("");
    setSuccess("");

    // Email validation
    if (!formData.email.trim()) {
      setError("Please enter your admin email address.");
      return;
    }

    // Password validation
    if (!formData.password) {
      setError("Please enter your password.");
      return;
    }

    if (formData.password.length < 6) {
      setError("Password must be at least 6 characters.");
      return;
    }

    // Trusted workstation compulsory validation
    if (!isTrustedWorkstation) {
      setError("Please confirm Trusted Workstation before login.");
      return;
    }

    setIsSubmitting(true);

    try {
      const response = await fetch(
        `${import.meta.env.VITE_API_URL}/api/auth/login`,
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify({
            email: formData.email.trim(),
            password: formData.password,
          }),
        }
      );

      const data = await response.json();

      if (!response.ok) {
        setError(data.message || "Invalid admin credentials.");
        return;
      }

      localStorage.setItem("nfskills_admin_token", data.token);
      localStorage.setItem("nfskills_admin", JSON.stringify(data.admin));

      setSuccess("Login successful. Redirecting to dashboard...");

      setTimeout(() => {
        navigate("/admin/dashboard");
      }, 600);

    } catch (err) {
      setError("Unable to reach the server. Please try again.");
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="admin-login-page">
      <div className="admin-login-container">

        {/* Left Security Panel */}
        <div className="admin-login-left">

          <button
            type="button"
            className="admin-back-btn"
            onClick={() => navigate("/")}
          >
            <FaArrowLeft /> Home
          </button>

          <div className="admin-brand-content">

            <div className="admin-badge">
              <FaShieldAlt /> Restricted Portal
            </div>

            <h1>NFskills Admin Console</h1>

            <p>
              Authorized staff access only. Manage courses, batches, student
              enrollments, and institute records.
            </p>

            <div className="admin-security-notes">

              <div className="security-item">
                <span>Role-Based Access</span>
                <small>
                  Session activity is monitored for security.
                </small>
              </div>

              <div className="security-item">
                <span>Course & Fee Control</span>
                <small>
                  Update syllabi, pricing, and enrollment status.
                </small>
              </div>

            </div>
          </div>

          <div className="admin-switch-portal">
            <FaUserGraduate />
            <span>Looking for student access?</span>
            <Link to="/login">Student Login</Link>
          </div>

        </div>

        {/* Right Login Panel */}
        <div className="admin-login-right">

          <span className="admin-kicker">
            Administrator Sign In
          </span>

          <h2>Admin Login</h2>

          <p className="admin-subtitle">
            Enter your admin email address and password to continue.
          </p>

          {error && (
            <div className="admin-alert error">
              {error}
            </div>
          )}

          {success && (
            <div className="admin-alert success">
              {success}
            </div>
          )}

          <form onSubmit={handleSubmit} className="admin-form">

            {/* Email */}
            <div className="admin-input-group">
              <FaEnvelope className="admin-input-icon" />

              <input
                type="email"
                name="email"
                placeholder="Admin Email Address"
                value={formData.email}
                onChange={handleChange}
                autoComplete="username"
                required
              />
            </div>

            {/* Password */}
            <div className="admin-input-group">
              <FaLock className="admin-input-icon" />

              <input
                type={showPassword ? "text" : "password"}
                name="password"
                placeholder="Password"
                value={formData.password}
                onChange={handleChange}
                autoComplete="current-password"
                required
              />

              <button
                type="button"
                className="admin-eye-btn"
                onClick={() => setShowPassword(!showPassword)}
                aria-label="Toggle password visibility"
              >
                {showPassword ? <FaEyeSlash /> : <FaEye />}
              </button>
            </div>

            {/* Trusted Workstation - Required */}
            <div className="admin-form-meta">

              <label className="admin-checkbox">
                <input
                  type="checkbox"
                  checked={isTrustedWorkstation}
                  onChange={(e) => {
                    setIsTrustedWorkstation(e.target.checked);
                    setError("");
                  }}
                  required
                />

                Trusted workstation <span>*</span>
              </label>

              <Link to="/contact" className="admin-help-link">
                Need access reset?
              </Link>

            </div>

            <button
              type="submit"
              className="admin-submit-btn"
              disabled={isSubmitting}
            >
              {isSubmitting ? "Verifying..." : "Access Admin Panel"}
            </button>

          </form>

        </div>
      </div>
    </div>
  );
};

export default AdminLogin;
