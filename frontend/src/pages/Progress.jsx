import React, { useState } from "react";
import { AreaChart, Area, XAxis, YAxis, Tooltip, ResponsiveContainer, BarChart, Bar, CartesianGrid } from "recharts";
import CalendarHeatmap from 'react-calendar-heatmap';
import 'react-calendar-heatmap/dist/styles.css';
import { Flame, Target, Trophy, TrendingDown, Calendar, Activity } from "lucide-react";
import Layout from "../components/Layout";
import useAuthStore from "../store/authStore";

const MOCK_WEIGHT_DATA = [
  { week: 'W1', weight: 82.5 }, { week: 'W2', weight: 81.2 },
  { week: 'W3', weight: 81.5 }, { week: 'W4', weight: 80.0 },
  { week: 'W5', weight: 79.1 }, { week: 'W6', weight: 78.4 }
];

const MOCK_ACTIVITY_DATA = [
  { day: 'Mon', calories: 450 }, { day: 'Tue', calories: 600 },
  { day: 'Wed', calories: 350 }, { day: 'Thu', calories: 800 },
  { day: 'Fri', calories: 500 }, { day: 'Sat', calories: 950 },
  { day: 'Sun', calories: 300 }
];

// Generate fake dates for GitHub heatmap
const generateHeatmapData = () => {
  const data = [];
  const today = new Date();
  for (let i = 0; i < 90; i++) {
    const d = new Date(today);
    d.setDate(d.getDate() - i);
    // Random activity (0 to 3)
    const count = Math.random() > 0.4 ? Math.floor(Math.random() * 4) : 0;
    data.push({ date: d, count });
  }
  return data;
};

export default function Progress() {
  const [heatmapData] = useState(generateHeatmapData());
  const stats = [
    { label: "Workouts Completed", value: "34", icon: <Activity size={24} className="text-secondaryAccent" />, trend: "+4 this week" },
    { label: "Current Streak", value: "12 Days", icon: <Flame size={24} className="text-orange-500" />, trend: "Personal Best!" },
    { label: "Total Calories", value: "14,500", icon: <Target size={24} className="text-primaryAccent" />, trend: "Top 10%" },
    { label: "Weight Change", value: "-4.1 kg", icon: <TrendingDown size={24} className="text-successAccent" />, trend: "Since Jan 1" }
  ];

  return (
    <Layout>
      <div className="flex justify-between items-end mb-8">
        <div>
          <h1 className="text-3xl font-black tracking-tight text-white">Your Progress</h1>
          <p className="text-textMuted font-medium mt-1">Consistency is the key to mastery.</p>
        </div>
        <div className="hidden sm:flex gap-2">
           <button className="px-4 py-2 bg-white/5 hover:bg-white/10 text-white rounded-lg text-sm font-semibold transition-all">Weekly</button>
           <button className="px-4 py-2 bg-primaryAccent text-white rounded-lg shadow-[0_0_10px_rgba(108,99,255,0.3)] text-sm font-semibold transition-all">Monthly</button>
        </div>
      </div>

      {/* Stat Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
        {stats.map((s, idx) => (
          <div key={idx} className="bg-surface border border-white/5 rounded-2xl p-6 relative overflow-hidden group hover:border-white/10 transition-all">
            <div className="absolute -right-4 -top-4 w-24 h-24 bg-white/5 rounded-full blur-xl group-hover:bg-primaryAccent/10 transition-all pointer-events-none" />
            <div className="flex justify-between items-start mb-4">
              <div className="p-2 bg-white/5 rounded-xl">{s.icon}</div>
            </div>
            <h3 className="text-3xl font-black text-white">{s.value}</h3>
            <p className="text-textMuted font-medium text-sm mt-1">{s.label}</p>
            <div className="mt-4 pt-4 border-t border-white/5 text-xs font-semibold text-primaryAccent">{s.trend}</div>
          </div>
        ))}
      </div>

      {/* Charts Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 mb-8">
        
        {/* Weight Progression (Area Chart) */}
        <div className="lg:col-span-2 bg-surface border border-white/5 rounded-2xl p-6 shadow-xl">
          <div className="flex items-center gap-2 mb-6 text-white font-bold text-lg tracking-tight">
            <TrendingDown className="text-primaryAccent" size={20} />
            Weight Journey
          </div>
          <div className="h-64 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={MOCK_WEIGHT_DATA}>
                <defs>
                  <linearGradient id="colorWeight" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#6C63FF" stopOpacity={0.6}/>
                    <stop offset="95%" stopColor="#6C63FF" stopOpacity={0}/>
                  </linearGradient>
                </defs>
                <XAxis dataKey="week" stroke="#64748B" tick={{fill: '#64748B', fontSize: 12}} tickLine={false} axisLine={false} />
                <Tooltip 
                  contentStyle={{ backgroundColor: '#0F1623', borderColor: 'rgba(255,255,255,0.05)', borderRadius: '12px', color: '#fff' }}
                  itemStyle={{ color: '#6C63FF' }}
                />
                <Area type="monotone" dataKey="weight" stroke="#6C63FF" strokeWidth={3} fillOpacity={1} fill="url(#colorWeight)" />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Activity Bar Chart */}
        <div className="bg-surface border border-white/5 rounded-2xl p-6 shadow-xl">
          <div className="flex items-center gap-2 mb-6 text-white font-bold text-lg tracking-tight">
             <Target className="text-secondaryAccent" size={20} />
             Caloric Burn (Week)
          </div>
          <div className="h-64 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={MOCK_ACTIVITY_DATA}>
                <defs>
                  <linearGradient id="colorCal" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor="#A78BFA" stopOpacity={1}/>
                    <stop offset="100%" stopColor="#6C63FF" stopOpacity={1}/>
                  </linearGradient>
                </defs>
                <XAxis dataKey="day" stroke="#64748B" tick={{fill: '#64748B', fontSize: 12}} tickLine={false} axisLine={false} />
                <Tooltip 
                  cursor={{fill: 'rgba(255,255,255,0.05)'}}
                  contentStyle={{ backgroundColor: '#0F1623', borderColor: 'rgba(255,255,255,0.05)', borderRadius: '12px' }}
                />
                <Bar dataKey="calories" fill="url(#colorCal)" radius={[6, 6, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>

      {/* GitHub Heatmap & PR Badges */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 mb-8">
        <div className="lg:col-span-2 bg-surface border border-white/5 rounded-2xl p-6 shadow-xl">
           <div className="flex items-center gap-2 mb-6 text-white font-bold text-lg tracking-tight">
             <Calendar className="text-slate-400" size={20} />
             Activity Heatmap (Last 90 Days)
           </div>
           
           <div className="w-full overflow-hidden heatmap-container">
              <style dangerouslySetInnerHTML={{__html: `
                .react-calendar-heatmap .color-empty { fill: rgba(255,255,255,0.03); }
                .react-calendar-heatmap .color-scale-1 { fill: rgba(108, 99, 255, 0.4); }
                .react-calendar-heatmap .color-scale-2 { fill: rgba(108, 99, 255, 0.7); }
                .react-calendar-heatmap .color-scale-3 { fill: rgba(108, 99, 255, 1); }
                .react-calendar-heatmap rect { rx: 2px; ry: 2px; stroke: #080B14; stroke-width: 2px; }
              `}}/>
              <CalendarHeatmap
                startDate={new Date(new Date().setDate(new Date().getDate() - 90))}
                endDate={new Date()}
                values={heatmapData}
                classForValue={(value) => {
                  if (!value || value.count === 0) return 'color-empty';
                  return `color-scale-${Math.min(value.count, 3)}`;
                }}
              />
           </div>
        </div>

        {/* PR Badges */}
        <div className="bg-gradient-to-br from-primaryAccent/20 to-secondaryAccent/10 border border-primaryAccent/20 rounded-2xl p-6 relative overflow-hidden shadow-[0_0_30px_rgba(108,99,255,0.1)]">
           {/* Shine animation effect overlay */}
           <div className="absolute inset-0 w-[200%] h-full bg-gradient-to-r from-transparent via-white/10 to-transparent -translate-x-[150%] hover:animate-[shine_1.5s_ease-in-out_infinite] z-0 pointer-events-none" />
           <style dangerouslySetInnerHTML={{__html: `
             @keyframes shine { to { transform: translateX(50%); } }
           `}}/>

           <div className="relative z-10">
             <div className="flex items-center gap-2 mb-6 text-white font-bold text-lg tracking-tight">
               <Trophy className="text-yellow-400" size={20} />
               Recent Best
             </div>
             
             <div className="space-y-4">
               <div className="bg-black/40 backdrop-blur-md p-4 rounded-xl border border-white/5 flex items-center justify-between group">
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 rounded-full bg-gradient-to-br from-yellow-400 to-amber-600 flex items-center justify-center shadow-lg">
                      <Trophy size={16} className="text-black" />
                    </div>
                    <div>
                      <h4 className="font-bold text-white group-hover:text-yellow-400 transition-colors">100kg Deadlift</h4>
                      <p className="text-xs text-textMuted font-medium">New 1RM Record!</p>
                    </div>
                  </div>
                  <span className="text-xs font-bold text-white/40">2d ago</span>
               </div>

               <div className="bg-black/40 backdrop-blur-md p-4 rounded-xl border border-white/5 flex items-center justify-between group">
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 rounded-full bg-gradient-to-br from-primaryAccent to-secondaryAccent flex items-center justify-center shadow-lg">
                      <Flame size={16} className="text-white" />
                    </div>
                    <div>
                      <h4 className="font-bold text-white group-hover:text-primaryAccent transition-colors">7 Day Streak</h4>
                      <p className="text-xs text-textMuted font-medium">Consistency Master</p>
                    </div>
                  </div>
                  <span className="text-xs font-bold text-white/40">1w ago</span>
               </div>
             </div>
           </div>
        </div>
      </div>
    </Layout>
  );
}
