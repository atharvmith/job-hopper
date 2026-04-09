import React, { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Code, Terminal, Shield, Bug, CheckCircle2, Cpu, Zap, Star } from 'lucide-react';
import GameLayout from './GameLayout';
import MazeGame from './MazeGame';
import { TECH_MAZE } from '../constants/mazes';
import confetti from 'canvas-confetti';

interface TechGameProps {
  onComplete: () => void;
  onBack: () => void;
  onHome: () => void;
}

type Step = 'intro' | 'hacking' | 'coding' | 'server_maze' | 'virus' | 'finished';

export default function TechGame({ onComplete, onBack, onHome }: TechGameProps) {
  const [step, setStep] = useState<Step>('intro');

  const handleNext = () => {
    const steps: Step[] = ['intro', 'hacking', 'coding', 'server_maze', 'virus', 'finished'];
    const nextIdx = steps.indexOf(step) + 1;
    if (nextIdx < steps.length) {
      setStep(steps[nextIdx]);
      if (steps[nextIdx] === 'finished') {
        confetti({
          particleCount: 150,
          spread: 70,
          origin: { y: 0.6 },
          colors: ['#3b82f6', '#60a5fa', '#2563eb']
        });
      }
    }
  };

  return (
    <GameLayout 
      title="Tech / IT" 
      onBack={onBack}
      onHome={onHome}
      scenario="You work at Goggle as an intern to debug a program. The system is under attack and the code is a mess!"
    >
      <div className="h-full flex flex-col items-center justify-center">
        {step === 'intro' && (
          <motion.div 
            initial={{ scale: 0.9, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            className="text-center max-w-md"
          >
            <div className="w-24 h-24 bg-gold/20 rounded-full flex items-center justify-center mx-auto mb-6">
              <Cpu className="w-12 h-12 text-gold" />
            </div>
            <h3 className="text-3xl font-bold mb-4">System Diagnostic</h3>
            <p className="text-zinc-400 mb-8">Multiple security breaches detected. You need to bypass the firewall, patch the core, navigate the server room, and eliminate the viruses.</p>
            <button 
              onClick={handleNext}
              className="w-full py-4 bg-gold hover:opacity-90 text-navy font-bold rounded-xl transition-colors text-lg shadow-[0_0_20px_rgba(0,191,99,0.2)]"
            >
              Initialize Debugging
            </button>
          </motion.div>
        )}

        {step === 'hacking' && <HackingGame onComplete={handleNext} />}
        {step === 'coding' && <CodingGame onComplete={handleNext} />}
        {step === 'server_maze' && (
          <div className="w-full flex flex-col items-center gap-6">
            <div className="text-center mb-4">
              <h3 className="text-2xl font-bold text-gold mb-2">Server Room Maze</h3>
              <p className="text-zinc-400 italic">Navigate the server room to collect 3 data packets!</p>
            </div>
            <MazeGame 
              totalGems={3} 
              onGemCollect={() => {}} 
              onComplete={handleNext} 
              layout={TECH_MAZE}
              gemType="packet"
              wallColor="#181818"
              playerColor="#3b82f6"
            />
          </div>
        )}
        {step === 'virus' && <VirusKillerGame onComplete={handleNext} />}
        
        {step === 'finished' && (
          <motion.div 
            initial={{ scale: 0.9, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            className="text-center"
          >
            <Shield className="w-20 h-20 text-gold mx-auto mb-6" />
            <h3 className="text-4xl font-bold mb-4">System Secured!</h3>
            <p className="text-zinc-400 mb-8 text-xl">The Goggle servers are safe thanks to your quick thinking.</p>
            
            <div className="bg-navy-dark/50 p-6 rounded-2xl border border-gold/20 mb-8 text-left">
              <h4 className="text-sm font-bold uppercase tracking-widest text-gold mb-4">Skills Gained</h4>
              <ul className="space-y-2">
                <li className="flex items-center gap-2 text-zinc-300">
                  <div className="w-1.5 h-1.5 bg-gold rounded-full" />
                  Problem Solving
                </li>
                <li className="flex items-center gap-2 text-zinc-300">
                  <div className="w-1.5 h-1.5 bg-gold rounded-full" />
                  Programming Logic
                </li>
                <li className="flex items-center gap-2 text-zinc-300">
                  <div className="w-1.5 h-1.5 bg-gold rounded-full" />
                  Cybersecurity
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

function HackingGame({ onComplete }: { onComplete: () => void }) {
  const GRID_SIZE = 5;
  const SEQUENCE_LENGTH = 3;
  const BUFFER_SIZE = 5;
  const HEX_CODES = ['1C', '55', 'BD', 'E9', 'FF'];

  const [grid, setGrid] = useState<string[][]>([]);
  const [target, setTarget] = useState<string[]>([]);
  const [buffer, setBuffer] = useState<string[]>([]);
  const [selectedCells, setSelectedCells] = useState<Set<string>>(new Set());
  const [activeAxis, setActiveAxis] = useState<'row' | 'col'>('row');
  const [activeIndex, setActiveIndex] = useState<number>(0);
  const [timeLeft, setTimeLeft] = useState(30);
  const [gameState, setGameState] = useState<'playing' | 'won' | 'lost'>('playing');

  const initGame = () => {
    const newGrid = Array(GRID_SIZE).fill(null).map(() =>
      Array(GRID_SIZE).fill(null).map(() => HEX_CODES[Math.floor(Math.random() * HEX_CODES.length)])
    );
    setGrid(newGrid);

    let currRow = 0;
    let currCol = Math.floor(Math.random() * GRID_SIZE);
    const seq = [newGrid[currRow][currCol]];
    const used = new Set([`0,${currCol}`]);
    let isRowActive = false;

    for (let i = 1; i < SEQUENCE_LENGTH; i++) {
      if (isRowActive) {
        let nextCol;
        do { nextCol = Math.floor(Math.random() * GRID_SIZE); } while (used.has(`${currRow},${nextCol}`));
        currCol = nextCol;
      } else {
        let nextRow;
        do { nextRow = Math.floor(Math.random() * GRID_SIZE); } while (used.has(`${nextRow},${currCol}`));
        currRow = nextRow;
      }
      used.add(`${currRow},${currCol}`);
      seq.push(newGrid[currRow][currCol]);
      isRowActive = !isRowActive;
    }
    
    setTarget(seq);
    setBuffer([]);
    setSelectedCells(new Set());
    setActiveAxis('row');
    setActiveIndex(0);
    setTimeLeft(30);
    setGameState('playing');
  };

  useEffect(() => {
    initGame();
  }, []);

  useEffect(() => {
    if (gameState !== 'playing') return;
    const timer = setInterval(() => {
      setTimeLeft(prev => {
        if (prev <= 1) {
          setGameState('lost');
          return 0;
        }
        return prev - 1;
      });
    }, 1000);
    return () => clearInterval(timer);
  }, [gameState]);

  const checkWin = (buf: string[], tgt: string[]) => {
    for (let i = 0; i <= buf.length - tgt.length; i++) {
      let match = true;
      for (let j = 0; j < tgt.length; j++) {
        if (buf[i+j] !== tgt[j]) {
          match = false;
          break;
        }
      }
      if (match) return true;
    }
    return false;
  };

  const handleCellClick = (r: number, c: number) => {
    if (gameState !== 'playing') return;
    if (selectedCells.has(`${r},${c}`)) return;
    if (activeAxis === 'row' && r !== activeIndex) return;
    if (activeAxis === 'col' && c !== activeIndex) return;

    const val = grid[r][c];
    const newBuffer = [...buffer, val];
    setBuffer(newBuffer);
    
    const newSelected = new Set(selectedCells);
    newSelected.add(`${r},${c}`);
    setSelectedCells(newSelected);

    if (activeAxis === 'row') {
      setActiveAxis('col');
      setActiveIndex(c);
    } else {
      setActiveAxis('row');
      setActiveIndex(r);
    }

    if (checkWin(newBuffer, target)) {
      setGameState('won');
      setTimeout(onComplete, 1500);
    } else if (newBuffer.length >= BUFFER_SIZE) {
      setGameState('lost');
    }
  };

  return (
    <div className="w-full max-w-2xl">
      <div className="text-center mb-6">
        <h3 className="text-2xl font-bold mb-2 flex items-center justify-center gap-2">
          <Terminal className="w-6 h-6 text-gold" />
          Breach Protocol
        </h3>
        <p className="text-zinc-400">Match the sequence. Alternating rows and columns.</p>
      </div>

      <div className="bg-navy p-6 rounded-3xl border border-gold/30 font-mono flex flex-col md:flex-row gap-8">
        
        {/* Left Panel: Info */}
        <div className="flex-1 flex flex-col gap-6">
          <div className="flex justify-between items-center">
            <span className="text-sm text-amber-400/50 uppercase tracking-widest">Time Remaining</span>
            <span className={`text-2xl font-bold ${timeLeft <= 5 ? 'text-red-500 animate-pulse' : 'text-gold'}`}>
              00:{timeLeft.toString().padStart(2, '0')}
            </span>
          </div>

          <div>
            <span className="text-sm text-gold/50 uppercase tracking-widest block mb-2">Target Sequence</span>
            <div className="flex gap-2">
              {target.map((t, i) => {
                // Check if this part of the target is matched by the end of the buffer
                // This is a simplified visual check, not the actual win condition
                const isMatched = buffer[buffer.length - target.length + i] === t && checkWin(buffer, target);
                return (
                  <div key={i} className={`w-10 h-10 border-2 rounded flex items-center justify-center font-bold ${
                    isMatched ? 'border-gold text-gold bg-gold/10' : 'border-zinc-700 text-zinc-300'
                  }`}>
                    {t}
                  </div>
                );
              })}
            </div>
          </div>

          <div>
            <span className="text-sm text-gold/50 uppercase tracking-widest block mb-2">Buffer ({buffer.length}/{BUFFER_SIZE})</span>
            <div className="flex gap-2">
              {Array(BUFFER_SIZE).fill(null).map((_, i) => (
                <div key={i} className={`w-10 h-10 border-2 rounded flex items-center justify-center font-bold ${
                  i < buffer.length ? 'border-gold text-gold' : 'border-zinc-800 text-zinc-800'
                }`}>
                  {buffer[i] || ''}
                </div>
              ))}
            </div>
          </div>

          {gameState !== 'playing' && (
            <div className="mt-auto">
              <div className={`text-xl font-bold mb-4 ${gameState === 'won' ? 'text-amber-400' : 'text-red-500'}`}>
                {gameState === 'won' ? 'BREACH SUCCESSFUL' : 'BREACH FAILED'}
              </div>
              {gameState === 'lost' && (
                <button 
                  onClick={initGame}
                  className="w-full py-3 bg-zinc-800 hover:bg-zinc-700 text-white font-bold rounded-xl transition-colors"
                >
                  Retry Protocol
                </button>
              )}
            </div>
          )}
        </div>

        {/* Right Panel: Grid */}
        <div className="flex-1 flex justify-center items-center">
          <div className="grid grid-cols-5 gap-2 relative">
            {grid.map((row, r) => 
              row.map((val, c) => {
                const isSelected = selectedCells.has(`${r},${c}`);
                const isActive = gameState === 'playing' && ((activeAxis === 'row' && r === activeIndex) || (activeAxis === 'col' && c === activeIndex));
                const isDimmed = gameState === 'playing' && !isActive && !isSelected;
                
                return (
                  <button
                    key={`${r}-${c}`}
                    onClick={() => handleCellClick(r, c)}
                    disabled={isSelected || (!isActive && gameState === 'playing') || gameState !== 'playing'}
                    className={`w-12 h-12 rounded flex items-center justify-center text-lg font-bold transition-all
                      ${isSelected ? 'bg-amber-400/20 text-amber-400/30 border border-transparent' : 
                        isActive ? 'bg-amber-400/10 text-amber-400 border border-amber-400 hover:bg-amber-400 hover:text-slate-900 cursor-pointer' : 
                        isDimmed ? 'text-zinc-600 border border-transparent' : 
                        'text-zinc-400 border border-transparent'}
                    `}
                  >
                    {val}
                  </button>
                );
              })
            )}
          </div>
        </div>

      </div>
    </div>
  );
}

function CodingGame({ onComplete }: { onComplete: () => void }) {
  const codeSnippet = 'function debug(sys) {\n  return sys.patch();\n}';
  const [input, setInput] = useState('');
  const [isFinished, setIsFinished] = useState(false);

  const handleChange = (e: React.ChangeEvent<HTMLTextAreaElement>) => {
    const val = e.target.value;
    if (codeSnippet.startsWith(val)) {
      setInput(val);
      if (val === codeSnippet) {
        setIsFinished(true);
        setTimeout(onComplete, 1000);
      }
    }
  };

  return (
    <div className="w-full max-w-2xl flex gap-8">
      <div className="flex-1">
        <div className="text-center mb-8">
          <h3 className="text-2xl font-bold mb-2 flex items-center justify-center gap-2">
            <Code className="w-6 h-6 text-amber-400" />
            Patch Core Logic
          </h3>
          <p className="text-zinc-400">Type the code exactly as shown on the note.</p>
        </div>

        <div className="relative">
          <textarea
            autoFocus
            value={input}
            onChange={handleChange}
            spellCheck={false}
            className="w-full h-48 bg-slate-900 border-2 border-zinc-800 rounded-2xl p-6 font-mono text-xl text-transparent caret-amber-400 focus:border-amber-400 focus:outline-none resize-none"
            placeholder="Start typing..."
          />
          <div className="absolute top-6 left-6 pointer-events-none font-mono text-xl whitespace-pre">
            <span className="text-amber-400">{input}</span>
          </div>
        </div>
      </div>

      <motion.div 
        initial={{ rotate: 5, x: 20 }}
        animate={{ rotate: -2 }}
        className="w-48 h-48 bg-yellow-200 text-zinc-900 p-4 shadow-xl font-mono text-xs flex flex-col gap-2"
      >
        <div className="font-bold border-b border-zinc-900/20 pb-1">TODO: DEBUG</div>
        <p className="whitespace-pre">{codeSnippet}</p>
        <div className="mt-auto text-[8px] opacity-50 italic">Don't forget the semicolon!</div>
      </motion.div>
    </div>
  );
}

function VirusKillerGame({ onComplete }: { onComplete: () => void }) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [score, setScore] = useState(0);
  const targetScore = 10;

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let animationFrameId: number;
    let playerX = canvas.width / 2;
    let bullets: { x: number, y: number }[] = [];
    let enemies: { x: number, y: number, id: number }[] = [];
    let enemyId = 0;
    let lastEnemyTime = 0;
    let currentScore = 0;

    const handleMouseMove = (e: MouseEvent) => {
      const rect = canvas.getBoundingClientRect();
      playerX = e.clientX - rect.left;
    };

    const handleClick = () => {
      bullets.push({ x: playerX, y: canvas.height - 40 });
    };

    window.addEventListener('mousemove', handleMouseMove);
    window.addEventListener('click', handleClick);

    const update = (time: number) => {
      ctx.clearRect(0, 0, canvas.width, canvas.height);

      // Spawn enemies
      if (time - lastEnemyTime > 1000 && currentScore < targetScore) {
        enemies.push({ x: Math.random() * (canvas.width - 40) + 20, y: -20, id: enemyId++ });
        lastEnemyTime = time;
      }

      // Update bullets
      bullets = bullets.filter(b => b.y > 0);
      bullets.forEach(b => {
        b.y -= 7;
        ctx.fillStyle = '#fbbf24';
        ctx.fillRect(b.x - 2, b.y, 4, 10);
      });

      // Update enemies
      enemies.forEach((e, ei) => {
        e.y += 2;
        ctx.fillStyle = '#ef4444';
        // Draw bug
        ctx.beginPath();
        ctx.arc(e.x, e.y, 10, 0, Math.PI * 2);
        ctx.fill();
        // Legs
        ctx.strokeStyle = '#ef4444';
        ctx.lineWidth = 2;
        for(let i=0; i<6; i++) {
          const angle = (i * Math.PI) / 3;
          ctx.moveTo(e.x, e.y);
          ctx.lineTo(e.x + Math.cos(angle) * 15, e.y + Math.sin(angle) * 15);
        }
        ctx.stroke();

        // Collision
        bullets.forEach((b, bi) => {
          const dist = Math.hypot(b.x - e.x, b.y - e.y);
          if (dist < 15) {
            enemies.splice(ei, 1);
            bullets.splice(bi, 1);
            currentScore++;
            setScore(currentScore);
          }
        });
      });

      // Draw player
      ctx.fillStyle = '#fbbf24';
      ctx.beginPath();
      ctx.moveTo(playerX, canvas.height - 40);
      ctx.lineTo(playerX - 20, canvas.height - 10);
      ctx.lineTo(playerX + 20, canvas.height - 10);
      ctx.fill();

      if (currentScore >= targetScore) {
        onComplete();
        return;
      }

      animationFrameId = requestAnimationFrame(update);
    };

    animationFrameId = requestAnimationFrame(update);

    return () => {
      window.removeEventListener('mousemove', handleMouseMove);
      window.removeEventListener('click', handleClick);
      cancelAnimationFrame(animationFrameId);
    };
  }, [onComplete]);

  return (
    <div className="w-full max-w-xl">
      <div className="text-center mb-8">
        <h3 className="text-2xl font-bold mb-2 flex items-center justify-center gap-2">
          <Bug className="w-6 h-6 text-amber-400" />
          Virus Killer
        </h3>
        <p className="text-zinc-400">Move mouse to aim, click to shoot. Kill {targetScore} viruses.</p>
        <div className="mt-4 text-3xl font-bold text-amber-400">{score} / {targetScore}</div>
      </div>

      <div className="bg-slate-900 rounded-3xl border border-amber-400/30 overflow-hidden cursor-none">
        <canvas ref={canvasRef} width={500} height={400} className="w-full h-auto" />
      </div>
    </div>
  );
}
