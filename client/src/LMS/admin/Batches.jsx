import React, { useEffect, useState } from "react";
import "./Batches.css";

const API_URL = `${(import.meta.env.VITE_API_URL || "").replace(/\/$/, "")}/api/batches`;

const NFSKILLS_COURSES = [
  "AWS",
  "Azure",
  "Cloud Computing",
  "Cybersecurity",
  "Digital Marketing",
  "English Speaking",
  "Full Stack Developer",
  "IT Infra Pro",
  "Linux",
  "Programming Language",
];

const INITIAL_FORM = {
  name: "",
  course: NFSKILLS_COURSES[0],
  instructor: "",
  timing: "",
  seats: "0 / 30",
  status: "Scheduled",
};

const Batches = () => {
  const [batches, setBatches] = useState([]);
  const [filterStatus, setFilterStatus] = useState("All");
  const [notice, setNotice] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [formData, setFormData] = useState(INITIAL_FORM);

  const getHeaders = () => {
    const token = localStorage.getItem("nfskills_admin_token");

    return {
      "Content-Type": "application/json",
      Authorization: `Bearer ${token}`,
    };
  };

  // Load batches from MongoDB
  const fetchBatches = async () => {
    try {
      setLoading(true);
      setError("");

      const response = await fetch(API_URL, {
        method: "GET",
        headers: getHeaders(),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Unable to load batches.");
      }

      setBatches(Array.isArray(data) ? data : data.batches || []);
    } catch (err) {
      setError(err.message || "Unable to connect to the server.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchBatches();
  }, []);

  const handleChange = (e) => {
    const { name, value } = e.target;

    setFormData((prev) => ({
      ...prev,
      [name]: value,
    }));
  };

  // Create batch in MongoDB
  const handleAddBatch = async (e) => {
    e.preventDefault();

    if (!formData.name.trim() || !formData.course.trim()) {
      setError("Please enter a batch name and select a course.");
      return;
    }

    try {
      setSaving(true);
      setError("");
      setNotice("");

      const response = await fetch(API_URL, {
        method: "POST",
        headers: getHeaders(),
        body: JSON.stringify({
          name: formData.name.trim(),
          course: formData.course,
          instructor: formData.instructor.trim() || "TBA",
          timing: formData.timing.trim() || "TBD",
          seats: formData.seats.trim() || "0 / 30",
          status: formData.status,
        }),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Unable to create batch.");
      }

      setBatches((prev) => [data, ...prev]);
      setFormData(INITIAL_FORM);
      setNotice("Batch created and saved successfully!");
    } catch (err) {
      setError(err.message || "Unable to create batch.");
    } finally {
      setSaving(false);
    }
  };

  // Update batch status in MongoDB
  const handleStatusChange = async (id, nextStatus) => {
    try {
      setError("");
      setNotice("");

      const response = await fetch(`${API_URL}/${id}/status`, {
        method: "PATCH",
        headers: getHeaders(),
        body: JSON.stringify({ status: nextStatus }),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Unable to update batch status.");
      }

      setBatches((prev) =>
        prev.map((batch) =>
          batch._id === id ? data : batch
        )
      );

      setNotice("Batch status updated successfully.");
    } catch (err) {
      setError(err.message || "Unable to update batch status.");
      fetchBatches();
    }
  };

  // Delete batch permanently from MongoDB
  const handleDeleteBatch = async (id) => {
    const confirmDelete = window.confirm(
      "Are you sure you want to permanently delete this batch?"
    );

    if (!confirmDelete) return;

    try {
      setError("");
      setNotice("");

      const response = await fetch(`${API_URL}/${id}`, {
        method: "DELETE",
        headers: getHeaders(),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Unable to delete batch.");
      }

      setBatches((prev) =>
        prev.filter((batch) => batch._id !== id)
      );

      setNotice("Batch deleted successfully.");
    } catch (err) {
      setError(err.message || "Unable to delete batch.");
    }
  };

  const visibleBatches =
    filterStatus === "All"
      ? batches
      : batches.filter((batch) => batch.status === filterStatus);

  return (
    <div className="batches-module">
      <div className="batches-head">
        <div>
          <span className="batches-kicker">NFskills Timetables</span>
          <h2>Batches & Instructors</h2>
        </div>

        <select
          className="batches-filter-select"
          value={filterStatus}
          onChange={(e) => setFilterStatus(e.target.value)}
        >
          <option value="All">All Batches</option>
          <option value="Active">Active</option>
          <option value="Scheduled">Scheduled</option>
          <option value="Completed">Completed</option>
        </select>
      </div>

      {notice && <div className="batches-notice">{notice}</div>}

      {error && (
        <div className="batches-notice">
          {error}
        </div>
      )}

      <form className="batches-form" onSubmit={handleAddBatch}>
        <input
          type="text"
          name="name"
          placeholder="Batch Name"
          value={formData.name}
          onChange={handleChange}
          required
        />

        <select
          name="course"
          value={formData.course}
          onChange={handleChange}
        >
          {NFSKILLS_COURSES.map((courseName) => (
            <option key={courseName} value={courseName}>
              {courseName}
            </option>
          ))}
        </select>

        <input
          type="text"
          name="instructor"
          placeholder="Instructor"
          value={formData.instructor}
          onChange={handleChange}
        />

        <input
          type="text"
          name="timing"
          placeholder="Timing (e.g. Mon-Fri 5 PM)"
          value={formData.timing}
          onChange={handleChange}
        />

        <input
          type="text"
          name="seats"
          placeholder="Seats (e.g. 12 / 30)"
          value={formData.seats}
          onChange={handleChange}
        />

        <button
          type="submit"
          className="batches-primary-btn"
          disabled={saving}
        >
          {saving ? "Creating..." : "Create Batch"}
        </button>
      </form>

      <div className="batches-table-wrap">
        <table className="batches-table">
          <thead>
            <tr>
              <th>Batch</th>
              <th>Course</th>
              <th>Instructor</th>
              <th>Timing</th>
              <th>Seats</th>
              <th>Status</th>
              <th>Action</th>
            </tr>
          </thead>

          <tbody>
            {loading ? (
              <tr>
                <td colSpan="7" className="batches-empty-row">
                  Loading batches...
                </td>
              </tr>
            ) : visibleBatches.length === 0 ? (
              <tr>
                <td colSpan="7" className="batches-empty-row">
                  No batches found. Create your first batch above.
                </td>
              </tr>
            ) : (
              visibleBatches.map((batch) => (
                <tr key={batch._id}>
                  <td>
                    <strong>{batch.name}</strong>
                  </td>

                  <td>{batch.course}</td>
                  <td>{batch.instructor || "TBA"}</td>
                  <td>{batch.timing || "TBD"}</td>
                  <td>{batch.seats || "0 / 30"}</td>

                  <td>
                    <select
                      className={`batches-status-select status-${(
                        batch.status || "Scheduled"
                      ).toLowerCase()}`}
                      value={batch.status || "Scheduled"}
                      onChange={(e) =>
                        handleStatusChange(batch._id, e.target.value)
                      }
                    >
                      <option value="Scheduled">Scheduled</option>
                      <option value="Active">Active</option>
                      <option value="Completed">Completed</option>
                    </select>
                  </td>

                  <td>
                    <button
                      type="button"
                      className="batches-delete-btn"
                      onClick={() => handleDeleteBatch(batch._id)}
                    >
                      Delete
                    </button>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
};

export default Batches;