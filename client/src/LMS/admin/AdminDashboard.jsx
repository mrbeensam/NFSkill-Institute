import React, { useEffect, useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";
import {
  FaBookOpen,
  FaCalendarAlt,
  FaUserGraduate,
  FaUsers,
  FaCheckCircle,
  FaTimesCircle,
  FaClock,
  FaArrowRight,
  FaSyncAlt,
  FaChartLine,
  FaSignOutAlt,
  FaBell,
} from "react-icons/fa";

import "./AdminDashboard.css";

const API_URL =
  import.meta.env.VITE_API_URL || "http://localhost:5000";

const getArray = (data, key) => {
  if (Array.isArray(data)) return data;
  if (Array.isArray(data?.[key])) return data[key];
  return [];
};

const formatDate = (value) => {
  if (!value) return "—";

  return new Date(value).toLocaleDateString("en-IN", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  });
};

const formatTime = (value) => {
  if (!value) return "";

  return new Date(value).toLocaleTimeString("en-IN", {
    hour: "2-digit",
    minute: "2-digit",
  });
};

const AdminDashboard = () => {
  const navigate = useNavigate();

  const [admin, setAdmin] = useState(null);
  const [courses, setCourses] = useState([]);
  const [batches, setBatches] = useState([]);
  const [students, setStudents] = useState([]);
  const [attendance, setAttendance] = useState(null);
  const [recentCheckIns, setRecentCheckIns] = useState([]);

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const fetchDashboardData = async () => {
    const token = localStorage.getItem("nfskills_admin_token");

    if (!token) {
      navigate("/admin-login");
      return;
    }

    setLoading(true);
    setError("");

    const headers = {
      Authorization: `Bearer ${token}`,
      "Content-Type": "application/json",
    };

    try {
      const requests = await Promise.all([
        fetch(`${API_URL}/api/courses`),
        fetch(`${API_URL}/api/batches`),
        fetch(`${API_URL}/api/student-auth/admin/students`, {
          headers,
        }),
        fetch(`${API_URL}/api/attendance/admin/overview`, {
          headers,
        }),
      ]);

      const [courseResponse, batchResponse, studentResponse, attendanceResponse] =
        requests;

      const responses = [
        courseResponse,
        batchResponse,
        studentResponse,
        attendanceResponse,
      ];

      const failedResponse = responses.find((response) => !response.ok);

      if (failedResponse) {
        if (failedResponse.status === 401 || failedResponse.status === 403) {
          localStorage.removeItem("nfskills_admin_token");
          localStorage.removeItem("nfskills_admin");
          navigate("/admin-login");
          return;
        }

        throw new Error(
          `Dashboard data could not be loaded (HTTP ${failedResponse.status}).`
        );
      }

      const [courseData, batchData, studentData, attendanceData] =
        await Promise.all(requests.map((response) => response.json()));

      setCourses(getArray(courseData, "courses"));
      setBatches(getArray(batchData, "batches"));
      setStudents(getArray(studentData, "students"));

      setAttendance(attendanceData.attendance || null);
      setRecentCheckIns(attendanceData.recentCheckIns || []);

      const savedAdmin = localStorage.getItem("nfskills_admin");

      if (savedAdmin) {
        try {
          setAdmin(JSON.parse(savedAdmin));
        } catch {
          setAdmin({ email: "Admin", role: "Administrator" });
        }
      }
    } catch (err) {
      console.error("Dashboard error:", err);
      setError(err.message || "Unable to load dashboard data.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    const token = localStorage.getItem("nfskills_admin_token");

    if (!token) {
      navigate("/admin-login");
      return;
    }

    fetchDashboardData();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [navigate]);

  const handleLogout = () => {
    localStorage.removeItem("nfskills_admin_token");
    localStorage.removeItem("nfskills_admin");
    navigate("/admin-login");
  };

  const activeStudents = useMemo(
    () =>
      students.filter(
        (student) => student.status?.toLowerCase() === "active"
      ),
    [students]
  );

  const recentStudents = useMemo(
    () =>
      [...students]
        .sort(
          (a, b) =>
            new Date(b.createdAt || 0) - new Date(a.createdAt || 0)
        )
        .slice(0, 5),
    [students]
  );

  const recentActivities = useMemo(() => {
    const studentActivities = students.map((student) => ({
      id: `student-${student._id}`,
      type: "student",
      title: "New student added",
      description: student.name || student.username || "Student",
      date: student.createdAt,
    }));

    const attendanceActivities = recentCheckIns.map((record) => ({
      id: `attendance-${record._id}`,
      type: "attendance",
      title: "Student checked in",
      description:
        record.student?.name ||
        record.student?.username ||
        "Student",
      date: record.checkIn,
    }));

    return [...studentActivities, ...attendanceActivities]
      .filter((activity) => activity.date)
      .sort(
        (a, b) =>
          new Date(b.date).getTime() - new Date(a.date).getTime()
      )
      .slice(0, 6);
  }, [students, recentCheckIns]);

  const presentCount = attendance?.present ?? 0;
  const absentCount = attendance?.absent ?? 0;
  const pendingCount = attendance?.pending ?? 0;

  const attendanceTotal =
    attendance?.totalStudents ?? 0;

  const attendancePercentage =
    attendanceTotal > 0
      ? Math.round((presentCount / attendanceTotal) * 100)
      : 0;

  return (
    <div className="admin-dashboard-page">
      <div className="admin-dashboard-wrapper">

        {/* HEADER */}
        <header className="admin-dashboard-header">
          <div className="admin-header-left">
            <span className="admin-dashboard-badge">
              NFSkills Institute
            </span>

            <h1>Dashboard Overview</h1>

            <p>
              Welcome back,{" "}
              <strong>
                {admin?.name || admin?.email || "Administrator"}
              </strong>
              . Here's what's happening at your institute.
            </p>
          </div>

          <div className="admin-header-actions">
            <button
              type="button"
              className="admin-refresh-btn"
              onClick={fetchDashboardData}
              disabled={loading}
              title="Refresh dashboard"
            >
              <FaSyncAlt className={loading ? "refresh-spinning" : ""} />
              Refresh
            </button>

            <button
              type="button"
              className="admin-logout-btn"
              onClick={handleLogout}
            >
              <FaSignOutAlt />
              Logout
            </button>
          </div>
        </header>

        {/* LOADING */}
        {loading && (
          <div className="dashboard-message">
            <div className="dashboard-loader"></div>
            <p>Loading dashboard data...</p>
          </div>
        )}

        {/* ERROR */}
        {!loading && error && (
          <div className="dashboard-error">
            <p>{error}</p>
            <button type="button" onClick={fetchDashboardData}>
              Try Again
            </button>
          </div>
        )}

        {!loading && !error && (
          <>
            {/* SUMMARY CARDS */}
            <section className="dashboard-summary-grid">

              <div className="dashboard-summary-card">
                <div className="summary-card-top">
                  <div className="summary-icon navy-icon">
                    <FaUserGraduate />
                  </div>
                  <span className="summary-card-label">
                    Total Students
                  </span>
                </div>

                <h2>{students.length}</h2>

                <p>
                  {activeStudents.length} active students
                </p>
              </div>

              <div className="dashboard-summary-card">
                <div className="summary-card-top">
                  <div className="summary-icon orange-icon">
                    <FaBookOpen />
                  </div>
                  <span className="summary-card-label">
                    Total Courses
                  </span>
                </div>

                <h2>{courses.length}</h2>

                <p>Courses available in the institute</p>
              </div>

              <div className="dashboard-summary-card">
                <div className="summary-card-top">
                  <div className="summary-icon purple-icon">
                    <FaCalendarAlt />
                  </div>
                  <span className="summary-card-label">
                    Total Batches
                  </span>
                </div>

                <h2>{batches.length}</h2>

                <p>Training batches created</p>
              </div>

              <div className="dashboard-summary-card">
                <div className="summary-card-top">
                  <div className="summary-icon green-icon">
                    <FaChartLine />
                  </div>
                  <span className="summary-card-label">
                    Today's Attendance
                  </span>
                </div>

                <h2>{attendancePercentage}%</h2>

                <p>
                  {attendance?.isHoliday
                    ? "Sunday holiday"
                    : `${presentCount} out of ${attendanceTotal} students present`}
                </p>
              </div>

            </section>

            {/* COURSE AND BATCH OVERVIEW */}
            <section className="dashboard-section">
              <div className="dashboard-section-heading">
                <div>
                  <span className="section-eyebrow">
                    ACADEMIC MANAGEMENT
                  </span>
                  <h2>Course & Batch Overview</h2>
                  <p>Overview of your institute's training programs.</p>
                </div>
              </div>

              <div className="academic-overview-grid">

                <div className="dashboard-panel">
                  <div className="panel-heading">
                    <div className="panel-heading-icon navy-icon">
                      <FaBookOpen />
                    </div>
                    <div>
                      <h3>Courses</h3>
                      <p>{courses.length} courses available</p>
                    </div>
                  </div>

                  {courses.length === 0 ? (
                    <div className="empty-dashboard-state">
                      No courses available yet.
                    </div>
                  ) : (
                    <div className="overview-list">
                      {courses.slice(0, 5).map((course) => (
                        <div
                          className="overview-list-item"
                          key={course._id}
                        >
                          <div className="overview-item-symbol">
                            <FaBookOpen />
                          </div>

                          <div className="overview-item-content">
                            <strong>
                              {course.title ||
                                course.courseName ||
                                course.name ||
                                "Untitled Course"}
                            </strong>
                            <span>
                              {course.duration || "Course program"}
                            </span>
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                </div>

                <div className="dashboard-panel">
                  <div className="panel-heading">
                    <div className="panel-heading-icon orange-icon">
                      <FaCalendarAlt />
                    </div>
                    <div>
                      <h3>Batches</h3>
                      <p>{batches.length} batches created</p>
                    </div>
                  </div>

                  {batches.length === 0 ? (
                    <div className="empty-dashboard-state">
                      No batches available yet.
                    </div>
                  ) : (
                    <div className="overview-list">
                      {batches.slice(0, 5).map((batch) => (
                        <div
                          className="overview-list-item"
                          key={batch._id}
                        >
                          <div className="overview-item-symbol orange-symbol">
                            <FaUsers />
                          </div>

                          <div className="overview-item-content">
                            <strong>
                              {batch.name ||
                                batch.batchName ||
                                batch.title ||
                                "Untitled Batch"}
                            </strong>
                            <span>
                              {batch.course || batch.courseName || "Training batch"}
                            </span>
                          </div>

                          {batch.status && (
                            <span className="overview-status">
                              {batch.status}
                            </span>
                          )}
                        </div>
                      ))}
                    </div>
                  )}
                </div>

              </div>
            </section>

            {/* ATTENDANCE OVERVIEW */}
            <section className="dashboard-section">
              <div className="dashboard-section-heading">
                <div>
                  <span className="section-eyebrow">
                    STUDENT TRACKING
                  </span>
                  <h2>Attendance Overview</h2>
                  <p>
                    {attendance?.date
                      ? `Attendance for ${formatDate(attendance.date)}`
                      : "Today's attendance summary"}
                  </p>
                </div>

                {attendance?.isHoliday && (
                  <span className="holiday-label">
                    Sunday Holiday
                  </span>
                )}
              </div>

              <div className="attendance-panel">
                <div className="attendance-stats-grid">

                  <div className="attendance-stat">
                    <div className="attendance-stat-icon present-bg">
                      <FaCheckCircle />
                    </div>
                    <div>
                      <span>Present</span>
                      <h3>{presentCount}</h3>
                    </div>
                  </div>

                  <div className="attendance-stat">
                    <div className="attendance-stat-icon absent-bg">
                      <FaTimesCircle />
                    </div>
                    <div>
                      <span>Absent</span>
                      <h3>{absentCount}</h3>
                    </div>
                  </div>

                  <div className="attendance-stat">
                    <div className="attendance-stat-icon pending-bg">
                      <FaClock />
                    </div>
                    <div>
                      <span>Pending</span>
                      <h3>{pendingCount}</h3>
                    </div>
                  </div>

                </div>

                <div className="attendance-progress-area">
                  <div className="attendance-progress-heading">
                    <strong>Today's Attendance Rate</strong>
                    <span>{attendancePercentage}%</span>
                  </div>

                  <div className="attendance-progress-track">
                    <div
                      className="attendance-progress-fill"
                      style={{ width: `${attendancePercentage}%` }}
                    />
                  </div>

                  <p>
                    {attendance?.isHoliday
                      ? "Attendance is not recorded on Sundays."
                      : `${presentCount} present out of ${attendanceTotal} active students with an assigned course.`}
                  </p>
                </div>
              </div>
            </section>

            {/* RECENT STUDENTS */}
            <section className="dashboard-section">
              <div className="dashboard-section-heading">
                <div>
                  <span className="section-eyebrow">
                    STUDENT MANAGEMENT
                  </span>
                  <h2>Recent Students</h2>
                  <p>Latest students added to NFSkills Institute.</p>
                </div>

                <button
                  type="button"
                  className="dashboard-text-link"
                  onClick={() => navigate("/admin/students")}
                >
                  Manage Students <FaArrowRight />
                </button>
              </div>

              <div className="dashboard-panel recent-students-panel">
                {recentStudents.length === 0 ? (
                  <div className="empty-dashboard-state">
                    No students have been added yet.
                  </div>
                ) : (
                  <div className="dashboard-table-wrapper">
                    <table className="dashboard-table">
                      <thead>
                        <tr>
                          <th>Student</th>
                          <th>Username</th>
                          <th>Course</th>
                          <th>Joined</th>
                          <th>Status</th>
                        </tr>
                      </thead>

                      <tbody>
                        {recentStudents.map((student) => (
                          <tr key={student._id}>
                            <td>
                              <div className="student-table-name">
                                <div className="student-avatar">
                                  {(student.name || "S")
                                    .charAt(0)
                                    .toUpperCase()}
                                </div>
                                <strong>
                                  {student.name || "Unnamed Student"}
                                </strong>
                              </div>
                            </td>

                            <td>{student.username || "—"}</td>

                            <td>
                              {student.course || "Not Assigned"}
                            </td>

                            <td>{formatDate(student.createdAt)}</td>

                            <td>
                              <span
                                className={`student-status ${
                                  student.status?.toLowerCase() === "active"
                                    ? "status-active"
                                    : "status-inactive"
                                }`}
                              >
                                {student.status || "Unknown"}
                              </span>
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                )}
              </div>
            </section>

            {/* RECENT ACTIVITY */}
            <section className="dashboard-section">
              <div className="dashboard-section-heading">
                <div>
                  <span className="section-eyebrow">
                    LATEST UPDATES
                  </span>
                  <h2>Recent Activity</h2>
                  <p>Latest student registrations and check-ins.</p>
                </div>
              </div>

              <div className="dashboard-panel activity-panel">
                {recentActivities.length === 0 ? (
                  <div className="empty-dashboard-state">
                    No recent activity available.
                  </div>
                ) : (
                  <div className="activity-list">
                    {recentActivities.map((activity) => (
                      <div
                        className="activity-item"
                        key={activity.id}
                      >
                        <div
                          className={`activity-icon ${
                            activity.type === "student"
                              ? "activity-student"
                              : "activity-attendance"
                          }`}
                        >
                          {activity.type === "student" ? (
                            <FaUserGraduate />
                          ) : (
                            <FaCheckCircle />
                          )}
                        </div>

                        <div className="activity-content">
                          <strong>{activity.title}</strong>
                          <p>{activity.description}</p>
                        </div>

                        <span className="activity-time">
                          {formatDate(activity.date)}
                          <small>{formatTime(activity.date)}</small>
                        </span>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </section>

          </>
        )}
      </div>
    </div>
  );
};

export default AdminDashboard;