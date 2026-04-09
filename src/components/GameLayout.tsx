import React from 'react';
import { motion } from 'motion/react';
import { ArrowLeft, Home } from 'lucide-react';

interface GameLayoutProps {
  title: string;
  scenario: string;
  children: React.ReactNode;
  onBack: () => void;
  onHome?: () => void;
}

export default function GameLayout({ title, scenario, children, onBack, onHome }: GameLayoutProps) {
  return (
    <motion.div 
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      className="h-full flex flex-col p-8 bg-navy"
    >
      <header className="flex items-center justify-between mb-8">
        <div className="flex items-center gap-6">
          <button 
            onClick={onBack}
            className="flex items-center gap-2 text-zinc-400 hover:text-gold transition-colors group"
          >
            <ArrowLeft className="w-5 h-5 group-hover:-translate-x-1 transition-transform" />
            <span>Back to Portals</span>
          </button>
          
          {onHome && (
            <button 
              onClick={onHome}
              className="flex items-center gap-2 text-zinc-500 hover:text-gold transition-colors group border-l border-zinc-800 pl-6"
            >
              <Home className="w-4 h-4" />
              <span className="text-xs font-bold uppercase tracking-widest">Home</span>
            </button>
          )}
        </div>
        
        <div className="text-right">
          <h2 className="text-3xl font-bold uppercase italic tracking-tighter text-gold">
            {title}
          </h2>
        </div>
      </header>

      <div className="flex-1 flex flex-col gap-8 max-w-6xl mx-auto w-full">
        <motion.div 
          initial={{ y: 20, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          className="p-6 rounded-2xl border border-gold/20 bg-gold/5"
        >
          <h3 className="text-sm font-bold uppercase tracking-widest mb-2 text-gold/50">Scenario</h3>
          <p className="text-lg text-zinc-300 leading-relaxed">
            {scenario}
          </p>
        </motion.div>

        <div className="flex-1 min-h-0">
          {children}
        </div>
      </div>
    </motion.div>
  );
}
