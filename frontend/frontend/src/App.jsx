import React, { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { 
  Dumbbell, Utensils, Bot, PlayCircle, 
  Activity, Heart, Flame, Zap, CheckCircle2 
} from "lucide-react";

function App() {
  const [exercise, setExercise] = useState("");
  const [videoLink, setVideoLink] = useState("");
  const [question, setQuestion] = useState("");
  const [answer, setAnswer] = useState("");
  const [workout, setWorkout] = useState("");
  const [meal, setMeal] = useState("");
  const [activeNotification, setNotification] = useState(null);

  // Helper for "Success" Popups
  const triggerNotification = (msg) => {
    setNotification(msg);
    setTimeout(() => setNotification(null), 3000);
  };

  const generateWorkout = async () => {
    const res = await fetch("http://127.0.0.1:8000/generate-workout", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ age: 22, goal: "muscle growth", location: "home", time: "1 hour" })
    });
    const data = await res.json();
    setWorkout(data.workout_plan);
    triggerNotification("Workout Routine Generated!");
  };

  const generateMeal = async () => {
    const res = await fetch("http://127.0.0.1:8000/generate-meal-plan", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ goal: "weight loss", diet_type: "vegetarian", allergies: "none" })
    });
    const data = await res.json();
    setMeal(data.meal_plan);
    triggerNotification("Meal Plan Updated!");
  };

  const askCoach = async () => {
    const res = await fetch("http://127.0.0.1:8000/ai-coach", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ question: question })
    });
    const data = await res.json();
    setAnswer(data.answer);
  };

  const getExerciseVideo = async () => {
    const res = await fetch("http://127.0.0.1:8000/exercise-video", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ exercise: exercise })
    });
    const data = await res.json();
    setVideoLink(data.youtube_search);
    triggerNotification("Tutorial Found!");
  };

  const styles = {
    container: {
      background: "radial-gradient(circle at 0% 0%, #1e293b 0%, #020617 100%)",
      minHeight: "100vh",
      width: "100vw",
      display: "flex",
      flexDirection: "column",
      padding: "30px 40px",
      fontFamily: "'Inter', sans-serif",
      color: "#f8fafc",
      boxSizing: "border-box",
      overflowX: "hidden"
    },
    metricBar: {
      display: "flex",
      gap: "20px",
      marginBottom: "40px",
      flexWrap: "wrap"
    },
    sticker: {
      background: "rgba(255, 255, 255, 0.05)",
      border: "1px solid rgba(255, 255, 255, 0.1)",
      padding: "10px 20px",
      borderRadius: "50px",
      display: "flex",
      alignItems: "center",
      gap: "10px",
      fontSize: "0.85rem",
      fontWeight: "600",
      color: "#94a3b8"
    },
    grid: {
      display: "grid",
      gridTemplateColumns: "repeat(auto-fit, minmax(300px, 1fr))",
      gap: "25px",
      width: "100%",
      flexGrow: 1
    },
    card: {
      background: "rgba(255, 255, 255, 0.03)",
      backdropFilter: "blur(25px)",
      WebkitBackdropFilter: "blur(25px)",
      borderRadius: "32px",
      padding: "35px",
      border: "1px solid rgba(255, 255, 255, 0.08)",
      display: "flex",
      flexDirection: "column",
      height: "70vh",
      boxShadow: "0 20px 50px rgba(0,0,0,0.5)",
      position: "relative",
      overflow: "hidden"
    },
    glow: (color) => ({
      position: "absolute",
      top: "-10%",
      right: "-10%",
      width: "100px",
      height: "100px",
      background: color,
      filter: "blur(80px)",
      opacity: 0.3,
      zIndex: 0
    }),
    button: (color) => ({
      width: "100%",
      padding: "16px",
      borderRadius: "16px",
      border: "none",
      backgroundColor: color,
      color: "white",
      fontWeight: "800",
      cursor: "pointer",
      boxShadow: `0 8px 20px ${color}33`,
      transition: "all 0.3s cubic-bezier(0.4, 0, 0.2, 1)",
      zIndex: 1
    }),
    resultBox: {
      marginTop: "20px",
      padding: "20px",
      backgroundColor: "rgba(0, 0, 0, 0.4)",
      borderRadius: "20px",
      fontSize: "0.95rem",
      lineHeight: "1.6",
      color: "#cbd5e1",
      overflowY: "auto",
      flexGrow: 1,
      border: "1px solid rgba(255,255,255,0.05)",
      whiteSpace: "pre-wrap"
    }
  };

  return (
    <div style={styles.container}>
      {/* Pop-up Notification System */}
      <AnimatePresence>
        {activeNotification && (
          <motion.div 
            initial={{ y: -50, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            exit={{ y: -50, opacity: 0 }}
            style={{
              position: "fixed", top: 20, right: 40, zIndex: 100,
              background: "#10b981", padding: "12px 24px", borderRadius: "12px",
              display: "flex", alignItems: "center", gap: "10px", fontWeight: "bold"
            }}
          >
            <CheckCircle2 size={20} /> {activeNotification}
          </motion.div>
        )}
      </AnimatePresence>

      <header style={{ marginBottom: "50px" }}>
        <motion.h1 
          initial={{ x: -20, opacity: 0 }}
          animate={{ x: 0, opacity: 1 }}
          style={{ fontSize: "3.5rem", fontWeight: "900", margin: 0, background: "linear-gradient(to right, #fff, #3b82f6)", WebkitBackgroundClip: "text", WebkitTextFillColor: "transparent" }}
        >
          AroMi AI <span style={{ fontWeight: "300", color: "#64748b", fontSize: "2rem", WebkitTextFillColor: "initial" }}>Professional</span>
        </motion.h1>
        
        {/* Metric Stickers */}
        <div style={styles.metricBar}>
          <div style={styles.sticker}><Activity size={16} color="#3b82f6"/> System Online</div>
          <div style={styles.sticker}><Heart size={16} color="#ef4444"/> BPM Tracker: Active</div>
          <div style={styles.sticker}><Flame size={16} color="#f97316"/> Calorie Engine: Ready</div>
          <div style={styles.sticker}><Zap size={16} color="#eab308"/> 22yo | 72kg | Goal: Muscle</div>
        </div>
      </header>

      <div style={styles.grid}>
        {/* Workout Engine */}
        <motion.div whileHover={{ scale: 1.01 }} style={styles.card}>
          <div style={styles.glow("#3b82f6")} />
          <div style={{ display: "flex", alignItems: "center", gap: "12px", marginBottom: "20px", zIndex: 1 }}>
            <Dumbbell color="#3b82f6" />
            <h2 style={{ margin: 0, fontSize: "1.4rem" }}>Workout Engine</h2>
          </div>
          <motion.button 
            whileHover={{ y: -2 }} whileTap={{ scale: 0.98 }}
            style={styles.button("#3b82f6")} onClick={generateWorkout}
          >
            Generate Performance Routine
          </motion.button>
          <div style={styles.resultBox}>{workout || "Awaiting parameters..."}</div>
        </motion.div>

        {/* Nutrition Lab */}
        <motion.div whileHover={{ scale: 1.01 }} style={styles.card}>
          <div style={styles.glow("#10b981")} />
          <div style={{ display: "flex", alignItems: "center", gap: "12px", marginBottom: "20px", zIndex: 1 }}>
            <Utensils color="#10b981" />
            <h2 style={{ margin: 0, fontSize: "1.4rem" }}>Nutrition Lab</h2>
          </div>
          <motion.button 
            whileHover={{ y: -2 }} whileTap={{ scale: 0.98 }}
            style={styles.button("#10b981")} onClick={generateMeal}
          >
            Calibrate Nutrition Plan
          </motion.button>
          <div style={styles.resultBox}>{meal || "Awaiting dietary sync..."}</div>
        </motion.div>

        {/* AI Digital Coach */}
        <motion.div whileHover={{ scale: 1.01 }} style={styles.card}>
          <div style={styles.glow("#8b5cf6")} />
          <div style={{ display: "flex", alignItems: "center", gap: "12px", marginBottom: "20px", zIndex: 1 }}>
            <Bot color="#8b5cf6" />
            <h2 style={{ margin: 0, fontSize: "1.4rem" }}>Digital Coach</h2>
          </div>
          <input 
            style={{ background: "rgba(0,0,0,0.3)", border: "1px solid rgba(255,255,255,0.1)", padding: "15px", borderRadius: "12px", color: "white", marginBottom: "15px", outline: "none" }}
            placeholder="Ask about recovery, form, or lifestyle..."
            value={question} onChange={(e) => setQuestion(e.target.value)}
          />
          <motion.button 
            whileHover={{ y: -2 }} whileTap={{ scale: 0.98 }}
            style={styles.button("#8b5cf6")} onClick={askCoach}
          >
            Consult AI Agent
          </motion.button>
          <div style={styles.resultBox}>{answer || "Listening..."}</div>
        </motion.div>

        {/* Form Library */}
        <motion.div whileHover={{ scale: 1.01 }} style={styles.card}>
          <div style={styles.glow("#f97316")} />
          <div style={{ display: "flex", alignItems: "center", gap: "12px", marginBottom: "20px", zIndex: 1 }}>
            <PlayCircle color="#f97316" />
            <h2 style={{ margin: 0, fontSize: "1.4rem" }}>Form Library</h2>
          </div>
          <input 
            style={{ background: "rgba(0,0,0,0.3)", border: "1px solid rgba(255,255,255,0.1)", padding: "15px", borderRadius: "12px", color: "white", marginBottom: "15px", outline: "none" }}
            placeholder="Exercise name (e.g., Pull-ups)"
            value={exercise} onChange={(e) => setExercise(e.target.value)}
          />
          <motion.button 
            whileHover={{ y: -2 }} whileTap={{ scale: 0.98 }}
            style={styles.button("#f97316")} onClick={getExerciseVideo}
          >
            Analyze Technique
          </motion.button>
          <div style={styles.resultBox}>
            {videoLink ? (
              <a href={videoLink} target="_blank" rel="noreferrer" style={{ color: "#fb923c", fontWeight: "800", textDecoration: "none" }}>
                ▶ WATCH TECHNICAL TUTORIAL
              </a>
            ) : "Enter an exercise to see tutorials."}
          </div>
        </motion.div>
      </div>

      <style>{`
        ::-webkit-scrollbar { width: 4px; }
        ::-webkit-scrollbar-thumb { background: rgba(255,255,255,0.1); border-radius: 10px; }
        input:focus { border-color: #3b82f6 !important; box-shadow: 0 0 10px rgba(59,130,246,0.3); }
      `}</style>
    </div>
  );
}

export default App;