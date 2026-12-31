
import { Routes, Route, Navigate, useLocation } from "react-router-dom";

import ScrollToTop from "./components/ScrollToTop";
import Navbar from "./components/Navbar";
import Footer from "./components/Footer";

import FAQs from "./pages/FAQs";
import PrivacyPolicy from "./pages/PrivacyPolicy";
import Home from "./pages/Home";
import About from "./pages/About";
import Courses from "./pages/Courses";
import Trainers from "./pages/Trainers";
import WhyChooseUs from "./pages/WhyChooseUs";
import Login from "./pages/Login";
import AdminLogin from "./pages/AdminLogin";
import Contact from "./pages/Contact";

import StudentLayout from "./LMS/layout/StudentLayout";
import StudentDashboard from "./LMS/layout/StudentDashboard";
import MyCourses from "./LMS/student/MyCourses";
import VideoLectures from "./LMS/student/VideoLectures";
import Attendance from "./LMS/student/Attendance";
import MyProfile from "./LMS/student/MyProfile";
import StudentProtectedRoute from "./LMS/student/StudentProtectedRoute";
import ChangePassword from "./LMS/student/ChangePassword";

import AdminLayout from "./LMS/components/AdminLayout";
import AdminDashboard from "./LMS/admin/AdminDashboard";
import CoursesAdmin from "./LMS/admin/Courses";
import Batches from "./LMS/admin/Batches";
import ManageStudents from "./LMS/admin/ManageStudents";

import "./App.css";

function PublicHome() {
  return (
    <>
      <Home />
      <About />
      <Courses />
      <Contact />
    </>
  );
}

function App() {
  const location = useLocation();

  const isStudentPage = location.pathname.startsWith("/student");
  const isAdminPage = location.pathname.startsWith("/admin");

  const hidePublicChrome = isStudentPage || isAdminPage;

  return (
    <>
      <ScrollToTop />

      {!hidePublicChrome && <Navbar />}

      <div className="app-main">
        <Routes>
          {/* PUBLIC WEBSITE */}

          <Route path="/" element={<PublicHome />} />

          {/* Keep old URLs working */}

          <Route path="/about" element={<About />} />
          <Route path="/courses" element={<Courses />} />
          <Route path="/trainers" element={<Trainers />} />
          <Route path="/why-choose-us" element={<WhyChooseUs />} />
          <Route path="/contact" element={<Contact />} />

          <Route path="/login" element={<Login />} />

          <Route
            path="/student-login"
            element={<Navigate to="/login" replace />}
          />

          <Route path="/admin-login" element={<AdminLogin />} />
          <Route path="/faqs" element={<FAQs />} />
          <Route path="/privacy-policy" element={<PrivacyPolicy />} />

          {/* STUDENT CHANGE PASSWORD */}

          <Route
            path="/student/change-password"
            element={
              <StudentProtectedRoute>
                <ChangePassword />
              </StudentProtectedRoute>
            }
          />

          {/* STUDENT LMS */}

          <Route
            path="/student"
            element={
              <StudentProtectedRoute>
                <StudentLayout />
              </StudentProtectedRoute>
            }
          >
            <Route index element={<StudentDashboard />} />
            <Route path="dashboard" element={<StudentDashboard />} />
            <Route path="courses" element={<MyCourses />} />

            <Route
              path="lectures"
              element={<Navigate to="/student/video-lectures" replace />}
            />

            <Route path="video-lectures" element={<VideoLectures />} />
            <Route path="attendance" element={<Attendance />} />
            <Route path="profile" element={<MyProfile />} />

            <Route
              path="my-profile"
              element={<Navigate to="/student/profile" replace />}
            />
          </Route>

          {/* ADMIN LMS */}

          <Route path="/admin" element={<AdminLayout />}>
            <Route
              index
              element={<Navigate to="/admin/dashboard" replace />}
            />

            <Route path="dashboard" element={<AdminDashboard />} />
            <Route path="courses" element={<CoursesAdmin />} />
            <Route path="batches" element={<Batches />} />
            <Route path="students" element={<ManageStudents />} />
          </Route>

          {/* DEFAULT */}

          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </div>

      {!hidePublicChrome && <Footer />}
    </>
  );
}

export default App;
