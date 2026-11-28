import { useState } from "react";
import { Navigate } from "react-router-dom";
import AuthModal from "../components/auth/AuthModal";
import { useAuth } from "../context/AuthContext";
import { CapIcon, LayersIcon, LockIcon, PlayIcon } from "../components/Icons";

export default function Landing() {
  const [open, setOpen] = useState(false);
  const { user } = useAuth();
  if (user && !open) {
    return <Navigate to={user.status === "approved" ? user.redirect : "/status"} replace />;
  }

  const features = [
    {
      icon: <LockIcon size={20} />,
      title: "Sign in to see your course catalog",
      desc: "Browse active cohorts and enroll once your account is approved.",
    },
    {
      icon: <LayersIcon size={20} />,
      title: "Sign in to see course durations",
      desc: "Explore available courses grouped by study schedule and drip cadence.",
    },
    {
      icon: <PlayIcon size={20} />,
      title: "Pick up your next module",
      desc: "Sign in to return to your enrolled courses and module schedule.",
    },
  ];

  return (
    <div className="landing-wrap">
      <header className="nav">
        <div className="nav-inner">
          <div className="brand">
            <span className="brand-mark"><CapIcon size={20} /></span>
            <span className="brand-name">Cohort</span>
          </div>
          <button className="btn btn-sm" onClick={() => setOpen(true)}>Sign in →</button>
        </div>
      </header>

      <main className="page">
        <section className="hero">
          <p className="eyebrow">COHORT LEARNING</p>
          <h1 className="hero-title">Make room for what's next.</h1>
          <p className="hero-sub">
            Browse the course catalog, track drip-released modules, and learn alongside your cohort.
          </p>
          <button className="btn btn-lg" onClick={() => setOpen(true)}>Sign in →</button>
        </section>

        <section className="feature-grid">
          {features.map((f) => (
            <div className="card feature-card" key={f.title}>
              <div className="icon-badge">{f.icon}</div>
              <h3 className="sans-title">{f.title}</h3>
              <p className="muted">{f.desc}</p>
            </div>
          ))}
        </section>
      </main>

      <footer className="landing-footer">
        <div className="landing-footer-inner">
          <span className="serif-footer">Cohort</span>
          <span className="muted">Learning, one chapter at a time.</span>
        </div>
      </footer>

      {open && <AuthModal onClose={() => setOpen(false)} />}
    </div>
  );
}
