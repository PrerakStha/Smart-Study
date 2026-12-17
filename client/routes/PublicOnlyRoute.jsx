import { Navigate, useLocation } from "react-router-dom";
import { useAuth } from "../hooks/useAuth.js";
import { homePathFor } from "../utils/roleHelpers.js";
import { FullScreenSpinner } from "./ProtectedRoute.jsx";

export default function PublicOnlyRoute({ children }) {
  const { user, loading } = useAuth();
  const location = useLocation();

  if (loading) return <FullScreenSpinner />;
  if (!user) return children;

  const from = location.state?.from?.pathname;
  return <Navigate to={from || homePathFor(user.role)} replace />;
}