import React from 'react';
import { Bot, Code, Cpu, Shield, Zap } from 'lucide-react';

export default function About() {
  return (
    <div className="max-w-4xl mx-auto space-y-12 pb-20">
      {/* Hero Section */}
      <div className="text-center space-y-4">
        <h1 className="text-5xl font-bold bg-gradient-to-r from-neon-blue via-neon-purple to-neon-pink bg-clip-text text-transparent">
          About FutureSelf
        </h1>
        <p className="text-xl text-slate-400 max-w-2xl mx-auto">
          A behavioral trajectory simulator powered by advanced AI to gamify your life and project your future.
        </p>
      </div>

      {/* Mission Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <div className="glass-panel p-8 space-y-4">
          <div className="w-12 h-12 rounded-full bg-neon-blue/20 flex items-center justify-center">
            <Cpu className="text-neon-blue w-6 h-6" />
          </div>
          <h2 className="text-2xl font-bold">The Core Mission</h2>
          <p className="text-slate-400 leading-relaxed">
            FutureSelf isn't just a habit tracker. It's a simulation engine. By analyzing your daily inputs—sleep, study, stress—we project your life 5 years into the future. We use gamification to make self-improvement addictive and data-driven.
          </p>
        </div>

        <div className="glass-panel p-8 space-y-4">
          <div className="w-12 h-12 rounded-full bg-neon-purple/20 flex items-center justify-center">
            <Bot className="text-neon-purple w-6 h-6" />
          </div>
          <h2 className="text-2xl font-bold">Powered by Gemini</h2>
          <p className="text-slate-400 leading-relaxed">
            Our Neural Core is built on Google's Gemini AI. It generates custom workout plans, writes study curricula in real-time, and acts as a futuristic behavioral coach that adapts to your unique psychological profile.
          </p>
        </div>
      </div>

      {/* Tech Stack */}
      <div className="glass-panel p-8">
        <h2 className="text-2xl font-bold mb-6 flex items-center gap-2">
          <Code className="text-neon-green" /> System Architecture
        </h2>
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          <TechCard title="React 19" desc="Frontend Core" />
          <TechCard title="Gemini Flash" desc="AI Intelligence" />
          <TechCard title="Tailwind CSS" desc="Styling Engine" />
          <TechCard title="Recharts" desc="Data Visualization" />
          <TechCard title="Framer Motion" desc="Animation Physics" />
          <TechCard title="Web Speech API" desc="Voice Interface" />
          <TechCard title="Canvas API" desc="Minigames" />
          <TechCard title="Local Storage" desc="Persistence" />
        </div>
      </div>

      {/* Credits */}
      <div className="text-center pt-8 border-t border-slate-800">
        <p className="text-slate-500 text-sm">
          System Version 1.0.4 • Crafted for the Google AI Studio Hackathon
        </p>
      </div>
    </div>
  );
}

const TechCard = ({ title, desc }: { title: string; desc: string }) => (
  <div className="bg-slate-800/50 p-4 rounded-xl border border-slate-700 hover:border-neon-blue/50 transition-colors">
    <h3 className="font-bold text-white mb-1">{title}</h3>
    <p className="text-xs text-slate-400">{desc}</p>
  </div>
);
