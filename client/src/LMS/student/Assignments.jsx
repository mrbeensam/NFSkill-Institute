
import { useEffect, useMemo, useState } from "react";
import "./Assignments.css";

const API_URL = import.meta.env.VITE_API_URL || "http://localhost:5000";

function Assignments() {
  const [assignments, setAssignments] = useState([]);
  const [selectedCourse, setSelectedCourse] = useState("All");
  const [activeId, setActiveId] = useState(null);
  const [answer, setAnswer] = useState("");
  const [githubLink, setGithubLink] = useState("");
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  const token = localStorage.getItem("nfskills_student_token");

  const getHeaders = () => ({
    "Content-Type": "application/json",
    Authorization: `Bearer ${token}`,
  });

  const fetchAssignments = async () => {
    try {
      setLoading(true);
      setError("");

      if (!token) {
        setError("Your session has expired. Please log in again.");
        return;
      }

      const response = await fetch(`${API_URL}/api/assignments/my`, {
        headers: getHeaders(),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Unable to load assignments.");
      }

      setAssignments(data.assignments || []);
    } catch (err) {
      setError(err.message || "Something went wrong. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchAssignments();
  }, []);

  const courses = useMemo(
    () => [
      ...new Set(
        assignments.map((item) => item.course).filter(Boolean)
      ),
    ],
    [assignments]
  );

  const visibleAssignments =
    selectedCourse === "All"
      ? assignments
      : assignments.filter((item) => item.course === selectedCourse);

  const formatDate = (date) => {
    if (!date) return "Not available";

    return new Date(date).toLocaleDateString("en-IN", {
      day: "2-digit",
      month: "short",
      year: "numeric",
    });
  };

  const openSubmissionForm = (item) => {
    setActiveId(activeId === item._id ? null : item._id);
    setAnswer(item.submission?.answer || "");
    setGithubLink(item.submission?.githubLink || "");
    setError("");
    setSuccess("");
  };

  const handleSubmit = async (e, id) => {
    e.preventDefault();
    setError("");
    setSuccess("");

    if (!answer.trim() && !githubLink.trim()) {
      setError("Please enter your answer or GitHub repository link.");
      return;
    }

    if (
      githubLink.trim() &&
      !/^https:\/\/(www\.)?github\.com\/.+/i.test(githubLink.trim())
    ) {
      setError("Please enter a valid GitHub URL starting with https://github.com/");
      return;
    }

    try {
      setSubmitting(true);

      const response = await fetch(
        `${API_URL}/api/assignments/${id}/submit`,
        {
          method: "POST",
          headers: getHeaders(),
          body: JSON.stringify({
            answer: answer.trim(),
            githubLink: githubLink.trim(),
          }),
        }
      );

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Assignment submission failed.");
      }

      setSuccess("Your assignment has been submitted successfully!");
      setActiveId(null);
      setAnswer("");
      setGithubLink("");

      await fetchAssignments();
    } catch (err) {
      setError(err.message || "Unable to submit your assignment.");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="assignments-page">
      <div className="assignments-header">
        <div className="assignments-heading">
          <span className="assignments-kicker">STUDENT LEARNING PORTAL</span>
          <h2>My Assignments</h2>
          <p>View your assigned tasks, submit your work, and track feedback.</p>
        </div>

        <div className="assignments-filter">
          <label htmlFor="assignment-course">Filter by course</label>
          <select
            id="assignment-course"
            value={selectedCourse}
            onChange={(e) => setSelectedCourse(e.target.value)}
            className="assignments-select"
          >
            <option value="All">All Courses</option>
            {courses.map((course) => (
              <option key={course} value={course}>
                {course}
              </option>
            ))}
          </select>
        </div>
      </div>

      <div className="assignment-summary">
        <div className="assignment-summary-card">
          <span>Total Assignments</span>
          <strong>{assignments.length}</strong>
        </div>
        <div className="assignment-summary-card">
          <span>Submitted</span>
          <strong>
            {assignments.filter(
              (item) => item.submission?.status !== "Pending"
            ).length}
          </strong>
        </div>
        <div className="assignment-summary-card">
          <span>Pending</span>
          <strong>
            {assignments.filter(
              (item) =>
                !item.submission?.status ||
                item.submission.status === "Pending"
            ).length}
          </strong>
        </div>
      </div>

      {error && <div className="assignment-alert error">{error}</div>}
      {success && <div className="assignment-alert success">{success}</div>}

      <div className="assignments-list">
        {loading ? (
          <div className="assignment-empty">
            <div className="assignment-loader" />
            <h3>Loading assignments</h3>
            <p>Please wait while we fetch your assignments.</p>
          </div>
        ) : visibleAssignments.length === 0 ? (
          <div className="assignment-empty">
            <div className="assignment-empty-icon">📝</div>
            <h3>No Assignments Available</h3>
            <p>
              You currently have no assignments assigned to you.
              Please check again later.
            </p>
          </div>
        ) : (
          visibleAssignments.map((item) => {
            const status = item.submission?.status || "Pending";

            return (
              <div className="assignment-card" key={item._id}>
                <div className="assignment-card-top">
                  <div className="assignment-card-title">
                    <span className="assignment-label">ASSIGNMENT</span>
                    <h3>{item.title}</h3>
                    <p className="assignment-course">
                      {item.course || "General"}
                    </p>
                  </div>

                  <span
                    className={`assignment-status ${
                      status.toLowerCase()
                    }`}
                  >
                    {status}
                  </span>
                </div>

                <div className="assignment-description">
                  <h4>Assignment Details</h4>
                  <p>{item.description}</p>
                </div>

                <div className="assignment-due-date">
                  <span>Due Date</span>
                  <strong>{formatDate(item.dueDate)}</strong>
                </div>

                {item.submission?.answer && (
                  <div className="assignment-submitted-content">
                    <h4>Your Submitted Answer</h4>
                    <p>{item.submission.answer}</p>
                  </div>
                )}

                {item.submission?.githubLink && (
                  <div className="assignment-submitted-content">
                    <h4>GitHub Repository</h4>
                    <a
                      href={item.submission.githubLink}
                      target="_blank"
                      rel="noopener noreferrer"
                    >
                      View Submitted Repository
                    </a>
                  </div>
                )}

                {item.submission?.submittedAt && (
                  <p className="assignment-submitted-date">
                    Submitted on {formatDate(item.submission.submittedAt)}
                  </p>
                )}

                {status === "Reviewed" && (
                  <div className="assignment-feedback">
                    <h4>Instructor Feedback</h4>
                    <p>
                      {item.submission?.feedback ||
                        "Your assignment has been reviewed."}
                    </p>
                  </div>
                )}

                <div className="assignment-actions">
                  <button
                    type="button"
                    className="assignment-submit-btn"
                    onClick={() => openSubmissionForm(item)}
                  >
                    {status === "Pending"
                      ? "Submit Assignment"
                      : "Update Submission"}
                  </button>
                </div>

                {activeId === item._id && (
                  <form
                    className="assignment-form"
                    onSubmit={(e) => handleSubmit(e, item._id)}
                  >
                    <div className="assignment-form-heading">
                      <h4>Submit Your Work</h4>
                      <p>
                        Enter your answer, add your GitHub link, or provide
                        both.
                      </p>
                    </div>

                    <label htmlFor={`answer-${item._id}`}>
                      Written Answer
                    </label>
                    <textarea
                      id={`answer-${item._id}`}
                      rows="5"
                      placeholder="Write your assignment answer here..."
                      value={answer}
                      onChange={(e) => setAnswer(e.target.value)}
                    />

                    <label htmlFor={`github-${item._id}`}>
                      GitHub Repository Link
                    </label>
                    <input
                      id={`github-${item._id}`}
                      type="url"
                      placeholder="https://github.com/username/repository"
                      value={githubLink}
                      onChange={(e) => setGithubLink(e.target.value)}
                    />

                    <button
                      type="submit"
                      className="assignment-save-btn"
                      disabled={submitting}
                    >
                      {submitting ? "Submitting..." : "Submit Your Work"}
                    </button>
                  </form>
                )}
              </div>
            );
          })
        )}
      </div>
    </div>
  );
}

export default Assignments;
