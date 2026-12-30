
import React, { useState, useEffect, useCallback } from "react";
import "./Enrollments.css";

const API_URL = `${import.meta.env.VITE_API_URL}/api/student-auth`;

const Enrollments = () => {
  const [students, setStudents] = useState([]);
  const [search, setSearch] = useState("");
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  const [editingId, setEditingId] = useState(null);
  const [formData, setFormData] = useState({
    name: "",
    email: "",
    course: "",
    batch: "",
  });

  const getHeaders = () => ({
    "Content-Type": "application/json",
    Authorization: `Bearer ${localStorage.getItem("nfskills_admin_token")}`,
  });

  // Fetch the same students created in Manage Students
  const fetchStudents = useCallback(async () => {
    try {
      setLoading(true);
      setError("");

      const response = await fetch(`${API_URL}/admin/students`, {
        method: "GET",
        headers: getHeaders(),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Failed to load students.");
      }

      setStudents(data.students || []);
    } catch (err) {
      setError(err.message || "Unable to load students.");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchStudents();
  }, [fetchStudents]);

  // Open edit form
  const handleEdit = (student) => {
    setEditingId(student._id);
    setFormData({
      name: student.name || "",
      email: student.email || "",
      course: student.course || "",
      batch: student.batch || "",
    });
    setError("");
    setSuccess("");
  };

  // Update existing student
  const handleUpdate = async (e) => {
    e.preventDefault();

    try {
      setSaving(true);
      setError("");
      setSuccess("");

      const response = await fetch(
        `${API_URL}/admin/students/${editingId}`,
        {
          method: "PUT",
          headers: getHeaders(),
          body: JSON.stringify(formData),
        }
      );

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Student update failed.");
      }

      setSuccess("Student details updated successfully.");
      setEditingId(null);
      setFormData({ name: "", email: "", course: "", batch: "" });

      await fetchStudents();
    } catch (err) {
      setError(err.message || "Unable to update student.");
    } finally {
      setSaving(false);
    }
  };

  // Activate or deactivate student
  const handleStatusChange = async (student) => {
    const newStatus =
      student.status === "Active" ? "Inactive" : "Active";

    const confirmed = window.confirm(
      `Are you sure you want to ${newStatus.toLowerCase()} this student?`
    );

    if (!confirmed) return;

    try {
      setError("");
      setSuccess("");

      const response = await fetch(
        `${API_URL}/admin/students/${student._id}/status`,
        {
          method: "PATCH",
          headers: getHeaders(),
          body: JSON.stringify({ status: newStatus }),
        }
      );

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Status update failed.");
      }

      setSuccess(data.message || "Student status updated successfully.");
      await fetchStudents();
    } catch (err) {
      setError(err.message || "Unable to update student status.");
    }
  };

  // Search existing students
  const filteredStudents = students.filter((student) =>
    [
      student.name,
      student.email,
      student.username,
      student.course,
      student.batch,
      student.status,
    ]
      .filter(Boolean)
      .join(" ")
      .toLowerCase()
      .includes(search.toLowerCase())
  );

  const closeEditForm = () => {
    setEditingId(null);
    setFormData({ name: "", email: "", course: "", batch: "" });
  };

  return (
    <div className="enrollments-module">
      <div className="enrollments-head">
        <div>
          <span className="enrollments-kicker">STUDENT DIRECTORY</span>
          <h2>Enrollments</h2>
          <p>View and manage students registered through Manage Students.</p>
        </div>

        <div className="enrollments-count">
          <strong>{students.length}</strong>
          <span>Total Students</span>
        </div>
      </div>

      {error && <div className="enrollments-notice error">{error}</div>}
      {success && <div className="enrollments-notice success">{success}</div>}

      {editingId && (
        <form className="enrollments-edit-form" onSubmit={handleUpdate}>
          <h3>Edit Student Details</h3>

          <div className="enrollments-form-grid">
            <input
              type="text"
              placeholder="Student Name"
              value={formData.name}
              onChange={(e) =>
                setFormData({ ...formData, name: e.target.value })
              }
              required
            />

            <input
              type="email"
              placeholder="Email Address"
              value={formData.email}
              onChange={(e) =>
                setFormData({ ...formData, email: e.target.value })
              }
            />

            <input
              type="text"
              placeholder="Course"
              value={formData.course}
              onChange={(e) =>
                setFormData({ ...formData, course: e.target.value })
              }
              required
            />

            <input
              type="text"
              placeholder="Batch"
              value={formData.batch}
              onChange={(e) =>
                setFormData({ ...formData, batch: e.target.value })
              }
              required
            />
          </div>

          <div className="enrollments-form-actions">
            <button type="submit" disabled={saving}>
              {saving ? "Saving..." : "Update Student"}
            </button>
            <button type="button" className="cancel-btn" onClick={closeEditForm}>
              Cancel
            </button>
          </div>
        </form>
      )}

      <div className="enrollments-toolbar">
        <input
          className="enrollments-search-input"
          type="text"
          placeholder="Search by name, email, username, course or batch..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
        />

        <button
          type="button"
          className="enrollments-refresh-btn"
          onClick={fetchStudents}
          disabled={loading}
        >
          {loading ? "Loading..." : "Refresh"}
        </button>
      </div>

      <div className="enrollments-table-wrap">
        <table className="enrollments-table">
          <thead>
            <tr>
              <th>Name</th>
              <th>Email</th>
              <th>Username</th>
              <th>Course</th>
              <th>Batch</th>
              <th>Status</th>
              <th>Actions</th>
            </tr>
          </thead>

          <tbody>
            {loading ? (
              <tr>
                <td colSpan="7" className="enrollments-empty-row">
                  Loading students...
                </td>
              </tr>
            ) : filteredStudents.length > 0 ? (
              filteredStudents.map((student) => (
                <tr key={student._id}>
                  <td>
                    <strong className="enroll-student-name">
                      {student.name || "-"}
                    </strong>
                  </td>
                  <td>{student.email || "-"}</td>
                  <td>{student.username || "-"}</td>
                  <td>{student.course || "-"}</td>
                  <td>{student.batch || "-"}</td>
                  <td>
                    <span
                      className={`enroll-pill ${
                        student.status === "Active"
                          ? "status-approved"
                          : "status-rejected"
                      }`}
                    >
                      {student.status || "Inactive"}
                    </span>
                  </td>
                  <td className="enroll-actions-cell">
                    <button
                      type="button"
                      className="enroll-mini-btn"
                      onClick={() => handleEdit(student)}
                    >
                      Edit
                    </button>

                    <button
                      type="button"
                      className={`enroll-mini-btn ${
                        student.status === "Active" ? "danger" : ""
                      }`}
                      onClick={() => handleStatusChange(student)}
                    >
                      {student.status === "Active" ? "Deactivate" : "Activate"}
                    </button>
                  </td>
                </tr>
              ))
            ) : (
              <tr>
                <td colSpan="7" className="enrollments-empty-row">
                  {search
                    ? "No students match your search."
                    : "No students have been added yet. Add students from Manage Students."}
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>

      <div className="enrollments-footer">
        Showing {filteredStudents.length} of {students.length} students
      </div>
    </div>
  );
};

export default Enrollments;
