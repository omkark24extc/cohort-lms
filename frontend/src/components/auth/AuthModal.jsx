import { useState } from "react";
import { useNavigate } from "react-router-dom";
import api from "../../api/client";
import { useAuth } from "../../context/AuthContext";
import { CapIcon, CheckCircleIcon, ShieldCheckIcon } from "../Icons";

const empty = {
  first_name: "", last_name: "", mobile: "", country: "", city: "",
  who_you_are: "", demographic: "Choose not to answer",
  institution: "", bio: "", linkedin: "", agree_terms: false, agree_privacy: false,
};

export default function AuthModal({ onClose }) {
  const [mode, setMode] = useState("login");
  const [step, setStep] = useState(1);
  const [email, setEmail] = useState("");
  const [code, setCode] = useState("");
  const [qr, setQr] = useState(null);
  const [form, setForm] = useState(empty);
  const [err, setErr] = useState("");
  const { signIn } = useAuth();
  const nav = useNavigate();

  const set = (k) => (e) =>
    setForm({ ...form, [k]: e.target.type === "checkbox" ? e.target.checked : e.target.value });
  const run = async (fn) => {
    setErr("");
    try { await fn(); } catch (e) { setErr(e.response?.data?.detail || "Something went wrong"); }
  };

  // Email-only login: verifies email is registered; resumes Step 3 if incomplete.
  const login = () => run(async () => {
    const { data } = await api.post("/auth/login", {
  email: email.trim().toLowerCase(),
  code
});
    signIn(data);
    if (data.user.status === "incomplete") { setMode("signup"); setStep(3); }
    else nav(data.user.status === "approved" ? data.user.redirect : "/status");
  });
  const start = () => run(async () => {
    const { data } = await api.post("/auth/signup/start", { email });
    setQr(data); setStep(2);
  });
  const verify = () => run(async () => {
    const { data } = await api.post("/auth/signup/verify", { email, code });
    signIn(data); setCode(""); setStep(3);
  });
  const profile = () => run(async () => {
    const { data } = await api.post("/auth/signup/profile", form);
    signIn(data);
    if (data.user.status === "approved") nav(data.user.redirect);
    else setStep(4);
  });

  const field = (k, label, props = {}) => (
    <label className="field-label">
      {label}
      <input value={form[k]} onChange={set(k)} {...props} />
    </label>
  );

  const canSubmitProfile = Boolean(
    form.first_name && form.last_name && form.mobile &&
    form.country && form.city && form.who_you_are &&
    form.agree_terms && form.agree_privacy
  );

  return (
    <div className="overlay">
      <div className="modal">
        <button className="x" onClick={onClose} aria-label="Close">×</button>

        <div className="modal-head">
          <span className="brand-mark"><CapIcon size={20} /></span>
          <h2 className="modal-title">Welcome to Cohort</h2>
        </div>
        <p className="muted modal-sub">Sign in, or create an account in four guided steps.</p>

        <div className="tabs">
          <button
            className={mode === "login" ? "on" : ""}
            onClick={() => { setMode("login"); setErr(""); }}
          >
            Login
          </button>
          <button
            className={mode === "signup" ? "on" : ""}
            onClick={() => { setMode("signup"); setErr(""); }}
          >
            Signup
          </button>
        </div>

        {mode === "signup" && (
          <div className="stepper">
            {[1, 2, 3, 4].map((n, i) => (
              <div className="step-item" key={n}>
                <span className={n <= step ? "dot on" : "dot"}>
                  {n < step ? <CheckCircleIcon size={16} /> : n}
                </span>
                {i < 3 && <span className={n < step ? "step-line on" : "step-line"} />}
              </div>
            ))}
          </div>
        )}

        {mode === "login" && (
          <div className="stack">
            <label className="field-label">
              Email
              <input
                type="email"
                placeholder="you@example.com"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
              />
            </label>
            <label className="field-label">
  6-digit Authenticator Code
  <input
    type="text"
    inputMode="numeric"
    autoComplete="one-time-code"
    maxLength={6}
    placeholder="123456"
    value={code}
    onChange={(e) =>
      setCode(e.target.value.replace(/\D/g, ""))
    }
  />
</label>

<p className="muted helper-text">
  Enter your registered email and authenticator code.
</p>

<button
  className="btn full"
  disabled={!email.trim() || !/^\d{6}$/.test(code)}
  onClick={login}
>
  Login →
</button>
          </div>
        )}

        {mode === "signup" && step === 1 && (
          <div className="stack">
            <label className="field-label">
              Email
              <input
                type="email"
                placeholder="you@example.com"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
              />
            </label>
            <div className="note-box">
              No password to remember — your authenticator app is your key. You'll scan a QR code next.
            </div>
            <button className="btn full" disabled={!email} onClick={start}>Continue to 2FA setup</button>
          </div>
        )}

        {mode === "signup" && step === 2 && qr && (
          <div className="stack">
            <div className="qrbox">
              <img src={qr.qr} alt="2FA QR code" width="184" height="184" />
              <p className="muted">Scan with Google Authenticator, 1Password or Authy.</p>
              <code className="secret-code">{qr.secret}</code>
            </div>
            <label className="field-label">
              6-digit security code
              <input
                inputMode="numeric"
                maxLength={6}
                placeholder="123456"
                value={code}
                onChange={(e) => setCode(e.target.value)}
              />
            </label>
            <button className="btn full" disabled={code.length !== 6} onClick={verify}>
              Verify activation
            </button>
          </div>
        )}

        {mode === "signup" && step === 3 && (
          <div className="scroll stack">
            <label className="field-label">
              Who you are *
              <select value={form.who_you_are} onChange={set("who_you_are")}>
                <option value="">Select an option</option>
                <option>Student</option>
                <option>Working Professional</option>
              </select>
            </label>
            <label className="field-label">
              Demographic (optional)
              <select value={form.demographic} onChange={set("demographic")}>
                <option>Choose not to answer</option>
                <option>Female</option>
                <option>Male</option>
                <option>Non-binary</option>
              </select>
            </label>

            <h4 className="form-section">1. Personal information</h4>
            {field("first_name", "First name *")}
            {field("last_name", "Last name *")}
            <label className="field-label">
              Email *
              <input value={email} readOnly className="readonly-input" />
            </label>
            {field("mobile", "Mobile number *", { type: "tel" })}
            {field("country", "Country *")}
            {field("city", "City *")}

            <h4 className="form-section">2. Education information</h4>
            {field("institution", "Institution / College / University name")}

            <h4 className="form-section">3. Tell about yourself</h4>
            <textarea
              rows="4"
              placeholder="A few lines about your background and goals"
              value={form.bio}
              onChange={set("bio")}
            />

            <h4 className="form-section">4. LinkedIn profile</h4>
            {field("linkedin", "", { placeholder: "https://linkedin.com/in/username" })}

            <h4 className="form-section">5. Agreement</h4>
            <label className="check">
              <input type="checkbox" checked={form.agree_terms} onChange={set("agree_terms")} />
              <span>I agree to the Terms &amp; Conditions</span>
            </label>
            <label className="check">
              <input type="checkbox" checked={form.agree_privacy} onChange={set("agree_privacy")} />
              <span>I have read the Privacy Policy</span>
            </label>

            <div className="note-box">
              Everyone joins as a Member. Only the Super Admin can change an account's role later.
            </div>
            <button className="btn full" disabled={!canSubmitProfile} onClick={profile}>
              Create profile
            </button>
          </div>
        )}

        {mode === "signup" && step === 4 && (
          <div className="review-box">
            <div className="review-icon"><ShieldCheckIcon size={28} /></div>
            <h3 className="serif-title">Your account is under review</h3>
            <p className="muted">
              An Admin or Manager is reviewing your request. You'll unlock the full site as soon as it's approved.
            </p>
            <button className="btn ghost full" onClick={() => nav("/status")}>
              Go to status page
            </button>
          </div>
        )}

        {err && <p className="err">{err}</p>}
      </div>
    </div>
  );
}
