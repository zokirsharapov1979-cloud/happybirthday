import {useEffect, useRef} from 'react';
import {createBurstPieces, type ConfettiPieceSpec} from '../utils/cardLogic';

interface ConfettiCanvasProps {
  burstKey: number;
  origin?: {xRatio: number; yRatio: number};
}

export function ConfettiCanvas({burstKey, origin = {xRatio: 0.5, yRatio: 0.45}}: ConfettiCanvasProps) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const particlesRef = useRef<ConfettiPieceSpec[]>([]);
  const rafRef = useRef<number | null>(null);

  useEffect(() => {
    if (burstKey <= 0) {
      return;
    }
    const prefersReduced = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
    if (prefersReduced) {
      return;
    }

    const canvas = canvasRef.current;
    if (!canvas) {
      return;
    }
    const ctx = canvas.getContext('2d');
    if (!ctx) {
      return;
    }

    const resize = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = Math.floor(window.innerWidth * dpr);
      canvas.height = Math.floor(window.innerHeight * dpr);
      canvas.style.width = `${window.innerWidth}px`;
      canvas.style.height = `${window.innerHeight}px`;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };

    resize();

    const originX = window.innerWidth * origin.xRatio;
    const originY = window.innerHeight * origin.yRatio;
    const fresh = createBurstPieces(originX, originY, 72);
    particlesRef.current = [...particlesRef.current, ...fresh].slice(-180);

    const draw = () => {
      const width = window.innerWidth;
      const height = window.innerHeight;
      ctx.clearRect(0, 0, width, height);

      const alive: ConfettiPieceSpec[] = [];
      for (const p of particlesRef.current) {
        p.x += p.vx;
        p.y += p.vy;
        p.vy += 0.14;
        p.vx *= 0.992;
        p.rotation += p.vr;
        if (p.y > height * 0.65) {
          p.opacity -= 0.015;
        }

        if (p.opacity <= 0.03 || p.y > height + 30) {
          continue;
        }

        ctx.save();
        ctx.translate(p.x, p.y);
        ctx.rotate(p.rotation);
        ctx.globalAlpha = Math.max(0, p.opacity);
        ctx.fillStyle = p.color;

        if (p.shape === 'petal') {
          ctx.beginPath();
          ctx.ellipse(0, 0, p.size * 0.72, p.size * 0.42, 0, 0, Math.PI * 2);
          ctx.fill();
        } else if (p.shape === 'ribbon') {
          ctx.fillRect(-p.size * 0.65, -p.size * 0.24, p.size * 1.3, p.size * 0.48);
        } else {
          ctx.beginPath();
          ctx.arc(0, 0, p.size * 0.34, 0, Math.PI * 2);
          ctx.fill();
        }

        ctx.restore();
        alive.push(p);
      }

      particlesRef.current = alive;
      if (alive.length > 0) {
        rafRef.current = window.requestAnimationFrame(draw);
      } else {
        ctx.clearRect(0, 0, width, height);
        rafRef.current = null;
      }
    };

    if (rafRef.current === null) {
      rafRef.current = window.requestAnimationFrame(draw);
    }

    window.addEventListener('resize', resize);
    return () => {
      window.removeEventListener('resize', resize);
    };
  }, [burstKey, origin.xRatio, origin.yRatio]);

  useEffect(() => {
    return () => {
      if (rafRef.current !== null) {
        window.cancelAnimationFrame(rafRef.current);
      }
    };
  }, []);

  return (
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      className="pointer-events-none fixed inset-0 z-50"
    />
  );
}
