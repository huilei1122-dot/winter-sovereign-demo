class SoundEngine {
  constructor() {
    this.ctx = null;
    this.muted = false;
    this.ambientOn = false;
    this.masterGain = null;
    this.reverbSend = null;
    this.ambientBus = null;
    this.emberTimer = null;
    this.buffers = { white: null, pink: null, brown: null };
  }

  unlock() {
    if (!this.ctx) {
      const AudioCtx = window.AudioContext || window.webkitAudioContext;
      if (AudioCtx) {
        this.ctx = new AudioCtx();
        this._initGraph();
      }
    }
    if (this.ctx && this.ctx.state === 'suspended') {
      this.ctx.resume().catch(() => {});
    }
    if (!this.ambientOn && this.ctx) {
      this.startAmbient();
    }
  }

  _initGraph() {
    if (!this.ctx) return;
    const ctx = this.ctx;

    const comp = ctx.createDynamicsCompressor();
    comp.threshold.value = -14;
    comp.knee.value = 18;
    comp.ratio.value = 4;
    comp.attack.value = 0.004;
    comp.release.value = 0.18;
    comp.connect(ctx.destination);

    const master = ctx.createGain();
    master.gain.value = this.muted ? 0 : 0.8;
    master.connect(comp);
    this.masterGain = master;

    this.buffers.white = this._createWhiteBuffer(1.0);
    this.buffers.pink = this._createPinkBuffer(3.0);
    this.buffers.brown = this._createBrownBuffer(3.0);

    // 2.0s Frozen Concrete / Glacial Hall Stereo Convolution Reverb
    const convolver = ctx.createConvolver();
    convolver.buffer = this._createHallImpulse(2.0, 2.8);

    const revFilter = ctx.createBiquadFilter();
    revFilter.type = 'lowpass';
    revFilter.frequency.value = 2600;

    const revWet = ctx.createGain();
    revWet.gain.value = 0.34;

    convolver.connect(revFilter);
    revFilter.connect(revWet);
    revWet.connect(master);

    this.reverbSend = convolver;
  }

  _createWhiteBuffer(seconds) {
    const len = Math.floor(this.ctx.sampleRate * seconds);
    const buf = this.ctx.createBuffer(2, len, this.ctx.sampleRate);
    for (let ch = 0; ch < 2; ch++) {
      const data = buf.getChannelData(ch);
      for (let i = 0; i < len; i++) data[i] = Math.random() * 2 - 1;
    }
    return buf;
  }

  _createPinkBuffer(seconds) {
    const len = Math.floor(this.ctx.sampleRate * seconds);
    const buf = this.ctx.createBuffer(2, len, this.ctx.sampleRate);
    for (let ch = 0; ch < 2; ch++) {
      const data = buf.getChannelData(ch);
      let b0 = 0, b1 = 0, b2 = 0, b3 = 0, b4 = 0, b5 = 0, b6 = 0;
      for (let i = 0; i < len; i++) {
        const white = Math.random() * 2 - 1;
        b0 = 0.99886 * b0 + white * 0.0555179;
        b1 = 0.99332 * b1 + white * 0.0750759;
        b2 = 0.96900 * b2 + white * 0.1538520;
        b3 = 0.86650 * b3 + white * 0.3104856;
        b4 = 0.55000 * b4 + white * 0.5329522;
        b5 = -0.7616 * b5 - white * 0.0168980;
        data[i] = (b0 + b1 + b2 + b3 + b4 + b5 + b6 + white * 0.5362) * 0.11;
        b6 = white * 0.115926;
      }
    }
    return buf;
  }

  _createBrownBuffer(seconds) {
    const len = Math.floor(this.ctx.sampleRate * seconds);
    const buf = this.ctx.createBuffer(2, len, this.ctx.sampleRate);
    for (let ch = 0; ch < 2; ch++) {
      const data = buf.getChannelData(ch);
      let lastOut = 0;
      for (let i = 0; i < len; i++) {
        const white = Math.random() * 2 - 1;
        lastOut = (lastOut + 0.02 * white) / 1.02;
        data[i] = lastOut * 3.2;
      }
    }
    return buf;
  }

  _createHallImpulse(seconds, decay) {
    const sr = this.ctx.sampleRate;
    const len = Math.floor(sr * seconds);
    const impulse = this.ctx.createBuffer(2, len, sr);
    const earlyMs = [11, 22, 37, 54];
    for (let ch = 0; ch < 2; ch++) {
      const data = impulse.getChannelData(ch);
      let lp = 0;
      for (let i = 0; i < len; i++) {
        const t = i / len;
        const n = Math.random() * 2 - 1;
        lp = lp * 0.65 + n * 0.35;
        data[i] = lp * Math.pow(1 - t, decay) * 0.55;
      }
      earlyMs.forEach((ms, idx) => {
        const sampleIdx = Math.floor(((ms + ch * 3) / 1000) * sr);
        if (sampleIdx < len) data[sampleIdx] += (0.45 - idx * 0.08) * (ch === 0 ? 1 : -1);
      });
    }
    return impulse;
  }

  toggleMute() {
    this.muted = !this.muted;
    if (this.ctx && this.masterGain) {
      const now = this.ctx.currentTime;
      this.masterGain.gain.setTargetAtTime(this.muted ? 0 : 0.8, now, 0.08);
      if (this.ambientBus) {
        this.ambientBus.gain.setTargetAtTime(this.muted ? 0 : 1, now, 0.14);
      }
    }
    return this.muted;
  }

  startAmbient() {
    if (!this.ctx || this.ambientOn || !this.masterGain) return;
    try {
      const ctx = this.ctx;
      const now = ctx.currentTime;
      const ambBus = ctx.createGain();
      ambBus.gain.setValueAtTime(this.muted ? 0 : 1, now);
      ambBus.connect(this.masterGain);
      this.ambientBus = ambBus;

      // Layer 1: LFO-Swept Stereo Arctic Wind
      const windSrc = ctx.createBufferSource();
      windSrc.buffer = this.buffers.pink;
      windSrc.loop = true;

      const bp1 = ctx.createBiquadFilter();
      bp1.type = 'bandpass';
      bp1.frequency.value = 420;
      bp1.Q.value = 1.6;

      const bp2 = ctx.createBiquadFilter();
      bp2.type = 'bandpass';
      bp2.frequency.value = 1120;
      bp2.Q.value = 2.2;

      const lfo1 = ctx.createOscillator();
      lfo1.frequency.value = 0.085;
      const lfo1Gain = ctx.createGain();
      lfo1Gain.gain.value = 190;
      lfo1.connect(lfo1Gain);
      lfo1Gain.connect(bp1.frequency);

      const lfo2 = ctx.createOscillator();
      lfo2.frequency.value = 0.13;
      const lfo2Gain = ctx.createGain();
      lfo2Gain.gain.value = 320;
      lfo2.connect(lfo2Gain);
      lfo2Gain.connect(bp2.frequency);

      const windGain = ctx.createGain();
      windGain.gain.value = 0.095;

      windSrc.connect(bp1);
      windSrc.connect(bp2);
      bp1.connect(windGain);
      bp2.connect(windGain);
      windGain.connect(ambBus);
      if (this.reverbSend) windGain.connect(this.reverbSend);

      windSrc.start(now);
      lfo1.start(now);
      lfo2.start(now);

      // Layer 2: Warm Core Furnace Hearth Sub-Rumble
      const hearthSrc = ctx.createBufferSource();
      hearthSrc.buffer = this.buffers.brown;
      hearthSrc.loop = true;

      const hearthFilter = ctx.createBiquadFilter();
      hearthFilter.type = 'lowpass';
      hearthFilter.frequency.value = 98;

      const hearthGain = ctx.createGain();
      hearthGain.gain.value = 0.16;

      hearthSrc.connect(hearthFilter);
      hearthFilter.connect(hearthGain);
      hearthGain.connect(ambBus);
      hearthSrc.start(now);

      // Layer 3: Subtle Frostpunk D-Minor Breathing Pad
      const padFilter = ctx.createBiquadFilter();
      padFilter.type = 'lowpass';
      padFilter.frequency.value = 240;

      const padLfo = ctx.createOscillator();
      padLfo.frequency.value = 0.06;
      const padLfoGain = ctx.createGain();
      padLfoGain.gain.value = 85;
      padLfo.connect(padLfoGain);
      padLfoGain.connect(padFilter.frequency);

      const padGain = ctx.createGain();
      padGain.gain.value = 0.026;
      padFilter.connect(padGain);
      padGain.connect(ambBus);
      if (this.reverbSend) padGain.connect(this.reverbSend);

      [73.42, 110.0, 174.61].forEach((freq, idx) => {
        const osc = ctx.createOscillator();
        osc.type = idx === 2 ? 'triangle' : 'sawtooth';
        osc.frequency.value = freq;
        osc.detune.value = (idx - 1) * 5;
        osc.connect(padFilter);
        osc.start(now);
      });
      padLfo.start(now);

      // Organic micro ember crackles around furnace
      this.emberTimer = setInterval(() => {
        if (!this.muted && this.ctx?.state === 'running' && Math.random() < 0.65) {
          const f = 2600 + Math.random() * 2600;
          this._noiseBurst('white', 'bandpass', f, f * 0.8, 4.5, 0.001, 0.018, 0.014, 0, 0.25);
        }
      }, 420);

      this.ambientOn = true;
    } catch {
      // Ignore audio errors on restricted environments
    }
  }

  setAmbientDuck(ducked) {
    if (!this.ctx || !this.ambientBus) return;
    try {
      const target = ducked ? 0.06 : 1.0;
      this.ambientBus.gain.setTargetAtTime(target, this.ctx.currentTime, 0.14);
    } catch {
      // ignore
    }
  }

  _ready() {
    if (this.muted || !this.ctx || !this.masterGain) return false;
    if (this.ctx.state === 'suspended') this.ctx.resume().catch(() => {});
    return true;
  }

  _route(node, sendReverb = 0.2, dryLevel = 1.0) {
    const dry = this.ctx.createGain();
    dry.gain.value = dryLevel;
    node.connect(dry);
    dry.connect(this.masterGain);
    if (sendReverb > 0 && this.reverbSend) {
      const send = this.ctx.createGain();
      send.gain.value = sendReverb;
      node.connect(send);
      send.connect(this.reverbSend);
    }
  }

  _noiseBurst(bufType, filterType, fStart, fEnd, Q, attack, dur, vol, delay = 0, sendRev = 0.2) {
    if (!this._ready()) return;
    const buf = this.buffers[bufType] || this.buffers.white;
    if (!buf) return;
    const t = this.ctx.currentTime + delay;
    const src = this.ctx.createBufferSource();
    src.buffer = buf;
    src.playbackRate.value = 0.94 + Math.random() * 0.12;

    const filter = this.ctx.createBiquadFilter();
    filter.type = filterType;
    filter.Q.value = Q;
    filter.frequency.setValueAtTime(Math.max(25, fStart), t);
    filter.frequency.exponentialRampToValueAtTime(Math.max(25, fEnd), t + dur);

    const g = this.ctx.createGain();
    g.gain.setValueAtTime(0.0001, t);
    g.gain.linearRampToValueAtTime(vol, t + Math.max(0.001, attack));
    g.gain.exponentialRampToValueAtTime(0.0001, t + dur);

    src.connect(filter);
    filter.connect(g);
    this._route(g, sendRev);
    src.start(t, Math.random() * Math.max(0.05, buf.duration - dur - 0.1), dur + 0.02);
  }

  _toneBody(type, fStart, fEnd, attack, dur, vol, delay = 0, sendRev = 0.2, filterHz = null) {
    if (!this._ready()) return;
    const t = this.ctx.currentTime + delay;
    const osc = this.ctx.createOscillator();
    osc.type = type;
    osc.frequency.setValueAtTime(Math.max(20, fStart), t);
    if (fEnd && fEnd !== fStart) {
      osc.frequency.exponentialRampToValueAtTime(Math.max(20, fEnd), t + dur);
    }

    const g = this.ctx.createGain();
    g.gain.setValueAtTime(0.0001, t);
    g.gain.linearRampToValueAtTime(vol, t + Math.max(0.002, attack));
    g.gain.exponentialRampToValueAtTime(0.0001, t + dur);

    if (filterHz) {
      const lp = this.ctx.createBiquadFilter();
      lp.type = 'lowpass';
      lp.frequency.value = filterHz;
      osc.connect(lp);
      lp.connect(g);
    } else {
      osc.connect(g);
    }

    this._route(g, sendRev);
    osc.start(t);
    osc.stop(t + dur + 0.03);
  }

  _fmBell(freq, modRatio, modIndex, dur, vol, delay = 0, sendRev = 0.42) {
    if (!this._ready()) return;
    const t = this.ctx.currentTime + delay;
    const carrier = this.ctx.createOscillator();
    const mod = this.ctx.createOscillator();
    const modGain = this.ctx.createGain();
    const outGain = this.ctx.createGain();

    carrier.type = 'sine';
    carrier.frequency.setValueAtTime(freq, t);

    mod.type = 'sine';
    mod.frequency.setValueAtTime(freq * modRatio, t);

    modGain.gain.setValueAtTime(freq * modIndex, t);
    modGain.gain.exponentialRampToValueAtTime(1, t + dur * 0.75);

    outGain.gain.setValueAtTime(0.0001, t);
    outGain.gain.linearRampToValueAtTime(vol, t + 0.005);
    outGain.gain.exponentialRampToValueAtTime(0.0001, t + dur);

    mod.connect(modGain);
    modGain.connect(carrier.frequency);
    carrier.connect(outGain);
    this._route(outGain, sendRev);

    carrier.start(t);
    mod.start(t);
    carrier.stop(t + dur + 0.03);
    mod.stop(t + dur + 0.03);
  }

  _brassVoice(freq, dur, vol, cutStart, cutPeak, cutEnd, delay = 0, sendRev = 0.45) {
    if (!this._ready()) return;
    const t = this.ctx.currentTime + delay;
    const filter = this.ctx.createBiquadFilter();
    filter.type = 'lowpass';
    filter.Q.value = 2.1;
    filter.frequency.setValueAtTime(cutStart, t);
    filter.frequency.exponentialRampToValueAtTime(cutPeak, t + dur * 0.28);
    filter.frequency.exponentialRampToValueAtTime(cutEnd, t + dur);

    const g = this.ctx.createGain();
    g.gain.setValueAtTime(0.0001, t);
    g.gain.linearRampToValueAtTime(vol, t + Math.min(0.06, dur * 0.2));
    g.gain.exponentialRampToValueAtTime(0.0001, t + dur);

    filter.connect(g);
    this._route(g, sendRev);

    [-7, 7].forEach((cents) => {
      const osc = this.ctx.createOscillator();
      osc.type = 'sawtooth';
      osc.frequency.setValueAtTime(freq, t);
      osc.detune.value = cents;
      osc.connect(filter);
      osc.start(t);
      osc.stop(t + dur + 0.04);
    });
  }

  // 1. Tactile Heavy Steel Switch Click
  playClick() {
    const jit = 0.94 + Math.random() * 0.12;
    this._noiseBurst('white', 'bandpass', 2400 * jit, 1300 * jit, 2.4, 0.001, 0.014, 0.12, 0, 0.08);
    this._toneBody('sine', 190 * jit, 78 * jit, 0.002, 0.032, 0.14, 0, 0.06);
  }

  // 2. Crystalline Supply Harvest & Ice-Bell Arpeggio
  playCollect() {
    this._toneBody('sine', 155, 72, 0.002, 0.04, 0.14, 0, 0.1);
    this._noiseBurst('pink', 'bandpass', 1800, 900, 1.5, 0.002, 0.025, 0.06, 0, 0.12);
    [587.33, 880.0, 1174.66].forEach((f, idx) => {
      this._fmBell(f, 2.756, 0.9, 0.34, 0.095, idx * 0.055, 0.45);
    });
  }

  // 3. Frostpunk Hydraulic Forge & Pneumatic Lock
  playBuild() {
    this._toneBody('sine', 135, 38, 0.003, 0.16, 0.24, 0, 0.32);
    this._fmBell(415, 1.66, 2.6, 0.22, 0.11, 0.008, 0.42);
    this._noiseBurst('pink', 'bandpass', 2200, 750, 1.4, 0.01, 0.19, 0.11, 0.07, 0.28);
    this._fmBell(293.66, 2.0, 0.75, 0.26, 0.09, 0.13, 0.38);
    this._fmBell(440.0, 2.0, 0.75, 0.32, 0.1, 0.2, 0.44);
  }

  // 4. Cinema Thriller Sub-Bass Heartbeat Pulse
  playHeartbeat() {
    const beat = (delay, scale) => {
      this._toneBody('sine', 58, 28, 0.012, 0.22, 0.28 * scale, delay, 0.22, 140);
      this._toneBody('triangle', 94, 42, 0.008, 0.09, 0.12 * scale, delay, 0.15, 160);
    };
    beat(0, 1.0);
    beat(0.24, 0.78);
  }

  // 5. Distant Polar Breach Brass Foghorn Swell
  playAlarm() {
    this._brassVoice(73.42, 0.62, 0.12, 150, 620, 190, 0, 0.55);
    this._brassVoice(77.78, 0.62, 0.1, 150, 560, 180, 0.02, 0.55);
    this._brassVoice(73.42, 0.55, 0.09, 150, 520, 170, 0.68, 0.52);
  }

  // 6. Tactical Suppressed Rifle / Outpost Fire
  playShot() {
    const jit = 0.9 + Math.random() * 0.2;
    this._noiseBurst('white', 'bandpass', 3600 * jit, 1200 * jit, 1.8, 0.001, 0.026, 0.13, 0, 0.22);
    this._noiseBurst('pink', 'lowpass', 1400 * jit, 320 * jit, 0.8, 0.002, 0.075, 0.11, 0, 0.28);
    this._toneBody('sine', 150 * jit, 42, 0.002, 0.065, 0.18, 0, 0.12);
  }

  // 7. AAA Ultimate Cut-In Vacuum Whoosh & Sub-Drop
  playHitStop() {
    this._noiseBurst('pink', 'bandpass', 280, 2600, 2.5, 0.04, 0.17, 0.13, 0, 0.35);
    this._toneBody('sine', 105, 27, 0.004, 0.32, 0.26, 0.12, 0.38);
    this._fmBell(1760, 1.49, 1.2, 0.26, 0.07, 0.13, 0.55);
  }

  // 8. Hans Zimmer BRAAM + Golden Shield Dome Bloom
  playShieldBoom() {
    this._toneBody('sine', 96, 28, 0.005, 0.52, 0.3, 0, 0.42);
    this._brassVoice(73.42, 0.72, 0.13, 140, 1080, 280, 0.02, 0.55);
    this._brassVoice(110.0, 0.72, 0.1, 180, 1240, 320, 0.02, 0.55);
    [587.33, 739.99, 880.0].forEach((f, idx) => {
      this._fmBell(f, 2.0, 0.65, 0.45, 0.075, 0.08 + idx * 0.04, 0.52);
    });
  }

  // 9. Heroic Polar Brass & Chime Fanfare
  playVictory() {
    const notes = [
      { f: 293.66, d: 0.0, len: 0.32 },
      { f: 440.0, d: 0.11, len: 0.34 },
      { f: 587.33, d: 0.22, len: 0.38 },
      { f: 739.99, d: 0.34, len: 0.55 },
      { f: 880.0, d: 0.46, len: 0.72 },
    ];
    this._toneBody('sine', 92, 42, 0.006, 0.25, 0.22, 0, 0.35);
    notes.forEach((n) => {
      this._brassVoice(n.f * 0.5, n.len, 0.065, 320, 1380, 620, n.d, 0.5);
      this._fmBell(n.f, 2.0, 0.5, n.len, 0.075, n.d, 0.5);
    });
    this._fmBell(1174.66, 2.756, 0.7, 0.65, 0.08, 0.5, 0.6);
  }

  // 10. Drama Safehouse Sleet & Dog-Tag Clink Cue
  playRainCue() {
    this._noiseBurst('pink', 'bandpass', 1800, 950, 1.1, 0.08, 0.55, 0.075, 0, 0.38);
    this._fmBell(2960, 2.41, 0.8, 0.24, 0.055, 0.18, 0.55);
    this._fmBell(3420, 2.41, 0.7, 0.2, 0.042, 0.25, 0.55);
  }
}

export const sfx = new SoundEngine();
