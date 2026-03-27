import React, { useEffect, useRef } from 'react';
import { motion } from 'motion/react';

interface TerminalProps {
  logs: string[];
}

export default function Terminal({ logs }: TerminalProps) {
  const scrollRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [logs]);

  return (
    <motion.div 
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      className="bg-black/80 border border-[#00ff41]/30 rounded-lg overflow-hidden flex flex-col h-full"
    >
      <div className="bg-[#00ff41]/10 px-4 py-2 border-b border-[#00ff41]/30 flex items-center justify-between">
        <div className="flex gap-1.5">
          <div className="w-2 h-2 rounded-full bg-red-500/50"></div>
          <div className="w-2 h-2 rounded-full bg-yellow-500/50"></div>
          <div className="w-2 h-2 rounded-full bg-green-500/50"></div>
        </div>
        <span className="text-[10px] font-mono text-[#00ff41]/60 uppercase tracking-widest">System_Console</span>
      </div>
      <div 
        ref={scrollRef}
        className="p-4 font-mono text-[11px] space-y-1 overflow-y-auto max-h-[200px] md:max-h-none flex-1 scrollbar-thin scrollbar-thumb-[#00ff41]/20"
      >
        {logs.map((log, i) => (
          <div key={i} className="flex gap-2">
            <span className="text-[#00ff41]/40">[{new Date().toLocaleTimeString([], { hour12: false })}]</span>
            <span className={log.startsWith('ERROR') ? 'text-red-500' : log.startsWith('SUCCESS') ? 'text-[#00ff41]' : 'text-[#00ff41]/80'}>
              {log}
            </span>
          </div>
        ))}
        <div className="flex gap-2 animate-pulse">
          <span className="text-[#00ff41]/40">[{new Date().toLocaleTimeString([], { hour12: false })}]</span>
          <span className="text-[#00ff41]">_</span>
        </div>
      </div>
    </motion.div>
  );
}
