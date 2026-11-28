import { useEffect, useState } from "react";
import api from "../api/client";
import Navbar from "../components/layout/Navbar";
import { useAuth } from "../context/AuthContext";
import { ROLES, ROLE_LABEL } from "../utils/roles";

export default function SuperAdmin() {
  const { user: me } = useAuth();
  const [users, setUsers] = useState([]);
  const [err, setErr] = useState("");

  const load = () => api.get("/users").then((r) => setUsers(r.data));
  useEffect(() => { load(); }, []);

  const change = async (id, role) => {
    setErr("");
    try { await api.patch(`/users/${id}/role`, { role }); load(); }
    catch (e) { setErr(e.response?.data?.detail || "Error updating role"); }
  };

  return (
    <>
      <Navbar />
      <main className="page">
        <p className="eyebrow">ACCESS CONTROL</p>
        <h1 className="portfolio-title">Users &amp; roles</h1>
        <p className="portfolio-sub">Promote approved members to Manager, Admin, or Super Admin.</p>
        {err && <p className="err">{err}</p>}

        {!users.length ? (
          <div className="empty-dashed">No users found yet.</div>
        ) : (
          <div className="stack">
            {users.map((u) => (
              <div className="card list-card" key={u.id}>
                <div>
                  <strong>{u.name || u.email}</strong>
                  <p className="muted helper-text">{u.email} · {u.status}</p>
                </div>
                <select
                  className="role-select"
                  value={u.role}
                  disabled={u.id === me.id}
                  onChange={(e) => change(u.id, e.target.value)}
                >
                  {ROLES.map((r) => <option key={r} value={r}>{ROLE_LABEL[r]}</option>)}
                </select>
              </div>
            ))}
          </div>
        )}
      </main>
    </>
  );
}
