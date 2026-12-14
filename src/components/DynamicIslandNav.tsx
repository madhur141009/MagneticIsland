import React, { useEffect, useRef, useState } from 'react';
import {
  AnimatePresence,
  motion,
  useMotionValue,
  useScroll,
  useSpring,
} from 'motion/react';
import {
  ArrowUpDown,
  CalendarClock,
  Check,
  Compass,
  Disc3,
  Eye,
  EyeOff,
  Pause,
  Play,
  SkipBack,
  SkipForward,
  Sparkles,
  Volume2,
  Waves,
  X,
} from 'lucide-react';
import { SCENE_NAV, SESSION_TOPICS, SESSION_WINDOWS } from '@/data/scenes';
import { IslandMode, useIslandController } from '@/hooks/useIslandController';
import { useSmoothScroll } from '@/components/SmoothScrollProvider';
import { useReducedMotionPref } from '@/hooks/useReducedMotion';
import { AMBIENT_TRACKS, soundEngine } from '@/utils/soundEngine';

export const DynamicIslandNav: React.FC = () => {
  const {
    mode,
    setMode,
    dock,
    toggleDock,
    springProfile,
    activeScene,
    setActiveScene,
    isPlaying,
    trackIndex,
    volume,
    toggleAudio,
    selectTrack,
    nextTrack,
    prevTrack,
    changeVolume,
    liveActivity,
    triggerLiveActivity,
    setMagnetTarget,
  } = useIslandController();

  const { scrollToSection } = useSmoothScroll();
  const { reducedMotion, toggleReducedMotion } = useReducedMotionPref();
  const { scrollYProgress } = useScroll();

  const islandRef = useRef<HTMLDivElement | null>(null);
  const [scrollPct, setScrollPct] = useState(0);
  const [bars, setBars] = useState<number[]>(() => Array.from({ length: 20 }, () => 0.18));

  // Session drawer form state
  const [selectedWindow, setSelectedWindow] = useState(SESSION_WINDOWS[1].id);
  const [selectedTopic, setSelectedTopic] = useState(SESSION_TOPICS[0]);
  const [sessionNote, setSessionNote] = useState('');

  // Subtle magnetic pull on the compact island shell itself
  const shellRawX = useMotionValue(0);
  const shellRawY = useMotionValue(0);
  const shellX = useSpring(shellRawX, { stiffness: 300, damping: 24, mass: 0.5 });
  const shellY = useSpring(shellRawY, { stiffness: 300, damping: 24, mass: 0.5 });

  // Track global scroll percentage & active scene
  useEffect(() => {
    const unsub = scrollYProgress.on('change', (v) => {
      setScrollPct(Math.round(Math.max(0, Math.min(1, v)) * 100));
    });

    const onScroll = () => {
      const mid = window.innerHeight * 0.45;
      for (let i = SCENE_NAV.length - 1; i >= 0; i--) {
        const el = document.getElementById(SCENE_NAV[i].id);
        if (el) {
          const rect = el.getBoundingClientRect();
          if (rect.top <= mid) {
            setActiveScene(SCENE_NAV[i].index);
            break;
          }
        }
      }
    };

    window.addEventListener('scroll', onScroll, { passive: true });
    onScroll();
    return () => {
      unsub();
      window.removeEventListener('scroll', onScroll);
    };
  }, [scrollYProgress, setActiveScene]);

  // Real-time Web Audio spectrum visualizer loop when playing or in audio mode
  useEffect(() => {
    if (!isPlaying && mode !== 'audio') return;
    let rafId = 0;
    let lastUpdate = 0;
    const tick = (now: number) => {
      if (now - lastUpdate > 48) {
        setBars(soundEngine.getSpectrumBars(20));
        lastUpdate = now;
      }
      if (!reducedMotion) {
        rafId = requestAnimationFrame(tick);
      }
    };
    rafId = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(rafId);
  }, [isPlaying, mode, reducedMotion]);

  // Close expanded island on Escape or outside click
  useEffect(() => {
    if (mode === 'idle' || mode === 'live-activity') return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setMode('idle');
    };
    const onPointerDown = (e: PointerEvent) => {
      if (islandRef.current && !islandRef.current.contains(e.target as Node)) {
        setMode('idle');
      }
    };
    window.addEventListener('keydown', onKeyDown);
    window.addEventListener('pointerdown', onPointerDown);
    return () => {
      window.removeEventListener('keydown', onKeyDown);
      window.removeEventListener('pointerdown', onPointerDown);
    };
  }, [mode, setMode]);

  const handleShellPointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!islandRef.current) return;
    const rect = islandRef.current.getBoundingClientRect();
    const pctX = ((e.clientX - rect.left) / Math.max(1, rect.width)) * 100;
    const pctY = ((e.clientY - rect.top) / Math.max(1, rect.height)) * 100;
    islandRef.current.style.setProperty('--ix', `${pctX.toFixed(1)}%`);
    islandRef.current.style.setProperty('--iy', `${pctY.toFixed(1)}%`);

    if (!reducedMotion && mode === 'idle') {
      const dx = (e.clientX - (rect.left + rect.width / 2)) * 0.14;
      const dy = (e.clientY - (rect.top + rect.height / 2)) * 0.22;
      shellRawX.set(dx);
      shellRawY.set(dy);
    }
  };

  const handleShellPointerLeave = () => {
    shellRawX.set(0);
    shellRawY.set(0);
    setMagnetTarget(null);
  };

  const handleConfirmSession = (e: React.FormEvent) => {
    e.preventDefault();
    const slot = SESSION_WINDOWS.find((w) => w.id === selectedWindow) || SESSION_WINDOWS[0];
    soundEngine.playConfirmationChord();
    triggerLiveActivity(
      {
        title: `${selectedTopic} // ${slot.label}`,
        subtitle: `Window locked for ${slot.time}${sessionNote.trim() ? ` · ${sessionNote.trim()}` : ''}`,
        badge: 'CONFIRMED',
        accent: 'rose',
      },
      4200
    );
    setSessionNote('');
  };

  const currentSceneObj = SCENE_NAV.find((s) => s.index === activeScene) || SCENE_NAV[0];
  const currentTrack = AMBIENT_TRACKS[trackIndex] || AMBIENT_TRACKS[0];

  // Morphing width targets per state
  const widthByMode: Record<IslandMode, string> = {
    idle: 'min(94vw, 436px)',
    'live-activity': 'min(94vw, 456px)',
    audio: 'min(94vw, 510px)',
    session: 'min(94vw, 520px)',
    menu: 'min(94vw, 660px)',
  };

  const springTransition = reducedMotion
    ? { duration: 0.18 }
    : {
        type: 'spring' as const,
        stiffness: springProfile.stiffness,
        damping: springProfile.damping,
        mass: springProfile.mass,
      };

  const circumference = 2 * Math.PI * 9;
  const strokeDashoffset = circumference - (scrollPct / 100) * circumference;

  return (
    <>
      {/* Subtle Backdrop Dimmer when expanded into Menu / Audio / Session */}
      <AnimatePresence>
        {(mode === 'menu' || mode === 'audio' || mode === 'session') && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.22 }}
            aria-hidden="true"
            className="pointer-events-none fixed inset-0 z-40 bg-[#0D0A0B]/45 backdrop-blur-[3px]"
          />
        )}
      </AnimatePresence>

      {/* Floating Top OR Bottom Dynamic Island Anchor */}
      <div
        className={`pointer-events-none fixed right-0 left-0 z-50 flex justify-center px-3 ${
          dock === 'top' ? 'top-3.5 sm:top-5' : 'bottom-4 sm:bottom-6'
        }`}
      >
        <motion.div
          ref={islandRef}
          layout
          onPointerMove={handleShellPointerMove}
          onPointerLeave={handleShellPointerLeave}
          style={{
            width: widthByMode[mode],
            x: reducedMotion ? 0 : shellX,
            y: reducedMotion ? 0 : shellY,
            ['--ix' as string]: '50%',
            ['--iy' as string]: '50%',
          }}
          animate={{
            borderRadius: mode === 'idle' || mode === 'live-activity' ? 999 : 30,
          }}
          transition={springTransition}
          role="navigation"
          aria-label="Dynamic Island Morphing Navigation"
          className="pointer-events-auto relative overflow-hidden border border-white/15 bg-[#0D0A0B]/92 shadow-[0_24px_70px_rgba(0,0,0,0.82),0_0_0_1px_rgba(255,107,139,0.12)] backdrop-blur-2xl"
        >
          {/* Specular Ambient Rim Glow inside Island */}
          <div
            aria-hidden="true"
            style={{
              background:
                'radial-gradient(240px circle at var(--ix) var(--iy), rgba(255,107,139,0.18), rgba(251,191,36,0.08) 45%, transparent 75%)',
            }}
            className="pointer-events-none absolute inset-0"
          />

          <AnimatePresence mode="popLayout" initial={false}>
            {/* =========================================================
                STATE 1: COMPACT IDLE CAPSULE
            ========================================================= */}
            {mode === 'idle' && (
              <motion.div
                key="island-idle"
                initial={reducedMotion ? { opacity: 0 } : { opacity: 0, scale: 0.92, filter: 'blur(6px)' }}
                animate={{ opacity: 1, scale: 1, filter: 'blur(0px)' }}
                exit={reducedMotion ? { opacity: 0 } : { opacity: 0, scale: 0.93, filter: 'blur(6px)' }}
                transition={{ duration: 0.2, ease: 'easeOut' }}
                className="relative z-10 flex h-12 items-center justify-between gap-2 px-2.5 sm:px-3"
              >
                {/* Left: Scroll Ring + Active Scene Trigger */}
                <button
                  type="button"
                  onClick={() => {
                    soundEngine.playMagneticTick(1.1);
                    setMode('menu');
                  }}
                  className="group flex min-w-0 cursor-pointer items-center gap-2.5 rounded-full py-1 pr-2.5 pl-1 text-left transition-colors hover:bg-white/5"
                >
                  <div className="relative flex h-6 w-6 shrink-0 items-center justify-center">
                    <svg className="h-6 w-6 -rotate-90" viewBox="0 0 24 24">
                      <circle
                        cx="12"
                        cy="12"
                        r="9"
                        fill="none"
                        stroke="rgba(255,255,255,0.14)"
                        strokeWidth="2"
                      />
                      <circle
                        cx="12"
                        cy="12"
                        r="9"
                        fill="none"
                        stroke="url(#islandGrad)"
                        strokeWidth="2"
                        strokeLinecap="round"
                        strokeDasharray={circumference}
                        strokeDashoffset={strokeDashoffset}
                      />
                      <defs>
                        <linearGradient id="islandGrad" x1="0" y1="0" x2="1" y2="1">
                          <stop offset="0%" stopColor="#FF6B8B" />
                          <stop offset="100%" stopColor="#FBBF24" />
                        </linearGradient>
                      </defs>
                    </svg>
                    <span className="h-1.5 w-1.5 rounded-full bg-[#FF6B8B] shadow-[0_0_8px_#FF6B8B]" />
                  </div>

                  <div className="relative h-4 overflow-hidden truncate">
                    <AnimatePresence mode="popLayout" initial={false}>
                      <motion.div
                        key={currentSceneObj.index}
                        initial={reducedMotion ? { opacity: 0 } : { y: 12, opacity: 0 }}
                        animate={{ y: 0, opacity: 1 }}
                        exit={reducedMotion ? { opacity: 0 } : { y: -12, opacity: 0 }}
                        transition={{ type: 'spring', stiffness: 420, damping: 28 }}
                        className="flex items-center gap-1.5"
                      >
                        <span className="font-mono-tech text-[10px] font-medium text-[#FBBF24]">
                          {currentSceneObj.index}
                        </span>
                        <span className="truncate text-xs font-medium text-[#F7F1F3] group-hover:text-white">
                          {currentSceneObj.label}
                        </span>
                      </motion.div>
                    </AnimatePresence>
                  </div>
                </button>

                {/* Right: 3 Compact Magnetic Mode Triggers (Menu / Audio / Dialogue) */}
                <div className="flex shrink-0 items-center gap-1">
                  {/* Menu Matrix Pill */}
                  <button
                    type="button"
                    onClick={() => {
                      soundEngine.playMagneticTick(1.15);
                      setMode('menu');
                    }}
                    title="Expand Scene Preview Menu"
                    className="font-mono-tech flex cursor-pointer items-center gap-1 rounded-full border border-white/10 bg-[#22181D]/85 px-2.5 py-1.5 text-[10px] tracking-[0.12em] text-[#F7F1F3]/90 uppercase transition-all hover:scale-105 hover:border-[#FF6B8B]/60 hover:text-white"
                  >
                    <Compass className="h-3 w-3 text-[#FF6B8B]" />
                    <span className="hidden xs:inline sm:inline">Menu</span>
                  </button>

                  {/* Audio Player Pill with Live Mini Waveform */}
                  <button
                    type="button"
                    onClick={() => {
                      soundEngine.playMagneticTick(1.25);
                      setMode('audio');
                    }}
                    title="Expand Spatial Soundscape Player"
                    className={`flex cursor-pointer items-center gap-1.5 rounded-full border px-2.5 py-1.5 text-[10px] transition-all hover:scale-105 ${
                      isPlaying
                        ? 'border-[#FBBF24]/50 bg-[#2E2027] text-[#FBBF24]'
                        : 'border-white/10 bg-[#22181D]/85 text-[#F7F1F3]/85 hover:border-[#FBBF24]/50'
                    }`}
                  >
                    {isPlaying ? (
                      <span className="flex h-3 items-end gap-[2px]">
                        {[0, 4, 8, 12].map((bIdx, idx) => (
                          <span
                            key={bIdx}
                            style={{
                              height: `${Math.max(25, Math.round((bars[bIdx] || 0.35) * 100))}%`,
                            }}
                            className={`w-[2px] rounded-full ${
                              idx % 2 === 0 ? 'bg-[#FF6B8B]' : 'bg-[#FBBF24]'
                            }`}
                          />
                        ))}
                      </span>
                    ) : (
                      <Waves className="h-3 w-3 text-[#FBBF24]" />
                    )}
                    <span className="font-mono-tech hidden tracking-[0.12em] uppercase sm:inline">
                      Audio
                    </span>
                  </button>

                  {/* Session / Dialogue Drawer Pill */}
                  <button
                    type="button"
                    onClick={() => {
                      soundEngine.playMagneticTick(1.35);
                      setMode('session');
                    }}
                    title="Open Spatial Session Drawer"
                    className="font-mono-tech flex cursor-pointer items-center gap-1 rounded-full bg-gradient-to-r from-[#FF6B8B] to-[#FBBF24] px-2.5 py-1.5 text-[10px] font-semibold tracking-[0.12em] text-[#0D0A0B] uppercase shadow-[0_0_16px_rgba(255,107,139,0.3)] transition-transform hover:scale-105"
                  >
                    <Sparkles className="h-3 w-3" />
                    <span>Session</span>
                  </button>
                </div>
              </motion.div>
            )}

            {/* =========================================================
                STATE 2: LIVE ACTIVITY CONFIRMATION / TELEMETRY CAPSULE
            ========================================================= */}
            {mode === 'live-activity' && liveActivity && (
              <motion.div
                key="island-live-activity"
                initial={reducedMotion ? { opacity: 0 } : { opacity: 0, scale: 0.9, filter: 'blur(8px)' }}
                animate={{ opacity: 1, scale: 1, filter: 'blur(0px)' }}
                exit={reducedMotion ? { opacity: 0 } : { opacity: 0, scale: 0.92, filter: 'blur(6px)' }}
                transition={{ duration: 0.24 }}
                onClick={() => setMode('idle')}
                className="relative z-10 flex cursor-pointer items-center justify-between gap-3 px-4 py-3"
              >
                <div className="flex min-w-0 items-center gap-3">
                  <motion.div
                    initial={{ scale: 0 }}
                    animate={{ scale: 1 }}
                    transition={{ type: 'spring', stiffness: 450, damping: 18 }}
                    className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-gradient-to-tr from-[#FF6B8B] to-[#FBBF24] text-[#0D0A0B] shadow-[0_0_20px_rgba(255,107,139,0.45)]"
                  >
                    <Check className="h-4 w-4 stroke-[2.5]" />
                  </motion.div>
                  <div className="min-w-0">
                    <div className="truncate text-xs font-semibold text-white sm:text-sm">
                      {liveActivity.title}
                    </div>
                    <div className="truncate text-[11px] text-[#A997A0]">
                      {liveActivity.subtitle}
                    </div>
                  </div>
                </div>
                {liveActivity.badge && (
                  <span className="font-mono-tech shrink-0 rounded-full border border-[#FBBF24]/40 bg-[#2E2027] px-2.5 py-1 text-[9px] tracking-[0.18em] text-[#FBBF24] uppercase">
                    {liveActivity.badge}
                  </span>
                )}
              </motion.div>
            )}

            {/* =========================================================
                STATE 3: EXPANDED MENU PREVIEW MATRIX
            ========================================================= */}
            {mode === 'menu' && (
              <motion.div
                key="island-menu"
                initial={reducedMotion ? { opacity: 0 } : { opacity: 0, scale: 0.95, filter: 'blur(8px)' }}
                animate={{ opacity: 1, scale: 1, filter: 'blur(0px)' }}
                exit={reducedMotion ? { opacity: 0 } : { opacity: 0, scale: 0.95, filter: 'blur(8px)' }}
                transition={{ duration: 0.22 }}
                className="relative z-10 p-4 sm:p-5"
              >
                {/* Header Row */}
                <div className="mb-4 flex flex-wrap items-center justify-between gap-2 border-b border-white/10 pb-3">
                  <div className="flex items-center gap-2">
                    <span className="h-2 w-2 rounded-full bg-gradient-to-r from-[#FF6B8B] to-[#FBBF24]" />
                    <span className="font-mono-tech text-[10px] tracking-[0.22em] text-[#FBBF24] uppercase">
                      Spatial Scene Matrix // {scrollPct}% Traversed
                    </span>
                  </div>

                  <div className="flex items-center gap-1.5">
                    <button
                      type="button"
                      onClick={toggleDock}
                      className="font-mono-tech flex cursor-pointer items-center gap-1 rounded-full border border-white/12 bg-[#22181D] px-2.5 py-1 text-[10px] tracking-[0.14em] text-[#F7F1F3] uppercase transition-colors hover:border-[#FBBF24]"
                    >
                      <ArrowUpDown className="h-3 w-3 text-[#FBBF24]" />
                      <span>Dock: {dock}</span>
                    </button>

                    <button
                      type="button"
                      onClick={toggleReducedMotion}
                      className="font-mono-tech flex cursor-pointer items-center gap-1 rounded-full border border-white/12 bg-[#22181D] px-2.5 py-1 text-[10px] tracking-[0.14em] text-[#A997A0] uppercase transition-colors hover:text-white"
                    >
                      {reducedMotion ? <EyeOff className="h-3 w-3" /> : <Eye className="h-3 w-3" />}
                      <span>{reducedMotion ? 'Calm' : 'Full'}</span>
                    </button>

                    <button
                      type="button"
                      onClick={() => setMode('idle')}
                      aria-label="Collapse Dynamic Island"
                      className="flex h-7 w-7 cursor-pointer items-center justify-center rounded-full border border-white/12 bg-[#140F11] text-[#A997A0] transition-colors hover:border-[#FF6B8B] hover:text-white"
                    >
                      <X className="h-3.5 w-3.5" />
                    </button>
                  </div>
                </div>

                {/* Visual Scene Preview Cards */}
                <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2">
                  {SCENE_NAV.map((scene, idx) => {
                    const isActive = scene.index === activeScene;
                    return (
                      <button
                        key={scene.id}
                        type="button"
                        onClick={() => {
                          scrollToSection(`#${scene.id}`);
                          triggerLiveActivity(
                            {
                              title: `${scene.index} // ${scene.label}`,
                              subtitle: scene.mechanism,
                              badge: 'NAVIGATING',
                              accent: idx % 2 === 0 ? 'rose' : 'amber',
                            },
                            2400
                          );
                        }}
                        className={`group flex cursor-pointer items-center gap-3 rounded-2xl border p-2.5 text-left transition-all ${
                          idx === SCENE_NAV.length - 1 ? 'sm:col-span-2' : ''
                        } ${
                          isActive
                            ? 'border-[#FF6B8B]/60 bg-[#2E2027]/85 shadow-[0_8px_28px_rgba(255,107,139,0.16)]'
                            : 'border-white/10 bg-[#140F11]/85 hover:border-white/25 hover:bg-[#22181D]'
                        }`}
                      >
                        <div className="relative h-12 w-14 shrink-0 overflow-hidden rounded-xl border border-white/10">
                          <img
                            src={scene.previewImage}
                            alt=""
                            className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-110"
                          />
                          <span className="font-mono-tech absolute inset-0 flex items-center justify-center bg-[#0D0A0B]/45 text-[10px] font-semibold text-white">
                            {scene.index}
                          </span>
                        </div>

                        <div className="min-w-0 flex-1">
                          <div className="flex items-center justify-between gap-2">
                            <span className="truncate text-xs font-semibold text-white sm:text-sm">
                              {scene.title}
                            </span>
                            {isActive && (
                              <span className="h-1.5 w-1.5 shrink-0 rounded-full bg-[#FBBF24] shadow-[0_0_8px_#FBBF24]" />
                            )}
                          </div>
                          <div className="font-mono-tech mt-0.5 truncate text-[10px] text-[#A997A0]">
                            {scene.mechanism}
                          </div>
                        </div>
                      </button>
                    );
                  })}
                </div>

                {/* Direct Cross-State Morph Strip */}
                <div className="mt-3.5 flex items-center justify-between border-t border-white/10 pt-3">
                  <span className="font-mono-tech text-[10px] tracking-[0.16em] text-[#A997A0] uppercase">
                    Spring: {springProfile.label}
                  </span>
                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() => setMode('audio')}
                      className="font-mono-tech cursor-pointer rounded-full border border-white/12 bg-[#22181D] px-3 py-1 text-[10px] tracking-[0.14em] text-[#FBBF24] uppercase hover:border-[#FBBF24]"
                    >
                      Audio Deck →
                    </button>
                    <button
                      type="button"
                      onClick={() => setMode('session')}
                      className="font-mono-tech cursor-pointer rounded-full bg-gradient-to-r from-[#FF6B8B] to-[#FBBF24] px-3 py-1 text-[10px] font-semibold tracking-[0.14em] text-[#0D0A0B] uppercase"
                    >
                      Session Drawer →
                    </button>
                  </div>
                </div>
              </motion.div>
            )}

            {/* =========================================================
                STATE 4: EXPANDED GENERATIVE WEB-AUDIO SOUNDSCAPE PLAYER
            ========================================================= */}
            {mode === 'audio' && (
              <motion.div
                key="island-audio"
                initial={reducedMotion ? { opacity: 0 } : { opacity: 0, scale: 0.94, filter: 'blur(8px)' }}
                animate={{ opacity: 1, scale: 1, filter: 'blur(0px)' }}
                exit={reducedMotion ? { opacity: 0 } : { opacity: 0, scale: 0.94, filter: 'blur(8px)' }}
                transition={{ duration: 0.22 }}
                className="relative z-10 p-4 sm:p-5"
              >
                {/* Top Track Info Row */}
                <div className="flex items-center justify-between gap-3">
                  <div className="flex min-w-0 items-center gap-3">
                    <div
                      className={`flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl border border-white/15 bg-gradient-to-br from-[#FF6B8B]/30 via-[#22181D] to-[#FBBF24]/30 ${
                        isPlaying && !reducedMotion ? 'animate-spin [animation-duration:9s]' : ''
                      }`}
                    >
                      <Disc3 className="h-6 w-6 text-[#FBBF24]" />
                    </div>
                    <div className="min-w-0">
                      <div className="flex items-center gap-2">
                        <span className="font-mono-tech rounded bg-[#FF6B8B]/20 px-1.5 py-0.5 text-[9px] tracking-[0.16em] text-[#FF6B8B] uppercase">
                          Web-Audio Synth
                        </span>
                        <span className="font-mono-tech text-[10px] text-[#A997A0]">
                          {currentTrack.durationLabel}
                        </span>
                      </div>
                      <h3 className="mt-0.5 truncate text-sm font-semibold text-white sm:text-base">
                        {currentTrack.numeral}. {currentTrack.title}
                      </h3>
                      <p className="truncate text-[11px] text-[#A997A0]">
                        {currentTrack.subtitle}
                      </p>
                    </div>
                  </div>

                  <button
                    type="button"
                    onClick={() => setMode('idle')}
                    aria-label="Minimize audio player"
                    className="flex h-7 w-7 shrink-0 cursor-pointer items-center justify-center rounded-full border border-white/12 bg-[#140F11] text-[#A997A0] hover:border-[#FF6B8B] hover:text-white"
                  >
                    <X className="h-3.5 w-3.5" />
                  </button>
                </div>

                {/* Live 20-Bar Reactive Spectrum Visualizer */}
                <div className="my-4 flex h-14 items-end justify-between gap-1 rounded-2xl border border-white/10 bg-[#140F11]/90 px-3.5 py-2.5">
                  {bars.map((val, idx) => (
                    <div
                      key={idx}
                      style={{
                        height: `${Math.max(16, Math.round(val * 100))}%`,
                        transition: 'height 90ms ease-out',
                      }}
                      className={`flex-1 rounded-full ${
                        idx % 2 === 0
                          ? 'bg-gradient-to-t from-[#FF6B8B]/60 to-[#FF6B8B]'
                          : 'bg-gradient-to-t from-[#FBBF24]/60 to-[#FBBF24]'
                      }`}
                    />
                  ))}
                </div>

                {/* Track Stem Selector Pills */}
                <div className="mb-4 grid grid-cols-3 gap-1.5">
                  {AMBIENT_TRACKS.map((t, idx) => {
                    const selected = idx === trackIndex;
                    return (
                      <button
                        key={t.id}
                        type="button"
                        onClick={() => selectTrack(idx)}
                        className={`font-mono-tech cursor-pointer truncate rounded-xl border px-2.5 py-1.5 text-[10px] tracking-[0.1em] uppercase transition-all ${
                          selected
                            ? 'border-[#FF6B8B]/60 bg-[#2E2027] text-white'
                            : 'border-white/10 bg-[#140F11] text-[#A997A0] hover:text-white'
                        }`}
                      >
                        {t.numeral} · {t.title.split(' ')[0]}
                      </button>
                    );
                  })}
                </div>

                {/* Transport & Volume Controls */}
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={prevTrack}
                      aria-label="Previous ambient stem"
                      className="flex h-9 w-9 cursor-pointer items-center justify-center rounded-full border border-white/12 bg-[#22181D] text-white transition-transform hover:scale-105 hover:border-[#FF6B8B]"
                    >
                      <SkipBack className="h-3.5 w-3.5" />
                    </button>

                    <button
                      type="button"
                      onClick={toggleAudio}
                      aria-label={isPlaying ? 'Pause ambient soundscape' : 'Play ambient soundscape'}
                      className="flex h-10 w-10 cursor-pointer items-center justify-center rounded-full bg-gradient-to-r from-[#FF6B8B] to-[#FBBF24] text-[#0D0A0B] shadow-[0_0_24px_rgba(255,107,139,0.45)] transition-transform hover:scale-105"
                    >
                      {isPlaying ? (
                        <Pause className="h-4 w-4 fill-current" />
                      ) : (
                        <Play className="ml-0.5 h-4 w-4 fill-current" />
                      )}
                    </button>

                    <button
                      type="button"
                      onClick={nextTrack}
                      aria-label="Next ambient stem"
                      className="flex h-9 w-9 cursor-pointer items-center justify-center rounded-full border border-white/12 bg-[#22181D] text-white transition-transform hover:scale-105 hover:border-[#FBBF24]"
                    >
                      <SkipForward className="h-3.5 w-3.5" />
                    </button>
                  </div>

                  {/* Volume Slider */}
                  <div className="flex items-center gap-2 rounded-full border border-white/10 bg-[#140F11] px-3 py-1.5">
                    <Volume2 className="h-3.5 w-3.5 text-[#FBBF24]" />
                    <input
                      type="range"
                      min={0}
                      max={1}
                      step={0.02}
                      value={volume}
                      aria-label="Soundscape volume"
                      onChange={(e) => changeVolume(parseFloat(e.target.value))}
                      className="h-1 w-20 cursor-pointer accent-[#FF6B8B]"
                    />
                  </div>

                  <div className="flex items-center gap-1.5">
                    <button
                      type="button"
                      onClick={() => setMode('menu')}
                      className="font-mono-tech cursor-pointer rounded-full border border-white/12 bg-[#22181D] px-2.5 py-1 text-[10px] text-[#A997A0] uppercase hover:text-white"
                    >
                      Menu
                    </button>
                    <button
                      type="button"
                      onClick={() => setMode('session')}
                      className="font-mono-tech cursor-pointer rounded-full border border-white/12 bg-[#22181D] px-2.5 py-1 text-[10px] text-[#FF6B8B] uppercase hover:border-[#FF6B8B]"
                    >
                      Session
                    </button>
                  </div>
                </div>
              </motion.div>
            )}

            {/* =========================================================
                STATE 5: EXPANDED SPATIAL DIALOGUE / SESSION DRAWER
            ========================================================= */}
            {mode === 'session' && (
              <motion.form
                key="island-session"
                onSubmit={handleConfirmSession}
                initial={reducedMotion ? { opacity: 0 } : { opacity: 0, scale: 0.94, filter: 'blur(8px)' }}
                animate={{ opacity: 1, scale: 1, filter: 'blur(0px)' }}
                exit={reducedMotion ? { opacity: 0 } : { opacity: 0, scale: 0.94, filter: 'blur(8px)' }}
                transition={{ duration: 0.22 }}
                className="relative z-10 p-4 sm:p-5"
              >
                <div className="mb-3.5 flex items-start justify-between gap-3">
                  <div>
                    <div className="flex items-center gap-1.5">
                      <CalendarClock className="h-3.5 w-3.5 text-[#FF6B8B]" />
                      <span className="font-mono-tech text-[10px] tracking-[0.2em] text-[#FBBF24] uppercase">
                        Spatial Dialogue // Reserve Window
                      </span>
                    </div>
                    <h3 className="font-editorial mt-0.5 text-2xl text-white">
                      Initiate a creative form exploration.
                    </h3>
                  </div>

                  <button
                    type="button"
                    onClick={() => setMode('idle')}
                    aria-label="Close session drawer"
                    className="flex h-7 w-7 shrink-0 cursor-pointer items-center justify-center rounded-full border border-white/12 bg-[#140F11] text-[#A997A0] hover:border-[#FF6B8B] hover:text-white"
                  >
                    <X className="h-3.5 w-3.5" />
                  </button>
                </div>

                {/* Time Window Cards */}
                <div className="mb-3 grid grid-cols-3 gap-2">
                  {SESSION_WINDOWS.map((slot) => {
                    const active = slot.id === selectedWindow;
                    return (
                      <button
                        key={slot.id}
                        type="button"
                        onClick={() => {
                          soundEngine.playMagneticTick(1.18);
                          setSelectedWindow(slot.id);
                        }}
                        className={`cursor-pointer rounded-2xl border p-2.5 text-left transition-all ${
                          active
                            ? 'border-[#FF6B8B] bg-[#2E2027] shadow-[0_0_20px_rgba(255,107,139,0.2)]'
                            : 'border-white/10 bg-[#140F11] hover:border-white/25'
                        }`}
                      >
                        <div className="text-xs font-semibold text-white">{slot.label}</div>
                        <div className="font-mono-tech mt-0.5 text-[10px] text-[#FBBF24]">
                          {slot.time}
                        </div>
                      </button>
                    );
                  })}
                </div>

                {/* Topic Discipline Chips */}
                <div className="mb-3 flex flex-wrap gap-1.5">
                  {SESSION_TOPICS.map((topic) => {
                    const active = topic === selectedTopic;
                    return (
                      <button
                        key={topic}
                        type="button"
                        onClick={() => {
                          soundEngine.playMagneticTick(1.08);
                          setSelectedTopic(topic);
                        }}
                        className={`font-mono-tech cursor-pointer rounded-full border px-2.5 py-1 text-[10px] tracking-[0.12em] uppercase transition-colors ${
                          active
                            ? 'border-[#FBBF24] bg-[#22181D] text-[#FBBF24]'
                            : 'border-white/10 bg-[#140F11] text-[#A997A0] hover:text-white'
                        }`}
                      >
                        {topic}
                      </button>
                    );
                  })}
                </div>

                {/* Optional Note + Submit */}
                <div className="flex flex-col gap-2 sm:flex-row">
                  <input
                    type="text"
                    value={sessionNote}
                    onChange={(e) => setSessionNote(e.target.value)}
                    placeholder="Optional studio handle or note..."
                    maxLength={48}
                    className="flex-1 rounded-full border border-white/12 bg-[#140F11] px-4 py-2 text-xs text-white placeholder-[#A997A0]/60 outline-none focus:border-[#FF6B8B]"
                  />
                  <button
                    type="submit"
                    className="font-mono-tech cursor-pointer rounded-full bg-gradient-to-r from-[#FF6B8B] to-[#FBBF24] px-5 py-2 text-[11px] font-semibold tracking-[0.14em] text-[#0D0A0B] uppercase shadow-[0_8px_28px_rgba(255,107,139,0.35)] transition-transform hover:scale-[1.03]"
                  >
                    Confirm Window →
                  </button>
                </div>
              </motion.form>
            )}
          </AnimatePresence>
        </motion.div>
      </div>
    </>
  );
};
