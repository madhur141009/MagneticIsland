import React, { useRef, useState } from 'react';
import { motion, useMotionValue, useSpring } from 'motion/react';
import { useIslandController } from '@/hooks/useIslandController';
import { useReducedMotionPref } from '@/hooks/useReducedMotion';
import { soundEngine } from '@/utils/soundEngine';

interface MagneticButtonProps {
  children: React.ReactNode;
  onClick?: (e: React.MouseEvent<HTMLButtonElement>) => void;
  className?: string;
  innerClassName?: string;
  strength?: number;
  variant?: 'obsidian' | 'rose-amber' | 'plum-glass' | 'outline';
  size?: 'sm' | 'md' | 'lg';
  ariaLabel?: string;
  title?: string;
  type?: 'button' | 'submit';
  disabled?: boolean;
  onDisplacementChange?: (dx: number, dy: number) => void;
}

export const MagneticButton: React.FC<MagneticButtonProps> = ({
  children,
  onClick,
  className = '',
  innerClassName = '',
  strength,
  variant = 'obsidian',
  size = 'md',
  ariaLabel,
  title,
  type = 'button',
  disabled = false,
  onDisplacementChange,
}) => {
  const btnRef = useRef<HTMLButtonElement | null>(null);
  const { springProfile, setMagnetTarget } = useIslandController();
  const { reducedMotion } = useReducedMotionPref();
  const [hovered, setHovered] = useState(false);

  const effectiveStrength = strength ?? springProfile.magneticPull;

  const rawX = useMotionValue(0);
  const rawY = useMotionValue(0);
  const innerRawX = useMotionValue(0);
  const innerRawY = useMotionValue(0);

  const springCfg = {
    stiffness: Math.max(180, springProfile.stiffness * 0.72),
    damping: Math.max(12, springProfile.damping * 0.65),
    mass: 0.48,
  };

  const x = useSpring(rawX, springCfg);
  const y = useSpring(rawY, springCfg);
  const innerX = useSpring(innerRawX, springCfg);
  const innerY = useSpring(innerRawY, springCfg);

  const handlePointerMove = (e: React.PointerEvent<HTMLButtonElement>) => {
    if (disabled || !btnRef.current) return;
    const rect = btnRef.current.getBoundingClientRect();
    const relX = e.clientX - (rect.left + rect.width / 2);
    const relY = e.clientY - (rect.top + rect.height / 2);

    const pctX = ((e.clientX - rect.left) / Math.max(1, rect.width)) * 100;
    const pctY = ((e.clientY - rect.top) / Math.max(1, rect.height)) * 100;
    btnRef.current.style.setProperty('--mx', `${pctX.toFixed(1)}%`);
    btnRef.current.style.setProperty('--my', `${pctY.toFixed(1)}%`);

    if (!reducedMotion) {
      const dx = relX * effectiveStrength;
      const dy = relY * effectiveStrength;
      rawX.set(dx);
      rawY.set(dy);
      innerRawX.set(dx * 0.48);
      innerRawY.set(dy * 0.48);
      onDisplacementChange?.(dx, dy);
    }

    setMagnetTarget({
      x: rect.left + rect.width / 2 + (reducedMotion ? 0 : relX * effectiveStrength * 0.6),
      y: rect.top + rect.height / 2 + (reducedMotion ? 0 : relY * effectiveStrength * 0.6),
      width: rect.width,
      height: rect.height,
    });
  };

  const handlePointerEnter = () => {
    if (disabled) return;
    setHovered(true);
    soundEngine.playMagneticTick(1.0);
  };

  const handlePointerLeave = () => {
    setHovered(false);
    rawX.set(0);
    rawY.set(0);
    innerRawX.set(0);
    innerRawY.set(0);
    onDisplacementChange?.(0, 0);
    setMagnetTarget(null);
  };

  const variantClasses: Record<NonNullable<MagneticButtonProps['variant']>, string> = {
    obsidian:
      'border border-white/15 bg-[#140F11]/90 text-[#F7F1F3] hover:border-[#FF6B8B]/60 shadow-[0_12px_36px_rgba(0,0,0,0.55)]',
    'rose-amber':
      'border border-[#FF6B8B]/50 bg-gradient-to-r from-[#FF6B8B] to-[#FBBF24] text-[#0D0A0B] font-semibold shadow-[0_12px_40px_rgba(255,107,139,0.32)]',
    'plum-glass':
      'border border-white/12 bg-[#22181D]/80 text-[#F7F1F3] backdrop-blur-xl hover:border-[#FBBF24]/55 shadow-[0_14px_40px_rgba(0,0,0,0.45)]',
    outline:
      'border border-white/20 bg-transparent text-[#F7F1F3] hover:border-[#FF6B8B]/70 hover:bg-[#22181D]/45',
  };

  const sizeClasses: Record<NonNullable<MagneticButtonProps['size']>, string> = {
    sm: 'px-3.5 py-1.5 text-xs gap-1.5',
    md: 'px-5 py-2.5 text-xs sm:text-sm gap-2',
    lg: 'px-7 py-3.5 text-sm sm:text-base gap-2.5',
  };

  return (
    <motion.button
      ref={btnRef}
      type={type}
      disabled={disabled}
      aria-label={ariaLabel}
      title={title}
      onPointerEnter={handlePointerEnter}
      onPointerMove={handlePointerMove}
      onPointerLeave={handlePointerLeave}
      onClick={(e) => {
        soundEngine.playMagneticTick(1.32);
        onClick?.(e);
      }}
      style={{
        x: reducedMotion ? 0 : x,
        y: reducedMotion ? 0 : y,
        ['--mx' as string]: '50%',
        ['--my' as string]: '50%',
      }}
      whileTap={reducedMotion ? undefined : { scale: 0.95 }}
      className={`group relative inline-flex cursor-pointer items-center justify-center overflow-hidden rounded-full select-none transition-colors duration-200 ${variantClasses[variant]} ${sizeClasses[size]} ${className}`}
    >
      {/* Specular Cursor-Tracking Halo inside button */}
      {variant !== 'rose-amber' && (
        <span
          aria-hidden="true"
          style={{
            opacity: hovered ? 1 : 0,
            background:
              'radial-gradient(120px circle at var(--mx) var(--my), rgba(255,107,139,0.28), rgba(251,191,36,0.12) 45%, transparent 75%)',
          }}
          className="pointer-events-none absolute inset-0 transition-opacity duration-300"
        />
      )}

      {/* Dual-Parallax Inner Layer */}
      <motion.span
        style={{
          x: reducedMotion ? 0 : innerX,
          y: reducedMotion ? 0 : innerY,
        }}
        className={`relative z-10 inline-flex items-center justify-center gap-2 ${innerClassName}`}
      >
        {children}
      </motion.span>
    </motion.button>
  );
};
