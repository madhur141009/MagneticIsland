import React, { useEffect, useRef } from 'react';
import { ArrowUp, CalendarClock, Compass, Sparkles, Waves } from 'lucide-react';
import { ShaderGradientCanvas } from '@/components/ShaderGradientCanvas';
import { ThreeSculptureStage } from '@/components/ThreeSculptureStage';
import { MagneticButton } from '@/components/MagneticButton';
import { useIslandController } from '@/hooks/useIslandController';
import { useSmoothScroll } from '@/components/SmoothScrollProvider';
import { useReducedMotionPref } from '@/hooks/useReducedMotion';

interface TrailBlob {
  x: number;
  y: number;
  vx: number;
  vy: number;
  radius: number;
}

export const MagneticFinaleScene: React.FC = () => {
  const veilBoxRef = useRef<HTMLDivElement | null>(null);
  const veilCanvasRef = useRef<HTMLCanvasElement | null>(null);
  const pointerRef = useRef<{ x: number; y: number; active: boolean; lastMove: number }>({
    x: 0.5,
    y: 0.5,
    active: false,
    lastMove: 0,
  });

  const { setMode, isPlaying, toggleAudio } = useIslandController();
  const { scrollToSection } = useSmoothScroll();
  const { reducedMotion } = useReducedMotionPref();

  useEffect(() => {
    const canvas = veilCanvasRef.current;
    const container = veilBoxRef.current;
    if (!canvas || !container) return;

    const blobs: TrailBlob[] = Array.from({ length: 14 }, (_, i) => ({
      x: 0.5,
      y: 0.5,
      vx: 0,
      vy: 0,
      radius: 112 - i * 6,
    }));

    let rafId = 0;
    let isVisible = true;
    const startTime = performance.now();

    const observer = new IntersectionObserver(
      ([entry]) => {
        isVisible = entry.isIntersecting;
      },
      { threshold: 0.02 }
    );
    observer.observe(container);

    const render = (now: number) => {
      if (isVisible) {
        const ctx = canvas.getContext('2d');
        if (ctx) {
          const w = Math.max(1, canvas.clientWidth);
          const h = Math.max(1, canvas.clientHeight);
          const dpr = Math.min(window.devicePixelRatio || 1, 2);

          if (canvas.width !== Math.floor(w * dpr) || canvas.height !== Math.floor(h * dpr)) {
            canvas.width = Math.floor(w * dpr);
            canvas.height = Math.floor(h * dpr);
          }

          ctx.save();
          ctx.scale(dpr, dpr);

          const elapsed = (now - startTime) * 0.001;
          const timeSincePointer = now - pointerRef.current.lastMove;
          let targetX = pointerRef.current.x * w;
          let targetY = pointerRef.current.y * h;

          if (!pointerRef.current.active || timeSincePointer > 1800) {
            targetX = w * (0.5 + Math.sin(elapsed * 1.05) * 0.3);
            targetY = h * (0.5 + Math.sin(elapsed * 1.65 + 0.8) * 0.22);
          }

          blobs.forEach((b, idx) => {
            const leaderX = idx === 0 ? targetX : blobs[idx - 1].x;
            const leaderY = idx === 0 ? targetY : blobs[idx - 1].y;
            const spring = idx === 0 ? 0.22 : 0.28;
            b.vx = (b.vx + (leaderX - b.x) * spring) * 0.62;
            b.vy = (b.vy + (leaderY - b.y) * spring) * 0.62;
            b.x += reducedMotion ? leaderX - b.x : b.vx;
            b.y += reducedMotion ? leaderY - b.y : b.vy;
          });

          ctx.fillStyle = '#140F11';
          ctx.fillRect(0, 0, w, h);

          const fontSize = Math.min(w * 0.115, h * 0.23, 128);
          ctx.font = `400 ${fontSize}px "Archivo Black", "Arial Black", sans-serif`;
          ctx.textAlign = 'center';
          ctx.textBaseline = 'middle';
          ctx.strokeStyle = 'rgba(247, 241, 243, 0.12)';
          ctx.lineWidth = 1;
          ctx.strokeText('BEYOND', w * 0.5, h * 0.4);
          ctx.strokeText('PERCEPTION', w * 0.5, h * 0.62);

          ctx.globalCompositeOperation = 'destination-out';
          const scaleFactor = w < 640 ? 0.68 : 1.0;

          blobs.forEach((b) => {
            const r = Math.max(24, b.radius * scaleFactor);
            const g = ctx.createRadialGradient(b.x, b.y, r * 0.2, b.x, b.y, r);
            g.addColorStop(0, 'rgba(0,0,0,1)');
            g.addColorStop(0.65, 'rgba(0,0,0,0.88)');
            g.addColorStop(1, 'rgba(0,0,0,0)');
            ctx.fillStyle = g;
            ctx.beginPath();
            ctx.arc(b.x, b.y, r, 0, Math.PI * 2);
            ctx.fill();
          });

          ctx.globalCompositeOperation = 'source-over';
          const lead = blobs[0];
          const rimR = lead.radius * scaleFactor * 0.94;
          const rimGrad = ctx.createRadialGradient(
            lead.x,
            lead.y,
            rimR * 0.65,
            lead.x,
            lead.y,
            rimR * 1.12
          );
          rimGrad.addColorStop(0, 'rgba(255, 107, 139, 0)');
          rimGrad.addColorStop(0.76, 'rgba(255, 107, 139, 0.3)');
          rimGrad.addColorStop(0.92, 'rgba(251, 191, 36, 0.24)');
          rimGrad.addColorStop(1, 'rgba(251, 191, 36, 0)');
          ctx.fillStyle = rimGrad;
          ctx.beginPath();
          ctx.arc(lead.x, lead.y, rimR * 1.12, 0, Math.PI * 2);
          ctx.fill();

          ctx.restore();
        }
      }

      if (!reducedMotion) {
        rafId = requestAnimationFrame(render);
      }
    };

    rafId = requestAnimationFrame(render);
    return () => {
      cancelAnimationFrame(rafId);
      observer.disconnect();
    };
  }, [reducedMotion]);

  return (
    <section
      id="scene-05"
      className="relative overflow-hidden bg-[#0D0A0B] pt-20 pb-24 sm:pt-28 sm:pb-32"
    >
      {/* Peripheral Finale Three.js Sculpture (strictly behind text at z-[1]) */}
      <ThreeSculptureStage progress={0.35} mode="finale-monolith" className="opacity-65" />

      <div className="relative z-10 mx-auto max-w-7xl px-5 sm:px-10">
        {/* Liquid Cursor Reveal Stage */}
        <div className="mb-8 flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
          <div>
            <div className="flex items-center gap-2">
              <Sparkles className="h-3.5 w-3.5 text-[#FF6B8B]" />
              <span className="font-mono-tech text-[11px] tracking-[0.22em] text-[#FF6B8B] uppercase">
                Scene 05 // Final Impressions &amp; Liquid Cursor Veil
              </span>
            </div>
            <h2 className="font-editorial mt-2 text-3xl text-white sm:text-5xl">
              Beyond the boundaries of{' '}
              <span className="italic text-[#FBBF24]">ordinary perception</span>.
            </h2>
          </div>

          <span className="font-mono-tech text-[10px] tracking-[0.2em] text-[#A997A0] uppercase">
            SWEEP POINTER TO DISSOLVE VEIL
          </span>
        </div>

        <div
          ref={veilBoxRef}
          onPointerMove={(e) => {
            const rect = e.currentTarget.getBoundingClientRect();
            pointerRef.current = {
              x: (e.clientX - rect.left) / Math.max(1, rect.width),
              y: (e.clientY - rect.top) / Math.max(1, rect.height),
              active: true,
              lastMove: performance.now(),
            };
          }}
          onPointerLeave={() => {
            pointerRef.current.active = false;
          }}
          className="relative h-[360px] w-full cursor-crosshair overflow-hidden rounded-3xl border border-white/15 bg-[#140F11] shadow-[0_32px_90px_rgba(0,0,0,0.75)] sm:h-[440px]"
        >
          {/* Underlying Hidden ShaderGradient + Typography Stencil */}
          <div className="absolute inset-0 z-0">
            <ShaderGradientCanvas variant="rose-amber" intensity={1.3} />
          </div>

          <svg
            viewBox="0 0 1200 440"
            preserveAspectRatio="xMidYMid slice"
            className="pointer-events-none absolute inset-0 z-[2] h-full w-full"
          >
            <defs>
              <mask id="finale-liquid-stencil">
                <rect width="1200" height="440" fill="white" />
                <text
                  x="600"
                  y="182"
                  textAnchor="middle"
                  dominantBaseline="middle"
                  fill="black"
                  fontFamily="Archivo Black, Arial Black, sans-serif"
                  fontSize="132"
                >
                  BEYOND
                </text>
                <text
                  x="600"
                  y="286"
                  textAnchor="middle"
                  dominantBaseline="middle"
                  fill="black"
                  fontFamily="Archivo Black, Arial Black, sans-serif"
                  fontSize="126"
                >
                  PERCEPTION
                </text>
              </mask>
            </defs>
            <rect width="1200" height="440" fill="#0D0A0B" mask="url(#finale-liquid-stencil)" />
          </svg>

          <canvas
            ref={veilCanvasRef}
            aria-label="Interactive liquid cursor veil revealing luminous ShaderGradient typography"
            className="pointer-events-none absolute inset-0 z-[5] block h-full w-full"
          />
        </div>

        {/* Closing Magnetic Convergence Signature */}
        <div className="mx-auto mt-20 max-w-3xl text-center sm:mt-24">
          <span className="font-mono-tech text-[10px] tracking-[0.24em] text-[#FBBF24] uppercase">
            The Art of Composition // Convergence
          </span>
          <h3 className="font-editorial mt-3 text-4xl leading-[1.08] text-white sm:text-6xl">
            Every gesture attracts a new{' '}
            <span className="italic text-[#FF6B8B]">spatial response</span>.
          </h3>
          <p className="mx-auto mt-4 max-w-xl text-sm leading-relaxed text-[#A997A0] sm:text-base">
            Command the floating Dynamic Island into its dialogue drawer, ambient synthesizer, or
            scene matrix from the final magnetic cluster below.
          </p>

          <div className="mt-9 flex flex-wrap items-center justify-center gap-4">
            <MagneticButton
              variant="rose-amber"
              size="lg"
              strength={0.58}
              onClick={() => setMode('session')}
            >
              <CalendarClock className="h-4 w-4" />
              <span>Open Dialogue Drawer</span>
            </MagneticButton>

            <MagneticButton
              variant="plum-glass"
              size="lg"
              strength={0.54}
              onClick={() => {
                if (!isPlaying) toggleAudio();
                setMode('audio');
              }}
            >
              <Waves className="h-4 w-4 text-[#FBBF24]" />
              <span>{isPlaying ? 'Inspect Audio Synth' : 'Play Ambient Synth'}</span>
            </MagneticButton>

            <MagneticButton
              variant="obsidian"
              size="lg"
              strength={0.54}
              onClick={() => setMode('menu')}
            >
              <Compass className="h-4 w-4 text-[#FF6B8B]" />
              <span>Scene Matrix</span>
            </MagneticButton>

            <MagneticButton
              variant="outline"
              size="lg"
              strength={0.52}
              onClick={() => scrollToSection(0)}
            >
              <span>Return to Origin</span>
              <ArrowUp className="h-4 w-4 text-[#FBBF24]" />
            </MagneticButton>
          </div>
        </div>
      </div>
    </section>
  );
};
