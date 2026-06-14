import React, { useState, useEffect } from "react";
import { Link, useLocation, Outlet } from "react-router-dom";
import { Activity, LayoutDashboard, MessageSquare, User, LogOut, Sun, Moon } from "lucide-react";
import useAuthStore from "../store/authStore";
import { motion, AnimatePresence } from "framer-motion";

export default function Layout() {
  const location = useLocation();
  const logout = useAuthStore(state => state.logout);
  const [isDark, setIsDark] = useState(true);

  useEffect(() => {
    if (isDark) {
      document.documentElement.classList.add('dark');
      document.documentElement.classList.remove('light');
    } else {
      document.documentElement.classList.add('light');
      document.documentElement.classList.remove('dark');
    }
  }, [isDark]);

  const navItems = [
    { name: "Dashboard", path: "/", icon: <LayoutDashboard size={22} /> },
    { name: "AI Coach", path: "/coach", icon: <MessageSquare size={22} /> },
    { name: "Progress", path: "/progress", icon: <Activity size={22} /> },
    { name: "Profile", path: "/onboarding", icon: <User size={22} /> },
  ];

  return (
    <div className="flex h-screen bg-darkBg overflow-hidden text-textPrimary font-sans">
      {/* Sidebar Nav (Desktop) */}
      <aside className="w-64 bg-surface border-r border-white/5 hidden md:flex flex-col z-20 shadow-2xl">
        <div className="p-8">
          <h1 className="text-2xl font-black text-transparent bg-clip-text bg-gradient-to-r from-primaryAccent to-secondaryAccent tracking-tight flex items-center gap-2">
            <div className="w-8 h-8 rounded-xl bg-gradient-to-br from-primaryAccent to-secondaryAccent flex items-center justify-center shadow-lg shadow-primaryAccent/30 text-white leading-none">
              A
            </div>
            Aromi AI
          </h1>
        </div>
        
        <nav className="flex-1 px-4 space-y-2 mt-4">
          {navItems.map((item) => {
            const isActive = location.pathname === item.path;
            return (
              <Link 
                key={item.name} 
                to={item.path}
                className={`flex items-center gap-4 px-4 py-3 rounded-2xl transition-all font-medium ${
                  isActive 
                    ? "bg-primaryAccent/15 text-primaryAccent shadow-[0_0_15px_rgba(108,99,255,0.15)] border border-primaryAccent/20" 
                    : "text-textMuted hover:text-white hover:bg-white/5 border border-transparent"
                }`}
              >
                {item.icon}
                {item.name}
              </Link>
            )
          })}
        </nav>

        <div className="p-4 mb-4">
          <button 
            onClick={logout}
            className="flex items-center gap-4 px-4 py-3 w-full rounded-2xl text-textMuted hover:text-red-400 hover:bg-red-500/10 hover:border-red-500/20 border border-transparent transition-all font-medium"
          >
            <LogOut size={22} />
            Sign Out
          </button>
        </div>
      </aside>

      {/* Main Content Area */}
      <main className="flex-1 overflow-y-auto relative bg-darkBg">
        {/* Background blobs for premium feel */}
        <div className="fixed top-[-10%] right-[-5%] w-[500px] h-[500px] bg-primaryAccent opacity-10 blur-[150px] rounded-full pointer-events-none transition-all duration-1000" />
        <div className="fixed bottom-[-10%] left-[-5%] w-[500px] h-[500px] bg-secondaryAccent opacity-10 blur-[150px] rounded-full pointer-events-none transition-all duration-1000" />
        
        {/* Top bar for dark mode toggle - kept simple */}
        <div className="absolute top-4 right-4 z-50 md:top-6 md:right-8">
           <button 
             onClick={() => setIsDark(!isDark)} 
             className="p-3 bg-surface border border-white/10 rounded-xl text-textMuted hover:text-white transition-all shadow-lg hover:shadow-primaryAccent/20 focus:outline-none"
             aria-label="Toggle Dark Mode"
           >
             {isDark ? <Sun size={20} /> : <Moon size={20} />}
           </button>
        </div>

        <div className="p-6 md:p-10 max-w-7xl mx-auto relative z-10 min-h-full pb-24 md:pb-10">
          <AnimatePresence mode="wait">
            <motion.div
              key={location.pathname}
              initial={{ opacity: 0, y: 15 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -15 }}
              transition={{ duration: 0.3, ease: "easeOut" }}
              className="h-full"
            >
              <Outlet />
            </motion.div>
          </AnimatePresence>
        </div>
      </main>

      {/* Bottom Nav (Mobile) */}
      <nav className="md:hidden fixed bottom-0 w-full bg-surface/80 backdrop-blur-xl border-t border-white/10 flex justify-around p-4 z-50 pb-safe">
        {navItems.map((item) => {
          const isActive = location.pathname === item.path;
          return (
            <Link 
              key={item.name} 
              to={item.path}
              className={`flex flex-col items-center gap-1.5 transition-all p-2 rounded-xl ${
                isActive ? "text-primaryAccent bg-primaryAccent/10" : "text-textMuted hover:text-white"
              }`}
            >
              {item.icon}
              <span className="text-[10px] font-bold tracking-wide">{item.name}</span>
            </Link>
          )
        })}
      </nav>
    </div>
  );
}
