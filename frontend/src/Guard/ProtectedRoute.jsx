// import React from 'react'
// import { Navigate, Outlet, useLocation } from "react-router-dom";

// function getStoreAuth() {
//     const token = localStorage.getItem("admin_token") || localStorage.getItem("token");
//     const rawUser = localStorage.getItem("admin_user") || localStorage.getItem("user");

//     let user = null;

//     if(rawUser) {
//         try {
//             user = JSON.parse(rawUser);
//         } catch (error) {

//             user = null;
            
//         }
//     }

//     return {token, user};
// }
// export default ProtectedRoute() {

//     const location = useLocation();
//   const { token, user } = getStoredAuth();
//   const role = typeof user?.role === "string" ? user.role.toLowerCase() : "";

//   if (!token) {
//     return <Navigate to="/admin/login" state={{ from: location }} replace />;
//   }

//   if (role !== "admin") {
//     return <Navigate to="/home" replace />;
//   }

//   return <Outlet />;

// }