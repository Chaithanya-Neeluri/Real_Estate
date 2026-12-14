import { Navigate, Outlet, useLocation } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import LoadingSpinner from "./LoadingSpinner";

// Protects owner routes by checking authentication state and owner role
function ProtectedRoute() {
  const { owner, loading } = useAuth();
  const location = useLocation();

  if (loading) {
    return <LoadingSpinner fullScreen message="Verifying owner session..." />;
  }

  // Redirect unauthenticated users to login while preserving intended destination
  if (!owner) {
    return <Navigate to="/owner/login" state={{ from: location }} replace />;
  }

  // Block users without the owner role
  if (owner.role !== "owner") {
    return <Navigate to="/owner/login" replace />;
  }

  return <Outlet />;
}

export default ProtectedRoute;
