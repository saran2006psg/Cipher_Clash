import React, { useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Link, Terminal, Send, ExternalLink, CheckCircle2, ChevronRight } from 'lucide-react';

interface Round4Props {
  onComplete: (score: number) => void;
  key?: string;
}

const STAGES = [
  {
    id: 1,
    title: "Stage 1: The Source",
    description: "Explore the primary documentation to find the first piece of the puzzle.",
    links: [
      { label: "Technical Specs", url: "https://example.com/specs" },
      { label: "Security Protocol", url: "https://example.com/protocol" }
    ],
    hint: "Look for the version number in the footer."
  },
  {
    id: 2,
    title: "Stage 2: The Network",
    description: "Analyze the network topology to find the hidden node ID.",
    links: [
      { label: "Network Map", url: "https://example.com/map" }
    ],
    hint: "The node ID is hidden in the metadata of the map image."
  }
];

export default function Round4({ onComplete }: Round4Props) {
  const [currentStage, setCurrentStage] = useState(0);
  const [answer, setAnswer] = useState('');
  const [submitted, setSubmitted] = useState(false);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (answer.toLowerCase() === 'nexus-7') {
      setSubmitted(true);
      setTimeout(() => onComplete(100), 1000);
    } else {
      alert('Incorrect. Try again.');
    }
  };

  const nextStage = () => {
    if (currentStage < STAGES.length - 1) {
      setCurrentStage(prev => prev + 1);
    }
  };

  return (
    <motion.div 
      initial={{ opacity: 0, y: -20 }}
      animate={{ opacity: 1, y: 0 }}
      className="max-w-4xl mx-auto p-8"
    >
      <div className="flex items-center justify-between mb-8">
        <div className="flex items-center gap-3">
          <Link className="text-[#00ff9f]" size={32} />
          <h2 className="text-3xl font-mono font-bold tracking-tighter uppercase">Round 4: Link Explorer</h2>
        </div>
        <div className="flex items-center gap-2">
          {STAGES.map((_, i) => (
            <div 
              key={i}
              className={`w-3 h-3 rounded-full border transition-all duration-500 ${
                i <= currentStage ? 'bg-[#00ff9f] border-[#00ff9f]' : 'bg-transparent border-[#00ff9f]/30'
              }`}
            />
          ))}
        </div>
      </div>

      <div className="grid md:grid-cols-2 gap-8">
        <div className="space-y-6">
          <AnimatePresence mode="wait">
            <motion.div 
              key={currentStage}
              initial={{ opacity: 0, x: -20 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: 20 }}
              className="bg-[#00ff9f]/5 border border-[#00ff9f]/30 p-6 rounded-lg space-y-4"
            >
              <div className="flex items-center gap-2 text-[#00ff9f] font-mono text-xs uppercase tracking-widest">
                <span className="bg-[#00ff9f] text-black px-2 py-0.5 rounded">STAGE_{currentStage + 1}</span>
                <span>{STAGES[currentStage].title}</span>
              </div>
              <p className="text-gray-300 font-mono text-sm leading-relaxed">
                {STAGES[currentStage].description}
              </p>
              <div className="space-y-2">
                {STAGES[currentStage].links.map((link, i) => (
                  <a 
                    key={i}
                    href={link.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="flex items-center justify-between p-3 bg-black border border-[#00ff9f]/20 hover:border-[#00ff9f] group transition-all"
                  >
                    <span className="text-[#00ff9f] font-mono text-sm">{link.label}</span>
                    <ExternalLink size={14} className="text-[#00ff9f]/50 group-hover:text-[#00ff9f]" />
                  </a>
                ))}
              </div>
              <div className="pt-4 border-t border-[#00ff9f]/10">
                <p className="text-[10px] font-mono text-[#00ff9f]/40 uppercase mb-2">ENCRYPTED_HINT</p>
                <p className="text-xs font-mono text-gray-500 italic">"{STAGES[currentStage].hint}"</p>
              </div>
            </motion.div>
          </AnimatePresence>

          {currentStage < STAGES.length - 1 && (
            <button 
              onClick={nextStage}
              className="w-full py-3 border border-[#00ff9f]/30 text-[#00ff9f] font-mono text-sm hover:bg-[#00ff9f]/10 transition-all flex items-center justify-center gap-2 group"
            >
              PROCEED_TO_NEXT_STAGE
              <ChevronRight size={16} className="group-hover:translate-x-1 transition-transform" />
            </button>
          )}
        </div>

        <div className="flex flex-col justify-center space-y-6">
          <div className="bg-[#00ff9f]/5 border border-[#00ff9f]/30 p-4 rounded flex gap-3 items-start">
            <CheckCircle2 className="text-[#00ff9f] shrink-0" size={20} />
            <p className="text-[11px] font-mono text-[#00ff9f]/60 leading-relaxed uppercase">
              SYSTEM_LOG: Combine the data from all stages to find the final 7-character access code.
            </p>
          </div>

          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="relative">
              <Terminal className="absolute left-3 top-1/2 -translate-y-1/2 text-[#00ff9f]/50" size={18} />
              <input 
                type="text"
                value={answer}
                onChange={(e) => setAnswer(e.target.value)}
                placeholder="ENTER_FINAL_ACCESS_CODE..."
                className="w-full bg-black border border-[#00ff9f]/30 p-4 pl-10 font-mono text-[#00ff9f] focus:outline-none focus:border-[#00ff9f] transition-colors placeholder:text-[#00ff9f]/20"
                disabled={submitted}
              />
            </div>
            <button 
              type="submit"
              disabled={submitted}
              className="w-full bg-[#00ff9f]/10 border border-[#00ff9f] text-[#00ff9f] py-4 font-mono font-bold uppercase tracking-widest hover:bg-[#00ff9f] hover:text-black transition-all flex items-center justify-center gap-2 group cyber-button"
            >
              {submitted ? 'SYSTEM_BREACH_SUCCESS' : 'SUBMIT_FINAL_CODE'}
              <Send size={18} className="group-hover:translate-x-1 transition-transform" />
            </button>
          </form>
        </div>
      </div>
    </motion.div>
  );
}
