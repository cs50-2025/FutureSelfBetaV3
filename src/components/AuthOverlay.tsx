import React, { useState, useEffect } from 'react';
import { UserProfile, UserHabits, UserStats } from '../types';
import { motion } from 'motion/react';

interface AuthOverlayProps {
  onLogin: (user: UserProfile) => void;
}

const INITIAL_HABITS: UserHabits = {
  sleepHours: 7,
  studyHours: 2,
  screenTime: 4,
  exerciseDays: 3,
  stressLevel: 5,
};

const INITIAL_STATS: UserStats = {
  level: 1,
  xp: 0,
  intelligence: 10,
  vitality: 10,
  strength: 10,
  discipline: 10,
  peace: 10,
  currentStress: 5,
};

export default function AuthOverlay({ onLogin }: AuthOverlayProps) {
  const [isLogin, setIsLogin] = useState(true);
  const [username, setUsername] = useState('');
  const [firstName, setFirstName] = useState('');
  const [lastName, setLastName] = useState('');

  const handleAuth = (e: React.FormEvent) => {
    e.preventDefault();
    
    // Simulate auth
    const newUser: UserProfile = {
      id: Date.now().toString(),
      username: username || 'User',
      firstName: firstName || 'Future',
      lastName: lastName || 'Self',
      age: 25,
      avatarUrl: `https://api.dicebear.com/7.x/avataaars/svg?seed=${username}`,
      habits: INITIAL_HABITS,
      stats: INITIAL_STATS,
      activityLog: []
    };

    localStorage.setItem('currentUser', JSON.stringify(newUser));
    onLogin(newUser);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 backdrop-blur-sm">
      <div className="absolute inset-0 overflow-hidden">
        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[500px] h-[500px] bg-neon-blue/20 rounded-full blur-[100px] animate-pulse" />
        <div className="absolute top-1/4 left-1/4 w-[300px] h-[300px] bg-neon-purple/20 rounded-full blur-[80px]" />
      </div>

      <motion.div 
        initial={{ opacity: 0, scale: 0.9 }}
        animate={{ opacity: 1, scale: 1 }}
        className="relative z-10 glass-panel p-8 w-full max-w-md"
      >
        <h1 className="text-4xl font-bold text-center mb-2 font-sans bg-gradient-to-r from-neon-blue to-neon-purple bg-clip-text text-transparent">
          FutureSelf
        </h1>
        <p className="text-center text-slate-400 mb-8">Design your trajectory.</p>

        <form onSubmit={handleAuth} className="space-y-4">
          {!isLogin && (
            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="block text-xs text-slate-400 mb-1">First Name</label>
                <input 
                  type="text" 
                  value={firstName}
                  onChange={(e) => setFirstName(e.target.value)}
                  className="w-full bg-slate-800/50 border border-slate-700 rounded-lg px-4 py-2 focus:border-neon-blue outline-none text-white"
                  placeholder="Jane"
                />
              </div>
              <div>
                <label className="block text-xs text-slate-400 mb-1">Last Name</label>
                <input 
                  type="text" 
                  value={lastName}
                  onChange={(e) => setLastName(e.target.value)}
                  className="w-full bg-slate-800/50 border border-slate-700 rounded-lg px-4 py-2 focus:border-neon-blue outline-none text-white"
                  placeholder="Doe"
                />
              </div>
            </div>
          )}
          
          <div>
            <label className="block text-xs text-slate-400 mb-1">Username</label>
            <input 
              type="text" 
              value={username}
              onChange={(e) => setUsername(e.target.value)}
              className="w-full bg-slate-800/50 border border-slate-700 rounded-lg px-4 py-2 focus:border-neon-blue outline-none text-white"
              placeholder="Enter username"
              required
            />
          </div>

          <button 
            type="submit"
            className="w-full bg-gradient-to-r from-neon-blue to-neon-purple text-black font-bold py-3 rounded-lg hover:opacity-90 transition-opacity mt-4"
          >
            {isLogin ? 'Initialize System' : 'Create Identity'}
          </button>
        </form>

        <div className="mt-6 text-center">
          <button 
            onClick={() => setIsLogin(!isLogin)}
            className="text-sm text-slate-400 hover:text-white transition-colors"
          >
            {isLogin ? "New user? Start Journey" : "Already exist? Login"}
          </button>
        </div>
      </motion.div>
    </div>
  );
}
