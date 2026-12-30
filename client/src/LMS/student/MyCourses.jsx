import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import {
  getAssignedCourse,
  getStudentCourseProgress,
} from "./studentCourseUtils";
import "./MyCourses.css";

const AUTH_API = `${import.meta.env.VITE_API_URL}/api/student-auth`;

function MyCourses() {
  const navigate = useNavigate();

  const [student, setStudent] = useState(null);
  const [course, setCourse] = useState(null);
  const [progress, setProgress] = useState({
    completed: 0,
    total: 0,
    percentage: 0,
  });

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const fetchStudentCourse = async () => {
    const token = localStorage.getItem("nfskills_student_token");

    if (!token) {
      navigate("/login");
      return;
    }

    try {
      setLoading(true);
      setError("");

      const response = await fetch(`${AUTH_API}/me`, {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });

      const data = await response.json();

      if (!response.ok) {
        if (response.status === 401 || response.status === 403) {
          localStorage.removeItem("nfskills_student_token");
          localStorage.removeItem("nfskills_student_user");
          navigate("/login");
          return;
        }

        throw new Error(data.message || "Unable to load courses.");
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

      const assignedCourse = getAssignedCourse(currentStudent.course);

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
        getStudentCourseProgress(studentId, assignedCourse)
      );
    } catch (err) {
      console.error("My Courses Error:", err);
      setError(err.message || "Something went wrong.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchStudentCourse();
  }, []);

  // Refresh progress when returning to this page
  useEffect(() => {
    const handleFocus = () => {
      if (student?.id && course) {
        setProgress(
          getStudentCourseProgress(student.id, course)
        );
      }
    };

    window.addEventListener("focus", handleFocus);

    return () => {
      window.removeEventListener("focus", handleFocus);
    };
  }, [student, course]);

  const handleStartLearning = () => {
    navigate(`/student/video-lectures?course=${course.id}`);
  };

  if (loading) {
    return (
      <div className="my-courses">
        <h2>Loading your courses...</h2>
      </div>
    );
  }

  if (error) {
    return (
      <div className="my-courses">
        <h2>Unable to load courses</h2>
        <p>{error}</p>
        <button onClick={fetchStudentCourse}>Try Again</button>
      </div>
    );
  }

  const enrolledCount = course ? 1 : 0;
  const completedCount =
    progress.total > 0 && progress.percentage === 100 ? 1 : 0;

  const inProgressCount =
    progress.completed > 0 && progress.percentage < 100 ? 1 : 0;

  return (
    <div className="my-courses">
      <div className="courses-heading">
        <div>
          <h1>My Courses 📚</h1>
          <p>
            Welcome {student?.name || "Student"}!
            Continue your learning journey.
          </p>
        </div>

        <div className="total-courses">
          <span>{enrolledCount}</span>
          <p>Enrolled Courses</p>
        </div>
      </div>

      <div className="courses-summary">
        <div className="summary-card">
          <span>📚</span>
          <div>
            <h3>{enrolledCount}</h3>
            <p>Total Courses</p>
          </div>
        </div>

        <div className="summary-card">
          <span>🎯</span>
          <div>
            <h3>{inProgressCount}</h3>
            <p>In Progress</p>
          </div>
        </div>

        <div className="summary-card">
          <span>🏆</span>
          <div>
            <h3>{completedCount}</h3>
            <p>Completed</p>
          </div>
        </div>
      </div>

      <div className="enrolled-heading">
        <h2>Enrolled Courses</h2>
        <p>Continue where you left off.</p>
      </div>

      {course ? (
        <div className="course-grid">
          <div className="my-course-card">
            {course.image && (
              <div className="my-course-image">
                <img
                  src={course.image}
                  alt={course.title}
                  onError={(e) => {
                    e.currentTarget.style.display = "none";
                  }}
                />
                <span>{course.category}</span>
              </div>
            )}

            <div className="my-course-content">
              <h3>{course.title}</h3>

              <p className="course-description">
                {course.description}
              </p>

              <div className="course-meta">
                <span>🕒 {course.duration}</span>
                <span>🎥 {progress.total} Lectures</span>
              </div>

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

              <p>
                {progress.completed} of {progress.total} lectures completed
              </p>

              <button
                className="start-learning-btn"
                onClick={handleStartLearning}
              >
                {progress.percentage === 100
                  ? "View Course"
                  : progress.completed > 0
                  ? "Continue Learning"
                  : "Start Learning"}
                →
              </button>
            </div>
          </div>
        </div>
      ) : (
        <div className="no-courses">
          <h3>No Course Assigned</h3>
          <p>
            Your course has not been assigned yet.
            Please contact your institute administrator.
          </p>
        </div>
      )}
    </div>
  );
}

export default MyCourses;