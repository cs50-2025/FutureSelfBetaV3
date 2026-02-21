import React, { useState, useRef, useEffect } from 'react';
import { generateDrillPlan, analyzeDrillPerformance, generateSvgImage } from '../services/geminiService';
import { DrillPlan, Drill } from '../types';
import { Play, CheckCircle, Trophy, Activity, Camera } from 'lucide-react';
import { motion } from 'motion/react';
import CameraFeed from '../components/CameraFeed';

export default function TrainingMode({ onComplete }: { onComplete: (xp: number) => void }) {
  const [step, setStep] = useState<'select' | 'plan' | 'active' | 'summary'>('select');
  const [selectedSport, setSelectedSport] = useState('');
  const [plan, setPlan] = useState<DrillPlan | null>(null);
  const [currentDrillIndex, setCurrentDrillIndex] = useState(0);
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [feedback, setFeedback] = useState<{ score: number; feedback: string } | null>(null);
  const [drillImage, setDrillImage] = useState<string>('');
  const [showPong, setShowPong] = useState(false);

  const sports = ['Basketball', 'Soccer', 'Tennis', 'Boxing', 'Yoga'];

  const handleSelectSport = async (sport: string) => {
    setSelectedSport(sport);
    setStep('plan');
    const generatedPlan = await generateDrillPlan(sport);
    setPlan(generatedPlan);
  };

  const startSession = async () => {
    setStep('active');
    loadDrillImage();
  };

  const loadDrillImage = async () => {
    if (!plan) return;
    const drill = plan.drills[currentDrillIndex];
    const svg = await generateSvgImage(`${selectedSport} ${drill.name} drill`);
    setDrillImage(svg);
  };

  const handleAnalyze = async () => {
    setIsAnalyzing(true);
    // Simulate recording time
    setTimeout(async () => {
      const result = await analyzeDrillPerformance(selectedSport);
      setFeedback(result);
      setIsAnalyzing(false);
      onComplete(20); // Award XP
    }, 2000);
  };

  const nextDrill = () => {
    if (!plan) return;
    setFeedback(null);
    if (currentDrillIndex < plan.drills.length - 1) {
      setCurrentDrillIndex(prev => prev + 1);
      loadDrillImage();
      // Trigger Pong after 2nd drill (index 1)
      if (currentDrillIndex === 1) {
        setShowPong(true);
      }
    } else {
      setStep('summary');
    }
  };

  if (step === 'select') {
    return (
      <div className="space-y-8">
        <h2 className="text-3xl font-bold">Select Protocol</h2>
        <div className="grid grid-cols-2 md:grid-cols-3 gap-6">
          {sports.map(sport => (
            <button
              key={sport}
              onClick={() => handleSelectSport(sport)}
              className="glass-panel p-8 hover:bg-neon-blue/10 transition-all group text-center"
            >
              <Trophy className="w-12 h-12 mx-auto mb-4 text-slate-500 group-hover:text-neon-blue transition-colors" />
              <span className="text-xl font-bold">{sport}</span>
            </button>
          ))}
        </div>
      </div>
    );
  }

  if (step === 'plan' && !plan) {
    return (
      <div className="flex flex-col items-center justify-center h-[50vh]">
        <div className="w-16 h-16 border-4 border-neon-blue border-t-transparent rounded-full animate-spin mb-4" />
        <p className="text-neon-blue animate-pulse">Generating Neural Training Protocol...</p>
      </div>
    );
  }

  if (step === 'plan' && plan) {
    return (
      <div className="max-w-2xl mx-auto space-y-8">
        <h2 className="text-2xl font-bold text-center">Protocol Generated: {plan.sport}</h2>
        <div className="space-y-4">
          {plan.drills.map((drill, idx) => (
            <div key={idx} className="glass-panel p-4 flex justify-between items-center">
              <div>
                <h3 className="font-bold text-neon-blue">{drill.name}</h3>
                <p className="text-sm text-slate-400">{drill.instruction}</p>
              </div>
              <span className="text-xs font-mono bg-slate-800 px-2 py-1 rounded">{drill.duration}</span>
            </div>
          ))}
        </div>
        <button 
          onClick={startSession}
          className="w-full bg-neon-blue text-black font-bold py-4 rounded-xl hover:bg-neon-blue/80 transition-colors flex items-center justify-center gap-2"
        >
          <Play size={20} /> Initiate Sequence
        </button>
      </div>
    );
  }

  if (step === 'active' && showPong) {
    return <PongGame onComplete={(won) => {
      setShowPong(false);
      if (won) onComplete(50); // Bonus XP
    }} />;
  }

  if (step === 'active' && plan) {
    const drill = plan.drills[currentDrillIndex];
    return (
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 h-[calc(100vh-140px)]">
        {/* Left: AI Visualization */}
        <div className="glass-panel p-6 flex flex-col relative overflow-hidden">
          <h3 className="text-xl font-bold mb-2">{drill.name}</h3>
          <p className="text-slate-400 mb-4">{drill.instruction}</p>
          <div className="flex-1 bg-black/40 rounded-xl flex items-center justify-center p-8 border border-slate-800">
             {drillImage ? (
               <div className="w-full h-full" dangerouslySetInnerHTML={{ __html: drillImage }} />
             ) : (
               <div className="animate-pulse text-slate-600">Loading Hologram...</div>
             )}
          </div>
        </div>

        {/* Right: Camera Feed */}
        <div className="glass-panel p-6 flex flex-col relative">
          <div className="absolute top-4 right-4 flex items-center gap-2 z-10">
            <span className="w-2 h-2 bg-red-500 rounded-full animate-pulse" />
            <span className="text-xs text-red-500 font-mono">LIVE FEED</span>
          </div>
          
          <div className="flex-1 mb-4 relative">
            <CameraFeed 
              className="w-full h-full"
              overlay={
                isAnalyzing && (
                  <motion.div 
                    initial={{ top: 0 }}
                    animate={{ top: "100%" }}
                    transition={{ duration: 2, repeat: Infinity }}
                    className="absolute left-0 w-full h-1 bg-neon-blue shadow-[0_0_20px_#00f3ff]"
                  />
                )
              }
            />
          </div>

          {feedback ? (
            <div className="bg-slate-800/80 p-4 rounded-xl mb-4 border border-neon-green/30">
              <div className="flex justify-between items-center mb-2">
                <span className="text-neon-green font-bold">Analysis Complete</span>
                <span className="text-2xl font-bold text-white">{feedback.score}%</span>
              </div>
              <p className="text-sm text-slate-300">{feedback.feedback}</p>
            </div>
          ) : (
            <div className="h-24 flex items-center justify-center text-slate-500 text-sm italic">
              Ready for analysis...
            </div>
          )}

          <div className="grid grid-cols-2 gap-4">
            <button 
              onClick={handleAnalyze}
              disabled={isAnalyzing}
              className="bg-slate-800 hover:bg-slate-700 text-white py-3 rounded-xl font-semibold transition-colors disabled:opacity-50"
            >
              {isAnalyzing ? 'Scanning...' : 'Analyze Form'}
            </button>
            <button 
              onClick={nextDrill}
              className="bg-neon-blue text-black py-3 rounded-xl font-bold hover:bg-neon-blue/80 transition-colors"
            >
              Next Drill
            </button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="text-center py-20">
      <CheckCircle className="w-20 h-20 text-neon-green mx-auto mb-6" />
      <h2 className="text-3xl font-bold mb-4">Session Complete</h2>
      <p className="text-slate-400 mb-8">Neural pathways reinforced. XP Awarded.</p>
      <button 
        onClick={() => setStep('select')}
        className="bg-white text-black px-8 py-3 rounded-full font-bold hover:scale-105 transition-transform"
      >
        Return to Hub
      </button>
    </div>
  );
}

// Simple Pong Game Component
const PongGame = ({ onComplete }: { onComplete: (won: boolean) => void }) => {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [score, setScore] = useState({ player: 0, ai: 0 });
  const [gameActive, setGameActive] = useState(true);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let animationFrameId: number;
    
    // Game State
    const ball = { x: canvas.width / 2, y: canvas.height / 2, dx: 4, dy: 4, radius: 6 };
    const paddleHeight = 80;
    const paddleWidth = 10;
    const player = { y: canvas.height / 2 - paddleHeight / 2, score: 0 };
    const ai = { y: canvas.height / 2 - paddleHeight / 2, score: 0 };

    const update = () => {
      if (!gameActive) return;

      // Move Ball
      ball.x += ball.dx;
      ball.y += ball.dy;

      // Wall Collision (Top/Bottom)
      if (ball.y + ball.radius > canvas.height || ball.y - ball.radius < 0) {
        ball.dy *= -1;
      }

      // Paddle Collision
      // Player
      if (ball.x - ball.radius < paddleWidth && ball.y > player.y && ball.y < player.y + paddleHeight) {
        ball.dx *= -1.1; // Speed up
        ball.x = paddleWidth + ball.radius;
      }
      // AI
      if (ball.x + ball.radius > canvas.width - paddleWidth && ball.y > ai.y && ball.y < ai.y + paddleHeight) {
        ball.dx *= -1.1;
        ball.x = canvas.width - paddleWidth - ball.radius;
      }

      // Score
      if (ball.x < 0) {
        // AI Scored
        setScore(s => {
          const newScore = { ...s, ai: s.ai + 1 };
          if (newScore.ai >= 3) {
            setGameActive(false);
            setTimeout(() => onComplete(false), 1000);
          }
          return newScore;
        });
        resetBall();
      } else if (ball.x > canvas.width) {
        // Player Scored
        setScore(s => {
          const newScore = { ...s, player: s.player + 1 };
          if (newScore.player >= 3) {
            setGameActive(false);
            setTimeout(() => onComplete(true), 1000);
          }
          return newScore;
        });
        resetBall();
      }

      // AI Movement (Simple tracking)
      const aiCenter = ai.y + paddleHeight / 2;
      if (aiCenter < ball.y - 35) ai.y += 3;
      else if (aiCenter > ball.y + 35) ai.y -= 3;
      ai.y = Math.max(Math.min(ai.y, canvas.height - paddleHeight), 0);
    };

    const resetBall = () => {
      ball.x = canvas.width / 2;
      ball.y = canvas.height / 2;
      ball.dx = (Math.random() > 0.5 ? 1 : -1) * 4;
      ball.dy = (Math.random() > 0.5 ? 1 : -1) * 4;
    };

    const draw = () => {
      // Clear
      ctx.fillStyle = '#050a14';
      ctx.fillRect(0, 0, canvas.width, canvas.height);

      // Net
      ctx.strokeStyle = '#1e293b';
      ctx.setLineDash([5, 15]);
      ctx.beginPath();
      ctx.moveTo(canvas.width / 2, 0);
      ctx.lineTo(canvas.width / 2, canvas.height);
      ctx.stroke();

      // Ball
      ctx.fillStyle = '#00f3ff';
      ctx.beginPath();
      ctx.arc(ball.x, ball.y, ball.radius, 0, Math.PI * 2);
      ctx.fill();
      // Glow
      ctx.shadowBlur = 10;
      ctx.shadowColor = '#00f3ff';
      ctx.fill();
      ctx.shadowBlur = 0;

      // Paddles
      ctx.fillStyle = '#fff';
      ctx.fillRect(0, player.y, paddleWidth, paddleHeight);
      ctx.fillRect(canvas.width - paddleWidth, ai.y, paddleWidth, paddleHeight);
    };

    const loop = () => {
      update();
      draw();
      animationFrameId = requestAnimationFrame(loop);
    };

    loop();

    // Mouse control
    const handleMouseMove = (e: MouseEvent) => {
      const rect = canvas.getBoundingClientRect();
      const mouseY = e.clientY - rect.top;
      player.y = Math.max(Math.min(mouseY - paddleHeight / 2, canvas.height - paddleHeight), 0);
    };

    canvas.addEventListener('mousemove', handleMouseMove);

    return () => {
      cancelAnimationFrame(animationFrameId);
      canvas.removeEventListener('mousemove', handleMouseMove);
    };
  }, [gameActive]);

  return (
    <div className="flex flex-col items-center justify-center h-full">
      <h2 className="text-2xl font-bold mb-4 text-neon-pink animate-pulse">BONUS CHALLENGE: REFLEX TEST</h2>
      <div className="relative glass-panel p-2">
        <canvas 
          ref={canvasRef} 
          width={600} 
          height={400} 
          className="bg-black rounded-lg cursor-none"
        />
        <div className="absolute top-4 left-0 w-full flex justify-between px-12 text-2xl font-mono font-bold">
          <span className="text-white">{score.player}</span>
          <span className="text-red-500">{score.ai}</span>
        </div>
      </div>
      <p className="mt-4 text-slate-400">First to 3 wins. Use mouse to control left paddle.</p>
    </div>
  );
};
