import React from 'react';
import { NavLink, useNavigate } from 'react-router-dom';
import { Home, MessageSquare, Activity, Settings, LogOut, Menu, Dumbbell } from 'lucide-react';
import useAuthStore from '../store/authStore';

const Sidebar = ({ isCollapsed, setIsCollapsed }) => {
  const logout = useAuthStore(state => state.logout);
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  const menuItems = [
    { path: '/', icon: <Home size={20} />, label: 'Dashboard' },
    { path: '/coach', icon: <MessageSquare size={20} />, label: 'AI Coach' },
    { path: '/progress', icon: <Activity size={20} />, label: 'Progress' },
    // Temporarily using /progress for history as well until we build a dedicated page, or just point it to /history
    { path: '/history', icon: <Dumbbell size={20} />, label: 'Workout History' },
    { path: '/settings', icon: <Settings size={20} />, label: 'Settings' },
  ];

  return (
    <aside className={`fixed top-0 left-0 h-full bg-[#0F1623] border-r border-white/5 transition-all duration-300 z-50 ${isCollapsed ? 'w-20' : 'w-64'} flex flex-col justify-between`}>
      <div>
        <div className="flex items-center justify-between p-4 mb-6">
          <div className={`flex items-center gap-3 ${isCollapsed ? 'hidden' : 'flex'}`}>
            <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-[#6C63FF] to-[#A78BFA] flex items-center justify-center shadow-lg shadow-indigo-500/20">
              <Dumbbell className="text-white" size={24} />
            </div>
            <span className="font-bold text-xl text-white tracking-tight">Aromi AI</span>
          </div>
          <button 
            onClick={() => setIsCollapsed(!isCollapsed)}
            className={`p-2 rounded-lg hover:bg-white/5 text-slate-400 hover:text-white transition-colors ${isCollapsed ? 'mx-auto' : ''}`}
          >
            <Menu size={20} />
          </button>
        </div>
        
        <nav className="flex flex-col gap-2 px-3">
          {menuItems.map((item) => (
            <NavLink
              key={item.path}
              to={item.path}
              className={({ isActive }) => `flex items-center gap-4 px-4 py-3 rounded-xl transition-all ${
                isActive 
                  ? 'bg-indigo-500/10 text-indigo-400 border border-indigo-500/20' 
                  : 'text-slate-400 hover:bg-white/5 hover:text-white'
              } ${isCollapsed ? 'justify-center px-0' : ''}`}
              title={isCollapsed ? item.label : undefined}
            >
              <div className="flex-shrink-0">{item.icon}</div>
              {!isCollapsed && <span className="font-medium truncate">{item.label}</span>}
            </NavLink>
          ))}
        </nav>
      </div>

      <div className="p-3 mb-4">
        <button
          onClick={handleLogout}
          className={`flex items-center gap-4 px-4 py-3 w-full rounded-xl text-slate-400 hover:bg-red-500/10 hover:text-red-400 border border-transparent hover:border-red-500/20 transition-all ${isCollapsed ? 'justify-center px-0' : ''}`}
          title={isCollapsed ? 'Logout' : undefined}
        >
          <div className="flex-shrink-0"><LogOut size={20} /></div>
          {!isCollapsed && <span className="font-medium truncate">Logout</span>}
        </button>
      </div>
    </aside>
  );
};

export default Sidebar;
