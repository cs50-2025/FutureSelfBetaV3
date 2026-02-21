import React, { useState, useRef, useEffect } from 'react';
import { generateYogaPlan, generateSvgImage } from '../services/geminiService';
import { DrillPlan } from '../types';
import { Play, CheckCircle, Brain, Wind, Moon, Sun } from 'lucide-react';
import { motion } from 'motion/react';
import CameraFeed from '../components/CameraFeed';

export default function MeditationMode({ onComplete }: { onComplete: (xp: number) => void }) {
  const [step, setStep] = useState<'select' | 'plan' | 'active' | 'summary'>('select');
  const [focus, setFocus] = useState('');
  const [plan, setPlan] = useState<DrillPlan | null>(null);
  const [currentDrillIndex, setCurrentDrillIndex] = useState(0);
  const [poseImage, setPoseImage] = useState<string>('');
  const [showZenDuel, setShowZenDuel] = useState(false);

  const focuses = [
    { id: 'Stress Relief', icon: Wind },
    { id: 'Deep Sleep', icon: Moon },
    { id: 'Mental Focus', icon: Brain },
    { id: 'Morning Energy', icon: Sun },
  ];

  const handleSelectFocus = async (selectedFocus: string) => {
    setFocus(selectedFocus);
    setStep('plan');
    const generatedPlan = await generateYogaPlan(selectedFocus);
    setPlan(generatedPlan);
  };

  const startSession = async () => {
    setStep('active');
    loadPoseImage();
  };

  const loadPoseImage = async () => {
    if (!plan) return;
    const drill = plan.drills[currentDrillIndex];
    const svg = await generateSvgImage(`Yoga pose: ${drill.name}, minimalist neon line art`);
    setPoseImage(svg);
  };

  const nextDrill = () => {
    if (!plan) return;
    if (currentDrillIndex < plan.drills.length - 1) {
      setCurrentDrillIndex(prev => prev + 1);
      loadPoseImage();
      // Trigger Zen Duel after 2nd drill
      if (currentDrillIndex === 1) {
        setShowZenDuel(true);
      }
    } else {
      setStep('summary');
      onComplete(30);
    }
  };

  if (step === 'select') {
    return (
      <div className="space-y-8">
        <h2 className="text-3xl font-bold">Select Mental Focus</h2>
        <div className="grid grid-cols-2 gap-6">
          {focuses.map(item => (
            <button
              key={item.id}
              onClick={() => handleSelectFocus(item.id)}
              className="glass-panel p-8 hover:bg-neon-purple/10 transition-all group text-center flex flex-col items-center gap-4"
            >
              <item.icon className="w-12 h-12 text-slate-500 group-hover:text-neon-purple transition-colors" />
              <span className="text-xl font-bold">{item.id}</span>
            </button>
          ))}
        </div>
      </div>
    );
  }

  if (step === 'plan' && !plan) {
    return (
      <div className="flex flex-col items-center justify-center h-[50vh]">
        <div className="w-16 h-16 border-4 border-neon-purple border-t-transparent rounded-full animate-spin mb-4" />
        <p className="text-neon-purple animate-pulse">Synthesizing Neural Flow...</p>
      </div>
    );
  }

  if (step === 'plan' && plan) {
    return (
      <div className="max-w-2xl mx-auto space-y-8">
        <h2 className="text-2xl font-bold text-center">Flow Generated: {plan.sport}</h2>
        <div className="space-y-4">
          {plan.drills.map((drill, idx) => (
            <div key={idx} className="glass-panel p-4 flex justify-between items-center">
              <div>
                <h3 className="font-bold text-neon-purple">{drill.name}</h3>
                <p className="text-sm text-slate-400">{drill.instruction}</p>
              </div>
              <span className="text-xs font-mono bg-slate-800 px-2 py-1 rounded">{drill.duration}</span>
            </div>
          ))}
        </div>
        <button 
          onClick={startSession}
          className="w-full bg-neon-purple text-white font-bold py-4 rounded-xl hover:bg-neon-purple/80 transition-colors flex items-center justify-center gap-2"
        >
          <Play size={20} /> Begin Flow
        </button>
      </div>
    );
  }

  if (step === 'active' && showZenDuel) {
    return <ZenDuel onComplete={(won) => {
      setShowZenDuel(false);
      if (won) onComplete(50); // Bonus XP
    }} />;
  }

  if (step === 'active' && plan) {
    const drill = plan.drills[currentDrillIndex];
    return (
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 h-[calc(100vh-140px)]">
        {/* Left: AI Visualization */}
        <div className="glass-panel p-6 flex flex-col relative overflow-hidden">
          <h3 className="text-xl font-bold mb-2 text-neon-purple">{drill.name}</h3>
          <p className="text-slate-400 mb-4">{drill.instruction}</p>
          <div className="flex-1 bg-black/40 rounded-xl flex items-center justify-center p-8 border border-slate-800">
             {poseImage ? (
               <div className="w-full h-full opacity-80" dangerouslySetInnerHTML={{ __html: poseImage }} />
             ) : (
               <div className="animate-pulse text-slate-600">Loading Projection...</div>
             )}
          </div>
        </div>

        {/* Right: Camera Feed (Soft Aura) */}
        <div className="glass-panel p-6 flex flex-col relative">
          <div className="absolute top-4 right-4 flex items-center gap-2 z-10">
            <span className="w-2 h-2 bg-neon-purple rounded-full animate-pulse" />
            <span className="text-xs text-neon-purple font-mono">AURA SYNC</span>
          </div>
          
          <div className="flex-1 mb-4 relative">
            <CameraFeed 
              className="w-full h-full"
              overlay={
                <div className="absolute inset-0 flex items-center justify-center">
                   <div className="w-64 h-64 bg-neon-purple/20 rounded-full blur-[60px] animate-pulse" />
                   <div className="absolute inset-0 flex items-center justify-center z-10">
                    <p className="text-slate-300/50 text-sm font-light tracking-widest uppercase">Breathe</p>
                   </div>
                </div>
              }
            />
          </div>

          <button 
            onClick={nextDrill}
            className="bg-slate-800 text-white py-4 rounded-xl font-bold hover:bg-slate-700 transition-colors border border-slate-700 hover:border-neon-purple"
          >
            Complete Pose
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="text-center py-20">
      <div className="w-20 h-20 rounded-full bg-neon-purple/20 flex items-center justify-center mx-auto mb-6 blur-sm">
        <Brain className="w-10 h-10 text-neon-purple" />
      </div>
      <h2 className="text-3xl font-bold mb-4">Mind State: Elevated</h2>
      <p className="text-slate-400 mb-8">Peace restored. XP Awarded.</p>
      <button 
        onClick={() => setStep('select')}
        className="bg-white text-black px-8 py-3 rounded-full font-bold hover:scale-105 transition-transform"
      >
        Return to Hub
      </button>
    </div>
  );
}

// Zen Duel: Deflect negative energy
const ZenDuel = ({ onComplete }: { onComplete: (won: boolean) => void }) => {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [score, setScore] = useState(0);
  const [gameActive, setGameActive] = useState(true);
  const [message, setMessage] = useState("Deflect Negative Thoughts");

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let animationFrameId: number;
    
    // Game State
    const paddleWidth = 100;
    const paddleHeight = 10;
    const player = { x: canvas.width / 2 - paddleWidth / 2, width: paddleWidth };
    
    let balls: { x: number; y: number; dy: number; dx: number; radius: number; color: string }[] = [];
    let frameCount = 0;

    const spawnBall = () => {
      balls.push({
        x: Math.random() * canvas.width,
        y: 0,
        dy: 2 + Math.random() * 2,
        dx: (Math.random() - 0.5) * 2,
        radius: 8,
        color: '#ff00ff' // Negative energy color
      });
    };

    const update = () => {
      if (!gameActive) return;
      frameCount++;

      if (frameCount % 60 === 0) spawnBall();

      // Update balls
      balls.forEach((ball, index) => {
        ball.y += ball.dy;
        ball.x += ball.dx;

        // Wall bounce
        if (ball.x < 0 || ball.x > canvas.width) ball.dx *= -1;

        // Paddle Collision (Deflect)
        if (
          ball.y + ball.radius >= canvas.height - 20 &&
          ball.y - ball.radius <= canvas.height - 20 + paddleHeight &&
          ball.x >= player.x &&
          ball.x <= player.x + player.width
        ) {
          // Deflected!
          balls.splice(index, 1);
          setScore(s => s + 10);
        }
        // Missed (Negative thought entered mind)
        else if (ball.y > canvas.height) {
          balls.splice(index, 1);
          // Penalty? Or just ignore. Let's make it forgiving for "Zen".
        }
      });

      if (score >= 100) {
        setGameActive(false);
        setMessage("Mind Clear.");
        setTimeout(() => onComplete(true), 1500);
      }
    };

    const draw = () => {
      // Clear with trail
      ctx.fillStyle = 'rgba(5, 10, 20, 0.3)';
      ctx.fillRect(0, 0, canvas.width, canvas.height);

      // Player Paddle
      ctx.fillStyle = '#bc13fe';
      ctx.shadowBlur = 15;
      ctx.shadowColor = '#bc13fe';
      ctx.fillRect(player.x, canvas.height - 20, player.width, paddleHeight);
      ctx.shadowBlur = 0;

      // Balls
      balls.forEach(ball => {
        ctx.beginPath();
        ctx.arc(ball.x, ball.y, ball.radius, 0, Math.PI * 2);
        ctx.fillStyle = ball.color;
        ctx.fill();
      });
    };

    const loop = () => {
      update();
      draw();
      animationFrameId = requestAnimationFrame(loop);
    };

    loop();

    const handleMouseMove = (e: MouseEvent) => {
      const rect = canvas.getBoundingClientRect();
      const mouseX = e.clientX - rect.left;
      player.x = Math.max(Math.min(mouseX - player.width / 2, canvas.width - player.width), 0);
    };

    canvas.addEventListener('mousemove', handleMouseMove);

    return () => {
      cancelAnimationFrame(animationFrameId);
      canvas.removeEventListener('mousemove', handleMouseMove);
    };
  }, [gameActive, score]);

  return (
    <div className="flex flex-col items-center justify-center h-full">
      <h2 className="text-2xl font-bold mb-4 text-neon-purple animate-pulse">{message}</h2>
      <div className="relative glass-panel p-2">
        <canvas 
          ref={canvasRef} 
          width={600} 
          height={400} 
          className="bg-black rounded-lg cursor-none"
        />
        <div className="absolute top-4 right-4 text-2xl font-mono font-bold text-white">
          Zen: {score}
        </div>
      </div>
      <p className="mt-4 text-slate-400">Move mouse to deflect negative energy.</p>
    </div>
  );
};
