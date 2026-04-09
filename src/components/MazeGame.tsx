import React, { useEffect, useRef } from 'react';

interface MazeGameProps {
  totalGems: number;
  onGemCollect: (count: number) => void;
  onComplete: () => void;
  layout: number[][];
  gemType?: 'receipt' | 'packet' | 'insight' | 'gem';
  wallColor?: string;
  gemColor?: string;
  playerColor?: string;
}

const CELL_SIZE = 40;

export default function MazeGame({ 
  totalGems, 
  onGemCollect, 
  onComplete,
  layout,
  gemType = 'gem',
  wallColor = '#181818',
  gemColor = '#00bf63',
  playerColor = '#00bf63'
}: MazeGameProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const containerRef = useRef<HTMLDivElement>(null);
  
  // Game State Refs to avoid closure issues in loop
  const playerRef = useRef({ x: 60, y: 60, radius: 12 });
  const gemsRef = useRef<{ x: number, y: number, collected: boolean, id: number }[]>([]);
  const keysRef = useRef<{ [key: string]: boolean }>({});

  const mazeWidth = layout[0].length * CELL_SIZE;
  const mazeHeight = layout.length * CELL_SIZE;

  useEffect(() => {
    // Initialize gems in open spaces
    const newGems = [];
    let gemCount = 0;
    while (gemCount < totalGems) {
      const rx = Math.floor(Math.random() * layout[0].length);
      const ry = Math.floor(Math.random() * layout.length);
      if (layout[ry][rx] === 0 && !(rx === 1 && ry === 1)) {
        if (!newGems.some(g => g.x === rx * CELL_SIZE + CELL_SIZE/2 && g.y === ry * CELL_SIZE + CELL_SIZE/2)) {
          newGems.push({ 
            x: rx * CELL_SIZE + CELL_SIZE/2, 
            y: ry * CELL_SIZE + CELL_SIZE/2, 
            collected: false,
            id: gemCount
          });
          gemCount++;
        }
      }
    }
    gemsRef.current = newGems;

    const handleKeyDown = (e: KeyboardEvent) => { 
      keysRef.current[e.code] = true;
      if (['ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight', 'Space'].includes(e.code)) {
        e.preventDefault();
      }
    };
    const handleKeyUp = (e: KeyboardEvent) => { 
      keysRef.current[e.code] = false; 
    };
    
    window.addEventListener('keydown', handleKeyDown);
    window.addEventListener('keyup', handleKeyUp);

    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let animationFrameId: number;
    let collectedCount = 0;

    const drawGem = (x: number, y: number) => {
      ctx.save();
      ctx.translate(x, y);
      
      if (gemType === 'receipt') {
        ctx.fillStyle = '#fff';
        ctx.fillRect(-8, -10, 16, 20);
        ctx.strokeStyle = '#ccc';
        ctx.lineWidth = 1;
        ctx.strokeRect(-8, -10, 16, 20);
        ctx.fillStyle = '#333';
        ctx.fillRect(-5, -5, 10, 1);
        ctx.fillRect(-5, -2, 10, 1);
        ctx.fillRect(-5, 1, 6, 1);
      } else if (gemType === 'packet') {
        ctx.fillStyle = '#3b82f6';
        ctx.beginPath();
        ctx.moveTo(-10, -8);
        ctx.lineTo(10, -8);
        ctx.lineTo(10, 8);
        ctx.lineTo(-10, 8);
        ctx.closePath();
        ctx.fill();
        ctx.fillStyle = '#fff';
        ctx.fillRect(-6, -2, 12, 1);
        ctx.fillRect(-6, 1, 12, 1);
      } else if (gemType === 'insight') {
        ctx.fillStyle = '#f97316';
        ctx.beginPath();
        ctx.arc(0, 0, 8, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = '#fff';
        ctx.font = 'bold 10px sans-serif';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText('i', 0, 0);
      } else {
        ctx.fillStyle = gemColor;
        ctx.beginPath();
        ctx.arc(0, 0, 6, 0, Math.PI * 2);
        ctx.fill();
        ctx.shadowBlur = 10;
        ctx.shadowColor = gemColor;
        ctx.stroke();
      }
      
      ctx.restore();
    };

    const update = () => {
      const player = playerRef.current;
      const speed = 3;
      let nextX = player.x;
      let nextY = player.y;

      if (keysRef.current['ArrowUp'] || keysRef.current['KeyW']) nextY -= speed;
      if (keysRef.current['ArrowDown'] || keysRef.current['KeyS']) nextY += speed;
      if (keysRef.current['ArrowLeft'] || keysRef.current['KeyA']) nextX -= speed;
      if (keysRef.current['ArrowRight'] || keysRef.current['KeyD']) nextX += speed;

      const checkCollision = (nx: number, ny: number) => {
        const buffer = 8;
        const points = [
          { x: nx - buffer, y: ny - buffer },
          { x: nx + buffer, y: ny - buffer },
          { x: nx - buffer, y: ny + buffer },
          { x: nx + buffer, y: ny + buffer }
        ];
        for (const p of points) {
          const mx = Math.floor(p.x / CELL_SIZE);
          const my = Math.floor(p.y / CELL_SIZE);
          if (layout[my] && layout[my][mx] === 1) return true;
        }
        return false;
      };

      if (!checkCollision(nextX, player.y)) player.x = nextX;
      if (!checkCollision(player.x, nextY)) player.y = nextY;

      gemsRef.current.forEach(gem => {
        if (!gem.collected) {
          const dist = Math.hypot(player.x - gem.x, player.y - gem.y);
          if (dist < 20) {
            gem.collected = true;
            collectedCount++;
            onGemCollect(collectedCount);
            if (collectedCount === totalGems) {
              setTimeout(onComplete, 500);
            }
          }
        }
      });

      ctx.clearRect(0, 0, canvas.width, canvas.height);

      layout.forEach((row, y) => {
        row.forEach((cell, x) => {
          if (cell === 1) {
            ctx.fillStyle = wallColor;
            ctx.fillRect(x * CELL_SIZE, y * CELL_SIZE, CELL_SIZE, CELL_SIZE);
            ctx.strokeStyle = '#334155';
            ctx.strokeRect(x * CELL_SIZE, y * CELL_SIZE, CELL_SIZE, CELL_SIZE);
          }
        });
      });

      gemsRef.current.forEach(gem => {
        if (!gem.collected) {
          drawGem(gem.x, gem.y);
        }
      });

      ctx.fillStyle = playerColor;
      ctx.beginPath();
      ctx.arc(player.x, player.y, player.radius, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = '#fff';
      ctx.lineWidth = 2;
      ctx.stroke();

      animationFrameId = requestAnimationFrame(update);
    };

    update();

    return () => {
      window.removeEventListener('keydown', handleKeyDown);
      window.removeEventListener('keyup', handleKeyUp);
      cancelAnimationFrame(animationFrameId);
    };
  }, [onComplete, onGemCollect, totalGems, wallColor, gemColor, playerColor, layout, gemType]);

  return (
    <div 
      ref={containerRef}
      className="bg-slate-900 rounded-3xl border-4 border-amber-400/30 overflow-hidden shadow-2xl focus:border-amber-400 transition-colors outline-none"
      tabIndex={0}
      onClick={() => containerRef.current?.focus()}
    >
      <canvas 
        ref={canvasRef} 
        width={mazeWidth} 
        height={mazeHeight} 
        className="max-w-full h-auto"
      />
    </div>
  );
}
