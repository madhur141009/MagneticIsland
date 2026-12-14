import React, { useRef, useState } from 'react';
import { motion, useScroll, useTransform } from 'motion/react';
import { Rotate3D, Waves } from 'lucide-react';
import { KEEPSAKE_ITEMS, KeepsakeItem } from '@/data/scenes';
import { ShaderGradientCanvas } from '@/components/ShaderGradientCanvas';
import { MagneticButton } from '@/components/MagneticButton';
import { useIslandController } from '@/hooks/useIslandController';
import { useReducedMotionPref } from '@/hooks/useReducedMotion';
import { soundEngine } from '@/utils/soundEngine';

const KeepsakeMonolith: React.FC<{
  item: KeepsakeItem;
  index: number;
  reducedMotion: boolean;
}> = ({ item, index, reducedMotion }) => {
  const cardRef = useRef<HTMLDivElement | null>(null);
  const [flipped, setFlipped] = useState(false);
  const { selectTrack, setMode } = useIslandController();

  const handlePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (reducedMotion || !cardRef.current) return;
    const rect = cardRef.current.getBoundingClientRect();
    const px = (e.clientX - rect.left) / Math.max(1, rect.width);
    const py = (e.clientY - rect.top) / Math.max(1, rect.height);
    const rx = (0.5 - py) * 18;
    const ry = (px - 0.5) * 20;
    const hyp = Math.min(1, Math.hypot(px - 0.5, py - 0.5) * 1.6);

    cardRef.current.style.setProperty('--mx', `${(px * 100).toFixed(1)}%`);
    cardRef.current.style.setProperty('--my', `${(py * 100).toFixed(1)}%`);
    cardRef.current.style.setProperty('--rx', `${rx.toFixed(2)}deg`);
    cardRef.current.style.setProperty('--ry', `${ry.toFixed(2)}deg`);
    cardRef.current.style.setProperty('--hyp', `${hyp.toFixed(2)}`);
  };

  const handlePointerLeave = () => {
    if (!cardRef.current) return;
    cardRef.current.style.setProperty('--mx', '50%');
    cardRef.current.style.setProperty('--my', '50%');
    cardRef.current.style.setProperty('--rx', '0deg');
    cardRef.current.style.setProperty('--ry', '0deg');
    cardRef.current.style.setProperty('--hyp', '0.25');
  };

  const offsetClass = index === 1 ? 'md:mt-16' : index === 2 ? 'md:mt-6' : 'md:mt-0';

  return (
    <div className={`group relative flex flex-col gap-4 ${offsetClass}`}>
      <div
        ref={cardRef}
        onPointerMove={handlePointerMove}
        onPointerLeave={handlePointerLeave}
        onClick={() => {
          soundEngine.playMagneticTick(1.22);
          setFlipped((prev) => !prev);
        }}
        role="button"
        tabIndex={0}
        onKeyDown={(e) => {
          if (e.key === 'Enter' || e.key === ' ') {
            e.preventDefault();
            setFlipped((prev) => !prev);
          }
        }}
        aria-label={`${item.title} holographic keepsake. Activate to flip 3D object plane.`}
        className="holo-card relative h-[410px] w-full cursor-pointer select-none sm:h-[440px]"
      >
        <div
          className="relative h-full w-full transition-transform duration-700"
          style={{
            transformStyle: 'preserve-3d',
            transform: flipped ? 'rotateY(180deg)' : 'rotateY(0deg)',
          }}
        >
          {/* FRONT FACE: Bespoke 3D Sculpture + Pokémon-Card Holographic Foil CSS */}
          <div
            className="absolute inset-0 flex flex-col justify-between overflow-hidden rounded-3xl border border-white/15 bg-[#22181D] p-6 shadow-[0_30px_80px_rgba(0,0,0,0.65)]"
            style={{ backfaceVisibility: 'hidden' }}
          >
            <img
              src={item.image}
              alt={item.title}
              loading="lazy"
              className="pointer-events-none absolute inset-0 h-full w-full object-cover opacity-90 transition-transform duration-700 group-hover:scale-105"
            />
            <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#0D0A0B] via-[#0D0A0B]/30 to-[#0D0A0B]/45" />

            {/* Iridescent Holographic Foil + Specular Glare Layers */}
            <div className="holo-foil-layer pointer-events-none absolute inset-0 rounded-3xl" />
            <div className="holo-glare-layer pointer-events-none absolute inset-0 rounded-3xl" />

            <div className="relative z-10 flex items-center justify-between">
              <span className="font-mono-tech rounded-full border border-white/15 bg-[#0D0A0B]/70 px-3 py-1 text-[10px] tracking-[0.2em] text-[#FBBF24] uppercase backdrop-blur-md">
                {item.tag}
              </span>
              <span className="font-mono-tech flex items-center gap-1.5 rounded-full border border-white/15 bg-[#0D0A0B]/70 px-2.5 py-1 text-[10px] text-[#F7F1F3]/85 backdrop-blur-md">
                <Rotate3D className="h-3 w-3 text-[#FF6B8B]" />
                3D Flip
              </span>
            </div>

            <div className="relative z-10 space-y-2">
              <div className="font-mono-tech text-[10px] tracking-[0.22em] text-[#FF6B8B] uppercase">
                {item.materialSpec}
              </div>
              <div className="flex items-baseline justify-between gap-3">
                <h3 className="font-editorial text-3xl text-white sm:text-4xl">{item.title}</h3>
                <span className="font-portal text-2xl text-white/30">{item.numeral}</span>
              </div>
              <p className="text-xs leading-relaxed text-[#F7F1F3]/80 sm:text-sm">
                {item.description}
              </p>
            </div>
          </div>

          {/* BACK FACE (180° 3D Flip): ShaderGradient Numeral Stencil & Acoustic Spec */}
          <div
            className="absolute inset-0 flex flex-col justify-between overflow-hidden rounded-3xl border border-[#FF6B8B]/40 bg-[#140F11] p-6 shadow-[0_30px_80px_rgba(0,0,0,0.75)]"
            style={{
              backfaceVisibility: 'hidden',
              transform: 'rotateY(180deg)',
            }}
          >
            <div className="relative flex flex-1 items-center justify-center overflow-hidden rounded-2xl border border-white/10 bg-[#0D0A0B]">
              <ShaderGradientCanvas
                variant={index % 2 === 0 ? 'rose-amber' : 'molten-gold'}
                intensity={1.25}
                className="absolute inset-0"
              />
              <svg
                viewBox="0 0 300 220"
                preserveAspectRatio="xMidYMid slice"
                className="relative z-10 h-full w-full"
              >
                <defs>
                  <mask id={`holo-numeral-mask-${item.id}`}>
                    <rect width="300" height="220" fill="white" />
                    <text
                      x="150"
                      y="162"
                      textAnchor="middle"
                      fill="black"
                      fontFamily="Archivo Black, Arial Black, sans-serif"
                      fontSize="148"
                    >
                      {item.numeral}
                    </text>
                  </mask>
                </defs>
                <rect
                  width="300"
                  height="220"
                  fill="#0D0A0B"
                  mask={`url(#holo-numeral-mask-${item.id})`}
                />
              </svg>
            </div>

            <div className="mt-5 space-y-1.5">
              <div className="flex items-center justify-between">
                <span className="font-mono-tech text-[10px] tracking-[0.2em] text-[#FBBF24] uppercase">
                  {item.frequencySpec}
                </span>
                <span className="font-mono-tech text-[10px] text-[#FF6B8B] uppercase">
                  Tap to Return
                </span>
              </div>
              <p className="text-xs leading-relaxed text-[#A997A0]">
                Each keepsake carries a harmonic stem linked directly to the Dynamic Island
                synthesizer.
              </p>
            </div>
          </div>
        </div>
      </div>

      {/* Magnetic Companion Trigger below each Keepsake */}
      <div className="flex items-center justify-between px-1">
        <span className="font-mono-tech text-[10px] tracking-[0.16em] text-[#A997A0] uppercase">
          {item.frequencySpec.split('//')[0]}
        </span>
        <MagneticButton
          variant="obsidian"
          size="sm"
          strength={0.54}
          onClick={() => {
            selectTrack(index);
            setMode('audio');
          }}
        >
          <Waves className="h-3 w-3 text-[#FBBF24]" />
          <span className="font-mono-tech text-[10px] tracking-[0.12em] uppercase">
            Play Stem in Island
          </span>
        </MagneticButton>
      </div>
    </div>
  );
};

export const HolographicKeepsakeScene: React.FC = () => {
  const sectionRef = useRef<HTMLElement | null>(null);
  const { reducedMotion } = useReducedMotionPref();

  const { scrollYProgress } = useScroll({
    target: sectionRef,
    offset: ['start end', 'end start'],
  });

  const bgWordX = useTransform(scrollYProgress, [0, 1], ['-8%', '8%']);

  return (
    <section
      id="scene-04"
      ref={sectionRef}
      className="relative overflow-hidden bg-[#140F11] py-24 sm:py-32"
    >
      <div className="pointer-events-none absolute inset-0 z-0 opacity-45">
        <ShaderGradientCanvas variant="plum-mist" intensity={0.85} />
      </div>

      <motion.div
        aria-hidden="true"
        style={{ x: reducedMotion ? 0 : bgWordX }}
        className="font-portal pointer-events-none absolute top-14 left-0 z-[1] whitespace-nowrap text-[18vw] leading-none text-transparent opacity-15 select-none"
      >
        <span style={{ WebkitTextStroke: '1px rgba(255,107,139,0.45)' }}>KEEPSAKES</span>
      </motion.div>

      <div className="relative z-10 mx-auto max-w-7xl px-5 sm:px-10">
        <div className="mb-14 flex flex-col justify-between gap-6 md:mb-20 md:flex-row md:items-end">
          <div className="max-w-2xl">
            <div className="flex items-center gap-2.5">
              <span className="h-1.5 w-1.5 rounded-full bg-[#FBBF24]" />
              <span className="font-mono-tech text-[11px] tracking-[0.22em] text-[#FBBF24] uppercase">
                Scene 04 // The Object Archive &amp; Digital Keepsakes
              </span>
            </div>
            <h2 className="font-editorial mt-3 text-4xl leading-[1.06] text-white sm:text-6xl">
              Iridescent artifacts paired with{' '}
              <span className="italic text-[#FF6B8B]">magnetic resonance</span>.
            </h2>
          </div>

          <p className="max-w-sm text-sm leading-relaxed text-[#A997A0]">
            Tilt any monolith to refract holographic foil layers, click to flip 180° in 3D space, or
            magnetically dispatch its resonant stem into the Dynamic Island.
          </p>
        </div>

        <div className="grid grid-cols-1 gap-8 md:grid-cols-3 lg:gap-10">
          {KEEPSAKE_ITEMS.map((item, idx) => (
            <KeepsakeMonolith
              key={item.id}
              item={item}
              index={idx}
              reducedMotion={reducedMotion}
            />
          ))}
        </div>
      </div>
    </section>
  );
};
