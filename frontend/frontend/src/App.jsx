import { useState, useEffect, useRef } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { LineChart, Line, XAxis, YAxis, Tooltip, ResponsiveContainer, AreaChart, Area } from "recharts";

const API = "http://127.0.0.1:8000";

// ─── GLOBAL STYLES ───────────────────────────────────────────────────────────
const GlobalStyle = () => (
  <style>{`
    @import url('https://fonts.googleapis.com/css2?family=Bebas+Neue&family=DM+Sans:wght@300;400;500;600&family=DM+Mono:wght@400;500&display=swap');

    *, *::before, *::after { box-sizing: border-box; margin: 0; padding: 0; }

    :root {
      --bg: #07080d;
      --surface: #0d0f18;
      --surface2: #12151f;
      --border: rgba(255,255,255,0.07);
      --border-bright: rgba(255,255,255,0.15);
      --text: #f0f2f8;
      --muted: #5a5f74;
      --accent: #00e5a0;
      --accent2: #0066ff;
      --accent3: #ff4f6d;
      --accent-glow: rgba(0,229,160,0.15);
    }

    html, body, #root { height: 100%; }
    body {
      background: var(--bg);
      color: var(--text);
      font-family: 'DM Sans', sans-serif;
      font-size: 15px;
      line-height: 1.6;
      overflow-x: hidden;
    }

    ::-webkit-scrollbar { width: 4px; }
    ::-webkit-scrollbar-track { background: transparent; }
    ::-webkit-scrollbar-thumb { background: var(--border-bright); border-radius: 2px; }

    ::selection { background: var(--accent); color: #000; }

    input, select, textarea {
      font-family: 'DM Sans', sans-serif;
      font-size: 14px;
    }

    .fade-in { animation: fadeIn 0.4s ease forwards; }
    @keyframes fadeIn { from { opacity: 0; transform: translateY(8px); } to { opacity: 1; transform: translateY(0); } }

    .pulse-dot {
      width: 8px; height: 8px; border-radius: 50%; background: var(--accent);
      animation: pulse 2s infinite;
    }
    @keyframes pulse {
      0%, 100% { box-shadow: 0 0 0 0 rgba(0,229,160,0.4); }
      50% { box-shadow: 0 0 0 6px rgba(0,229,160,0); }
    }

    .shimmer {
      background: linear-gradient(90deg, var(--surface2) 25%, #1a1e2e 50%, var(--surface2) 75%);
      background-size: 200% 100%;
      animation: shimmer 1.5s infinite;
    }
    @keyframes shimmer { 0% { background-position: 200% 0; } 100% { background-position: -200% 0; } }

    .card {
      background: var(--surface);
      border: 1px solid var(--border);
      border-radius: 16px;
      transition: border-color 0.2s;
    }
    .card:hover { border-color: var(--border-bright); }

    .btn {
      display: inline-flex; align-items: center; justify-content: center; gap: 8px;
      padding: 12px 24px; border-radius: 10px; border: none;
      font-family: 'DM Sans', sans-serif; font-weight: 600; font-size: 14px;
      cursor: pointer; transition: all 0.2s; letter-spacing: 0.02em;
    }
    .btn:disabled { opacity: 0.5; cursor: not-allowed; }
    .btn-primary {
      background: var(--accent); color: #000;
    }
    .btn-primary:not(:disabled):hover { background: #00fbb3; transform: translateY(-1px); box-shadow: 0 8px 24px rgba(0,229,160,0.3); }
    .btn-secondary {
      background: var(--surface2); color: var(--text); border: 1px solid var(--border);
    }
    .btn-secondary:not(:disabled):hover { border-color: var(--border-bright); background: #1a1e2e; }
    .btn-danger { background: rgba(255,79,109,0.15); color: var(--accent3); border: 1px solid rgba(255,79,109,0.2); }
    .btn-danger:hover { background: rgba(255,79,109,0.25); }
    .btn-ghost { background: transparent; color: var(--muted); border: 1px solid var(--border); }
    .btn-ghost:hover { color: var(--text); border-color: var(--border-bright); }

    .input {
      width: 100%; padding: 11px 14px;
      background: var(--surface2); border: 1px solid var(--border);
      border-radius: 10px; color: var(--text);
      transition: border-color 0.2s, box-shadow 0.2s; outline: none;
    }
    .input:focus { border-color: var(--accent); box-shadow: 0 0 0 3px var(--accent-glow); }
    .input::placeholder { color: var(--muted); }

    .label {
      display: block; font-size: 12px; font-weight: 500;
      color: var(--muted); letter-spacing: 0.08em; text-transform: uppercase;
      margin-bottom: 6px;
    }

    .tag {
      display: inline-flex; align-items: center; gap: 5px;
      padding: 4px 10px; border-radius: 20px; font-size: 12px; font-weight: 500;
      background: var(--surface2); border: 1px solid var(--border); color: var(--muted);
    }
    .tag-green { background: rgba(0,229,160,0.08); border-color: rgba(0,229,160,0.2); color: var(--accent); }
    .tag-blue { background: rgba(0,102,255,0.08); border-color: rgba(0,102,255,0.2); color: #4d94ff; }
    .tag-red { background: rgba(255,79,109,0.08); border-color: rgba(255,79,109,0.2); color: var(--accent3); }

    .section-title {
      font-family: 'Bebas Neue', sans-serif;
      font-size: 28px; letter-spacing: 0.05em; color: var(--text);
      line-height: 1.1;
    }

    .nav {
      position: fixed; top: 0; left: 0; right: 0; z-index: 100;
      background: rgba(7,8,13,0.85); backdrop-filter: blur(20px);
      border-bottom: 1px solid var(--border);
      padding: 0 32px; height: 64px;
      display: flex; align-items: center; justify-content: space-between;
    }

    .sidebar {
      position: fixed; left: 0; top: 64px; bottom: 0;
      width: 220px; background: var(--surface);
      border-right: 1px solid var(--border);
      padding: 24px 12px;
      display: flex; flex-direction: column; gap: 4px;
      overflow-y: auto;
    }

    .nav-item {
      display: flex; align-items: center; gap: 10px;
      padding: 10px 12px; border-radius: 10px;
      cursor: pointer; transition: all 0.15s;
      color: var(--muted); font-size: 14px; font-weight: 500;
      border: none; background: transparent; width: 100%; text-align: left;
    }
    .nav-item:hover { background: var(--surface2); color: var(--text); }
    .nav-item.active { background: var(--accent-glow); color: var(--accent); border: 1px solid rgba(0,229,160,0.15); }

    .main { margin-left: 220px; padding-top: 64px; min-height: 100vh; }
    .page { padding: 40px; }

    .grid-2 { display: grid; grid-template-columns: 1fr 1fr; gap: 20px; }
    .grid-3 { display: grid; grid-template-columns: 1fr 1fr 1fr; gap: 20px; }
    .grid-auto { display: grid; grid-template-columns: repeat(auto-fit, minmax(280px, 1fr)); gap: 20px; }

    .chat-bubble-user {
      align-self: flex-end; background: var(--accent2);
      padding: 10px 14px; border-radius: 14px 14px 4px 14px;
      max-width: 75%; font-size: 14px; line-height: 1.5;
    }
    .chat-bubble-ai {
      align-self: flex-start; background: var(--surface2); border: 1px solid var(--border);
      padding: 10px 14px; border-radius: 14px 14px 14px 4px;
      max-width: 75%; font-size: 14px; line-height: 1.5; white-space: pre-wrap;
    }

    .stat-card {
      background: var(--surface); border: 1px solid var(--border);
      border-radius: 14px; padding: 20px;
      transition: all 0.2s;
    }
    .stat-card:hover { border-color: var(--border-bright); transform: translateY(-2px); }

    .plan-output {
      background: var(--surface2); border: 1px solid var(--border);
      border-radius: 12px; padding: 20px;
      font-size: 13px; line-height: 1.8; color: #c8ccd8;
      white-space: pre-wrap; max-height: 400px; overflow-y: auto;
      font-family: 'DM Mono', monospace;
    }

    @media (max-width: 900px) {
      .sidebar { display: none; }
      .main { margin-left: 0; }
      .grid-2, .grid-3 { grid-template-columns: 1fr; }
    }
  `}</style>
);

// ─── ICONS ───────────────────────────────────────────────────────────────────
const Icon = ({ d, size = 18, color = "currentColor", stroke = 1.8 }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth={stroke} strokeLinecap="round" strokeLinejoin="round">
    <path d={d} />
  </svg>
);

const Icons = {
  dumbbell: "M6.5 6.5h11M6.5 17.5h11M3 9.5l3-3m12 0l3 3M3 14.5l3 3m12 0l3-3",
  nutrition: "M3 6h18M3 12h18M3 18h18",
  bot: "M12 2a2 2 0 012 2v1h2a2 2 0 012 2v2a2 2 0 01-2 2h-1v1a2 2 0 01-2 2H9a2 2 0 01-2-2v-1H6a2 2 0 01-2-2V7a2 2 0 012-2h2V4a2 2 0 012-2zm0 6v.01M9 10v.01M15 10v.01",
  chart: "M3 3v18h18M7 16l4-4 4 4 4-4",
  play: "M5 3l14 9-14 9V3z",
  star: "M12 2l3.09 6.26L22 9.27l-5 4.87 1.18 6.88L12 17.77l-6.18 3.25L7 14.14 2 9.27l6.91-1.01L12 2z",
  user: "M20 21v-2a4 4 0 00-4-4H8a4 4 0 00-4 4v2M12 3a4 4 0 100 8 4 4 0 000-8z",
  logout: "M9 21H5a2 2 0 01-2-2V5a2 2 0 012-2h4M16 17l5-5-5-5M21 12H9",
  check: "M20 6L9 17l-5-5",
  arrow: "M5 12h14M12 5l7 7-7 7",
  flame: "M12 2c0 0-5 5-5 10a5 5 0 0010 0C17 7 12 2 12 2z",
  target: "M12 22a10 10 0 100-20 10 10 0 000 20zM12 18a6 6 0 100-12 6 6 0 000 12zM12 14a2 2 0 100-4 2 2 0 000 4z",
  refresh: "M23 4v6h-6M1 20v-6h6M3.51 9a9 9 0 0114.85-3.36L23 10M1 14l4.64 4.36A9 9 0 0020.49 15",
  zap: "M13 2L3 14h9l-1 8 10-12h-9l1-8z",
  heart: "M20.84 4.61a5.5 5.5 0 00-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 00-7.78 7.78l1.06 1.06L12 21.23l7.78-7.78 1.06-1.06a5.5 5.5 0 000-7.78z",
  send: "M22 2L11 13M22 2l-7 20-4-9-9-4 20-7z",
  trash: "M3 6h18M8 6V4h8v2M19 6l-1 14H6L5 6",
  trophy: "M8 21h8M12 17v4M17 3H7L5 9c0 3.3 3.1 6 7 6s7-2.7 7-6l-2-6zM5 9H3M19 9h2",
};

// ─── LOADING SPINNER ─────────────────────────────────────────────────────────
const Spinner = ({ size = 16 }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5">
    <circle cx="12" cy="12" r="10" strokeOpacity="0.2" />
    <path d="M12 2a10 10 0 0110 10" style={{ animation: "spin 0.8s linear infinite" }} />
    <style>{`@keyframes spin { to { transform: rotate(360deg); transform-origin: center; } }`}</style>
  </svg>
);

// ─── LOGIN / ONBOARDING ───────────────────────────────────────────────────────
function OnboardingPage({ onComplete }) {
  const [step, setStep] = useState(0); // 0 = welcome, 1 = profile form
  const [form, setForm] = useState({
    name: "", age: "", weight: "", goal: "Lose Weight",
    diet: "No preference", fitness_level: "Beginner",
    health_conditions: "", lifestyle: "Sedentary"
  });
  const [saving, setSaving] = useState(false);
  const set = (k, v) => setForm(p => ({ ...p, [k]: v }));

  const goals = ["Lose Weight", "Build Muscle", "Improve Endurance", "Stay Healthy", "Increase Flexibility"];
  const diets = ["No preference", "Vegan", "Vegetarian", "Keto", "Paleo", "Mediterranean", "Gluten-free"];
  const levels = ["Beginner", "Intermediate", "Advanced"];
  const lifestyles = ["Sedentary", "Lightly Active", "Moderately Active", "Very Active"];

  const handleSubmit = async () => {
    if (!form.name || !form.age || !form.weight) return;
    setSaving(true);
    try {
      await fetch(`${API}/save-profile`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          age: parseInt(form.age), weight: parseInt(form.weight),
          goal: form.goal, diet: form.diet, fitness_level: form.fitness_level,
          health_conditions: form.health_conditions, lifestyle: form.lifestyle
        })
      });
      onComplete(form);
    } catch (e) {
      console.error(e);
    }
    setSaving(false);
  };

  return (
    <div style={{
      minHeight: "100vh", display: "flex", alignItems: "center", justifyContent: "center",
      background: "var(--bg)", padding: "20px", position: "relative", overflow: "hidden"
    }}>
      {/* BG decoration */}
      <div style={{
        position: "absolute", top: "-20%", right: "-10%", width: "600px", height: "600px",
        borderRadius: "50%", background: "radial-gradient(circle, rgba(0,229,160,0.04) 0%, transparent 70%)",
        pointerEvents: "none"
      }} />
      <div style={{
        position: "absolute", bottom: "-20%", left: "-10%", width: "500px", height: "500px",
        borderRadius: "50%", background: "radial-gradient(circle, rgba(0,102,255,0.05) 0%, transparent 70%)",
        pointerEvents: "none"
      }} />

      <AnimatePresence mode="wait">
        {step === 0 ? (
          <motion.div key="welcome"
            initial={{ opacity: 0, y: 30 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -20 }}
            style={{ textAlign: "center", maxWidth: "520px", width: "100%" }}
          >
            <div style={{ display: "inline-flex", alignItems: "center", gap: "10px", marginBottom: "32px" }}>
              <div style={{
                width: 48, height: 48, borderRadius: "12px",
                background: "linear-gradient(135deg, var(--accent), #00b377)",
                display: "flex", alignItems: "center", justifyContent: "center"
              }}>
                <Icon d={Icons.zap} size={24} color="#000" stroke={2.5} />
              </div>
              <span style={{ fontFamily: "Bebas Neue", fontSize: "32px", letterSpacing: "0.08em" }}>AROMI AI</span>
            </div>

            <h1 style={{ fontFamily: "Bebas Neue", fontSize: "64px", letterSpacing: "0.03em", lineHeight: 1, marginBottom: "16px" }}>
              YOUR PERSONAL<br />
              <span style={{ color: "var(--accent)" }}>FITNESS ENGINE</span>
            </h1>
            <p style={{ color: "var(--muted)", fontSize: "16px", marginBottom: "40px", lineHeight: 1.7 }}>
              AI-powered coaching that adapts to you. Personalized workouts,<br />
              nutrition plans, and real-time guidance — all in one place.
            </p>

            <div style={{ display: "flex", gap: "12px", justifyContent: "center", marginBottom: "40px", flexWrap: "wrap" }}>
              {["Adaptive Plans", "AI Coach", "Progress Tracking", "Nutrition Lab"].map(f => (
                <span key={f} className="tag tag-green">{f}</span>
              ))}
            </div>

            <button className="btn btn-primary" style={{ fontSize: "16px", padding: "16px 48px" }}
              onClick={() => setStep(1)}>
              Get Started <Icon d={Icons.arrow} size={18} color="#000" />
            </button>
            <p style={{ color: "var(--muted)", fontSize: "12px", marginTop: "16px" }}>
              Takes less than 2 minutes to set up
            </p>
          </motion.div>
        ) : (
          <motion.div key="form"
            initial={{ opacity: 0, y: 30 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -20 }}
            style={{ width: "100%", maxWidth: "560px" }}
          >
            <div className="card" style={{ padding: "40px" }}>
              <div style={{ marginBottom: "32px" }}>
                <p style={{ color: "var(--accent)", fontSize: "12px", fontWeight: 600, letterSpacing: "0.1em", textTransform: "uppercase", marginBottom: "8px" }}>
                  Step 1 of 1
                </p>
                <h2 style={{ fontFamily: "Bebas Neue", fontSize: "36px", letterSpacing: "0.05em" }}>
                  Build Your Profile
                </h2>
                <p style={{ color: "var(--muted)", fontSize: "14px" }}>
                  Your AI coach uses this to create perfectly tailored plans
                </p>
              </div>

              <div style={{ display: "flex", flexDirection: "column", gap: "18px" }}>
                <div>
                  <label className="label">Your Name</label>
                  <input className="input" placeholder="e.g. Alex Johnson" value={form.name} onChange={e => set("name", e.target.value)} />
                </div>

                <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "12px" }}>
                  <div>
                    <label className="label">Age</label>
                    <input className="input" type="number" placeholder="25" value={form.age} onChange={e => set("age", e.target.value)} />
                  </div>
                  <div>
                    <label className="label">Weight (kg)</label>
                    <input className="input" type="number" placeholder="72" value={form.weight} onChange={e => set("weight", e.target.value)} />
                  </div>
                </div>

                <div>
                  <label className="label">Primary Goal</label>
                  <div style={{ display: "flex", flexWrap: "wrap", gap: "8px" }}>
                    {goals.map(g => (
                      <button key={g} onClick={() => set("goal", g)}
                        style={{
                          padding: "8px 14px", borderRadius: "8px", border: "1px solid",
                          borderColor: form.goal === g ? "var(--accent)" : "var(--border)",
                          background: form.goal === g ? "var(--accent-glow)" : "var(--surface2)",
                          color: form.goal === g ? "var(--accent)" : "var(--muted)",
                          cursor: "pointer", fontSize: "13px", fontWeight: 500, fontFamily: "DM Sans",
                          transition: "all 0.15s"
                        }}>
                        {g}
                      </button>
                    ))}
                  </div>
                </div>

                <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "12px" }}>
                  <div>
                    <label className="label">Fitness Level</label>
                    <select className="input" value={form.fitness_level} onChange={e => set("fitness_level", e.target.value)}>
                      {levels.map(l => <option key={l}>{l}</option>)}
                    </select>
                  </div>
                  <div>
                    <label className="label">Lifestyle</label>
                    <select className="input" value={form.lifestyle} onChange={e => set("lifestyle", e.target.value)}>
                      {lifestyles.map(l => <option key={l}>{l}</option>)}
                    </select>
                  </div>
                </div>

                <div>
                  <label className="label">Diet Preference</label>
                  <select className="input" value={form.diet} onChange={e => set("diet", e.target.value)}>
                    {diets.map(d => <option key={d}>{d}</option>)}
                  </select>
                </div>

                <div>
                  <label className="label">Health Conditions <span style={{ color: "var(--muted)", textTransform: "none", letterSpacing: 0 }}>(optional)</span></label>
                  <input className="input" placeholder="e.g. bad knees, asthma, diabetes..." value={form.health_conditions} onChange={e => set("health_conditions", e.target.value)} />
                </div>
              </div>

              <button className="btn btn-primary" style={{ width: "100%", marginTop: "28px", fontSize: "15px", padding: "14px" }}
                onClick={handleSubmit} disabled={saving || !form.name || !form.age || !form.weight}>
                {saving ? <><Spinner /> Creating your plan...</> : <>Launch My Dashboard <Icon d={Icons.arrow} size={16} color="#000" /></>}
              </button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

// ─── WORKOUT PAGE ─────────────────────────────────────────────────────────────
function WorkoutPage({ profile }) {
  const [plan, setPlan] = useState("");
  const [loading, setLoading] = useState(false);
  const [location, setLocation] = useState("home");
  const [time, setTime] = useState("45 minutes");
  const [feedback, setFeedback] = useState("");
  const [fbSaved, setFbSaved] = useState(false);

  const generate = async () => {
    setLoading(true); setPlan("");
    const res = await fetch(`${API}/generate-workout`, {
      method: "POST", headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ location, time })
    });
    const d = await res.json();
    setPlan(d.workout_plan || d.error || "");
    setLoading(false);
  };

  const saveFeedback = async (rating) => {
    await fetch(`${API}/save-feedback`, {
      method: "POST", headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ plan_type: "workout", rating, notes: feedback })
    });
    setFbSaved(true);
  };

  return (
    <div className="page fade-in">
      <div style={{ marginBottom: "32px" }}>
        <p style={{ color: "var(--accent)", fontSize: "12px", fontWeight: 600, letterSpacing: "0.1em", textTransform: "uppercase", marginBottom: "6px" }}>
          Adaptive Training
        </p>
        <h1 className="section-title" style={{ fontSize: "40px" }}>WORKOUT ENGINE</h1>
        <p style={{ color: "var(--muted)", marginTop: "6px" }}>
          Plans tailored to your level, location, and previous feedback
        </p>
      </div>

      <div className="grid-2" style={{ marginBottom: "24px" }}>
        <div className="card" style={{ padding: "24px" }}>
          <h3 style={{ fontWeight: 600, marginBottom: "16px" }}>Configure Your Session</h3>
          <div style={{ display: "flex", flexDirection: "column", gap: "14px" }}>
            <div>
              <label className="label">Location</label>
              <div style={{ display: "flex", gap: "8px" }}>
                {["home", "gym", "outdoor"].map(l => (
                  <button key={l} onClick={() => setLocation(l)}
                    className="btn" style={{
                      flex: 1, padding: "10px",
                      background: location === l ? "var(--accent-glow)" : "var(--surface2)",
                      border: `1px solid ${location === l ? "rgba(0,229,160,0.3)" : "var(--border)"}`,
                      color: location === l ? "var(--accent)" : "var(--muted)",
                      textTransform: "capitalize"
                    }}>
                    {l}
                  </button>
                ))}
              </div>
            </div>
            <div>
              <label className="label">Session Duration</label>
              <div style={{ display: "flex", gap: "8px", flexWrap: "wrap" }}>
                {["20 minutes", "30 minutes", "45 minutes", "60 minutes", "90 minutes"].map(t => (
                  <button key={t} onClick={() => setTime(t)}
                    className="btn" style={{
                      padding: "8px 12px",
                      background: time === t ? "var(--accent-glow)" : "var(--surface2)",
                      border: `1px solid ${time === t ? "rgba(0,229,160,0.3)" : "var(--border)"}`,
                      color: time === t ? "var(--accent)" : "var(--muted)", fontSize: "13px"
                    }}>
                    {t}
                  </button>
                ))}
              </div>
            </div>
            <button className="btn btn-primary" style={{ marginTop: "8px" }} onClick={generate} disabled={loading}>
              {loading ? <><Spinner />Generating Plan...</> : <><Icon d={Icons.zap} size={16} color="#000" />Generate Workout</>}
            </button>
          </div>
        </div>

        <div className="card" style={{ padding: "24px" }}>
          <h3 style={{ fontWeight: 600, marginBottom: "4px" }}>Your Profile</h3>
          <p style={{ color: "var(--muted)", fontSize: "13px", marginBottom: "16px" }}>Used to personalize your plan</p>
          <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "12px" }}>
            {[
              ["Goal", profile.goal],
              ["Level", profile.fitness_level],
              ["Weight", `${profile.weight} kg`],
              ["Lifestyle", profile.lifestyle],
            ].map(([k, v]) => (
              <div key={k} style={{ background: "var(--surface2)", borderRadius: "10px", padding: "12px" }}>
                <p style={{ color: "var(--muted)", fontSize: "11px", textTransform: "uppercase", letterSpacing: "0.08em", marginBottom: "4px" }}>{k}</p>
                <p style={{ fontWeight: 600, fontSize: "14px" }}>{v}</p>
              </div>
            ))}
          </div>
        </div>
      </div>

      {loading && (
        <div className="card" style={{ padding: "40px", textAlign: "center" }}>
          <div style={{ color: "var(--accent)", marginBottom: "12px", display: "flex", justifyContent: "center" }}><Spinner size={32} /></div>
          <p style={{ color: "var(--muted)" }}>Building your personalized workout plan...</p>
        </div>
      )}

      {plan && !loading && (
        <motion.div initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }}>
          <div className="card" style={{ padding: "28px" }}>
            <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: "20px" }}>
              <h3 style={{ fontWeight: 600 }}>Your Workout Plan</h3>
              <span className="tag tag-green"><div className="pulse-dot" />Ready</span>
            </div>
            <div className="plan-output">{plan}</div>

            {!fbSaved && (
              <div style={{ marginTop: "24px", paddingTop: "20px", borderTop: "1px solid var(--border)" }}>
                <p style={{ fontWeight: 500, marginBottom: "12px" }}>Rate this plan</p>
                <div style={{ display: "flex", gap: "10px", marginBottom: "12px" }}>
                  {["too easy", "just right", "too hard"].map(r => (
                    <button key={r} className="btn btn-ghost" style={{ flex: 1 }} onClick={() => saveFeedback(r)}>
                      {r === "too easy" ? "😴" : r === "just right" ? "✅" : "😓"} {r}
                    </button>
                  ))}
                </div>
                <input className="input" placeholder="Additional feedback (optional)..." value={feedback} onChange={e => setFeedback(e.target.value)} />
              </div>
            )}
            {fbSaved && <p style={{ color: "var(--accent)", fontSize: "13px", marginTop: "16px" }}>✓ Feedback saved — next plan will adapt!</p>}
          </div>
        </motion.div>
      )}
    </div>
  );
}

// ─── NUTRITION PAGE ────────────────────────────────────────────────────────────
function NutritionPage({ profile }) {
  const [plan, setPlan] = useState("");
  const [loading, setLoading] = useState(false);
  const [allergies, setAllergies] = useState("");
  const [fbSaved, setFbSaved] = useState(false);

  const generate = async () => {
    setLoading(true); setPlan("");
    const res = await fetch(`${API}/generate-meal-plan`, {
      method: "POST", headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ allergies: allergies || "none" })
    });
    const d = await res.json();
    setPlan(d.meal_plan || d.error || "");
    setLoading(false);
  };

  return (
    <div className="page fade-in">
      <div style={{ marginBottom: "32px" }}>
        <p style={{ color: "var(--accent)", fontSize: "12px", fontWeight: 600, letterSpacing: "0.1em", textTransform: "uppercase", marginBottom: "6px" }}>
          Adaptive Nutrition
        </p>
        <h1 className="section-title" style={{ fontSize: "40px" }}>NUTRITION LAB</h1>
        <p style={{ color: "var(--muted)", marginTop: "6px" }}>
          Calorie-targeted meal plans with macros, tailored to your goal
        </p>
      </div>

      <div className="grid-2" style={{ marginBottom: "24px" }}>
        <div className="card" style={{ padding: "24px" }}>
          <h3 style={{ fontWeight: 600, marginBottom: "16px" }}>Configure Your Plan</h3>
          <div style={{ display: "flex", flexDirection: "column", gap: "14px" }}>
            <div>
              <label className="label">Allergies / Restrictions</label>
              <input className="input" placeholder="e.g. nuts, dairy, gluten..." value={allergies} onChange={e => setAllergies(e.target.value)} />
            </div>
            <div style={{ background: "var(--surface2)", borderRadius: "10px", padding: "14px" }}>
              <p style={{ color: "var(--muted)", fontSize: "12px", marginBottom: "4px" }}>Based on your profile</p>
              <p style={{ fontSize: "13px" }}>
                <strong>{profile.diet}</strong> diet · <strong>{profile.goal}</strong> goal
              </p>
            </div>
            <button className="btn btn-primary" onClick={generate} disabled={loading}>
              {loading ? <><Spinner />Calibrating...</> : <><Icon d={Icons.flame} size={16} color="#000" />Generate Meal Plan</>}
            </button>
          </div>
        </div>

        <div className="card" style={{ padding: "24px" }}>
          <h3 style={{ fontWeight: 600, marginBottom: "16px" }}>What's included</h3>
          {[
            ["🌅", "Breakfast", "High-protein morning fuel"],
            ["☀️", "Lunch", "Balanced midday meal"],
            ["🌙", "Dinner", "Recovery-focused dinner"],
            ["🍎", "Snacks", "Smart snacks between meals"],
          ].map(([icon, title, desc]) => (
            <div key={title} style={{ display: "flex", gap: "12px", padding: "10px 0", borderBottom: "1px solid var(--border)" }}>
              <span style={{ fontSize: "20px" }}>{icon}</span>
              <div>
                <p style={{ fontWeight: 500, fontSize: "14px" }}>{title}</p>
                <p style={{ color: "var(--muted)", fontSize: "12px" }}>{desc}</p>
              </div>
            </div>
          ))}
        </div>
      </div>

      {loading && (
        <div className="card" style={{ padding: "40px", textAlign: "center" }}>
          <div style={{ color: "var(--accent)", marginBottom: "12px", display: "flex", justifyContent: "center" }}><Spinner size={32} /></div>
          <p style={{ color: "var(--muted)" }}>Calibrating your nutrition plan...</p>
        </div>
      )}

      {plan && !loading && (
        <motion.div initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }}>
          <div className="card" style={{ padding: "28px" }}>
            <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: "20px" }}>
              <h3 style={{ fontWeight: 600 }}>Your Meal Plan</h3>
              <span className="tag tag-green"><div className="pulse-dot" />Ready</span>
            </div>
            <div className="plan-output">{plan}</div>
            {!fbSaved && (
              <div style={{ marginTop: "20px", paddingTop: "16px", borderTop: "1px solid var(--border)" }}>
                <p style={{ fontWeight: 500, marginBottom: "10px" }}>Rate this plan</p>
                <div style={{ display: "flex", gap: "10px" }}>
                  {["too bland", "just right", "too complex"].map(r => (
                    <button key={r} className="btn btn-ghost" style={{ flex: 1 }} onClick={async () => {
                      await fetch(`${API}/save-feedback`, {
                        method: "POST", headers: { "Content-Type": "application/json" },
                        body: JSON.stringify({ plan_type: "meal", rating: r, notes: "" })
                      });
                      setFbSaved(true);
                    }}>
                      {r}
                    </button>
                  ))}
                </div>
              </div>
            )}
            {fbSaved && <p style={{ color: "var(--accent)", fontSize: "13px", marginTop: "12px" }}>✓ Feedback saved!</p>}
          </div>
        </motion.div>
      )}
    </div>
  );
}

// ─── AI COACH PAGE ────────────────────────────────────────────────────────────
function CoachPage({ profile }) {
  const [messages, setMessages] = useState([
    { role: "assistant", text: `Hey ${profile.name}! I'm AroMi, your AI fitness coach. I can help you with workouts, nutrition, form tips, recovery strategies — anything health and fitness related. What's on your mind?` }
  ]);
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);
  const endRef = useRef(null);

  useEffect(() => { endRef.current?.scrollIntoView({ behavior: "smooth" }); }, [messages]);

  const send = async () => {
    if (!input.trim() || loading) return;
    const q = input; setInput("");
    setMessages(p => [...p, { role: "user", text: q }]);
    setLoading(true);

    const res = await fetch(`${API}/ai-coach`, {
      method: "POST", headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ question: q })
    });
    const d = await res.json();
    setMessages(p => [...p, { role: "assistant", text: d.answer }]);
    setLoading(false);
  };

  const clearChat = async () => {
    await fetch(`${API}/clear-chat`, { method: "POST" });
    setMessages([{ role: "assistant", text: `Chat cleared. How can I help you, ${profile.name}?` }]);
  };

  const suggestions = [
    "How do I improve my squat form?",
    "What should I eat before a workout?",
    "How many rest days do I need?",
    "Help me overcome a weight loss plateau",
  ];

  return (
    <div className="page fade-in" style={{ display: "flex", flexDirection: "column", height: "calc(100vh - 64px)", paddingBottom: "0" }}>
      <div style={{ marginBottom: "24px", flexShrink: 0 }}>
        <p style={{ color: "var(--accent)", fontSize: "12px", fontWeight: 600, letterSpacing: "0.1em", textTransform: "uppercase", marginBottom: "6px" }}>
          Agentic AI
        </p>
        <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between" }}>
          <div>
            <h1 className="section-title" style={{ fontSize: "40px" }}>AI COACH</h1>
            <p style={{ color: "var(--muted)", marginTop: "4px" }}>Multi-turn coach with access to workout & nutrition tools</p>
          </div>
          <button className="btn btn-ghost" onClick={clearChat}><Icon d={Icons.trash} size={14} /> Clear Chat</button>
        </div>
      </div>

      <div style={{ flex: 1, overflowY: "auto", display: "flex", flexDirection: "column", gap: "12px", paddingBottom: "20px" }}>
        {messages.map((m, i) => (
          <motion.div key={i} initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }}
            style={{ display: "flex", justifyContent: m.role === "user" ? "flex-end" : "flex-start" }}>
            {m.role === "assistant" && (
              <div style={{
                width: 32, height: 32, borderRadius: "50%", flexShrink: 0,
                background: "linear-gradient(135deg, var(--accent), #00b377)",
                display: "flex", alignItems: "center", justifyContent: "center",
                marginRight: "10px", alignSelf: "flex-end"
              }}>
                <Icon d={Icons.bot} size={14} color="#000" stroke={2} />
              </div>
            )}
            <div className={m.role === "user" ? "chat-bubble-user" : "chat-bubble-ai"}>
              {m.text}
            </div>
          </motion.div>
        ))}
        {loading && (
          <div style={{ display: "flex", alignItems: "center", gap: "10px" }}>
            <div style={{ width: 32, height: 32, borderRadius: "50%", background: "linear-gradient(135deg, var(--accent), #00b377)", display: "flex", alignItems: "center", justifyContent: "center" }}>
              <Icon d={Icons.bot} size={14} color="#000" stroke={2} />
            </div>
            <div style={{ display: "flex", gap: "4px", padding: "12px 16px", background: "var(--surface2)", borderRadius: "14px" }}>
              {[0, 1, 2].map(i => (
                <div key={i} style={{
                  width: 6, height: 6, borderRadius: "50%", background: "var(--muted)",
                  animation: `bounce 1s ${i * 0.15}s infinite`,
                }} />
              ))}
              <style>{`@keyframes bounce { 0%,60%,100%{transform:translateY(0)} 30%{transform:translateY(-6px)} }`}</style>
            </div>
          </div>
        )}
        <div ref={endRef} />
      </div>

      {messages.length <= 1 && (
        <div style={{ display: "flex", flexWrap: "wrap", gap: "8px", paddingBottom: "12px", flexShrink: 0 }}>
          {suggestions.map(s => (
            <button key={s} className="btn btn-ghost" style={{ fontSize: "13px" }} onClick={() => setInput(s)}>
              {s}
            </button>
          ))}
        </div>
      )}

      <div style={{
        display: "flex", gap: "10px", paddingTop: "16px", flexShrink: 0,
        borderTop: "1px solid var(--border)", paddingBottom: "32px"
      }}>
        <input className="input" placeholder="Ask about workouts, nutrition, recovery, form..."
          value={input} onChange={e => setInput(e.target.value)}
          onKeyDown={e => e.key === "Enter" && send()} />
        <button className="btn btn-primary" onClick={send} disabled={loading || !input.trim()}
          style={{ padding: "11px 20px", flexShrink: 0 }}>
          <Icon d={Icons.send} size={16} color="#000" />
        </button>
      </div>
    </div>
  );
}

// ─── PROGRESS PAGE ────────────────────────────────────────────────────────────
function ProgressPage() {
  const [date, setDate] = useState(new Date().toISOString().split("T")[0]);
  const [weight, setWeight] = useState("");
  const [workout, setWorkout] = useState("");
  const [notes, setNotes] = useState("");
  const [saving, setSaving] = useState(false);
  const [saved, setSaved] = useState(false);
  const [data, setData] = useState([]);

  useEffect(() => { fetchData(); }, []);

  const fetchData = async () => {
    const res = await fetch(`${API}/get-progress`);
    const d = await res.json();
    setData(d.progress || []);
  };

  const save = async () => {
    if (!date || !weight) return;
    setSaving(true);
    await fetch(`${API}/save-progress`, {
      method: "POST", headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ date, weight: parseInt(weight), workout_done: workout, notes })
    });
    setSaving(false); setSaved(true);
    setWeight(""); setWorkout(""); setNotes("");
    setTimeout(() => setSaved(false), 3000);
    fetchData();
  };

  const latest = data[data.length - 1];
  const first = data[0];
  const change = latest && first ? (latest.weight - first.weight).toFixed(1) : null;

  return (
    <div className="page fade-in">
      <div style={{ marginBottom: "32px" }}>
        <p style={{ color: "var(--accent)", fontSize: "12px", fontWeight: 600, letterSpacing: "0.1em", textTransform: "uppercase", marginBottom: "6px" }}>
          Performance Tracking
        </p>
        <h1 className="section-title" style={{ fontSize: "40px" }}>PROGRESS HUB</h1>
        <p style={{ color: "var(--muted)", marginTop: "6px" }}>Log and visualize your fitness journey</p>
      </div>

      {data.length > 0 && (
        <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(180px, 1fr))", gap: "16px", marginBottom: "24px" }}>
          {[
            ["Current Weight", latest ? `${latest.weight} kg` : "—", "tag-green"],
            ["Total Logs", data.length.toString(), "tag-blue"],
            ["Weight Change", change ? `${change > 0 ? "+" : ""}${change} kg` : "—", change < 0 ? "tag-green" : "tag-red"],
            ["Latest Session", latest?.workout_done?.slice(0, 20) || "—", ""],
          ].map(([label, value, tag]) => (
            <div key={label} className="stat-card">
              <p style={{ color: "var(--muted)", fontSize: "12px", textTransform: "uppercase", letterSpacing: "0.08em", marginBottom: "8px" }}>{label}</p>
              <p style={{ fontSize: "22px", fontFamily: "Bebas Neue", letterSpacing: "0.05em" }}>{value}</p>
            </div>
          ))}
        </div>
      )}

      <div className="grid-2">
        <div className="card" style={{ padding: "24px" }}>
          <h3 style={{ fontWeight: 600, marginBottom: "16px" }}>Log Today's Progress</h3>
          <div style={{ display: "flex", flexDirection: "column", gap: "14px" }}>
            <div>
              <label className="label">Date</label>
              <input className="input" type="date" value={date} onChange={e => setDate(e.target.value)} />
            </div>
            <div>
              <label className="label">Weight (kg)</label>
              <input className="input" type="number" placeholder="72" value={weight} onChange={e => setWeight(e.target.value)} />
            </div>
            <div>
              <label className="label">Workout Completed</label>
              <input className="input" placeholder="e.g. Upper body push + cardio" value={workout} onChange={e => setWorkout(e.target.value)} />
            </div>
            <div>
              <label className="label">Notes</label>
              <input className="input" placeholder="How did it feel? Energy levels?" value={notes} onChange={e => setNotes(e.target.value)} />
            </div>
            <button className="btn btn-primary" onClick={save} disabled={saving || !date || !weight}>
              {saving ? <><Spinner />Saving...</> : saved ? <><Icon d={Icons.check} size={16} color="#000" />Logged!</> : <>Log Progress</>}
            </button>
          </div>
        </div>

        <div className="card" style={{ padding: "24px" }}>
          <h3 style={{ fontWeight: 600, marginBottom: "16px" }}>Weight Over Time</h3>
          {data.length > 1 ? (
            <ResponsiveContainer width="100%" height={240}>
              <AreaChart data={data} margin={{ top: 5, right: 5, bottom: 5, left: -20 }}>
                <defs>
                  <linearGradient id="wGrad" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#00e5a0" stopOpacity={0.2} />
                    <stop offset="95%" stopColor="#00e5a0" stopOpacity={0} />
                  </linearGradient>
                </defs>
                <XAxis dataKey="date" tick={{ fill: "#5a5f74", fontSize: 11 }} tickLine={false} />
                <YAxis tick={{ fill: "#5a5f74", fontSize: 11 }} tickLine={false} axisLine={false} domain={["auto", "auto"]} />
                <Tooltip contentStyle={{ background: "#12151f", border: "1px solid rgba(255,255,255,0.07)", borderRadius: "10px", color: "white" }} />
                <Area type="monotone" dataKey="weight" stroke="#00e5a0" strokeWidth={2} fill="url(#wGrad)" dot={{ fill: "#00e5a0", r: 4 }} />
              </AreaChart>
            </ResponsiveContainer>
          ) : (
            <div style={{ height: 240, display: "flex", alignItems: "center", justifyContent: "center", color: "var(--muted)", fontSize: "14px" }}>
              Log at least 2 entries to see your chart
            </div>
          )}
        </div>
      </div>

      {data.length > 0 && (
        <div className="card" style={{ padding: "24px", marginTop: "24px" }}>
          <h3 style={{ fontWeight: 600, marginBottom: "16px" }}>Recent Entries</h3>
          <div style={{ display: "flex", flexDirection: "column", gap: "10px" }}>
            {[...data].reverse().slice(0, 5).map((row, i) => (
              <div key={i} style={{
                display: "flex", alignItems: "center", gap: "16px",
                padding: "14px 16px", background: "var(--surface2)",
                borderRadius: "10px", fontSize: "14px"
              }}>
                <span style={{ color: "var(--muted)", fontFamily: "DM Mono", fontSize: "12px", minWidth: "90px" }}>{row.date}</span>
                <span className="tag tag-green">{row.weight} kg</span>
                <span style={{ color: "var(--muted)", flex: 1, overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>
                  {row.workout_done || "—"}
                </span>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}

// ─── TUTORIALS PAGE ───────────────────────────────────────────────────────────
function TutorialsPage() {
  const [exercise, setExercise] = useState("");
  const [link, setLink] = useState("");
  const [loading, setLoading] = useState(false);

  const popular = ["Deadlift", "Back Squat", "Pull-up", "Bench Press", "Romanian Deadlift", "Push-up", "Overhead Press", "Hip Thrust"];

  const find = async (ex) => {
    const q = ex || exercise;
    if (!q) return;
    setLoading(true); setLink("");
    const res = await fetch(`${API}/exercise-video`, {
      method: "POST", headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ exercise: q })
    });
    const d = await res.json();
    setLink(d.youtube_search);
    setLoading(false);
  };

  return (
    <div className="page fade-in">
      <div style={{ marginBottom: "32px" }}>
        <p style={{ color: "var(--accent)", fontSize: "12px", fontWeight: 600, letterSpacing: "0.1em", textTransform: "uppercase", marginBottom: "6px" }}>
          Form & Technique
        </p>
        <h1 className="section-title" style={{ fontSize: "40px" }}>EXERCISE LIBRARY</h1>
        <p style={{ color: "var(--muted)", marginTop: "6px" }}>Find tutorials for perfect form on any exercise</p>
      </div>

      <div className="card" style={{ padding: "28px", maxWidth: "600px", marginBottom: "24px" }}>
        <label className="label">Search Exercise</label>
        <div style={{ display: "flex", gap: "10px" }}>
          <input className="input" placeholder="e.g. Romanian Deadlift, Incline Press..."
            value={exercise} onChange={e => setExercise(e.target.value)}
            onKeyDown={e => e.key === "Enter" && find()} />
          <button className="btn btn-primary" onClick={() => find()} disabled={loading || !exercise}
            style={{ flexShrink: 0, padding: "11px 20px" }}>
            {loading ? <Spinner /> : <Icon d={Icons.play} size={16} color="#000" />}
          </button>
        </div>
      </div>

      <div style={{ marginBottom: "24px" }}>
        <p style={{ color: "var(--muted)", fontSize: "13px", marginBottom: "12px" }}>Popular exercises</p>
        <div style={{ display: "flex", flexWrap: "wrap", gap: "8px" }}>
          {popular.map(e => (
            <button key={e} className="btn btn-secondary" style={{ fontSize: "13px" }}
              onClick={() => { setExercise(e); find(e); }}>
              {e}
            </button>
          ))}
        </div>
      </div>

      {link && (
        <motion.div initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }}>
          <div className="card" style={{ padding: "28px" }}>
            <p style={{ color: "var(--muted)", fontSize: "13px", marginBottom: "8px" }}>Tutorial found for</p>
            <h3 style={{ fontWeight: 600, fontSize: "18px", marginBottom: "20px" }}>{exercise}</h3>
            <a href={link} target="_blank" rel="noreferrer"
              style={{
                display: "inline-flex", alignItems: "center", gap: "10px",
                padding: "14px 24px", borderRadius: "12px",
                background: "#ff0000", color: "white",
                textDecoration: "none", fontWeight: 600, fontSize: "15px",
                transition: "transform 0.2s, box-shadow 0.2s"
              }}
              onMouseEnter={e => { e.target.style.transform = "translateY(-2px)"; e.target.style.boxShadow = "0 8px 24px rgba(255,0,0,0.3)"; }}
              onMouseLeave={e => { e.target.style.transform = ""; e.target.style.boxShadow = ""; }}>
              <Icon d={Icons.play} size={18} color="white" /> Watch on YouTube
            </a>
          </div>
        </motion.div>
      )}
    </div>
  );
}

// ─── DASHBOARD PAGE ───────────────────────────────────────────────────────────
function DashboardPage({ profile, setPage }) {
  const [progressData, setProgressData] = useState([]);
  useEffect(() => {
    fetch(`${API}/get-progress`).then(r => r.json()).then(d => setProgressData(d.progress || [])).catch(() => {});
  }, []);

  const latest = progressData[progressData.length - 1];

  return (
    <div className="page fade-in">
      <div style={{ marginBottom: "32px" }}>
        <p style={{ color: "var(--muted)", fontSize: "14px" }}>Welcome back,</p>
        <h1 className="section-title" style={{ fontSize: "48px" }}>{profile.name?.toUpperCase() || "ATHLETE"}</h1>
        <div style={{ display: "flex", gap: "10px", marginTop: "12px", flexWrap: "wrap" }}>
          <span className="tag tag-green"><div className="pulse-dot" />AI System Online</span>
          <span className="tag">{profile.fitness_level}</span>
          <span className="tag">{profile.goal}</span>
          <span className="tag">{profile.weight} kg</span>
        </div>
      </div>

      <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(240px, 1fr))", gap: "16px", marginBottom: "28px" }}>
        {[
          { icon: Icons.dumbbell, label: "Workout Engine", desc: "Generate adaptive plans", color: "#00e5a0", action: "workout" },
          { icon: Icons.nutrition, label: "Nutrition Lab", desc: "Calibrate your diet", color: "#0066ff", action: "nutrition" },
          { icon: Icons.bot, label: "AI Coach", desc: "Ask anything, anytime", color: "#9b59b6", action: "coach" },
          { icon: Icons.chart, label: "Progress Hub", desc: "Track your journey", color: "#ff4f6d", action: "progress" },
        ].map(item => (
          <motion.div key={item.label} whileHover={{ scale: 1.02, y: -4 }} whileTap={{ scale: 0.98 }}>
            <div className="card" style={{ padding: "24px", cursor: "pointer" }} onClick={() => setPage(item.action)}>
              <div style={{
                width: 44, height: 44, borderRadius: "12px", marginBottom: "14px",
                background: `${item.color}15`, border: `1px solid ${item.color}30`,
                display: "flex", alignItems: "center", justifyContent: "center"
              }}>
                <Icon d={item.icon} size={20} color={item.color} />
              </div>
              <p style={{ fontWeight: 600, marginBottom: "4px" }}>{item.label}</p>
              <p style={{ color: "var(--muted)", fontSize: "13px" }}>{item.desc}</p>
            </div>
          </motion.div>
        ))}
      </div>

      {progressData.length > 1 && (
        <div className="card" style={{ padding: "24px", marginBottom: "24px" }}>
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "16px" }}>
            <h3 style={{ fontWeight: 600 }}>Weight Trend</h3>
            {latest && <span className="tag tag-blue">{latest.weight} kg current</span>}
          </div>
          <ResponsiveContainer width="100%" height={180}>
            <AreaChart data={progressData} margin={{ top: 5, right: 5, bottom: 5, left: -20 }}>
              <defs>
                <linearGradient id="grad" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#00e5a0" stopOpacity={0.15} />
                  <stop offset="95%" stopColor="#00e5a0" stopOpacity={0} />
                </linearGradient>
              </defs>
              <XAxis dataKey="date" tick={{ fill: "#5a5f74", fontSize: 10 }} tickLine={false} />
              <YAxis tick={{ fill: "#5a5f74", fontSize: 10 }} tickLine={false} axisLine={false} domain={["auto", "auto"]} />
              <Tooltip contentStyle={{ background: "#12151f", border: "1px solid rgba(255,255,255,0.07)", borderRadius: "10px", color: "white" }} />
              <Area type="monotone" dataKey="weight" stroke="#00e5a0" strokeWidth={2} fill="url(#grad)" dot={false} />
            </AreaChart>
          </ResponsiveContainer>
        </div>
      )}

      <div className="card" style={{ padding: "24px" }}>
        <h3 style={{ fontWeight: 600, marginBottom: "16px" }}>Quick Actions</h3>
        <div style={{ display: "flex", gap: "10px", flexWrap: "wrap" }}>
          <button className="btn btn-primary" onClick={() => setPage("workout")}>
            <Icon d={Icons.zap} size={15} color="#000" /> Generate Workout
          </button>
          <button className="btn btn-secondary" onClick={() => setPage("nutrition")}>
            <Icon d={Icons.flame} size={15} /> Meal Plan
          </button>
          <button className="btn btn-secondary" onClick={() => setPage("coach")}>
            <Icon d={Icons.bot} size={15} /> Ask Coach
          </button>
          <button className="btn btn-secondary" onClick={() => setPage("progress")}>
            <Icon d={Icons.chart} size={15} /> Log Progress
          </button>
        </div>
      </div>
    </div>
  );
}

// ─── MAIN APP ─────────────────────────────────────────────────────────────────
export default function App() {
  const [profile, setProfile] = useState(null);
  const [page, setPage] = useState("dashboard");

  const handleOnboardingComplete = (profileData) => {
    setProfile(profileData);
    setPage("dashboard");
  };

  const navItems = [
    { id: "dashboard", label: "Dashboard", icon: Icons.target },
    { id: "workout", label: "Workout Engine", icon: Icons.dumbbell },
    { id: "nutrition", label: "Nutrition Lab", icon: Icons.flame },
    { id: "coach", label: "AI Coach", icon: Icons.bot },
    { id: "progress", label: "Progress Hub", icon: Icons.chart },
    { id: "tutorials", label: "Exercise Library", icon: Icons.play },
  ];

  if (!profile) return (
    <>
      <GlobalStyle />
      <OnboardingPage onComplete={handleOnboardingComplete} />
    </>
  );

  return (
    <>
      <GlobalStyle />
      {/* NAV */}
      <nav className="nav">
        <div style={{ display: "flex", alignItems: "center", gap: "10px" }}>
          <div style={{
            width: 32, height: 32, borderRadius: "8px",
            background: "linear-gradient(135deg, var(--accent), #00b377)",
            display: "flex", alignItems: "center", justifyContent: "center"
          }}>
            <Icon d={Icons.zap} size={16} color="#000" stroke={2.5} />
          </div>
          <span style={{ fontFamily: "Bebas Neue", fontSize: "22px", letterSpacing: "0.08em" }}>AROMI AI</span>
        </div>
        <div style={{ display: "flex", alignItems: "center", gap: "12px" }}>
          <span className="tag tag-green"><div className="pulse-dot" />System Online</span>
          <div style={{ display: "flex", alignItems: "center", gap: "8px", padding: "6px 12px", background: "var(--surface)", borderRadius: "8px", border: "1px solid var(--border)" }}>
            <Icon d={Icons.user} size={14} color="var(--muted)" />
            <span style={{ fontSize: "13px", fontWeight: 500 }}>{profile.name}</span>
          </div>
          <button className="btn btn-ghost" style={{ padding: "7px 12px" }} onClick={() => setProfile(null)}>
            <Icon d={Icons.logout} size={14} />
          </button>
        </div>
      </nav>

      {/* SIDEBAR */}
      <div className="sidebar">
        <div style={{ padding: "4px 8px 16px", borderBottom: "1px solid var(--border)", marginBottom: "8px" }}>
          <p style={{ fontSize: "11px", color: "var(--muted)", textTransform: "uppercase", letterSpacing: "0.1em", fontWeight: 600 }}>Navigation</p>
        </div>
        {navItems.map(item => (
          <button key={item.id} className={`nav-item ${page === item.id ? "active" : ""}`}
            onClick={() => setPage(item.id)}>
            <Icon d={item.icon} size={16} />
            {item.label}
          </button>
        ))}
        <div style={{ flex: 1 }} />
        <div style={{ padding: "12px", background: "var(--surface2)", borderRadius: "10px", border: "1px solid var(--border)" }}>
          <p style={{ fontSize: "11px", color: "var(--muted)", marginBottom: "6px", textTransform: "uppercase", letterSpacing: "0.08em" }}>Profile</p>
          <p style={{ fontSize: "13px", fontWeight: 500 }}>{profile.name}</p>
          <p style={{ fontSize: "12px", color: "var(--muted)" }}>{profile.goal} · {profile.fitness_level}</p>
        </div>
      </div>

      {/* MAIN */}
      <main className="main">
        <AnimatePresence mode="wait">
          <motion.div key={page} initial={{ opacity: 0, x: 10 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -10 }} transition={{ duration: 0.2 }}>
            {page === "dashboard" && <DashboardPage profile={profile} setPage={setPage} />}
            {page === "workout" && <WorkoutPage profile={profile} />}
            {page === "nutrition" && <NutritionPage profile={profile} />}
            {page === "coach" && <CoachPage profile={profile} />}
            {page === "progress" && <ProgressPage />}
            {page === "tutorials" && <TutorialsPage />}
          </motion.div>
        </AnimatePresence>
      </main>
    </>
  );
}