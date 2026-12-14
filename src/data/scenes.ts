import obsidianTorusImg from '@/assets/obsidian-torus-sculpture.jpg';
import amberPrismImg from '@/assets/amber-prism-artifact.jpg';
import chromaticRibbonImg from '@/assets/chromatic-ribbon-sculpture.jpg';

export interface SceneNavEntry {
  id: string;
  index: string;
  label: string;
  title: string;
  mechanism: string;
  previewImage: string;
  accent: string;
}

export const SCENE_NAV: SceneNavEntry[] = [
  {
    id: 'scene-01',
    index: '01',
    label: 'Spatial Explorations',
    title: 'Magnetic Equilibrium',
    mechanism: '3D Orbital Sculpture & Magnetic Action Field',
    previewImage: obsidianTorusImg,
    accent: '#FF6B8B',
  },
  {
    id: 'scene-02',
    index: '02',
    label: 'Visual Experiments',
    title: 'Vector Regeneration Lab',
    mechanism: 'Scroll-Assembled Filaments & Tether Physics',
    previewImage: chromaticRibbonImg,
    accent: '#FBBF24',
  },
  {
    id: 'scene-03',
    index: '03',
    label: 'Form Studies',
    title: 'Elastic Typography & Spring Lab',
    mechanism: 'Magnetic Glyphs & Live Island Physics Tuner',
    previewImage: amberPrismImg,
    accent: '#FF6B8B',
  },
  {
    id: 'scene-04',
    index: '04',
    label: 'The Object Archive',
    title: 'Iridescent Keepsakes',
    mechanism: 'Holographic Foil CSS & 180° 3D Flip',
    previewImage: obsidianTorusImg,
    accent: '#FBBF24',
  },
  {
    id: 'scene-05',
    index: '05',
    label: 'Final Impressions',
    title: 'Liquid Veil & Convergence',
    mechanism: 'Liquid Cursor Reveal & Magnetic Dialogue',
    previewImage: chromaticRibbonImg,
    accent: '#FF6B8B',
  },
];

export interface KeepsakeItem {
  id: string;
  numeral: string;
  tag: string;
  title: string;
  description: string;
  image: string;
  materialSpec: string;
  frequencySpec: string;
  accent: string;
}

export const KEEPSAKE_ITEMS: KeepsakeItem[] = [
  {
    id: 'artifact-01',
    numeral: '01',
    tag: 'Material Stories',
    title: 'Obsidian Torus Relic',
    description:
      'Refractive borosilicate curvature paired with rose-coral caustic dispersion in suspended equilibrium.',
    image: obsidianTorusImg,
    materialSpec: 'IOR 1.54 // SPECULAR FOIL',
    frequencySpec: 'RESONANCE 110 HZ // TRACK 01',
    accent: '#FF6B8B',
  },
  {
    id: 'artifact-02',
    numeral: '02',
    tag: 'The Object Archive',
    title: 'Amber Prism Monolith',
    description:
      'Suspended warm-amber rings and frosted architectural plates capturing slow volumetric light.',
    image: amberPrismImg,
    materialSpec: 'AU-79 // HOLOGRAPHIC MATRIX',
    frequencySpec: 'RESONANCE 146 HZ // TRACK 02',
    accent: '#FBBF24',
  },
  {
    id: 'artifact-03',
    numeral: '03',
    tag: 'Digital Keepsakes',
    title: 'Chromatic Ribbon Form',
    description:
      'Fluid metallic contours folded inside plum-espresso glass, responding elastically to proximity.',
    image: chromaticRibbonImg,
    materialSpec: 'FLUX 08 // IRIDESCENT LAMINA',
    frequencySpec: 'RESONANCE 98 HZ // TRACK 03',
    accent: '#FF6B8B',
  },
];

export interface MagneticNodeSpec {
  id: string;
  code: string;
  title: string;
  caption: string;
  accent: 'rose' | 'amber';
  islandAction: 'menu' | 'audio' | 'session' | 'dock';
  actionLabel: string;
}

export const MAGNETIC_FIELD_NODES: MagneticNodeSpec[] = [
  {
    id: 'node-01',
    code: 'POLE // N-01',
    title: 'Spatial Index Matrix',
    caption: 'Expands the floating capsule into a miniature visual map of all five environments.',
    accent: 'rose',
    islandAction: 'menu',
    actionLabel: 'Morph → Menu',
  },
  {
    id: 'node-02',
    code: 'POLE // S-02',
    title: 'Harmonic Synthesizer',
    caption: 'Unfolds the Web-Audio frequency deck with live spectrum telemetry inside the pill.',
    accent: 'amber',
    islandAction: 'audio',
    actionLabel: 'Morph → Audio',
  },
  {
    id: 'node-03',
    code: 'POLE // E-03',
    title: 'Spatial Dialogue Drawer',
    caption: 'Stretches the island vertically into an interactive session & horizon selector.',
    accent: 'rose',
    islandAction: 'session',
    actionLabel: 'Morph → Session',
  },
  {
    id: 'node-04',
    code: 'POLE // W-04',
    title: 'Polarity Inversion',
    caption: 'Relocates the Dynamic Island anchor smoothly between upper bezel and lower dock.',
    accent: 'amber',
    islandAction: 'dock',
    actionLabel: 'Invert Dock ↕',
  },
];

export const SESSION_WINDOWS = [
  { id: 'dawn', label: 'Dawn Light', time: '09:30 UTC', note: 'Calm atmospheric study' },
  { id: 'zenith', label: 'Meridian', time: '14:00 UTC', note: 'High-contrast form review' },
  { id: 'dusk', label: 'Dusk Horizon', time: '18:30 UTC', note: 'Nocturnal motion lab' },
];

export const SESSION_TOPICS = [
  'Form Studies',
  'Spatial Systems',
  'Visual Rhythm',
  'Motion Architecture',
];
