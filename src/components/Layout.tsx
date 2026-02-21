import React from 'react';
import { LayoutDashboard, Dumbbell, Brain, BookOpen, BarChart2, MessageSquare, Info } from 'lucide-react';

interface LayoutProps {
  children: React.ReactNode;
  activeTab: string;
  onTabChange: (tab: string) => void;
  userLevel: number;
  userXp: number;
}

export default function Layout({ children, activeTab, onTabChange, userLevel, userXp }: LayoutProps) {
  const navItems = [
    { id: 'dashboard', icon: LayoutDashboard, label: 'Dashboard' },
    { id: 'training', icon: Dumbbell, label: 'Training' },
    { id: 'meditation', icon: Brain, label: 'Meditation' },
    { id: 'study', icon: BookOpen, label: 'Study' },
    { id: 'analytics', icon: BarChart2, label: 'Analytics' },
    { id: 'assistant', icon: MessageSquare, label: 'Assistant' },
    { id: 'about', icon: Info, label: 'About' },
  ];

  return (
    <div className="min-h-screen bg-bg-dark text-white flex">
      {/* Sidebar */}
      <aside className="w-20 lg:w-64 border-r border-slate-800 bg-slate-900/30 backdrop-blur-xl flex flex-col fixed h-full z-40 transition-all duration-300">
        <div className="p-6 flex items-center justify-center lg:justify-start gap-3">
          <div className="w-8 h-8 rounded-full bg-gradient-to-br from-neon-blue to-neon-purple animate-pulse" />
          <span className="hidden lg:block font-bold text-xl tracking-wider">FUTURE<span className="text-neon-blue">SELF</span></span>
        </div>

        <nav className="flex-1 py-8 space-y-2 px-2">
          {navItems.map((item) => (
            <button
              key={item.id}
              onClick={() => onTabChange(item.id)}
              className={`w-full flex items-center gap-4 p-3 rounded-xl transition-all duration-200 group ${
                activeTab === item.id 
                  ? 'bg-neon-blue/10 text-neon-blue border border-neon-blue/20' 
                  : 'text-slate-400 hover:bg-slate-800/50 hover:text-white'
              }`}
            >
              <item.icon className={`w-6 h-6 ${activeTab === item.id ? 'text-neon-blue' : 'group-hover:text-white'}`} />
              <span className="hidden lg:block font-medium">{item.label}</span>
              {activeTab === item.id && (
                <div className="hidden lg:block ml-auto w-1.5 h-1.5 rounded-full bg-neon-blue shadow-[0_0_10px_#00f3ff]" />
              )}
            </button>
          ))}
        </nav>

        <div className="p-4 border-t border-slate-800">
          <div className="hidden lg:block mb-2 flex justify-between text-xs text-slate-400">
            <span>LVL {userLevel}</span>
            <span>{userXp}/1000 XP</span>
          </div>
          <div className="h-2 bg-slate-800 rounded-full overflow-hidden">
            <div 
              className="h-full bg-gradient-to-r from-neon-blue to-neon-purple transition-all duration-500"
              style={{ width: `${(userXp / 1000) * 100}%` }}
            />
          </div>
        </div>
      </aside>

      {/* Main Content */}
      <main className="flex-1 ml-20 lg:ml-64 p-4 lg:p-8 overflow-y-auto min-h-screen relative">
        {/* Background Ambient Effects */}
        <div className="fixed top-0 left-0 w-full h-full pointer-events-none z-0 overflow-hidden">
          <div className="absolute top-[-20%] right-[-10%] w-[600px] h-[600px] bg-neon-blue/5 rounded-full blur-[120px]" />
          <div className="absolute bottom-[-20%] left-[-10%] w-[500px] h-[500px] bg-neon-purple/5 rounded-full blur-[100px]" />
        </div>
        
        <div className="relative z-10 max-w-7xl mx-auto">
          {children}
        </div>
      </main>
    </div>
  );
}
