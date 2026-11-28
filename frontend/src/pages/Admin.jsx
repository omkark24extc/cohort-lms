import { useEffect, useState } from "react";
import api from "../api/client";
import Navbar from "../components/layout/Navbar";

export default function Admin() {
  const [courses, setCourses] = useState([]);
  const [course, setCourse] = useState({ title: "", description: "", duration_weeks: 4 });
  const [mod, setMod] = useState({ course_id: "", title: "", content: "", release_day: 0 });
  const [coh, setCoh] = useState({ course_id: "", name: "", start_date: "" });
  const [msg, setMsg] = useState("");
  const [err, setErr] = useState("");

  const load = () => api.get("/courses").then((r) => setCourses(r.data));
  useEffect(() => { load(); }, []);

  const send = async (fn, onDone) => {
    setMsg(""); setErr("");
    try {
      await fn();
      setMsg("Saved successfully.");
      if (onDone) onDone();
      load();
    } catch (e) {
      setErr(e.response?.data?.detail || "Could not save changes");
    }
  };

  const pick = (v, set) => (
    <select value={v.course_id} onChange={(e) => set({ ...v, course_id: e.target.value })}>
      <option value="">Select a course…</option>
      {courses.map((c) => <option key={c.id} value={c.id}>{c.title}</option>)}
    </select>
  );

  return (
    <>
      <Navbar />
      <main className="page">
        <p className="eyebrow">COURSE STUDIO</p>
        <h1 className="portfolio-title">Manage courses &amp; cohorts</h1>
        <p className="portfolio-sub">Create courses, attach drip-scheduled modules, and launch cohorts.</p>

        {msg && <div className="note-box success-box">{msg}</div>}
        {err && <p className="err">{err}</p>}

        <div className="admin-grid">
          <div className="card stack">
            <h3 className="sans-title">New course</h3>
            <label className="field-label">
              Title
              <input placeholder="e.g. Web Development Foundations" value={course.title} onChange={(e) => setCourse({ ...course, title: e.target.value })} />
            </label>
            <label className="field-label">
              Description
              <textarea rows="3" placeholder="What learners will practice" value={course.description} onChange={(e) => setCourse({ ...course, description: e.target.value })} />
            </label>
            <label className="field-label">
              Duration (weeks)
              <input type="number" min="1" value={course.duration_weeks} onChange={(e) => setCourse({ ...course, duration_weeks: +e.target.value })} />
            </label>
            <button
              className="btn full"
              disabled={!course.title.trim()}
              onClick={() => send(
                () => api.post("/courses", course),
                () => setCourse({ title: "", description: "", duration_weeks: 4 })
              )}
            >
              Create course
            </button>
          </div>

          <div className="card stack">
            <h3 className="sans-title">Add module (drip)</h3>
            <label className="field-label">Course {pick(mod, setMod)}</label>
            <label className="field-label">
              Module title
              <input placeholder="e.g. Week 1: Semantic HTML" value={mod.title} onChange={(e) => setMod({ ...mod, title: e.target.value })} />
            </label>
            <label className="field-label">
              Content
              <textarea rows="3" placeholder="Lesson notes, links, or assignments" value={mod.content} onChange={(e) => setMod({ ...mod, content: e.target.value })} />
            </label>
            <label className="field-label">
              Release day (days after cohort start)
              <input type="number" min="0" value={mod.release_day} onChange={(e) => setMod({ ...mod, release_day: +e.target.value })} />
            </label>
            <button
              className="btn full"
              disabled={!mod.course_id || !mod.title.trim()}
              onClick={() => send(
                () => api.post(`/courses/${mod.course_id}/modules`, {
                  title: mod.title, content: mod.content, release_day: mod.release_day,
                }),
                () => setMod({ ...mod, title: "", content: "", release_day: 0 })
              )}
            >
              Add module
            </button>
          </div>

          <div className="card stack">
            <h3 className="sans-title">New cohort</h3>
            <label className="field-label">Course {pick(coh, setCoh)}</label>
            <label className="field-label">
              Cohort name
              <input placeholder="e.g. Fall 2026 Cohort" value={coh.name} onChange={(e) => setCoh({ ...coh, name: e.target.value })} />
            </label>
            <label className="field-label">
              Start date
              <input type="date" value={coh.start_date} onChange={(e) => setCoh({ ...coh, start_date: e.target.value })} />
            </label>
            <button
              className="btn full"
              disabled={!coh.course_id || !coh.name.trim() || !coh.start_date}
              onClick={() => send(
                () => api.post("/cohorts", { ...coh, course_id: +coh.course_id }),
                () => setCoh({ course_id: "", name: "", start_date: "" })
              )}
            >
              Create cohort
            </button>
          </div>
        </div>
      </main>
    </>
  );
}
