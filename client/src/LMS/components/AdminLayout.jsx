
import React, { useEffect, useState } from "react";
import { NavLink, Outlet, useNavigate } from "react-router-dom";

import {
  FaTachometerAlt,
  FaBookOpen,
  FaClipboardList,
  FaSignOutAlt,
  FaUserGraduate,
  FaBars,
  FaTimes,
} from "react-icons/fa";

import "./AdminLayout.css";

const AdminLayout = () => {
  const navigate = useNavigate();

  const [admin, setAdmin] = useState(null);
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);

  useEffect(() => {
    const token = localStorage.getItem("nfskills_admin_token");
    const savedAdmin = localStorage.getItem("nfskills_admin");

    if (!token) {
      navigate("/admin-login", { replace: true });
      return;
    }

    if (savedAdmin) {
      try {
        setAdmin(JSON.parse(savedAdmin));
      } catch {
        setAdmin({ email: "admin@nfskills.in", role: "admin" });
      }
    }
  }, [navigate]);

  // Close sidebar when mobile navigation is selected
  const closeSidebar = () => {
    setIsSidebarOpen(false);
  };

  // Close sidebar using Escape key
  useEffect(() => {
    const handleEscape = (e) => {
      if (e.key === "Escape") {
        closeSidebar();
      }
    };

    window.addEventListener("keydown", handleEscape);

    return () => {
      window.removeEventListener("keydown", handleEscape);
    };
  }, []);

  const handleLogout = () => {
    localStorage.removeItem("nfskills_admin_token");
    localStorage.removeItem("nfskills_admin");

    setIsSidebarOpen(false);
    navigate("/admin-login", { replace: true });
  };

  return (
    <div className="admin-layout">

      {/* Mobile Sidebar Overlay */}
      {isSidebarOpen && (
        <button
          type="button"
          className="admin-sidebar-overlay"
          onClick={closeSidebar}
          aria-label="Close navigation menu"
        />
      )}

      {/* Sidebar */}
      <aside
        id="admin-sidebar"
        className={`admin-sidebar ${
          isSidebarOpen ? "sidebar-open" : ""
        }`}
      >
        <div className="admin-sidebar-brand">

          <div className="admin-sidebar-brand-top">
            <div>
              <span className="admin-sidebar-tag">
                NFskills LMS
              </span>

              <h2>Admin Panel</h2>
            </div>

            {/* Mobile Close Button */}
            <button
              type="button"
              className="admin-sidebar-close"
              onClick={closeSidebar}
              aria-label="Close sidebar"
            >
              <FaTimes />
            </button>
          </div>

        </div>

        <nav className="admin-nav">

          <NavLink
            to="/admin/dashboard"
            end
            onClick={closeSidebar}
            className={({ isActive }) =>
              isActive ? "admin-nav-link active" : "admin-nav-link"
            }
          >
            <FaTachometerAlt />
            <span>Dashboard</span>
          </NavLink>

          <NavLink
            to="/admin/courses"
            onClick={closeSidebar}
            className={({ isActive }) =>
              isActive ? "admin-nav-link active" : "admin-nav-link"
            }
          >
            <FaBookOpen />
            <span>Courses</span>
          </NavLink>

          <NavLink
            to="/admin/batches"
            onClick={closeSidebar}
            className={({ isActive }) =>
              isActive ? "admin-nav-link active" : "admin-nav-link"
            }
          >
            <FaClipboardList />
            <span>Batches</span>
          </NavLink>

          <NavLink
            to="/admin/students"
            onClick={closeSidebar}
            className={({ isActive }) =>
              isActive ? "admin-nav-link active" : "admin-nav-link"
            }
          >
            <FaUserGraduate />
            <span>Manage Students</span>
          </NavLink>

        </nav>

        {/* Logout */}
        <button
          type="button"
          className="admin-sidebar-logout"
          onClick={handleLogout}
        >
          <FaSignOutAlt />
          <span>Logout</span>
        </button>

      </aside>

      {/* Main Area */}
      <div className="admin-main-area">

        {/* Topbar */}
        <header className="admin-topbar">

          <div className="admin-topbar-left">

            {/* Mobile Menu Button */}
            <button
              type="button"
              className="admin-mobile-menu-btn"
              onClick={() => setIsSidebarOpen(true)}
              aria-label="Open navigation menu"
              aria-expanded={isSidebarOpen}
              aria-controls="admin-sidebar"
            >
              <FaBars />
            </button>

            <div>
              <h1 className="admin-topbar-title">
                NFskills Admin Console
              </h1>

              <small className="admin-topbar-user">
                {admin?.email || "admin@nfskills.in"} (
                {admin?.role || "admin"})
              </small>
            </div>

          </div>

        </header>

        {/* Page Content */}
        <main className="admin-content">
          <Outlet />
        </main>

      </div>

    </div>
  );
};

export default AdminLayout;
