import { Link, useLocation, useNavigate } from "react-router-dom";
import { useAuth } from "../../context/AuthContext";
import { ROLE_LABEL } from "../../utils/roles";
import { CapIcon, SignOutIcon } from "../Icons";

export default function Navbar() {
  const { user, signOut } = useAuth();
  const nav = useNavigate();
  const { pathname } = useLocation();

  const linkClass = (path) => (pathname === path ? "nav-link active" : "nav-link");

  return (
    <header className="nav">
      <div className="nav-inner">
        <Link to={user?.redirect || "/"} className="brand">
          <span className="brand-mark"><CapIcon size={20} /></span>
          <span className="brand-name">Cohort</span>
        </Link>

        <nav className="nav-links">
          <Link to="/dashboard" className={linkClass("/dashboard")}>Courses</Link>
          {user?.permissions.includes("approve_users") && (
            <Link to="/manager" className={linkClass("/manager")}>Approvals</Link>
          )}
          {user?.permissions.includes("manage_courses") && (
            <Link to="/admin" className={linkClass("/admin")}>Manage</Link>
          )}
          {user?.permissions.includes("change_roles") && (
            <Link to="/super-admin" className={linkClass("/super-admin")}>Roles</Link>
          )}
        </nav>

        <div className="nav-actions">
          {user?.role && <span className="role-pill">{ROLE_LABEL[user.role]}</span>}
          <button
            className="icon-btn"
            title="Sign out"
            aria-label="Sign out"
            onClick={() => { signOut(); nav("/"); }}
          >
            <SignOutIcon size={18} />
          </button>
        </div>
      </div>
    </header>
  );
}
