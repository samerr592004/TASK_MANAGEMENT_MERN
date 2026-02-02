import { Routes, Route, Navigate } from "react-router-dom";
import { ROUTES } from "@/shared/constants";
import { ProtectedRoute } from "@/shared/components/ProtectedRoute";
import { PublicRoute } from "@/shared/components/PublicRoute";

// Auth pages
import { Login } from "@/features/auth/pages/Login";
import { Register } from "@/features/auth/pages/Register";
import { VerifyOtp } from "@/features/auth/pages/VerifyOtp";

// Task pages
import { Dashboard } from "@/features/tasks/pages/Dashboard";

// App routes configuration
export const AppRoutes = () => {
  return (
    <Routes>
      {/* Public routes */}
      <Route
        path={ROUTES.LOGIN}
        element={
          <PublicRoute>
            <Login />
          </PublicRoute>
        }
      />
      <Route
        path={ROUTES.REGISTER}
        element={
          <PublicRoute>
            <Register />
          </PublicRoute>
        }
      />
      <Route
        path={ROUTES.VERIFY_OTP}
        element={
          <PublicRoute>
            <VerifyOtp />
          </PublicRoute>
        }
      />

      {/* Protected routes */}
      <Route
        path={ROUTES.DASHBOARD}
        element={
          <ProtectedRoute>
            <Dashboard />
          </ProtectedRoute>
        }
      />

      {/* Default redirect */}
      <Route path={ROUTES.HOME} element={<Navigate to={ROUTES.LOGIN} replace />} />

      {/* Catch-all redirect */}
      <Route path="*" element={<Navigate to={ROUTES.LOGIN} replace />} />
    </Routes>
  );
};

export default AppRoutes;
