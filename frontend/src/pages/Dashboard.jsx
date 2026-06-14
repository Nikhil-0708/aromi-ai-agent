import React, { useState, useEffect } from "react";
import { PlayCircle, Award, Target, Plus, Flame, Activity, TrendingDown, ChevronRight } from "lucide-react";
import useAuthStore from "../store/authStore";
import { API_BASE } from "../api/config";
import toast from "react-hot-toast";
import { motion } from "framer-motion";
import { AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';
import CalendarHeatmap from 'react-calendar-heatmap';

// We import the CSS for the heatmap and override it below
import 'react-calendar-heatmap/dist/styles.css';

const mockWeeklyData = [
  { day: 'Mon', calories: 320, duration: 45 },
  { day: 'Tue', calories: 450, duration: 60 },
  { day: 'Wed', calories: 0, duration: 0 },
  { day: 'Thu', calories: 500, duration: 75 },
  { day: 'Fri', calories: 350, duration: 45 },
  { day: 'Sat', calories: 600, duration: 90 },
  { day: 'Sun', calories: 200, duration: 30 },
];

const mockMonthlyData = Array.from({ length: 30 }, (_, i) => ({
  day: `Day ${i + 1}`,
  calories: Math.floor(Math.random() * 600) + 100,
  duration: Math.floor(Math.random() * 60) + 20,
}));

export default function Dashboard() {
  const token = useAuthStore(state => state.token);
  const [profile, setProfile] = useState(null);
  const [chartView, setChartView] = useState("weekly");

  useEffect(() => {
    fetchProfile();
  }, [token]);

  const fetchProfile = async () => {
    try {
      const res = await fetch(`${API_BASE}/profile`, {
        headers: { "Authorization": `Bearer ${token}` }
      });
      if (res.ok) {
        setProfile(await res.json());
      }
    } catch (e) {
      console.error(e);
    }
  };

  const handleLogActivity = () => {
    toast.success("Activity logging modal opened!");
  };

  const chartData = chartView === "weekly" ? mockWeeklyData : mockMonthlyData;

  // Generate heatmap mock data for the last 3 months
  const today = new Date();
  const heatmapData = Array.from({ length: 90 }, (_, i) => {
    const d = new Date(today);
    d.setDate(d.getDate() - i);
    return {
      date: d,
      count: Math.random() > 0.4 ? Math.floor(Math.random() * 4) + 1 : 0
    };
  });

  return (
    <>
      <style>{`
        .react-calendar-heatmap .color-empty { fill: rgba(255, 255, 255, 0.05); }
        .react-calendar-heatmap .color-scale-1 { fill: rgba(108, 99, 255, 0.3); }
        .react-calendar-heatmap .color-scale-2 { fill: rgba(108, 99, 255, 0.6); }
        .react-calendar-heatmap .color-scale-3 { fill: rgba(108, 99, 255, 0.8); }
        .react-calendar-heatmap .color-scale-4 { fill: rgba(108, 99, 255, 1); }
        .react-calendar-heatmap text { font-size: 8px; fill: #64748B; font-family: Inter, sans-serif; }
        .shine-effect {
          position: relative;
          overflow: hidden;
        }
        .shine-effect::after {
          content: '';
          position: absolute;
          top: -50%;
          left: -50%;
          width: 200%;
          height: 200%;
          background: linear-gradient(to right, rgba(255,255,255,0) 0%, rgba(255,255,255,0.1) 50%, rgba(255,255,255,0) 100%);
          transform: rotate(30deg) translate(-50%, -50%);
          animation: shine 4s infinite linear;
        }
        @keyframes shine {
          0% { transform: translateX(-100%) rotate(30deg); }
          20%, 100% { transform: translateX(100%) rotate(30deg); }
        }
      `}</style>
      
      {/* Animated Greeting Header */}
      <motion.div 
        initial={{ opacity: 0, y: -20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5 }}
        className="mb-8"
      >
        <h1 className="text-3xl md:text-5xl font-black tracking-tight text-white mb-2">
          Hey {profile?.user_id ? `Athlete #${profile.user_id}` : "there"},
        </h1>
        <p className="text-lg md:text-xl text-primaryAccent font-medium drop-shadow-md">
          Welcome to AroMi AI — your adaptive health & wellness coach 💪
        </p>
      </motion.div>

      <div className="flex flex-col gap-6 lg:gap-8">
        
        {/* Stat Cards - Top Row */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 lg:gap-6">
          <motion.div whileHover={{ y: -4 }} className="glass-panel p-5 sm:p-6 border border-white/5 relative overflow-hidden group">
            <div className="absolute top-0 right-0 w-32 h-32 bg-primaryAccent opacity-10 rounded-full blur-[40px] group-hover:opacity-20 transition-opacity" />
            <div className="flex items-start justify-between mb-4 relative z-10">
              <div className="w-10 h-10 rounded-xl bg-orange-500/20 flex items-center justify-center border border-orange-500/20 text-orange-400">
                <Flame size={20} />
              </div>
              <span className="text-xs font-bold text-successAccent px-2 py-1 rounded-md bg-successAccent/10 border border-successAccent/20 flex items-center gap-1">+12%</span>
            </div>
            <h3 className="text-textMuted text-sm font-semibold uppercase tracking-wider mb-1">Calories Burned</h3>
            <div className="text-3xl font-black text-white">2,450 <span className="text-sm font-medium text-textMuted inline-block ml-1">kcal</span></div>
          </motion.div>

          <motion.div whileHover={{ y: -4 }} className="glass-panel p-5 sm:p-6 border border-white/5 relative overflow-hidden group">
            <div className="absolute top-0 right-0 w-32 h-32 bg-secondaryAccent opacity-10 rounded-full blur-[40px] group-hover:opacity-20 transition-opacity" />
            <div className="flex items-start justify-between mb-4 relative z-10">
              <div className="w-10 h-10 rounded-xl bg-blue-500/20 flex items-center justify-center border border-blue-500/20 text-blue-400">
                <Activity size={20} />
              </div>
            </div>
            <h3 className="text-textMuted text-sm font-semibold uppercase tracking-wider mb-1">Total Workouts</h3>
            <div className="text-3xl font-black text-white">12 <span className="text-sm font-medium text-textMuted inline-block ml-1">sessions</span></div>
          </motion.div>

          <motion.div whileHover={{ y: -4 }} className="glass-panel p-5 sm:p-6 border border-white/5 relative overflow-hidden group shine-effect bg-black/40">
            <div className="flex items-start justify-between mb-4 relative z-10">
              <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-yellow-400 to-orange-500 flex items-center justify-center text-white shadow-lg shadow-yellow-500/20">
                <Award size={20} />
              </div>
            </div>
            <h3 className="text-textMuted text-sm font-semibold uppercase tracking-wider mb-1">Current Streak</h3>
            <div className="text-3xl font-black text-white">{profile?.streaks || 4} <span className="text-sm font-medium text-textMuted inline-block ml-1">days</span></div>
          </motion.div>

          <motion.div whileHover={{ y: -4 }} className="glass-panel p-5 sm:p-6 border border-white/5 relative overflow-hidden group">
            <div className="flex items-start justify-between mb-4 relative z-10">
              <div className="w-10 h-10 rounded-xl bg-successAccent/20 flex items-center justify-center border border-successAccent/20 text-successAccent">
                <TrendingDown size={20} />
              </div>
              <span className="text-xs font-bold text-textMuted px-2 py-1 rounded-md bg-white/5 flex items-center gap-1">This month</span>
            </div>
            <h3 className="text-textMuted text-sm font-semibold uppercase tracking-wider mb-1">Weight Change</h3>
            <div className="text-3xl font-black text-white">-1.2 <span className="text-sm font-medium text-textMuted inline-block ml-1">kg</span></div>
          </motion.div>
        </div>

        {/* Charts & Activity Row */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 lg:gap-8">
          
          {/* Main Chart */}
          <div className="lg:col-span-2 glass-panel p-6 border border-white/5 flex flex-col">
            <div className="flex justify-between items-center mb-6">
              <div>
                <h2 className="text-xl font-bold text-white mb-1">Activity Overview</h2>
                <p className="text-sm text-textMuted">Calories burned and session duration</p>
              </div>
              <div className="flex bg-black/40 rounded-lg p-1 border border-white/5">
                <button 
                  onClick={() => setChartView("weekly")}
                  className={`px-4 py-1.5 rounded-md text-sm font-semibold transition-colors ${chartView === "weekly" ? "bg-primaryAccent/20 text-primaryAccent" : "text-textMuted hover:text-white"}`}
                >
                  Weekly
                </button>
                <button 
                  onClick={() => setChartView("monthly")}
                  className={`px-4 py-1.5 rounded-md text-sm font-semibold transition-colors ${chartView === "monthly" ? "bg-primaryAccent/20 text-primaryAccent" : "text-textMuted hover:text-white"}`}
                >
                  Monthly
                </button>
              </div>
            </div>
            
            <div className="flex-1 min-h-[300px] w-full relative">
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart data={chartData} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                  <defs>
                    <linearGradient id="colorCalories" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="#6C63FF" stopOpacity={0.5}/>
                      <stop offset="95%" stopColor="#6C63FF" stopOpacity={0}/>
                    </linearGradient>
                  </defs>
                  <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="rgba(255,255,255,0.05)" />
                  <XAxis dataKey="day" axisLine={false} tickLine={false} tick={{fill: '#64748B', fontSize: 12}} dy={10} />
                  <YAxis axisLine={false} tickLine={false} tick={{fill: '#64748B', fontSize: 12}} />
                  <Tooltip 
                    contentStyle={{ backgroundColor: '#0F1623', borderColor: 'rgba(255,255,255,0.1)', borderRadius: '12px', boxShadow: '0 10px 25px rgba(0,0,0,0.5)' }}
                    itemStyle={{ color: '#F1F5F9' }}
                    labelStyle={{ color: '#64748B', fontWeight: 'bold', marginBottom: '4px' }}
                  />
                  <Area type="monotone" dataKey="calories" stroke="#6C63FF" strokeWidth={3} fillOpacity={1} fill="url(#colorCalories)" activeDot={{ r: 6, fill: "#A78BFA", stroke: "#0F1623", strokeWidth: 3 }} />
                </AreaChart>
              </ResponsiveContainer>
            </div>
          </div>

          {/* Today's Protocol CTA & Streak Heatmap */}
          <div className="flex flex-col gap-6">
            <div className="bg-gradient-to-br from-primaryAccent/20 to-secondaryAccent/10 border border-primaryAccent/30 rounded-3xl p-6 relative overflow-hidden shadow-[0_0_30px_rgba(108,99,255,0.15)] group hover:shadow-[0_0_40px_rgba(108,99,255,0.25)] transition-all">
              <div className="absolute right-[-20%] top-[-20%] w-48 h-48 bg-primaryAccent opacity-30 blur-[60px] rounded-full pointer-events-none transition-transform group-hover:scale-110 duration-700" />
              
              <div className="flex items-center gap-3 mb-4 relative z-10">
                <div className="w-10 h-10 rounded-full bg-primaryAccent/30 flex items-center justify-center">
                  <Target className="text-white" size={20} />
                </div>
                <h2 className="text-2xl font-black text-white tracking-tight">Today's Protocol</h2>
              </div>
              
              <p className="text-slate-300 font-medium mb-6 relative z-10 text-sm leading-relaxed">
                Your AI coach has prepared a high-intensity interval session targeting your core and endurance based on your recovery.
              </p>
              
              <div className="flex flex-col gap-3 relative z-10">
                <button onClick={() => window.location.href='/coach'} className="w-full py-3.5 bg-gradient-to-r from-primaryAccent to-secondaryAccent rounded-xl text-white font-bold inline-flex items-center justify-center gap-2 shadow-[0_4px_15px_rgba(108,99,255,0.3)] hover:-translate-y-1 transition-all active:scale-[0.98]">
                  <PlayCircle size={20} /> Start Session
                </button>
                <button onClick={handleLogActivity} className="w-full py-3 bg-black/30 border border-white/10 hover:border-white/30 rounded-xl text-white font-bold inline-flex items-center justify-center gap-2 transition-all active:scale-[0.98]">
                  <Plus size={18} /> Quick Log
                </button>
              </div>
            </div>

            <div className="glass-panel p-6 border border-white/5 flex-1">
              <h3 className="text-lg font-bold text-white mb-4">Activity Heatmap</h3>
              <div className="h-full flex items-center text-sm overflow-x-auto pb-2">
                <div className="min-w-[500px] w-full">
                  <CalendarHeatmap
                    startDate={new Date(new Date().setDate(new Date().getDate() - 90))}
                    endDate={new Date()}
                    values={heatmapData}
                    classForValue={(value) => {
                      if (!value || value.count === 0) return 'color-empty';
                      return `color-scale-${Math.min(value.count, 4)}`;
                    }}
                    showWeekdayLabels={true}
                  />
                </div>
              </div>
            </div>
          </div>
          
        </div>

        {/* AI Mini Panel */}
        <div className="glass-panel border-t-2 border-t-secondaryAccent/50 p-6 flex flex-col md:flex-row gap-6 items-center">
          <div className="w-16 h-16 rounded-2xl bg-gradient-to-br from-primaryAccent to-secondaryAccent flex items-center justify-center shadow-[0_0_20px_rgba(108,99,255,0.3)] shrink-0 shine-effect">
             <Activity className="text-white" size={32} />
          </div>
          <div className="flex-1 text-center md:text-left">
            <h3 className="text-xl font-bold text-white mb-2 flex items-center justify-center md:justify-start gap-2">
              <span className="relative flex h-3 w-3">
                <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-successAccent opacity-75"></span>
                <span className="relative inline-flex rounded-full h-3 w-3 bg-successAccent"></span>
              </span>
              Coach Feedback
            </h3>
            <p className="text-slate-300 font-medium italic">
              "Your recovery looks optimal today and your sleep was rated 85%. Considering your goal is {profile?.goal || 'building muscle'}, I highly recommend we hit legs today to stay on track."
            </p>
          </div>
          <button onClick={() => window.location.href='/coach'} className="py-3 px-6 h-fit bg-white/5 hover:bg-white/10 text-white font-bold rounded-xl transition-colors border border-white/10 flex items-center gap-2 whitespace-nowrap group">
            Chat with AroMi <ChevronRight size={18} className="group-hover:translate-x-1 transition-transform" />
          </button>
        </div>

      </div>
    </>
  );
}
