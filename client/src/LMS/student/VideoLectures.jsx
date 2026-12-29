
import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import "./VideoLectures.css";

const AUTH_API = `${import.meta.env.VITE_API_URL}/api/student-auth`;

// =====================================================
// COURSE-WISE VIDEO LIBRARY
// Public YouTube educational videos and playlists
// =====================================================

const courseLibrary = [
  {
    id: "fullstack",
    title: "Full Stack Development",
    aliases: ["full stack developer", "full stack development", "fullstack", "mern stack"],
    category: "Web Development",
    lectures: [
      {
        id: "fs-1",
        title: "HTML, CSS and JavaScript Full Course",
        duration: "Full Course",
        youtubeUrl: "https://www.youtube.com/watch?v=zJSY8tbf_ys",
      },
      {
        id: "fs-2",
        title: "React JS Full Course",
        duration: "Full Course",
        youtubeUrl: "https://www.youtube.com/watch?v=CgkZ7MvWUAA",
      },
      {
        id: "fs-3",
        title: "Complete Full Stack Development Playlist",
        duration: "Playlist",
        youtubeUrl: "https://www.youtube.com/playlist?list=PLwoh6bBAszPrES-EOajos_E9gvRbL27wz",
      },
    ],
  },
  {
    id: "aws",
    title: "AWS Cloud Computing",
    aliases: ["aws", "aws cloud", "aws cloud computing", "amazon web services"],
    category: "Cloud Computing",
    lectures: [
      {
        id: "aws-1",
        title: "AWS Tutorial for Beginners",
        duration: "Full Course",
        youtubeUrl: "https://www.youtube.com/watch?v=Nzv-tzU-UAw",
      },
      {
        id: "aws-2",
        title: "AWS Cloud Practitioner Full Course",
        duration: "Full Course",
        youtubeUrl: "https://www.youtube.com/watch?v=NhDYbskXRgc",
      },
      {
        id: "aws-3",
        title: "AWS Tutorials for Beginners - Hindi",
        duration: "Playlist",
        youtubeUrl: "https://www.youtube.com/playlist?list=PL0tP8lerTbX3mKdZYfJwXcKf6SOfmQcgl",
      },
    ],
  },
  {
    id: "azure",
    title: "Microsoft Azure Cloud",
    aliases: ["azure", "microsoft azure", "microsoft azure cloud", "azure cloud"],
    category: "Cloud Computing",
    lectures: [
      {
        id: "az-1",
        title: "Microsoft Azure Fundamentals AZ-900",
        duration: "Full Course",
        youtubeUrl: "https://www.youtube.com/watch?v=NPEsD6n9A_I",
      },
      {
        id: "az-2",
        title: "Azure Administrator AZ-104",
        duration: "Full Course",
        youtubeUrl: "https://www.youtube.com/watch?v=10PbGbTUSAg",
      },
      {
        id: "az-3",
        title: "Azure Networking and Virtual Networks",
        duration: "Full Course",
        youtubeUrl: "https://www.youtube.com/watch?v=DFdOi0QVso4",
      },
    ],
  },
  {
    id: "cybersecurity",
    title: "Cybersecurity Fundamentals",
    aliases: ["cybersecurity", "cyber security", "cybersecurity fundamentals", "ethical hacking"],
    category: "Security",
    lectures: [
      {
        id: "sec-1",
        title: "Introduction to Cybersecurity",
        duration: "Full Course",
        youtubeUrl: "https://www.youtube.com/watch?v=U_P23SqJaDc",
      },
      {
        id: "sec-2",
        title: "Ethical Hacking Full Course",
        duration: "Playlist",
        youtubeUrl: "https://www.youtube.com/playlist?list=PLWKjhJtqVAbnklGh3FNRLECx_2D_vK3mu",
      },
      {
        id: "sec-3",
        title: "Cybersecurity Fundamentals",
        duration: "Full Course",
        youtubeUrl: "https://www.youtube.com/watch?v=9HOpanT0GRs",
      },
    ],
  },
  {
    id: "digitalmarketing",
    title: "Digital Marketing",
    aliases: ["digital marketing", "digital marketing course", "online marketing"],
    category: "Marketing",
    lectures: [
      {
        id: "dm-1",
        title: "Digital Marketing Full Course in Hindi",
        duration: "Playlist",
        youtubeUrl: "https://www.youtube.com/playlist?list=PLXwTOG3-tRwiJmAyVJ47SVvv-dUIy2S0I",
      },
      {
        id: "dm-2",
        title: "Digital Marketing Full Course",
        duration: "Playlist",
        youtubeUrl: "https://www.youtube.com/playlist?list=PL9ooVrP1hQOH-nMMFeSG-DFwyATtUg4YA",
      },
    ],
  },
  {
    id: "english",
    title: "English Speaking",
    aliases: ["english speaking", "spoken english", "english communication", "english speaking course"],
    category: "Communication Skills",
    lectures: [
      {
        id: "eng-1",
        title: "English Speaking Course - Day 1",
        duration: "40 Minutes",
        youtubeUrl: "https://www.youtube.com/watch?v=xTLK0iHLxFs",
      },
      {
        id: "eng-2",
        title: "90 Days English Speaking Course",
        duration: "Playlist",
        youtubeUrl: "https://www.youtube.com/playlist?list=PLsXdBvuJ5ox7U8HipGaQoS95fFcIhKRRSL",
      },
      {
        id: "eng-3",
        title: "English Speaking Practice",
        duration: "Video",
        youtubeUrl: "https://www.youtube.com/@SpokenEnglishGuru",
      },
    ],
  },
  {
    id: "itinfrapro",
    title: "IT Infra Pro",
    aliases: ["it infra pro", "it infrastructure", "infrastructure", "it infrastructure pro"],
    category: "IT Infrastructure",
    lectures: [
      {
        id: "it-1",
        title: "Introduction to IT Infrastructure",
        duration: "30 Minutes",
        youtubeUrl: "https://www.youtube.com/watch?v=V6zJi8CU7Tk",
      },
      {
        id: "it-2",
        title: "IT Infrastructure Fundamentals",
        duration: "30 Minutes",
        youtubeUrl: "https://www.youtube.com/watch?v=Ix8NwzTxEuQ",
      },
      {
        id: "it-3",
        title: "Networking Fundamentals",
        duration: "Playlist",
        youtubeUrl: "https://www.youtube.com/playlist?list=PLT98CRl2KxKHKd_tH3ssq0HPrThx2hESW",
      },
    ],
  },
  {
    id: "linux",
    title: "Linux",
    aliases: ["linux", "linux operating system", "linux administration"],
    category: "Operating System",
    lectures: [
      {
        id: "linux-1",
        title: "Introduction to Linux - Full Course",
        duration: "Full Course",
        youtubeUrl: "https://www.youtube.com/watch?v=sWbUDq4S6Y8",
      },
      {
        id: "linux-2",
        title: "Linux Command Line for Beginners",
        duration: "Full Course",
        youtubeUrl: "https://www.youtube.com/watch?v=ZtqBQ68cfJc",
      },
      {
        id: "linux-3",
        title: "Linux Administration Tutorials",
        duration: "Playlist",
        youtubeUrl: "https://www.youtube.com/playlist?list=PL9ooVrP1hQOH3SvcgkC4Qv2cyCebvs0Ik",
      },
    ],
  },
  {
    id: "programming",
    title: "Programming Language",
    aliases: ["programming", "programming language", "programming languages", "coding", "java programming"],
    category: "Programming",
    lectures: [
      {
        id: "prog-1",
        title: "Programming Basics for Beginners",
        duration: "Full Course",
        youtubeUrl: "https://www.youtube.com/watch?v=6i3EGqOBRiU",
      },
      {
        id: "prog-2",
        title: "Java Programming Complete Course",
        duration: "Playlist",
        youtubeUrl: "https://www.youtube.com/playlist?list=PLsyeobzWxl7pe_IiTfNyr55kwJPWbgxB5",
      },
      {
        id: "prog-3",
        title: "Programming Fundamentals in Hindi",
        duration: "Full Course",
        youtubeUrl: "https://www.youtube.com/watch?v=4OGMB7FzJt4",
      },
    ],
  },
  {
    id: "cloud",
    title: "Cloud Computing",
    aliases: ["cloud computing", "cloud", "cloud technology"],
    category: "Cloud Computing",
    lectures: [
      {
        id: "cloud-1",
        title: "Cloud Computing Full Course",
        duration: "Full Course",
        youtubeUrl: "https://www.youtube.com/watch?v=2LaAJq1lB1Q",
      },
      {
        id: "cloud-2",
        title: "Cloud Computing Tutorial for Beginners",
        duration: "Playlist",
        youtubeUrl: "https://www.youtube.com/playlist?list=PLEiEAq2VkUUIJ3o1tehvtux0_Ynf42CBN",
      },
      {
        id: "cloud-3",
        title: "Cloud Computing Course in Hindi",
        duration: "Playlist",
        youtubeUrl: "https://www.youtube.com/playlist?list=PLxCzCOWd7aiHRHVUtR-O52MsrdUSrzuy4",
      },
    ],
  },
];

// =====================================================
// COURSE NAME NORMALIZATION
// =====================================================

const normalizeCourseName = (value) => {
  if (typeof value === "object" && value !== null) {
    value = value.name || value.title || "";
  }

  return String(value || "")
    .trim()
    .toLowerCase()
    .replace(/[^a-z0-9]/g, "");
};

// =====================================================
// YOUTUBE VIDEO / PLAYLIST EMBED URL
// =====================================================

const getYouTubeEmbedUrl = (videoUrl) => {
  if (!videoUrl) return null;

  try {
    const url = new URL(videoUrl);
    const host = url.hostname.replace(/^www\./, "");

    let videoId = "";
    const playlistId = url.searchParams.get("list");

    if (host === "youtu.be") {
      videoId = url.pathname.split("/")[1];
    } else if (
      host === "youtube.com" ||
      host === "m.youtube.com" ||
      host === "youtube-nocookie.com"
    ) {
      if (url.pathname === "/watch") {
        videoId = url.searchParams.get("v") || "";
      } else if (
        url.pathname.startsWith("/embed/") ||
        url.pathname.startsWith("/shorts/") ||
        url.pathname.startsWith("/live/")
      ) {
        videoId = url.pathname.split("/")[2];
      }
    }

    if (videoId && /^[a-zA-Z0-9_-]{11}$/.test(videoId)) {
      let embed = `https://www.youtube-nocookie.com/embed/${videoId}?rel=0&playsinline=1`;

      if (playlistId) {
        embed += `&list=${encodeURIComponent(playlistId)}`;
      }

      return embed;
    }

    if (playlistId && /^[a-zA-Z0-9_-]+$/.test(playlistId)) {
      return `https://www.youtube-nocookie.com/embed/videoseries?list=${encodeURIComponent(playlistId)}&rel=0&playsinline=1`;
    }

    return null;
  } catch {
    return null;
  }
};

// =====================================================
// MAIN COMPONENT
// =====================================================

function VideoLectures() {
  const navigate = useNavigate();

  const [student, setStudent] = useState(null);
  const [course, setCourse] = useState(null);
  const [lectures, setLectures] = useState([]);
  const [activeLectureId, setActiveLectureId] = useState("");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  // Fetch student's assigned course from backend
  useEffect(() => {
    let cancelled = false;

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
          method: "GET",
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

          throw new Error(data.message || "Unable to load assigned course.");
        }

        const currentStudent = data.student || data;

        if (!currentStudent) {
          throw new Error("Student information not found.");
        }

        const studentId = String(
          currentStudent._id ||
          currentStudent.id ||
          currentStudent.username ||
          ""
        );

        if (!studentId) {
          throw new Error("Student ID not found.");
        }

        if (cancelled) return;

        const studentData = {
          ...currentStudent,
          id: studentId,
        };

        setStudent(studentData);

        localStorage.setItem(
          "nfskills_student_user",
          JSON.stringify(studentData)
        );

        const assignedCourseName = normalizeCourseName(
          currentStudent.course
        );

        if (!assignedCourseName || assignedCourseName === "notassigned") {
          setCourse(null);
          setLectures([]);
          setActiveLectureId("");
          return;
        }

        // Exact normalized alias matching
        const matchedCourse = courseLibrary.find((item) =>
          item.aliases.some(
            (alias) =>
              normalizeCourseName(alias) === assignedCourseName
          )
        );

        const courseData = {
          id: matchedCourse?.id || assignedCourseName,
          title: matchedCourse?.title ||
            (typeof currentStudent.course === "object"
              ? currentStudent.course.name ||
                currentStudent.course.title ||
                "Assigned Course"
              : String(currentStudent.course)),
          category: matchedCourse?.category || "Course",
        };

        if (cancelled) return;

        setCourse(courseData);

        if (!matchedCourse) {
          setLectures([]);
          setActiveLectureId("");
          return;
        }

        // Individual progress for every student
        const progressKey = `nfskills_lecture_progress_${studentId}`;

        let savedProgress = {};

        try {
          savedProgress = JSON.parse(
            localStorage.getItem(progressKey) || "{}"
          );

          if (
            !savedProgress ||
            typeof savedProgress !== "object" ||
            Array.isArray(savedProgress)
          ) {
            savedProgress = {};
          }
        } catch {
          savedProgress = {};
        }

        const updatedLectures = matchedCourse.lectures.map((lecture) => ({
          ...lecture,
          completed: savedProgress[lecture.id] === true,
        }));

        if (cancelled) return;

        setLectures(updatedLectures);
        setActiveLectureId(updatedLectures[0]?.id || "");

      } catch (err) {
        console.error("Video Lectures Error:", err);

        if (!cancelled) {
          setError(err.message || "Unable to load video lectures.");
        }
      } finally {
        if (!cancelled) {
          setLoading(false);
        }
      }
    };

    fetchStudentCourse();

    return () => {
      cancelled = true;
    };
  }, [navigate]);

  const activeLecture = lectures.find(
    (lecture) => lecture.id === activeLectureId
  );

  const embedUrl = activeLecture
    ? getYouTubeEmbedUrl(activeLecture.youtubeUrl)
    : null;

  const completedCount = lectures.filter(
    (lecture) => lecture.completed
  ).length;

  const pendingCount = lectures.length - completedCount;

  // Save progress for logged-in student
  useEffect(() => {
    if (!student?.id || lectures.length === 0) return;

    const progress = {};

    lectures.forEach((lecture) => {
      progress[lecture.id] = lecture.completed;
    });

    try {
      localStorage.setItem(
        `nfskills_lecture_progress_${student.id}`,
        JSON.stringify(progress)
      );
    } catch (err) {
      console.error("Unable to save progress:", err);
    }
  }, [lectures, student]);

  const handleToggleStatus = (lectureId) => {
    setLectures((previous) =>
      previous.map((lecture) =>
        lecture.id === lectureId
          ? { ...lecture, completed: !lecture.completed }
          : lecture
      )
    );
  };

  // Loading screen
  if (loading) {
    return (
      <div className="video-lectures">
        <h2>Loading your video lectures...</h2>
        <p>Please wait.</p>
      </div>
    );
  }

  // Error screen
  if (error) {
    return (
      <div className="video-lectures">
        <h2>Unable to load video lectures</h2>
        <p>{error}</p>
        <button onClick={() => window.location.reload()}>
          Try Again
        </button>
      </div>
    );
  }

  // No assigned course
  if (!course) {
    return (
      <div className="video-lectures">
        <div className="vl-header">
          <div>
            <h1>Video Lectures 🎥</h1>
            <p>Your assigned course lectures will appear here.</p>
          </div>
        </div>

        <div className="vl-player-placeholder">
          <span>📚</span>
          <h2>No Course Assigned</h2>
          <p>
            {student?.name || "Student"}, please contact your
            institute administrator to get your course assigned.
          </p>
        </div>
      </div>
    );
  }

  // Course not found in library
  if (lectures.length === 0) {
    return (
      <div className="video-lectures">
        <div className="vl-header">
          <div>
            <h1>Video Lectures 🎥</h1>
            <p>Welcome {student?.name || "Student"}!</p>
          </div>
        </div>

        <div className="vl-course-tabs">
          <div className="vl-course-tab active">
            {course.title}
          </div>
        </div>

        <div className="vl-player-placeholder">
          <span>🎬</span>
          <h2>{course.title}</h2>
          <h3>Lectures Coming Soon!</h3>
          <p>
            Your course is assigned, but its video library
            has not been configured yet.
          </p>
        </div>
      </div>
    );
  }

  // Main video page
  return (
    <div className="video-lectures">

      <div className="vl-header">
        <div>
          <h1>Video Lectures 🎥</h1>
          <p>
            Welcome {student?.name || "Student"}!
            Access your assigned course lectures and track your learning.
          </p>
        </div>

        <div className="vl-stats">
          <div className="vl-stat-pill">
            <strong>{completedCount}</strong>
            <span>Completed</span>
          </div>

          <div className="vl-stat-pill pending">
            <strong>{pendingCount}</strong>
            <span>Pending</span>
          </div>
        </div>
      </div>

      <div className="vl-course-tabs">
        <div className="vl-course-tab active">
          {course.title}
          <small>{lectures.length}</small>
        </div>
      </div>

      {activeLecture && (
        <div className="vl-workspace">

          <div className="vl-player-card">
            <div className="vl-player-frame">
              {embedUrl ? (
                <iframe
                  key={activeLecture.id}
                  src={embedUrl}
                  title={activeLecture.title}
                  allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
                  allowFullScreen
                  referrerPolicy="strict-origin-when-cross-origin"
                />
              ) : (
                <div className="vl-player-placeholder">
                  <span>🎬</span>
                  <h2>Lecture Video Not Available</h2>
                  <p>
                    This item does not have a valid YouTube video
                    or playlist link. Please contact the administrator.
                  </p>
                </div>
              )}
            </div>

            <div className="vl-player-meta">
              <div>
                <span className="vl-badge">
                  {course.category}
                </span>

                <h2>{activeLecture.title}</h2>
                <p>{activeLecture.duration}</p>
              </div>

              <button
                type="button"
                className={`vl-status-toggle ${
                  activeLecture.completed ? "done" : "pending"
                }`}
                onClick={() => handleToggleStatus(activeLecture.id)}
              >
                {activeLecture.completed
                  ? "✓ Completed"
                  : "Mark Completed"}
              </button>
            </div>
          </div>

          <div className="vl-playlist-card">
            <div className="vl-playlist-head">
              <h3>{course.title}</h3>
              <span>{lectures.length} Lectures</span>
            </div>

            <div className="vl-lecture-list">
              {lectures.map((lecture, index) => {
                const isPlaying = lecture.id === activeLectureId;

                return (
                  <div
                    key={lecture.id}
                    className={`vl-lecture-item ${
                      isPlaying ? "playing" : ""
                    }`}
                  >
                    <div className="vl-lecture-info">
                      <span className="vl-index">
                        {index + 1}
                      </span>

                      <div>
                        <h4>{lecture.title}</h4>

                        <div className="vl-submeta">
                          <span>{lecture.duration}</span>

                          <span
                            className={`vl-chip ${
                              lecture.completed
                                ? "completed"
                                : "pending"
                            }`}
                          >
                            {lecture.completed
                              ? "Completed"
                              : "Pending"}
                          </span>
                        </div>
                      </div>
                    </div>

                    <div className="vl-lecture-actions">
                      <button
                        type="button"
                        className="vl-play-btn"
                        onClick={() => setActiveLectureId(lecture.id)}
                      >
                        {isPlaying ? "Selected" : "View"}
                      </button>

                      <button
                        type="button"
                        className="vl-check-btn"
                        onClick={() => handleToggleStatus(lecture.id)}
                      >
                        {lecture.completed ? "Undo" : "Done"}
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

        </div>
      )}
    </div>
  );
}

export default VideoLectures;
