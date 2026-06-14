import React, { useState } from "react";
import { motion } from "framer-motion";
import { User, Bell, Moon, Sun, Lock, LogOut, ChevronRight } from "lucide-react";
import useAuthStore from "../store/authStore";

export default function Settings() {
  const logout = useAuthStore(state => state.logout);
  const [theme, setTheme] = useState("dark"); // Defaulting to dark as requested
  const [notifications, setNotifications] = useState(true);

  const handleLogout = () => {
    logout();
    window.location.href = '/login';
  };

  return (
    <div className="max-w-4xl mx-auto py-8 px-4 sm:px-0">
      <motion.div 
        initial={{ opacity: 0, y: -20 }}
        animate={{ opacity: 1, y: 0 }}
        className="mb-8"
      >
        <h1 className="text-3xl md:text-5xl font-black tracking-tight text-white mb-2">
          Settings
        </h1>
        <p className="text-lg text-primaryAccent font-medium drop-shadow-md">
          Manage your account preferences and app settings.
        </p>
      </motion.div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
        
        {/* Left Nav (Desktop) */}
        <div className="hidden md:flex flex-col gap-2">
          <button className="flex items-center gap-3 px-4 py-3 bg-primaryAccent/20 text-white font-bold rounded-xl border border-primaryAccent/30">
            <User size={18} /> Account Details
          </button>
          <button className="flex items-center gap-3 px-4 py-3 text-slate-400 hover:text-white hover:bg-white/5 font-bold rounded-xl transition-all">
            <Bell size={18} /> Notifications
          </button>
          <button className="flex items-center gap-3 px-4 py-3 text-slate-400 hover:text-white hover:bg-white/5 font-bold rounded-xl transition-all">
            <Lock size={18} /> Privacy & Security
          </button>
        </div>

        {/* Main Settings Area */}
        <div className="md:col-span-2 flex flex-col gap-6">
          
          {/* Account Profile Card */}
          <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} className="glass-panel p-6 border border-white/5 flex items-center gap-6 relative overflow-hidden">
            <div className="w-20 h-20 rounded-full bg-gradient-to-br from-primaryAccent to-secondaryAccent flex items-center justify-center text-3xl font-black text-white shadow-[0_0_20px_rgba(108,99,255,0.4)]">
              A
            </div>
            <div className="flex-1">
              <h3 className="text-2xl font-bold text-white mb-1">Athlete Profile</h3>
              <p className="text-slate-400 text-sm font-medium mb-3">Premium Member</p>
              <button className="text-sm font-bold bg-white/10 hover:bg-white/20 text-white px-4 py-2 rounded-lg transition-colors">
                Edit Profile
              </button>
            </div>
          </motion.div>

          {/* Preferences */}
          <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.1 }} className="glass-panel p-6 border border-white/5 flex flex-col gap-6">
            <h3 className="text-xl font-bold text-white border-b border-white/10 pb-4">App Preferences</h3>
            
            <div className="flex items-center justify-between">
              <div>
                <h4 className="text-white font-bold mb-1 flex items-center gap-2"><Moon size={18} className="text-secondaryAccent" /> Appearance</h4>
                <p className="text-slate-400 text-sm">Toggle between light and dark mode</p>
              </div>
              <div className="flex bg-black/40 p-1 rounded-lg border border-white/10">
                <button 
                  onClick={() => setTheme("dark")}
                  className={`px-4 py-1.5 rounded-md text-sm font-bold transition-all ${theme === "dark" ? "bg-white/10 text-white shadow-sm" : "text-slate-500"}`}
                >
                  Dark
                </button>
                <button 
                  onClick={() => setTheme("light")}
                  className={`px-4 py-1.5 rounded-md text-sm font-bold transition-all ${theme === "light" ? "bg-white/10 text-white shadow-sm" : "text-slate-500"}`}
                >
                  Light
                </button>
              </div>
            </div>

            <div className="flex items-center justify-between pt-4 border-t border-white/5">
              <div>
                <h4 className="text-white font-bold mb-1 flex items-center gap-2"><Bell size={18} className="text-orange-400" /> Workout Reminders</h4>
                <p className="text-slate-400 text-sm">Receive notifications for scheduled sessions</p>
              </div>
              <button 
                onClick={() => setNotifications(!notifications)}
                className={`w-12 h-6 rounded-full transition-colors relative ${notifications ? "bg-primaryAccent" : "bg-white/20"}`}
              >
                <span className={`absolute top-1 w-4 h-4 rounded-full bg-white transition-all ${notifications ? "left-7" : "left-1"}`} />
              </button>
            </div>
          </motion.div>

          {/* Danger Zone */}
          <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.2 }} className="glass-panel p-6 border border-white/5">
            <h3 className="text-xl font-bold text-red-400 border-b border-white/10 pb-4 mb-4">Account Actions</h3>
            <button onClick={handleLogout} className="w-full sm:w-auto flex items-center justify-center gap-2 px-6 py-3 bg-red-500/10 hover:bg-red-500/20 text-red-500 font-bold rounded-xl border border-red-500/30 transition-all active:scale-95">
              <LogOut size={18} /> Sign Out
            </button>
          </motion.div>
          
        </div>
      </div>
    </div>
  );
}
