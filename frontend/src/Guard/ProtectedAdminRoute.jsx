import React from "react";
import { Navigate } from "react-router-dom";
import { useAuth } from "@/feature/context/AuthContext";

const ADMIN_ROLES = ["super_admin", "admin", "staff"];

const ProtectedAdminRoute = ({ children }) => {
  const { adminUser, isAdminAuthenticated, isAuthenticate, user } = useAuth();

  const role = String(adminUser?.role ?? "").toLowerCase();

  const hasAdminAccess = isAdminAuthenticated && ADMIN_ROLES.includes(role);

  if (hasAdminAccess) {
    return children;
  }

  //=================== Logged-in customer should return to the public homepage.============
  if (isAuthenticate && user) {
    return <Navigate to="/home" replace />;
  }

  //============ Not authenticated: go to admin login.=============
  return <Navigate to="/admin/login" replace />;
};

export default ProtectedAdminRoute;
