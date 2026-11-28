import { useEffect, useState } from "react";
import api from "../api/client";
import Navbar from "../components/layout/Navbar";

export default function Manager() {
  const [users, setUsers] = useState([]);
  const [err, setErr] = useState("");

  const load = async () => {
    setErr("");
    try {
      const { data } = await api.get("/users?status=pending");
      setUsers(data);
    } catch (e) {
      setErr(e.response?.data?.detail || "Could not load pending requests");
    }
  };
  useEffect(() => { load(); }, []);

  const act = async (id, verb) => {
    setErr("");
    try {
      await api.post(`/users/${id}/${verb}`);
      load();
    } catch (e) {
      setErr(e.response?.data?.detail || "Action failed");
    }
  };

  return (
    <>
      <Navbar />
      <main className="page">
        <p className="eyebrow">APPROVAL QUEUE</p>
        <h1 className="portfolio-title">Pending approvals</h1>
        <p className="portfolio-sub">Review new member profiles before granting access to the LMS.</p>
        {err && <p className="err">{err}</p>}

        {!users.length ? (
          <div className="empty-dashed">Nobody is waiting for approval right now.</div>
        ) : (
          <div className="stack">
            {users.map((u) => (
              <div className="card list-card" key={u.id}>
                <div>
                  <strong>{u.name || u.email}</strong>
                  <p className="muted helper-text">
                    {u.email} · {u.who_you_are || "Member"} · {u.city}, {u.country}
                  </p>
                </div>
                <div className="row">
                  <button className="btn btn-sm" onClick={() => act(u.id, "approve")}>Approve</button>
                  <button className="btn ghost btn-sm" onClick={() => act(u.id, "reject")}>Reject</button>
                </div>
              </div>
            ))}
          </div>
        )}
      </main>
    </>
  );
}
