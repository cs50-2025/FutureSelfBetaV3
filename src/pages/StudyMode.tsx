import React, { useState } from 'react';
import { generateStudyCurriculum, generateStudyLesson } from '../services/geminiService';
import { StudyUnit, StudyLesson } from '../types';
import ReactMarkdown from 'react-markdown';
import { Book, CheckCircle, GraduationCap, ArrowRight } from 'lucide-react';

export default function StudyMode({ onComplete }: { onComplete: (xp: number) => void }) {
  const [step, setStep] = useState<'role' | 'curriculum' | 'lesson'>('role');
  const [role, setRole] = useState('');
  const [detail, setDetail] = useState('');
  const [curriculum, setCurriculum] = useState<StudyUnit[]>([]);
  const [currentUnit, setCurrentUnit] = useState<StudyUnit | null>(null);
  const [lesson, setLesson] = useState<StudyLesson | null>(null);
  const [quizAnswers, setQuizAnswers] = useState<number[]>([]);
  const [quizSubmitted, setQuizSubmitted] = useState(false);
  const [score, setScore] = useState(0);

  const roles = ['High School Student', 'College Student', 'Professional', 'Hobbyist'];

  const handleGenerateCurriculum = async () => {
    if (!role || !detail) return;
    setStep('curriculum');
    const result = await generateStudyCurriculum(role, detail);
    setCurriculum(result);
  };

  const handleStartUnit = async (unit: StudyUnit) => {
    setCurrentUnit(unit);
    setStep('lesson');
    const result = await generateStudyLesson(unit.title);
    setLesson(result);
  };

  const handleQuizSubmit = () => {
    if (!lesson) return;
    let correct = 0;
    lesson.quiz.forEach((q, idx) => {
      if (quizAnswers[idx] === q.correctAnswer) correct++;
    });
    setScore(correct);
    setQuizSubmitted(true);
    onComplete(correct * 20); // XP based on score
  };

  if (step === 'role') {
    return (
      <div className="max-w-2xl mx-auto space-y-8">
        <h2 className="text-3xl font-bold">Initialize Learning Path</h2>
        
        <div className="glass-panel p-8 space-y-6">
          <div>
            <label className="block text-slate-400 mb-2">Select Role</label>
            <div className="grid grid-cols-2 gap-4">
              {roles.map(r => (
                <button
                  key={r}
                  onClick={() => setRole(r)}
                  className={`p-4 rounded-xl border transition-all ${
                    role === r 
                      ? 'bg-neon-blue/20 border-neon-blue text-white' 
                      : 'bg-slate-800/50 border-slate-700 text-slate-400 hover:border-slate-500'
                  }`}
                >
                  {r}
                </button>
              ))}
            </div>
          </div>

          <div>
            <label className="block text-slate-400 mb-2">Specific Focus (e.g. "Biology 101", "React Hooks")</label>
            <input 
              type="text" 
              value={detail}
              onChange={(e) => setDetail(e.target.value)}
              className="w-full bg-slate-900 border border-slate-700 rounded-xl p-4 text-white focus:border-neon-blue outline-none"
              placeholder="Enter subject..."
            />
          </div>

          <button 
            onClick={handleGenerateCurriculum}
            disabled={!role || !detail}
            className="w-full bg-neon-blue text-black font-bold py-4 rounded-xl hover:bg-neon-blue/80 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
          >
            Generate Curriculum
          </button>
        </div>
      </div>
    );
  }

  if (step === 'curriculum') {
    return (
      <div className="space-y-8">
        <div className="flex items-center justify-between">
          <h2 className="text-2xl font-bold">Curriculum: {detail}</h2>
          <button onClick={() => setStep('role')} className="text-slate-400 hover:text-white">Reset</button>
        </div>

        {curriculum.length === 0 ? (
          <div className="text-center py-20 animate-pulse text-neon-blue">Generating Knowledge Graph...</div>
        ) : (
          <div className="grid gap-4">
            {curriculum.map((unit, idx) => (
              <div key={idx} className="glass-panel p-6 flex justify-between items-center group hover:border-neon-blue/50 transition-all">
                <div>
                  <h3 className="text-xl font-bold mb-1">{unit.title}</h3>
                  <p className="text-slate-400 text-sm">{unit.description}</p>
                </div>
                <div className="flex items-center gap-4">
                  <span className="text-xs font-mono bg-slate-800 px-2 py-1 rounded">{unit.time}</span>
                  <button 
                    onClick={() => handleStartUnit(unit)}
                    className="bg-slate-800 p-3 rounded-full group-hover:bg-neon-blue group-hover:text-black transition-colors"
                  >
                    <ArrowRight size={20} />
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    );
  }

  if (step === 'lesson') {
    if (!lesson) {
      return (
        <div className="flex flex-col items-center justify-center h-[50vh]">
          <div className="w-16 h-16 border-4 border-neon-blue border-t-transparent rounded-full animate-spin mb-4" />
          <p className="text-neon-blue animate-pulse">Downloading Knowledge Packet...</p>
        </div>
      );
    }

    return (
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 h-[calc(100vh-140px)]">
        {/* Lesson Content */}
        <div className="lg:col-span-2 glass-panel p-8 overflow-y-auto custom-scrollbar">
          <div className="prose prose-invert prose-headings:text-neon-blue prose-strong:text-neon-purple max-w-none">
            <ReactMarkdown>{lesson.markdown}</ReactMarkdown>
          </div>
        </div>

        {/* Quiz Side Panel */}
        <div className="glass-panel p-6 overflow-y-auto">
          <h3 className="text-xl font-bold mb-6 flex items-center gap-2">
            <GraduationCap className="text-neon-purple" /> Knowledge Check
          </h3>

          {!quizSubmitted ? (
            <div className="space-y-8">
              {lesson.quiz.map((q, qIdx) => (
                <div key={qIdx} className="space-y-3">
                  <p className="font-medium">{q.question}</p>
                  <div className="space-y-2">
                    {q.options.map((opt, oIdx) => (
                      <button
                        key={oIdx}
                        onClick={() => {
                          const newAnswers = [...quizAnswers];
                          newAnswers[qIdx] = oIdx;
                          setQuizAnswers(newAnswers);
                        }}
                        className={`w-full text-left p-3 rounded-lg text-sm transition-colors ${
                          quizAnswers[qIdx] === oIdx 
                            ? 'bg-neon-blue/20 border border-neon-blue text-white' 
                            : 'bg-slate-800 hover:bg-slate-700 text-slate-300'
                        }`}
                      >
                        {opt}
                      </button>
                    ))}
                  </div>
                </div>
              ))}
              
              <button 
                onClick={handleQuizSubmit}
                disabled={quizAnswers.length < lesson.quiz.length}
                className="w-full bg-neon-purple text-white font-bold py-3 rounded-xl hover:bg-neon-purple/80 transition-colors disabled:opacity-50"
              >
                Submit Answers
              </button>
            </div>
          ) : (
            <div className="text-center py-10">
              <div className="text-4xl font-bold text-neon-green mb-2">{score} / {lesson.quiz.length}</div>
              <p className="text-slate-400 mb-6">Correct Answers</p>
              <button 
                onClick={() => setStep('curriculum')}
                className="bg-white text-black px-6 py-2 rounded-full font-bold"
              >
                Continue Curriculum
              </button>
            </div>
          )}
        </div>
      </div>
    );
  }

  return null;
}
