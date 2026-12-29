
import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import "./MyCourses.css";

const AUTH_API = `${import.meta.env.VITE_API_URL}/api/student-auth`;

const coursesData = [
  {
    id: 1,
    title: "Full Stack Development",
    category: "Web Development",
    description:
      "Learn HTML, CSS, JavaScript, React, Node.js and MongoDB.",
    image: "/images/Full-stack.webp",
    progress: 35,
    duration: "6 Months",
    lessons: 45,
  },
  {
    id: 2,
    title: "AWS Cloud Computing",
    category: "Cloud Computing",
    description:
      "Understand cloud computing, IAM, EC2, S3, and essential AWS services.",
    image: "/images/aws.webp",
    progress: 60,
    duration: "3 Months",
    lessons: 30,
  },
  {
    id: 3,
    title: "Microsoft Azure Cloud",
    category: "Cloud Computing",
    description:
      "Build hands-on skills in Azure virtual networks, storage, identity, and deployments.",
    image: "/images/Azure.webp",
    progress: 0,
    duration: "3 Months",
    lessons: 28,
  },
  {
    id: 4,
    title: "Cybersecurity Fundamentals",
    category: "Security",
    description:
      "Cover threat analysis, network defense, access controls, and certification prep.",
    image: "/images/cybernf.webp",
    progress: 0,
    duration: "4 Months",
    lessons: 36,
  },
];

function MyCourses() {
  const navigate = useNavigate();

  const [student, setStudent] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    const fetchStudentCourse = async () => {
      const token = localStorage.getItem("nfskills_student_token");

      if (!token) {
        navigate("/login");
        return;
      }

      try {
        const response = await fetch(`${AUTH_API}/me`, {
          method: "GET",
          headers: {
            Authorization: `Bearer ${token}`,
          },
        });

        const data = await response.json();

        if (!response.ok) {
          throw new Error(data.message || "Unable to load your course.");
        }

        if (!data.student) {
          throw new Error("Student information not found.");
        }

        setStudent(data.student);

        localStorage.setItem(
          "nfskills_student_user",
          JSON.stringify(data.student)
        );
      } catch (err) {
        console.error("Fetch Student Course Error:", err);
        setError(err.message || "Something went wrong.");
      } finally {
        setLoading(false);
      }
    };

    fetchStudentCourse();
  }, [navigate]);

  // Show only the course assigned by Admin
  const assignedCourses = student?.course
    ? coursesData.filter(
        (course) =>
          course.title.trim().toLowerCase() ===
          student.course.trim().toLowerCase()
      )
    : [];

  const inProgress = assignedCourses.filter(
    (course) => course.progress > 0 && course.progress < 100
  ).length;

  const completed = assignedCourses.filter(
    (course) => course.progress === 100
  ).length;

  const handleStartLearning = (course) => {
    navigate(`/student/video-lectures?course=${course.id}`);
  };

  if (loading) {
    return (
      <div className="my-courses">
        <h2>Loading your courses...</h2>
        <p>Please wait while we fetch your assigned course.</p>
      </div>
    );
  }

  if (error) {
    return (
      <div className="my-courses">
        <h2>Unable to load courses</h2>
        <p>{error}</p>
        <button onClick={() => window.location.reload()}>
          Try Again
        </button>
      </div>
    );
  }

  return (
    <div className="my-courses">
      {/* Header */}
      <div className="courses-heading">
        <div>
          <h1>My Courses 📚</h1>
          <p>
            Welcome {student?.name || "Student"}! Continue your learning journey.
          </p>
        </div>

        <div className="total-courses">
          <span>{assignedCourses.length}</span>
          <p>Enrolled Courses</p>
        </div>
      </div>

      {/* Summary */}
      <div className="courses-summary">
        <div className="summary-card">
          <span>📚</span>
          <div>
            <h3>{assignedCourses.length}</h3>
            <p>Total Courses</p>
          </div>
        </div>

        <div className="summary-card">
          <span>🎯</span>
          <div>
            <h3>{inProgress}</h3>
            <p>In Progress</p>
          </div>
        </div>

        <div className="summary-card">
          <span>🏆</span>
          <div>
            <h3>{completed}</h3>
            <p>Completed</p>
          </div>
        </div>
      </div>

      {/* Enrolled Courses */}
      <div className="enrolled-heading">
        <h2>Enrolled Courses</h2>
        <p>Continue where you left off.</p>
      </div>

      {/* Assigned Course Cards */}
      {assignedCourses.length > 0 ? (
        <div className="course-grid">
          {assignedCourses.map((course) => (
            <div className="my-course-card" key={course.id}>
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

              <div className="my-course-content">
                <h3>{course.title}</h3>

                <p className="course-description">
                  {course.description}
                </p>

                <div className="course-meta">
                  <span>🕒 {course.duration}</span>
                  <span>🎥 {course.lessons} Lessons</span>
                </div>

                <div className="course-progress-heading">
                  <span>Course Progress</span>
                  <strong>{course.progress}%</strong>
                </div>

                <div className="progress-track">
                  <div
                    className="progress-fill"
                    style={{ width: `${course.progress}%` }}
                  />
                </div>

                <button
                  className="start-learning-btn"
                  onClick={() => handleStartLearning(course)}
                >
                  {course.progress === 0
                    ? "Start Learning"
                    : course.progress === 100
                    ? "View Course"
                    : "Continue Learning"}
                  →
                </button>
              </div>
            </div>
          ))}
        </div>
      ) : (
        <div className="no-courses">
          <h3>No Course Assigned</h3>
          <p>
            Your course has not been assigned yet, or the assigned course
            is not available. Please contact your institute administrator.
          </p>
        </div>
      )}
    </div>
  );
}

export default MyCourses;
