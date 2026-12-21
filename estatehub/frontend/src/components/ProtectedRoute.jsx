// Guards nested routes by authentication state and role, redirecting unauthorized users.
import { Navigate, Outlet, useLocation } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import LoadingSpinner from "./LoadingSpinner";

// Protects routes by checking authentication state and required role ('owner' or 'buyer')
function ProtectedRoute({ allowedRole = "owner" }) {
  const { user, loading } = useAuth();
  const location = useLocation();

  if (loading) {
    return <LoadingSpinner fullScreen message="Verifying your session..." />;
  }

  const loginPath = allowedRole === "buyer" ? "/login" : "/owner/login";

  if (!user) {
    return <Navigate to={loginPath} state={{ from: location }} replace />;
  }

  if (user.role !== allowedRole) {
    const fallback = user.role === "owner" ? "/owner/dashboard" : "/explore";
    return <Navigate to={fallback} replace />;
  }

  return <Outlet />;
}

export default ProtectedRoute;
