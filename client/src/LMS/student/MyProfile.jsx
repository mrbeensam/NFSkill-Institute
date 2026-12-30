
import { useEffect, useState } from "react";
import {
  FaLock,
  FaEye,
  FaEyeSlash,
  FaKey,
  FaCheckCircle,
} from "react-icons/fa";

import "./MyProfile.css";

const AUTH_API = `${import.meta.env.VITE_API_URL}/api/student-auth`;

function MyProfile() {
  const [profile, setProfile] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const [passwordData, setPasswordData] = useState({
    currentPassword: "",
    newPassword: "",
    confirmPassword: "",
  });

  const [showPasswords, setShowPasswords] = useState({
    current: false,
    new: false,
    confirm: false,
  });

  const [passwordLoading, setPasswordLoading] = useState(false);
  const [passwordError, setPasswordError] = useState("");
  const [passwordSuccess, setPasswordSuccess] = useState("");

  // ========================================
  // FETCH STUDENT PROFILE
  // ========================================
  useEffect(() => {
    const fetchProfile = async () => {
      try {
        const token = localStorage.getItem("nfskills_student_token");

        if (!token) {
          throw new Error("Please login to view your profile.");
        }

        const response = await fetch(`${AUTH_API}/me`, {
          method: "GET",
          headers: {
            Authorization: `Bearer ${token}`,
            "Content-Type": "application/json",
          },
        });

        const data = await response.json();

        if (!response.ok) {
          throw new Error(data.message || "Unable to load profile.");
        }

        const student = data.student || data;

        setProfile(student);

        localStorage.setItem(
          "nfskills_student_user",
          JSON.stringify(student)
        );
      } catch (err) {
        setError(err.message || "Something went wrong.");
      } finally {
        setLoading(false);
      }
    };

    fetchProfile();
  }, []);

  // ========================================
  // HANDLE PASSWORD INPUT
  // ========================================
  const handlePasswordChange = (e) => {
    setPasswordData({
      ...passwordData,
      [e.target.name]: e.target.value,
    });

    setPasswordError("");
    setPasswordSuccess("");
  };

  // ========================================
  // SHOW / HIDE PASSWORD
  // ========================================
  const togglePassword = (field) => {
    setShowPasswords((prev) => ({
      ...prev,
      [field]: !prev[field],
    }));
  };

  // ========================================
  // CHANGE STUDENT PASSWORD
  // ========================================
  const handleChangePassword = async (e) => {
    e.preventDefault();

    setPasswordError("");
    setPasswordSuccess("");

    const {
      currentPassword,
      newPassword,
      confirmPassword,
    } = passwordData;

    if (!currentPassword || !newPassword || !confirmPassword) {
      setPasswordError("Please fill in all password fields.");
      return;
    }

    if (newPassword.length < 8) {
      setPasswordError(
        "New password must contain at least 8 characters."
      );
      return;
    }

    if (newPassword !== confirmPassword) {
      setPasswordError(
        "New password and confirm password do not match."
      );
      return;
    }

    if (currentPassword === newPassword) {
      setPasswordError(
        "New password must be different from your current password."
      );
      return;
    }

    try {
      setPasswordLoading(true);

      const token = localStorage.getItem("nfskills_student_token");

      if (!token) {
        throw new Error("Please login again.");
      }

      const response = await fetch(`${AUTH_API}/change-password`, {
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

      const data = await response.json();

      if (!response.ok) {
        throw new Error(
          data.message || "Unable to change password."
        );
      }

      const updatedProfile = {
        ...profile,
        mustChangePassword: false,
      };

      setProfile(updatedProfile);

      localStorage.setItem(
        "nfskills_student_user",
        JSON.stringify(updatedProfile)
      );

      setPasswordData({
        currentPassword: "",
        newPassword: "",
        confirmPassword: "",
      });

      setPasswordSuccess(
        "Your password has been changed successfully!"
      );
    } catch (err) {
      setPasswordError(
        err.message || "Something went wrong."
      );
    } finally {
      setPasswordLoading(false);
    }
  };

  // ========================================
  // PASSWORD FIELD COMPONENT
  // ========================================
  const renderPasswordField = (name, label, field) => (
    <div className="password-field">
      <label>{label}</label>

      <div className="password-input-wrapper">
        <FaLock className="password-input-icon" />

        <input
          type={showPasswords[field] ? "text" : "password"}
          name={name}
          placeholder={`Enter ${label.toLowerCase()}`}
          value={passwordData[name]}
          onChange={handlePasswordChange}
          autoComplete={
            field === "current"
              ? "current-password"
              : "new-password"
          }
          required
        />

        <button
          type="button"
          className="password-eye-btn"
          onClick={() => togglePassword(field)}
          aria-label={`Toggle ${label} visibility`}
        >
          {showPasswords[field] ? <FaEyeSlash /> : <FaEye />}
        </button>
      </div>
    </div>
  );

  // ========================================
  // LOADING
  // ========================================
  if (loading) {
    return (
      <div className="profile-page">
        <p>Loading profile...</p>
      </div>
    );
  }

  // ========================================
  // ERROR
  // ========================================
  if (error) {
    return (
      <div className="profile-page">
        <h2>My Profile</h2>
        <p className="profile-error">{error}</p>
      </div>
    );
  }

  if (!profile) {
    return (
      <div className="profile-page">
        Student profile not found.
      </div>
    );
  }

  // ========================================
  // PROFILE PAGE
  // ========================================
  return (
    <div className="profile-page">

      {/* PROFILE HEADER */}
      <div className="profile-header">
        <div>
          <h2>My Profile</h2>
          <p>View and manage your student account details.</p>
        </div>
      </div>

      {/* STUDENT DETAILS */}
      <div className="profile-card">

        <h3 className="profile-section-title">
          Personal Information
        </h3>

        <div className="profile-grid">

          <div className="profile-field">
            <label>Full Name</label>
            <input
              type="text"
              value={profile.name || ""}
              readOnly
            />
          </div>

          <div className="profile-field">
            <label>Email</label>
            <input
              type="text"
              value={profile.email || "Not provided"}
              readOnly
            />
          </div>

          <div className="profile-field">
            <label>Username</label>
            <input
              type="text"
              value={profile.username || ""}
              readOnly
            />
          </div>

          <div className="profile-field">
            <label>Course</label>
            <input
              type="text"
              value={profile.course || "Not assigned"}
              readOnly
            />
          </div>

          <div className="profile-field">
            <label>Batch</label>
            <input
              type="text"
              value={profile.batch || "Not assigned"}
              readOnly
            />
          </div>

          <div className="profile-field">
            <label>Account Status</label>
            <input
              type="text"
              value={profile.status || "Active"}
              readOnly
            />
          </div>

        </div>
      </div>

      {/* CHANGE PASSWORD SECTION */}
      <div className="profile-card password-card">

        <div className="password-section-header">
          <div className="password-icon">
            <FaKey />
          </div>

          <div>
            <h3>Change Password</h3>
            <p>
              Update your password to keep your student account secure.
            </p>
          </div>
        </div>

        {passwordError && (
          <div className="password-alert error">
            {passwordError}
          </div>
        )}

        {passwordSuccess && (
          <div className="password-alert success">
            <FaCheckCircle /> {passwordSuccess}
          </div>
        )}

        <form onSubmit={handleChangePassword}>

          <div className="password-grid">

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

          </div>

          <p className="password-hint">
            Your new password must contain at least 8 characters.
          </p>

          <button
            type="submit"
            className="change-password-btn"
            disabled={passwordLoading}
          >
            {passwordLoading
              ? "Updating Password..."
              : "Update Password"}
          </button>

        </form>
      </div>

    </div>
  );
}

export default MyProfile;
