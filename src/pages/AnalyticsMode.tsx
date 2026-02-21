import React from 'react';
import { UserStats } from '../types';
import { Radar, RadarChart, PolarGrid, PolarAngleAxis, PolarRadiusAxis, ResponsiveContainer } from 'recharts';
import { Award, Zap, Shield, Brain, Heart, Activity } from 'lucide-react';

export default function AnalyticsMode({ stats }: { stats: UserStats }) {
  const data = [
    { subject: 'Intelligence', A: stats.intelligence, fullMark: 100 },
    { subject: 'Vitality', A: stats.vitality, fullMark: 100 },
    { subject: 'Strength', A: stats.strength, fullMark: 100 },
    { subject: 'Discipline', A: stats.discipline, fullMark: 100 },
    { subject: 'Peace', A: stats.peace, fullMark: 100 },
    { subject: 'Stress', A: 100 - (stats.currentStress * 10), fullMark: 100 }, // Invert stress for chart (higher is better)
  ];

  const badges = [
    { id: 'scholar', name: 'Scholar', icon: Brain, unlocked: stats.intelligence > 50, color: 'text-neon-blue' },
    { id: 'athlete', name: 'Athlete', icon: Activity, unlocked: stats.vitality > 50, color: 'text-neon-green' },
    { id: 'monk', name: 'Zen Master', icon: Heart, unlocked: stats.peace > 50, color: 'text-neon-purple' },
    { id: 'warrior', name: 'Warrior', icon: Shield, unlocked: stats.strength > 50, color: 'text-red-500' },
    { id: 'machine', name: 'The Machine', icon: Zap, unlocked: stats.discipline > 50, color: 'text-yellow-400' },
  ];

  return (
    <div className="space-y-8">
      <h2 className="text-3xl font-bold">Neural Analytics</h2>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        {/* Radar Chart */}
        <div className="glass-panel p-6 h-[400px] flex flex-col items-center justify-center">
          <h3 className="text-xl font-bold mb-4">Attribute Matrix</h3>
          <ResponsiveContainer width="100%" height="100%">
            <RadarChart cx="50%" cy="50%" outerRadius="80%" data={data}>
              <PolarGrid stroke="#334155" />
              <PolarAngleAxis dataKey="subject" tick={{ fill: '#94a3b8', fontSize: 12 }} />
              <PolarRadiusAxis angle={30} domain={[0, 100]} tick={false} axisLine={false} />
              <Radar
                name="Stats"
                dataKey="A"
                stroke="#00f3ff"
                strokeWidth={3}
                fill="#00f3ff"
                fillOpacity={0.3}
              />
            </RadarChart>
          </ResponsiveContainer>
        </div>

        {/* Stats & Badges */}
        <div className="space-y-8">
          {/* Level Progress */}
          <div className="glass-panel p-6">
            <div className="flex justify-between items-end mb-2">
              <div>
                <span className="text-sm text-slate-400 uppercase tracking-widest">Current Level</span>
                <div className="text-4xl font-bold text-white">{stats.level}</div>
              </div>
              <div className="text-right">
                <span className="text-neon-blue font-bold">{stats.xp}</span>
                <span className="text-slate-500"> / 1000 XP</span>
              </div>
            </div>
            <div className="h-4 bg-slate-800 rounded-full overflow-hidden">
              <div 
                className="h-full bg-gradient-to-r from-neon-blue to-neon-purple shadow-[0_0_15px_#00f3ff]"
                style={{ width: `${(stats.xp / 1000) * 100}%` }}
              />
            </div>
          </div>

          {/* Badges Grid */}
          <div className="glass-panel p-6">
            <h3 className="text-xl font-bold mb-4 flex items-center gap-2">
              <Award className="text-yellow-400" /> Achievements
            </h3>
            <div className="grid grid-cols-3 gap-4">
              {badges.map(badge => (
                <div 
                  key={badge.id} 
                  className={`flex flex-col items-center p-4 rounded-xl border transition-all ${
                    badge.unlocked 
                      ? 'bg-slate-800/50 border-slate-700 opacity-100' 
                      : 'bg-slate-900/30 border-slate-800 opacity-30 grayscale'
                  }`}
                >
                  <badge.icon className={`w-8 h-8 mb-2 ${badge.color}`} />
                  <span className="text-xs font-bold">{badge.name}</span>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
