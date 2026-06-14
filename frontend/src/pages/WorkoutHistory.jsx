import React from "react";
import { motion } from "framer-motion";
import { Clock, Flame, CalendarDays, ChevronRight, Activity } from "lucide-react";

const MOCK_HISTORY = [
  { id: 1, title: "Full Body HIIT", date: "Today, 8:00 AM", duration: "45 min", calories: 420, type: "Cardio" },
  { id: 2, title: "Upper Body Power", date: "Yesterday, 6:30 PM", duration: "60 min", calories: 380, type: "Strength" },
  { id: 3, title: "Active Recovery Flow", date: "Oct 12, 10:00 AM", duration: "30 min", calories: 150, type: "Flexibility" },
  { id: 4, title: "Leg Day Madness", date: "Oct 10, 5:45 PM", duration: "75 min", calories: 550, type: "Strength" },
  { id: 5, title: "Core Crusher", date: "Oct 8, 7:00 AM", duration: "20 min", calories: 200, type: "Core" },
];

export default function WorkoutHistory() {
  return (
    <div className="max-w-5xl mx-auto py-8 px-4 sm:px-0">
      <motion.div 
        initial={{ opacity: 0, y: -20 }}
        animate={{ opacity: 1, y: 0 }}
        className="mb-8"
      >
        <h1 className="text-3xl md:text-5xl font-black tracking-tight text-white mb-2">
          Workout History
        </h1>
        <p className="text-lg text-primaryAccent font-medium drop-shadow-md">
          Review your past sessions and track your consistency.
        </p>
      </motion.div>

      <div className="flex flex-col gap-4">
        {MOCK_HISTORY.map((session, idx) => (
          <motion.div 
            key={session.id}
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: idx * 0.1 }}
            whileHover={{ scale: 1.01 }}
            className="glass-panel p-5 border border-white/5 flex flex-col sm:flex-row sm:items-center justify-between gap-4 group cursor-pointer hover:border-primaryAccent/30 transition-all"
          >
            <div className="flex items-center gap-4">
              <div className="w-14 h-14 rounded-2xl bg-white/5 flex items-center justify-center border border-white/10 group-hover:bg-primaryAccent/20 group-hover:border-primaryAccent/50 transition-colors shadow-inner">
                 <Activity size={24} className="text-primaryAccent group-hover:text-white transition-colors" />
              </div>
              <div>
                <h3 className="text-lg font-bold text-white mb-1 group-hover:text-primaryAccent transition-colors">{session.title}</h3>
                <div className="flex items-center gap-3 text-sm font-medium text-slate-400">
                  <span className="flex items-center gap-1"><CalendarDays size={14} /> {session.date}</span>
                  <span className="w-1 h-1 rounded-full bg-slate-600"></span>
                  <span className="text-secondaryAccent">{session.type}</span>
                </div>
              </div>
            </div>

            <div className="flex items-center justify-between sm:justify-end gap-6 sm:gap-8 bg-black/20 sm:bg-transparent p-3 sm:p-0 rounded-xl mt-2 sm:mt-0">
              <div className="flex items-center gap-2">
                <Clock size={18} className="text-slate-400" />
                <span className="font-bold text-white">{session.duration}</span>
              </div>
              <div className="flex items-center gap-2">
                <Flame size={18} className="text-orange-500" />
                <span className="font-bold text-white">{session.calories} kcal</span>
              </div>
              <ChevronRight size={20} className="text-slate-600 sm:group-hover:text-white transition-colors hidden sm:block" />
            </div>
          </motion.div>
        ))}
      </div>
      
      <div className="mt-8 flex justify-center">
        <button className="px-6 py-3 bg-white/5 hover:bg-white/10 text-white font-bold rounded-xl transition-colors border border-white/10 text-sm">
          Load More Sessions
        </button>
      </div>
    </div>
  );
}
