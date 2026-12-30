
import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import {
  FaLock,
  FaEye,
  FaEyeSlash,
  FaKey,
  FaCheckCircle,
} from "react-icons/fa";

const AUTH_API = `${import.meta.env.VITE_API_URL}/api/student-auth`;

const ChangePassword = () => {
  const navigate = useNavigate();

  const [formData, setFormData] = useState({
    currentPassword: "",
    newPassword: "",
    confirmPassword: "",
  });

  const [showPasswords, setShowPasswords] = useState({
    current: false,
    new: false,
    confirm: false,
  });

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  const handleChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value,
    });

    setError("");
  };

  const togglePassword = (field) => {
    setShowPasswords((prev) => ({
      ...prev,
      [field]: !prev[field],
    }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    setError("");
    setSuccess("");

    const { currentPassword, newPassword, confirmPassword } = formData;

    if (!currentPassword || !newPassword || !confirmPassword) {
      setError("Please fill in all fields.");
      return;
    }

    if (newPassword.length < 8) {
      setError("Password must contain at least 8 characters.");
      return;
    }

    if (newPassword !== confirmPassword) {
      setError("New password and confirm password do not match.");
      return;
    }

    if (currentPassword === newPassword) {
      setError("New password must be different from current password.");
      return;
    }

    try {
      setLoading(true);

      const token = localStorage.getItem("nfskills_student_token");

      if (!token) {
        navigate("/login", { replace: true });
        return;
      }

      const res = await fetch(`${AUTH_API}/change-password`, {
        method: "PUT",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({
          currentPassword,
          newPassword,
          confirmPassword,
        }),
      });

      const data = await res.json();

      if (!res.ok) {
        throw new Error(data.message || "Unable to change password.");
      }

      // Update saved student information
      const savedUser = JSON.parse(
        localStorage.getItem("nfskills_student_user") || "{}"
      );

      const updatedUser = {
        ...savedUser,
        mustChangePassword: false,
      };

      localStorage.setItem(
        "nfskills_student_user",
        JSON.stringify(updatedUser)
      );

      setSuccess("Password changed successfully!");

      setFormData({
        currentPassword: "",
        newPassword: "",
        confirmPassword: "",
      });

      // Open dashboard after successful password change
      setTimeout(() => {
        navigate("/student/dashboard", { replace: true });
      }, 1000);

    } catch (err) {
      setError(err.message || "Something went wrong.");
    } finally {
      setLoading(false);
    }
  };

  const inputStyle = {
    width: "100%",
    padding: "14px 42px 14px 42px",
    border: "1px solid #d1d5db",
    borderRadius: "8px",
    fontSize: "14px",
    outline: "none",
    boxSizing: "border-box",
  };

  const renderPasswordField = (name, label, field) => (
    <div style={{ marginBottom: "20px" }}>
      <label
        style={{
          display: "block",
          marginBottom: "8px",
          fontWeight: "600",
          color: "#142d4e",
        }}
      >
        {label}
      </label>

      <div style={{ position: "relative" }}>
        <FaLock
          style={{
            position: "absolute",
            left: "14px",
            top: "50%",
            transform: "translateY(-50%)",
            color: "#64748b",
          }}
        />

        <input
          type={showPasswords[field] ? "text" : "password"}
          name={name}
          placeholder={`Enter ${label.toLowerCase()}`}
          value={formData[name]}
          onChange={handleChange}
          autoComplete={
            field === "current"
              ? "current-password"
              : "new-password"
          }
          style={inputStyle}
          required
        />

        <button
          type="button"
          onClick={() => togglePassword(field)}
          aria-label={`Toggle ${label} visibility`}
          style={{
            position: "absolute",
            right: "12px",
            top: "50%",
            transform: "translateY(-50%)",
            border: "none",
            background: "transparent",
            color: "#64748b",
            cursor: "pointer",
          }}
        >
          {showPasswords[field] ? <FaEyeSlash /> : <FaEye />}
        </button>
      </div>
    </div>
  );

  return (
    <div
      style={{
        minHeight: "100vh",
        background: "#f4f6fa",
        display: "flex",
        justifyContent: "center",
        alignItems: "center",
        padding: "20px",
        boxSizing: "border-box",
      }}
    >
      <div
        style={{
          width: "100%",
          maxWidth: "460px",
          background: "#ffffff",
          padding: "35px",
          borderRadius: "16px",
          boxShadow: "0 8px 30px rgba(0,0,0,0.08)",
          boxSizing: "border-box",
        }}
      >
        <div style={{ textAlign: "center", marginBottom: "28px" }}>
          <div
            style={{
              width: "65px",
              height: "65px",
              background: "#142d4e",
              color: "#c6a04a",
              borderRadius: "50%",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              margin: "0 auto 18px",
              fontSize: "25px",
            }}
          >
            <FaKey />
          </div>

          <h2 style={{ color: "#142d4e", marginBottom: "10px" }}>
            Set Your New Password
          </h2>

          <p style={{ color: "#64748b", fontSize: "14px", lineHeight: 1.6 }}>
            Welcome to NFSkills Institute! Please change your temporary
            password to your personal password before continuing.
          </p>
        </div>

        {error && (
          <div
            style={{
              background: "#fee2e2",
              color: "#b91c1c",
              padding: "12px",
              borderRadius: "8px",
              marginBottom: "18px",
              fontSize: "14px",
            }}
          >
            {error}
          </div>
        )}

        {success && (
          <div
            style={{
              background: "#dcfce7",
              color: "#166534",
              padding: "12px",
              borderRadius: "8px",
              marginBottom: "18px",
              fontSize: "14px",
            }}
          >
            <FaCheckCircle /> {success}
          </div>
        )}

        <form onSubmit={handleSubmit}>
          {renderPasswordField(
            "currentPassword",
            "Current Password",
            "current"
          )}

          {renderPasswordField(
            "newPassword",
            "New Password",
            "new"
          )}

          {renderPasswordField(
            "confirmPassword",
            "Confirm New Password",
            "confirm"
          )}

          <p
            style={{
              fontSize: "12px",
              color: "#64748b",
              marginTop: "-8px",
              marginBottom: "22px",
            }}
          >
            Password must contain at least 8 characters.
          </p>

          <button
            type="submit"
            disabled={loading}
            style={{
              width: "100%",
              padding: "14px",
              background: loading ? "#64748b" : "#142d4e",
              color: "#ffffff",
              border: "none",
              borderRadius: "8px",
              fontSize: "15px",
              fontWeight: "600",
              cursor: loading ? "not-allowed" : "pointer",
            }}
          >
            {loading ? "Updating Password..." : "Save New Password"}
          </button>
        </form>
      </div>
    </div>
  );
};

export default ChangePassword;
