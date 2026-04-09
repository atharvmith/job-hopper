import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Calculator, Scale, ListChecks, CheckCircle2, AlertCircle, Star } from 'lucide-react';
import GameLayout from './GameLayout';
import MazeGame from './MazeGame';
import { ACCOUNTING_MAZE } from '../constants/mazes';
import confetti from 'canvas-confetti';

interface AccountingGameProps {
  onComplete: () => void;
  onBack: () => void;
  onHome: () => void;
}

type Step = 'intro' | 'balance' | 'categorize' | 'ledger_maze' | 'tax_audit' | 'pl_statement' | 'finished';

export default function AccountingGame({ onComplete, onBack, onHome }: AccountingGameProps) {
  const [step, setStep] = useState<Step>('intro');

  const handleNext = () => {
    if (step === 'intro') setStep('balance');
    else if (step === 'balance') setStep('categorize');
    else if (step === 'categorize') setStep('ledger_maze');
    else if (step === 'ledger_maze') setStep('tax_audit');
    else if (step === 'tax_audit') setStep('pl_statement');
    else if (step === 'pl_statement') {
      setStep('finished');
      confetti({
        particleCount: 150,
        spread: 70,
        origin: { y: 0.6 },
        colors: ['#00bf63', '#009e52', '#007d41']
      });
    }
  };

  return (
    <GameLayout 
      title="Accounting" 
      onBack={onBack}
      onHome={onHome}
      scenario="You are an accountant for a small business. The owner messed up the finances, and you must fix them before tax season."
    >
      <div className="h-full flex flex-col items-center justify-center">
        {step === 'intro' && (
          <motion.div 
            initial={{ scale: 0.9, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            className="text-center max-w-md"
          >
            <div className="w-24 h-24 bg-gold/20 rounded-full flex items-center justify-center mx-auto mb-6">
              <Calculator className="w-12 h-12 text-gold" />
            </div>
            <h3 className="text-3xl font-bold mb-4">Ready to fix the books?</h3>
            <p className="text-zinc-400 mb-8">You'll need to balance the budget, categorize expenses, navigate the ledger maze, audit tax deductions, and finalize the P&L statement.</p>
            <button 
              onClick={handleNext}
              className="w-full py-4 bg-gold hover:opacity-90 text-navy font-bold rounded-xl transition-colors text-lg shadow-[0_0_20px_rgba(0,191,99,0.2)]"
            >
              Start Task
            </button>
          </motion.div>
        )}

        {step === 'balance' && <BalanceGame onComplete={handleNext} />}
        {step === 'categorize' && <CategorizeGame onComplete={handleNext} />}
        {step === 'ledger_maze' && (
          <div className="w-full flex flex-col items-center gap-6">
            <div className="text-center mb-4">
              <h3 className="text-2xl font-bold text-gold mb-2">Ledger Maze</h3>
              <p className="text-zinc-400 italic">Navigate the ledger to collect 3 missing receipts!</p>
            </div>
            <MazeGame 
              totalGems={3} 
              onGemCollect={() => {}} 
              onComplete={handleNext} 
              layout={ACCOUNTING_MAZE}
              gemType="receipt"
              wallColor="#2a2a2a"
            />
          </div>
        )}
        {step === 'tax_audit' && <TaxAuditGame onComplete={handleNext} />}
        {step === 'pl_statement' && <PLStatementGame onComplete={handleNext} />}
        
        {step === 'finished' && (
          <motion.div 
            initial={{ scale: 0.9, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            className="text-center"
          >
            <CheckCircle2 className="w-20 h-20 text-gold mx-auto mb-6" />
            <h3 className="text-4xl font-bold mb-4">Books Balanced!</h3>
            <p className="text-zinc-400 mb-8 text-xl">You've successfully fixed the company's finances.</p>
            
            <div className="bg-navy-dark/50 p-6 rounded-2xl border border-gold/20 mb-8 text-left">
              <h4 className="text-sm font-bold uppercase tracking-widest text-gold mb-4">Skills Gained</h4>
              <ul className="space-y-2">
                <li className="flex items-center gap-2 text-zinc-300">
                  <div className="w-1.5 h-1.5 bg-gold rounded-full" />
                  Math & Arithmetic
                </li>
                <li className="flex items-center gap-2 text-zinc-300">
                  <div className="w-1.5 h-1.5 bg-gold rounded-full" />
                  Data Analysis
                </li>
                <li className="flex items-center gap-2 text-zinc-300">
                  <div className="w-1.5 h-1.5 bg-gold rounded-full" />
                  Financial Management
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

function TaxAuditGame({ onComplete }: { onComplete: () => void }) {
  const [items, setItems] = useState([
    { id: '1', text: 'Office Rent', type: 'Deductible', info: 'Business premises costs are fully deductible.' },
    { id: '2', text: 'Personal Vacation', type: 'Non-Deductible', info: 'Personal expenses cannot be claimed as business deductions.' },
    { id: '3', text: 'Business Travel', type: 'Deductible', info: 'Travel for business purposes is a valid deduction.' },
    { id: '4', text: 'Client Dinner', type: 'Deductible', info: 'Meals with clients are typically 50% deductible.' },
    { id: '5', text: 'Gym Membership', type: 'Non-Deductible', info: 'Unless you are a professional athlete, this is personal.' },
  ]);
  const [currentIdx, setCurrentIdx] = useState(0);
  const [feedback, setFeedback] = useState<'correct' | 'wrong' | null>(null);

  const handleAudit = (type: string) => {
    if (feedback) return;
    if (items[currentIdx].type === type) {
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
        <h3 className="text-2xl font-bold mb-2 flex items-center justify-center gap-2 text-gold">
          Tax Deduction Audit
        </h3>
        <p className="text-zinc-400 italic">Is this expense tax-deductible for the business?</p>
      </div>

      <div className="relative h-72 flex items-center justify-center mb-8">
        <AnimatePresence mode="wait">
          <motion.div
            key={currentItem.id}
            initial={{ y: 20, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            exit={{ y: -20, opacity: 0 }}
            className={`w-full p-10 rounded-3xl border-2 flex flex-col items-center justify-center gap-4 transition-all ${
              feedback === 'correct' ? 'border-gold bg-gold/10' :
              feedback === 'wrong' ? 'border-red-500 bg-red-500/10' :
              'border-zinc-800 bg-navy'
            }`}
          >
            <span className="text-4xl font-bold text-center">{currentItem.text}</span>
            {feedback && (
              <motion.p 
                initial={{ opacity: 0 }} 
                animate={{ opacity: 1 }} 
                className={`text-sm text-center mt-4 ${feedback === 'correct' ? 'text-gold' : 'text-red-400'}`}
              >
                {currentItem.info}
              </motion.p>
            )}
          </motion.div>
        </AnimatePresence>
      </div>

      <div className="grid grid-cols-2 gap-6">
        <button
          onClick={() => handleAudit('Deductible')}
          className="py-6 rounded-2xl border border-zinc-700 bg-navy hover:border-gold hover:bg-gold/5 transition-all font-bold text-xl text-gold"
        >
          Deductible
        </button>
        <button
          onClick={() => handleAudit('Non-Deductible')}
          className="py-6 rounded-2xl border border-zinc-700 bg-navy hover:border-red-500/50 hover:bg-red-500/5 transition-all font-bold text-xl text-zinc-400"
        >
          Non-Deductible
        </button>
      </div>
    </div>
  );
}

function PLStatementGame({ onComplete }: { onComplete: () => void }) {
  const [values, setValues] = useState({
    revenue: 5000,
    cogs: 2000,
    grossProfit: '',
    expenses: 1500,
    netIncome: ''
  });
  const [errors, setErrors] = useState({ grossProfit: false, netIncome: false });

  const checkAnswers = () => {
    const isGrossCorrect = parseInt(values.grossProfit) === (values.revenue - values.cogs);
    const isNetCorrect = parseInt(values.netIncome) === (parseInt(values.grossProfit) - values.expenses);

    setErrors({
      grossProfit: !isGrossCorrect,
      netIncome: !isNetCorrect
    });

    if (isGrossCorrect && isNetCorrect) {
      onComplete();
    }
  };

  return (
    <div className="w-full max-w-xl">
      <div className="text-center mb-8">
        <h3 className="text-2xl font-bold mb-2 text-gold">P&L Statement Finalization</h3>
        <p className="text-zinc-400">Calculate the missing values for the Income Statement.</p>
      </div>

      <div className="bg-navy p-8 rounded-3xl border border-gold/20 font-mono space-y-6">
        <div className="flex justify-between items-center border-b border-zinc-800 pb-4">
          <span className="text-zinc-400">Total Revenue</span>
          <span className="text-xl font-bold text-gold">${values.revenue}</span>
        </div>
        <div className="flex justify-between items-center border-b border-zinc-800 pb-4">
          <span className="text-zinc-400">Cost of Goods Sold (COGS)</span>
          <span className="text-xl font-bold text-red-400">-${values.cogs}</span>
        </div>
        <div className="flex justify-between items-center bg-navy-dark/50 p-4 rounded-xl">
          <span className="font-bold">Gross Profit</span>
          <input 
            type="number"
            value={values.grossProfit}
            onChange={(e) => setValues({...values, grossProfit: e.target.value})}
            className={`bg-navy-dark border-2 rounded-lg p-2 w-32 text-right focus:outline-none ${errors.grossProfit ? 'border-red-500' : 'border-zinc-700 focus:border-gold'}`}
            placeholder="?"
          />
        </div>
        <div className="flex justify-between items-center border-b border-zinc-800 pb-4">
          <span className="text-zinc-400">Operating Expenses</span>
          <span className="text-xl font-bold text-red-400">-${values.expenses}</span>
        </div>
        <div className="flex justify-between items-center bg-gold/10 p-4 rounded-xl border border-gold/30">
          <span className="font-bold text-gold">Net Income</span>
          <input 
            type="number"
            value={values.netIncome}
            onChange={(e) => setValues({...values, netIncome: e.target.value})}
            className={`bg-navy-dark border-2 rounded-lg p-2 w-32 text-right focus:outline-none ${errors.netIncome ? 'border-red-500' : 'border-zinc-700 focus:border-gold'}`}
            placeholder="?"
          />
        </div>

        <button 
          onClick={checkAnswers}
          className="w-full py-4 bg-gold hover:opacity-90 text-navy font-bold rounded-xl transition-all mt-4"
        >
          Verify Statement
        </button>
      </div>
      
      <div className="mt-6 p-4 bg-slate-900/50 rounded-xl border border-zinc-800 text-xs text-zinc-500">
        <p>💡 Hint: Gross Profit = Revenue - COGS. Net Income = Gross Profit - Expenses.</p>
      </div>
    </div>
  );
}

function BalanceGame({ onComplete }: { onComplete: () => void }) {
  const [leftWeight, setLeftWeight] = useState(1000); // Revenue
  const [rightWeight, setRightWeight] = useState(0); // Expenses
  const [weights, setWeights] = useState([
    { id: 1, value: 500, label: 'Rent' },
    { id: 2, value: 200, label: 'Utilities' },
    { id: 3, value: 150, label: 'Software' },
    { id: 4, value: 100, label: 'Supplies' },
    { id: 5, value: 50, label: 'Coffee' },
  ]);
  const [placedWeights, setPlacedWeights] = useState<number[]>([]);

  const addWeight = (id: number, value: number) => {
    if (placedWeights.includes(id)) return;
    setPlacedWeights([...placedWeights, id]);
    setRightWeight(prev => prev + value);
  };

  const removeWeight = (id: number, value: number) => {
    setPlacedWeights(placedWeights.filter(w => w !== id));
    setRightWeight(prev => prev - value);
  };

  const isBalanced = leftWeight === rightWeight;

  useEffect(() => {
    if (isBalanced && placedWeights.length > 0) {
      confetti({
        particleCount: 100,
        spread: 70,
        origin: { y: 0.6 },
        colors: ['#00bf63', '#009e52', '#007d41']
      });
      const timer = setTimeout(onComplete, 1500);
      return () => clearTimeout(timer);
    }
  }, [isBalanced, placedWeights, onComplete]);

  return (
    <div className="w-full max-w-4xl">
      <div className="text-center mb-12">
        <h3 className="text-2xl font-bold mb-2 flex items-center justify-center gap-2">
          <Scale className="w-6 h-6 text-gold" />
          Balance the Budget
        </h3>
        <p className="text-zinc-400">Add expense weights to match the revenue of ${leftWeight}.</p>
      </div>

      <div className="flex items-end justify-center gap-12 mb-16 h-64 relative">
        {/* The Scale */}
        <div className="absolute bottom-0 left-1/2 -translate-x-1/2 w-1 bg-zinc-700 h-48" />
        <motion.div 
          animate={{ rotate: (rightWeight - leftWeight) / 20 }}
          className="w-full h-2 bg-zinc-700 absolute bottom-48 left-0 rounded-full flex justify-between px-12"
        >
          {/* Left Pan */}
          <div className="relative">
             <div className="absolute -top-40 left-1/2 -translate-x-1/2 flex flex-col items-center">
                <div className="w-32 h-32 bg-gold/20 border-2 border-gold rounded-2xl flex items-center justify-center">
                  <span className="text-2xl font-bold text-gold">${leftWeight}</span>
                </div>
                <div className="text-xs uppercase tracking-widest mt-2 font-bold text-gold">Revenue</div>
             </div>
          </div>

          {/* Right Pan */}
          <div className="relative">
             <div className="absolute -top-40 left-1/2 -translate-x-1/2 flex flex-col items-center">
                <div className="w-32 h-32 bg-zinc-800 border-2 border-zinc-700 rounded-2xl flex flex-wrap gap-1 p-2 items-end justify-center overflow-hidden">
                  {placedWeights.map(id => {
                    const w = weights.find(weight => weight.id === id);
                    return (
                      <motion.div 
                        key={id}
                        layoutId={`weight-${id}`}
                        onClick={() => removeWeight(id, w!.value)}
                        className="w-8 h-8 bg-zinc-600 rounded flex items-center justify-center text-[10px] cursor-pointer hover:bg-red-500/50 transition-colors"
                      >
                        {w?.value}
                      </motion.div>
                    );
                  })}
                  {placedWeights.length === 0 && <span className="text-zinc-600 text-sm">Empty</span>}
                </div>
                <div className="text-xs uppercase tracking-widest mt-2 font-bold text-zinc-400">Expenses: ${rightWeight}</div>
             </div>
          </div>
        </motion.div>
      </div>

      <div className="grid grid-cols-5 gap-4">
        {weights.map(w => (
          <button
            key={w.id}
            disabled={placedWeights.includes(w.id)}
            onClick={() => addWeight(w.id, w.value)}
            className={`p-4 rounded-xl border flex flex-col items-center gap-2 transition-all ${
              placedWeights.includes(w.id) 
                ? 'opacity-20 border-zinc-800 grayscale' 
                : 'border-zinc-700 bg-navy hover:border-gold/50 hover:bg-gold/5'
            }`}
          >
            <span className="text-xl font-bold">${w.value}</span>
            <span className="text-[10px] uppercase tracking-widest opacity-50">{w.label}</span>
          </button>
        ))}
      </div>

      {isBalanced && (
        <motion.div 
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          className="mt-8 flex items-center justify-center gap-2 text-gold font-bold"
        >
          <CheckCircle2 className="w-5 h-5" />
          Perfectly Balanced!
        </motion.div>
      )}
    </div>
  );
}

function CategorizeGame({ onComplete }: { onComplete: () => void }) {
  const categories = ['Operating', 'Marketing', 'Payroll'];
  const [items, setItems] = useState([
    { id: '1', text: 'Office Rent', category: 'Operating' },
    { id: '2', text: 'Social Media Ads', category: 'Marketing' },
    { id: '3', text: 'Employee Salaries', category: 'Payroll' },
    { id: '4', text: 'New Printer Ink', category: 'Operating' },
    { id: '5', text: 'Influencer Campaign', category: 'Marketing' },
    { id: '6', text: 'Health Insurance', category: 'Payroll' },
  ]);
  const [currentIdx, setCurrentIdx] = useState(0);
  const [score, setScore] = useState(0);
  const [feedback, setFeedback] = useState<'correct' | 'wrong' | null>(null);

  const handleCategorize = (category: string) => {
    if (feedback) return;

    if (items[currentIdx].category === category) {
      setScore(s => s + 1);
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
    }, 1000);
  };

  const currentItem = items[currentIdx];

  return (
    <div className="w-full max-w-2xl">
      <div className="text-center mb-12">
        <h3 className="text-2xl font-bold mb-2 flex items-center justify-center gap-2">
          <ListChecks className="w-6 h-6 text-gold" />
          Categorize Expenses
        </h3>
        <p className="text-zinc-400">Sort the following transactions into the correct categories.</p>
        <div className="mt-4 flex justify-center gap-2">
          {items.map((_, i) => (
            <div 
              key={i} 
              className={`w-8 h-1 rounded-full transition-colors ${
                i < currentIdx ? 'bg-amber-400' : i === currentIdx ? 'bg-zinc-500' : 'bg-zinc-800'
              }`} 
            />
          ))}
        </div>
      </div>

      <div className="relative h-64 flex items-center justify-center mb-12">
        <AnimatePresence mode="wait">
          <motion.div
            key={currentItem.id}
            initial={{ x: 100, opacity: 0 }}
            animate={{ x: 0, opacity: 1 }}
            exit={{ x: -100, opacity: 0 }}
            className={`w-full p-12 rounded-3xl border-2 flex flex-col items-center justify-center gap-4 transition-colors ${
              feedback === 'correct' ? 'border-gold bg-gold/10' :
              feedback === 'wrong' ? 'border-red-500 bg-red-500/10' :
              'border-zinc-700 bg-navy'
            }`}
          >
            <span className="text-sm uppercase tracking-[0.2em] text-zinc-500 font-bold">Transaction</span>
            <span className="text-4xl font-bold text-center">{currentItem.text}</span>
            
            {feedback === 'correct' && <CheckCircle2 className="w-8 h-8 text-gold" />}
            {feedback === 'wrong' && <AlertCircle className="w-8 h-8 text-red-500" />}
          </motion.div>
        </AnimatePresence>
      </div>

      <div className="grid grid-cols-3 gap-4">
        {categories.map(cat => (
          <button
            key={cat}
            onClick={() => handleCategorize(cat)}
            className="py-6 px-4 rounded-2xl border border-zinc-700 bg-navy hover:border-gold hover:bg-gold/5 transition-all font-bold text-lg"
          >
            {cat}
          </button>
        ))}
      </div>
    </div>
  );
}
