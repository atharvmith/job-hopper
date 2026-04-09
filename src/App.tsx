/**
 * @license
 * SPDX-License-Identifier: MIT
 */

import React, { useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Briefcase, Code, BarChart3, Calculator, Rocket, ArrowLeft, Play, Info, Star, Target, Home } from 'lucide-react';
import { Career, GameState } from './types';
import AccountingGame from './components/AccountingGame';
import TechGame from './components/TechGame';
import MarketingGame from './components/MarketingGame';
import SummaryScreen from './components/SummaryScreen';

export default function App() {
  const [state, setState] = useState<GameState>({
    currentScreen: 'start',
    completedCareers: [],
  });

  const handleStart = () => {
    setState(prev => ({ ...prev, currentScreen: 'title' }));
  };

  const handleReset = () => {
    setState({
      currentScreen: 'start',
      completedCareers: [],
    });
  };

  const handleSelectCareer = (career: Career) => {
    setState(prev => ({ ...prev, currentScreen: career }));
  };

  const handleCompleteCareer = (career: Career) => {
    setState(prev => ({
      ...prev,
      currentScreen: 'summary',
      completedCareers: Array.from(new Set([...prev.completedCareers, career])),
      lastCareer: career,
    }));
  };

  const handleGoBack = () => {
    setState(prev => ({ ...prev, currentScreen: 'title' }));
  };

  return (
    <div className="h-screen w-screen bg-navy text-zinc-100 font-sans selection:bg-gold/30">
      <AnimatePresence mode="wait">
        {state.currentScreen === 'start' && (
          <motion.div key="start" className="h-full">
            <StartScreen onStart={handleStart} />
          </motion.div>
        )}
        {state.currentScreen === 'title' && (
          <motion.div key="title" className="h-full">
            <TitleScreen onSelect={handleSelectCareer} completed={state.completedCareers} onReset={handleReset} />
          </motion.div>
        )}
        {state.currentScreen === 'accounting' && (
          <motion.div key="accounting" className="h-full">
            <AccountingGame 
              onComplete={() => handleCompleteCareer('accounting')} 
              onBack={handleGoBack} 
              onHome={handleReset}
            />
          </motion.div>
        )}
        {state.currentScreen === 'tech' && (
          <motion.div key="tech" className="h-full">
            <TechGame 
              onComplete={() => handleCompleteCareer('tech')} 
              onBack={handleGoBack} 
              onHome={handleReset}
            />
          </motion.div>
        )}
        {state.currentScreen === 'marketing' && (
          <motion.div key="marketing" className="h-full">
            <MarketingGame 
              onComplete={() => handleCompleteCareer('marketing')} 
              onBack={handleGoBack} 
              onHome={handleReset}
            />
          </motion.div>
        )}
        {state.currentScreen === 'summary' && (
          <motion.div key="summary" className="h-full">
            <SummaryScreen 
              career={state.lastCareer!} 
              onContinue={handleGoBack} 
              onHome={handleReset}
              allCompleted={state.completedCareers.length === 3}
            />
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

function StartScreen({ onStart }: { onStart: () => void }) {
  return (
    <motion.div 
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      className="h-full flex flex-col items-center justify-center p-8 relative overflow-hidden bg-navy"
    >
      {/* Background elements */}
      <div className="absolute top-0 left-0 w-full h-full overflow-hidden -z-10">
        <div className="absolute top-1/4 left-1/4 w-96 h-96 bg-gold/5 rounded-full blur-3xl animate-pulse" />
        <div className="absolute bottom-1/4 right-1/4 w-96 h-96 bg-blue-900/10 rounded-full blur-3xl animate-pulse delay-1000" />
      </div>

      <motion.div 
        initial={{ y: 30, opacity: 0 }}
        animate={{ y: 0, opacity: 1 }}
        className="max-w-4xl w-full text-center"
      >
        <div className="mb-8 inline-block p-4 rounded-full bg-gold/10 border border-gold/20">
          <Star className="w-12 h-12 text-gold" />
        </div>
        
        <h1 className="text-7xl font-bold tracking-tighter mb-6 italic uppercase">
          Welcome to <span className="text-gold">Job Hopper</span>
        </h1>
        
        <p className="text-zinc-400 text-2xl mb-12 max-w-2xl mx-auto leading-relaxed">
          The ultimate career exploration simulation. Discover your passion through immersive challenges and real-world scenarios.
        </p>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-16 text-left">
          <div className="p-6 rounded-2xl bg-navy-dark/50 border border-zinc-800">
            <div className="w-10 h-10 rounded-lg bg-gold/10 flex items-center justify-center mb-4">
              <Info className="w-6 h-6 text-gold" />
            </div>
            <h3 className="text-xl font-bold mb-2 text-gold">What is it?</h3>
            <p className="text-zinc-500 text-sm">A collection of mini-worlds representing different career paths, from Accounting to Tech.</p>
          </div>
          
          <div className="p-6 rounded-2xl bg-navy-dark/50 border border-zinc-800">
            <div className="w-10 h-10 rounded-lg bg-gold/10 flex items-center justify-center mb-4">
              <Target className="w-6 h-6 text-gold" />
            </div>
            <h3 className="text-xl font-bold mb-2 text-gold">How to play?</h3>
            <p className="text-zinc-500 text-sm">Jump into portals, complete skill-based tasks, and learn the core responsibilities of each job.</p>
          </div>

          <div className="p-6 rounded-2xl bg-navy-dark/50 border border-zinc-800">
            <div className="w-10 h-10 rounded-lg bg-gold/10 flex items-center justify-center mb-4">
              <Rocket className="w-6 h-6 text-gold" />
            </div>
            <h3 className="text-xl font-bold mb-2 text-gold">The Benefit</h3>
            <p className="text-zinc-500 text-sm">Gain practical insight into various industries and identify which skills you'll need to succeed.</p>
          </div>
        </div>

        <motion.button
          whileHover={{ scale: 1.05 }}
          whileTap={{ scale: 0.95 }}
          onClick={onStart}
          className="px-12 py-5 bg-gold hover:opacity-90 text-navy font-bold text-2xl rounded-2xl transition-all shadow-[0_0_30px_rgba(0,191,99,0.3)] flex items-center gap-3 mx-auto"
        >
          <Play className="w-6 h-6 fill-current" />
          Enter the Simulation
        </motion.button>
      </motion.div>
    </motion.div>
  );
}

function TitleScreen({ onSelect, completed, onReset }: { onSelect: (c: Career) => void, completed: Career[], onReset: () => void }) {
  return (
    <motion.div 
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      className="h-full flex flex-col items-center justify-center p-8 relative overflow-hidden bg-navy"
    >
      {/* Home Button */}
      <button 
        onClick={onReset}
        className="absolute top-8 left-8 flex items-center gap-2 text-zinc-500 hover:text-gold transition-colors group z-20"
      >
        <Home className="w-5 h-5" />
        <span className="text-sm font-bold uppercase tracking-widest">Exit to Start</span>
      </button>

      {/* Background elements */}
      <div className="absolute top-0 left-0 w-full h-full overflow-hidden -z-10">
        <div className="absolute top-1/4 left-1/4 w-96 h-96 bg-gold/5 rounded-full blur-3xl animate-pulse" />
        <div className="absolute bottom-1/4 right-1/4 w-96 h-96 bg-blue-900/10 rounded-full blur-3xl animate-pulse delay-1000" />
      </div>

      <motion.div 
        initial={{ y: -50, opacity: 0 }}
        animate={{ y: 0, opacity: 1 }}
        transition={{ delay: 0.2 }}
        className="text-center mb-16"
      >
        <h1 className="text-8xl font-bold tracking-tighter mb-4 italic uppercase">
          Job <span className="text-gold">Hopper</span>
        </h1>
        <p className="text-zinc-400 text-xl max-w-2xl mx-auto">
          Jump into mini-worlds and discover your future career. 
          Complete challenges to master essential skills.
        </p>
      </motion.div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-8 w-full max-w-6xl">
        <PortalCard 
          title="Accounting" 
          description="Fix the finances for a small business."
          icon={<Calculator className="w-12 h-12" />}
          onClick={() => onSelect('accounting')}
          isCompleted={completed.includes('accounting')}
        />
        <PortalCard 
          title="Tech / IT" 
          description="Debug programs and kill viruses at Goggle."
          icon={<Code className="w-12 h-12" />}
          onClick={() => onSelect('tech')}
          isCompleted={completed.includes('tech')}
        />
        <PortalCard 
          title="Marketing" 
          description="Promote a bakery and reach 1M likes."
          icon={<BarChart3 className="w-12 h-12" />}
          onClick={() => onSelect('marketing')}
          isCompleted={completed.includes('marketing')}
        />
      </div>

      <motion.div 
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ delay: 1 }}
        className="mt-16 text-zinc-500 text-sm flex items-center gap-2"
      >
        <Rocket className="w-4 h-4 text-gold" />
        <span>Select a portal to begin your journey</span>
      </motion.div>
    </motion.div>
  );
}

function PortalCard({ title, description, icon, onClick, isCompleted }: { 
  title: string, 
  description: string, 
  icon: React.ReactNode, 
  onClick: () => void,
  isCompleted: boolean
}) {
  return (
    <motion.button
      whileHover={{ scale: 1.05, y: -10 }}
      whileTap={{ scale: 0.95 }}
      onClick={onClick}
      className="p-8 rounded-3xl border border-zinc-800 bg-navy-dark/50 backdrop-blur-sm transition-all text-left flex flex-col items-start gap-6 relative overflow-hidden group hover:border-gold/50 hover:bg-gold/5"
    >
      <div className="p-4 rounded-2xl bg-slate-800 group-hover:bg-slate-700 transition-colors text-gold">
        {icon}
      </div>
      <div>
        <h3 className="text-2xl font-bold mb-2 flex items-center gap-2">
          {title}
          {isCompleted && <span className="text-xs bg-gold/20 text-gold px-2 py-1 rounded-full font-medium uppercase tracking-wider">Completed</span>}
        </h3>
        <p className="text-zinc-400 leading-relaxed">
          {description}
        </p>
      </div>
      
      {/* Decorative portal effect */}
      <div className="absolute -bottom-12 -right-12 w-32 h-32 rounded-full blur-3xl opacity-0 group-hover:opacity-40 transition-opacity bg-gold" />
    </motion.button>
  );
}
