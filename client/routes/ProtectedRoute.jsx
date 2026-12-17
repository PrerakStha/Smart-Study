import { Navigate, Outlet, useLocation } from "react-router-dom";
import { useAuth } from "../hooks/useAuth.js";
import { homePathFor } from "../utils/roleHelpers.js";

export function FullScreenSpinner() {
  return (
    <div className="spinner-screen">
      <div className="spinner" />
    </div>
  );
}

export default function ProtectedRoute({ children, roles }) {
  const { user, loading } = useAuth();
  const location = useLocation();

  if (loading) return <FullScreenSpinner />;
  if (!user) return <Navigate to="/auth" replace state={{ from: location }} />;
  if (roles && !roles.includes(user.role)) {
    return <Navigate to={homePathFor(user.role)} replace />;
  }

  return children || <Outlet />;
}