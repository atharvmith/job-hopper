import React from 'react';
import { motion } from 'motion/react';
import { Trophy, CheckCircle2, Star, ArrowRight, Sparkles, Home } from 'lucide-react';
import { Career } from '../types';
import confetti from 'canvas-confetti';

interface SummaryScreenProps {
  career: Career;
  onContinue: () => void;
  onHome: () => void;
  allCompleted: boolean;
}

export default function SummaryScreen({ career, onContinue, onHome, allCompleted }: SummaryScreenProps) {
  const careerData = {
    accounting: {
      title: 'Accounting',
      color: 'text-gold',
      bg: 'bg-gold/10',
      border: 'border-gold/20',
      skills: ['Math', 'Data Analysis', 'Finance']
    },
    tech: {
      title: 'Tech / IT',
      color: 'text-gold',
      bg: 'bg-gold/10',
      border: 'border-gold/20',
      skills: ['Problem Solving', 'Programming', 'Cybersecurity']
    },
    marketing: {
      title: 'Marketing',
      color: 'text-gold',
      bg: 'bg-gold/10',
      border: 'border-gold/20',
      skills: ['Audience Targeting', 'Content Strategy', 'Data Interpretation']
    }
  };

  const data = careerData[career];

  const handleFinish = () => {
    if (allCompleted) {
      confetti({
        particleCount: 200,
        spread: 100,
        origin: { y: 0.5 },
        colors: ['#00bf63', '#009e52', '#007d41']
      });
    }
    onContinue();
  };

  return (
    <motion.div 
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      className="h-full flex flex-col items-center justify-center p-8 relative overflow-hidden bg-navy"
    >
      {/* Home Button */}
      <button 
        onClick={onHome}
        className="absolute top-8 left-8 flex items-center gap-2 text-zinc-500 hover:text-gold transition-colors group z-20"
      >
        <Home className="w-5 h-5" />
        <span className="text-sm font-bold uppercase tracking-widest">Home</span>
      </button>

      <div className="absolute top-0 left-0 w-full h-full -z-10">
        <div className={`absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[800px] h-[800px] rounded-full blur-[120px] opacity-20 ${data.bg}`} />
      </div>

      <motion.div 
        initial={{ y: 20, opacity: 0 }}
        animate={{ y: 0, opacity: 1 }}
        className="text-center max-w-2xl w-full"
      >
        <div className="mb-8 inline-block">
          <div className={`p-6 rounded-3xl ${data.bg} ${data.border} border-2 relative`}>
            <Trophy className={`w-16 h-16 ${data.color}`} />
            <motion.div 
              animate={{ scale: [1, 1.2, 1], rotate: [0, 10, -10, 0] }}
              transition={{ repeat: Infinity, duration: 2 }}
              className="absolute -top-4 -right-4 bg-gold text-navy p-2 rounded-full shadow-lg"
            >
              <Star className="w-6 h-6 fill-current" />
            </motion.div>
          </div>
        </div>

        <h2 className="text-5xl font-bold mb-4 italic uppercase tracking-tighter">
          World <span className={data.color}>Cleared!</span>
        </h2>
        <p className="text-zinc-400 text-xl mb-12">
          You've mastered the basics of <span className={`font-bold ${data.color}`}>{data.title}</span>.
        </p>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-12">
          {data.skills.map((skill, i) => (
            <motion.div 
              key={skill}
              initial={{ x: -20, opacity: 0 }}
              animate={{ x: 0, opacity: 1 }}
              transition={{ delay: 0.2 + i * 0.1 }}
              className={`p-4 rounded-2xl border ${data.border} ${data.bg} flex items-center gap-3`}
            >
              <CheckCircle2 className={`w-5 h-5 ${data.color}`} />
              <span className="font-bold">{skill}</span>
            </motion.div>
          ))}
        </div>

        {allCompleted ? (
          <motion.div 
            initial={{ scale: 0.9, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            className="bg-navy-dark border-2 border-gold/50 p-8 rounded-3xl mb-12 relative overflow-hidden"
          >
            <Sparkles className="absolute top-4 right-4 text-gold w-8 h-8 opacity-50" />
            <h3 className="text-3xl font-bold text-gold mb-2 uppercase italic">Career Master</h3>
            <p className="text-zinc-300">
              Incredible! You've explored all career worlds and demonstrated a wide range of professional skills. 
              You're ready for any challenge the future holds!
            </p>
          </motion.div>
        ) : (
          <p className="text-zinc-500 mb-12">
            You're on your way to becoming a Career Master. Explore the remaining portals to complete your journey!
          </p>
        )}

        <button 
          onClick={handleFinish}
          className={`w-full py-5 rounded-2xl font-bold text-2xl flex items-center justify-center gap-3 transition-all ${
            allCompleted 
              ? 'bg-gold hover:opacity-90 text-navy shadow-[0_0_30px_rgba(0,191,99,0.3)]' 
              : `bg-zinc-100 hover:bg-white text-navy`
          }`}
        >
          {allCompleted ? 'Finish Journey' : 'Continue Exploring'}
          <ArrowRight className="w-6 h-6" />
        </button>
      </motion.div>
    </motion.div>
  );
}
