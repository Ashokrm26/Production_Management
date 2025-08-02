// src/App.js
import "./App.css";
import React, { useEffect, useState } from "react";
import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom";
import Login from "./components/Login";
import AdminDashboard from "./components/AdminDashboard";
import UserDashboard from "./components/UserDashboard";
import { getRole, isAuthed, clearAuth } from "./auth";

// Small wrapper to protect routes
function ProtectedRoute({ allow, redirectTo = "/login", children }) {
  if (!isAuthed()) return <Navigate to={redirectTo} replace />;
  if (!allow()) return <Navigate to={redirectTo} replace />;
  return children;
}

export default function App() {
  const [role, setRole] = useState(getRole());

  const handleLogin = (nextRole) => setRole(nextRole);
  const handleLogout = () => {
    clearAuth();
    setRole(null);
  };

  // In case localStorage changed outside React (e.g., manual clear)
  useEffect(() => {
    setRole(getRole());
  }, []);

  const homeRedirect =
    role === "admin" ? "/admin" : role === "user" ? "/user" : "/login";

  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<Navigate to={homeRedirect} replace />} />

        <Route path="/login" element={<Login onLogin={handleLogin} />} />

        <Route
          path="/admin"
          element={
            <ProtectedRoute allow={() => role === "admin"}>
              <AdminDashboard onLogout={handleLogout} />
            </ProtectedRoute>
          }
        />

        <Route
          path="/user"
          element={
            <ProtectedRoute allow={() => role === "user"}>
              <UserDashboard onLogout={handleLogout} />
            </ProtectedRoute>
          }
        />

        <Route path="*" element={<Navigate to={homeRedirect} replace />} />
      </Routes>
    </BrowserRouter>
  );
}
