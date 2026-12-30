
import { useEffect, useState } from "react";
import { NavLink, Outlet, useLocation, useNavigate } from "react-router-dom";
import "./StudentLayout.css";

const navItems = [
  { label: "Dashboard", path: "/student/dashboard", icon: "🏠" },
  { label: "My Courses", path: "/student/courses", icon: "📚" },
  { label: "Video Lectures", path: "/student/video-lectures", icon: "🎥" },
  { label: "Attendance", path: "/student/attendance", icon: "📅" },
  { label: "My Profile", path: "/student/profile", icon: "👤" },
];

const breadcrumbMap = {
  "/student": "Dashboard",
  "/student/dashboard": "Dashboard",
  "/student/courses": "My Courses",
  "/student/video-lectures": "Video Lectures",
  "/student/attendance": "Attendance",
  "/student/profile": "My Profile",
};

function StudentLayout() {
  const location = useLocation();
  const navigate = useNavigate();

  const [isSidebarOpen, setIsSidebarOpen] = useState(false);

  // Get logged-in student details safely
  let savedUser = null;

  try {
    savedUser = JSON.parse(
      localStorage.getItem("nfskills_student_user") || "null"
    );
  } catch {
    savedUser = null;
  }

  const studentName = savedUser?.name || "Student";

  const currentBreadcrumb =
    breadcrumbMap[location.pathname] || "Dashboard";

  const closeSidebar = () => {
    setIsSidebarOpen(false);
  };

  const toggleSidebar = () => {
    setIsSidebarOpen((previousState) => !previousState);
  };

  // Close sidebar whenever the route changes
  useEffect(() => {
    setIsSidebarOpen(false);
  }, [location.pathname]);

  // Close sidebar using Escape key
  useEffect(() => {
    const handleEscape = (event) => {
      if (event.key === "Escape") {
        setIsSidebarOpen(false);
      }
    };

    window.addEventListener("keydown", handleEscape);

    return () => {
      window.removeEventListener("keydown", handleEscape);
    };
  }, []);

  // Logout student
  const handleLogout = (event) => {
    event.preventDefault();

    localStorage.removeItem("nfskills_student_token");
    localStorage.removeItem("nfskills_student_user");

    setIsSidebarOpen(false);

    navigate("/login", { replace: true });
  };

  return (
    <div className="student-layout">

      {/* Mobile Overlay */}
      {isSidebarOpen && (
        <button
          type="button"
          className="student-sidebar-overlay"
          onClick={closeSidebar}
          aria-label="Close navigation menu"
          tabIndex={0}
        />
      )}

      {/* Sidebar */}
      <aside
        id="student-navigation"
        className={`student-sidebar ${
          isSidebarOpen ? "sidebar-open" : ""
        }`}
        aria-label="Student navigation"
        aria-hidden={!isSidebarOpen && window.innerWidth <= 768}
      >
        {/* Logo */}
        <div className="student-logo">
          <div>
            <h2>NFSkills</h2>
            <p>Student Portal</p>
          </div>

          <button
            type="button"
            className="student-sidebar-close"
            onClick={closeSidebar}
            aria-label="Close sidebar"
          >
            ✕
          </button>
        </div>

        {/* Navigation Links */}
        <nav className="student-menu">
          {navItems.map((item) => (
            <NavLink
              key={item.path}
              to={item.path}
              onClick={closeSidebar}
              className={({ isActive }) =>
                isActive
                  ? "student-menu-link active"
                  : "student-menu-link"
              }
            >
              <span aria-hidden="true">{item.icon}</span>
              <span>{item.label}</span>
            </NavLink>
          ))}
        </nav>

        {/* Logout */}
        <a
          href="/login"
          className="student-logout"
          onClick={handleLogout}
        >
          <span aria-hidden="true">🚪</span>
          <span>Logout</span>
        </a>
      </aside>

      {/* Main Content */}
      <div className="student-main">

        {/* Topbar */}
        <header className="student-topbar">

          <div className="student-topbar-left">
            <button
              type="button"
              className="student-hamburger"
              onClick={toggleSidebar}
              aria-label={
                isSidebarOpen
                  ? "Close navigation menu"
                  : "Open navigation menu"
              }
              aria-expanded={isSidebarOpen}
              aria-controls="student-navigation"
            >
              {isSidebarOpen ? "✕" : "☰"}
            </button>

            <h3>Student Portal</h3>
          </div>

          <span className="student-welcome">
            Welcome, {studentName} 👋
          </span>

        </header>

        {/* Page Content */}
        <section className="student-content">

          <div className="student-breadcrumb">
            Home / Student Portal / <span>{currentBreadcrumb}</span>
          </div>

          <Outlet />

        </section>
      </div>
    </div>
  );
}

export default StudentLayout;
