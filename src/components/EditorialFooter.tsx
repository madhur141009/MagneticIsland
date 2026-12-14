import React from 'react';
import { ArrowUp } from 'lucide-react';
import { SCENE_NAV } from '@/data/scenes';
import { useSmoothScroll } from '@/components/SmoothScrollProvider';
import { useIslandController } from '@/hooks/useIslandController';
import { MagneticButton } from '@/components/MagneticButton';

export const EditorialFooter: React.FC = () => {
  const { scrollToSection } = useSmoothScroll();
  const { dock } = useIslandController();

  return (
    <footer
      className={`relative z-20 border-t border-white/10 bg-[#0D0A0B] px-5 pt-12 sm:px-10 sm:pt-16 ${
        dock === 'bottom' ? 'pb-28 sm:pb-32' : 'pb-12 sm:pb-16'
      }`}
    >
      <div className="mx-auto flex max-w-7xl flex-col justify-between gap-10 md:flex-row md:items-end">
        <div className="space-y-3">
          <div className="flex items-center gap-2">
            <span className="inline-block h-2 w-2 rounded-full bg-gradient-to-r from-[#FF6B8B] to-[#FBBF24]" />
            <span className="font-mono-tech text-[10px] tracking-[0.24em] text-[#A997A0] uppercase">
              Final Impressions // Spatial Colophon
            </span>
          </div>
          <p className="font-editorial text-2xl italic text-[#F7F1F3] sm:text-3xl">
            &ldquo;An exploration of form, dimension and visual rhythm.&rdquo;
          </p>
          <p className="font-mono-tech text-[11px] tracking-[0.16em] text-[#A997A0]/75 uppercase">
            Dynamic Island Morphing Navigation + Magnetic Micro-Interactions
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          {SCENE_NAV.map((scene) => (
            <MagneticButton
              key={scene.id}
              variant="outline"
              size="sm"
              strength={0.44}
              onClick={() => scrollToSection(`#${scene.id}`)}
            >
              <span className="font-mono-tech text-[10px] tracking-[0.14em] uppercase">
                {scene.index}. {scene.label}
              </span>
            </MagneticButton>
          ))}

          <MagneticButton
            variant="obsidian"
            size="sm"
            strength={0.5}
            onClick={() => scrollToSection(0)}
          >
            <span className="font-mono-tech text-[10px] tracking-[0.16em] uppercase">
              Origin
            </span>
            <ArrowUp className="h-3.5 w-3.5 text-[#FBBF24]" />
          </MagneticButton>
        </div>
      </div>
    </footer>
  );
};
