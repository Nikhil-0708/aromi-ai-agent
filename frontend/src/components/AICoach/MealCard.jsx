import React from 'react';
import { Utensils, Droplet } from 'lucide-react';

export default function MealCard({ plan }) {
  if (!plan.daily_macro_targets) return null;

  return (
    <div className="w-full text-textPrimary mt-2">
      <div className="flex items-center gap-2 mb-4">
        <div className="p-2 bg-gradient-to-br from-[#10B981] to-[#34D399] rounded-xl text-white shadow-[0_0_10px_rgba(52,211,153,0.3)]">
          <Utensils size={20} />
        </div>
        <h3 className="text-xl font-bold tracking-tight">Nutrition Guide</h3>
      </div>
      
      {/* Macros Overview */}
      <div className="grid grid-cols-4 gap-3 mb-6">
        <div className="bg-black/30 border border-white/5 rounded-2xl p-4 text-center shadow-md">
          <div className="text-xs font-semibold text-textMuted mb-1 uppercase tracking-wider">Cals</div>
          <div className="font-black text-white text-lg">{plan.daily_macro_targets.calories}</div>
        </div>
        <div className="bg-primaryAccent/10 border border-primaryAccent/20 rounded-2xl p-4 text-center shadow-md">
          <div className="text-xs font-semibold text-primaryAccent mb-1 uppercase tracking-wider">Protein</div>
          <div className="font-black text-primaryAccent text-lg">{plan.daily_macro_targets.protein}g</div>
        </div>
        <div className="bg-secondaryAccent/10 border border-secondaryAccent/20 rounded-2xl p-4 text-center shadow-md">
          <div className="text-xs font-semibold text-secondaryAccent mb-1 uppercase tracking-wider">Carbs</div>
          <div className="font-black text-secondaryAccent text-lg">{plan.daily_macro_targets.carbs}g</div>
        </div>
        <div className="bg-white/5 border border-white/10 rounded-2xl p-4 text-center shadow-md">
          <div className="text-xs font-semibold text-textMuted mb-1 uppercase tracking-wider">Fats</div>
          <div className="font-black text-white text-lg">{plan.daily_macro_targets.fats}g</div>
        </div>
      </div>

      {/* Meals List */}
      <div className="flex flex-col gap-4">
        {plan.meals.map((meal, idx) => (
          <div key={idx} className="bg-black/30 border border-white/5 rounded-2xl p-5 shadow-lg">
            <div className="flex justify-between items-center mb-3">
              <h4 className="font-bold text-white text-lg">{meal.name}</h4>
              <span className="text-xs font-bold text-successAccent bg-successAccent/10 px-3 py-1 rounded-full drop-shadow-md">
                {meal.calories} kcal
              </span>
            </div>
            <p className="text-sm font-medium text-textMuted mb-4 leading-relaxed">{meal.ingredients}</p>
            
            <div className="flex gap-4 text-xs font-semibold text-slate-500 bg-white/5 py-2 px-3 rounded-xl w-fit">
              <span>P: <span className="text-primaryAccent">{meal.protein}g</span></span>
              <span>C: <span className="text-secondaryAccent">{meal.carbs}g</span></span>
              <span>F: <span className="text-slate-300">{meal.fats}g</span></span>
            </div>
          </div>
        ))}
      </div>

      {/* Hydration Reminder */}
      <div className="mt-5 flex items-center gap-3 p-4 bg-sky-500/10 border border-sky-500/20 rounded-2xl text-sky-400 font-medium text-sm">
        <Droplet size={18} className="drop-shadow-[0_0_8px_rgba(56,189,248,0.5)]" />
        <span>Don't forget to drink at least 2.5L of water today!</span>
      </div>
      
      {plan.follow_up && (
        <div className="mt-6 p-4 bg-white/5 text-slate-300 rounded-xl border border-white/10 font-medium text-sm">
          {plan.follow_up}
        </div>
      )}
    </div>
  );
}
