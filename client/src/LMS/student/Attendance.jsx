
import { useCallback, useEffect, useState } from "react";
import "./Attendance.css";

const API_URL = (
  import.meta.env.VITE_API_URL || "http://localhost:5000"
).replace(/\/$/, "");

const getIndiaDate = () => {
  const parts = new Intl.DateTimeFormat("en-CA", {
    timeZone: "Asia/Kolkata",
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).formatToParts(new Date());

  const values = {};
  parts.forEach((part) => {
    values[part.type] = part.value;
  });

  return `${values.year}-${values.month}-${values.day}`;
};

const getIndiaTime = () =>
  new Intl.DateTimeFormat("en-GB", {
    timeZone: "Asia/Kolkata",
    hour: "2-digit",
    minute: "2-digit",
    hourCycle: "h23",
  }).format(new Date());

const formatDate = (date) => {
  if (!date) return "—";

  return new Date(`${date}T00:00:00Z`).toLocaleDateString(
    "en-IN",
    {
      day: "2-digit",
      month: "short",
      year: "numeric",
      timeZone: "UTC",
    }
  );
};

const formatTime = (date) => {
  if (!date) return "—";

  return new Date(date).toLocaleTimeString("en-IN", {
    timeZone: "Asia/Kolkata",
    hour: "2-digit",
    minute: "2-digit",
  });
};

function Attendance() {
  const [records, setRecords] = useState([]);
  const [course, setCourse] = useState("");

  const [statusFilter, setStatusFilter] = useState("All");

  const [loading, setLoading] = useState(true);
  const [actionLoading, setActionLoading] = useState(false);

  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  const today = getIndiaDate();

  const isSunday =
    new Date(`${today}T12:00:00Z`).getUTCDay() === 0;

  const todayRecord = records.find(
    (record) => record.date === today
  );

  const isCheckedIn = Boolean(todayRecord?.checkIn);
  const isCheckedOut = Boolean(todayRecord?.checkOut);

  const isCheckInClosed = getIndiaTime() >= "23:59";

  // LOAD ATTENDANCE FROM DATABASE

  const loadAttendance = useCallback(async (showLoader = true) => {
    try {
      if (showLoader) setLoading(true);

      setError("");

      const token = localStorage.getItem(
        "nfskills_student_token"
      );

      if (!token) {
        throw new Error("Please login again to view attendance.");
      }

      const response = await fetch(
        `${API_URL}/api/attendance/my`,
        {
          method: "GET",
          headers: {
            Authorization: `Bearer ${token}`,
          },
        }
      );

      const data = await response.json();

      if (!response.ok) {
        throw new Error(
          data.message || "Unable to load attendance."
        );
      }

      setRecords(data.records || []);
      setCourse(data.course || "");

    } catch (err) {
      setError(err.message || "Something went wrong.");
    } finally {
      if (showLoader) setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadAttendance();
  }, [loadAttendance]);

  // CHECK IN / CHECK OUT

  const handleAttendanceAction = async (action) => {
    try {
      setActionLoading(true);
      setError("");
      setSuccess("");

      const token = localStorage.getItem(
        "nfskills_student_token"
      );

      if (!token) {
        throw new Error("Please login again.");
      }

      const response = await fetch(
        `${API_URL}/api/attendance/${action}`,
        {
          method: "POST",
          headers: {
            Authorization: `Bearer ${token}`,
            "Content-Type": "application/json",
          },
        }
      );

      const data = await response.json();

      if (!response.ok) {
        throw new Error(
          data.message || "Attendance action failed."
        );
      }

      setSuccess(data.message || "Attendance updated successfully.");

      await loadAttendance(false);

    } catch (err) {
      setError(err.message || "Something went wrong.");
    } finally {
      setActionLoading(false);
    }
  };

  // STATISTICS

  const presentCount = records.filter(
    (record) => record.status === "Present"
  ).length;

  const absentCount = records.filter(
    (record) => record.status === "Absent"
  ).length;

  const totalClasses = records.length;

  const percentage = totalClasses
    ? Math.round((presentCount / totalClasses) * 100)
    : 0;

  const visibleRecords =
    statusFilter === "All"
      ? records
      : records.filter(
          (record) => record.status === statusFilter
        );

  if (loading) {
    return (
      <div className="attendance-page">
        <div className="attendance-loading">
          <div className="attendance-spinner"></div>
          <p>Loading your attendance...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="attendance-page">

      {/* PAGE HEADER */}

      <div className="attendance-header">
        <div>
          <span className="attendance-eyebrow">
            STUDENT PORTAL
          </span>

          <h2>My Attendance</h2>

          <p>
            Track your daily attendance and class participation.
          </p>
        </div>

        <div className="attendance-course-label">
          <span>ENROLLED COURSE</span>
          <strong>{course || "Not Assigned"}</strong>
        </div>
      </div>

      {/* ALERTS */}

      {error && (
        <div className="attendance-message error">
          {error}
        </div>
      )}

      {success && (
        <div className="attendance-message success">
          {success}
        </div>
      )}

      {/* STATISTICS */}

      <div className="attendance-stats">

        <div className="attendance-stat-card">
          <div className="attendance-stat-top">
            <span>Total Classes</span>
            <span className="attendance-stat-icon navy">▤</span>
          </div>
          <h3>{totalClasses}</h3>
          <p>Recorded classes</p>
        </div>

        <div className="attendance-stat-card">
          <div className="attendance-stat-top">
            <span>Present</span>
            <span className="attendance-stat-icon green">✓</span>
          </div>
          <h3 className="stat-present">{presentCount}</h3>
          <p>Classes attended</p>
        </div>

        <div className="attendance-stat-card">
          <div className="attendance-stat-top">
            <span>Absent</span>
            <span className="attendance-stat-icon red">×</span>
          </div>
          <h3 className="stat-absent">{absentCount}</h3>
          <p>Classes missed</p>
        </div>

        <div className="attendance-stat-card">
          <div className="attendance-stat-top">
            <span>Attendance</span>
            <span className="attendance-stat-icon gold">%</span>
          </div>
          <h3>{percentage}%</h3>
          <p>Overall attendance</p>
        </div>

      </div>

      {/* TODAY'S ATTENDANCE */}

      <div className="attendance-action-card">

        <div className="attendance-action-heading">
          <div>
            <span className="attendance-section-label">
              DAILY TRACKER
            </span>

            <h3>Today's Attendance</h3>

            <p>{formatDate(today)}</p>
          </div>

          <span
            className={`attendance-status ${
              isSunday
                ? "holiday"
                : isCheckedIn
                ? "present"
                : "pending"
            }`}
          >
            {isSunday
              ? "Holiday"
              : isCheckedIn
              ? "Present"
              : "Not Checked In"}
          </span>
        </div>

        {isSunday ? (
          <div className="attendance-holiday">
            Sunday is a holiday. No attendance is required today.
          </div>
        ) : (
          <>
            <div className="attendance-time-details">

              <div>
                <span>CHECK IN TIME</span>
                <strong>
                  {formatTime(todayRecord?.checkIn)}
                </strong>
              </div>

              <div>
                <span>CHECK OUT TIME</span>
                <strong>
                  {formatTime(todayRecord?.checkOut)}
                </strong>
              </div>

            </div>

            <div className="attendance-action-buttons">

              {!isCheckedIn && (
                <button
                  type="button"
                  className="attendance-checkin-btn"
                  disabled={
                    actionLoading ||
                    isCheckInClosed ||
                    !course
                  }
                  onClick={() =>
                    handleAttendanceAction("check-in")
                  }
                >
                  {actionLoading ? "Please wait..." : "Check In"}
                </button>
              )}

              {isCheckedIn && !isCheckedOut && (
                <button
                  type="button"
                  className="attendance-checkout-btn"
                  disabled={actionLoading}
                  onClick={() =>
                    handleAttendanceAction("check-out")
                  }
                >
                  {actionLoading ? "Please wait..." : "Check Out"}
                </button>
              )}

              {isCheckedOut && (
                <div className="attendance-completed">
                  ✓ Today's attendance completed.
                </div>
              )}

              {isCheckInClosed && !isCheckedIn && (
                <p className="attendance-closed-message">
                  Today's check-in time is over.
                </p>
              )}

            </div>
          </>
        )}

      </div>

      {/* ATTENDANCE HISTORY */}

      <div className="attendance-history-card">

        <div className="attendance-history-header">
          <div>
            <span className="attendance-section-label">
              ATTENDANCE RECORDS
            </span>

            <h3>Attendance History</h3>

            <p>View your daily attendance records.</p>
          </div>

          <button
            type="button"
            className="attendance-refresh-btn"
            onClick={() => loadAttendance(false)}
          >
            ↻ Refresh
          </button>
        </div>

        {/* FILTERS */}

        <div className="attendance-filters">
          {["All", "Present", "Absent"].map((tab) => (
            <button
              key={tab}
              type="button"
              className={`attendance-filter-btn ${
                statusFilter === tab ? "active" : ""
              }`}
              onClick={() => setStatusFilter(tab)}
            >
              {tab}
              {tab === "All" && (
                <span>{records.length}</span>
              )}
            </button>
          ))}
        </div>

        {/* TABLE */}

        <div className="attendance-table-wrapper">
          <table className="attendance-table">

            <thead>
              <tr>
                <th>Date</th>
                <th>Course</th>
                <th>Check In</th>
                <th>Check Out</th>
                <th>Status</th>
              </tr>
            </thead>

            <tbody>
              {visibleRecords.length === 0 ? (
                <tr>
                  <td colSpan="5" className="attendance-empty">
                    No attendance records found.
                  </td>
                </tr>
              ) : (
                visibleRecords.map((record) => (
                  <tr key={record._id}>
                    <td>{formatDate(record.date)}</td>

                    <td>{record.course || course || "—"}</td>

                    <td>{formatTime(record.checkIn)}</td>

                    <td>{formatTime(record.checkOut)}</td>

                    <td>
                      <span
                        className={`attendance-status ${
                          record.status === "Present"
                            ? "present"
                            : "absent"
                        }`}
                      >
                        {record.status}
                      </span>
                    </td>
                  </tr>
                ))
              )}
            </tbody>

          </table>
        </div>

      </div>

    </div>
  );
}

export default Attendance;
