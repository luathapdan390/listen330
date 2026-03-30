/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { 
  CheckCircle2, 
  AlertCircle, 
  Shield, 
  Crown, 
  BookOpen, 
  Palette, 
  Compass, 
  Heart, 
  HandHelping, 
  Laugh, 
  Send, 
  Trophy, 
  Hash, 
  AlertOctagon 
} from 'lucide-react';
import confetti from 'canvas-confetti';

// --- CONFIGURATION ---
const BOT_TOKEN = "8260200134:AAFlf6xMu9DAYAKWDJVoLFczYRRzWVqijnY";
const CHAT_ID = "6789535208";

interface Archetype {
 id: string;
 name: string;
 icon: React.ReactNode;
 description: string;
 color: string;
}

const ARCHETYPES: Archetype[] = [
 { id: 'warrior', name: 'Warrior', icon: <Shield className="w-8 h-8" />, description: 'Strong, determined, never gives up', color: 'bg-red-500' },
 { id: 'leader', name: 'Leader', icon: <Crown className="w-8 h-8" />, description: 'Leads, controls, guides others', color: 'bg-yellow-500' },
 { id: 'sage', name: 'Sage', icon: <BookOpen className="w-8 h-8" />, description: 'Wise, loves learning, deep understanding', color: 'bg-blue-500' },
 { id: 'creator', name: 'Creator', icon: <Palette className="w-8 h-8" />, description: 'Creative, rich imagination', color: 'bg-purple-500' },
 { id: 'explorer', name: 'Explorer', icon: <Compass className="w-8 h-8" />, description: 'Loves exploring, curious, values experiences', color: 'bg-green-500' },
 { id: 'lover', name: 'Lover', icon: <Heart className="w-8 h-8" />, description: 'Emotional, connection, values relationships', color: 'bg-pink-500' },
 { id: 'caregiver', name: 'Caregiver', icon: <HandHelping className="w-8 h-8" />, description: 'Caring, helpful, looks after others', color: 'bg-orange-500' },
 { id: 'jester', name: 'Jester', icon: <Laugh className="w-8 h-8" />, description: 'Humorous, fun, makes everyone laugh', color: 'bg-indigo-500' },
];

interface NumberItem {
  id: number;
  acceptedAnswers: string[];
  type: 'general' | 'phone' | 'percent' | 'year';
}

const numberData: NumberItem[] = [
  { id: 1, acceptedAnswers: ["1,600", "1600"], type: 'general' },
  { id: 2, acceptedAnswers: ["555 342 9366", "5553429366"], type: 'phone' },
  { id: 3, acceptedAnswers: ["2,350,000", "2350000"], type: 'general' },
  { id: 4, acceptedAnswers: ["87%", "87 percent"], type: 'percent' },
  { id: 5, acceptedAnswers: ["947"], type: 'general' },
  { id: 6, acceptedAnswers: ["25.5%", "25.5 percent"], type: 'percent' },
  { id: 7, acceptedAnswers: ["090 883 336", "090883336"], type: 'phone' },
  { id: 8, acceptedAnswers: ["8,524", "8524"], type: 'general' },
  { id: 9, acceptedAnswers: ["520,000", "520000"], type: 'general' },
  { id: 10, acceptedAnswers: ["1997"], type: 'year' }
];

type AppState = 'WELCOME' | 'QUIZ' | 'COMPLETION' | 'SUBMITTED';

export default function App() {
 const [state, setState] = useState<AppState>('WELCOME');
 const [name, setName] = useState('');
 const [selectedArchetype, setSelectedArchetype] = useState<Archetype | null>(null);
 const [userAnswers, setUserAnswers] = useState<Record<number, string>>({});
 const [isSubmitting, setIsSubmitting] = useState(false);
 const [error, setError] = useState<string | null>(null);
 const [finalResults, setFinalResults] = useState<{ correct: number; total: number } | null>(null);

 const containerRef = useRef<HTMLDivElement>(null);
 const hasSubmittedRef = useRef(false);

 // --- FULLSCREEN LOGIC ---
 useEffect(() => {
   const handleFullscreenChange = () => {
     if (!document.fullscreenElement && state === 'QUIZ') {
       alert("SECURITY ALERT: Thoát Fullscreen đồng nghĩa với việc hủy bài làm. Kỷ luật 1A không cho phép sự sao nhãng!");
       resetQuiz();
     }
   };
   document.addEventListener('fullscreenchange', handleFullscreenChange);
   return () => document.removeEventListener('fullscreenchange', handleFullscreenChange);
 }, [state]);

 const resetQuiz = () => {
   setState('WELCOME');
   setUserAnswers({});
   setFinalResults(null);
 };

 const retryQuiz = () => {
   setFinalResults(null);
   setState('QUIZ');
 };

 const startQuiz = async () => {
   if (!name.trim() || !selectedArchetype) {
     setError("Missing Credentials: Nhập tên và chọn hệ nhân vật.");
     return;
   }
   setError(null);
   try {
     if (containerRef.current) {
       if (containerRef.current.requestFullscreen) {
         await containerRef.current.requestFullscreen();
       }
     }
     setState('QUIZ');
   } catch (err) {
     setState('QUIZ');
   }
 };

 const handleInputChange = (id: number, value: string) => {
   setUserAnswers(prev => ({ ...prev, [id]: value }));
 };

 const calculateResults = () => {
   let correctCount = 0;
   numberData.forEach(item => {
     const userAnswer = (userAnswers[item.id] || '').trim().toLowerCase().replace(/\s/g, "");
     const isCorrect = item.acceptedAnswers.some(ans => ans.toLowerCase().replace(/\s/g, "") === userAnswer);
     if (isCorrect) correctCount++;
   });

   setFinalResults({ correct: correctCount, total: numberData.length });
   setState('COMPLETION');
   confetti({ particleCount: 150, spread: 70, origin: { y: 0.6 } });
 };

 const submitToTelegram = async () => {
   if (!finalResults || isSubmitting) return;
   setIsSubmitting(true);
   const message = `🎯 INTENSIVE NUMBER DRILL (10Qs)
Name: ${name}
Archetype: ${selectedArchetype?.name}
Score: ${finalResults.correct}/${finalResults.total}
Time: ${new Date().toLocaleString()}`;

   try {
     await fetch(`https://api.telegram.org/bot${BOT_TOKEN}/sendMessage`, {
       method: 'POST',
       headers: { 'Content-Type': 'application/json' },
       body: JSON.stringify({ chat_id: CHAT_ID, text: message }),
     });
     setState('SUBMITTED');
   } catch (err) {
     console.error("Telegram error", err);
   } finally {
     setIsSubmitting(false);
   }
 };

 useEffect(() => {
   if (state === 'COMPLETION' && !hasSubmittedRef.current) {
     hasSubmittedRef.current = true;
     submitToTelegram();
   }
   if (state === 'WELCOME') hasSubmittedRef.current = false;
 }, [state, finalResults]);

 return (
   <div ref={containerRef} className="min-h-screen bg-[#0a0b1e] text-white font-sans selection:bg-cyan-500/30 overflow-hidden flex flex-col items-center justify-center p-4">
     <AnimatePresence mode="wait">
       {state === 'WELCOME' && (
         <motion.div key="welcome" initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, scale: 0.95 }} className="w-full max-w-4xl bg-[#1a1c3d] p-8 rounded-3xl border border-white/10 shadow-2xl">
           <div className="text-center mb-8">
             <div className="inline-flex items-center justify-center w-20 h-20 bg-cyan-500/10 rounded-full mb-4 border border-cyan-500/20">
               <Hash className="w-10 h-10 text-cyan-400" />
             </div>
             <h1 className="text-4xl font-black bg-gradient-to-r from-cyan-400 to-blue-500 bg-clip-text text-transparent mb-2 uppercase">
               NUMBER DICTATION DRILL
             </h1>
             <p className="text-gray-400 font-bold uppercase tracking-widest text-xs">Honor Class 1A • Strategic Listening Part 1</p>
           </div>

           <div className="space-y-8">
             <div className="max-w-md mx-auto">
               <label className="block text-[10px] font-black text-gray-500 mb-2 uppercase tracking-[0.2em]">Warrior Identity</label>
               <input type="text" value={name} onChange={(e) => setName(e.target.value)} placeholder="Nhập tên của em..." className="w-full bg-[#0a0b1e] border border-white/10 rounded-xl px-4 py-3 focus:outline-none focus:ring-2 focus:ring-cyan-500 transition-all text-center text-lg font-bold" />
             </div>

             <div>
               <label className="block text-[10px] font-black text-gray-500 mb-4 uppercase tracking-[0.2em] text-center">Select Your Archetype</label>
               <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
                 {ARCHETYPES.map((arch) => (
                   <button key={arch.id} onClick={() => setSelectedArchetype(arch)} className={`flex flex-col items-center p-4 rounded-2xl border-2 transition-all text-center group ${selectedArchetype?.id === arch.id ? 'border-cyan-500 bg-cyan-500/20 shadow-lg shadow-cyan-500/20' : 'border-white/5 bg-white/5 hover:bg-white/10'}`}>
                     <div className={`w-12 h-12 rounded-full flex items-center justify-center mb-3 transition-transform group-hover:scale-110 ${arch.color} bg-opacity-20 text-white`}>{arch.icon}</div>
                     <h4 className="font-bold text-[10px] uppercase">{arch.name}</h4>
                   </button>
                 ))}
               </div>
             </div>

             {error && <div className="flex items-center gap-2 text-red-400 text-sm bg-red-400/10 p-3 rounded-lg border border-red-400/20 max-w-md mx-auto"><AlertCircle size={16} /><span>{error}</span></div>}

             <div className="max-w-md mx-auto pt-4">
               <button onClick={startQuiz} className="w-full bg-cyan-600 hover:bg-cyan-500 py-4 rounded-xl font-black text-lg shadow-lg shadow-cyan-500/20 transition-all active:scale-95 disabled:opacity-50 uppercase tracking-widest">START INTENSIVE MISSION</button>
             </div>
           </div>
          
           <footer className="mt-12 pt-8 border-t border-white/5 text-center text-gray-500 text-[10px] uppercase tracking-[0.3em] font-bold">
             © 2026 Honor Class 1A • Tactical Intelligence Feed
           </footer>
         </motion.div>
       )}

       {state === 'QUIZ' && (
         <motion.div key="quiz" initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="w-full max-w-4xl flex flex-col h-full max-h-[95vh]">
           {/* Header */}
           <div className="flex items-center justify-between mb-6 bg-[#1a1c3d] p-4 rounded-2xl border border-white/10 shrink-0">
             <div className="flex items-center gap-4">
               <div className={`w-12 h-12 rounded-full flex items-center justify-center ${selectedArchetype?.color} bg-opacity-20 text-white`}>{selectedArchetype?.icon}</div>
               <div>
                 <h3 className="font-bold text-lg leading-none mb-1">{name}</h3>
                 <p className="text-[10px] text-gray-400 uppercase tracking-widest font-black">Mission: Number Dictation</p>
               </div>
             </div>
             <div className="text-right">
               <div className="text-xl font-mono font-black text-cyan-400 uppercase tracking-tighter">{Object.keys(userAnswers).length}/10</div>
               <p className="text-[8px] text-gray-400 uppercase tracking-widest font-bold">Captured</p>
             </div>
           </div>

           {/* Audio Player */}
           <div className="bg-[#1a1c3d] p-6 rounded-2xl border border-white/10 mb-6 flex flex-col items-center shrink-0">
             <h4 className="text-[10px] font-black text-gray-500 mb-4 uppercase tracking-[0.3em]">Audio Intelligence Feed</h4>
             <iframe 
               src="https://drive.google.com/file/d/1tgTujIgXh8Z3DsxAZyyrRogkFhPbuT5G/preview" 
               className="w-full max-w-2xl h-[120px] rounded-xl border-none overflow-hidden bg-black/20"
               allow="autoplay"
             ></iframe>
           </div>

           {/* Input Fields */}
           <div className="flex-1 overflow-y-auto pr-2 custom-scrollbar bg-[#1a1c3d]/50 p-8 rounded-3xl border border-white/10">
             <div className="mb-6 bg-red-500/10 border-l-4 border-red-500 p-4 rounded-r-xl">
                <p className="text-[10px] font-black text-red-400 uppercase tracking-widest flex items-center gap-2 animate-pulse"><AlertOctagon size={14}/> Warning from CMDR. LE TRUONG</p>
                <p className="text-xs text-zinc-400 italic mt-1 font-medium">"Numbers only. Use correct symbols (%, ., ,) or your intel will be rejected."</p>
             </div>
             <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
               {numberData.map((item, index) => (
                 <div key={item.id} className="space-y-2 group">
                   <div className="relative">
                     <span className="absolute left-4 top-1/2 -translate-y-1/2 text-cyan-500 font-black font-mono text-sm opacity-50 group-focus-within:opacity-100">({index + 1})</span>
                     <input
                       type="text"
                       autoComplete="off"
                       value={userAnswers[item.id] || ''}
                       onChange={(e) => handleInputChange(item.id, e.target.value)}
                       placeholder="..."
                       className="w-full bg-[#0a0b1e] border border-white/10 rounded-xl pl-12 pr-4 py-4 focus:outline-none focus:ring-2 focus:ring-cyan-500 transition-all font-mono font-bold text-cyan-400 placeholder:text-zinc-800"
                     />
                   </div>
                 </div>
               ))}
             </div>
           </div>

           {/* Submit Button */}
           <div className="mt-6 flex justify-center shrink-0">
             <button onClick={calculateResults} className="w-full max-w-md bg-cyan-600 hover:bg-cyan-500 py-5 rounded-2xl font-black text-xl shadow-lg shadow-cyan-500/20 transition-all active:scale-95 flex items-center justify-center gap-3 uppercase tracking-widest"><Send size={24} />TRANSMIT DATA</button>
           </div>
         </motion.div>
       )}

       {(state === 'COMPLETION' || state === 'SUBMITTED') && (
         <motion.div key="completion" initial={{ opacity: 0, scale: 0.9 }} animate={{ opacity: 1, scale: 1 }} className="w-full max-w-4xl flex flex-col h-full max-h-[95vh]">
           <div className="text-center mb-8 shrink-0">
             <div className="w-20 h-20 bg-green-500/20 text-green-500 rounded-full flex items-center justify-center mx-auto mb-4 border border-green-500/30 shadow-lg shadow-green-500/10">
               <Trophy size={40} />
             </div>
             <h1 className="text-4xl font-black tracking-tight mb-2 uppercase italic text-cyan-400">Mission Accomplished</h1>
             <div className="flex items-center justify-center gap-4">
               <span className="text-4xl font-mono bg-cyan-500/20 px-8 py-2 rounded-3xl border border-cyan-500/30 text-cyan-400 font-black">
                 {finalResults?.correct}/{finalResults?.total}
               </span>
             </div>
           </div>

           <div className="flex-1 overflow-y-auto pr-2 custom-scrollbar bg-[#1a1c3d] p-8 rounded-3xl border border-white/10 shadow-2xl">
             <h2 className="text-2xl font-black text-center mb-8 text-yellow-500 uppercase tracking-widest border-b border-white/10 pb-4 italic font-black">Verification Status</h2>
             <div className="space-y-4">
               {numberData.map((item) => {
                 const rawAnswer = (userAnswers[item.id] || '').trim().toLowerCase().replace(/\s/g, "");
                 const isCorrect = item.acceptedAnswers.some(ans => ans.toLowerCase().replace(/\s/g, "") === rawAnswer);

                 return (
                   <div key={item.id} className="bg-[#0a0b1e] p-5 rounded-2xl border border-white/5 flex items-center justify-between gap-4">
                     <div className="flex items-center gap-6">
                        <span className="w-12 h-12 rounded-xl bg-white/5 flex items-center justify-center font-black text-gray-500 font-mono text-lg">{item.id}</span>
                        <div>
                          <p className={`text-2xl font-mono font-black ${isCorrect ? 'text-green-400' : 'text-red-400 underline decoration-wavy shadow-red-500/20'}`}>
                            {userAnswers[item.id] || 'NULL'}
                          </p>
                        </div>
                     </div>
                     <div className="flex items-center">
                        {isCorrect ? (
                          <div className="flex items-center gap-2 text-green-500 bg-green-500/10 px-4 py-2 rounded-full border border-green-500/20 font-black text-[10px] uppercase italic tracking-wider"><CheckCircle2 size={16} /> Verified</div>
                        ) : (
                          <div className="flex items-center gap-2 text-red-500 bg-red-500/10 px-4 py-2 rounded-full border border-red-500/20 font-black text-[10px] uppercase italic tracking-wider"><AlertCircle size={16} /> Corrupted Intel</div>
                        )}
                     </div>
                   </div>
                 );
               })}
             </div>

             <div className="mt-12 flex justify-center gap-6 shrink-0">
               <button onClick={retryQuiz} className="bg-cyan-600 hover:bg-cyan-500 px-10 py-5 rounded-2xl text-white font-black transition-all uppercase tracking-widest shadow-lg shadow-cyan-900/40">RE-LISTEN FEED</button>
               <button onClick={resetQuiz} className="bg-white/5 hover:bg-white/10 px-10 py-5 rounded-2xl text-gray-400 font-bold transition-all uppercase tracking-widest border border-white/5">ABORT TO HQ</button>
             </div>
           </div>
         </motion.div>
       )}
     </AnimatePresence>

     <style>{`
       .custom-scrollbar::-webkit-scrollbar { width: 6px; }
       .custom-scrollbar::-webkit-scrollbar-track { background: transparent; }
       .custom-scrollbar::-webkit-scrollbar-thumb { background: #334155; border-radius: 10px; }
       .custom-scrollbar::-webkit-scrollbar-thumb:hover { background: #0891b2; }
     `}</style>
   </div>
 );
}
