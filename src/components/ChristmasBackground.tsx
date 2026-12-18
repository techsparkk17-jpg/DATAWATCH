import React, { useEffect, useRef } from 'react';

interface ChristmasBackgroundProps {
  enabled?: boolean;
}

interface Snowflake {
  x: number;
  y: number;
  radius: number;
  speedY: number;
  driftAmp: number;
  driftFreq: number;
  phase: number;
  rotation: number;
  rotSpeed: number;
  opacity: number;
  layer: 0 | 1 | 2;
}

interface HolidaySparkle {
  x: number;
  y: number;
  radius: number;
  phase: number;
  speed: number;
  color: string;
}

const SPARKLE_COLORS = [
  '251, 191, 36', // Warm gold
  '52, 211, 153', // Pine emerald
  '248, 113, 113', // Festive crimson
  '186, 230, 253', // Ice blue
];

function drawCrystalSnowflake(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  radius: number,
  rotation: number,
  opacity: number
) {
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(rotation);
  ctx.strokeStyle = `rgba(224, 242, 254, ${opacity})`;
  ctx.lineWidth = Math.max(1, radius * 0.14);
  ctx.lineCap = 'round';

  for (let i = 0; i < 6; i++) {
    ctx.save();
    ctx.rotate((i * Math.PI) / 3);

    // Main crystal arm
    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.lineTo(0, -radius);
    ctx.stroke();

    // Fine outer chevron branches
    const b1 = radius * 0.56;
    const len1 = radius * 0.34;
    ctx.beginPath();
    ctx.moveTo(0, -b1);
    ctx.lineTo(-len1 * 0.65, -b1 - len1 * 0.65);
    ctx.moveTo(0, -b1);
    ctx.lineTo(len1 * 0.65, -b1 - len1 * 0.65);
    ctx.stroke();

    ctx.restore();
  }

  ctx.restore();
}

export const ChristmasBackground: React.FC<ChristmasBackgroundProps> = ({ enabled = true }) => {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => {
    if (!enabled) return;

    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let animationFrameId = 0;
    let width = window.innerWidth;
    let height = window.innerHeight;
    let dpr = Math.min(window.devicePixelRatio || 1, 2);

    const createFlake = (randomY: boolean): Snowflake => {
      const roll = Math.random();
      const layer: 0 | 1 | 2 = roll < 0.5 ? 0 : roll < 0.82 ? 1 : 2;

      return {
        x: Math.random() * width,
        y: randomY ? Math.random() * height : -18 - Math.random() * 60,
        radius: layer === 0 ? 1.2 + Math.random() * 1.1 : layer === 1 ? 2.4 + Math.random() * 1.6 : 5.5 + Math.random() * 4.5,
        speedY: layer === 0 ? 24 + Math.random() * 18 : layer === 1 ? 42 + Math.random() * 24 : 58 + Math.random() * 28,
        driftAmp: layer === 0 ? 10 : layer === 1 ? 18 : 26,
        driftFreq: 0.4 + Math.random() * 0.7,
        phase: Math.random() * Math.PI * 2,
        rotation: Math.random() * Math.PI * 2,
        rotSpeed: (Math.random() - 0.5) * 0.9,
        opacity: layer === 0 ? 0.28 + Math.random() * 0.18 : layer === 1 ? 0.52 + Math.random() * 0.25 : 0.65 + Math.random() * 0.25,
        layer,
      };
    };

    let flakes: Snowflake[] = [];
    let sparkles: HolidaySparkle[] = [];

    const initScene = () => {
      width = window.innerWidth;
      height = window.innerHeight;
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = Math.floor(width * dpr);
      canvas.height = Math.floor(height * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

      const flakeCount = Math.min(220, Math.max(110, Math.floor((width * height) / 7200)));
      flakes = Array.from({ length: flakeCount }, () => createFlake(true));

      const sparkleCount = Math.min(36, Math.max(16, Math.floor(width / 48)));
      sparkles = Array.from({ length: sparkleCount }, (_, idx) => ({
        x: Math.random() * width,
        y: 12 + Math.random() * Math.min(220, height * 0.28),
        radius: 1.5 + Math.random() * 2,
        phase: Math.random() * Math.PI * 2,
        speed: 1.2 + Math.random() * 1.8,
        color: SPARKLE_COLORS[idx % SPARKLE_COLORS.length],
      }));
    };

    initScene();
    window.addEventListener('resize', initScene);

    let lastTime = performance.now();
    let elapsed = 0;

    const render = (now: number) => {
      const dt = Math.min(0.05, (now - lastTime) / 1000);
      lastTime = now;
      elapsed += dt;

      ctx.clearRect(0, 0, width, height);

      // 1. Subtle holiday twinkle lights in upper canopy
      for (let i = 0; i < sparkles.length; i++) {
        const s = sparkles[i];
        const alpha = 0.12 + (0.35 * (0.5 + 0.5 * Math.sin(elapsed * s.speed + s.phase)));
        const glow = ctx.createRadialGradient(s.x, s.y, 0, s.x, s.y, s.radius * 4.5);
        glow.addColorStop(0, `rgba(${s.color}, ${alpha})`);
        glow.addColorStop(1, `rgba(${s.color}, 0)`);
        ctx.fillStyle = glow;
        ctx.beginPath();
        ctx.arc(s.x, s.y, s.radius * 4.5, 0, Math.PI * 2);
        ctx.fill();
      }

      // 2. Gentle winter breeze + multi-layer snowfall
      const breezeOffset = Math.sin(elapsed * 0.25) * 14;

      for (let i = 0; i < flakes.length; i++) {
        const f = flakes[i];
        f.y += f.speedY * dt;
        const swayX = Math.sin(elapsed * f.driftFreq + f.phase) * f.driftAmp * dt;
        f.x += swayX + breezeOffset * (f.layer === 0 ? 0.35 : f.layer === 1 ? 0.65 : 1) * dt;
        f.rotation += f.rotSpeed * dt;

        // Horizontal wrap
        if (f.x < -20) f.x = width + 20;
        if (f.x > width + 20) f.x = -20;

        if (f.layer === 2) {
          drawCrystalSnowflake(ctx, f.x, f.y, f.radius, f.rotation, f.opacity);
        } else if (f.layer === 1) {
          const glow = ctx.createRadialGradient(f.x, f.y, 0, f.x, f.y, f.radius * 2.1);
          glow.addColorStop(0, `rgba(240, 249, 255, ${f.opacity})`);
          glow.addColorStop(0.5, `rgba(186, 230, 253, ${f.opacity * 0.45})`);
          glow.addColorStop(1, 'rgba(186, 230, 253, 0)');
          ctx.fillStyle = glow;
          ctx.beginPath();
          ctx.arc(f.x, f.y, f.radius * 2.1, 0, Math.PI * 2);
          ctx.fill();
        } else {
          ctx.fillStyle = `rgba(226, 232, 240, ${f.opacity})`;
          ctx.beginPath();
          ctx.arc(f.x, f.y, f.radius, 0, Math.PI * 2);
          ctx.fill();
        }

        // Recycle at bottom
        if (f.y - f.radius > height + 16) {
          flakes[i] = createFlake(false);
        }
      }

      animationFrameId = requestAnimationFrame(render);
    };

    animationFrameId = requestAnimationFrame(render);

    return () => {
      cancelAnimationFrame(animationFrameId);
      window.removeEventListener('resize', initScene);
    };
  }, [enabled]);

  if (!enabled) {
    return null;
  }

  return (
    <div
      aria-hidden="true"
      className="fixed inset-0 z-0 pointer-events-none overflow-hidden select-none"
    >
      {/* Subtle winter night sky aurora wash */}
      <div className="absolute inset-x-0 top-0 h-60 bg-gradient-to-b from-[#0E1E32]/65 via-[#0B1424]/30 to-transparent" />
      <canvas ref={canvasRef} className="block w-full h-full" />
      {/* Soft bottom frost horizon glow */}
      <div className="absolute inset-x-0 bottom-0 h-10 bg-gradient-to-t from-[#BAE6FD]/8 to-transparent" />
    </div>
  );
};
