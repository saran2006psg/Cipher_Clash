import React, { useState } from 'react';
import { motion } from 'motion/react';
import { Fingerprint, Terminal, Send } from 'lucide-react';

interface Round2Props {
  onComplete: (score: number) => void;
  key?: string;
}

export default function Round2({ onComplete }: Round2Props) {
  const [answer, setAnswer] = useState('');
  const [submitted, setSubmitted] = useState(false);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (answer.toLowerCase() === 'google') {
      setSubmitted(true);
      setTimeout(() => onComplete(100), 1000);
    } else {
      alert('Incorrect. Try again.');
    }
  };

  return (
    <motion.div 
      initial={{ opacity: 0, scale: 0.95 }}
      animate={{ opacity: 1, scale: 1 }}
      className="max-w-4xl mx-auto p-8"
    >
      <div className="flex items-center gap-3 mb-8">
        <Fingerprint className="text-[#00ff9f]" size={32} />
        <h2 className="text-3xl font-mono font-bold tracking-tighter uppercase">Round 2: Logo Identification</h2>
      </div>

      <div className="grid md:grid-cols-2 gap-8">
        <div className="relative group">
          <div className="absolute -inset-1 bg-[#00ff9f] opacity-20 blur group-hover:opacity-40 transition duration-1000"></div>
          <div className="relative bg-black border border-[#00ff9f]/30 overflow-hidden rounded-lg aspect-square flex items-center justify-center p-12">
            <img 
              src="https://www.gstatic.com/images/branding/googlelogo/svg/googlelogo_clr_74x24px.svg" 
              alt="Logo Identification" 
              className="w-full h-auto opacity-80 group-hover:opacity-100 transition-opacity invert brightness-200"
              referrerPolicy="no-referrer"
            />
            <div className="absolute bottom-2 right-2 bg-black/80 px-2 py-1 text-[10px] font-mono text-[#00ff9f] border border-[#00ff9f]/30">
              LOGO_SCAN: IN_PROGRESS
            </div>
          </div>
        </div>

        <div className="flex flex-col justify-center space-y-6">
          <p className="text-gray-400 font-mono text-sm leading-relaxed">
            SYSTEM_LOG: Identify the organization represented by the logo above. The name is a 6-letter word.
          </p>

          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="relative">
              <Terminal className="absolute left-3 top-1/2 -translate-y-1/2 text-[#00ff9f]/50" size={18} />
              <input 
                type="text"
                value={answer}
                onChange={(e) => setAnswer(e.target.value)}
                placeholder="IDENTIFY_LOGO..."
                className="w-full bg-black border border-[#00ff9f]/30 p-4 pl-10 font-mono text-[#00ff9f] focus:outline-none focus:border-[#00ff9f] transition-colors placeholder:text-[#00ff9f]/20"
                disabled={submitted}
              />
            </div>
            <button 
              type="submit"
              disabled={submitted}
              className="w-full bg-[#00ff9f]/10 border border-[#00ff9f] text-[#00ff9f] py-4 font-mono font-bold uppercase tracking-widest hover:bg-[#00ff9f] hover:text-black transition-all flex items-center justify-center gap-2 group cyber-button"
            >
              {submitted ? 'LOGO_VERIFIED' : 'SUBMIT_IDENTIFICATION'}
              <Send size={18} className="group-hover:translate-x-1 transition-transform" />
            </button>
          </form>
        </div>
      </div>
    </motion.div>
  );
}
