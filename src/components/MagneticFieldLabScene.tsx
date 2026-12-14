import React, { useEffect, useRef, useState } from 'react';
import { motion, useMotionValue, useMotionValueEvent, useScroll, useSpring } from 'motion/react';
import { Magnet, Sparkles } from 'lucide-react';
import { MAGNETIC_FIELD_NODES, MagneticNodeSpec } from '@/data/scenes';
import { MagneticButton } from '@/components/MagneticButton';
import { useIslandController } from '@/hooks/useIslandController';
import { useReducedMotionPref } from '@/hooks/useReducedMotion';

interface VectorParticle {
  chaosX: number;
  chaosY: number;
  ringRadius: number;
  ringAngle: number;
  length: number;
  isRose: boolean;
}

const MagneticFieldCard: React.FC<{
  node: MagneticNodeSpec;
  index: number;
}> = ({ node, index }) => {
  const cardRef = useRef<HTMLDivElement | null>(null);
  const { setMode, toggleDock, isPlaying, toggleAudio, triggerLiveActivity, springProfile } =
    useIslandController();
  const { reducedMotion } = useReducedMotionPref();

  const rawX = useMotionValue(0);
  const rawY = useMotionValue(0);
  const x = useSpring(rawX, { stiffness: 240, damping: 19, mass: 0.55 });
  const y = useSpring(rawY, { stiffness: 240, damping: 19, mass: 0.55 });
  const [tension, setTension] = useState(0);

  const handleMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (reducedMotion || !cardRef.current) return;
    const rect = cardRef.current.getBoundingClientRect();
    const dx = (e.clientX - (rect.left + rect.width / 2)) * 0.22;
    const dy = (e.clientY - (rect.top + rect.height / 2)) * 0.22;
    rawX.set(dx);
    rawY.set(dy);
    setTension(Math.min(99, Math.round(Math.hypot(dx, dy) * 3.2)));
  };

  const handleLeave = () => {
    rawX.set(0);
    rawY.set(0);
    setTension(0);
  };

  const handleTrigger = () => {
    if (node.islandAction === 'menu') {
      setMode('menu');
    } else if (node.islandAction === 'audio') {
      if (!isPlaying) toggleAudio();
      setMode('audio');
    } else if (node.islandAction === 'session') {
      setMode('session');
    } else if (node.islandAction === 'dock') {
      toggleDock();
      triggerLiveActivity(
        {
          title: 'Magnetic Polarity Inverted',
          subtitle: `Island dock anchor relocated via ${node.code}`,
          badge: 'POLARITY',
          accent: 'amber',
        },
        2600
      );
    }
  };

  return (
    <motion.div
      ref={cardRef}
      onPointerMove={handleMove}
      onPointerLeave={handleLeave}
      style={{
        x: reducedMotion ? 0 : x,
        y: reducedMotion ? 0 : y,
      }}
      className={`group relative flex flex-col justify-between rounded-3xl border border-white/12 bg-[#140F11]/80 p-5 shadow-[0_20px_60px_rgba(0,0,0,0.6)] backdrop-blur-xl transition-colors hover:border-[#FF6B8B]/45 sm:p-6 ${
        index % 2 === 1 ? 'md:translate-y-8' : ''
      }`}
    >
      <div className="flex items-center justify-between gap-2">
        <span
          className={`font-mono-tech text-[10px] tracking-[0.2em] uppercase ${
            node.accent === 'rose' ? 'text-[#FF6B8B]' : 'text-[#FBBF24]'
          }`}
        >
          {node.code}
        </span>
        <span className="font-mono-tech rounded-full border border-white/10 bg-[#0D0A0B]/80 px-2.5 py-0.5 text-[10px] text-[#A997A0]">
          FLUX {tension}%
        </span>
      </div>

      <div className="my-4">
        <h3 className="font-editorial text-2xl text-white sm:text-3xl">{node.title}</h3>
        <p className="mt-1.5 text-xs leading-relaxed text-[#A997A0] sm:text-sm">{node.caption}</p>
      </div>

      <div className="flex items-center justify-between border-t border-white/10 pt-3.5">
        <span className="font-mono-tech text-[10px] text-[#A997A0]/80">
          k={springProfile.stiffness}
        </span>
        <MagneticButton
          variant={node.accent === 'rose' ? 'obsidian' : 'plum-glass'}
          size="sm"
          strength={0.55}
          onClick={handleTrigger}
        >
          <Magnet
            className={`h-3 w-3 ${
              node.accent === 'rose' ? 'text-[#FF6B8B]' : 'text-[#FBBF24]'
            }`}
          />
          <span className="font-mono-tech text-[10px] tracking-[0.12em] uppercase">
            {node.actionLabel}
          </span>
        </MagneticButton>
      </div>
    </motion.div>
  );
};

export const MagneticFieldLabScene: React.FC = () => {
  const sectionRef = useRef<HTMLElement | null>(null);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const pointerRef = useRef<{ x: number; y: number; active: boolean }>({
    x: 0.5,
    y: 0.5,
    active: false,
  });

  const { reducedMotion } = useReducedMotionPref();
  const [assemblyPct, setAssemblyPct] = useState(0);
  const progressRef = useRef(0);

  const { scrollYProgress } = useScroll({
    target: sectionRef,
    offset: ['start end', 'end start'],
  });

  const smoothScroll = useSpring(scrollYProgress, { stiffness: 120, damping: 28, mass: 0.3 });

  useMotionValueEvent(smoothScroll, 'change', (v) => {
    const normalized = Math.max(0, Math.min(1, (v - 0.12) / 0.65));
    progressRef.current = normalized;
    setAssemblyPct(Math.round(normalized * 100));
  });

  useEffect(() => {
    const canvas = canvasRef.current;
    const section = sectionRef.current;
    if (!canvas || !section) return;

    // 156 procedural magnetic iron-filing vector particles across 4 harmonic rings
    const particles: VectorParticle[] = Array.from({ length: 156 }, (_, i) => {
      const ringIdx = i % 4;
      const ringRadius = 0.14 + ringIdx * 0.095;
      const ringAngle = (i / 156) * Math.PI * 2 * 4;
      return {
        chaosX: ((Math.sin(i * 17.31) + 1) * 0.5) * 1.1 - 0.05,
        chaosY: ((Math.cos(i * 29.17) + 1) * 0.5) * 1.1 - 0.05,
        ringRadius,
        ringAngle,
        length: 9 + (i % 3) * 4,
        isRose: i % 2 === 0,
      };
    });

    let rafId = 0;
    let isVisible = true;
    const start = performance.now();

    const observer = new IntersectionObserver(
      ([entry]) => {
        isVisible = entry.isIntersecting;
      },
      { threshold: 0.02 }
    );
    observer.observe(section);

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
          ctx.clearRect(0, 0, w, h);

          const p = progressRef.current;
          const elapsed = reducedMotion ? 0 : (now - start) * 0.001;
          const minDim = Math.min(w, h);

          const cursorX = pointerRef.current.active
            ? pointerRef.current.x * w
            : w * (0.5 + Math.cos(elapsed * 0.7) * 0.22);
          const cursorY = pointerRef.current.active
            ? pointerRef.current.y * h
            : h * (0.5 + Math.sin(elapsed * 0.9) * 0.18);

          // Subtle radial magnetic aura following pointer
          const aura = ctx.createRadialGradient(cursorX, cursorY, 8, cursorX, cursorY, 240);
          aura.addColorStop(0, 'rgba(255, 107, 139, 0.16)');
          aura.addColorStop(0.5, 'rgba(251, 191, 36, 0.06)');
          aura.addColorStop(1, 'rgba(13, 10, 11, 0)');
          ctx.fillStyle = aura;
          ctx.fillRect(0, 0, w, h);

          // Draw assembling harmonic guide rings as scroll increases
          if (p > 0.15) {
            ctx.strokeStyle = `rgba(247, 241, 243, ${(p - 0.15) * 0.08})`;
            ctx.lineWidth = 1;
            [0.14, 0.235, 0.33, 0.425].forEach((r) => {
              ctx.beginPath();
              ctx.arc(w * 0.5, h * 0.5, minDim * r, 0, Math.PI * 2);
              ctx.stroke();
            });
          }

          // Render each magnetic filament needle
          particles.forEach((pt, idx) => {
            const orbitAngle = pt.ringAngle + elapsed * (idx % 2 === 0 ? 0.12 : -0.09);
            const targetX = w * 0.5 + Math.cos(orbitAngle) * (minDim * pt.ringRadius);
            const targetY = h * 0.5 + Math.sin(orbitAngle) * (minDim * pt.ringRadius);

            const baseX = pt.chaosX * w + (targetX - pt.chaosX * w) * p;
            const baseY = pt.chaosY * h + (targetY - pt.chaosY * h) * p;

            // Magnetic pull toward cursor when nearby
            const vecX = cursorX - baseX;
            const vecY = cursorY - baseY;
            const dist = Math.max(1, Math.hypot(vecX, vecY));
            const influence = Math.max(0, 1 - dist / 290);
            const pullStrength = reducedMotion ? 0 : influence * influence * 26;

            const px = baseX + (vecX / dist) * pullStrength;
            const py = baseY + (vecY / dist) * pullStrength;

            // Orientation: tangent to ring blended with magnetic dipole pointing toward cursor
            const tangentAngle = orbitAngle + Math.PI * 0.5;
            const magnetAngle = Math.atan2(vecY, vecX);
            const finalAngle =
              tangentAngle + (magnetAngle - tangentAngle) * Math.min(1, influence * 1.35);

            const halfLen = (pt.length + influence * 8) * 0.5;
            const x1 = px - Math.cos(finalAngle) * halfLen;
            const y1 = py - Math.sin(finalAngle) * halfLen;
            const x2 = px + Math.cos(finalAngle) * halfLen;
            const y2 = py + Math.sin(finalAngle) * halfLen;

            const alpha = 0.22 + p * 0.38 + influence * 0.4;
            ctx.strokeStyle = pt.isRose
              ? `rgba(255, 107, 139, ${alpha})`
              : `rgba(251, 191, 36, ${alpha})`;
            ctx.lineWidth = 1.2 + influence * 1.1;
            ctx.lineCap = 'round';
            ctx.beginPath();
            ctx.moveTo(x1, y1);
            ctx.lineTo(x2, y2);
            ctx.stroke();
          });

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
      id="scene-02"
      ref={sectionRef}
      onPointerMove={(e) => {
        const rect = e.currentTarget.getBoundingClientRect();
        pointerRef.current = {
          x: (e.clientX - rect.left) / Math.max(1, rect.width),
          y: (e.clientY - rect.top) / Math.max(1, rect.height),
          active: true,
        };
      }}
      onPointerLeave={() => {
        pointerRef.current.active = false;
      }}
      className="relative min-h-screen w-full overflow-hidden bg-[#140F11] py-24 sm:py-32"
    >
      {/* Interactive Magnetic Vector & Particle Regeneration Canvas (z-0) */}
      <canvas
        ref={canvasRef}
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 z-0 block h-full w-full"
      />

      <div className="relative z-10 mx-auto max-w-7xl px-5 sm:px-10">
        {/* Section Header */}
        <div className="mb-14 flex flex-col justify-between gap-6 md:mb-18 md:flex-row md:items-end">
          <div className="max-w-2xl">
            <div className="flex items-center gap-2">
              <Sparkles className="h-3.5 w-3.5 text-[#FBBF24]" />
              <span className="font-mono-tech text-[11px] tracking-[0.22em] text-[#FBBF24] uppercase">
                Scene 02 // Visual Experiments &amp; Particle Regeneration
              </span>
            </div>
            <h2 className="font-editorial mt-3 text-4xl leading-[1.06] text-white sm:text-6xl">
              Scattered filaments organize into{' '}
              <span className="italic text-[#FF6B8B]">magnetic equilibrium</span>.
            </h2>
            <p className="mt-3 max-w-xl text-sm leading-relaxed text-[#A997A0] sm:text-base">
              Objects of curiosity. Fragments of expression. Scroll to assemble the harmonic vector
              rings while sweeping your cursor across the four magnetic poles below.
            </p>
          </div>

          <div className="self-start rounded-2xl border border-white/12 bg-[#0D0A0B]/75 px-4 py-3 backdrop-blur-md md:self-auto">
            <div className="font-mono-tech text-[10px] tracking-[0.2em] text-[#A997A0] uppercase">
              Field Reconstruction
            </div>
            <div className="mt-1.5 flex items-center gap-3">
              <div className="h-1.5 w-28 overflow-hidden rounded-full bg-white/10">
                <div
                  className="h-full rounded-full bg-gradient-to-r from-[#FF6B8B] to-[#FBBF24]"
                  style={{ width: `${assemblyPct}%` }}
                />
              </div>
              <span className="font-mono-tech text-xs font-medium text-[#FBBF24]">
                {assemblyPct}%
              </span>
            </div>
          </div>
        </div>

        {/* 4 Asymmetric Magnetic Pole Cards */}
        <div className="grid grid-cols-1 gap-6 md:grid-cols-2 lg:gap-8">
          {MAGNETIC_FIELD_NODES.map((node, idx) => (
            <MagneticFieldCard key={node.id} node={node} index={idx} />
          ))}
        </div>
      </div>
    </section>
  );
};
