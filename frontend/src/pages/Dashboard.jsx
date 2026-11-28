import { useEffect, useMemo, useState } from "react";
import api from "../api/client";
import Navbar from "../components/layout/Navbar";
import { useAuth } from "../context/AuthContext";
import { ROLE_LABEL } from "../utils/roles";
import {
  BookIcon, CalendarIcon, LayersIcon, LockIcon, SearchIcon, ShieldCheckIcon, SparkleIcon,
} from "../components/Icons";

export default function Dashboard() {
  const { user } = useAuth();
  const [courses, setCourses] = useState([]);
  const [cohorts, setCohorts] = useState([]);
  const [mods, setMods] = useState(null);
  const [query, setQuery] = useState("");
  const [err, setErr] = useState("");
  const [gender, setGender] = useState(() => localStorage.getItem("cohort_gender") || "");

  const load = async () => {
    setErr("");
    try {
      const [cRes, cohRes] = await Promise.all([api.get("/courses"), api.get("/cohorts")]);
      setCourses(cRes.data);
      setCohorts(cohRes.data);
    } catch (e) {
      setErr(e.response?.data?.detail || "Could not load courses");
    }
  };

  useEffect(() => { load(); }, []);

  const courseByTitle = useMemo(() => {
    const map = {};
    courses.forEach((c) => { map[c.title] = c; });
    return map;
  }, [courses]);

  const activeCohorts = cohorts.filter((c) => c.joined);
  const availableCohorts = cohorts.filter((c) => !c.joined);
  const filteredCatalog = availableCohorts.filter((c) => {
    const q = query.trim().toLowerCase();
    if (!q) return true;
    const course = courseByTitle[c.course_title];
    return (
      c.course_title.toLowerCase().includes(q) ||
      c.name.toLowerCase().includes(q) ||
      (course?.description || "").toLowerCase().includes(q)
    );
  });

  const join = async (id) => {
    setErr("");
    try {
      await api.post(`/cohorts/${id}/join`);
      await load();
    } catch (e) {
      setErr(e.response?.data?.detail || "Could not enroll in cohort");
    }
  };

  const view = async (c) => {
    setErr("");
    try {
      const { data } = await api.get(`/cohorts/${c.id}/modules`);
      setMods({ cohortId: c.id, cohort: c.name, courseTitle: c.course_title, items: data });
    } catch (e) {
      setErr(e.response?.data?.detail || "Could not load modules");
    }
  };

  const updateGender = (val) => {
    setGender(val);
    if (val) localStorage.setItem("cohort_gender", val);
    else localStorage.removeItem("cohort_gender");
  };

  const displayName = user?.name || ROLE_LABEL[user?.role] || "Member";

  return (
    <>
      <Navbar />
      <main className="page">
        <section className="portfolio-header">
          <p className="eyebrow">LEARNING PORTFOLIO</p>
          <h1 className="portfolio-title">Welcome back, {displayName}</h1>
          <p className="portfolio-sub">
            Modules unlock on schedule — check in regularly so nothing expires.
          </p>

          <div className="stat-split">
            <div className="stat-cell">
              <span className="stat-label">Active</span>
              <strong className="stat-value">{activeCohorts.length}</strong>
            </div>
            <div className="stat-cell">
              <span className="stat-label">Available</span>
              <strong className="stat-value">{availableCohorts.length}</strong>
            </div>
          </div>
        </section>

        <hr className="divider" />

        {err && <p className="err">{err}</p>}

        <section className="card demo-card">
          <div className="demo-head">
            <span className="blue-icon"><ShieldCheckIcon size={20} /></span>
            <h3 className="sans-title">Optional demographic information</h3>
          </div>
          <p className="muted">
            This is optional and used only in anonymous staff totals. You can change or remove your response at any time.
          </p>
          <label className="field-label">
            Gender
            <select value={gender} onChange={(e) => updateGender(e.target.value)}>
              <option value="">Choose an optional response</option>
              <option value="Female">Female</option>
              <option value="Male">Male</option>
              <option value="Non-binary">Non-binary</option>
              <option value="Prefer not to say">Prefer not to say</option>
            </select>
          </label>
          <p className="muted helper-text">Leave unanswered, or choose "Prefer not to say".</p>
          {gender && (
            <button className="text-btn" onClick={() => updateGender("")}>
              Remove response
            </button>
          )}
        </section>

        <section className="section-block">
          <div className="section-head">
            <span className="blue-icon"><LayersIcon size={20} /></span>
            <h2 className="section-title">Active courses</h2>
          </div>

          {!activeCohorts.length ? (
            <div className="empty-dashed">
              You haven't enrolled in any active courses yet. Pick one from the catalog below.
            </div>
          ) : (
            <div className="course-grid">
              {activeCohorts.map((c) => {
                const course = courseByTitle[c.course_title];
                const days = (course?.duration_weeks || 4) * 7;
                return (
                  <article className="course-card" key={c.id}>
                    <div className="course-card-top">
                      <span className="blue-icon"><BookIcon size={22} /></span>
                      <span className="course-meta-tag">{c.name}</span>
                    </div>
                    <div className="course-card-body">
                      <div className="course-title-row">
                        <h3 className="course-title">{c.course_title}</h3>
                        <span className="days-pill">{days}<br />days</span>
                      </div>
                      <p className="muted course-desc">
                        {course?.description || "Cohort-based course with scheduled drip modules."}
                      </p>

                      <div className="meta-split">
                        <div className="meta-cell">
                          <span className="meta-kicker">SCHEDULE</span>
                          <strong>Drip access</strong>
                        </div>
                        <div className="meta-cell">
                          <span className="meta-kicker">STARTS</span>
                          <strong>{c.start_date}</strong>
                        </div>
                      </div>

                      <button className="btn full" onClick={() => view(c)}>
                        Continue →
                      </button>
                    </div>
                  </article>
                );
              })}
            </div>
          )}
        </section>

        {mods && (
          <section className="card modules-panel">
            <div className="row between">
              <div>
                <p className="eyebrow">DRIP MODULES</p>
                <h3 className="section-title">{mods.courseTitle} — {mods.cohort}</h3>
              </div>
              <button className="btn ghost btn-sm" onClick={() => setMods(null)}>Close</button>
            </div>

            {!mods.items.length ? (
              <p className="muted">No modules have been added to this course yet.</p>
            ) : (
              <div className="module-list">
                {mods.items.map((m, idx) => (
                  <div className={m.released ? "module-item open" : "module-item locked"} key={m.id}>
                    <div className="row between">
                      <div className="row">
                        <span className={m.released ? "mod-badge live" : "mod-badge"}>
                          {m.released ? `Module ${idx + 1}` : <LockIcon size={13} />}
                        </span>
                        <strong>{m.title}</strong>
                      </div>
                      <small className="muted">
                        {m.released ? `Unlocked ${m.release_date}` : `Unlocks ${m.release_date}`}
                      </small>
                    </div>
                    {m.released && (
                      <p className="module-content">
                        {m.content || "No written content added for this module yet."}
                      </p>
                    )}
                  </div>
                ))}
              </div>
            )}
          </section>
        )}

        <section className="section-block">
          <div className="section-head">
            <span className="blue-icon"><BookIcon size={20} /></span>
            <h2 className="section-title">Course catalog</h2>
          </div>

          <div className="search-wrap">
            <span className="search-icon"><SearchIcon size={16} /></span>
            <input
              className="search-input"
              placeholder="Search courses"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
            />
          </div>

          {!filteredCatalog.length ? (
            <div className="empty-dashed">No other courses available right now.</div>
          ) : (
            <div className="course-grid">
              {filteredCatalog.map((c) => {
                const course = courseByTitle[c.course_title];
                const days = (course?.duration_weeks || 4) * 7;
                return (
                  <article className="course-card" key={c.id}>
                    <div className="course-card-top">
                      <span className="blue-icon"><BookIcon size={22} /></span>
                      <span className="course-meta-tag">Starts {c.start_date}</span>
                    </div>
                    <div className="course-card-body">
                      <span className="cohort-pill">
                        <SparkleIcon size={13} /> {days}-day cohort
                      </span>
                      <h3 className="course-title">{c.course_title}</h3>
                      <p className="muted course-desc">
                        {course?.description || "Join this cohort to unlock scheduled drip modules."}
                      </p>
                      <div className="catalog-meta">
                        <CalendarIcon size={15} />
                        <span>{c.name}</span>
                      </div>
                      <button className="btn ghost full" onClick={() => join(c.id)}>
                        Enroll now
                      </button>
                    </div>
                  </article>
                );
              })}
            </div>
          )}
        </section>
      </main>
    </>
  );
}
