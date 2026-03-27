import React, { useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Eye, Terminal, Send, Lightbulb, AlertTriangle } from 'lucide-react';

interface Round3Props {
  onComplete: (score: number) => void;
  key?: string;
}

const HINTS = [
  "It's a famous landmark in Paris.",
  "It was built for the 1889 World's Fair.",
  "It's made of iron and stands over 300 meters tall."
];

export default function Round3({ onComplete }: Round3Props) {
  const [answer, setAnswer] = useState('');
  const [hintsUsed, setHintsUsed] = useState(0);
  const [submitted, setSubmitted] = useState(false);
  const [score, setScore] = useState(100);

  const blurAmount = Math.max(0, 20 - (hintsUsed * 7));

  const handleHint = () => {
    if (hintsUsed < HINTS.length) {
      setHintsUsed(prev => prev + 1);
      setScore(prev => prev - 25);
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (answer.toLowerCase().includes('eiffel')) {
      setSubmitted(true);
      setTimeout(() => onComplete(score), 1000);
    } else {
      alert('Incorrect. Try again.');
    }
  };

  return (
    <motion.div 
      initial={{ opacity: 0, x: -20 }}
      animate={{ opacity: 1, x: 0 }}
      className="max-w-4xl mx-auto p-8"
    >
      <div className="flex items-center justify-between mb-8">
        <div className="flex items-center gap-3">
          <Eye className="text-[#00ff9f]" size={32} />
          <h2 className="text-3xl font-mono font-bold tracking-tighter uppercase">Round 3: Progressive Unblur</h2>
        </div>
        <div className="flex items-center gap-2 bg-[#00ff9f]/10 px-4 py-2 border border-[#00ff9f]/30 rounded">
          <span className="text-[10px] font-mono text-[#00ff9f]/60 uppercase">ESTIMATED_SCORE</span>
          <span className={`text-xl font-mono font-bold ${score < 50 ? 'text-red-500' : 'text-[#00ff9f]'}`}>
            {score}
          </span>
        </div>
      </div>

      <div className="grid md:grid-cols-2 gap-8">
        <div className="space-y-4">
          <div className="relative group">
            <div className="absolute -inset-1 bg-[#00ff9f] opacity-20 blur group-hover:opacity-40 transition duration-1000"></div>
            <div className="relative bg-black border border-[#00ff9f]/30 overflow-hidden rounded-lg aspect-video">
              <img 
                src="https://images.unsplash.com/photo-1543349689-9a4d426bee8e?auto=format&fit=crop&q=80&w=800" 
                alt="Blurred Target" 
                style={{ filter: `blur(${blurAmount}px)` }}
                className="w-full h-full object-cover transition-all duration-700"
                referrerPolicy="no-referrer"
              />
              <div className="absolute top-2 left-2 bg-black/80 px-2 py-1 text-[10px] font-mono text-[#00ff9f] border border-[#00ff9f]/30">
                VISUAL_DECRYPTION: {100 - (blurAmount * 5)}%
              </div>
            </div>
          </div>

          <div className="space-y-2">
            <h3 className="text-xs font-mono text-[#00ff9f]/60 uppercase tracking-widest">Available Hints ({HINTS.length - hintsUsed})</h3>
            <div className="space-y-2">
              <AnimatePresence>
                {HINTS.slice(0, hintsUsed).map((hint, i) => (
                  <motion.div 
                    key={i}
                    initial={{ opacity: 0, height: 0 }}
                    animate={{ opacity: 1, height: 'auto' }}
                    className="bg-[#00ff9f]/5 border-l-2 border-[#00ff9f] p-3 text-sm font-mono text-gray-300"
                  >
                    <span className="text-[#00ff9f] mr-2">HINT_{i+1}:</span> {hint}
                  </motion.div>
                ))}
              </AnimatePresence>
            </div>
            {hintsUsed < HINTS.length && (
              <button 
                onClick={handleHint}
                className="w-full py-2 border border-dashed border-[#00ff9f]/30 text-[#00ff9f]/60 font-mono text-xs hover:bg-[#00ff9f]/10 hover:text-[#00ff9f] transition-all flex items-center justify-center gap-2"
              >
                <Lightbulb size={14} />
                REQUEST_HINT (-25_POINTS)
              </button>
            )}
          </div>
        </div>

        <div className="flex flex-col justify-center space-y-6">
          <div className="bg-red-500/10 border border-red-500/30 p-4 rounded flex gap-3 items-start">
            <AlertTriangle className="text-red-500 shrink-0" size={20} />
            <p className="text-[11px] font-mono text-red-400 leading-relaxed uppercase">
              WARNING: Each hint used will significantly reduce your final score. Use only when necessary.
            </p>
          </div>

          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="relative">
              <Terminal className="absolute left-3 top-1/2 -translate-y-1/2 text-[#00ff9f]/50" size={18} />
              <input 
                type="text"
                value={answer}
                onChange={(e) => setAnswer(e.target.value)}
                placeholder="IDENTIFY_TARGET..."
                className="w-full bg-black border border-[#00ff9f]/30 p-4 pl-10 font-mono text-[#00ff9f] focus:outline-none focus:border-[#00ff9f] transition-colors placeholder:text-[#00ff9f]/20"
                disabled={submitted}
              />
            </div>
            <button 
              type="submit"
              disabled={submitted}
              className="w-full bg-[#00ff9f]/10 border border-[#00ff9f] text-[#00ff9f] py-4 font-mono font-bold uppercase tracking-widest hover:bg-[#00ff9f] hover:text-black transition-all flex items-center justify-center gap-2 group cyber-button"
            >
              {submitted ? 'DECRYPTION_COMPLETE' : 'SUBMIT_IDENTIFICATION'}
              <Send size={18} className="group-hover:translate-x-1 transition-transform" />
            </button>
          </form>
        </div>
      </div>
    </motion.div>
  );
}
