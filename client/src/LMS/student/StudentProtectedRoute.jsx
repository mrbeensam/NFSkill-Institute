
import React from "react";
import { Navigate, useLocation } from "react-router-dom";

const StudentProtectedRoute = ({ children }) => {
  const token = localStorage.getItem("nfskills_student_token");

  const savedUser = localStorage.getItem("nfskills_student_user");
  const location = useLocation();

  if (!token) {
    return <Navigate to="/login" replace />;
  }

  let student = null;

  try {
    student = savedUser ? JSON.parse(savedUser) : null;
  } catch {
    localStorage.removeItem("nfskills_student_user");
  }

  if (!student) {
    localStorage.removeItem("nfskills_student_token");
    return <Navigate to="/login" replace />;
  }

  const changePasswordPath = "/student/change-password";

  // First login: force password change
  if (
    student.mustChangePassword &&
    location.pathname !== changePasswordPath
  ) {
    return <Navigate to={changePasswordPath} replace />;
  }

  // Password already changed: don't show first-time screen again
  if (
    !student.mustChangePassword &&
    location.pathname === changePasswordPath
  ) {
    return <Navigate to="/student/dashboard" replace />;
  }

  return children;
};

export default StudentProtectedRoute;
