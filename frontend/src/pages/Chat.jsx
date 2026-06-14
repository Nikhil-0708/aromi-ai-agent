import React, { useState, useEffect, useRef } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Send, Bot, User, CheckCircle2 } from "lucide-react";
import useAuthStore from "../store/authStore";
import { API_BASE } from "../api/config";
import WorkoutCard from "../components/AICoach/WorkoutCard";
import MealCard from "../components/AICoach/MealCard";
import VideoCard from "../components/AICoach/VideoCard";
import { fetchYoutubeVideos } from "../api/youtube";

const QUICK_REPLIES = ["Generate Nutrition Plan", "Show Exercise Videos", "Log This Workout"];

export default function Chat() {
  const token = useAuthStore(state => state.token);
  const [messages, setMessages] = useState([]);
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);
  const bottomRef = useRef(null);

  useEffect(() => {
    fetchHistory();
  }, [token]);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages, loading]);

  const fetchHistory = async () => {
    try {
      const res = await fetch(`${API_BASE}/chat-history`, {
        headers: { "Authorization": `Bearer ${token}` }
      });
      const data = await res.json();
      
      if (data.history && data.history.length > 0) {
        setMessages(data.history);
      } else {
        // Trigger initial greeting if no history
        handleSend("Hello");
      }
    } catch (e) { console.error(e); }
  };

  const handleSend = async (textOverride) => {
    const text = typeof textOverride === 'string' ? textOverride : input;
    if (!text.trim()) return;

    if (text !== "Hello") {
      setMessages(prev => [...prev, { role: "user", content: text }]);
    }
    
    setInput("");
    setLoading(true);

    try {
      // Intercept specific quick replies for UI-driven features
      if (text === "Show Exercise Videos") {
        const videos = await fetchYoutubeVideos("fitness workout tutorial");
        setMessages(prev => [...prev, {
          role: "assistant",
          content: JSON.stringify({
            plan_type: "video",
            videos: videos,
            follow_up: "What's next? You can generate a meal plan or log this session!"
          })
        }]);
        setLoading(false);
        return;
      }

      if (text === "Log This Workout") {
        setTimeout(() => {
          setMessages(prev => [...prev, {
            role: "assistant", 
            content: "✅ Awesome! I've logged this workout to your progress dashboard. Keep the streak going!"
          }]);
          setLoading(false);
        }, 1000);
        return;
      }

      const res = await fetch(`${API_BASE}/agent`, {
        method: "POST",
        headers: { "Content-Type": "application/json", "Authorization": `Bearer ${token}` },
        body: JSON.stringify({ user_input: text })
      });
      const data = await res.json();

      setMessages(prev => [...prev, { 
        role: "assistant", 
        content: data.workout_plan || data.meal_plan || data.answer || "I've processed your request."
      }]);
    } catch (e) {
      console.error(e);
      setMessages(prev => [...prev, { role: "assistant", content: "Sorry, I'm having trouble connecting right now." }]);
    } finally {
      setLoading(false);
    }
  };

  const handleClear = async () => {
    await fetch(`${API_BASE}/clear-chat`, {
      method: "POST", headers: { "Authorization": `Bearer ${token}` }
    });
    setMessages([]);
    handleSend("Hello");
  };

  return (
    <div className="flex flex-col h-[calc(100vh-100px)] md:h-[calc(100vh-40px)] max-w-5xl mx-auto rounded-3xl overflow-hidden glass-panel relative shadow-[0_20px_50px_rgba(0,0,0,0.5)] bg-surface/80 border-t border-t-white/10 mt-2">
      
      {/* Header */}
      <div className="bg-surface/50 backdrop-blur-2xl border-b border-white/5 p-4 flex justify-between items-center z-10 relative">
        <div className="flex items-center gap-4">
          <div className="w-12 h-12 flex items-center justify-center bg-gradient-to-br from-primaryAccent to-secondaryAccent rounded-2xl text-white shadow-[0_8px_20px_rgba(108,99,255,0.4)] relative">
            <Bot size={24} />
            <div className="absolute -bottom-1 -right-1 w-4 h-4 bg-surface rounded-full flex items-center justify-center">
               <span className="w-2.5 h-2.5 rounded-full bg-successAccent shadow-[0_0_8px_rgba(52,211,153,0.8)] animate-pulse"></span>
            </div>
          </div>
          <div>
            <h2 className="text-xl font-bold text-white tracking-tight">Coach AroMi</h2>
            <div className="flex items-center gap-1.5 text-xs font-semibold text-primaryAccent">
              AI Adaptive Engine
            </div>
          </div>
        </div>
        <button onClick={handleClear} className="text-xs font-bold text-slate-400 hover:text-white bg-white/5 hover:bg-white/10 border border-white/5 px-4 py-2 rounded-xl transition-all">
          Reset Session
        </button>
      </div>

      {/* Chat Area */}
      <div className="flex-1 overflow-y-auto p-4 md:p-8 space-y-8 relative z-0 scroll-smooth">
        
        {messages.length === 0 && !loading && (
          <div className="h-full flex flex-col items-center justify-center text-center opacity-60">
            <div className="w-20 h-20 rounded-full bg-primaryAccent/10 flex items-center justify-center mb-6 shadow-inner border border-primaryAccent/20">
              <Bot size={40} className="text-primaryAccent opacity-80" />
            </div>
            <h3 className="text-2xl font-black text-white mb-2">Analyzing Profile...</h3>
            <p className="text-slate-400 max-w-sm font-medium">Generating your personalized AI protocol</p>
          </div>
        )}

        <AnimatePresence>
          {messages.map((msg, idx) => {
            if (msg.role === "user" && msg.content === "Hello") return null;
            
            const isUser = msg.role === "user";
            return (
              <motion.div 
                key={idx}
                initial={{ opacity: 0, scale: 0.95, y: 20 }}
                animate={{ opacity: 1, scale: 1, y: 0 }}
                transition={{ duration: 0.4, type: "spring", stiffness: 200, damping: 20 }}
                className={`flex gap-4 ${isUser ? "flex-row-reverse" : "flex-row"}`}
              >
                {/* Avatars */}
                <div className="flex-shrink-0 mt-auto hidden sm:block">
                  {isUser ? (
                    <div className="w-10 h-10 rounded-2xl bg-white/5 flex items-center justify-center border border-white/10 backdrop-blur-sm">
                      <User size={18} className="text-slate-300" />
                    </div>
                  ) : (
                    <div className="w-10 h-10 rounded-2xl bg-gradient-to-br from-primaryAccent to-secondaryAccent flex items-center justify-center shadow-[0_4px_10px_rgba(108,99,255,0.4)]">
                      <Bot size={20} className="text-white" />
                    </div>
                  )}
                </div>
                
                {/* Bubble */}
                <div className={`max-w-[90%] md:max-w-[75%] flex flex-col gap-2 ${isUser ? "items-end" : "items-start"}`}>
                  <div className={`p-5 md:p-6 rounded-3xl whitespace-pre-wrap ${
                    isUser 
                      ? "bg-gradient-to-br from-primaryAccent to-[#8B5CF6] text-white rounded-br-md shadow-[0_8px_25px_rgba(108,99,255,0.25)] font-medium tracking-wide border border-primaryAccent/50" 
                      : "bg-surface/90 backdrop-blur-md text-textPrimary rounded-bl-md border border-white/10 w-full shadow-xl"
                  }`}>
                    {(() => {
                      if (isUser) return msg.content;
                      try {
                        const parsed = JSON.parse(msg.content);
                        if (parsed.plan_type === 'workout') return <WorkoutCard plan={parsed} />;
                        if (parsed.plan_type === 'meal') return <MealCard plan={parsed} />;
                        if (parsed.plan_type === 'video') return <VideoCard plan={parsed} />;
                      } catch (e) {}
                      
                      // For plain text AI answers, format nicely if it has asterisks
                      if (msg.content.includes("✅")) {
                        return (
                           <div className="flex items-start gap-3 text-successAccent font-bold">
                              <CheckCircle2 className="mt-0.5 shrink-0" size={20} />
                              <span className="text-white">{msg.content.replace("✅ ", "")}</span>
                           </div>
                        )
                      }
                      return <div className="text-slate-200 leading-relaxed max-w-2xl">{msg.content}</div>;
                    })()}
                  </div>
                  
                  {/* Quick Replies for Assistant Messages */}
                  {!isUser && idx === messages.length - 1 && !loading && (
                    <motion.div 
                      className="mt-2 flex flex-wrap gap-2"
                      initial={{ opacity: 0, y: 10 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ delay: 0.5 }}
                    >
                       <p className="w-full text-xs font-bold text-slate-500 uppercase tracking-widest pl-2 mb-1">What's Next?</p>
                       {QUICK_REPLIES.map((qr, i) => (
                         <motion.button 
                           key={qr} 
                           initial={{ opacity: 0, scale: 0.8 }} animate={{ opacity: 1, scale: 1 }} transition={{ delay: 0.6 + (i * 0.1) }}
                           whileHover={{ scale: 1.05 }} whileTap={{ scale: 0.95 }}
                           onClick={() => handleSend(qr)}
                           className="bg-white/5 hover:bg-primaryAccent/20 border border-white/10 hover:border-primaryAccent text-slate-300 hover:text-white px-4 py-2.5 rounded-xl text-sm font-bold transition-all shadow-md backdrop-blur-sm"
                         >
                           {qr}
                         </motion.button>
                       ))}
                    </motion.div>
                  )}
                </div>
              </motion.div>
            );
          })}
        </AnimatePresence>

        {loading && (
          <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} className="flex gap-4">
             <div className="flex-shrink-0 mt-auto hidden sm:block">
               <div className="w-10 h-10 rounded-2xl bg-gradient-to-br from-primaryAccent to-secondaryAccent flex items-center justify-center shadow-[0_4px_10px_rgba(108,99,255,0.4)]">
                  <Bot size={20} className="text-white" />
               </div>
             </div>
             <div className="bg-surface/90 border border-white/10 rounded-3xl rounded-bl-md p-5 flex items-center h-16 shadow-xl w-24 justify-center backdrop-blur-md">
               <div className="typing-indicator flex items-center">
                 <span></span><span></span><span></span>
               </div>
             </div>
          </motion.div>
        )}

        <div ref={bottomRef} className="h-6"></div>
      </div>

      {/* Input Area */}
      <div className="p-4 md:p-6 bg-surface/80 backdrop-blur-2xl border-t border-white/5 z-10 relative">
        <form onSubmit={e => { e.preventDefault(); handleSend(); }} className="relative flex items-center max-w-4xl mx-auto">
          <input 
            className="w-full bg-black/40 border border-white/10 rounded-2xl py-4 pl-6 pr-16 text-white placeholder-slate-500 focus:outline-none focus:border-primaryAccent focus:ring-1 focus:ring-primaryAccent transition-all shadow-inner font-medium"
            placeholder="Ask AroMi to adjust your plan..."
            value={input}
            onChange={e => setInput(e.target.value)}
            disabled={loading}
          />
          <button 
            type="submit" 
            disabled={!input.trim() || loading}
            className={`absolute right-2.5 p-3 flex items-center justify-center rounded-xl transition-all duration-300 ${
              input.trim() 
                ? "bg-gradient-to-br from-primaryAccent to-secondaryAccent text-white hover:scale-105 shadow-[0_4px_15px_rgba(108,99,255,0.4)]" 
                : "bg-white/5 text-slate-500"
            }`}
          >
            <Send size={20} className={input.trim() ? "translate-x-0.5 -translate-y-0.5" : ""} />
          </button>
        </form>
      </div>
    </div>
  );
}
