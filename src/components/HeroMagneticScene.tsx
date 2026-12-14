import React, { useRef, useState } from 'react';
import { motion, useMotionValueEvent, useScroll, useTransform } from 'motion/react';
import { ArrowDown, ArrowUpDown, CalendarClock, Compass, Waves } from 'lucide-react';
import { ShaderGradientCanvas } from '@/components/ShaderGradientCanvas';
import { ThreeSculptureStage } from '@/components/ThreeSculptureStage';
import { MagneticButton } from '@/components/MagneticButton';
import { useIslandController } from '@/hooks/useIslandController';
import { useReducedMotionPref } from '@/hooks/useReducedMotion';
import { useSmoothScroll } from '@/components/SmoothScrollProvider';

export const HeroMagneticScene: React.FC = () => {
  const sectionRef = useRef<HTMLElement | null>(null);
  const {
    mode,
    setMode,
    dock,
    toggleDock,
    isPlaying,
    toggleAudio,
    triggerLiveActivity,
    springProfile,
  } = useIslandController();
  const { reducedMotion } = useReducedMotionPref();
  const { scrollToSection } = useSmoothScroll();

  const [scrollP, setScrollP] = useState(0);
  const [liveDelta, setLiveDelta] = useState<{ dx: number; dy: number }>({ dx: 0, dy: 0 });

  const { scrollYProgress } = useScroll({
    target: sectionRef,
    offset: ['start start', 'end start'],
  });

  useMotionValueEvent(scrollYProgress, 'change', (v) => {
    setScrollP(v);
  });

  // Scroll-driven depth plane separation
  const titleY = useTransform(scrollYProgress, [0, 1], ['0%', '-28%']);
  const subY = useTransform(scrollYProgress, [0, 1], ['0%', '-14%']);
  const controlsY = useTransform(scrollYProgress, [0, 1], ['0%', '22%']);
  const heroOpacity = useTransform(scrollYProgress, [0, 0.82], [1, 0]);
  const ringRotate = useTransform(scrollYProgress, [0, 1], [0, 75]);

  return (
    <section
      id="scene-01"
      ref={sectionRef}
      className="relative min-h-[118vh] w-full overflow-hidden bg-[#0D0A0B]"
    >
      {/* LAYER 0: Living Grainy ShaderGradient Atmosphere */}
      <div className="pointer-events-none absolute inset-0 z-0 opacity-75">
        <ShaderGradientCanvas variant="rose-amber" intensity={1.1} />
        <div
          className="absolute inset-0"
          style={{
            background:
              'radial-gradient(circle at 50% 45%, rgba(13,10,11,0.18) 0%, rgba(13,10,11,0.88) 78%, #0D0A0B 100%)',
          }}
        />
      </div>

      {/* LAYER 1: Scroll-Linked 3D Metallic Orbital Sculpture (z-[1], strictly behind text) */}
      <ThreeSculptureStage progress={scrollP} mode="peripheral-rings" />

      {/* Decorative Architectural SVG Field Ring (z-[2], pointer-events-none) */}
      <motion.div
        aria-hidden="true"
        style={{ rotate: reducedMotion ? 0 : ringRotate, opacity: heroOpacity }}
        className="pointer-events-none absolute inset-0 z-[2] flex items-center justify-center"
      >
        <svg
          viewBox="0 0 800 800"
          className="h-[72vw] max-h-[680px] w-[72vw] max-w-[680px] opacity-25"
        >
          <circle
            cx="400"
            cy="400"
            r="330"
            fill="none"
            stroke="rgba(255,107,139,0.35)"
            strokeWidth="1"
            strokeDasharray="4 10"
          />
          <circle
            cx="400"
            cy="400"
            r="255"
            fill="none"
            stroke="rgba(251,191,36,0.28)"
            strokeWidth="1"
          />
          <line x1="40" y1="400" x2="115" y2="400" stroke="rgba(247,241,243,0.35)" />
          <line x1="685" y1="400" x2="760" y2="400" stroke="rgba(247,241,243,0.35)" />
          <line x1="400" y1="40" x2="400" y2="115" stroke="rgba(247,241,243,0.35)" />
          <line x1="400" y1="685" x2="400" y2="760" stroke="rgba(247,241,243,0.35)" />
        </svg>
      </motion.div>

      {/* LAYER 10: Foreground Editorial Typography & Magnetic Constellation */}
      <motion.div
        style={{ opacity: reducedMotion ? 1 : heroOpacity }}
        className="relative z-10 mx-auto flex min-h-screen max-w-7xl flex-col justify-between px-5 pt-24 pb-12 sm:px-10 sm:pt-28 sm:pb-16"
      >
        {/* Top Micro-Telemetry Row */}
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div className="flex items-center gap-2.5">
            <span className="h-2 w-2 rounded-full bg-[#FF6B8B] shadow-[0_0_12px_#FF6B8B]" />
            <span className="font-mono-tech text-[11px] tracking-[0.22em] text-[#FBBF24] uppercase">
              Fragment No. 01 // Spatial Explorations
            </span>
          </div>

          <div className="font-mono-tech hidden items-center gap-4 rounded-full border border-white/10 bg-[#140F11]/75 px-4 py-1.5 text-[10px] tracking-[0.16em] text-[#A997A0] uppercase backdrop-blur-md md:flex">
            <span>
              ISLAND STATE: <strong className="text-[#FF6B8B]">{mode}</strong>
            </span>
            <span className="text-white/20">|</span>
            <span>
              MAGNETIC Δ:{' '}
              <strong className="text-[#FBBF24]">
                {liveDelta.dx.toFixed(1)}, {liveDelta.dy.toFixed(1)} px
              </strong>
            </span>
          </div>
        </div>

        {/* Center Monumental Split-Depth Headline + Magnetic Trigger Constellation */}
        <div className="my-auto py-10 text-center">
          <motion.div style={{ y: reducedMotion ? 0 : titleY }}>
            <p className="font-editorial mx-auto mb-3 text-xl italic text-[#FBBF24] sm:text-3xl">
              An exploration of form, dimension and visual rhythm.
            </p>

            <h1 className="mx-auto max-w-5xl leading-[0.94] tracking-tight">
              <span className="font-portal block text-[12.5vw] text-[#F7F1F3] sm:text-[9.2vw] lg:text-[118px]">
                MAGNETIC
              </span>
              <span className="mt-1 flex flex-wrap items-center justify-center gap-x-4 gap-y-1">
                <span
                  className="font-portal text-[11vw] text-transparent sm:text-[8vw] lg:text-[102px]"
                  style={{ WebkitTextStroke: '1.5px rgba(255, 107, 139, 0.85)' }}
                >
                  ISLAND
                </span>
                <span className="font-editorial text-[11vw] italic text-[#F7F1F3] sm:text-[8.4vw] lg:text-[108px]">
                  &amp; Rhythm
                </span>
              </span>
            </h1>
          </motion.div>

          <motion.p
            style={{ y: reducedMotion ? 0 : subY }}
            className="mx-auto mt-6 max-w-xl text-sm leading-relaxed text-[#A997A0] sm:text-base"
          >
            Somewhere between imagination and structure. Glide near any control below to feel
            dual-stage magnetic attraction—or command the floating capsule to stretch with live
            spring physics.
          </motion.p>

          {/* Primary Magnetic Action Constellation */}
          <motion.div
            style={{ y: reducedMotion ? 0 : controlsY }}
            className="mt-9 flex flex-wrap items-center justify-center gap-3.5 sm:gap-4"
          >
            <MagneticButton
              variant="rose-amber"
              size="lg"
              strength={0.54}
              onDisplacementChange={(dx, dy) => setLiveDelta({ dx, dy })}
              onClick={() => setMode(mode === 'session' ? 'idle' : 'session')}
            >
              <CalendarClock className="h-4 w-4" />
              <span>Initiate Dialogue Drawer</span>
            </MagneticButton>

            <MagneticButton
              variant="plum-glass"
              size="lg"
              strength={0.52}
              onDisplacementChange={(dx, dy) => setLiveDelta({ dx, dy })}
              onClick={() => {
                if (!isPlaying) toggleAudio();
                setMode('audio');
              }}
            >
              <Waves className="h-4 w-4 text-[#FBBF24]" />
              <span>{isPlaying ? 'Open Live Audio Synth' : 'Ignite Soundscape'}</span>
            </MagneticButton>

            <MagneticButton
              variant="obsidian"
              size="lg"
              strength={0.52}
              onDisplacementChange={(dx, dy) => setLiveDelta({ dx, dy })}
              onClick={() => setMode(mode === 'menu' ? 'idle' : 'menu')}
            >
              <Compass className="h-4 w-4 text-[#FF6B8B]" />
              <span>Expand Menu Matrix</span>
            </MagneticButton>

            <MagneticButton
              variant="outline"
              size="md"
              strength={0.56}
              onDisplacementChange={(dx, dy) => setLiveDelta({ dx, dy })}
              onClick={() => {
                const nextPos = dock === 'top' ? 'bottom' : 'top';
                toggleDock();
                triggerLiveActivity(
                  {
                    title: `Island Anchored: ${nextPos.toUpperCase()}`,
                    subtitle: `Spring profile ${springProfile.label} (k=${springProfile.stiffness})`,
                    badge: 'DOCK SHIFT',
                    accent: 'amber',
                  },
                  2400
                );
              }}
            >
              <ArrowUpDown className="h-3.5 w-3.5 text-[#FBBF24]" />
              <span>Dock: {dock === 'top' ? 'Top → Bottom' : 'Bottom → Top'}</span>
            </MagneticButton>
          </motion.div>
        </div>

        {/* Bottom Scroll Cue */}
        <div className="flex items-center justify-between border-t border-white/10 pt-5">
          <span className="font-mono-tech text-[10px] tracking-[0.2em] text-[#A997A0] uppercase">
            SPRING k={springProfile.stiffness} · ζ={springProfile.damping} · m={springProfile.mass}
          </span>

          <MagneticButton
            variant="outline"
            size="sm"
            strength={0.45}
            onClick={() => scrollToSection('#scene-02')}
          >
            <span className="font-mono-tech text-[10px] tracking-[0.18em] uppercase">
              Enter Vector Lab
            </span>
            <ArrowDown className="h-3.5 w-3.5 text-[#FF6B8B]" />
          </MagneticButton>
        </div>
      </motion.div>
    </section>
  );
};
