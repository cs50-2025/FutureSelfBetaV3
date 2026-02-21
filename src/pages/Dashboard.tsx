import React, { useState, useEffect } from 'react';
import { UserProfile, UserHabits } from '../types';
import { calculateMetrics } from '../utils/calculations';
import { generateFutureMessage } from '../services/geminiService';
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, AreaChart, Area } from 'recharts';
import { motion } from 'motion/react';
import { AlertTriangle, TrendingUp, Activity, Brain } from 'lucide-react';

interface DashboardProps {
  user: UserProfile;
  onUpdateHabits: (habits: UserHabits) => void;
}

export default function Dashboard({ user, onUpdateHabits }: DashboardProps) {
  const [metrics, setMetrics] = useState(calculateMetrics(user.habits));
  const [futureMessage, setFutureMessage] = useState("Analyzing trajectory...");
  const [loadingMessage, setLoadingMessage] = useState(false);

  useEffect(() => {
    const newMetrics = calculateMetrics(user.habits);
    setMetrics(newMetrics);
  }, [user.habits]);

  useEffect(() => {
    // Debounce AI call
    const timer = setTimeout(async () => {
      setLoadingMessage(true);
      const msg = await generateFutureMessage(metrics);
      setFutureMessage(msg);
      setLoadingMessage(false);
    }, 1500);
    return () => clearTimeout(timer);
  }, [metrics]);

  const handleSliderChange = (key: keyof UserHabits, value: number) => {
    onUpdateHabits({ ...user.habits, [key]: value });
  };

  return (
    <div className="space-y-8">
      <header className="mb-8">
        <h1 className="text-3xl font-bold mb-2">Trajectory Control</h1>
        <p className="text-slate-400">Adjust your daily inputs to reshape your future.</p>
      </header>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Input Panel */}
        <div className="glass-panel p-6 space-y-6">
          <h2 className="text-xl font-semibold flex items-center gap-2">
            <Activity className="text-neon-blue" /> Daily Inputs
          </h2>
          
          <div className="space-y-4">
            <SliderControl 
              label="Sleep Hours" 
              value={user.habits.sleepHours} 
              min={4} max={10} step={0.5}
              onChange={(v) => handleSliderChange('sleepHours', v)}
              color="text-neon-blue"
            />
            <SliderControl 
              label="Study Hours" 
              value={user.habits.studyHours} 
              min={0} max={12} step={0.5}
              onChange={(v) => handleSliderChange('studyHours', v)}
              color="text-neon-purple"
            />
            <SliderControl 
              label="Screen Time" 
              value={user.habits.screenTime} 
              min={0} max={16} step={0.5}
              onChange={(v) => handleSliderChange('screenTime', v)}
              color="text-neon-pink"
            />
            <SliderControl 
              label="Exercise Days/Week" 
              value={user.habits.exerciseDays} 
              min={0} max={7} step={1}
              onChange={(v) => handleSliderChange('exerciseDays', v)}
              color="text-neon-green"
            />
            <SliderControl 
              label="Stress Level" 
              value={user.habits.stressLevel} 
              min={1} max={10} step={1}
              onChange={(v) => handleSliderChange('stressLevel', v)}
              color="text-red-500"
            />
          </div>
        </div>

        {/* Metrics & Future Message */}
        <div className="lg:col-span-2 space-y-8">
          {/* Metrics Cards */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <MetricCard 
              title="Academic Score" 
              value={metrics.academicScore} 
              color="text-neon-blue"
              icon={<Brain className="w-5 h-5" />}
            />
            <MetricCard 
              title="Burnout Risk" 
              value={metrics.burnoutRisk} 
              color="text-neon-pink"
              icon={<AlertTriangle className="w-5 h-5" />}
              inverse
            />
            <MetricCard 
              title="Health Score" 
              value={metrics.healthScore} 
              color="text-neon-green"
              icon={<Activity className="w-5 h-5" />}
            />
          </div>

          {/* Future Message */}
          <div className="glass-panel p-6 border-l-4 border-neon-purple relative overflow-hidden">
            <div className="absolute top-0 right-0 p-4 opacity-10">
              <TrendingUp size={100} />
            </div>
            <h3 className="text-sm uppercase tracking-widest text-neon-purple mb-2">Incoming Transmission: 2029</h3>
            <p className={`text-xl font-light italic ${loadingMessage ? 'animate-pulse opacity-50' : ''}`}>
              "{futureMessage}"
            </p>
          </div>

          {/* Trajectory Chart */}
          <div className="glass-panel p-6 h-[300px]">
            <h3 className="text-lg font-semibold mb-4">5-Year Projection</h3>
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={metrics.projectionData}>
                <defs>
                  <linearGradient id="colorAcademic" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#00f3ff" stopOpacity={0.3}/>
                    <stop offset="95%" stopColor="#00f3ff" stopOpacity={0}/>
                  </linearGradient>
                  <linearGradient id="colorHealth" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#0aff00" stopOpacity={0.3}/>
                    <stop offset="95%" stopColor="#0aff00" stopOpacity={0}/>
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke="#1e293b" />
                <XAxis dataKey="year" stroke="#64748b" />
                <YAxis stroke="#64748b" />
                <Tooltip 
                  contentStyle={{ backgroundColor: '#0f172a', borderColor: '#1e293b' }}
                  itemStyle={{ color: '#fff' }}
                />
                <Area type="monotone" dataKey="academic" stroke="#00f3ff" fillOpacity={1} fill="url(#colorAcademic)" name="Academic" />
                <Area type="monotone" dataKey="health" stroke="#0aff00" fillOpacity={1} fill="url(#colorHealth)" name="Health" />
                <Line type="monotone" dataKey="burnout" stroke="#ff00ff" strokeWidth={2} dot={false} name="Burnout" />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>
    </div>
  );
}

const SliderControl = ({ label, value, min, max, step, onChange, color }: any) => (
  <div>
    <div className="flex justify-between mb-1">
      <span className="text-sm text-slate-300">{label}</span>
      <span className={`text-sm font-bold ${color}`}>{value}</span>
    </div>
    <input 
      type="range" 
      min={min} max={max} step={step} 
      value={value} 
      onChange={(e) => onChange(parseFloat(e.target.value))}
      className="w-full h-2 bg-slate-700 rounded-lg appearance-none cursor-pointer accent-white"
    />
  </div>
);

const MetricCard = ({ title, value, color, icon, inverse }: any) => {
  const isGood = inverse ? value < 40 : value > 70;
  const isBad = inverse ? value > 70 : value < 40;
  
  let statusColor = color;
  if (isGood) statusColor = "text-neon-green";
  if (isBad) statusColor = "text-neon-pink";

  return (
    <div className="glass-panel p-4 flex items-center justify-between">
      <div>
        <p className="text-xs text-slate-400 uppercase tracking-wider mb-1">{title}</p>
        <p className={`text-3xl font-bold ${statusColor}`}>{value}</p>
      </div>
      <div className={`p-3 rounded-full bg-slate-800 ${statusColor}`}>
        {icon}
      </div>
    </div>
  );
};
