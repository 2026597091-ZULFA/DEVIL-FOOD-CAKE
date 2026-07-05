import React, { useRef, useEffect, useState } from 'react';
import { FallingItem, Particle, ScoreNotification } from '../types';
import { ALL_INGREDIENTS, CORRECT_INGREDIENTS, INCORRECT_INGREDIENTS } from '../data/ingredients';
import { sound } from '../utils/soundHelper';
import { Volume2, VolumeX, Keyboard, Zap } from 'lucide-react';

interface GameBoardProps {
  onScoreChange: (score: number) => void;
  onItemProcessed: (name: string, type: 'correct' | 'incorrect', status: 'caught' | 'missed') => void;
  onGameComplete: (results: {
    finalScore: number;
    correctCaught: number;
    incorrectCaught: number;
  }) => void;
  isPaused: boolean;
}

const LOGICAL_WIDTH = 800;
const LOGICAL_HEIGHT = 600;

export default function GameBoard({
  onScoreChange,
  onItemProcessed,
  onGameComplete,
  isPaused
}: GameBoardProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);

  // Sound state
  const [isMuted, setIsMuted] = useState(sound.getMuted());

  // Game internal variables (stored in refs to avoid React re-render lags during 60FPS loop)
  const scoreRef = useRef(0);
  const timeLeftRef = useRef(60); // 60 seconds
  const correctCaughtCountRef = useRef(0);
  const incorrectCaughtCountRef = useRef(0);

  // Active items
  const itemsRef = useRef<FallingItem[]>([]);
  const particlesRef = useRef<Particle[]>([]);
  const notificationsRef = useRef<ScoreNotification[]>([]);

  // Baker position & target
  const bakerRef = useRef({
    x: LOGICAL_WIDTH / 2,
    y: LOGICAL_HEIGHT - 100,
    width: 135,
    height: 100,
    targetX: LOGICAL_WIDTH / 2,
    speed: 16
  });

  // Track spawn intervals and total spawns
  const totalSpawnsRef = useRef(0);
  const maxSpawns = 20;
  const lastSpawnTimeRef = useRef(0);
  const spawnInterval = 1800; // ms (spawn every 1.8 seconds for dynamic rapid gameplay)
  const gameActiveRef = useRef(true);
  const gameStartTimeRef = useRef(Date.now());

  // Controls state
  const keysPressedRef = useRef<{ [key: string]: boolean }>({});

  // Touch control handlers for buttons
  const leftButtonActiveRef = useRef(false);
  const rightButtonActiveRef = useRef(false);

  // List of items remaining to spawn (randomized deck)
  const spawnDeckRef = useRef<typeof ALL_INGREDIENTS>([]);

  // Sound toggler
  const toggleMute = () => {
    const nextMuted = !isMuted;
    sound.setMute(nextMuted);
    setIsMuted(nextMuted);
  };

  // Build randomized deck of 20 ingredients (balanced: 11 correct, 9 incorrect)
  const buildSpawnDeck = () => {
    // We need exactly 20 falling items
    // Let's take all 11 correct ingredients, and shuffle + select 9 incorrect ones to make 20 items.
    const correct = [...CORRECT_INGREDIENTS];
    const incorrectShuffled = [...INCORRECT_INGREDIENTS].sort(() => Math.random() - 0.5);
    const selectedIncorrect = incorrectShuffled.slice(0, 9);
    
    const deck = [...correct, ...selectedIncorrect];
    // Shuffle the final 20
    return deck.sort(() => Math.random() - 0.5);
  };

  // Initialize game deck & start time
  useEffect(() => {
    spawnDeckRef.current = buildSpawnDeck();
    gameStartTimeRef.current = Date.now();
    sound.resume();
  }, []);

  // Set up resize observer to scale the canvas responsively
  useEffect(() => {
    const container = containerRef.current;
    const canvas = canvasRef.current;
    if (!container || !canvas) return;

    let resizeTimer: NodeJS.Timeout;

    const handleResize = (entries: ResizeObserverEntry[]) => {
      // Debounce slightly to prevent flicker on rapid sizing
      clearTimeout(resizeTimer);
      resizeTimer = setTimeout(() => {
        for (let entry of entries) {
          const { width, height } = entry.contentRect;
          // Maintain logical 4:3 aspect ratio
          let targetWidth = width;
          let targetHeight = (width * 3) / 4;

          // If height is too tall, scale down based on height
          if (targetHeight > height) {
            targetHeight = height;
            targetWidth = (height * 4) / 3;
          }

          canvas.width = targetWidth * window.devicePixelRatio;
          canvas.height = targetHeight * window.devicePixelRatio;
          canvas.style.width = `${targetWidth}px`;
          canvas.style.height = `${targetHeight}px`;
        }
      }, 50);
    };

    const observer = new ResizeObserver(handleResize);
    observer.observe(container);

    return () => {
      observer.disconnect();
      clearTimeout(resizeTimer);
    };
  }, []);

  // Listen to keyboard inputs
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      keysPressedRef.current[e.key] = true;
      // Prevent browser scroll with arrow keys
      if (['ArrowLeft', 'ArrowRight', ' '].includes(e.key)) {
        e.preventDefault();
      }
    };

    const handleKeyUp = (e: KeyboardEvent) => {
      keysPressedRef.current[e.key] = false;
    };

    window.addEventListener('keydown', handleKeyDown);
    window.addEventListener('keyup', handleKeyUp);

    return () => {
      window.removeEventListener('keydown', handleKeyDown);
      window.removeEventListener('keyup', handleKeyUp);
    };
  }, []);

  // Trigger sound context resume on any user interaction in the game container
  const handleInteraction = () => {
    sound.resume();
  };

  // Touch/Mouse input inside the canvas for tap-to-move
  const handleCanvasInteraction = (clientX: number) => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const rect = canvas.getBoundingClientRect();
    const relativeX = clientX - rect.left;
    const canvasLogicalX = (relativeX / rect.width) * LOGICAL_WIDTH;

    // Set baker target position smoothly
    bakerRef.current.targetX = Math.max(
      bakerRef.current.width / 2,
      Math.min(LOGICAL_WIDTH - bakerRef.current.width / 2, canvasLogicalX)
    );
  };

  // Touch and click handlers
  const onCanvasTouchStart = (e: React.TouchEvent<HTMLCanvasElement>) => {
    handleInteraction();
    if (e.touches.length > 0) {
      handleCanvasInteraction(e.touches[0].clientX);
    }
  };

  const onCanvasTouchMove = (e: React.TouchEvent<HTMLCanvasElement>) => {
    if (e.touches.length > 0) {
      handleCanvasInteraction(e.touches[0].clientX);
    }
  };

  const onCanvasMouseDown = (e: React.MouseEvent<HTMLCanvasElement>) => {
    handleInteraction();
    handleCanvasInteraction(e.clientX);
  };

  // Main Game Loop Effect
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let animationFrameId: number;
    let lastTime = performance.now();

    const spawnItem = () => {
      if (totalSpawnsRef.current >= maxSpawns) return;

      const ingredient = spawnDeckRef.current[totalSpawnsRef.current];
      if (!ingredient) return;

      totalSpawnsRef.current += 1;

      // Randomize spawning lane (divide screen into 5 lanes)
      const laneWidth = LOGICAL_WIDTH / 6;
      const lane = Math.floor(Math.random() * 5) + 1; // Lanes 1 to 5
      const randomX = lane * laneWidth;

      // Varied speed to keep it challenging and rapid
      const baseSpeed = 4.8;
      const speedRandomizer = Math.random() * 1.5;
      const speed = baseSpeed + speedRandomizer;

      const newItem: FallingItem = {
        id: Date.now() + Math.random(),
        name: ingredient.name,
        type: ingredient.type,
        emoji: ingredient.emoji,
        color: ingredient.color,
        x: randomX,
        y: -50,
        speed: speed,
        width: 80, // Size of ingredient card
        height: 80,
        angle: Math.random() * Math.PI * 2,
        spinSpeed: (Math.random() - 0.5) * 0.05
      };

      itemsRef.current.push(newItem);
    };

    // Main update/render tick
    const tick = (now: number) => {
      if (isPaused || !gameActiveRef.current) {
        lastTime = now;
        animationFrameId = requestAnimationFrame(tick);
        return;
      }

      const deltaTime = now - lastTime;
      lastTime = now;

      // 1. Countdown timer update (runs every second)
      const elapsedSeconds = Math.floor((now - gameStartTimeRef.current) / 1000);
      const nextTimeLeft = Math.max(0, 60 - elapsedSeconds);
      if (nextTimeLeft !== timeLeftRef.current) {
        timeLeftRef.current = nextTimeLeft;
        if (timeLeftRef.current === 0) {
          // Time's up! End game
          endGame();
        }
      }

      // 2. Spawn logic
      if (totalSpawnsRef.current < maxSpawns && now - lastSpawnTimeRef.current > spawnInterval) {
        spawnItem();
        lastSpawnTimeRef.current = now;
      }

      // 3. Move Baker based on inputs
      const baker = bakerRef.current;
      let dx = 0;

      // Keyboard input
      if (keysPressedRef.current['ArrowLeft'] || keysPressedRef.current['a'] || keysPressedRef.current['A']) {
        dx = -baker.speed;
        baker.targetX = baker.x + dx; // Sync target with direct moving
      } else if (keysPressedRef.current['ArrowRight'] || keysPressedRef.current['d'] || keysPressedRef.current['D']) {
        dx = baker.speed;
        baker.targetX = baker.x + dx; // Sync target with direct moving
      }

      // Touch Button inputs
      if (leftButtonActiveRef.current) {
        dx = -baker.speed;
        baker.targetX = baker.x + dx;
      } else if (rightButtonActiveRef.current) {
        dx = baker.speed;
        baker.targetX = baker.x + dx;
      }

      // Apply physics / smooth sliding towards target position (drag/touch control)
      if (dx !== 0) {
        baker.x += dx;
      } else {
        // Slide smoothly to targetX
        const targetDiff = baker.targetX - baker.x;
        if (Math.abs(targetDiff) > 1) {
          baker.x += targetDiff * 0.25; // 25% dampening slide
        } else {
          baker.x = baker.targetX;
        }
      }

      // Constrain baker to logical coordinates
      baker.x = Math.max(baker.width / 2, Math.min(LOGICAL_WIDTH - baker.width / 2, baker.x));

      // 4. Update Falling Items
      const items = itemsRef.current;
      const particles = particlesRef.current;
      const notifications = notificationsRef.current;

      for (let i = items.length - 1; i >= 0; i--) {
        const item = items[i];
        item.y += item.speed;
        item.angle += item.spinSpeed;

        // Collision Check (Catcher lip coordinates)
        const bowlTopY = baker.y + 15; // Upper region of the bowl
        const bowlLeftX = baker.x - 65;
        const bowlRightX = baker.x + 65;

        const collided = 
          item.y + item.height / 2 >= bowlTopY && 
          item.y - item.height / 2 <= bowlTopY + 20 &&
          item.x >= bowlLeftX && 
          item.x <= bowlRightX;

        if (collided) {
          // Caught!
          if (item.type === 'correct') {
            scoreRef.current += 10;
            correctCaughtCountRef.current += 1;
            sound.playCorrect();
            onScoreChange(scoreRef.current);
            onItemProcessed(item.name, item.type, 'caught');

            // Emerald/gold stars burst
            createExplosion(item.x, item.y, item.color, 14, '★');
            createExplosion(item.x, item.y, '#10B981', 10);

            // Pop score notification
            notifications.push({
              id: Math.random(),
              x: item.x,
              y: item.y - 10,
              text: '+10',
              color: '#10B981',
              alpha: 1.0
            });
          } else {
            scoreRef.current = Math.max(0, scoreRef.current - 5); // Avoid negative scoring
            incorrectCaughtCountRef.current += 1;
            sound.playIncorrect();
            onScoreChange(scoreRef.current);
            onItemProcessed(item.name, item.type, 'caught');

            // Dark/Rose smoke burst
            createExplosion(item.x, item.y, '#EF4444', 12, '💥');
            createExplosion(item.x, item.y, '#881337', 8);

            // Pop score notification
            notifications.push({
              id: Math.random(),
              x: item.x,
              y: item.y - 10,
              text: '-5',
              color: '#EF4444',
              alpha: 1.0
            });
          }

          items.splice(i, 1);
          checkGameCompletion();
          continue;
        }

        // Missed (Fell off bottom)
        if (item.y - item.height > LOGICAL_HEIGHT) {
          onItemProcessed(item.name, item.type, 'missed');
          // Just remove and count
          items.splice(i, 1);
          checkGameCompletion();
        }
      }

      // 5. Update Particles
      for (let i = particles.length - 1; i >= 0; i--) {
        const p = particles[i];
        p.x += p.vx;
        p.y += p.vy;
        p.vy += 0.15; // small gravity
        p.life -= deltaTime;
        p.alpha = Math.max(0, p.life / p.maxLife);

        if (p.life <= 0) {
          particles.splice(i, 1);
        }
      }

      // 6. Update Notifications
      for (let i = notifications.length - 1; i >= 0; i--) {
        const n = notifications[i];
        n.y -= 1.2; // float up
        n.alpha -= 0.02; // fade out
        if (n.alpha <= 0) {
          notifications.splice(i, 1);
        }
      }

      // 7. Render Everything
      draw(ctx);

      animationFrameId = requestAnimationFrame(tick);
    };

    const createExplosion = (x: number, y: number, color: string, count: number, emoji?: string) => {
      for (let i = 0; i < count; i++) {
        const angle = Math.random() * Math.PI * 2;
        const speed = 2 + Math.random() * 5;
        const maxLife = 400 + Math.random() * 400;
        particlesRef.current.push({
          x,
          y,
          vx: Math.cos(angle) * speed,
          vy: Math.sin(angle) * speed - 1, // slight upward bias
          color,
          size: emoji ? 18 : 3 + Math.random() * 5,
          alpha: 1.0,
          life: maxLife,
          maxLife,
          emoji
        });
      }
    };

    const checkGameCompletion = () => {
      // Check if all 20 ingredients have fallen and either caught or missed
      if (totalSpawnsRef.current >= maxSpawns && itemsRef.current.length === 0) {
        endGame();
      }
    };

    const endGame = () => {
      if (!gameActiveRef.current) return;
      gameActiveRef.current = false;

      // Trigger win or lose sound based on target threshold of 70
      const isWin = scoreRef.current >= 70;
      if (isWin) {
        sound.playWin();
      } else {
        sound.playLose();
      }

      // Send stats to parent component
      onGameComplete({
        finalScore: scoreRef.current,
        correctCaught: correctCaughtCountRef.current,
        incorrectCaught: incorrectCaughtCountRef.current
      });
    };

    // Draw frame
    const draw = (context: CanvasRenderingContext2D) => {
      // Scale canvas context to physical bounds
      const devicePixelRatio = window.devicePixelRatio || 1;
      const physicalWidth = canvas.width;
      const physicalHeight = canvas.height;

      context.clearRect(0, 0, physicalWidth, physicalHeight);

      context.save();
      context.scale(physicalWidth / LOGICAL_WIDTH, physicalHeight / LOGICAL_HEIGHT);

      // A. Draw Bakery Themed Background (Cute tile/baking pattern)
      drawBakeryBackground(context);

      // B. Draw Active Falling Items
      itemsRef.current.forEach(item => {
        drawIngredientCard(context, item);
      });

      // C. Draw Particles
      particlesRef.current.forEach(p => {
        context.save();
        context.globalAlpha = p.alpha;
        if (p.emoji) {
          context.font = `${p.size}px sans-serif`;
          context.fillText(p.emoji, p.x - p.size / 2, p.y + p.size / 2);
        } else {
          context.fillStyle = p.color;
          context.beginPath();
          context.arc(p.x, p.y, p.size, 0, Math.PI * 2);
          context.fill();
        }
        context.restore();
      });

      // D. Draw Floating Score Notifications
      notificationsRef.current.forEach(n => {
        context.save();
        context.globalAlpha = n.alpha;
        context.fillStyle = n.color;
        context.shadowColor = 'rgba(0,0,0,0.3)';
        context.shadowBlur = 4;
        context.font = 'bold 24px "Fredoka", sans-serif';
        context.textAlign = 'center';
        context.fillText(n.text, n.x, n.y);
        context.restore();
      });

      // E. Draw Baker character at bottom
      drawBaker(context, bakerRef.current);

      context.restore();
    };

    const drawBakeryBackground = (c: CanvasRenderingContext2D) => {
      // 1. Solid Warm Pastel Peach/Cream Gradient Background
      const grad = c.createLinearGradient(0, 0, 0, LOGICAL_HEIGHT);
      grad.addColorStop(0, '#FFFBEB'); // Warm amber-50
      grad.addColorStop(1, '#FEF3C7'); // Soft amber-100
      c.fillStyle = grad;
      c.fillRect(0, 0, LOGICAL_WIDTH, LOGICAL_HEIGHT);

      // 2. Draw Cute Pastel Chevrons or Waves as Bakery Wallpaper
      c.save();
      c.strokeStyle = '#FDE68A'; // lighter amber border
      c.lineWidth = 4;
      c.globalAlpha = 0.45;
      for (let y = 30; y < LOGICAL_HEIGHT - 120; y += 60) {
        c.beginPath();
        for (let x = -20; x < LOGICAL_WIDTH + 40; x += 40) {
          c.lineTo(x, y + (x % 80 === 0 ? 15 : -15));
        }
        c.stroke();
      }
      c.restore();

      // 3. Draw a wooden table/counter at the very bottom
      c.save();
      const woodGrad = c.createLinearGradient(0, LOGICAL_HEIGHT - 35, 0, LOGICAL_HEIGHT);
      woodGrad.addColorStop(0, '#B45309'); // rich brown
      woodGrad.addColorStop(1, '#78350F'); // deep espresso brown
      c.fillStyle = woodGrad;
      c.fillRect(0, LOGICAL_HEIGHT - 35, LOGICAL_WIDTH, 35);

      // Highlight on edge of counter
      c.fillStyle = '#D97706';
      c.fillRect(0, LOGICAL_HEIGHT - 35, LOGICAL_WIDTH, 5);
      c.restore();
    };

    const drawIngredientCard = (c: CanvasRenderingContext2D, item: FallingItem) => {
      c.save();
      c.translate(item.x, item.y);
      c.rotate(item.angle);

      // Drop Shadow
      c.shadowColor = 'rgba(120, 53, 15, 0.25)';
      c.shadowBlur = 8;
      c.shadowOffsetY = 4;

      // Outer Card Circle / Rounded Pill Container
      c.beginPath();
      c.arc(0, 0, 36, 0, Math.PI * 2);
      c.fillStyle = '#FFFFFF';
      c.fill();

      // High Contrast Border matching item type
      c.lineWidth = 3;
      c.strokeStyle = item.type === 'correct' ? '#10B981' : '#F43F5E'; // Emerald or Rose
      c.stroke();

      // Draw Emoji in Center
      c.shadowColor = 'transparent';
      c.font = '32px sans-serif';
      c.textAlign = 'center';
      c.textBaseline = 'middle';
      c.fillText(item.emoji, 0, -2);

      // Draw Large Label under Card
      c.restore();

      c.save();
      c.translate(item.x, item.y);
      c.fillStyle = '#451A03'; // deep chocolate brown
      c.font = 'bold 12px "Inter", sans-serif';
      c.textAlign = 'center';
      
      // Draw background pill for label to maximize high contrast accessibility
      const labelText = item.name.toUpperCase();
      const metrics = c.measureText(labelText);
      const labelWidth = Math.max(metrics.width + 12, 60);

      c.beginPath();
      c.roundRect(-labelWidth / 2, 42, labelWidth, 20, 8);
      c.fillStyle = 'rgba(254, 243, 199, 0.95)'; // cream background
      c.fill();
      c.lineWidth = 1.5;
      c.strokeStyle = '#D97706'; // gold outline
      c.stroke();

      c.fillStyle = '#451A03';
      c.fillText(labelText, 0, 56);

      c.restore();
    };

    const drawBaker = (c: CanvasRenderingContext2D, b: typeof bakerRef.current) => {
      c.save();
      c.translate(b.x, b.y);

      // Baker body/apron (Cute red or brown striped fabric)
      c.beginPath();
      c.moveTo(-35, b.height);
      c.lineTo(-25, b.height - 55);
      c.quadraticCurveTo(0, b.height - 65, 25, b.height - 55);
      c.lineTo(35, b.height);
      c.closePath();
      c.fillStyle = '#92400E'; // Amber-800
      c.fill();

      // Drawing cute apron stripes
      c.save();
      c.clip();
      c.strokeStyle = '#FCD34D'; // warm amber stripes
      c.lineWidth = 3;
      for (let i = -50; i <= 50; i += 12) {
        c.beginPath();
        c.moveTo(i, b.height - 65);
        c.lineTo(i - 10, b.height);
        c.stroke();
      }
      c.restore();

      // Baker Head
      c.beginPath();
      c.arc(0, b.height - 65, 18, 0, Math.PI * 2);
      c.fillStyle = '#FED7AA'; // Peach skin tone
      c.fill();

      // Cheerful Eyes
      c.fillStyle = '#3F1A04';
      c.beginPath();
      c.arc(-6, b.height - 68, 2.5, 0, Math.PI * 2);
      c.arc(6, b.height - 68, 2.5, 0, Math.PI * 2);
      c.fill();

      // Rosy Cheeks
      c.fillStyle = '#F472B6';
      c.globalAlpha = 0.5;
      c.beginPath();
      c.arc(-11, b.height - 64, 3.5, 0, Math.PI * 2);
      c.arc(11, b.height - 64, 3.5, 0, Math.PI * 2);
      c.fill();
      c.globalAlpha = 1.0;

      // Smiling mouth
      c.strokeStyle = '#3F1A04';
      c.lineWidth = 2;
      c.beginPath();
      c.arc(0, b.height - 64, 5, 0, Math.PI);
      c.stroke();

      // Baker Chef Hat (Fluffy White)
      c.fillStyle = '#FFFFFF';
      c.strokeStyle = '#D1D5DB';
      c.lineWidth = 1.5;

      // Base band
      c.beginPath();
      c.roundRect(-16, b.height - 89, 32, 8, 3);
      c.fill();
      c.stroke();

      // Overlapping fluffy circles
      c.beginPath();
      c.arc(-11, b.height - 99, 10, 0, Math.PI * 2);
      c.arc(11, b.height - 99, 10, 0, Math.PI * 2);
      c.arc(0, b.height - 106, 13, 0, Math.PI * 2);
      c.fill();
      c.stroke();

      // Hands holding the large metal mixing bowl
      // Draw arms reaching forward
      c.strokeStyle = '#FED7AA';
      c.lineWidth = 8;
      c.lineCap = 'round';
      
      c.beginPath();
      c.moveTo(-25, b.height - 40);
      c.lineTo(-45, b.height - 20); // Left hand
      c.moveTo(25, b.height - 40);
      c.lineTo(45, b.height - 20); // Right hand
      c.stroke();

      // GIANT MIXING BOWL (the catch target)
      // Shiny stainless steel gradient
      const bowlGrad = c.createLinearGradient(-65, b.height - 25, 65, b.height + 5);
      bowlGrad.addColorStop(0, '#9CA3AF'); // gray-400
      bowlGrad.addColorStop(0.3, '#F3F4F6'); // bright silver highlight
      bowlGrad.addColorStop(0.7, '#D1D5DB'); // gray-300
      bowlGrad.addColorStop(1, '#4B5563'); // gray-600

      c.shadowColor = 'rgba(0, 0, 0, 0.15)';
      c.shadowBlur = 6;
      c.shadowOffsetY = 3;

      c.beginPath();
      c.arc(0, b.height - 25, 65, 0, Math.PI, false); // Half-circle bowl
      c.closePath();
      c.fillStyle = bowlGrad;
      c.fill();

      // Gold lip trim
      c.shadowColor = 'transparent';
      c.strokeStyle = '#F59E0B'; // Amber-500 gold
      c.lineWidth = 3.5;
      c.beginPath();
      c.moveTo(-67, b.height - 25);
      c.lineTo(67, b.height - 25);
      c.stroke();

      c.restore();
    };

    // Begin looping
    animationFrameId = requestAnimationFrame(tick);

    return () => {
      cancelAnimationFrame(animationFrameId);
    };
  }, [isPaused, onScoreChange, onItemProcessed, onGameComplete]);

  return (
    <div 
      ref={containerRef} 
      onClick={handleInteraction}
      className="relative w-full h-[54vh] md:h-[62vh] rounded-[36px] border-8 border-[#8B4513] bg-[#FFFBEB] shadow-2xl overflow-hidden select-none flex flex-col items-center justify-center"
    >
      {/* HUD overlay inside the canvas container */}
      <div className="absolute top-4 left-4 right-4 z-10 flex items-center justify-between pointer-events-none">
        {/* Score Display in Vibrant Palette */}
        <div className="bg-[#8B4513] text-white px-4 py-2.5 rounded-2xl flex items-center gap-2 shadow-lg border-2 border-[#5D2E0D] font-display text-sm sm:text-base tracking-wider font-black uppercase">
          <Zap className="w-5 h-5 text-amber-300 fill-amber-300 animate-pulse" />
          <span>SCORE: <span className="text-amber-300">{scoreRef.current}</span></span>
        </div>

        {/* Timer Display in Vibrant Palette */}
        <div className={`px-4 py-2.5 rounded-2xl flex items-center gap-2 shadow-lg border-2 font-display text-sm sm:text-base tracking-wider font-black uppercase ${
          timeLeftRef.current <= 15 
            ? 'bg-rose-800 text-white border-rose-500 animate-pulse' 
            : 'bg-[#8B4513] text-white border-[#5D2E0D]'
        }`}>
          <span className="text-sm">⏱️</span>
          <span>TIME: <span className={timeLeftRef.current <= 15 ? 'text-rose-300 font-black' : 'text-amber-300'}>{timeLeftRef.current}s</span></span>
        </div>

        {/* Mute and Controls hints */}
        <div className="flex gap-2 pointer-events-auto">
          <button
            onClick={toggleMute}
            className="p-2.5 bg-[#8B4513] hover:bg-[#5D2E0D] text-white rounded-2xl border-2 border-[#5D2E0D] shadow-lg transition-all active:scale-95 cursor-pointer"
            title={isMuted ? "Unmute" : "Mute"}
          >
            {isMuted ? <VolumeX className="w-4 h-4 text-rose-400" /> : <Volume2 className="w-4 h-4 text-emerald-400" />}
          </button>
        </div>
      </div>

      {/* Actual Canvas */}
      <canvas
        ref={canvasRef}
        onTouchStart={onCanvasTouchStart}
        onTouchMove={onCanvasTouchMove}
        onMouseDown={onCanvasMouseDown}
        className="block cursor-pointer bg-[#FFFBEB] touch-none rounded-2xl"
      />

      {/* Invisible/overlay Touch control zone for mobile buttons (always visible on mobile view) */}
      <div className="absolute bottom-4 left-4 right-4 z-20 flex justify-between gap-4 pointer-events-none md:hidden">
        <button
          onTouchStart={() => { handleInteraction(); leftButtonActiveRef.current = true; }}
          onTouchEnd={() => { leftButtonActiveRef.current = false; }}
          onMouseDown={() => { handleInteraction(); leftButtonActiveRef.current = true; }}
          onMouseUp={() => { leftButtonActiveRef.current = false; }}
          className="w-20 h-14 bg-[#8B4513]/90 hover:bg-[#8B4513] text-white font-display text-xl font-black border-4 border-[#5D2E0D] rounded-2xl flex items-center justify-center shadow-2xl active:scale-95 transition-transform pointer-events-auto select-none"
        >
          ◀
        </button>
        <button
          onTouchStart={() => { handleInteraction(); rightButtonActiveRef.current = true; }}
          onTouchEnd={() => { rightButtonActiveRef.current = false; }}
          onMouseDown={() => { handleInteraction(); rightButtonActiveRef.current = true; }}
          onMouseUp={() => { rightButtonActiveRef.current = false; }}
          className="w-20 h-14 bg-[#8B4513]/90 hover:bg-[#8B4513] text-white font-display text-xl font-black border-4 border-[#5D2E0D] rounded-2xl flex items-center justify-center shadow-2xl active:scale-95 transition-transform pointer-events-auto select-none"
        >
          ▶
        </button>
      </div>

      {/* Desktop Controls overlay guide */}
      <div className="absolute bottom-3 left-1/2 -translate-x-1/2 hidden md:flex items-center gap-1.5 px-4 py-1.5 bg-[#8B4513]/90 text-white text-xs font-bold rounded-full pointer-events-none select-none border-2 border-[#5D2E0D]">
        <Keyboard className="w-3.5 h-3.5 text-amber-300" />
        <span>Use <span className="font-extrabold text-white bg-[#5D2E0D] px-1.5 py-0.5 rounded border border-amber-600">◀ ArrowKeys</span> or click lanes to move baker</span>
      </div>
    </div>
  );
}
