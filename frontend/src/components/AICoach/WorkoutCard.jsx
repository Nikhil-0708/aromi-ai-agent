import React, { useState } from 'react';
import confetti from 'canvas-confetti';
import { CheckCircle2, PlayCircle, Dumbbell } from 'lucide-react';

export default function WorkoutCard({ plan }) {
  const [completed, setCompleted] = useState({});

  const toggleExercise = (dayIdx, exIdx) => {
    const key = `${dayIdx}-${exIdx}`;
    const isNowCompleted = !completed[key];
    
    setCompleted(prev => ({ ...prev, [key]: isNowCompleted }));

    if (isNowCompleted) {
      confetti({
        particleCount: 50,
        spread: 60,
        origin: { y: 0.8 },
        colors: ['#6C63FF', '#A78BFA', '#34D399']
      });
    }
  };

  if (!plan.days) return null;

  return (
    <div className="w-full text-textPrimary mt-2">
      <div className="flex items-center gap-2 mb-4">
        <div className="p-2 bg-gradient-to-br from-primaryAccent to-secondaryAccent rounded-xl text-white shadow-[0_0_10px_rgba(108,99,255,0.3)]">
          <Dumbbell size={20} />
        </div>
        <h3 className="text-xl font-bold tracking-tight">Your Targeted Plan</h3>
      </div>
      
      <div className="flex flex-col gap-5">
        {plan.days.map((day, dIdx) => (
          <div key={dIdx} className="bg-black/30 border border-white/5 rounded-2xl overflow-hidden shadow-lg">
            <div className="bg-white/5 px-5 py-3 border-b border-white/5 flex justify-between items-center">
              <h4 className="font-bold text-primaryAccent">{day.day}</h4>
              <span className="text-sm font-semibold text-textMuted bg-white/5 px-3 py-1 rounded-full">{day.focus}</span>
            </div>
            
            <div className="divide-y divide-white/5">
              {day.exercises.map((ex, exIdx) => {
                const isCom = completed[`${dIdx}-${exIdx}`];
                return (
                  <div key={exIdx} className={`p-5 transition-all ${isCom ? 'opacity-50 bg-white/5' : 'hover:bg-white/5'}`}>
                    <div className="flex justify-between items-start gap-4">
                      
                      <button 
                        onClick={() => toggleExercise(dIdx, exIdx)}
                        className={`mt-1 flex-shrink-0 w-6 h-6 rounded-full border-2 flex items-center justify-center transition-all ${
                          isCom ? 'bg-successAccent border-successAccent text-black shadow-[0_0_10px_rgba(52,211,153,0.4)]' : 'border-slate-500 hover:border-primaryAccent'
                        }`}
                      >
                        {isCom && <CheckCircle2 size={14} />}
                      </button>

                      <div className="flex-1">
                         <div className="flex items-center gap-3">
                           <h5 className={`font-semibold text-lg ${isCom ? 'line-through text-slate-500' : 'text-white'}`}>
                             {ex.name}
                           </h5>
                           <a href={`https://www.youtube.com/results?search_query=${ex.name.replace(' ', '+')}+form+tutorial`} target="_blank" rel="noreferrer" className="text-secondaryAccent hover:text-white transition-colors bg-secondaryAccent/10 p-1.5 rounded-lg">
                             <PlayCircle size={16} />
                           </a>
                         </div>
                         <div className="text-sm mt-3 flex flex-wrap gap-2 text-textMuted font-medium">
                           <span className="bg-white/5 px-2.5 py-1 rounded-md">{ex.sets} Sets</span>
                           <span className="bg-white/5 px-2.5 py-1 rounded-md">{ex.reps} Reps</span>
                           <span className="bg-white/5 px-2.5 py-1 rounded-md">{ex.rest} Rest</span>
                         </div>
                      </div>
                    </div>
                  </div>
                )
              })}
            </div>
          </div>
        ))}
      </div>
      
      {plan.follow_up && (
        <div className="mt-6 p-4 bg-primaryAccent/10 text-primaryAccent rounded-xl border border-primaryAccent/20 font-medium text-sm">
          {plan.follow_up}
        </div>
      )}
    </div>
  );
}
