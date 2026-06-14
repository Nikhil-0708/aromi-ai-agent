import React from 'react';
import { PlayCircle } from 'lucide-react';

export default function VideoCard({ plan }) {
  if (!plan.videos || !plan.videos.length) return null;

  return (
    <div className="w-full text-textPrimary mt-2">
      <div className="flex items-center gap-2 mb-4">
        <div className="p-2 bg-gradient-to-br from-red-500 to-rose-600 rounded-xl text-white shadow-[0_0_10px_rgba(239,68,68,0.3)]">
          <PlayCircle size={20} />
        </div>
        <h3 className="text-xl font-bold tracking-tight">Recommended Videos</h3>
      </div>
      
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        {plan.videos.map((vid, idx) => (
          <a key={idx} href={vid.url} target="_blank" rel="noreferrer" className="block group">
            <div className="bg-surface border border-white/5 rounded-2xl overflow-hidden shadow-lg transition-transform focus-within:ring-2 focus-within:ring-primaryAccent hover:-translate-y-1 hover:shadow-[0_8px_20px_rgba(108,99,255,0.2)]">
              <div className="relative aspect-video">
                <img src={vid.thumbnail} alt={vid.title} className="w-full h-full object-cover transition-transform group-hover:scale-105" />
                <div className="absolute inset-0 bg-black/40 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity">
                   <PlayCircle size={48} className="text-white drop-shadow-md" />
                </div>
                <div className="absolute bottom-2 right-2 bg-black/80 px-2 py-0.5 rounded text-xs font-bold text-white tracking-wide">
                  {vid.duration || "Watch"}
                </div>
              </div>
              <div className="p-4">
                <h4 className="font-bold text-white line-clamp-2 text-sm leading-tight group-hover:text-primaryAccent transition-colors">
                  {vid.title}
                </h4>
              </div>
            </div>
          </a>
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
