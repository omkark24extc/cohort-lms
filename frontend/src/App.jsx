import { Route, Routes } from "react-router-dom";
import RoleRoute from "./routes/RoleRoute.jsx";
import Landing from "./pages/Landing.jsx";
import Status from "./pages/Status.jsx";
import Dashboard from "./pages/Dashboard.jsx";
import Manager from "./pages/Manager.jsx";
import Admin from "./pages/Admin.jsx";
import SuperAdmin from "./pages/SuperAdmin.jsx";

export default function App() {
  return (
    <Routes>
      <Route path="/" element={<Landing />} />
      <Route path="/status" element={<Status />} />
      <Route path="/dashboard" element={<RoleRoute permission="view_courses"><Dashboard /></RoleRoute>} />
      <Route path="/manager" element={<RoleRoute permission="approve_users"><Manager /></RoleRoute>} />
      <Route path="/admin" element={<RoleRoute permission="manage_courses"><Admin /></RoleRoute>} />
      <Route path="/super-admin" element={<RoleRoute permission="change_roles"><SuperAdmin /></RoleRoute>} />
    </Routes>
  );
}
