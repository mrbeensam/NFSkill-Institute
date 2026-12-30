
import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import {
  getAssignedCourse,
  getStudentCourseProgress,
} from "../student/studentCourseUtils";
import "./StudentDashboard.css";

const API_URL = (
  import.meta.env.VITE_API_URL || "http://localhost:5000"
).replace(/\/$/, "");

const AUTH_API = `${API_URL}/api/student-auth`;
const ATTENDANCE_API = `${API_URL}/api/attendance`;

function StudentDashboard() {
  const navigate = useNavigate();

  const [student, setStudent] = useState(null);
  const [course, setCourse] = useState(null);

  const [progress, setProgress] = useState({
    completed: 0,
    total: 0,
    percentage: 0,
  });

  const [attendance, setAttendance] = useState({
    total: 0,
    present: 0,
    absent: 0,
    percentage: 0,
    loaded: false,
    error: false,
  });

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  // FETCH ATTENDANCE FROM DATABASE
  const fetchAttendanceSummary = async (token) => {
    try {
      const response = await fetch(`${ATTENDANCE_API}/my`, {
        method: "GET",
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(
          data.message || "Unable to load attendance."
        );
      }

      const records = Array.isArray(data.records)
        ? data.records
        : [];

      const present = records.filter(
        (record) => record.status === "Present"
      ).length;

      const absent = records.filter(
        (record) => record.status === "Absent"
      ).length;

      const total = records.length;

      const percentage = total
        ? Math.round((present / total) * 100)
        : 0;

      setAttendance({
        total,
        present,
        absent,
        percentage,
        loaded: true,
        error: false,
      });
    } catch (err) {
      console.error("Attendance Dashboard Error:", err);

      setAttendance({
        total: 0,
        present: 0,
        absent: 0,
        percentage: 0,
        loaded: true,
        error: true,
      });
    }
  };

  // FETCH DASHBOARD DATA
  const fetchDashboardData = async () => {
    const token = localStorage.getItem(
      "nfskills_student_token"
    );

    if (!token) {
      navigate("/login");
      return;
    }

    try {
      setLoading(true);
      setError("");

      const response = await fetch(`${AUTH_API}/me`, {
        method: "GET",
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });

      const data = await response.json();

      if (!response.ok) {
        if (
          response.status === 401 ||
          response.status === 403
        ) {
          localStorage.removeItem("nfskills_student_token");
          localStorage.removeItem("nfskills_student_user");
          navigate("/login");
          return;
        }

        throw new Error(
          data.message || "Unable to load dashboard."
        );
      }

      if (!data.student) {
        throw new Error("Student information not found.");
      }

      const currentStudent = data.student;

      const studentId = String(
        currentStudent.id ||
          currentStudent._id ||
          currentStudent.username ||
          ""
      );

      const assignedCourse = getAssignedCourse(
        currentStudent.course
      );

      const updatedStudent = {
        ...currentStudent,
        id: studentId,
      };

      setStudent(updatedStudent);
      setCourse(assignedCourse);

      localStorage.setItem(
        "nfskills_student_user",
        JSON.stringify(updatedStudent)
      );

      setProgress(
        getStudentCourseProgress(
          studentId,
          assignedCourse
        )
      );

      await fetchAttendanceSummary(token);
    } catch (err) {
      console.error("Dashboard Error:", err);

      setError(
        err.message || "Unable to load dashboard."
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchDashboardData();
  }, []);

  // REFRESH DATA WHEN RETURNING TO DASHBOARD
  useEffect(() => {
    const handleFocus = () => {
      if (student?.id && course) {
        setProgress(
          getStudentCourseProgress(student.id, course)
        );
      }

      const token = localStorage.getItem(
        "nfskills_student_token"
      );

      if (token) {
        fetchAttendanceSummary(token);
      }
    };

    window.addEventListener("focus", handleFocus);

    return () => {
      window.removeEventListener("focus", handleFocus);
    };
  }, [student, course]);

  if (loading) {
    return (
      <div className="student-dashboard">
        <h2>Loading your dashboard...</h2>
      </div>
    );
  }

  if (error) {
    return (
      <div className="student-dashboard">
        <h2>Unable to load dashboard</h2>
        <p>{error}</p>

        <button onClick={fetchDashboardData}>
          Try Again
        </button>
      </div>
    );
  }

  const enrolledCount = course ? 1 : 0;

  return (
    <div className="student-dashboard">

      {/* WELCOME SECTION */}
      <div className="dashboard-welcome">
        <div className="dashboard-welcome-text">
          <h1>
            Welcome {student?.name || "Student"}! 👋
          </h1>

          <p>
            Continue your learning journey and achieve your goals.
          </p>
        </div>

        <div className="welcome-icon">🎓</div>
      </div>

      {/* DASHBOARD STATISTICS */}
      <div className="dashboard-stats">

        {/* MY COURSES */}
        <div
          className="dashboard-card"
          onClick={() => navigate("/student/my-courses")}
          role="button"
          tabIndex={0}
          onKeyDown={(e) => {
            if (e.key === "Enter" || e.key === " ") {
              navigate("/student/my-courses");
            }
          }}
        >
          <span>📚</span>
          <h3>My Courses</h3>
          <h2>{enrolledCount}</h2>
          <p>Enrolled Courses</p>
        </div>

        {/* VIDEO LECTURES */}
        <div
          className="dashboard-card"
          onClick={() => navigate("/student/video-lectures")}
          role="button"
          tabIndex={0}
          onKeyDown={(e) => {
            if (e.key === "Enter" || e.key === " ") {
              navigate("/student/video-lectures");
            }
          }}
        >
          <span>🎥</span>
          <h3>Video Lectures</h3>
          <h2>{progress.total}</h2>
          <p>Available Lectures</p>
        </div>

        {/* ATTENDANCE */}
        <div
          className="dashboard-card"
          onClick={() => navigate("/student/attendance")}
          role="button"
          tabIndex={0}
          onKeyDown={(e) => {
            if (e.key === "Enter" || e.key === " ") {
              navigate("/student/attendance");
            }
          }}
        >
          <span>📅</span>
          <h3>Attendance</h3>

          <h2>
            {!attendance.loaded
              ? "..."
              : attendance.error
              ? "--"
              : `${attendance.percentage}%`}
          </h2>

          <p>
            {!attendance.loaded
              ? "Loading attendance..."
              : attendance.error
              ? "Unable to load attendance"
              : `${attendance.present} Present / ${attendance.total} Classes`}
          </p>
        </div>

      </div>

      {/* MY LEARNING SECTION */}
      <div className="dashboard-section">
        <h2>My Learning</h2>

        {course ? (
          <div className="empty-learning">
            <span>📖</span>

            <h3>{course.title}</h3>

            <p>
              {progress.completed} out of {progress.total} lectures completed.
            </p>

            <div className="course-progress-heading">
              <span>Course Progress</span>
              <strong>{progress.percentage}%</strong>
            </div>

            <div className="progress-track">
              <div
                className="progress-fill"
                style={{
                  width: `${progress.percentage}%`,
                }}
              />
            </div>

            <button
              className="start-learning-btn"
              onClick={() =>
                navigate("/student/my-courses")
              }
            >
              View My Course →
            </button>
          </div>
        ) : (
          <div className="empty-learning">
            <span>📖</span>
            <p>No courses assigned yet.</p>
          </div>
        )}
      </div>

      {/* ANNOUNCEMENTS */}
      <div className="dashboard-section">
        <h2>Recent Announcements</h2>

        <div className="announcement">
          <span>📢</span>
          <p>No new announcements at the moment.</p>
        </div>
      </div>

    </div>
  );
}

export default StudentDashboard;
