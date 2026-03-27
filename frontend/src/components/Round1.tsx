import React, { useState } from 'react';
import { motion } from 'motion/react';
import { Shield, Terminal, Send } from 'lucide-react';

interface Round1Props {
  onComplete: (score: number) => void;
  key?: string;
}

export default function Round1({ onComplete }: Round1Props) {
  const [answer, setAnswer] = useState('');
  const [submitted, setSubmitted] = useState(false);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const normalizedAnswer = answer.toLowerCase().replace(/[\s-]/g, '').trim();
    if (normalizedAnswer === 'firewall') {
      setSubmitted(true);
      setTimeout(() => onComplete(100), 1000);
    } else {
      alert('Incorrect. Try again.');
    }
  };

  return (
    <motion.div 
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      className="max-w-4xl mx-auto p-8"
    >
      <div className="flex items-center gap-3 mb-8">
        <Shield className="text-[#00ff9f]" size={32} />
        <h2 className="text-3xl font-mono font-bold tracking-tighter uppercase">Round 1: Cyber Analysis</h2>
      </div>

      <div className="grid md:grid-cols-2 gap-8">
        <div className="relative group">
          <div className="absolute -inset-1 bg-[#00ff9f] opacity-20 blur group-hover:opacity-40 transition duration-1000"></div>
          <div className="relative bg-black border border-[#00ff9f]/30 overflow-hidden rounded-lg aspect-video">
            <img 
              src="https://images.unsplash.com/photo-1550751827-4bd374c3f58b?auto=format&fit=crop&q=80&w=800" 
              alt="Cybersecurity Analysis" 
              className="w-full h-full object-cover opacity-80 group-hover:opacity-100 transition-opacity"
              referrerPolicy="no-referrer"
            />
            <div className="absolute top-2 left-2 bg-black/80 px-2 py-1 text-[10px] font-mono text-[#00ff9f] border border-[#00ff9f]/30">
              ANALYSIS_MODE: ACTIVE
            </div>
          </div>
        </div>

        <div className="flex flex-col justify-center space-y-6">
          <p className="text-gray-400 font-mono text-sm leading-relaxed">
            SYSTEM_LOG: Analyze the encrypted visual data above. The answer is a 8-letter word representing a primary network defense mechanism.
          </p>

          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="relative">
              <Terminal className="absolute left-3 top-1/2 -translate-y-1/2 text-[#00ff9f]/50" size={18} />
              <input 
                type="text"
                value={answer}
                onChange={(e) => setAnswer(e.target.value)}
                placeholder="ENTER_DECRYPTION_KEY..."
                className="w-full bg-black border border-[#00ff9f]/30 p-4 pl-10 font-mono text-[#00ff9f] focus:outline-none focus:border-[#00ff9f] transition-colors placeholder:text-[#00ff9f]/20"
                disabled={submitted}
              />
            </div>
            <button 
              type="submit"
              disabled={submitted}
              className="w-full bg-[#00ff9f]/10 border border-[#00ff9f] text-[#00ff9f] py-4 font-mono font-bold uppercase tracking-widest hover:bg-[#00ff9f] hover:text-black transition-all flex items-center justify-center gap-2 group cyber-button"
            >
              {submitted ? 'ACCESS_GRANTED' : 'SUBMIT_ANALYSIS'}
              <Send size={18} className="group-hover:translate-x-1 transition-transform" />
            </button>
          </form>
        </div>
      </div>
    </motion.div>
  );
}
