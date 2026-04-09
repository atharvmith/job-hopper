import React, { useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { BarChart3, Users, Heart, Share2, CheckCircle2, TrendingUp, Play, Star } from 'lucide-react';
import GameLayout from './GameLayout';
import MarketingPlatformer from './MarketingPlatformer';
import { MARKETING_MAZE } from '../constants/mazes';
import confetti from 'canvas-confetti';

interface MarketingGameProps {
  onComplete: () => void;
  onBack: () => void;
  onHome: () => void;
}

type Step = 'intro' | 'round1' | 'round2' | 'round3' | 'market_platformer' | 'funnel' | 'ab_testing' | 'finished';

interface Option {
  id: string;
  title: string;
  description: string;
  likes: number;
  audienceMatch: string[];
}

export default function MarketingGame({ onComplete, onBack, onHome }: MarketingGameProps) {
  const [step, setStep] = useState<Step>('intro');
  const [totalLikes, setTotalLikes] = useState(0);
  const [roundResults, setRoundResults] = useState<{ likes: number, audience: string }[]>([]);

  const rounds = [
    {
      id: 'round1',
      audience: 'Gen Z Foodies',
      options: [
        { id: '1', title: 'ASMR Baking', description: 'Satisfying sounds of dough kneading and sugar dusting.', likes: 450000, audienceMatch: ['Gen Z Foodies'] },
        { id: '2', title: 'History of Flour', description: 'Educational documentary about grain milling.', likes: 50000, audienceMatch: [] },
        { id: '3', title: 'Bakery Vlog', description: 'A day in the life of a baker.', likes: 200000, audienceMatch: ['Gen Z Foodies'] },
      ]
    },
    {
      id: 'round2',
      audience: 'Local Families',
      options: [
        { id: '1', title: 'Extreme Cake Fail', description: 'Funny compilation of baking disasters.', likes: 150000, audienceMatch: [] },
        { id: '2', title: 'Family Brunch Deal', description: 'Showcasing a "Kids Eat Free" weekend special.', likes: 350000, audienceMatch: ['Local Families'] },
        { id: '3', title: 'Healthy Bread Tips', description: 'How to make whole grain bread at home.', likes: 100000, audienceMatch: ['Local Families'] },
      ]
    },
    {
      id: 'round3',
      audience: 'Corporate Clients',
      options: [
        { id: '1', title: 'Office Catering Demo', description: 'Professional display of pastry platters for meetings.', likes: 400000, audienceMatch: ['Corporate Clients'] },
        { id: '2', title: 'Dance Challenge', description: 'Staff doing a trending dance in the kitchen.', likes: 100000, audienceMatch: [] },
        { id: '3', title: 'Custom Logo Cookies', description: 'Showing how we print company logos on cookies.', likes: 300000, audienceMatch: ['Corporate Clients'] },
      ]
    }
  ];

  const handleSelect = (option: Option, roundAudience: string) => {
    const gainedLikes = option.likes;
    setTotalLikes(prev => prev + gainedLikes);
    setRoundResults(prev => [...prev, { likes: gainedLikes, audience: roundAudience }]);
    
    if (step === 'round1') setStep('round2');
    else if (step === 'round2') setStep('round3');
    else if (step === 'round3') {
      setStep('market_platformer');
    }
  };

  const currentRound = step === 'round1' ? rounds[0] : step === 'round2' ? rounds[1] : step === 'round3' ? rounds[2] : null;

  return (
    <GameLayout 
      title="Marketing" 
      onBack={onBack}
      onHome={onHome}
      scenario="You work at a local bakery and want to promote it. Your goal is to reach 1 million likes in 3 weeks by creating viral content for specific audiences."
    >
      <div className="h-full flex flex-col items-center justify-center">
        {step === 'intro' && (
          <motion.div 
            initial={{ scale: 0.9, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            className="text-center max-w-md"
          >
            <div className="w-24 h-24 bg-gold/20 rounded-full flex items-center justify-center mx-auto mb-6">
              <TrendingUp className="w-12 h-12 text-gold" />
            </div>
            <h3 className="text-3xl font-bold mb-4">Go Viral!</h3>
            <p className="text-zinc-400 mb-8">Choose the right content for each target audience to maximize your reach. You need 1,000,000 likes to win.</p>
            <button 
              onClick={() => setStep('round1')}
              className="w-full py-4 bg-gold hover:opacity-90 text-navy font-bold rounded-xl transition-colors text-lg shadow-[0_0_20px_rgba(0,191,99,0.2)]"
            >
              Start Campaign
            </button>
          </motion.div>
        )}

        {currentRound && (
          <div className="w-full max-w-4xl">
            <div className="flex justify-between items-end mb-12">
              <div>
                <span className="text-xs font-bold uppercase tracking-widest text-gold">Target Audience</span>
                <h3 className="text-4xl font-bold flex items-center gap-3">
                  <Users className="w-8 h-8" />
                  {currentRound.audience}
                </h3>
              </div>
              <div className="text-right">
                <span className="text-xs font-bold uppercase tracking-widest text-zinc-500">Total Likes</span>
                <div className="text-4xl font-mono font-bold text-gold">
                  {totalLikes.toLocaleString()} / 1,000,000
                </div>
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              {currentRound.options.map((opt) => (
                <motion.button
                  key={opt.id}
                  whileHover={{ y: -10, scale: 1.02 }}
                  whileTap={{ scale: 0.98 }}
                  onClick={() => handleSelect(opt, currentRound.audience)}
                  className="p-8 rounded-3xl border border-zinc-800 bg-navy-dark/50 hover:border-gold/50 hover:bg-gold/5 transition-all text-left flex flex-col gap-4 group"
                >
                  <div className="w-12 h-12 bg-slate-800 rounded-xl flex items-center justify-center group-hover:bg-gold/20 transition-colors">
                    <Play className="w-6 h-6 text-gold" />
                  </div>
                  <div>
                    <h4 className="text-xl font-bold mb-2">{opt.title}</h4>
                    <p className="text-zinc-400 text-sm leading-relaxed">{opt.description}</p>
                  </div>
                </motion.button>
              ))}
            </div>

            <div className="mt-12 h-2 bg-navy rounded-full overflow-hidden">
              <motion.div 
                initial={{ width: 0 }}
                animate={{ width: `${Math.min(100, (totalLikes / 1000000) * 100)}%` }}
                className="h-full bg-gold shadow-[0_0_15px_rgba(0,191,99,0.5)]"
              />
            </div>
          </div>
        )}

        {step === 'funnel' && <MarketingFunnelGame onComplete={() => setStep('ab_testing')} />}
        {step === 'market_platformer' && (
          <div className="w-full flex flex-col items-center gap-6">
            <div className="text-center mb-4">
              <h3 className="text-2xl font-bold text-gold mb-2">Engagement Platformer</h3>
              <p className="text-zinc-400 italic">Jump to collect 5 hearts (likes) while dodging the viral skulls!</p>
            </div>
            <MarketingPlatformer onComplete={() => setStep('funnel')} />
          </div>
        )}
        {step === 'ab_testing' && (
          <ABTestingGame 
            onComplete={() => {
              setStep('finished');
              confetti({
                particleCount: 150,
                spread: 70,
                origin: { y: 0.6 },
                colors: ['#f97316', '#fb923c', '#ea580c']
              });
            }} 
          />
        )}
        
        {step === 'finished' && (
          <motion.div 
            initial={{ scale: 0.9, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            className="text-center"
          >
             <div className="relative inline-block mb-6">
               <BarChart3 className="w-20 h-20 text-gold mx-auto" />
               {totalLikes >= 1000000 && (
                 <motion.div 
                  initial={{ scale: 0 }}
                  animate={{ scale: 1 }}
                  className="absolute -top-2 -right-2 bg-emerald-500 text-navy p-1 rounded-full"
                 >
                   <CheckCircle2 className="w-6 h-6" />
                 </motion.div>
               )}
            </div>
            
            <h3 className="text-4xl font-bold mb-2">Campaign Results</h3>
            <div className="text-6xl font-mono font-bold text-gold mb-4">
              {totalLikes.toLocaleString()}
            </div>
            <p className="text-zinc-400 mb-8 text-xl">
              {totalLikes >= 1000000 
                ? "You've reached your goal! The bakery is now a local sensation." 
                : "You didn't quite reach 1M likes, but you've learned a lot about your audience."}
            </p>
            
            <div className="bg-navy-dark/50 p-6 rounded-2xl border border-gold/20 mb-8 text-left max-w-md mx-auto">
              <h4 className="text-sm font-bold uppercase tracking-widest text-gold mb-4">Skills Gained</h4>
              <ul className="space-y-2">
                <li className="flex items-center gap-2 text-zinc-300">
                  <div className="w-1.5 h-1.5 bg-gold rounded-full" />
                  Audience Targeting
                </li>
                <li className="flex items-center gap-2 text-zinc-300">
                  <div className="w-1.5 h-1.5 bg-gold rounded-full" />
                  Content Strategy
                </li>
                <li className="flex items-center gap-2 text-zinc-300">
                  <div className="w-1.5 h-1.5 bg-gold rounded-full" />
                  Data Interpretation
                </li>
              </ul>
            </div>

            <button 
              onClick={onComplete}
              className="px-12 py-4 bg-gold hover:opacity-90 text-navy font-bold rounded-xl transition-colors text-xl shadow-[0_0_20px_rgba(0,191,99,0.2)]"
            >
              Complete World
            </button>
          </motion.div>
        )}
      </div>
    </GameLayout>
  );
}

function MarketingFunnelGame({ onComplete }: { onComplete: () => void }) {
  const [items, setItems] = useState([
    { id: '1', text: 'Watching a YouTube Ad', stage: 'Awareness', info: 'Awareness is the top of the funnel where customers first learn about you.' },
    { id: '2', text: 'Reading a Blog Review', stage: 'Consideration', info: 'Consideration is when customers research and compare your product.' },
    { id: '3', text: 'Adding Item to Cart', stage: 'Conversion', info: 'Conversion is the final step where the customer makes a purchase.' },
    { id: '4', text: 'Seeing a Billboard', stage: 'Awareness', info: 'Billboards reach a wide audience to build brand awareness.' },
    { id: '5', text: 'Comparing Prices', stage: 'Consideration', info: 'Price comparison is a key part of the consideration phase.' },
  ]);
  const [currentIdx, setCurrentIdx] = useState(0);
  const [feedback, setFeedback] = useState<'correct' | 'wrong' | null>(null);

  const handleSort = (stage: string) => {
    if (feedback) return;
    if (items[currentIdx].stage === stage) {
      setFeedback('correct');
    } else {
      setFeedback('wrong');
    }

    setTimeout(() => {
      setFeedback(null);
      if (currentIdx < items.length - 1) {
        setCurrentIdx(c => c + 1);
      } else {
        onComplete();
      }
    }, 1500);
  };

  const currentItem = items[currentIdx];

  return (
    <div className="w-full max-w-2xl">
      <div className="text-center mb-8">
        <h3 className="text-2xl font-bold mb-2 text-gold">The Marketing Funnel</h3>
        <p className="text-zinc-400 italic">Sort the customer action into the correct funnel stage.</p>
      </div>

      <div className="relative h-64 flex items-center justify-center mb-8">
        <AnimatePresence mode="wait">
          <motion.div
            key={currentItem.id}
            initial={{ scale: 0.8, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            exit={{ scale: 1.2, opacity: 0 }}
            className={`w-full p-10 rounded-3xl border-2 flex flex-col items-center justify-center gap-4 transition-all ${
              feedback === 'correct' ? 'border-gold bg-gold/10' :
              feedback === 'wrong' ? 'border-red-500 bg-red-500/10' :
              'border-zinc-800 bg-navy'
            }`}
          >
            <span className="text-3xl font-bold text-center">{currentItem.text}</span>
            {feedback && (
              <motion.p 
                initial={{ opacity: 0 }} 
                animate={{ opacity: 1 }} 
                className={`text-sm text-center mt-2 ${feedback === 'correct' ? 'text-gold' : 'text-red-400'}`}
              >
                {currentItem.info}
              </motion.p>
            )}
          </motion.div>
        </AnimatePresence>
      </div>

      <div className="grid grid-cols-3 gap-4">
        {['Awareness', 'Consideration', 'Conversion'].map(stage => (
          <button
            key={stage}
            onClick={() => handleSort(stage)}
            className="py-6 rounded-2xl border border-zinc-700 bg-navy hover:border-gold hover:bg-gold/5 transition-all font-bold text-sm text-gold"
          >
            {stage}
          </button>
        ))}
      </div>
    </div>
  );
}

function ABTestingGame({ onComplete }: { onComplete: () => void }) {
  const [round, setRound] = useState(0);
  const scenarios = [
    {
      title: 'Ad Headline Test',
      adA: { headline: 'Best Cookies Ever!', clicks: 1000, sales: 20 },
      adB: { headline: 'Get 50% Off Today!', clicks: 800, sales: 40 },
      question: 'Which ad has a higher Conversion Rate (Sales / Clicks)?',
      answer: 'B',
      info: 'Ad B converted at 5%, while Ad A converted at 2%. Quality of clicks matters more than quantity!'
    },
    {
      title: 'Email Subject Line',
      adA: { headline: 'Check out our new menu', clicks: 200, sales: 10 },
      adB: { headline: 'Free Donut Inside! 🍩', clicks: 1000, sales: 15 },
      question: 'Which ad was more effective at building Awareness (Clicks)?',
      answer: 'B',
      info: 'Ad B generated 5x more traffic, making it better for broad awareness.'
    }
  ];

  const [feedback, setFeedback] = useState<'correct' | 'wrong' | null>(null);

  const handleChoice = (choice: 'A' | 'B') => {
    if (feedback) return;
    if (choice === scenarios[round].answer) {
      setFeedback('correct');
    } else {
      setFeedback('wrong');
    }

    setTimeout(() => {
      setFeedback(null);
      if (round < scenarios.length - 1) {
        setRound(r => r + 1);
      } else {
        onComplete();
      }
    }, 2000);
  };

  const s = scenarios[round];

  return (
    <div className="w-full max-w-4xl">
      <div className="text-center mb-8">
        <h3 className="text-2xl font-bold mb-2 text-gold">A/B Testing Metrics</h3>
        <p className="text-zinc-400">{s.question}</p>
      </div>

      <div className="grid grid-cols-2 gap-8 mb-8">
        <div className={`p-6 rounded-3xl border-2 transition-all ${feedback === 'correct' && s.answer === 'A' ? 'border-gold bg-gold/10' : 'border-zinc-800 bg-navy'}`}>
          <div className="text-xs font-bold text-gold uppercase mb-4">Option A</div>
          <h4 className="text-xl font-bold mb-4">"{s.adA.headline}"</h4>
          <div className="space-y-2 text-sm">
            <div className="flex justify-between"><span className="text-zinc-500">Clicks:</span> <span>{s.adA.clicks}</span></div>
            <div className="flex justify-between"><span className="text-zinc-500">Sales:</span> <span>{s.adA.sales}</span></div>
          </div>
          <button onClick={() => handleChoice('A')} className="w-full mt-6 py-3 bg-slate-800 hover:bg-slate-700 rounded-xl font-bold transition-colors">Select A</button>
        </div>

        <div className={`p-6 rounded-3xl border-2 transition-all ${feedback === 'correct' && s.answer === 'B' ? 'border-gold bg-gold/10' : 'border-zinc-800 bg-navy'}`}>
          <div className="text-xs font-bold text-gold uppercase mb-4">Option B</div>
          <h4 className="text-xl font-bold mb-4">"{s.adB.headline}"</h4>
          <div className="space-y-2 text-sm">
            <div className="flex justify-between"><span className="text-zinc-500">Clicks:</span> <span>{s.adB.clicks}</span></div>
            <div className="flex justify-between"><span className="text-zinc-500">Sales:</span> <span>{s.adB.sales}</span></div>
          </div>
          <button onClick={() => handleChoice('B')} className="w-full mt-6 py-3 bg-slate-800 hover:bg-slate-700 rounded-xl font-bold transition-colors">Select B</button>
        </div>
      </div>

      {feedback && (
        <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} className="text-center p-4 bg-navy rounded-2xl border border-zinc-800">
          <p className={feedback === 'correct' ? 'text-gold font-bold' : 'text-red-400 font-bold'}>
            {feedback === 'correct' ? 'Correct!' : 'Not quite...'}
          </p>
          <p className="text-sm text-zinc-400 mt-1">{s.info}</p>
        </motion.div>
      )}
    </div>
  );
}
