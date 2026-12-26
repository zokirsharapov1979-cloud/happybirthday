import {useEffect, useRef, useState} from 'react';
import {
  easeInOutCubic,
  easeOutCubic,
  generateBouquetCloud,
  getIntroPhase,
  INTRO_TOTAL_MS,
  type IntroPhase,
  PHASE_TIMINGS,
  projectBouquetPoint,
  smoothstep,
} from '../utils/bouquetEngine';

interface BouquetIntroProps {
  onComplete: () => void;
  onStartReveal?: () => void;
}

// Pack RGB (0..255) into little-endian ABGR Uint32 for ImageData
function packAbgr(r: number, g: number, b: number, a = 255): number {
  return ((a & 255) << 24) | ((b & 255) << 16) | ((g & 255) << 8) | (r & 255);
}

function drawButterfly(
  ctx: CanvasRenderingContext2D,
  width: number,
  height: number,
  tSec: number,
  alpha: number,
) {
  if (alpha <= 0.02) {
    return;
  }
  const bx = width * (0.5 + 0.24 * Math.sin(tSec * 0.95));
  const by = height * (0.20 + 0.045 * Math.sin(tSec * 2.15)) - Math.max(0, tSec - 4.0) * 65;
  const flap = 0.28 + 0.72 * Math.abs(Math.sin(tSec * 10.5));
  const scale = Math.min(1.15, Math.max(0.72, Math.min(width, height) / 760));

  ctx.save();
  ctx.translate(bx, by);
  ctx.scale(scale, scale);
  ctx.globalAlpha = alpha;

  for (const side of [-1, 1]) {
    ctx.save();
    ctx.translate(side * 22 * flap, -10);
    ctx.rotate((side * -28 * Math.PI) / 180);
    ctx.fillStyle = 'rgba(92, 184, 255, 0.94)';
    ctx.beginPath();
    ctx.ellipse(0, 0, Math.max(1.5, 25 * flap), 16, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = 'rgba(220, 244, 255, 0.5)';
    ctx.beginPath();
    ctx.ellipse(-side * 4 * flap, -3, Math.max(1, 11 * flap), 6, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();

    ctx.save();
    ctx.translate(side * 15 * flap, 14);
    ctx.rotate((side * 34 * Math.PI) / 180);
    ctx.fillStyle = 'rgba(56, 152, 248, 0.92)';
    ctx.beginPath();
    ctx.ellipse(0, 0, Math.max(1.2, 16 * flap), 12, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }

  ctx.strokeStyle = 'rgba(32, 20, 40, 0.92)';
  ctx.lineWidth = 3.2;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(0, -14);
  ctx.lineTo(0, 18);
  ctx.stroke();

  ctx.restore();
}

export function BouquetIntro({onComplete, onStartReveal}: BouquetIntroProps) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const [phase, setPhase] = useState<IntroPhase>('assemble');
  const revealTriggeredRef = useRef(false);
  const completedRef = useRef(false);
  const onCompleteRef = useRef(onComplete);
  const onStartRevealRef = useRef(onStartReveal);

  onCompleteRef.current = onComplete;
  onStartRevealRef.current = onStartReveal;

  useEffect(() => {
    const prefersReduced = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
    if (prefersReduced) {
      onStartRevealRef.current?.();
      onCompleteRef.current();
      return;
    }

    const canvas = canvasRef.current;
    if (!canvas) {
      return;
    }
    const ctx = canvas.getContext('2d');
    if (!ctx) {
      onCompleteRef.current();
      return;
    }

    const cloud = generateBouquetCloud(7);
    const n = cloud.count;

    // Pre-pack bouquet colors once for O(1) Uint32 raster writes
    const baseColorsU32 = new Uint32Array(n);
    for (let i = 0; i < n; i++) {
      const i3 = i * 3;
      baseColorsU32[i] = packAbgr(cloud.color[i3], cloud.color[i3 + 1], cloud.color[i3 + 2], 255);
    }

    // Offscreen fast Z-buffer raster canvas (capped smoothly for blazing speed everywhere)
    const bufferCanvas = document.createElement('canvas');
    const bufferCtx = bufferCanvas.getContext('2d');
    if (!bufferCtx) {
      onCompleteRef.current();
      return;
    }

    let width = window.innerWidth;
    let height = window.innerHeight;
    let bufW = 1;
    let bufH = 1;
    let imgData: ImageData;
    let pixels32: Uint32Array;
    let zBuf: Float32Array;

    const resize = () => {
      width = window.innerWidth;
      height = window.innerHeight;
      canvas.width = width;
      canvas.height = height;
      canvas.style.width = `${width}px`;
      canvas.style.height = `${height}px`;

      // Raster buffer at crisp ~1px max 1080 wide -> super sharp & zero lag
      const scale = Math.min(1, 1024 / Math.max(1, width));
      bufW = Math.max(1, Math.floor(width * scale));
      bufH = Math.max(1, Math.floor(height * scale));
      bufferCanvas.width = bufW;
      bufferCanvas.height = bufH;
      imgData = bufferCtx.createImageData(bufW, bufH);
      pixels32 = new Uint32Array(imgData.data.buffer);
      zBuf = new Float32Array(bufW * bufH);
    };

    resize();
    window.addEventListener('resize', resize);

    const startTime = performance.now();
    let lastPhase: IntroPhase = 'assemble';
    let rafId = 0;

    // Background color stops: velvet wine-plum -> blush cotton pink (#FCE8EE)
    const bgDarkCenter = [46, 18, 32];
    const bgDarkEdge = [16, 6, 12];
    const bgPinkCenter = [255, 240, 246];
    const bgPinkEdge = [247, 212, 226];

    const renderFrame = (now: number) => {
      if (completedRef.current) {
        return;
      }

      const elapsed = now - startTime;
      const tSec = elapsed / 1000;
      const curPhase = getIntroPhase(elapsed);

      if (curPhase !== lastPhase) {
        lastPhase = curPhase;
        setPhase(curPhase);
      }

      if (curPhase === 'fadeout' && !revealTriggeredRef.current) {
        revealTriggeredRef.current = true;
        onStartRevealRef.current?.();
      }

      if (elapsed >= INTRO_TOTAL_MS) {
        completedRef.current = true;
        onCompleteRef.current();
        return;
      }

      const bgMix = easeInOutCubic(
        (elapsed - (PHASE_TIMINGS.admireEnd + 100)) /
          (PHASE_TIMINGS.morphEnd - PHASE_TIMINGS.admireEnd - 450),
      );

      const fadeOutAlpha =
        elapsed < PHASE_TIMINGS.morphEnd
          ? 1
          : 1 -
            easeInOutCubic(
              (elapsed - PHASE_TIMINGS.morphEnd) / (PHASE_TIMINGS.fadeEnd - PHASE_TIMINGS.morphEnd),
            );

      ctx.clearRect(0, 0, width, height);

      if (fadeOutAlpha > 0.01) {
        // 1. Crisp radial backdrop gradient
        const grad = ctx.createRadialGradient(
          width * 0.5,
          height * 0.45,
          Math.min(width, height) * 0.05,
          width * 0.5,
          height * 0.5,
          Math.max(width, height) * 0.72,
        );
        const cR = Math.round(bgDarkCenter[0] + (bgPinkCenter[0] - bgDarkCenter[0]) * bgMix);
        const cG = Math.round(bgDarkCenter[1] + (bgPinkCenter[1] - bgDarkCenter[1]) * bgMix);
        const cB = Math.round(bgDarkCenter[2] + (bgPinkCenter[2] - bgDarkCenter[2]) * bgMix);
        const eR = Math.round(bgDarkEdge[0] + (bgPinkEdge[0] - bgDarkEdge[0]) * bgMix);
        const eG = Math.round(bgDarkEdge[1] + (bgPinkEdge[1] - bgDarkEdge[1]) * bgMix);
        const eB = Math.round(bgDarkEdge[2] + (bgPinkEdge[2] - bgDarkEdge[2]) * bgMix);

        ctx.globalAlpha = fadeOutAlpha;
        grad.addColorStop(0, `rgb(${cR},${cG},${cB})`);
        grad.addColorStop(1, `rgb(${eR},${eG},${eB})`);
        ctx.fillStyle = grad;
        ctx.fillRect(0, 0, width, height);

        // 2. Clear pixel + O(N) depth buffers in microseconds
        pixels32.fill(0);
        zBuf.fill(-999);

        const yaw = 0.48 * Math.sin((tSec - 2.3) * 0.72);
        const zoomWave = Math.sin(Math.PI * Math.max(0, Math.min(1, (tSec - 2.1) / 2.2)));
        const zoom = 1 + 0.34 * zoomWave * zoomWave;

        const scatterProgress =
          elapsed <= PHASE_TIMINGS.admireEnd
            ? 0
            : Math.min(
                1,
                (elapsed - PHASE_TIMINGS.admireEnd) /
                  (PHASE_TIMINGS.scatterEnd - PHASE_TIMINGS.admireEnd),
              );
        const scatterEase = easeOutCubic(scatterProgress);

        const morphProgress =
          elapsed <= PHASE_TIMINGS.scatterEnd - 150
            ? 0
            : Math.min(
                1,
                (elapsed - (PHASE_TIMINGS.scatterEnd - 150)) /
                  (PHASE_TIMINGS.morphEnd - (PHASE_TIMINGS.scatterEnd - 150)),
              );
        const morphEase = easeInOutCubic(morphProgress);
        const doColorMix = morphEase > 0.02;

        // Envelope geometry mapped to buffer coordinates
        const scaleX = bufW / width;
        const scaleY = bufH / height;
        const envW = Math.min(440, width - 48) * scaleX;
        const envH = (Math.min(440, width - 48) / 1.48) * scaleY;
        const envCenterX = bufW * 0.5;
        const envCenterY = bufH * 0.54;

        const splatSize = zoomWave > 0.45 ? 3 : 2;
        const invMorph = 1 - morphEase;

        for (let i = 0; i < n; i++) {
          const i3 = i * 3;
          const kRaw = (tSec / 2.55 - cloud.delay[i]) / 0.42;
          const k = smoothstep(kRaw);

          const sx0 = cloud.start[i3];
          const sy0 = cloud.start[i3 + 1];
          const sz0 = cloud.start[i3 + 2];

          let wx = sx0 + (cloud.target[i3] - sx0) * k;
          let wy = sy0 + (cloud.target[i3 + 1] - sy0) * k + Math.sin(k * Math.PI) * 0.55;
          let wz = sz0 + (cloud.target[i3 + 2] - sz0) * k;

          if (scatterEase > 0) {
            const sMag = scatterEase * (1 - morphEase * 0.72);
            wx += cloud.scatterDir[i3] * sMag;
            wy += cloud.scatterDir[i3 + 1] * sMag;
            wz += cloud.scatterDir[i3 + 2] * sMag;
          }

          const proj = projectBouquetPoint(wx, wy, wz, yaw, zoom, bufW, bufH);
          let bx = proj.sx;
          let by = proj.sy;

          if (morphEase > 0) {
            const lx = envCenterX + cloud.letterTargetX[i] * envW;
            const ly = envCenterY + cloud.letterTargetY[i] * envH;
            const swirl = Math.sin(morphEase * Math.PI) * 26 * (cloud.sparkle[i] - 1.0);
            bx = bx * invMorph + lx * morphEase + swirl;
            by = by * invMorph + ly * morphEase - swirl * 0.6;
          }

          const ix = bx | 0;
          const iy = by | 0;
          if (ix < 0 || ix >= bufW - splatSize || iy < 0 || iy >= bufH - splatSize) {
            continue;
          }

          const rz = proj.rz;
          const colorU32 = doColorMix
            ? packAbgr(
                (cloud.color[i3] + (cloud.letterColor[i3] - cloud.color[i3]) * morphEase) | 0,
                (cloud.color[i3 + 1] +
                  (cloud.letterColor[i3 + 1] - cloud.color[i3 + 1]) * morphEase) |
                  0,
                (cloud.color[i3 + 2] +
                  (cloud.letterColor[i3 + 2] - cloud.color[i3 + 2]) * morphEase) |
                  0,
                255,
              )
            : baseColorsU32[i];

          for (let dy = 0; dy < splatSize; dy++) {
            const row = (iy + dy) * bufW + ix;
            for (let dx = 0; dx < splatSize; dx++) {
              const idx = row + dx;
              if (rz > zBuf[idx]) {
                zBuf[idx] = rz;
                pixels32[idx] = colorU32;
              }
            }
          }
        }

        bufferCtx.putImageData(imgData, 0, 0);
        ctx.drawImage(bufferCanvas, 0, 0, width, height);

        // 3. Fluttering blue butterfly gliding above bouquet
        const butterflyAlpha =
          elapsed < 400
            ? elapsed / 400
            : elapsed < PHASE_TIMINGS.admireEnd
              ? 1
              : Math.max(0, 1 - (elapsed - PHASE_TIMINGS.admireEnd) / 900);
        drawButterfly(ctx, width, height, tSec, butterflyAlpha * fadeOutAlpha);
      }

      rafId = window.requestAnimationFrame(renderFrame);
    };

    rafId = window.requestAnimationFrame(renderFrame);

    return () => {
      window.cancelAnimationFrame(rafId);
      window.removeEventListener('resize', resize);
    };
  }, []);

  const handleSkip = () => {
    if (completedRef.current) {
      return;
    }
    completedRef.current = true;
    onStartRevealRef.current?.();
    onCompleteRef.current();
  };

  const isDarkCaption = phase === 'assemble' || phase === 'admire';

  return (
    <div
      data-phase={phase}
      role="region"
      aria-label="Animated birthday flower bouquet intro"
      className="fixed inset-0 z-40 overflow-hidden"
    >
      <canvas
        ref={canvasRef}
        data-testid="bouquet-canvas"
        aria-hidden="true"
        className="block h-full w-full"
      />

      <div
        className={`pointer-events-none fixed inset-x-0 bottom-16 z-50 px-6 text-center transition-all duration-700 sm:bottom-7 sm:px-36 ${
          phase === 'fadeout' ? 'translate-y-2 opacity-0' : 'opacity-100'
        }`}
      >
        <p
          className={`font-display text-lg tracking-[-0.01em] italic transition-colors duration-700 sm:text-xl ${
            isDarkCaption ? 'text-[#FFE9F1]/90' : 'text-[#5A2D40]/90'
          }`}
        >
          {phase === 'assemble' && 'A bouquet of flowers for your special day…'}
          {phase === 'admire' && 'Something blooming just for you'}
          {phase === 'scatter' && 'Turning into something written from the heart…'}
          {(phase === 'morph' || phase === 'fadeout') && 'A Card For You'}
        </p>
      </div>

      <button
        type="button"
        onClick={handleSkip}
        className={`fixed right-6 bottom-6 z-50 cursor-pointer whitespace-nowrap shrink-0 rounded-full border px-4 py-2 text-xs font-medium backdrop-blur-xs transition-all duration-300 focus-visible:ring-2 focus-visible:ring-[#B42357] focus-visible:outline-none ${
          isDarkCaption
            ? 'border-[#FFE2EC]/30 bg-[#2C101E]/55 text-[#FFF2F6] hover:bg-[#42182C]/80'
            : 'border-[#DFB7C6] bg-[#FFF8FA]/85 text-[#5A2D40] hover:border-[#B42357] hover:text-[#B42357]'
        }`}
      >
        Skip to Card
      </button>
    </div>
  );
}
