import { Navigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import ProtectedRoute from "./ProtectedRoute";

export default function RoleRoute({ permission, children }) {
  const { user } = useAuth();
  return (
    <ProtectedRoute>
      {user?.permissions.includes(permission) ? children : <Navigate to={user?.redirect || "/"} replace />}
    </ProtectedRoute>
  );
}
