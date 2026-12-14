import React, { createContext, useCallback, useContext, useEffect, useRef, useState } from 'react';
import { AMBIENT_TRACKS, soundEngine } from '@/utils/soundEngine';

export type IslandMode = 'idle' | 'menu' | 'audio' | 'session' | 'live-activity';
export type IslandDock = 'top' | 'bottom';
export type SpringProfileId = 'crisp' | 'elastic' | 'silk';

export interface SpringConfig {
  id: SpringProfileId;
  label: string;
  stiffness: number;
  damping: number;
  mass: number;
  magneticPull: number;
  description: string;
}

export const SPRING_PROFILES: Record<SpringProfileId, SpringConfig> = {
  crisp: {
    id: 'crisp',
    label: 'Apple Crisp',
    stiffness: 420,
    damping: 30,
    mass: 0.78,
    magneticPull: 0.42,
    description: 'Taut hardware-locked spring with minimal overshoot (k=420, ζ=30).',
  },
  elastic: {
    id: 'elastic',
    label: 'Liquid Bounce',
    stiffness: 340,
    damping: 17,
    mass: 0.85,
    magneticPull: 0.58,
    description: 'Expressive kinetic overshoot and stronger magnetic pull (k=340, ζ=17).',
  },
  silk: {
    id: 'silk',
    label: 'Obsidian Silk',
    stiffness: 240,
    damping: 28,
    mass: 1.0,
    magneticPull: 0.34,
    description: 'Slow, museum-damped architectural glide (k=240, ζ=28).',
  },
};

export interface LiveActivityPayload {
  title: string;
  subtitle: string;
  badge?: string;
  accent?: 'rose' | 'amber';
}

export interface MagnetHoverTarget {
  x: number;
  y: number;
  width: number;
  height: number;
  label?: string;
}

interface IslandContextValue {
  mode: IslandMode;
  setMode: (mode: IslandMode) => void;
  dock: IslandDock;
  setDock: (dock: IslandDock) => void;
  toggleDock: () => void;
  springProfile: SpringConfig;
  setSpringProfileId: (id: SpringProfileId) => void;
  activeScene: string;
  setActiveScene: (scene: string) => void;
  // Audio state
  isPlaying: boolean;
  trackIndex: number;
  volume: number;
  toggleAudio: () => void;
  selectTrack: (idx: number) => void;
  nextTrack: () => void;
  prevTrack: () => void;
  changeVolume: (v: number) => void;
  // Live Activity toast morph
  liveActivity: LiveActivityPayload | null;
  triggerLiveActivity: (payload: LiveActivityPayload, durationMs?: number) => void;
  // Magnetic cursor target
  magnetTarget: MagnetHoverTarget | null;
  setMagnetTarget: (target: MagnetHoverTarget | null) => void;
}

const IslandContext = createContext<IslandContextValue | null>(null);

export const IslandControllerProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [mode, setModeState] = useState<IslandMode>('idle');
  const [dock, setDock] = useState<IslandDock>('top');
  const [springId, setSpringProfileId] = useState<SpringProfileId>('crisp');
  const [activeScene, setActiveScene] = useState('01');

  const [isPlaying, setIsPlaying] = useState(false);
  const [trackIndex, setTrackIndex] = useState(0);
  const [volume, setVolume] = useState(0.55);

  const [liveActivity, setLiveActivity] = useState<LiveActivityPayload | null>(null);
  const [magnetTarget, setMagnetTarget] = useState<MagnetHoverTarget | null>(null);
  const activityTimerRef = useRef<number | null>(null);

  const setMode = useCallback((next: IslandMode) => {
    if (activityTimerRef.current) {
      window.clearTimeout(activityTimerRef.current);
      activityTimerRef.current = null;
    }
    setModeState(next);
  }, []);

  const toggleDock = useCallback(() => {
    setDock((prev) => {
      const next = prev === 'top' ? 'bottom' : 'top';
      return next;
    });
    soundEngine.playMagneticTick(1.15);
  }, []);

  const toggleAudio = useCallback(() => {
    const playing = soundEngine.togglePlay();
    setIsPlaying(playing);
    setTrackIndex(soundEngine.getCurrentTrackIndex());
  }, []);

  const selectTrack = useCallback((idx: number) => {
    const wrapped = ((idx % AMBIENT_TRACKS.length) + AMBIENT_TRACKS.length) % AMBIENT_TRACKS.length;
    soundEngine.startTrack(wrapped);
    setTrackIndex(wrapped);
    setIsPlaying(true);
  }, []);

  const nextTrack = useCallback(() => {
    selectTrack(trackIndex + 1);
  }, [selectTrack, trackIndex]);

  const prevTrack = useCallback(() => {
    selectTrack(trackIndex - 1);
  }, [selectTrack, trackIndex]);

  const changeVolume = useCallback((v: number) => {
    soundEngine.setVolume(v);
    setVolume(v);
  }, []);

  const triggerLiveActivity = useCallback((payload: LiveActivityPayload, durationMs = 3600) => {
    if (activityTimerRef.current) {
      window.clearTimeout(activityTimerRef.current);
    }
    setLiveActivity(payload);
    setModeState('live-activity');
    activityTimerRef.current = window.setTimeout(() => {
      setModeState((current) => (current === 'live-activity' ? 'idle' : current));
    }, durationMs);
  }, []);

  useEffect(() => {
    return () => {
      if (activityTimerRef.current) window.clearTimeout(activityTimerRef.current);
      soundEngine.pause();
    };
  }, []);

  return (
    <IslandContext.Provider
      value={{
        mode,
        setMode,
        dock,
        setDock,
        toggleDock,
        springProfile: SPRING_PROFILES[springId],
        setSpringProfileId,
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
        magnetTarget,
        setMagnetTarget,
      }}
    >
      {children}
    </IslandContext.Provider>
  );
};

export const useIslandController = () => {
  const ctx = useContext(IslandContext);
  if (!ctx) {
    throw new Error('useIslandController must be used within IslandControllerProvider');
  }
  return ctx;
};
