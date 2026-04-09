import React, { useEffect, useRef } from 'react';

interface MarketingPlatformerProps {
  onComplete: () => void;
}

const CANVAS_WIDTH = 800;
const CANVAS_HEIGHT = 500;
const GRAVITY = 0.5;
const JUMP_FORCE = -12;
const MOVE_SPEED = 3;

interface Entity {
  x: number;
  y: number;
  width: number;
  height: number;
}

interface Player extends Entity {
  vx: number;
  vy: number;
  isGrounded: boolean;
  lives: number;
  invulnFrames: number;
}

interface Platform extends Entity {
  hasWall?: boolean;
}

interface Heart extends Entity {
  collected: boolean;
}

interface Skull extends Entity {
  shootTimer: number;
}

interface Fireball extends Entity {
  vx: number;
  vy: number;
}

export default function MarketingPlatformer({ onComplete }: MarketingPlatformerProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const containerRef = useRef<HTMLDivElement>(null);
  
  const playerRef = useRef<Player>({
    x: 50,
    y: 400,
    width: 30,
    height: 30,
    vx: 0,
    vy: 0,
    isGrounded: false,
    lives: 3,
    invulnFrames: 0
  });

  const platformsRef = useRef<Platform[]>([
    { x: 0, y: 460, width: 800, height: 40 }, // Ground
    { x: 100, y: 350, width: 150, height: 20, hasWall: true },
    { x: 350, y: 300, width: 150, height: 20 },
    { x: 600, y: 350, width: 150, height: 20, hasWall: true },
    { x: 200, y: 200, width: 150, height: 20 },
    { x: 500, y: 150, width: 150, height: 20, hasWall: true },
    { x: 50, y: 120, width: 100, height: 20 },
  ]);

  const heartsRef = useRef<Heart[]>([
    { x: 150, y: 310, width: 20, height: 20, collected: false },
    { x: 400, y: 260, width: 20, height: 20, collected: false },
    { x: 650, y: 310, width: 20, height: 20, collected: false },
    { x: 250, y: 160, width: 20, height: 20, collected: false },
    { x: 70, y: 80, width: 20, height: 20, collected: false },
  ]);

  const skullsRef = useRef<Skull[]>([
    { x: 700, y: 100, width: 30, height: 30, shootTimer: 0 },
  ]);

  const fireballsRef = useRef<Fireball[]>([]);
  const keysRef = useRef<{ [key: string]: boolean }>({});

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => { 
      keysRef.current[e.code] = true;
      if (['ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight', 'Space'].includes(e.code)) {
        e.preventDefault();
      }
    };
    const handleKeyUp = (e: KeyboardEvent) => { keysRef.current[e.code] = false; };
    
    window.addEventListener('keydown', handleKeyDown);
    window.addEventListener('keyup', handleKeyUp);

    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let animationFrameId: number;
    let heartsCollected = 0;

    const update = () => {
      const player = playerRef.current;

      // Input
      if (keysRef.current['ArrowLeft'] || keysRef.current['KeyA']) player.vx = -MOVE_SPEED;
      else if (keysRef.current['ArrowRight'] || keysRef.current['KeyD']) player.vx = MOVE_SPEED;
      else player.vx = 0;

      if ((keysRef.current['ArrowUp'] || keysRef.current['KeyW'] || keysRef.current['Space']) && player.isGrounded) {
        player.vy = JUMP_FORCE;
        player.isGrounded = false;
      }

      // Physics
      player.vy += GRAVITY;
      player.x += player.vx;
      player.y += player.vy;

      // Screen Bounds
      if (player.x < 0) player.x = 0;
      if (player.x + player.width > CANVAS_WIDTH) player.x = CANVAS_WIDTH - player.width;

      // Platform Collisions
      player.isGrounded = false;
      platformsRef.current.forEach(plat => {
        // Basic AABB
        if (player.x < plat.x + plat.width &&
            player.x + player.width > plat.x &&
            player.y < plat.y + plat.height &&
            player.y + player.height > plat.y) {
          
          // Resolve vertical collision
          if (player.vy > 0 && player.y + player.height - player.vy <= plat.y) {
            player.y = plat.y - player.height;
            player.vy = 0;
            player.isGrounded = true;
          } else if (player.vy < 0 && player.y - player.vy >= plat.y + plat.height) {
            player.y = plat.y + plat.height;
            player.vy = 0;
          } else {
            // Horizontal resolution
            if (player.vx > 0) player.x = plat.x - player.width;
            if (player.vx < 0) player.x = plat.x + plat.width;
          }
        }

        // Wall logic (if platform has a wall, it's a vertical block)
        if (plat.hasWall) {
          const wallWidth = 10;
          const wallHeight = 40;
          const wallX = plat.x + plat.width / 2 - wallWidth / 2;
          const wallY = plat.y - wallHeight;
          
          if (player.x < wallX + wallWidth &&
              player.x + player.width > wallX &&
              player.y < wallY + wallHeight &&
              player.y + player.height > wallY) {
            if (player.vx > 0) player.x = wallX - player.width;
            if (player.vx < 0) player.x = wallX + wallWidth;
          }
        }
      });

      // Heart Collection
      heartsRef.current.forEach(heart => {
        if (!heart.collected) {
          if (player.x < heart.x + heart.width &&
              player.x + player.width > heart.x &&
              player.y < heart.y + heart.height &&
              player.y + player.height > heart.y) {
            heart.collected = true;
            heartsCollected++;
            if (heartsCollected === 5) {
              setTimeout(onComplete, 500);
            }
          }
        }
      });

      // Skulls Chasing
      skullsRef.current.forEach(skull => {
        const dx = player.x - skull.x;
        const dy = player.y - skull.y;
        const dist = Math.hypot(dx, dy);
        
        // Move towards player slowly
        if (dist > 5) {
          skull.x += (dx / dist) * 0.8;
          skull.y += (dy / dist) * 0.8;
        }

        // Shooting
        skull.shootTimer++;
        if (skull.shootTimer > 240) {
          skull.shootTimer = 0;
          const angle = Math.atan2(dy, dx);
          fireballsRef.current.push({
            x: skull.x + skull.width / 2,
            y: skull.y + skull.height / 2,
            width: 10,
            height: 10,
            vx: Math.cos(angle) * 4,
            vy: Math.sin(angle) * 4
          });
        }

        // Skull collision
        if (player.invulnFrames === 0 &&
            player.x < skull.x + skull.width &&
            player.x + player.width > skull.x &&
            player.y < skull.y + skull.height &&
            player.y + player.height > skull.y) {
          player.lives--;
          player.invulnFrames = 60;
          // Reset player position slightly
          player.x = 50;
          player.y = 400;
        }
      });

      // Fireballs
      fireballsRef.current = fireballsRef.current.filter(fb => {
        fb.x += fb.vx;
        fb.y += fb.vy;

        // Wall collision for fireballs
        let hitWall = false;
        platformsRef.current.forEach(plat => {
          if (plat.hasWall) {
            const wallWidth = 10;
            const wallHeight = 40;
            const wallX = plat.x + plat.width / 2 - wallWidth / 2;
            const wallY = plat.y - wallHeight;
            if (fb.x < wallX + wallWidth && fb.x + fb.width > wallX &&
                fb.y < wallY + wallHeight && fb.y + fb.height > wallY) {
              hitWall = true;
            }
          }
        });

        // Player collision
        if (!hitWall && player.invulnFrames === 0 &&
            player.x < fb.x + fb.width &&
            player.x + player.width > fb.x &&
            player.y < fb.y + fb.height &&
            player.y + player.height > fb.y) {
          player.lives--;
          player.invulnFrames = 60;
          return false;
        }

        return !hitWall && fb.x > 0 && fb.x < CANVAS_WIDTH && fb.y > 0 && fb.y < CANVAS_HEIGHT;
      });

      if (player.invulnFrames > 0) player.invulnFrames--;

      // Drawing
      ctx.clearRect(0, 0, CANVAS_WIDTH, CANVAS_HEIGHT);

      // Background
      ctx.fillStyle = '#181818';
      ctx.fillRect(0, 0, CANVAS_WIDTH, CANVAS_HEIGHT);

      // Platforms & Walls
      platformsRef.current.forEach(plat => {
        ctx.fillStyle = '#2a2a2a';
        ctx.fillRect(plat.x, plat.y, plat.width, plat.height);
        
        if (plat.hasWall) {
          ctx.fillStyle = '#3a3a3a';
          const wallWidth = 10;
          const wallHeight = 40;
          const wallX = plat.x + plat.width / 2 - wallWidth / 2;
          const wallY = plat.y - wallHeight;
          ctx.fillRect(wallX, wallY, wallWidth, wallHeight);
        }
      });

      // Hearts
      heartsRef.current.forEach(heart => {
        if (!heart.collected) {
          ctx.fillStyle = '#ef4444';
          ctx.beginPath();
          ctx.moveTo(heart.x + heart.width / 2, heart.y + heart.height / 5);
          ctx.bezierCurveTo(heart.x + heart.width / 2, heart.y, heart.x, heart.y, heart.x, heart.y + heart.height / 2);
          ctx.bezierCurveTo(heart.x, heart.y + heart.height * 0.8, heart.x + heart.width / 2, heart.y + heart.height, heart.x + heart.width / 2, heart.y + heart.height);
          ctx.bezierCurveTo(heart.x + heart.width / 2, heart.y + heart.height, heart.x + heart.width, heart.y + heart.height * 0.8, heart.x + heart.width, heart.y + heart.height / 2);
          ctx.bezierCurveTo(heart.x + heart.width, heart.y, heart.x + heart.width / 2, heart.y, heart.x + heart.width / 2, heart.y + heart.height / 5);
          ctx.fill();
        }
      });

      // Skulls
      skullsRef.current.forEach(skull => {
        ctx.fillStyle = '#f1f5f9';
        ctx.beginPath();
        ctx.arc(skull.x + skull.width / 2, skull.y + skull.height / 2, 12, 0, Math.PI * 2);
        ctx.fill();
        // Eyes
        ctx.fillStyle = '#ef4444';
        ctx.fillRect(skull.x + 8, skull.y + 10, 4, 4);
        ctx.fillRect(skull.x + 18, skull.y + 10, 4, 4);
      });

      // Fireballs
      fireballsRef.current.forEach(fb => {
        ctx.fillStyle = '#f97316';
        ctx.beginPath();
        ctx.arc(fb.x + fb.width / 2, fb.y + fb.height / 2, 5, 0, Math.PI * 2);
        ctx.fill();
      });

      // Player
      if (player.invulnFrames % 10 < 5) {
        ctx.fillStyle = '#00bf63';
        ctx.fillRect(player.x, player.y, player.width, player.height);
        ctx.strokeStyle = '#fff';
        ctx.strokeRect(player.x, player.y, player.width, player.height);
      }

      // HUD
      ctx.fillStyle = '#fff';
      ctx.font = 'bold 16px sans-serif';
      ctx.fillText(`Hearts: ${heartsCollected} / 5`, 20, 30);
      ctx.fillText(`Lives: ${player.lives}`, 20, 55);

      if (player.lives <= 0) {
        player.lives = 3;
        player.x = 50;
        player.y = 400;
        heartsRef.current.forEach(h => h.collected = false);
        heartsCollected = 0;
      }

      animationFrameId = requestAnimationFrame(update);
    };

    update();

    return () => {
      window.removeEventListener('keydown', handleKeyDown);
      window.removeEventListener('keyup', handleKeyUp);
      cancelAnimationFrame(animationFrameId);
    };
  }, [onComplete]);

  return (
    <div 
      ref={containerRef}
      className="bg-slate-900 rounded-3xl border-4 border-amber-400/30 overflow-hidden shadow-2xl focus:border-amber-400 transition-colors outline-none"
      tabIndex={0}
      onClick={() => containerRef.current?.focus()}
    >
      <canvas 
        ref={canvasRef} 
        width={CANVAS_WIDTH} 
        height={CANVAS_HEIGHT} 
        className="max-w-full h-auto"
      />
    </div>
  );
}
