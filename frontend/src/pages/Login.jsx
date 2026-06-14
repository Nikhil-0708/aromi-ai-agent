import React, { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Activity, Dumbbell } from "lucide-react";
import useAuthStore from "../store/authStore";
import { API_BASE } from "../api/config";
import toast from "react-hot-toast";

export default function Login() {
  const [isLogin, setIsLogin] = useState(true);
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const loginAction = useAuthStore(state => state.login);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);

    const endpoint = isLogin ? "/login" : "/signup";
    try {
      const res = await fetch(`${API_BASE}${endpoint}`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ username, password })
      });
      const data = await res.json();
      
      if (!res.ok) throw new Error(data.detail || "Authentication failed");
      
      toast.success(isLogin ? "Welcome back!" : "Account created successfully!");
      loginAction(data.access_token, data.user_id);
    } catch (err) {
      toast.error(err.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="flex justify-center flex-col items-center min-h-screen relative overflow-hidden bg-darkBg text-textPrimary font-sans">
      {/* Background decorations for a deep space vibe with subtle gradients */}
      <div className="absolute top-[-10%] right-[-5%] w-[600px] h-[600px] bg-primaryAccent opacity-15 blur-[120px] rounded-full pointer-events-none mix-blend-screen" />
      <div className="absolute bottom-[-10%] left-[-5%] w-[600px] h-[600px] bg-secondaryAccent opacity-10 blur-[120px] rounded-full pointer-events-none mix-blend-screen" />

      <motion.div 
        initial={{ y: 20, opacity: 0 }} 
        animate={{ y: 0, opacity: 1 }} 
        transition={{ duration: 0.6, ease: [0.16, 1, 0.3, 1] }}
        className="glass-panel p-10 sm:p-12 w-full max-w-md z-10 mx-4 border border-white/5 shadow-2xl relative"
      >
        <div className="text-center mb-8">
          <motion.div 
            initial={{ scale: 0.5, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            transition={{ delay: 0.2, duration: 0.5, type: "spring" }}
            className="inline-flex items-center justify-center w-16 h-16 rounded-2xl bg-gradient-to-br from-primaryAccent to-secondaryAccent mb-6 shadow-[0_8px_32px_rgba(108,99,255,0.4)]"
          >
            <Dumbbell className="text-white" size={32} />
          </motion.div>
          
          <AnimatePresence mode="wait">
            <motion.div
              key={isLogin ? "login" : "signup"}
              initial={{ opacity: 0, y: 5 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -5 }}
              transition={{ duration: 0.2 }}
            >
              <h1 className="text-3xl font-extrabold tracking-tight text-white mb-2">
                {isLogin ? "Welcome back" : "Create Account"}
              </h1>
              <p className="text-textMuted font-medium text-sm">
                {isLogin ? "Enter your details to sign in to AroMi AI." : "Start your fitness journey with AroMi AI."}
              </p>
            </motion.div>
          </AnimatePresence>
        </div>

        <form onSubmit={handleSubmit} className="flex flex-col gap-5">
          <div className="relative w-full">
            <input 
              type="text" 
              id="username"
              className="peer block w-full appearance-none rounded-xl border border-white/10 bg-black/20 px-4 pb-2.5 pt-6 text-sm text-white focus:border-primaryAccent focus:bg-black/40 focus:outline-none focus:ring-0 transition-all font-medium backdrop-blur-sm"
              placeholder=" " 
              value={username} 
              onChange={(e) => setUsername(e.target.value)} 
              required 
            />
            <label 
              htmlFor="username"
              className="absolute top-4 left-4 z-10 origin-[0] -translate-y-3 scale-75 transform text-sm text-slate-400 duration-200 peer-placeholder-shown:translate-y-0 peer-placeholder-shown:scale-100 peer-focus:-translate-y-3 peer-focus:scale-75 peer-focus:text-primaryAccent pointer-events-none"
            >
              Username
            </label>
          </div>

          <div className="relative w-full">
            <input 
              type="password" 
              id="password"
              className="peer block w-full appearance-none rounded-xl border border-white/10 bg-black/20 px-4 pb-2.5 pt-6 text-sm text-white focus:border-primaryAccent focus:bg-black/40 focus:outline-none focus:ring-0 transition-all font-medium backdrop-blur-sm"
              placeholder=" " 
              value={password} 
              onChange={(e) => setPassword(e.target.value)} 
              required 
            />
            <label 
              htmlFor="password"
              className="absolute top-4 left-4 z-10 origin-[0] -translate-y-3 scale-75 transform text-sm text-slate-400 duration-200 peer-placeholder-shown:translate-y-0 peer-placeholder-shown:scale-100 peer-focus:-translate-y-3 peer-focus:scale-75 peer-focus:text-primaryAccent pointer-events-none"
            >
              Password
            </label>
          </div>
          
          <motion.button 
            whileHover={{ scale: 1.02 }}
            whileTap={{ scale: 0.98 }}
            type="submit" 
            disabled={loading} 
            className="w-full py-3.5 mt-4 bg-gradient-to-r from-primaryAccent to-secondaryAccent rounded-xl text-white font-bold text-base shadow-[0_4px_15px_rgba(108,99,255,0.25)] hover:shadow-[0_8px_25px_rgba(108,99,255,0.4)] transition-all flex justify-center items-center"
          >
            {loading ? (
              <div className="w-6 h-6 border-2 border-white/30 border-t-white rounded-full animate-spin" />
            ) : (
              isLogin ? "Sign In" : "Get Started"
            )}
          </motion.button>
        </form>

        <div className="text-center mt-6 pt-6 border-t border-white/5">
          <button 
            type="button"
            className="text-textMuted hover:text-white transition-colors font-medium text-sm"
            onClick={() => {
              setIsLogin(!isLogin);
              setUsername("");
              setPassword("");
            }}
          >
            {isLogin ? (
              <span>New to AroMi? <span className="text-primaryAccent">Create an account</span></span>
            ) : (
              <span>Already have an account? <span className="text-primaryAccent">Sign in</span></span>
            )}
          </button>
        </div>
      </motion.div>
    </div>
  );
}
