
import React, { useEffect, useRef, useState } from "react";
import "./Assignments.css";

const API_URL = import.meta.env.VITE_API_URL || "http://localhost:5000";

const initialForm = {
  title: "",
  description: "",
  dueDate: "",
  studentId: "",
};

const formatDate = (date) => {
  if (!date) return "Not available";

  return new Date(date).toLocaleDateString("en-IN", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  });
};

const getDateInputValue = (date) => {
  if (!date) return "";

  const parsed = new Date(date);
  const year = parsed.getFullYear();
  const month = String(parsed.getMonth() + 1).padStart(2, "0");
  const day = String(parsed.getDate()).padStart(2, "0");

  return `${year}-${month}-${day}`;
};

const Assignments = () => {
  const [students, setStudents] = useState([]);
  const [assignments, setAssignments] = useState([]);
  const [formData, setFormData] = useState(initialForm);
  const [editingId, setEditingId] = useState(null);
  const [search, setSearch] = useState("");
  const [notice, setNotice] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [activeSubmission, setActiveSubmission] = useState(null);
  const [feedback, setFeedback] = useState("");

  const submissionPanelRef = useRef(null);

  const getHeaders = () => ({
    "Content-Type": "application/json",
    Authorization: `Bearer ${localStorage.getItem("nfskills_admin_token")}`,
  });

  // Fetch students and assignments
  const fetchData = async () => {
    try {
      setLoading(true);
      setError("");

      const [studentsResponse, assignmentsResponse] = await Promise.all([
        fetch(`${API_URL}/api/student-auth/admin/students`, {
          headers: getHeaders(),
        }),
        fetch(`${API_URL}/api/assignments/admin/all`, {
          headers: getHeaders(),
        }),
      ]);

      const studentsData = await studentsResponse.json();
      const assignmentsData = await assignmentsResponse.json();

      if (!studentsResponse.ok) {
        throw new Error(studentsData.message || "Unable to fetch students.");
      }

      if (!assignmentsResponse.ok) {
        throw new Error(
          assignmentsData.message || "Unable to fetch assignments."
        );
      }

      setStudents(
        (studentsData.students || []).filter(
          (student) => student.status === "Active"
        )
      );

      setAssignments(assignmentsData.assignments || []);
    } catch (err) {
      setError(err.message || "Unable to load assignment data.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  // Automatically scroll to submission after clicking View Submission
  useEffect(() => {
    if (activeSubmission && submissionPanelRef.current) {
      submissionPanelRef.current.scrollIntoView({
        behavior: "smooth",
        block: "start",
      });
    }
  }, [activeSubmission]);

  // Form handling
  const handleChange = (e) => {
    const { name, value } = e.target;

    setFormData((prev) => ({
      ...prev,
      [name]: value,
    }));
  };

  const resetForm = () => {
    setEditingId(null);
    setFormData(initialForm);
  };

  // Create / Update assignment
  const handleSubmit = async (e) => {
    e.preventDefault();

    setNotice("");
    setError("");

    if (
      !formData.title.trim() ||
      !formData.description.trim() ||
      !formData.dueDate ||
      (!editingId && !formData.studentId)
    ) {
      setError("Please fill in all required fields.");
      return;
    }

    try {
      setSaving(true);

      const payload = {
        title: formData.title.trim(),
        description: formData.description.trim(),
        dueDate: new Date(`${formData.dueDate}T23:59:59`).toISOString(),
      };

      const url = editingId
        ? `${API_URL}/api/assignments/admin/${editingId}`
        : `${API_URL}/api/assignments/admin/create`;

      const response = await fetch(url, {
        method: editingId ? "PUT" : "POST",
        headers: getHeaders(),
        body: JSON.stringify(
          editingId
            ? payload
            : { ...payload, studentId: formData.studentId }
        ),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Unable to save assignment.");
      }

      setNotice(data.message || "Assignment saved successfully.");
      resetForm();
      await fetchData();
    } catch (err) {
      setError(err.message || "Unable to save assignment.");
    } finally {
      setSaving(false);
    }
  };

  // Edit assignment
  const handleEdit = (item) => {
    setEditingId(item._id);

    setFormData({
      title: item.title,
      description: item.description,
      dueDate: getDateInputValue(item.dueDate),
      studentId: "",
    });

    setNotice("");
    setError("");

    window.scrollTo({
      top: 0,
      behavior: "smooth",
    });
  };

  // Delete assignment
  const handleDelete = async (id) => {
    const confirmed = window.confirm(
      "Are you sure you want to delete this assignment and its submission?"
    );

    if (!confirmed) return;

    try {
      setNotice("");
      setError("");

      const response = await fetch(
        `${API_URL}/api/assignments/admin/${id}`,
        {
          method: "DELETE",
          headers: getHeaders(),
        }
      );

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Unable to delete assignment.");
      }

      if (activeSubmission === id) {
        setActiveSubmission(null);
        setFeedback("");
      }

      setNotice(data.message);
      await fetchData();
    } catch (err) {
      setError(err.message || "Unable to delete assignment.");
    }
  };

  // Review submission
  const handleReview = async (id) => {
    try {
      setNotice("");
      setError("");

      const response = await fetch(
        `${API_URL}/api/assignments/admin/${id}/review`,
        {
          method: "PATCH",
          headers: getHeaders(),
          body: JSON.stringify({ feedback }),
        }
      );

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Unable to review submission.");
      }

      setNotice(data.message);
      setActiveSubmission(null);
      setFeedback("");

      await fetchData();
    } catch (err) {
      setError(err.message || "Unable to review submission.");
    }
  };

  // Search
  const filteredAssignments = assignments.filter((item) => {
    const query = search.trim().toLowerCase();

    if (!query) return true;

    return (
      item.title?.toLowerCase().includes(query) ||
      item.student?.name?.toLowerCase().includes(query) ||
      item.student?.username?.toLowerCase().includes(query) ||
      item.course?.toLowerCase().includes(query) ||
      item.batch?.toLowerCase().includes(query)
    );
  });

  const selectedAssignment = assignments.find(
    (item) => item._id === activeSubmission
  );

  return (
    <div className="admin-module assignments-admin">
      <div className="admin-module-head">
        <div>
          <span className="admin-module-kicker">NFskills Student Work</span>
          <h2>Assignments Management</h2>
        </div>

        <input
          type="text"
          className="admin-search-input"
          placeholder="Search assignment or student..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
        />
      </div>

      {notice && <div className="admin-module-notice">{notice}</div>}
      {error && <div className="assignment-error">{error}</div>}

      {/* CREATE / EDIT FORM */}
      <form className="assignment-admin-form" onSubmit={handleSubmit}>
        <h3>{editingId ? "Edit Assignment" : "Create New Assignment"}</h3>

        <input
          type="text"
          name="title"
          placeholder="Assignment title"
          value={formData.title}
          onChange={handleChange}
          required
        />

        <textarea
          name="description"
          placeholder="Enter assignment instructions / description..."
          value={formData.description}
          onChange={handleChange}
          rows="4"
          required
        />

        <div className="assignment-form-row">
          <div>
            <label>Due Date</label>
            <input
              type="date"
              name="dueDate"
              value={formData.dueDate}
              onChange={handleChange}
              required
            />
          </div>

          {!editingId && (
            <div>
              <label>Assign To Student</label>
              <select
                name="studentId"
                value={formData.studentId}
                onChange={handleChange}
                required
              >
                <option value="">Select Student</option>

                {students.map((student) => (
                  <option key={student._id} value={student._id}>
                    {student.name} ({student.username}) - {student.course}
                  </option>
                ))}
              </select>
            </div>
          )}
        </div>

        <div className="assignment-form-actions">
          <button
            type="submit"
            className="admin-primary-btn"
            disabled={saving}
          >
            {saving
              ? "Saving..."
              : editingId
                ? "Update Assignment"
                : "Create Assignment"}
          </button>

          {editingId && (
            <button
              type="button"
              className="admin-ghost-btn"
              onClick={resetForm}
            >
              Cancel
            </button>
          )}
        </div>
      </form>

      {/* ASSIGNMENTS TABLE */}
      <div className="assignment-list-heading">
        <h3>All Assignments</h3>
        <span>{assignments.length} Total</span>
      </div>

      <div className="admin-table-wrap">
        <table className="admin-table">
          <thead>
            <tr>
              <th>Assignment</th>
              <th>Student</th>
              <th>Course / Batch</th>
              <th>Due Date</th>
              <th>Submission</th>
              <th>Actions</th>
            </tr>
          </thead>

          <tbody>
            {loading ? (
              <tr>
                <td colSpan="6" className="admin-empty-row">
                  Loading assignments...
                </td>
              </tr>
            ) : filteredAssignments.length === 0 ? (
              <tr>
                <td colSpan="6" className="admin-empty-row">
                  No assignments found.
                </td>
              </tr>
            ) : (
              filteredAssignments.map((item) => (
                <tr key={item._id}>
                  <td>
                    <strong>{item.title}</strong>
                  </td>

                  <td>
                    {item.student?.name || "Student unavailable"}
                    <br />
                    <small>{item.student?.username || ""}</small>
                  </td>

                  <td>
                    {item.course || "-"}
                    <br />
                    <small>{item.batch || ""}</small>
                  </td>

                  <td>{formatDate(item.dueDate)}</td>

                  <td>
                    <span
                      className={`assignment-status-badge ${
                        item.submission?.status?.toLowerCase() || "pending"
                      }`}
                    >
                      {item.submission?.status || "Pending"}
                    </span>

                    {item.submission?.submittedAt && (
                      <small className="assignment-submitted-date">
                        {formatDate(item.submission.submittedAt)}
                      </small>
                    )}
                  </td>

                  <td className="admin-actions-cell">
                    {item.submission?.status !== "Pending" &&
                      item.submission?.status && (
                        <button
                          type="button"
                          className="admin-mini-btn"
                          onClick={() => {
                            setFeedback(item.submission?.feedback || "");
                            setActiveSubmission(
                              activeSubmission === item._id ? null : item._id
                            );
                          }}
                        >
                          {activeSubmission === item._id
                            ? "Hide Submission"
                            : "View Submission"}
                        </button>
                      )}

                    <button
                      type="button"
                      className="admin-mini-btn"
                      onClick={() => handleEdit(item)}
                    >
                      Edit
                    </button>

                    <button
                      type="button"
                      className="admin-mini-btn danger"
                      onClick={() => handleDelete(item._id)}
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

      {/* SUBMISSION DETAILS */}
      {selectedAssignment && (
        <section
          className="assignment-submission-panel"
          ref={submissionPanelRef}
        >
          <div className="assignment-submission-header">
            <div>
              <span className="assignment-submission-label">
                Student Submission
              </span>

              <h3>{selectedAssignment.title}</h3>

              <p>
                Student: <strong>{selectedAssignment.student?.name || "Student"}</strong>
              </p>
            </div>

            <button
              type="button"
              className="assignment-close-btn"
              onClick={() => {
                setActiveSubmission(null);
                setFeedback("");
              }}
            >
              Close
            </button>
          </div>

          <div className="assignment-submission-cards">
            <div className="assignment-detail-card">
              <span className="assignment-card-label">Written Answer</span>
              <p>
                {selectedAssignment.submission?.answer ||
                  "No written answer provided."}
              </p>
            </div>

            <div className="assignment-detail-card">
              <span className="assignment-card-label">
                GitHub Repository
              </span>

              {selectedAssignment.submission?.githubLink ? (
                <a
                  href={selectedAssignment.submission.githubLink}
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  Open GitHub Repository
                  <span className="assignment-github-url">
                    {selectedAssignment.submission.githubLink}
                  </span>
                </a>
              ) : (
                <p>No GitHub link provided.</p>
              )}
            </div>
          </div>

          <div className="assignment-submission-meta">
            <span>Submitted on</span>
            <strong>
              {formatDate(selectedAssignment.submission?.submittedAt)}
            </strong>
          </div>

          <div className="assignment-review-card">
            <div className="assignment-review-heading">
              <span className="assignment-review-icon">✦</span>
              <div>
                <h4>Admin Feedback</h4>
                <p>Share your review with the student.</p>
              </div>
            </div>

            <textarea
              rows="3"
              placeholder="Write your feedback here..."
              value={feedback}
              onChange={(e) => setFeedback(e.target.value)}
            />

            <div className="assignment-review-actions">
              <button
                type="button"
                className="assignment-save-feedback-btn"
                onClick={() => handleReview(selectedAssignment._id)}
              >
                Mark as Reviewed & Save Feedback
              </button>
            </div>
          </div>
        </section>
      )}
    </div>
  );
};

export default Assignments;
