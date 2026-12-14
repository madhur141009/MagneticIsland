import React, { useRef } from 'react';
import { motion, useMotionValue, useScroll, useSpring, useTransform } from 'motion/react';
import { Sliders, Zap } from 'lucide-react';
import {
  SPRING_PROFILES,
  SpringProfileId,
  useIslandController,
} from '@/hooks/useIslandController';
import { MagneticButton } from '@/components/MagneticButton';
import { ShaderGradientCanvas } from '@/components/ShaderGradientCanvas';
import { useReducedMotionPref } from '@/hooks/useReducedMotion';
import { soundEngine } from '@/utils/soundEngine';

const MagneticSculptureWord: React.FC<{
  text: string;
  outlined?: boolean;
  serifItalic?: boolean;
  accentColor?: string;
}> = ({ text, outlined = false, serifItalic = false, accentColor = '#FF6B8B' }) => {
  const ref = useRef<HTMLSpanElement | null>(null);
  const { springProfile } = useIslandController();
  const { reducedMotion } = useReducedMotionPref();

  const rx = useMotionValue(0);
  const ry = useMotionValue(0);
  const sx = useSpring(rx, {
    stiffness: springProfile.stiffness * 0.65,
    damping: springProfile.damping * 0.6,
  });
  const sy = useSpring(ry, {
    stiffness: springProfile.stiffness * 0.65,
    damping: springProfile.damping * 0.6,
  });

  const handleMove = (e: React.PointerEvent<HTMLSpanElement>) => {
    if (reducedMotion || !ref.current) return;
    const rect = ref.current.getBoundingClientRect();
    const dx = (e.clientX - (rect.left + rect.width / 2)) * 0.24;
    const dy = (e.clientY - (rect.top + rect.height / 2)) * 0.34;
    rx.set(dx);
    ry.set(dy);
  };

  const handleLeave = () => {
    rx.set(0);
    ry.set(0);
  };

  return (
    <motion.span
      ref={ref}
      onPointerEnter={() => soundEngine.playMagneticTick(0.92)}
      onPointerMove={handleMove}
      onPointerLeave={handleLeave}
      style={{
        x: reducedMotion ? 0 : sx,
        y: reducedMotion ? 0 : sy,
        ...(outlined
          ? {
              WebkitTextStroke: `1.5px ${accentColor}`,
              color: 'transparent',
            }
          : {}),
      }}
      className={`inline-block cursor-default select-none transition-colors duration-300 ${
        serifItalic
          ? 'font-editorial italic text-[#FBBF24]'
          : outlined
          ? 'font-portal hover:text-white/10'
          : 'font-portal text-[#F7F1F3]'
      }`}
    >
      {text}
    </motion.span>
  );
};

export const KineticMagneticTypeScene: React.FC = () => {
  const sectionRef = useRef<HTMLElement | null>(null);
  const {
    springProfile,
    setSpringProfileId,
    setMode,
    triggerLiveActivity,
    isPlaying,
    toggleAudio,
  } = useIslandController();
  const { reducedMotion } = useReducedMotionPref();

  const { scrollYProgress } = useScroll({
    target: sectionRef,
    offset: ['start end', 'end start'],
  });

  const row1X = useTransform(scrollYProgress, [0, 1], ['-9%', '9%']);
  const row2X = useTransform(scrollYProgress, [0, 1], ['10%', '-10%']);
  const row3X = useTransform(scrollYProgress, [0, 1], ['-7%', '7%']);

  return (
    <section
      id="scene-03"
      ref={sectionRef}
      className="relative overflow-hidden bg-[#0D0A0B] py-24 sm:py-32"
    >
      {/* Subtle Molten-Gold ShaderGradient Backdrop */}
      <div className="pointer-events-none absolute inset-0 z-0 opacity-35">
        <ShaderGradientCanvas variant="molten-gold" intensity={0.9} />
      </div>

      <div className="relative z-10 mx-auto max-w-7xl px-5 sm:px-10">
        {/* Top Editorial Caption */}
        <div className="mb-12 flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
          <div>
            <span className="font-mono-tech text-[11px] tracking-[0.22em] text-[#FF6B8B] uppercase">
              Scene 03 // Form Studies &amp; Typographic Playground
            </span>
            <p className="mt-1.5 max-w-lg text-xs text-[#A997A0] sm:text-sm">
              Every display word below responds magnetically to proximity while horizontal planes
              glide in opposing scroll vectors.
            </p>
          </div>
          <span className="font-mono-tech text-[10px] tracking-[0.2em] text-[#FBBF24] uppercase">
            HOVER WORDS TO DISPLACE MASS
          </span>
        </div>
      </div>

      {/* Monumental Scroll-Driven + Cursor-Magnetic Typography Decks */}
      <div className="relative z-10 space-y-2 overflow-hidden py-4 sm:space-y-4">
        <motion.div
          style={{ x: reducedMotion ? 0 : row1X }}
          className="flex items-baseline justify-center gap-6 whitespace-nowrap text-[12vw] leading-[0.95] sm:text-[8.6vw]"
        >
          <MagneticSculptureWord text="BEYOND" outlined accentColor="rgba(255,107,139,0.75)" />
          <MagneticSculptureWord text="Ordinary" serifItalic />
          <MagneticSculptureWord text="FORM" />
        </motion.div>

        <motion.div
          style={{ x: reducedMotion ? 0 : row2X }}
          className="flex items-baseline justify-center gap-6 whitespace-nowrap text-[12vw] leading-[0.95] sm:text-[8.6vw]"
        >
          <MagneticSculptureWord text="ELASTIC" />
          <MagneticSculptureWord text="Structure" serifItalic />
          <MagneticSculptureWord text="MOTION" outlined accentColor="rgba(251,191,36,0.75)" />
        </motion.div>

        <motion.div
          style={{ x: reducedMotion ? 0 : row3X }}
          className="flex items-baseline justify-center gap-6 whitespace-nowrap text-[12vw] leading-[0.95] sm:text-[8.6vw]"
        >
          <MagneticSculptureWord text="Rhythm" serifItalic />
          <MagneticSculptureWord text="PERCEPTION" outlined accentColor="rgba(247,241,243,0.45)" />
        </motion.div>
      </div>

      {/* Interactive Live Dynamic Island Spring Physics Calibration Deck */}
      <div className="relative z-10 mx-auto mt-16 max-w-5xl px-5 sm:px-10">
        <div className="rounded-3xl border border-white/12 bg-[#140F11]/90 p-6 shadow-[0_28px_80px_rgba(0,0,0,0.7)] backdrop-blur-2xl sm:p-8">
          <div className="flex flex-col justify-between gap-6 lg:flex-row lg:items-center">
            <div className="space-y-2">
              <div className="flex items-center gap-2">
                <Sliders className="h-3.5 w-3.5 text-[#FBBF24]" />
                <span className="font-mono-tech text-[10px] tracking-[0.22em] text-[#FBBF24] uppercase">
                  Live Spring Physics Calibration
                </span>
              </div>
              <h3 className="font-editorial text-2xl text-white sm:text-3xl">
                Tune the Dynamic Island &amp; Magnetic pull response in real time.
              </h3>
              <p className="text-xs text-[#A997A0] sm:text-sm">{springProfile.description}</p>
            </div>

            {/* 3 Spring Preset Magnetic Selectors */}
            <div className="flex flex-wrap gap-2.5">
              {(Object.keys(SPRING_PROFILES) as SpringProfileId[]).map((id) => {
                const prof = SPRING_PROFILES[id];
                const isSelected = prof.id === springProfile.id;
                return (
                  <MagneticButton
                    key={prof.id}
                    variant={isSelected ? 'rose-amber' : 'obsidian'}
                    size="md"
                    strength={prof.magneticPull}
                    onClick={() => {
                      setSpringProfileId(prof.id);
                      triggerLiveActivity(
                        {
                          title: `Physics: ${prof.label}`,
                          subtitle: `Stiffness k=${prof.stiffness} · Damping ζ=${prof.damping} · Pull ${(
                            prof.magneticPull * 100
                          ).toFixed(0)}%`,
                          badge: 'CALIBRATED',
                          accent: 'rose',
                        },
                        2800
                      );
                    }}
                  >
                    <span>{prof.label}</span>
                  </MagneticButton>
                );
              })}
            </div>
          </div>

          {/* Instant Morph Stress-Test Strip */}
          <div className="mt-6 flex flex-wrap items-center justify-between gap-4 border-t border-white/10 pt-5">
            <div className="font-mono-tech flex flex-wrap items-center gap-4 text-[11px] text-[#A997A0]">
              <span>
                STIFFNESS <strong className="text-white">{springProfile.stiffness}</strong>
              </span>
              <span>
                DAMPING <strong className="text-[#FF6B8B]">{springProfile.damping}</strong>
              </span>
              <span>
                MASS <strong className="text-[#FBBF24]">{springProfile.mass}</strong>
              </span>
            </div>

            <div className="flex flex-wrap items-center gap-2">
              <MagneticButton
                variant="plum-glass"
                size="sm"
                onClick={() => setMode('menu')}
              >
                <Zap className="h-3 w-3 text-[#FF6B8B]" />
                <span>Test Menu Morph</span>
              </MagneticButton>

              <MagneticButton
                variant="plum-glass"
                size="sm"
                onClick={() => {
                  if (!isPlaying) toggleAudio();
                  setMode('audio');
                }}
              >
                <Zap className="h-3 w-3 text-[#FBBF24]" />
                <span>Test Audio Morph</span>
              </MagneticButton>

              <MagneticButton
                variant="plum-glass"
                size="sm"
                onClick={() => setMode('session')}
              >
                <Zap className="h-3 w-3 text-[#FF6B8B]" />
                <span>Test Session Drawer</span>
              </MagneticButton>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};
