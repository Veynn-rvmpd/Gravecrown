/**
 * Motor de audio procedural Web Audio para GRAVECROWN.
 * Drones oscuros por bioma, campana de iglesia, cuervo lejano y SFX de combate.
 */

const BIOME_FREQS = {
  menu: [55, 82.41, 110, 116.54],
  catacumbas: [49, 73.42, 98, 103.83],
  osario: [43.65, 65.41, 92.5, 130.81],
  pantano: [41.2, 61.74, 87.31, 110],
  capilla: [51.91, 77.78, 103.83, 155.56],
  forja: [38.89, 58.27, 77.78, 116.54],
  biblioteca: [46.25, 69.3, 98, 138.59],
  selva: [43.65, 65.41, 82.41, 123.47],
  trono: [36.71, 55, 73.42, 109.99]
};

class SoundEngine {
  constructor() {
    this.ctx = null;
    this.masterGain = null;
    this.droneNodes = [];
    this.currentBiome = null;
    this.volume = 0.55;
    this.muted = false;
    this.ambientTimer = null;
  }

  ensureContext() {
    if (this.ctx) {
      if (this.ctx.state === 'suspended') {
        this.ctx.resume().catch(() => {});
      }
      return this.ctx;
    }
    const AudioCtx = window.AudioContext || window.webkitAudioContext;
    if (!AudioCtx) return null;
    this.ctx = new AudioCtx();
    this.masterGain = this.ctx.createGain();
    this.masterGain.gain.value = this.muted ? 0 : this.volume;
    this.masterGain.connect(this.ctx.destination);
    return this.ctx;
  }

  applySettings({ masterVolume, muted }) {
    if (typeof masterVolume === 'number') this.volume = Math.max(0, Math.min(1, masterVolume));
    if (typeof muted === 'boolean') this.muted = muted;
    if (this.masterGain && this.ctx) {
      this.masterGain.gain.setTargetAtTime(this.muted ? 0 : this.volume, this.ctx.currentTime, 0.08);
    }
  }

  startBiomeDrone(biomeId = 'menu') {
    if (this.currentBiome === biomeId && this.droneNodes.length > 0) return;
    this.currentBiome = biomeId;
    const ctx = this.ensureContext();
    if (!ctx) return;

    this.stopDrone();
    const freqs = BIOME_FREQS[biomeId] || BIOME_FREQS.menu;
    const filter = ctx.createBiquadFilter();
    filter.type = 'lowpass';
    filter.frequency.value = biomeId === 'forja' ? 280 : 210;
    filter.Q.value = 1.6;

    const droneGain = ctx.createGain();
    droneGain.gain.value = 0.001;
    droneGain.gain.linearRampToValueAtTime(0.14, ctx.currentTime + 1.8);

    filter.connect(droneGain);
    droneGain.connect(this.masterGain);

    const oscs = freqs.map((f, idx) => {
      const osc = ctx.createOscillator();
      osc.type = idx === 0 ? 'sawtooth' : idx === 3 ? 'triangle' : 'sine';
      osc.frequency.value = f;
      osc.detune.value = (idx - 1.5) * 6;
      const g = ctx.createGain();
      g.gain.value = idx === 0 ? 0.35 : 0.2;
      osc.connect(g);
      g.connect(filter);
      osc.start();
      return osc;
    });

    // LFO lento sobre el filtro
    const lfo = ctx.createOscillator();
    const lfoGain = ctx.createGain();
    lfo.frequency.value = 0.09;
    lfoGain.gain.value = 65;
    lfo.connect(lfoGain);
    lfoGain.connect(filter.frequency);
    lfo.start();

    this.droneNodes = [...oscs, lfo, filter, droneGain];

    if (this.ambientTimer) clearInterval(this.ambientTimer);
    this.ambientTimer = setInterval(() => {
      if (this.muted || !this.ctx || this.ctx.state !== 'running') return;
      if (this.currentBiome === 'menu' && Math.random() < 0.45) {
        this.playBell();
      } else if (Math.random() < 0.25) {
        this.playRaven();
      }
    }, 11000);
  }

  stopDrone() {
    for (const node of this.droneNodes) {
      try {
        if (typeof node.stop === 'function') node.stop();
        node.disconnect();
      } catch {
        // Ignorado
      }
    }
    this.droneNodes = [];
  }

  playBell() {
    const ctx = this.ensureContext();
    if (!ctx || this.muted) return;
    const now = ctx.currentTime;
    const partials = [146.83, 293.66, 352, 440, 622.25];
    partials.forEach((freq, i) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'sine';
      osc.frequency.value = freq;
      gain.gain.setValueAtTime(0.08 / (i + 1), now);
      gain.gain.exponentialRampToValueAtTime(0.0005, now + 3.8 - i * 0.4);
      osc.connect(gain);
      gain.connect(this.masterGain);
      osc.start(now);
      osc.stop(now + 4);
    });
  }

  playRaven() {
    const ctx = this.ensureContext();
    if (!ctx || this.muted) return;
    const now = ctx.currentTime;
    for (let c = 0; c < 2; c += 1) {
      const t = now + c * 0.24;
      const osc = ctx.createOscillator();
      const filter = ctx.createBiquadFilter();
      const gain = ctx.createGain();
      osc.type = 'sawtooth';
      osc.frequency.setValueAtTime(520 - c * 40, t);
      osc.frequency.exponentialRampToValueAtTime(340, t + 0.16);
      filter.type = 'bandpass';
      filter.frequency.value = 1100;
      filter.Q.value = 4;
      gain.gain.setValueAtTime(0.001, t);
      gain.gain.linearRampToValueAtTime(0.07, t + 0.03);
      gain.gain.exponentialRampToValueAtTime(0.001, t + 0.18);
      osc.connect(filter);
      filter.connect(gain);
      gain.connect(this.masterGain);
      osc.start(t);
      osc.stop(t + 0.2);
    }
  }

  playSfx(kind) {
    const ctx = this.ensureContext();
    if (!ctx || this.muted) return;
    const now = ctx.currentTime;

    if (kind === 'card') {
      this._tone(240, 420, 0.06, 'triangle', 0.12, now);
    } else if (kind === 'slash' || kind === 'hit') {
      this._noiseBurst(0.11, 900, 0.24, now);
      this._tone(160, 58, 0.14, 'sawtooth', 0.22, now);
    } else if (kind === 'block') {
      this._tone(540, 320, 0.14, 'square', 0.14, now);
      this._tone(820, 790, 0.16, 'sine', 0.1, now);
    } else if (kind === 'heal') {
      this._tone(330, 440, 0.22, 'sine', 0.14, now);
      this._tone(495, 660, 0.24, 'sine', 0.1, now + 0.08);
    } else if (kind === 'poison' || kind === 'curse') {
      this._tone(140, 95, 0.28, 'sawtooth', 0.12, now);
    } else if (kind === 'turn') {
      this._tone(196, 146.83, 0.18, 'triangle', 0.14, now);
    } else if (kind === 'victory') {
      this._tone(220, 220, 0.25, 'triangle', 0.14, now);
      this._tone(261.63, 261.63, 0.3, 'triangle', 0.14, now + 0.14);
      this._tone(329.63, 329.63, 0.45, 'sine', 0.15, now + 0.28);
    } else if (kind === 'death') {
      this.playBell();
      this._tone(73.42, 49, 0.9, 'sawtooth', 0.22, now);
    } else {
      this._tone(310, 260, 0.05, 'sine', 0.08, now);
    }
  }

  _tone(f1, f2, dur, type, vol, start) {
    const ctx = this.ctx;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(f1, start);
    osc.frequency.exponentialRampToValueAtTime(Math.max(20, f2), start + dur);
    gain.gain.setValueAtTime(vol, start);
    gain.gain.exponentialRampToValueAtTime(0.001, start + dur);
    osc.connect(gain);
    gain.connect(this.masterGain);
    osc.start(start);
    osc.stop(start + dur + 0.02);
  }

  _noiseBurst(dur, cutoff, vol, start) {
    const ctx = this.ctx;
    const size = Math.max(256, Math.floor(ctx.sampleRate * dur));
    const buf = ctx.createBuffer(1, size, ctx.sampleRate);
    const data = buf.getChannelData(0);
    for (let i = 0; i < size; i += 1) {
      data[i] = (Math.random() * 2 - 1) * (1 - i / size);
    }
    const src = ctx.createBufferSource();
    src.buffer = buf;
    const filter = ctx.createBiquadFilter();
    filter.type = 'bandpass';
    filter.frequency.value = cutoff;
    const gain = ctx.createGain();
    gain.gain.setValueAtTime(vol, start);
    gain.gain.exponentialRampToValueAtTime(0.001, start + dur);
    src.connect(filter);
    filter.connect(gain);
    gain.connect(this.masterGain);
    src.start(start);
  }
}

export const sound = new SoundEngine();
