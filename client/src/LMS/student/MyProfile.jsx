
import { useEffect, useState } from "react";
import "./MyProfile.css";

function MyProfile() {
  const [profile, setProfile] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    const fetchProfile = async () => {
      try {
        const token = localStorage.getItem("nfskills_student_token");
        const API_URL = import.meta.env.VITE_API_URL;

        if (!token) {
          throw new Error("Please login to view your profile.");
        }

        const response = await fetch(
          `${API_URL}/api/student-auth/me`,
          {
            method: "GET",
            headers: {
              Authorization: `Bearer ${token}`,
              "Content-Type": "application/json",
            },
          }
        );

        const data = await response.json();

        if (!response.ok) {
          throw new Error(data.message || "Unable to load profile.");
        }

        // Supports both direct student object and { student: {...} }
        setProfile(data.student || data);
      } catch (err) {
        setError(err.message || "Something went wrong.");
      } finally {
        setLoading(false);
      }
    };

    fetchProfile();
  }, []);

  if (loading) {
    return <div className="profile-page">Loading profile...</div>;
  }

  if (error) {
    return (
      <div className="profile-page">
        <h2>My Profile</h2>
        <p>{error}</p>
      </div>
    );
  }

  if (!profile) {
    return <div className="profile-page">Student profile not found.</div>;
  }

  return (
    <div className="profile-page">
      <div className="profile-header">
        <div>
          <h2>My Profile</h2>
          <p>View your registered student account details.</p>
        </div>
      </div>

      <div className="profile-card">
        <div className="profile-grid">

          <div className="profile-field">
            <label>Full Name</label>
            <input type="text" value={profile.name || ""} readOnly />
          </div>

          <div className="profile-field">
            <label>Email</label>
            <input type="email" value={profile.email || "Not provided"} readOnly />
          </div>

          <div className="profile-field">
            <label>Username</label>
            <input type="text" value={profile.username || ""} readOnly />
          </div>

          <div className="profile-field">
            <label>Course</label>
            <input type="text" value={profile.course || "Not assigned"} readOnly />
          </div>

          <div className="profile-field">
            <label>Batch</label>
            <input type="text" value={profile.batch || "Not assigned"} readOnly />
          </div>

          <div className="profile-field">
            <label>Account Status</label>
            <input type="text" value={profile.status || "Active"} readOnly />
          </div>

        </div>
      </div>
    </div>
  );
}

export default MyProfile;
