import React from "react";
import { Routes, Route, Navigate } from "react-router-dom";
import { useSelector } from "react-redux";

import Layout from "../layouts/Layout";
import Login from "../pages/Login";
import Dashboard from "../pages/Dashboard";
import Users from "../pages/Users";
import Keys from "../pages/Keys";
import Registrations from "../pages/Registrations";
import NotFound from "../pages/NotFound";

export const appRoutes = [
  {
    path: "/",
    element: <Dashboard />,
    title: "Dashboard",
    roles: ["admin", "reseller"],
  },
  { path: "/users", element: <Users />, title: "Users", roles: ["admin"] },
  {
    path: "/keys",
    element: <Keys />,
    title: "Keys",
    roles: ["admin", "reseller"],
  },
  {
    path: "/registrations",
    element: <Registrations />,
    title: "Registrations",
    roles: ["admin"],
  },
];

const ProtectedRoute = ({ children }) => {
  const { isAuthenticated } = useSelector((state) => state.auth);
  if (!isAuthenticated) return <Navigate to="/login" replace />;
  return children;
};

const RoleProtectedRoute = ({ children, allowedRoles }) => {
  const { user } = useSelector((state) => state.auth);
  if (!allowedRoles.includes(user?.role)) {
    return <Navigate to="/" replace />;
  }
  return children;
};

const PublicRoute = ({ children }) => {
  const { isAuthenticated } = useSelector((state) => state.auth);
  if (isAuthenticated) return <Navigate to="/" replace />;
  return children;
};

const AppRoutes = () => {
  return (
    <Routes>
      <Route
        path="/login"
        element={
          <PublicRoute>
            <Login />
          </PublicRoute>
        }
      />

      <Route
        path="/"
        element={
          <ProtectedRoute>
            <Layout />
          </ProtectedRoute>
        }
      >
        {appRoutes.map((route, index) => (
          <Route
            key={index}
            path={route.path}
            element={
              <RoleProtectedRoute allowedRoles={route.roles}>
                {route.element}
              </RoleProtectedRoute>
            }
          />
        ))}
      </Route>

      <Route path="*" element={<NotFound />} />
    </Routes>
  );
};

export default AppRoutes;
