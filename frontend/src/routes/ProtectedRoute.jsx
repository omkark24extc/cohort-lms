import { Navigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";

// Must be logged in AND approved; otherwise send to landing / status page.
export default function ProtectedRoute({ children }) {
  const { user, loading } = useAuth();
  if (loading) return <p className="center">Loading…</p>;
  if (!user) return <Navigate to="/" replace />;
  if (user.status !== "approved") return <Navigate to="/status" replace />;
  return children;
}
