import { ExploreSettings } from './types';

class ExploreSoundEngine {
  private ctx: AudioContext | null = null;
  private masterGain: GainNode | null = null;
  private campusGain: GainNode | null = null;
  private carGain: GainNode | null = null;
  private uiGain: GainNode | null = null;

  private engineOsc: OscillatorNode | null = null;
  private engineSubOsc: OscillatorNode | null = null;
  private ambienceSource: AudioBufferSourceNode | null = null;
  private initialized = false;

  init() {
    if (this.initialized || typeof window === 'undefined') return;
    const AudioCtx = window.AudioContext || (window as any).webkitAudioContext;
    if (!AudioCtx) return;

    try {
      const ctx = new AudioCtx();
      this.ctx = ctx;

      this.masterGain = ctx.createGain();
      this.masterGain.gain.value = 0.7;
      this.masterGain.connect(ctx.destination);

      this.campusGain = ctx.createGain();
      this.campusGain.gain.value = 0.35;
      this.campusGain.connect(this.masterGain);

      this.carGain = ctx.createGain();
      this.carGain.gain.value = 0;
      this.carGain.connect(this.masterGain);

      this.uiGain = ctx.createGain();
      this.uiGain.gain.value = 0.5;
      this.uiGain.connect(this.masterGain);

      // Soft filtered pink-ish wind/campus ambience buffer
      const bufferSize = ctx.sampleRate * 3;
      const noiseBuffer = ctx.createBuffer(1, bufferSize, ctx.sampleRate);
      const output = noiseBuffer.getChannelData(0);
      let b0 = 0;
      let b1 = 0;
      let b2 = 0;
      for (let i = 0; i < bufferSize; i++) {
        const white = Math.random() * 2 - 1;
        b0 = 0.997 * b0 + white * 0.029;
        b1 = 0.985 * b1 + white * 0.032;
        b2 = 0.95 * b2 + white * 0.048;
        output[i] = (b0 + b1 + b2) * 0.09;
      }

      const noise = ctx.createBufferSource();
      noise.buffer = noiseBuffer;
      noise.loop = true;

      const lowpass = ctx.createBiquadFilter();
      lowpass.type = 'lowpass';
      lowpass.frequency.value = 420;

      noise.connect(lowpass);
      lowpass.connect(this.campusGain);
      noise.start();
      this.ambienceSource = noise;

      // Engine synth (low saw + triangle filtered)
      const engFilter = ctx.createBiquadFilter();
      engFilter.type = 'lowpass';
      engFilter.frequency.value = 210;
      engFilter.connect(this.carGain);

      const osc1 = ctx.createOscillator();
      osc1.type = 'sawtooth';
      osc1.frequency.value = 52;
      osc1.connect(engFilter);
      osc1.start();

      const osc2 = ctx.createOscillator();
      osc2.type = 'triangle';
      osc2.frequency.value = 26;
      osc2.connect(engFilter);
      osc2.start();

      this.engineOsc = osc1;
      this.engineSubOsc = osc2;
      this.initialized = true;
    } catch {
      // AudioContext unavailable
    }
  }

  resume() {
    if (!this.initialized) this.init();
    if (this.ctx && this.ctx.state === 'suspended') {
      this.ctx.resume().catch(() => {});
    }
  }

  update(settings: ExploreSettings, active: boolean, inCar: boolean, speedKmh: number) {
    if (!this.initialized || !this.ctx) return;
    const now = this.ctx.currentTime;

    const master = settings.audioMuted || !active ? 0 : 1;
    this.masterGain?.gain.setTargetAtTime(master, now, 0.08);
    this.campusGain?.gain.setTargetAtTime(settings.campusVolume * 0.45, now, 0.1);
    this.uiGain?.gain.setTargetAtTime(settings.uiVolume * 0.55, now, 0.08);

    if (this.carGain && this.engineOsc && this.engineSubOsc) {
      const targetCarVol = inCar && active && !settings.audioMuted ? settings.carVolume * 0.16 : 0;
      this.carGain.gain.setTargetAtTime(targetCarVol, now, 0.06);
      const ratio = Math.min(1, Math.abs(speedKmh) / 90);
      const baseHz = 46 + ratio * 115;
      this.engineOsc.frequency.setTargetAtTime(baseHz, now, 0.05);
      this.engineSubOsc.frequency.setTargetAtTime(baseHz * 0.5, now, 0.05);
    }
  }

  playTone(freq: number, duration = 0.09, type: OscillatorType = 'sine', gainScale = 0.16) {
    if (!this.initialized || !this.ctx || !this.uiGain) return;
    try {
      const now = this.ctx.currentTime;
      const osc = this.ctx.createOscillator();
      const g = this.ctx.createGain();
      osc.type = type;
      osc.frequency.setValueAtTime(freq, now);
      g.gain.setValueAtTime(gainScale, now);
      g.gain.exponentialRampToValueAtTime(0.001, now + duration);
      osc.connect(g);
      g.connect(this.uiGain);
      osc.start(now);
      osc.stop(now + duration + 0.02);
    } catch {
      // ignore
    }
  }

  playChime(kind: 'enter' | 'exit' | 'waypoint' | 'jump') {
    if (!this.initialized) return;
    if (kind === 'enter') {
      this.playTone(440, 0.08, 'triangle', 0.14);
      setTimeout(() => this.playTone(660, 0.12, 'triangle', 0.14), 55);
    } else if (kind === 'exit') {
      this.playTone(580, 0.08, 'triangle', 0.12);
      setTimeout(() => this.playTone(390, 0.11, 'triangle', 0.12), 55);
    } else if (kind === 'waypoint') {
      this.playTone(523, 0.07, 'sine', 0.12);
      setTimeout(() => this.playTone(784, 0.13, 'sine', 0.14), 60);
    } else if (kind === 'jump') {
      this.playTone(220, 0.07, 'sine', 0.08);
    }
  }

  dispose() {
    try {
      this.ambienceSource?.stop();
      this.engineOsc?.stop();
      this.engineSubOsc?.stop();
      this.ctx?.close();
    } catch {
      // ignore
    }
    this.initialized = false;
    this.ctx = null;
  }
}

export const exploreSound = new ExploreSoundEngine();
