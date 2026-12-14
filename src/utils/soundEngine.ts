export interface AmbientTrack {
  id: string;
  numeral: string;
  title: string;
  subtitle: string;
  durationLabel: string;
  baseFreqs: number[];
  filterHz: number;
  lfoRate: number;
  accent: string;
}

export const AMBIENT_TRACKS: AmbientTrack[] = [
  {
    id: 'obsidian-resonance',
    numeral: '01',
    title: 'Obsidian Resonance',
    subtitle: 'Harmonic Study // 110 Hz Sub-Architecture',
    durationLabel: '03:42',
    baseFreqs: [110, 164.81, 220, 277.18, 329.63],
    filterHz: 680,
    lfoRate: 0.14,
    accent: '#FF6B8B',
  },
  {
    id: 'crystalline-drift',
    numeral: '02',
    title: 'Crystalline Drift',
    subtitle: 'Form Studies // Suspended Glass Fifths',
    durationLabel: '04:18',
    baseFreqs: [146.83, 220, 293.66, 369.99, 440],
    filterHz: 960,
    lfoRate: 0.22,
    accent: '#FBBF24',
  },
  {
    id: 'amber-pulse',
    numeral: '03',
    title: 'Warm Amber Pulse',
    subtitle: 'Spatial Rhythm // Detuned Analog Choir',
    durationLabel: '02:56',
    baseFreqs: [98.0, 146.83, 196.0, 246.94, 392.0],
    filterHz: 540,
    lfoRate: 0.31,
    accent: '#FF6B8B',
  },
];

class SpatialSoundEngine {
  private ctx: AudioContext | null = null;
  private masterGain: GainNode | null = null;
  private analyser: AnalyserNode | null = null;
  private padGain: GainNode | null = null;
  private filterNode: BiquadFilterNode | null = null;
  private lfoOsc: OscillatorNode | null = null;
  private activeOscs: OscillatorNode[] = [];
  private freqData: Uint8Array<ArrayBuffer> | null = null;

  private isPlaying = false;
  private volume = 0.55;
  private currentTrackIndex = 0;

  private ensureContext(): AudioContext | null {
    if (typeof window === 'undefined') return null;
    if (!this.ctx) {
      const AudioCtx =
        window.AudioContext ||
        (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
      if (!AudioCtx) return null;
      this.ctx = new AudioCtx();
      this.masterGain = this.ctx.createGain();
      this.masterGain.gain.value = this.volume;

      this.analyser = this.ctx.createAnalyser();
      this.analyser.fftSize = 64;
      this.analyser.smoothingTimeConstant = 0.82;
      this.freqData = new Uint8Array(new ArrayBuffer(this.analyser.frequencyBinCount));

      this.masterGain.connect(this.analyser);
      this.analyser.connect(this.ctx.destination);
    }
    if (this.ctx.state === 'suspended') {
      this.ctx.resume().catch(() => {});
    }
    return this.ctx;
  }

  public startTrack(trackIndex = this.currentTrackIndex): void {
    const ctx = this.ensureContext();
    if (!ctx || !this.masterGain) return;

    this.stopOscillatorsOnly();
    this.currentTrackIndex = ((trackIndex % AMBIENT_TRACKS.length) + AMBIENT_TRACKS.length) % AMBIENT_TRACKS.length;
    const track = AMBIENT_TRACKS[this.currentTrackIndex];

    const padGain = ctx.createGain();
    padGain.gain.setValueAtTime(0.0001, ctx.currentTime);
    padGain.gain.exponentialRampToValueAtTime(0.26, ctx.currentTime + 1.1);

    const filter = ctx.createBiquadFilter();
    filter.type = 'lowpass';
    filter.frequency.setValueAtTime(track.filterHz, ctx.currentTime);
    filter.Q.setValueAtTime(2.2, ctx.currentTime);

    // Subtle slow LFO breathing on the filter cutoff
    const lfo = ctx.createOscillator();
    const lfoGain = ctx.createGain();
    lfo.type = 'sine';
    lfo.frequency.setValueAtTime(track.lfoRate, ctx.currentTime);
    lfoGain.gain.setValueAtTime(track.filterHz * 0.35, ctx.currentTime);
    lfo.connect(lfoGain);
    lfoGain.connect(filter.frequency);
    lfo.start();

    const oscs: OscillatorNode[] = [];
    track.baseFreqs.forEach((freq, idx) => {
      const osc = ctx.createOscillator();
      const voiceGain = ctx.createGain();
      osc.type = idx % 2 === 0 ? 'sine' : 'triangle';
      // Gentle analog detune for lush spatial warmth
      osc.frequency.setValueAtTime(freq, ctx.currentTime);
      osc.detune.setValueAtTime((idx - 2) * 5.5, ctx.currentTime);
      voiceGain.gain.setValueAtTime(0.18 / (1 + idx * 0.28), ctx.currentTime);

      osc.connect(voiceGain);
      voiceGain.connect(filter);
      osc.start();
      oscs.push(osc);
    });

    filter.connect(padGain);
    padGain.connect(this.masterGain);

    this.padGain = padGain;
    this.filterNode = filter;
    this.lfoOsc = lfo;
    this.activeOscs = oscs;
    this.isPlaying = true;
  }

  private stopOscillatorsOnly(): void {
    const ctx = this.ctx;
    if (ctx && this.padGain) {
      try {
        this.padGain.gain.cancelScheduledValues(ctx.currentTime);
        this.padGain.gain.setTargetAtTime(0.0001, ctx.currentTime, 0.15);
      } catch {
        // Ignore cleanup scheduling errors
      }
    }
    const oldOscs = this.activeOscs;
    const oldLfo = this.lfoOsc;
    this.activeOscs = [];
    this.lfoOsc = null;
    this.filterNode = null;

    setTimeout(() => {
      oldOscs.forEach((o) => {
        try {
          o.stop();
          o.disconnect();
        } catch {
          // Ignore already stopped
        }
      });
      if (oldLfo) {
        try {
          oldLfo.stop();
          oldLfo.disconnect();
        } catch {
          // Ignore
        }
      }
    }, 260);
  }

  public pause(): void {
    this.isPlaying = false;
    this.stopOscillatorsOnly();
  }

  public togglePlay(): boolean {
    if (this.isPlaying) {
      this.pause();
      return false;
    } else {
      this.startTrack(this.currentTrackIndex);
      return true;
    }
  }

  public setVolume(v: number): void {
    this.volume = Math.max(0, Math.min(1, v));
    if (this.ctx && this.masterGain) {
      this.masterGain.gain.setTargetAtTime(this.volume, this.ctx.currentTime, 0.06);
    }
  }

  public getVolume(): number {
    return this.volume;
  }

  public getIsPlaying(): boolean {
    return this.isPlaying;
  }

  public getCurrentTrackIndex(): number {
    return this.currentTrackIndex;
  }

  // Subtle crystalline micro-interaction chime when audio context is already unlocked
  public playMagneticTick(pitchMultiplier = 1): void {
    if (!this.ctx || this.ctx.state !== 'running' || !this.masterGain) return;
    const now = this.ctx.currentTime;
    const osc = this.ctx.createOscillator();
    const g = this.ctx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(520 * pitchMultiplier, now);
    osc.frequency.exponentialRampToValueAtTime(880 * pitchMultiplier, now + 0.045);

    g.gain.setValueAtTime(0.035, now);
    g.gain.exponentialRampToValueAtTime(0.0001, now + 0.065);

    osc.connect(g);
    g.connect(this.masterGain);
    osc.start(now);
    osc.stop(now + 0.07);
  }

  public playConfirmationChord(): void {
    const ctx = this.ensureContext();
    if (!ctx || !this.masterGain) return;
    const now = ctx.currentTime;
    [523.25, 659.25, 783.99, 1046.5].forEach((freq, i) => {
      const osc = ctx.createOscillator();
      const g = ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(freq, now + i * 0.055);
      g.gain.setValueAtTime(0.0001, now + i * 0.055);
      g.gain.linearRampToValueAtTime(0.06, now + i * 0.055 + 0.03);
      g.gain.exponentialRampToValueAtTime(0.0001, now + i * 0.055 + 0.55);
      osc.connect(g);
      g.connect(this.masterGain!);
      osc.start(now + i * 0.055);
      osc.stop(now + i * 0.055 + 0.6);
    });
  }

  public getSpectrumBars(barCount = 16): number[] {
    if (!this.isPlaying || !this.analyser || !this.freqData) {
      return Array.from({ length: barCount }, () => 0.14);
    }
    this.analyser.getByteFrequencyData(this.freqData);
    const out: number[] = [];
    const usableBins = Math.max(4, Math.floor(this.freqData.length * 0.65));
    const t = performance.now() * 0.004;
    for (let i = 0; i < barCount; i++) {
      const binIdx = Math.min(usableBins - 1, Math.floor((i / barCount) * usableBins));
      const raw = this.freqData[binIdx] / 255;
      // Blend real FFT energy with organic harmonic ripple so low drones look expressive across all bars
      const harmonicWave = (Math.sin(t + i * 0.65) * 0.5 + 0.5) * 0.35;
      out.push(Math.min(1, Math.max(0.16, raw * 0.85 + harmonicWave + (this.filterNode ? 0.12 : 0))));
    }
    return out;
  }
}

export const soundEngine = new SpatialSoundEngine();
