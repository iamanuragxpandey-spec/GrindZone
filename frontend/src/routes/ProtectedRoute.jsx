import { Navigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext.jsx";

// Logged-out visitors go to login. Banned users can only see the /banned page.
export default function ProtectedRoute({ children }) {
  const { user, loading } = useAuth();

  if (loading) {
    return <p className="p-8 text-muted">Loading...</p>;
  }
  if (!user) {
    return <Navigate to="/login" replace />;
  }
  if (user.is_banned) {
    return <Navigate to="/banned" replace />;
  }
  return children;
}