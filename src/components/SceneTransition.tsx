import React, { useRef } from 'react';
import { motion, useScroll, useTransform } from 'motion/react';
import { useReducedMotionPref } from '@/hooks/useReducedMotion';

interface SceneTransitionProps {
  variant:
    | 'energy-spark-wave'
    | 'organic-clip-strata'
    | 'horizontal-glass-shutters'
    | 'radial-iris-flythrough';
  codeLabel: string;
  caption: string;
}

const SPARK_SEEDS = Array.from({ length: 22 }, (_, i) => ({
  id: i,
  left: `${(i * 4.7 + 3) % 96}%`,
  size: 3 + (i % 4) * 2,
  driftX: ((i % 5) - 2) * 34,
  driftY: -45 - (i % 4) * 28,
  color: i % 2 === 0 ? '#FF6B8B' : '#FBBF24',
}));

export const SceneTransition: React.FC<SceneTransitionProps> = ({
  variant,
  codeLabel,
  caption,
}) => {
  const ref = useRef<HTMLDivElement | null>(null);
  const { reducedMotion } = useReducedMotionPref();

  const { scrollYProgress } = useScroll({
    target: ref,
    offset: ['start end', 'end start'],
  });

  const waveX = useTransform(scrollYProgress, [0, 1], ['-35%', '125%']);
  const lateralLeft = useTransform(scrollYProgress, [0, 1], ['18%', '-22%']);
  const lateralRight = useTransform(scrollYProgress, [0, 1], ['-18%', '22%']);
  const ringScale = useTransform(scrollYProgress, [0.1, 0.9], [0.35, 2.4]);
  const ringRotate = useTransform(scrollYProgress, [0, 1], [0, 110]);
  const sparkOpacity = useTransform(scrollYProgress, [0.15, 0.5, 0.85], [0, 1, 0]);

  return (
    <div
      ref={ref}
      aria-hidden="true"
      className="relative z-20 h-48 w-full overflow-hidden bg-[#0D0A0B] sm:h-64"
    >
      {/* VARIANT 1: Glow / Energy Wave + Particle Ember Burst */}
      {variant === 'energy-spark-wave' && (
        <div className="relative h-full w-full overflow-hidden bg-gradient-to-b from-[#0D0A0B] via-[#140F11] to-[#140F11]">
          {!reducedMotion && (
            <motion.div
              style={{ x: waveX }}
              className="pointer-events-none absolute -inset-y-12 w-2/3 -skew-x-12 bg-gradient-to-r from-transparent via-[#FF6B8B]/25 to-[#FBBF24]/20 blur-2xl"
            />
          )}
          <svg
            viewBox="0 0 1440 240"
            preserveAspectRatio="none"
            className="absolute inset-0 h-full w-full opacity-55"
          >
            <defs>
              <linearGradient id="energyLineGrad" x1="0%" y1="0%" x2="100%" y2="0%">
                <stop offset="0%" stopColor="#0D0A0B" stopOpacity="0" />
                <stop offset="45%" stopColor="#FF6B8B" stopOpacity="0.9" />
                <stop offset="65%" stopColor="#FBBF24" stopOpacity="0.95" />
                <stop offset="100%" stopColor="#140F11" stopOpacity="0" />
              </linearGradient>
            </defs>
            <path
              d="M0,120 C360,30 720,210 1080,105 C1260,55 1360,130 1440,95"
              fill="none"
              stroke="url(#energyLineGrad)"
              strokeWidth="2"
            />
            <path
              d="M0,155 C420,215 840,40 1440,140"
              fill="none"
              stroke="url(#energyLineGrad)"
              strokeWidth="1"
              strokeDasharray="6 6"
            />
          </svg>

          {!reducedMotion &&
            SPARK_SEEDS.map((s) => (
              <motion.span
                key={s.id}
                style={{
                  left: s.left,
                  width: s.size,
                  height: s.size,
                  backgroundColor: s.color,
                  opacity: sparkOpacity,
                  boxShadow: `0 0 12px ${s.color}`,
                }}
                animate={{
                  y: [20, s.driftY],
                  x: [0, s.driftX],
                }}
                transition={{
                  duration: 2.2 + (s.id % 4) * 0.4,
                  repeat: Infinity,
                  repeatType: 'mirror',
                  ease: 'easeInOut',
                }}
                className="pointer-events-none absolute top-1/2 rounded-full"
              />
            ))}
        </div>
      )}

      {/* VARIANT 2: Torn-Paper / Organic Architectural Clip-Path Strata */}
      {variant === 'organic-clip-strata' && (
        <div className="relative h-full w-full bg-[#140F11]">
          <div
            className="absolute inset-0 bg-[#22181D]"
            style={{
              clipPath:
                'polygon(0% 38%, 16% 24%, 35% 44%, 54% 20%, 74% 42%, 90% 26%, 100% 36%, 100% 100%, 0% 100%)',
            }}
          />
          <div
            className="absolute inset-0 bg-gradient-to-r from-[#FF6B8B]/20 via-[#2E2027] to-[#FBBF24]/15"
            style={{
              clipPath:
                'polygon(0% 62%, 22% 48%, 43% 68%, 66% 46%, 84% 64%, 100% 50%, 100% 100%, 0% 100%)',
            }}
          />
          <div
            className="absolute inset-0 bg-[#0D0A0B]"
            style={{
              clipPath:
                'polygon(0% 80%, 28% 70%, 52% 85%, 78% 68%, 100% 82%, 100% 100%, 0% 100%)',
            }}
          />
        </div>
      )}

      {/* VARIANT 3: Horizontal Scroll-Driven Camera Pan + Glass Shutters */}
      {variant === 'horizontal-glass-shutters' && (
        <div className="relative flex h-full w-full flex-col justify-center gap-2 overflow-hidden bg-[#0D0A0B] py-4">
          <motion.div
            style={{ x: reducedMotion ? 0 : lateralLeft }}
            className="font-portal whitespace-nowrap text-4xl tracking-[0.16em] text-transparent opacity-30 sm:text-6xl"
            aria-hidden="true"
          >
            <span style={{ WebkitTextStroke: '1px rgba(255,107,139,0.55)' }}>
              SPATIAL EXPLORATIONS // GLASS SEPARATION // DEPTH PLANES //
            </span>
          </motion.div>
          <motion.div
            style={{ x: reducedMotion ? 0 : lateralRight }}
            className="font-portal whitespace-nowrap text-4xl tracking-[0.16em] text-transparent opacity-30 sm:text-6xl"
            aria-hidden="true"
          >
            <span style={{ WebkitTextStroke: '1px rgba(251,191,36,0.5)' }}>
              BEYOND DIMENSIONS // VISUAL EXPERIMENTS // LIQUID APERTURE //
            </span>
          </motion.div>
          <div className="pointer-events-none absolute inset-x-0 top-1/2 h-px bg-gradient-to-r from-transparent via-white/25 to-transparent" />
        </div>
      )}

      {/* VARIANT 4: Expanding Radial Iris + 3D Perspective Ring Flythrough */}
      {variant === 'radial-iris-flythrough' && (
        <div className="relative flex h-full w-full items-center justify-center overflow-hidden bg-[#0D0A0B]">
          <motion.div
            style={{
              scale: reducedMotion ? 1 : ringScale,
              rotate: reducedMotion ? 0 : ringRotate,
            }}
            className="h-44 w-44 rounded-full border border-[#FF6B8B]/40 shadow-[0_0_60px_rgba(255,107,139,0.22)] sm:h-60 sm:w-60"
          />
          <motion.div
            style={{
              scale: reducedMotion ? 0.75 : ringScale,
            }}
            className="absolute h-28 w-28 rounded-full border border-dashed border-[#FBBF24]/50 sm:h-36 sm:w-36"
          />
        </div>
      )}

      {/* Subtle Centered Editorial Seam Micro-Label */}
      <div className="pointer-events-none absolute inset-0 flex items-center justify-between px-5 sm:px-10">
        <span className="font-mono-tech text-[10px] tracking-[0.22em] text-[#A997A0]/80 uppercase">
          {codeLabel}
        </span>
        <span className="font-mono-tech hidden text-[10px] tracking-[0.18em] text-[#F7F1F3]/60 uppercase sm:inline">
          {caption}
        </span>
      </div>
    </div>
  );
};
