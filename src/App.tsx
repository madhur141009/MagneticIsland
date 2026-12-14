import { motion, useScroll, useSpring } from 'motion/react';
import { ReducedMotionProvider } from '@/hooks/useReducedMotion';
import { SmoothScrollProvider } from '@/components/SmoothScrollProvider';
import { IslandControllerProvider } from '@/hooks/useIslandController';
import { DynamicIslandNav } from '@/components/DynamicIslandNav';
import { MagneticCursor } from '@/components/MagneticCursor';
import { HeroMagneticScene } from '@/components/HeroMagneticScene';
import { MagneticFieldLabScene } from '@/components/MagneticFieldLabScene';
import { KineticMagneticTypeScene } from '@/components/KineticMagneticTypeScene';
import { HolographicKeepsakeScene } from '@/components/HolographicKeepsakeScene';
import { MagneticFinaleScene } from '@/components/MagneticFinaleScene';
import { SceneTransition } from '@/components/SceneTransition';
import { EditorialFooter } from '@/components/EditorialFooter';

function TopProgressHairline() {
  const { scrollYProgress } = useScroll();
  const scaleX = useSpring(scrollYProgress, {
    stiffness: 180,
    damping: 30,
    restDelta: 0.001,
  });

  return (
    <motion.div
      aria-hidden="true"
      style={{ scaleX }}
      className="pointer-events-none fixed top-0 right-0 left-0 z-[60] h-[2px] origin-left bg-gradient-to-r from-[#FF6B8B] via-[#FBBF24] to-[#FF6B8B]"
    />
  );
}

export function App() {
  return (
    <ReducedMotionProvider>
      <SmoothScrollProvider>
        <IslandControllerProvider>
          <div className="relative min-h-screen w-full overflow-x-clip bg-[#0D0A0B] text-[#F7F1F3]">
            {/* Tactile Film Grain Overlay */}
            <div
              aria-hidden="true"
              className="film-grain pointer-events-none fixed inset-0 z-30 opacity-[0.12] mix-blend-overlay"
            />

            {/* Top Scroll Hairline + Desktop Magnetic Cursor Reticle */}
            <TopProgressHairline />
            <MagneticCursor />

            {/* Core Star Feature: Spring-Morphing Dynamic Island Navigation (Top or Bottom Dock) */}
            <DynamicIslandNav />

            <main>
              {/* SCENE 01: Immersive 3D Magnetic Opening & Island Constellation */}
              <HeroMagneticScene />

              {/* TRANSITION 01 -> 02: Luminous Energy Wave + Spark Dissolution */}
              <SceneTransition
                variant="energy-spark-wave"
                codeLabel="Boundary 01 → 02 // Luminous Wave & Spark Dissolution"
                caption="Attracting scattered particles into dipole alignment"
              />

              {/* SCENE 02: Magnetic Field & Scroll-Assembled Particle Regeneration Lab */}
              <MagneticFieldLabScene />

              {/* TRANSITION 02 -> 03: Organic Torn-Strata Clip-Path Reconstruction */}
              <SceneTransition
                variant="organic-clip-strata"
                codeLabel="Boundary 02 → 03 // Layered Strata Reconstruction"
                caption="Plum-espresso planes unfold into elastic typography"
              />

              {/* SCENE 03: Kinetic Magnetic Typography & Live Island Spring Physics Tuner */}
              <KineticMagneticTypeScene />

              {/* TRANSITION 03 -> 04: Horizontal Scroll-Driven Camera Pan & Glass Shutters */}
              <SceneTransition
                variant="horizontal-glass-shutters"
                codeLabel="Boundary 03 → 04 // Lateral Perspective Pan"
                caption="Sliding architectural louvers into the object archive"
              />

              {/* SCENE 04: Digital Keepsakes — Holographic Foil CSS + 3D Flip + Island Audio Sync */}
              <HolographicKeepsakeScene />

              {/* TRANSITION 04 -> 05: Expanding Radial Aperture & 3D Ring Flythrough */}
              <SceneTransition
                variant="radial-iris-flythrough"
                codeLabel="Boundary 04 → 05 // Radial Aperture Flythrough"
                caption="Converging toward liquid veil and closing signature"
              />

              {/* SCENE 05: Final Impressions — Liquid Cursor Reveal & Magnetic Convergence */}
              <MagneticFinaleScene />
            </main>

            <EditorialFooter />
          </div>
        </IslandControllerProvider>
      </SmoothScrollProvider>
    </ReducedMotionProvider>
  );
}

export default App;
