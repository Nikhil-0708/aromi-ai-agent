import React, { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { ArrowRight, ArrowLeft, CheckCircle2 } from "lucide-react";
import useAuthStore from "../store/authStore";
import { API_BASE } from "../api/config";
import toast from "react-hot-toast";

const STEPS = [
  {
    id: 1, title: "What's your primary goal?", field: "goal",
    options: ["🔥 Lose Weight", "💪 Build Muscle", "🏃 Improve Endurance", "🧘 Increase Flexibility", "⚡ Boost Overall Fitness"]
  },
  {
    id: 2, title: "What's your current fitness level?", field: "fitness_level",
    options: ["🌱 Beginner", "🔄 Intermediate", "🏆 Advanced"]
  },
  {
    id: 3, title: "Select your age range", field: "age",
    options: ["16-20", "21-30", "31-40", "41-50", "50+"]
  },
  {
    id: 4, title: "Your body stats", isSliders: true
  },
  {
    id: 5, title: "Available equipment", field: "equipment", multi: true,
    options: ["🏠 No Equipment", "🏋️ Dumbbells", "🔗 Resistance Bands", "🏟️ Full Gym Access"]
  },
  {
    id: 6, title: "Weekly availability", field: "workouts_per_week",
    options: ["2 days", "3 days", "4 days", "5 days", "6 days"]
  },
  {
    id: 7, title: "Session duration", field: "preferred_duration",
    options: ["20 min", "30 min", "45 min", "60 min", "90 min"]
  },
  {
    id: 8, title: "Any limitations or injuries?", field: "injuries", multi: true,
    options: ["✅ None", "🦵 Knee Issues", "🦷 Back Pain", "🫀 Heart Condition", "💪 Shoulder Injury"]
  }
];

export default function ProfileSetup() {
  const token = useAuthStore(state => state.token);
  const [step, setStep] = useState(0);
  const [loading, setLoading] = useState(false);
  
  const [formData, setFormData] = useState({
    goal: "", fitness_level: "", age: "",
    height: 170, weight: 70,
    equipment: [], workouts_per_week: "", preferred_duration: "",
    injuries: []
  });

  const currentStepData = STEPS[step];

  const handleSelect = (val) => {
    if (currentStepData.multi) {
      if (val === "✅ None") {
        setFormData(prev => ({ ...prev, [currentStepData.field]: ["✅ None"] }));
        return;
      }
      setFormData(prev => {
        let arr = prev[currentStepData.field].filter(item => item !== "✅ None");
        if (arr.includes(val)) arr = arr.filter(item => item !== val);
        else arr.push(val);
        return { ...prev, [currentStepData.field]: arr };
      });
    } else {
      setFormData({ ...formData, [currentStepData.field]: val });
      setTimeout(() => handleNext(), 350); // Auto advance on single select
    }
  };

  const isStepValid = () => {
    if (currentStepData.isSliders) return true;
    const val = formData[currentStepData.field];
    if (Array.isArray(val)) return val.length > 0;
    return val !== "";
  };

  const handleNext = async () => {
    if (!isStepValid()) {
      toast.error("Please make a selection to continue.");
      return;
    }
    if (step < STEPS.length - 1) {
      setStep(s => s + 1);
    } else {
      await handleSubmit();
    }
  };

  const handleBack = () => {
    if (step > 0) setStep(s => s - 1);
  };

  const handleSubmit = async () => {
    setLoading(true);
    try {
      let parsedDuration = formData.preferred_duration ? parseInt(formData.preferred_duration) : 45;
      let parsedDays = formData.workouts_per_week ? parseInt(formData.workouts_per_week) : 3;
      let parsedAge = parseInt(formData.age) || 25;

      const payload = {
        age: parsedAge,
        gender: "Not Specified",
        height: formData.height,
        weight: formData.weight,
        goal: formData.goal,
        diet: "Standard",
        activity_level: formData.fitness_level, 
        equipment: formData.equipment.join(", "),
        workouts_per_week: parsedDays,
        preferred_duration: parsedDuration,
        injuries: formData.injuries.join(", ")
      };

      const res = await fetch(`${API_BASE}/save-profile`, {
        method: "POST",
        headers: { "Content-Type": "application/json", "Authorization": `Bearer ${token}` },
        body: JSON.stringify(payload)
      });
      
      if (res.ok) {
        toast.success("Profile fully configured! Let's go.");
        setTimeout(() => window.location.href = '/', 1200);
      } else {
        throw new Error("Failed to save profile.");
      }
    } catch (err) {
      toast.error(err.message);
    } finally {
      setLoading(false);
    }
  };

  const renderOptions = () => {
    if (currentStepData.isSliders) {
      return (
        <motion.div 
          initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.1 }}
          className="space-y-12 mt-10"
        >
          <div className="bg-black/20 p-6 rounded-2xl border border-white/5">
            <div className="flex justify-between items-end mb-4">
              <div>
                <label className="text-textMuted font-medium block">Height</label>
                <span className="text-white text-sm font-medium opacity-60">140cm to 220cm</span>
              </div>
              <span className="text-transparent bg-clip-text bg-gradient-to-r from-primaryAccent to-secondaryAccent font-black text-3xl">{formData.height} <span className="text-lg font-bold text-textMuted">cm</span></span>
            </div>
            <input 
              type="range" min="140" max="220" 
              value={formData.height} 
              onChange={e => setFormData({ ...formData, height: parseInt(e.target.value) })}
              className="w-full h-3 bg-white/10 rounded-full appearance-none cursor-pointer accent-primaryAccent focus:outline-none focus:ring-0"
            />
          </div>
          <div className="bg-black/20 p-6 rounded-2xl border border-white/5">
            <div className="flex justify-between items-end mb-4">
              <div>
                <label className="text-textMuted font-medium block">Weight</label>
                <span className="text-white text-sm font-medium opacity-60">40kg to 150kg</span>
              </div>
              <span className="text-transparent bg-clip-text bg-gradient-to-r from-primaryAccent to-secondaryAccent font-black text-3xl">{formData.weight} <span className="text-lg font-bold text-textMuted">kg</span></span>
            </div>
            <input 
              type="range" min="40" max="150" 
              value={formData.weight} 
              onChange={e => setFormData({ ...formData, weight: parseInt(e.target.value) })}
              className="w-full h-3 bg-white/10 rounded-full appearance-none cursor-pointer accent-primaryAccent focus:outline-none focus:ring-0"
            />
          </div>
        </motion.div>
      );
    }

    return (
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mt-8">
        {currentStepData.options.map((opt, i) => {
          const isSelected = currentStepData.multi 
            ? formData[currentStepData.field].includes(opt)
            : formData[currentStepData.field] === opt;
            
          return (
            <motion.button
              key={opt}
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ duration: 0.3, delay: i * 0.05 }}
              whileHover={{ scale: 1.02 }}
              whileTap={{ scale: 0.98 }}
              onClick={() => handleSelect(opt)}
              className={`p-6 rounded-2xl border text-left flex items-center justify-between transition-all duration-300 ${
                isSelected 
                  ? "bg-primaryAccent/15 border-primaryAccent text-white shadow-[0_4px_20px_rgba(108,99,255,0.2)]" 
                  : "bg-black/20 border-white/5 text-textMuted hover:border-white/20 hover:text-white"
              }`}
            >
              <span className="text-lg font-semibold tracking-wide">{opt}</span>
              <AnimatePresence>
                {isSelected && (
                  <motion.div initial={{ scale: 0 }} animate={{ scale: 1 }} exit={{ scale: 0 }}>
                    <CheckCircle2 className="text-primaryAccent drop-shadow-[0_0_8px_rgba(108,99,255,0.6)]" size={26} />
                  </motion.div>
                )}
              </AnimatePresence>
            </motion.button>
          );
        })}
      </div>
    );
  };

  const progressPct = ((step + 1) / STEPS.length) * 100;

  return (
    <div className="max-w-3xl mx-auto pt-6 pb-20 px-4 min-h-[calc(100vh-80px)] flex flex-col justify-center">
      
      {/* Progress Bar */}
      <div className="mb-10 w-full max-w-xl mx-auto">
        <div className="flex justify-between text-[11px] font-black text-textMuted mb-3 uppercase tracking-[0.2em]">
          <span>Step {step + 1} / {STEPS.length}</span>
          <span className="text-primaryAccent">{Math.round(progressPct)}%</span>
        </div>
        <div className="h-2 w-full bg-white/5 rounded-full overflow-hidden shadow-inner">
          <motion.div 
            className="h-full bg-gradient-to-r from-primaryAccent to-secondaryAccent"
            initial={{ width: 0 }}
            animate={{ width: `${progressPct}%` }}
            transition={{ duration: 0.6, ease: "circOut" }}
          />
        </div>
      </div>

      {/* Wizard Content */}
      <AnimatePresence mode="wait">
        <motion.div
          key={step}
          initial={{ opacity: 0, x: 20 }}
          animate={{ opacity: 1, x: 0 }}
          exit={{ opacity: 0, x: -20 }}
          transition={{ duration: 0.4, ease: [0.16, 1, 0.3, 1] }}
          className="glass-panel p-8 sm:p-12 shadow-2xl relative overflow-hidden"
        >
          {/* Subtle decoration inside card element */}
          <div className="absolute -top-24 -right-24 w-48 h-48 bg-primaryAccent opacity-10 rounded-full blur-[60px]" />
          
          <div className="relative z-10">
            <h2 className="text-3xl md:text-4xl font-black text-white tracking-tight leading-tight">{currentStepData.title}</h2>
            {currentStepData.multi && <p className="text-secondaryAccent font-medium mt-3 flex items-center gap-2"><div className="w-1.5 h-1.5 rounded-full bg-secondaryAccent" />Select all that apply</p>}
            
            {renderOptions()}

            <div className="flex justify-between items-center mt-12 pt-8 border-t border-white/5">
              <button 
                onClick={handleBack}
                disabled={step === 0}
                className={`py-3.5 px-6 rounded-xl font-bold flex items-center gap-2 transition-all ${
                  step === 0 ? "opacity-0 cursor-default pointer-events-none" : "text-textMuted hover:text-white bg-black/20 hover:bg-black/40 border border-white/5"
                }`}
              >
                <ArrowLeft size={18} /> Back
              </button>

              <button 
                onClick={handleNext}
                disabled={loading}
                className="py-3.5 px-8 bg-gradient-to-r from-primaryAccent to-secondaryAccent rounded-xl text-white font-bold inline-flex items-center gap-2 shadow-[0_4px_20px_rgba(108,99,255,0.3)] hover:shadow-[0_8px_30px_rgba(108,99,255,0.5)] hover:-translate-y-1 transition-all active:scale-[0.98]"
              >
                {loading ? (
                  <div className="flex items-center gap-3">
                    <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                    <span>Saving...</span>
                  </div>
                ) : (
                  <>
                    <span>{step === STEPS.length - 1 ? "Complete Setup" : "Continue"}</span>
                    <ArrowRight size={18} />
                  </>
                )}
              </button>
            </div>
          </div>
        </motion.div>
      </AnimatePresence>

    </div>
  );
}
