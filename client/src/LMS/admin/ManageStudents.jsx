
import { useEffect, useMemo, useState } from "react";
import "./ManageStudents.css";

const API_URL = `${import.meta.env.VITE_API_URL || "http://localhost:5000"}/api/student-auth`;
const BATCH_API_URL = `${import.meta.env.VITE_API_URL || "http://localhost:5000"}/api/batches`;

const courses = [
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

const ManageStudents = () => {
  const [students, setStudents] = useState([]);
  const [batches, setBatches] = useState([]);

  const [search, setSearch] = useState("");
  const [courseFilter, setCourseFilter] = useState("All Courses");
  const [statusFilter, setStatusFilter] = useState("All Status");

  const [showForm, setShowForm] = useState(false);
  const [saving, setSaving] = useState(false);
  const [loading, setLoading] = useState(true);
  const [loadingBatches, setLoadingBatches] = useState(false);
  const [updatingStatus, setUpdatingStatus] = useState(null);

  const [error, setError] = useState("");
  const [credentials, setCredentials] = useState(null);

  const [formData, setFormData] = useState({
    name: "",
    email: "",
    course: "",
    batch: "",
  });

  const getHeaders = () => {
    const token = localStorage.getItem("nfskills_admin_token");

    return {
      "Content-Type": "application/json",
      Authorization: `Bearer ${token}`,
    };
  };

  const getStudentStatus = (student) => {
    return (student.status || "Active").toLowerCase();
  };

  const activeStudents = students.filter(
    (student) => getStudentStatus(student) === "active"
  ).length;

  const inactiveStudents = students.filter(
    (student) => getStudentStatus(student) === "inactive"
  ).length;

  const resetForm = () => {
    setFormData({
      name: "",
      email: "",
      course: "",
      batch: "",
    });
  };

  // Fetch Students
  const fetchStudents = async () => {
    try {
      setLoading(true);
      setError("");

      const response = await fetch(`${API_URL}/admin/students`, {
        method: "GET",
        headers: getHeaders(),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Unable to fetch students.");
      }

      setStudents(data.students || []);
    } catch (err) {
      setError(err.message || "Unable to fetch students.");
    } finally {
      setLoading(false);
    }
  };

  // Fetch Batches
  const fetchBatches = async () => {
    try {
      setLoadingBatches(true);

      const response = await fetch(BATCH_API_URL, {
        method: "GET",
        headers: getHeaders(),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Unable to fetch batches.");
      }

      setBatches(Array.isArray(data) ? data : data.batches || []);
    } catch (err) {
      setBatches([]);
      setError(err.message || "Unable to load existing batches.");
    } finally {
      setLoadingBatches(false);
    }
  };

  useEffect(() => {
    fetchStudents();
    fetchBatches();
  }, []);

  // Handle Form Changes
  const handleChange = (e) => {
    const { name, value } = e.target;

    setFormData((prev) => ({
      ...prev,
      [name]: value,
      ...(name === "course" ? { batch: "" } : {}),
    }));
  };

  const availableBatches = batches.filter((batch) => {
    return (
      !formData.course ||
      (batch.course || "").trim().toLowerCase() ===
        formData.course.trim().toLowerCase()
    );
  });

  // Create Student
  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!formData.batch) {
      setError("Please select an existing batch.");
      return;
    }

    try {
      setSaving(true);
      setError("");

      const response = await fetch(`${API_URL}/admin/create`, {
        method: "POST",
        headers: getHeaders(),
        body: JSON.stringify(formData),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Student creation failed.");
      }

      setCredentials(data.credentials || data.student || data);

      await fetchStudents();

      resetForm();
      setShowForm(false);
    } catch (err) {
      setError(err.message || "Student creation failed.");
    } finally {
      setSaving(false);
    }
  };

  // Activate / Deactivate Student
  const handleStatusChange = async (student) => {
    const id = student._id || student.id;
    const currentStatus = getStudentStatus(student);
    const newStatus =
      currentStatus === "active" ? "Inactive" : "Active";

    const action = newStatus === "Active" ? "activate" : "deactivate";

    const confirmed = window.confirm(
      `Are you sure you want to ${action} ${student.name}'s account?`
    );

    if (!confirmed) return;

    try {
      setUpdatingStatus(id);
      setError("");

      const response = await fetch(
        `${API_URL}/admin/students/${id}/status`,
        {
          method: "PATCH",
          headers: getHeaders(),
          body: JSON.stringify({ status: newStatus }),
        }
      );

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Unable to update student status.");
      }

      setStudents((prev) =>
        prev.map((item) =>
          (item._id || item.id) === id
            ? { ...item, status: data.student?.status || newStatus }
            : item
        )
      );
    } catch (err) {
      setError(err.message || "Unable to update student status.");
    } finally {
      setUpdatingStatus(null);
    }
  };

  // Delete Student
  const handleDelete = async (id) => {
    const confirmDelete = window.confirm(
      "Are you sure you want to delete this student?"
    );

    if (!confirmDelete) return;

    try {
      setError("");

      const response = await fetch(`${API_URL}/admin/students/${id}`, {
        method: "DELETE",
        headers: getHeaders(),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Unable to delete student.");
      }

      setStudents((prev) =>
        prev.filter(
          (student) => student._id !== id && student.id !== id
        )
      );
    } catch (err) {
      setError(err.message || "Unable to delete student.");
    }
  };

  // Copy Credentials
  const copyCredentials = async () => {
    if (!credentials) return;

    const username =
      credentials.username ||
      credentials.student?.username ||
      "";

    const password =
      credentials.temporaryPassword ||
      credentials.password ||
      credentials.tempPassword ||
      credentials.student?.temporaryPassword ||
      credentials.student?.password ||
      "";

    const text = `Username: ${username}\nPassword: ${password}`;

    try {
      await navigator.clipboard.writeText(text);
      alert("Student credentials copied successfully!");
    } catch {
      alert("Unable to copy credentials.");
    }
  };

  // Search and Filters
  const filteredStudents = useMemo(() => {
    return students.filter((student) => {
      const searchText = search.trim().toLowerCase();

      const matchesSearch =
        (student.name || "").toLowerCase().includes(searchText) ||
        (student.username || "").toLowerCase().includes(searchText) ||
        (student.email || "").toLowerCase().includes(searchText) ||
        (student.course || "").toLowerCase().includes(searchText) ||
        (student.batch || "").toLowerCase().includes(searchText);

      const matchesCourse =
        courseFilter === "All Courses" ||
        student.course === courseFilter;

      const matchesStatus =
        statusFilter === "All Status" ||
        getStudentStatus(student) === statusFilter.toLowerCase();

      return matchesSearch && matchesCourse && matchesStatus;
    });
  }, [students, search, courseFilter, statusFilter]);

  const clearFilters = () => {
    setSearch("");
    setCourseFilter("All Courses");
    setStatusFilter("All Status");
  };

  return (
    <div className="manage-students">

      {/* Page Header */}
      <div className="students-header">
        <div>
          <span className="students-page-label">
            STUDENT MANAGEMENT
          </span>
          <h2>Manage Students</h2>
          <p>
            Manage student accounts, courses and batches in one place.
          </p>
        </div>

        <button
          className="add-student-btn"
          onClick={() => {
            setShowForm(!showForm);
            setError("");
            if (!showForm) fetchBatches();
          }}
        >
          {showForm ? "✕ Close Form" : "+ Add New Student"}
        </button>
      </div>

      {/* Dashboard Statistics */}
      <div className="student-stats-grid">

        <div className="student-stat-card total-stat">
          <div className="student-stat-icon"><span>♙</span></div>
          <div>
            <p>Total Students</p>
            <h3>{students.length}</h3>
            <span>All registered students</span>
          </div>
        </div>

        <div className="student-stat-card active-stat">
          <div className="student-stat-icon"><span>✓</span></div>
          <div>
            <p>Active Students</p>
            <h3>{activeStudents}</h3>
            <span>Currently active accounts</span>
          </div>
        </div>

        <div className="student-stat-card inactive-stat">
          <div className="student-stat-icon"><span>Ⅱ</span></div>
          <div>
            <p>Inactive Students</p>
            <h3>{inactiveStudents}</h3>
            <span>Inactive accounts</span>
          </div>
        </div>

      </div>

      {/* Error */}
      {error && <div className="student-error">{error}</div>}

      {/* Add Student Form */}
      {showForm && (
        <form className="student-form" onSubmit={handleSubmit}>

          <div className="student-form-heading">
            <div>
              <h3>Add New Student</h3>
              <p>Enter student details and assign a course.</p>
            </div>
          </div>

          <div className="form-group">
            <label>Student Name</label>
            <input
              type="text"
              name="name"
              placeholder="Enter student name"
              value={formData.name}
              onChange={handleChange}
              required
            />
          </div>

          <div className="form-group">
            <label>Email Address</label>
            <input
              type="email"
              name="email"
              placeholder="Enter email address"
              value={formData.email}
              onChange={handleChange}
              required
            />
          </div>

          <div className="form-group">
            <label>Select Course</label>
            <select
              name="course"
              value={formData.course}
              onChange={handleChange}
              required
            >
              <option value="">Select Student Course</option>
              {courses.map((course) => (
                <option key={course} value={course}>
                  {course}
                </option>
              ))}
            </select>
          </div>

          <div className="form-group">
            <label>Select Batch</label>
            <select
              name="batch"
              value={formData.batch}
              onChange={handleChange}
              required
              disabled={!formData.course || loadingBatches}
            >
              <option value="">
                {!formData.course
                  ? "First Select Course"
                  : loadingBatches
                  ? "Loading Batches..."
                  : "Select Existing Batch"}
              </option>

              {availableBatches.map((batch) => (
                <option key={batch._id} value={batch.name}>
                  {batch.name} ({batch.course})
                </option>
              ))}
            </select>

            {!loadingBatches &&
              formData.course &&
              availableBatches.length === 0 && (
                <small>
                  No existing batches found for this course.
                  Please create a batch in Manage Batches first.
                </small>
              )}
          </div>

          <button
            type="submit"
            className="add-student-btn"
            disabled={saving || loadingBatches || !formData.batch}
          >
            {saving ? "Creating Student..." : "Create Student"}
          </button>

        </form>
      )}

      {/* Generated Credentials */}
      {credentials && (
        <div className="student-credentials">
          <h3>✓ Student Created Successfully!</h3>
          <p>Share these login details with the student.</p>

          <div className="credential-item">
            <strong>Username:</strong>
            <span>
              {credentials.username ||
                credentials.student?.username ||
                "Not provided"}
            </span>
          </div>

          <div className="credential-item">
            <strong>Temporary Password:</strong>
            <span>
              {credentials.temporaryPassword ||
                credentials.password ||
                credentials.tempPassword ||
                credentials.student?.temporaryPassword ||
                credentials.student?.password ||
                "Not provided"}
            </span>
          </div>

          <button
            type="button"
            className="copy-credentials-btn"
            onClick={copyCredentials}
          >
            Copy Login Details
          </button>

          <button
            type="button"
            className="close-credentials-btn"
            onClick={() => setCredentials(null)}
          >
            Close
          </button>
        </div>
      )}

      {/* Student Directory */}
      <div className="student-directory">

        <div className="student-directory-heading">
          <div>
            <h3>Student Directory</h3>
            <p>Search and manage all your students.</p>
          </div>

          <span className="student-result-count">
            {filteredStudents.length} Students
          </span>
        </div>

        {/* Search and Filters */}
        <div className="students-filter-bar">

          <div className="students-search">
            <input
              type="text"
              placeholder="Search name, username, email..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
          </div>

          <select
            className="student-filter-select"
            value={courseFilter}
            onChange={(e) => setCourseFilter(e.target.value)}
          >
            <option value="All Courses">All Courses</option>
            {courses.map((course) => (
              <option key={course} value={course}>
                {course}
              </option>
            ))}
          </select>

          <select
            className="student-filter-select"
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
          >
            <option value="All Status">All Status</option>
            <option value="Active">Active</option>
            <option value="Inactive">Inactive</option>
          </select>

          <button
            type="button"
            className="clear-student-filters"
            onClick={clearFilters}
          >
            Clear Filters
          </button>

        </div>

        {/* Student Table */}
        <div className="students-table-wrapper">
          <table className="students-table">

            <thead>
              <tr>
                <th>#</th>
                <th>Student Name</th>
                <th>Username</th>
                <th>Email</th>
                <th>Course</th>
                <th>Batch</th>
                <th>Status</th>
                <th>Action</th>
              </tr>
            </thead>

            <tbody>
              {loading ? (
                <tr>
                  <td colSpan="8" className="no-students">
                    Loading students...
                  </td>
                </tr>
              ) : filteredStudents.length === 0 ? (
                <tr>
                  <td colSpan="8" className="no-students">
                    <div className="empty-students">
                      <span>♙</span>
                      <strong>No Students Found</strong>
                      <p>Try changing your search or filters.</p>
                    </div>
                  </td>
                </tr>
              ) : (
                filteredStudents.map((student, index) => {
                  const studentId = student._id || student.id;
                  const isActive = getStudentStatus(student) === "active";

                  return (
                    <tr key={studentId}>
                      <td>{index + 1}</td>

                      <td>
                        <strong className="student-name-cell">
                          {student.name || "-"}
                        </strong>
                      </td>

                      <td>{student.username || "-"}</td>
                      <td>{student.email || "-"}</td>

                      <td>
                        <span className="student-course-label">
                          {student.course || "-"}
                        </span>
                      </td>

                      <td>{student.batch || "-"}</td>

                      <td>
                        <span
                          className={`student-status ${
                            !isActive ? "inactive" : ""
                          }`}
                        >
                          {isActive ? "Active" : "Inactive"}
                        </span>
                      </td>

                      <td>
                        <div className="student-action-buttons">
                          <button
                            type="button"
                            className={
                              isActive
                                ? "deactivate-student-btn"
                                : "activate-student-btn"
                            }
                            onClick={() => handleStatusChange(student)}
                            disabled={updatingStatus === studentId}
                          >
                            {updatingStatus === studentId
                              ? "Updating..."
                              : isActive
                              ? "Deactivate"
                              : "Activate"}
                          </button>

                          <button
                            type="button"
                            className="delete-student-btn"
                            onClick={() => handleDelete(studentId)}
                          >
                            Delete
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>

          </table>
        </div>

        {/* Directory Footer */}
        <div className="students-directory-footer">
          <span>
            Showing <strong>{filteredStudents.length}</strong> of{" "}
            <strong>{students.length}</strong> students
          </span>

          <button
            type="button"
            onClick={fetchStudents}
            className="refresh-students-btn"
          >
            ↻ Refresh List
          </button>
        </div>

      </div>
    </div>
  );
};

export default ManageStudents;
