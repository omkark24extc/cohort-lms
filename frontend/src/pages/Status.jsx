import { Navigate, useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import { ClockIcon, RefreshIcon, ShieldCheckIcon, SignOutIcon } from "../components/Icons";

export default function Status() {
  const { user, loading, refresh, signOut } = useAuth();
  const nav = useNavigate();

  if (loading) return <p className="center muted page">Loading…</p>;
  if (!user) return <Navigate to="/" replace />;
  if (user.status === "approved") return <Navigate to={user.redirect} replace />;

  const check = async () => {
    const u = await refresh();
    if (u?.status === "approved") nav(u.redirect);
  };

  return (
    <main className="page narrow">
      <div className="card status-card">
        <div className="icon-badge lg"><ClockIcon size={24} /></div>
        <h2 className="status-title">
          {user.status === "rejected" ? "Your request was declined" : "Your account is under review"}
        </h2>
        <p className="muted status-desc">
          An Admin, Super Admin or Manager needs to approve{" "}
          <strong className="email-underline">{user.email}</strong> before the site unlocks.
        </p>

        <div className="tfa-banner">
          <span className="blue-icon"><ShieldCheckIcon size={18} /></span>
          <span>Two-factor authentication is active</span>
        </div>

        <div className="status-actions">
          <button className="btn" onClick={check}>
            <RefreshIcon size={16} /> Check status
          </button>
          <button className="btn ghost" onClick={() => { signOut(); nav("/"); }}>
            <SignOutIcon size={16} /> Sign out
          </button>
        </div>
      </div>
    </main>
  );
}
