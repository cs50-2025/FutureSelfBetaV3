import React, { useState, useEffect, useRef } from 'react';
import { runGeneralChat } from '../services/geminiService';
import { Mic, Send, Bot, Sparkles, Command } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';

export default function PersonalAssistant() {
  const [messages, setMessages] = useState<{ role: 'user' | 'ai'; text: string }[]>([
    { role: 'ai', text: 'Greetings. I am your Neural Core. How can I assist in optimizing your trajectory today?' }
  ]);
  const [input, setInput] = useState('');
  const [isListening, setIsListening] = useState(false);
  const [isProcessing, setIsProcessing] = useState(false);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  const suggestedPrompts = [
    "Analyze my sleep schedule",
    "Give me a quick motivation boost",
    "Explain the benefits of deep work",
    "How do I reduce burnout risk?"
  ];

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  useEffect(scrollToBottom, [messages]);

  const handleSend = async (textOverride?: string) => {
    const userMsg = textOverride || input;
    if (!userMsg.trim()) return;

    setInput('');
    setMessages(prev => [...prev, { role: 'user', text: userMsg }]);
    setIsProcessing(true);

    const history = messages.map(m => `${m.role === 'user' ? 'User' : 'FutureSelf'}: ${m.text}`);
    const response = await runGeneralChat(userMsg, history);

    setMessages(prev => [...prev, { role: 'ai', text: response }]);
    setIsProcessing(false);
    speak(response);
  };

  const toggleListening = () => {
    if (!('webkitSpeechRecognition' in window)) {
      alert('Voice recognition not supported in this browser.');
      return;
    }

    if (isListening) {
      setIsListening(false);
      return;
    }

    const recognition = new (window as any).webkitSpeechRecognition();
    recognition.continuous = false;
    recognition.interimResults = false;
    recognition.lang = 'en-US';

    recognition.onstart = () => setIsListening(true);
    recognition.onend = () => setIsListening(false);
    recognition.onresult = (event: any) => {
      const transcript = event.results[0][0].transcript;
      setInput(transcript);
      handleSend(transcript); // Auto-send on voice
    };

    recognition.start();
  };

  const speak = (text: string) => {
    if ('speechSynthesis' in window) {
      window.speechSynthesis.cancel(); // Stop previous speech
      const utterance = new SpeechSynthesisUtterance(text);
      const voices = window.speechSynthesis.getVoices();
      const preferredVoice = voices.find(v => v.name.includes('Google US English') || v.name.includes('Samantha'));
      if (preferredVoice) utterance.voice = preferredVoice;
      utterance.pitch = 1.0;
      utterance.rate = 1.1;
      window.speechSynthesis.speak(utterance);
    }
  };

  return (
    <div className="h-[calc(100vh-100px)] flex flex-col glass-panel overflow-hidden relative">
      {/* Background Grid Effect */}
      <div className="absolute inset-0 bg-[linear-gradient(rgba(0,243,255,0.03)_1px,transparent_1px),linear-gradient(90deg,rgba(0,243,255,0.03)_1px,transparent_1px)] bg-[size:40px_40px] pointer-events-none" />

      {/* Header */}
      <div className="p-4 border-b border-slate-800 flex items-center justify-between bg-slate-900/80 backdrop-blur-xl z-10">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-full bg-neon-blue/20 flex items-center justify-center border border-neon-blue/50 shadow-[0_0_15px_rgba(0,243,255,0.3)]">
            <Bot className="text-neon-blue w-6 h-6" />
          </div>
          <div>
            <h2 className="font-bold text-lg tracking-wide">NEURAL CORE <span className="text-xs bg-neon-blue text-black px-1.5 py-0.5 rounded font-mono ml-2">v2.0</span></h2>
            <p className="text-xs text-neon-blue/70 flex items-center gap-1">
              <span className="w-1.5 h-1.5 bg-neon-green rounded-full animate-pulse" />
              SYSTEM ONLINE
            </p>
          </div>
        </div>
      </div>

      {/* Chat Area */}
      <div className="flex-1 overflow-y-auto p-6 space-y-6 z-10 custom-scrollbar">
        {messages.map((msg, idx) => (
          <motion.div
            key={idx}
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            className={`flex ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}
          >
            <div className={`max-w-[80%] p-5 rounded-2xl shadow-lg backdrop-blur-sm ${
              msg.role === 'user' 
                ? 'bg-neon-blue/10 border border-neon-blue/30 text-white rounded-tr-none' 
                : 'bg-slate-800/80 border border-slate-700 text-slate-200 rounded-tl-none'
            }`}>
              {msg.role === 'ai' && <Sparkles className="w-4 h-4 text-neon-purple mb-2" />}
              <p className="leading-relaxed">{msg.text}</p>
            </div>
          </motion.div>
        ))}
        
        {isProcessing && (
          <div className="flex justify-start">
             <div className="bg-slate-800/80 border border-slate-700 p-4 rounded-2xl rounded-tl-none flex items-center gap-3">
               <div className="flex gap-1">
                 <span className="w-2 h-2 bg-neon-blue rounded-full animate-bounce" />
                 <span className="w-2 h-2 bg-neon-blue rounded-full animate-bounce delay-100" />
                 <span className="w-2 h-2 bg-neon-blue rounded-full animate-bounce delay-200" />
               </div>
               <span className="text-xs text-slate-400 font-mono animate-pulse">PROCESSING...</span>
             </div>
          </div>
        )}
        <div ref={messagesEndRef} />
      </div>

      {/* Suggested Prompts */}
      {messages.length < 3 && (
        <div className="px-6 pb-2 flex gap-2 overflow-x-auto z-10 no-scrollbar">
          {suggestedPrompts.map((prompt, idx) => (
            <button
              key={idx}
              onClick={() => handleSend(prompt)}
              className="whitespace-nowrap px-4 py-2 bg-slate-800/50 border border-slate-700 rounded-full text-xs text-slate-300 hover:border-neon-blue hover:text-white transition-all hover:bg-neon-blue/10"
            >
              {prompt}
            </button>
          ))}
        </div>
      )}

      {/* Input Area */}
      <div className="p-4 bg-slate-900/80 border-t border-slate-800 flex gap-3 z-10 backdrop-blur-xl">
        <button 
          onClick={toggleListening}
          className={`p-3 rounded-xl transition-all border ${
            isListening 
              ? 'bg-red-500/20 border-red-500 text-red-500 animate-pulse' 
              : 'bg-slate-800 border-slate-700 text-slate-400 hover:text-white hover:border-slate-500'
          }`}
        >
          <Mic size={20} />
        </button>
        
        <div className="flex-1 relative">
          <input
            type="text"
            value={input}
            onChange={(e) => setInput(e.target.value)}
            onKeyDown={(e) => e.key === 'Enter' && handleSend()}
            placeholder="Enter command..."
            className="w-full bg-slate-800/50 border border-slate-700 rounded-xl pl-4 pr-10 py-3 text-white focus:border-neon-blue outline-none transition-all focus:bg-slate-800"
          />
          <Command className="absolute right-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-500" />
        </div>

        <button 
          onClick={() => handleSend()}
          disabled={!input.trim()}
          className="bg-neon-blue text-black p-3 rounded-xl hover:bg-neon-blue/80 transition-colors disabled:opacity-50 disabled:cursor-not-allowed shadow-[0_0_15px_rgba(0,243,255,0.2)]"
        >
          <Send size={20} />
        </button>
      </div>
    </div>
  );
}
