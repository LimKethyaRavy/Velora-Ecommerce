import React from "react";
import { Navigate } from "react-router-dom";
import { useAuth } from "@/feature/context/AuthContext";

const ADMIN_ROLES = ["super_admin", "admin", "staff"];

const ProtectedAdminRoute = ({ children }) => {
  const { adminUser, isAdminAuthenticated } = useAuth();

  const role = String(adminUser?.role ?? "").toLowerCase();

  const hasAdminAccess = isAdminAuthenticated && ADMIN_ROLES.includes(role);

  if (hasAdminAccess) {
    return children;
  }

  return <Navigate to="/admin/login" replace />;
};

export default ProtectedAdminRoute;
