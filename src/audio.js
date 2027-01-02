/* ------------------------------------------------------------------
   Sound: every effect and the music are made on the spot from tones and
   noise, in one shared space. Each of the 64 moves has its own sound.
   The tune changes its instrument with the sky and grows with the fight.
------------------------------------------------------------------- */
const Sound = {
  on: true, music: true, ctx: null, sky: 'dawn', heat: 0,
  start() { // must follow a tap
    if (this.ctx) { if (this.ctx.state === 'suspended') this.ctx.resume(); return; } this.ready(); if (!this.made) return;
    try { const c = this.ctx = this.made; if (c.state === 'suspended') c.resume(); this.next = c.currentTime + 0.1; this.step = 0; this.timer = setInterval(() => this.play(), 60); this.mix(); } catch (e) { this.ctx = null; }
  },
  /* the room and everything in it takes a moment to build: behind the curtain, so that the first tap does not have to wait for it. Until that tap nothing is heard, and ctx stays empty */
  ready() { if (this.made) return; const A = window.AudioContext || window.webkitAudioContext; if (!A) return; try { const c = new A(); this.wire(c); this.made = c; } catch (e) { this.made = null; } },
  wire(c) { // two buses into one room and one gentle limiter
    const comp = c.createDynamicsCompressor(); comp.threshold.value = -15; comp.knee.value = 12; comp.ratio.value = 5; comp.attack.value = 0.004; comp.release.value = 0.18; const soft = c.createWaveShaper(), cv = new Float32Array(1025); for (let i = 0; i < 1025; i++) { const x = i / 512 - 1; cv[i] = Math.tanh(x * 1.5) / Math.tanh(1.5) * 0.92; } soft.curve = cv; const trim = c.createGain(); trim.gain.value = 0.62; comp.connect(trim); trim.connect(soft); soft.connect(c.destination);
    const n = c.createBuffer(1, c.sampleRate, c.sampleRate), d = n.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1; this.noiseBuf = n;
    const L = Math.floor(c.sampleRate * 1.9), ir = c.createBuffer(2, L, c.sampleRate); for (let k = 0; k < 2; k++) { const x = ir.getChannelData(k); let y = 0; for (let i = 0; i < L; i++) { const t = i / c.sampleRate, a = 0.35 * Math.exp(-t * 1.1) + 0.02; y += a * ((Math.random() * 2 - 1) - y); x[i] = y * Math.exp(-t * 3.1) * (t < 0.012 ? t / 0.012 : 1); } }
    const room = c.createConvolver(); room.buffer = ir; const wet = c.createGain(); wet.gain.value = 0.9; room.connect(wet); wet.connect(comp); const bus = (send, v) => { const g = c.createGain(), s = c.createGain(); g.gain.value = v; s.gain.value = send; g.connect(comp); g.connect(s); s.connect(room); return g; };
    this.fxBus = bus(0.32, 1.35); this.muBus = bus(0.55, 0);
  },
  mix() { if (!this.ctx) return; const t = this.ctx.currentTime; this.fxBus.gain.setTargetAtTime(this.on ? 1.35 : 0, t, 0.03); this.muBus.gain.setTargetAtTime(this.on && this.music ? 0.2 : 0, t, 0.25); },
  duck(sec) { if (!this.ctx || !this.on || !this.music) return; const t = this.ctx.currentTime, g = this.muBus.gain; g.cancelScheduledValues(t); g.setTargetAtTime(0.07, t, 0.12); g.setTargetAtTime(0.2, t + sec, 0.5); },

  /* ---- raw material ---- */
  tone(f, len, { type = 'sine', vol = 0.3, to = null, at = 0, a = 0.004, bus = null, cut = 0, vib = 0 } = {}) {
    const c = this.ctx; if (!c) return; const t = Math.max(c.currentTime, at || 0), o = c.createOscillator(), g = c.createGain(); o.type = type; o.frequency.setValueAtTime(f, t); if (to) o.frequency.exponentialRampToValueAtTime(Math.max(20, to), t + len);
    if (vib) { const l = c.createOscillator(), q = c.createGain(); l.frequency.value = 5.2; q.gain.value = f * vib; l.connect(q); q.connect(o.frequency); l.start(t); l.stop(t + len); }
    g.gain.setValueAtTime(0.0001, t); g.gain.linearRampToValueAtTime(vol, t + a); g.gain.exponentialRampToValueAtTime(0.0001, t + Math.max(a + 0.02, len));
    let out = g; if (cut) { const q = c.createBiquadFilter(); q.type = 'lowpass'; q.frequency.value = cut; g.connect(q); out = q; }
    o.connect(g); out.connect(bus || this.fxBus); o.start(t); o.stop(t + len + 0.05);
  },
  hiss(len, { vol = 0.3, type = 'bandpass', f = 1200, to = null, q = 1, at = 0, bus = null, a = 0.002 } = {}) {
    const c = this.ctx; if (!c) return; const t = Math.max(c.currentTime, at || 0), s = c.createBufferSource(), g = c.createGain(), b = c.createBiquadFilter(); s.buffer = this.noiseBuf; s.loop = true; b.type = type; b.Q.value = q; b.frequency.setValueAtTime(f, t); if (to) b.frequency.exponentialRampToValueAtTime(to, t + len);
    g.gain.setValueAtTime(0.0001, t); g.gain.linearRampToValueAtTime(vol, t + a); g.gain.exponentialRampToValueAtTime(0.0001, t + Math.max(a + 0.02, len)); s.connect(b); b.connect(g); g.connect(bus || this.fxBus); s.start(t, Math.random() * 0.5); s.stop(t + len + 0.05);
  },
  /* things that make a sound */
  whoosh(at, len, lo, hi, vol, q = 0.9) { this.hiss(len, { at, f: lo, to: hi, vol, q, a: len * 0.55 }); this.hiss(len * 0.9, { at, f: lo * 0.5, to: hi * 0.5, vol: vol * 0.5, q: 0.6, a: len * 0.5 }); },
  thump(at, vol, f = 130, len = 0.3) { this.tone(f, len, { at, vol, to: 34 }); this.hiss(0.05, { at, vol: vol * 0.5, type: 'lowpass', f: 2400, to: 500 }); },
  metal(at, f, len, vol) { [1, 2.32, 3.86, 5.41, 7.2].forEach((m, i) => this.tone(f * m, len / (1 + i * 0.6), { at, vol: vol / (1 + i * 0.8) })); this.hiss(0.02, { at, vol: vol * 0.8, type: 'highpass', f: 4000 }); },
  bell(at, f, len, vol) { [0.5, 1, 1.19, 1.5, 2, 2.74, 3.76, 5.1].forEach((m, i) => this.tone(f * m, len * [1, 0.9, 0.55, 0.5, 0.45, 0.3, 0.2, 0.12][i], { at, vol: vol * [0.5, 1, 0.45, 0.35, 0.5, 0.3, 0.2, 0.16][i], a: 0.006 })); },
  glass(at, n, vol, spread = 0.3, lo = 1900, hi = 5600) { for (let i = 0; i < n; i++) this.tone(lo + Math.random() * (hi - lo), 0.1 + Math.random() * 0.35, { at: at + Math.random() * spread, vol: vol * (0.4 + Math.random() * 0.6) }); this.hiss(spread + 0.08, { at, vol: vol * 0.7, type: 'highpass', f: 5200 }); },
  drip(at, f, vol) { this.tone(f, 0.09, { at, vol, to: f * 2.4 }); },
  splash(at, len, vol) { this.hiss(len, { at, vol, f: 1500, to: 320, q: 0.5, a: 0.02 }); this.hiss(len * 0.7, { at, vol: vol * 0.5, type: 'highpass', f: 3200, a: 0.03 }); for (let i = 0; i < 6; i++) this.drip(at + 0.05 + Math.random() * len, 260 + Math.random() * 700, vol * 0.22); },
  roar(at, len, vol) { this.hiss(len, { at, vol, type: 'lowpass', f: 420, to: 1100, q: 0.4, a: len * 0.25 }); this.hiss(len * 0.8, { at, vol: vol * 0.35, f: 900, q: 0.4, a: len * 0.3 }); for (let i = 0; i < len * 22; i++) this.hiss(0.014, { at: at + Math.random() * len, vol: vol * (0.3 + Math.random() * 0.7), f: 1800 + Math.random() * 4200, q: 2 }); },
  zap(at, len, vol) { for (let t = 0; t < len; t += 0.022) this.tone(90 + Math.random() * 900, 0.035, { at: at + t, type: 'sawtooth', vol: vol * 0.5 * (1 - t / len * 0.6), cut: 3200 }); this.hiss(len, { at, vol: vol * 0.7, type: 'highpass', f: 2600 }); this.hiss(0.03, { at, vol, type: 'highpass', f: 1200 }); },
  thunder(at, vol) { this.zap(at, 0.16, vol); this.hiss(1.5, { at: at + 0.04, vol: vol * 0.8, type: 'lowpass', f: 700, to: 60, q: 0.4, a: 0.05 }); this.tone(74, 1.0, { at: at + 0.04, vol: vol * 0.7, to: 30 }); },
  creak(at, len, f, vol) { for (let t = 0; t < len; t += 0.03 + Math.random() * 0.03) this.tone(f * (0.85 + Math.random() * 0.4 + t / len * 0.3), 0.05, { at: at + t, type: 'sawtooth', vol: vol * (0.5 + Math.random() * 0.5), cut: 900 }); },
  flutter(at, len, rate, vol, f = 1100) { for (let t = 0, i = 0; t < len; t += 1 / rate, i++) this.hiss(0.05, { at: at + t, vol: vol * (0.6 + 0.4 * Math.sin(Math.PI * t / len)) * (i % 2 ? 0.7 : 1), f: f * (0.8 + Math.random() * 0.4), q: 0.7, a: 0.015 }); },
  chain(at, n, vol) { for (let i = 0; i < n; i++) this.metal(at + i * 0.045 + Math.random() * 0.02, 900 + Math.random() * 900, 0.07, vol * (0.5 + Math.random() * 0.5)); },
  chime(at, notes, gap, len, vol, type = 'triangle') { notes.forEach((n, i) => { const f = 440 * Math.pow(2, (n - 69) / 12); this.tone(f, len, { at: at + i * gap, vol, type }); this.tone(f * 3, len * 0.4, { at: at + i * gap, vol: vol * 0.18 }); }); },

  fx(name, k = 1) {
    if (!this.ctx || !this.on) return; const T = this.ctx.currentTime, r = 0.94 + Math.random() * 0.12;
    const S = {
      tap: () => { this.tone(420, 0.05, { type: 'triangle', vol: 0.13, to: 620 }); this.hiss(0.02, { vol: 0.06, f: 2600 }); },
      pick: () => { this.metal(T, 660, 0.25, 0.07); this.tone(330, 0.1, { type: 'triangle', vol: 0.16, to: 495 }); },
      parry: () => { this.metal(T, 740, 0.4, 0.14); this.metal(T + 0.04, 1108, 0.5, 0.08); this.hiss(0.03, { vol: 0.16, type: 'highpass', f: 3600 }); },
      join: () => { this.chime(T, [67, 71, 74, 79], 0.07, 0.7, 0.13); },
      no: () => { this.tone(170, 0.13, { type: 'triangle', vol: 0.18, to: 120 }); },
      dash: () => this.whoosh(T, 0.22, 500, 1900, 0.2),
      hit: () => { this.hiss(0.012, { vol: 0.42 * k, type: 'highpass', f: 5200 }); this.tone(1900 * r, 0.03, { type: 'square', vol: 0.10 * k, to: 240, cut: 5200 }); this.thump(T, 0.5 * k, 165 * r, 0.16 + 0.12 * k); this.hiss(0.08 + 0.05 * k, { vol: 0.32 * k, type: 'lowpass', f: 3000, to: 420 }); if (k > 1.1) this.tone(62, 0.5, { vol: 0.4, to: 30 }); },
      /* let go: a hard click, then the air it leaves behind */
      snap: () => { this.hiss(0.016, { vol: 0.34 * k, type: 'highpass', f: 3800 }); this.tone(1250 * r, 0.05, { type: 'triangle', vol: 0.18 * k, to: 260 }); this.whoosh(T, 0.20 + 0.05 * k, 1500, 420, 0.13 * k); },
      deploy: () => { this.tone(220 * k, 0.20, { type: 'triangle', vol: 0.17, to: 147 * k }); this.metal(T + 0.015, 392 * k, 0.4, 0.045); this.hiss(0.16, { vol: 0.07, f: 1400, to: 3800, a: 0.05 }); },
      shatter: () => { this.hiss(0.02, { vol: 0.45, type: 'highpass', f: 3000 }); this.glass(T, 16, 0.10, 0.28, 2200, 7200); this.thump(T, 0.26, 210, 0.12); },
      /* the world goes dark: the air is drawn out of the room */
      hush: () => { this.tone(92, 0.6, { vol: 0.20, to: 41, a: 0.05 }); this.hiss(0.42, { vol: 0.12, f: 2600, to: 240, a: 0.30, q: 0.7 }); },
      /* paint across the whole picture */
      sweep: () => { this.whoosh(T, 0.42, 320, 3400 * k, 0.30 * k); this.hiss(0.24, { at: T + 0.10, vol: 0.20 * k, type: 'highpass', f: 2600, a: 0.12 }); this.tone(68, 0.30, { at: T + 0.20, vol: 0.30 * k, to: 38 }); },
      /* the damage lands at the end of a hold: a gap, a crack, and the floor under it */
      burst: () => { this.hiss(0.02, { vol: 0.62, type: 'highpass', f: 2400 }); this.tone(2400 * r, 0.05, { type: 'square', vol: 0.10, to: 180, cut: 5200 }); this.tone(118, 1.1, { vol: 0.85, to: 27 }); this.hiss(0.55, { vol: 0.46, type: 'lowpass', f: 3600, to: 120 }); this.hiss(0.30, { at: T + 0.05, vol: 0.16, type: 'highpass', f: 4200, a: 0.02 }); },
      gone: () => { this.hiss(0.32, { vol: 0.05, f: 3600, to: 900, a: 0.03 }); this.tone(587, 0.26, { vol: 0.045, to: 294 }); },
      block: () => { this.metal(T, 520 * r, 0.3, 0.13); this.thump(T, 0.2, 180, 0.12); },
      kiln: () => { this.glass(T, 6, 0.09 * k, 0.12); this.roar(T, 0.26, 0.12 * k); },
      tide: () => this.splash(T, 0.34, 0.2 * k),
      grove: () => { this.hiss(0.2, { vol: 0.14 * k, f: 2600, q: 0.8, a: 0.01 }); this.creak(T, 0.12, 190, 0.07 * k); this.tone(330 * r, 0.22, { type: 'triangle', vol: 0.08 * k, to: 440 }); },
      storm: () => this.zap(T, 0.15, 0.2 * k),
      dusk: () => { this.bell(T, 220 * r, 1.5, 0.10 * k); [0, 0.10].forEach(w => this.hiss(0.012, { at: T + w, vol: 0.20 * k, f: 2700, q: 4 })); this.tone(110, 0.6, { vol: 0.13 * k, to: 82 }); },
      stone: () => { this.thump(T, 0.36 * k, 118 * r, 0.24); for (let i = 0; i < 5; i++) this.hiss(0.05, { at: T + 0.03 + i * 0.045, vol: 0.17 * k * (1 - i / 7), type: 'lowpass', f: 900 + Math.random() * 1200 }); },
      gale: () => { this.whoosh(T, 0.36, 520, 2600, 0.24 * k); this.flutter(T + 0.04, 0.30, 24, 0.10 * k, 2200); },
      prism: () => { this.chime(T, [86, 90, 93, 98], 0.028, 0.6, 0.07 * k, 'sine'); this.hiss(0.18, { vol: 0.05 * k, type: 'highpass', f: 6000, a: 0.05 }); this.glass(T, 4, 0.05 * k, 0.12); },
      react: () => { this.chime(T, [72, 79, 84], 0.045, 0.4, 0.15); this.thump(T, 0.35, 110, 0.35); },
      stop: () => { this.metal(T, 880, 0.35, 0.15); this.chime(T + 0.02, [76, 83], 0.07, 0.35, 0.14); },
      line: () => { this.tone(330, 0.05, { type: 'triangle', vol: 0.11, to: 440 }); this.tone(494, 0.07, { at: T + 0.05, type: 'triangle', vol: 0.11, to: 587 }); },
      lamp: () => { this.tone(740 * k, 0.16, { type: 'triangle', vol: 0.10 }); this.tone(1480 * k, 0.1, { vol: 0.04 }); this.hiss(0.02, { vol: 0.10, f: 2600 }); },
      ting: () => this.bell(T, 587 * k, 0.9, 0.09),
      blade: () => { this.hiss(0.16, { vol: 0.10, f: 3600, to: 6800, q: 2.4, a: 0.05 }); this.metal(T + 0.1, 1760 * k, 0.3, 0.04); },
      panel: () => { this.whoosh(T, 0.17, 700 * k, 3200 * k, 0.24); this.hiss(0.05, { at: T + 0.13, vol: 0.30, type: 'lowpass', f: 1800, to: 500 }); this.tone(98 * k, 0.24, { at: T + 0.13, vol: 0.3, to: 49 }); },
      ink: () => { this.hiss(0.028, { vol: 0.55, type: 'highpass', f: 900 }); this.tone(52, 0.42, { vol: 0.5, to: 26 }); this.hiss(0.34, { at: T + 0.03, vol: 0.22, type: 'lowpass', f: 1500, to: 90 }); },
      noon: () => { [50, 57, 62, 69, 74].forEach((n, i) => { const f = 440 * Math.pow(2, (n - 69) / 12); this.bell(T + i * 0.2, f * 2, 1.8, 0.10); this.tone(f, 2.2, { at: T + i * 0.2, type: 'sawtooth', vol: 0.05, a: 0.3, cut: 1500 }); }); this.hiss(1.5, { vol: 0.12, f: 300, to: 3800, a: 1.2, q: 0.7 }); },
      warn: () => { [0, 0.16].forEach(w => this.tone(233, 0.14, { at: T + w, type: 'sawtooth', vol: 0.10, cut: 1200 })); this.hiss(0.6, { vol: 0.08, f: 300, to: 1600, a: 0.4 }); },
      heal: () => this.chime(T, [69, 74, 78, 81], 0.06, 0.55, 0.10, 'sine'),
      boost: () => this.chime(T, [62, 69, 74], 0.05, 0.3, 0.12),
      shield: () => { this.tone(300, 0.5, { vol: 0.15, to: 600, a: 0.04 }); this.tone(903, 0.5, { vol: 0.06, a: 0.06 }); this.hiss(0.4, { vol: 0.05, type: 'highpass', f: 4200, a: 0.1 }); },
      ready: () => { this.chime(T, [62, 69, 74, 81], 0.07, 0.7, 0.13); this.metal(T + 0.24, 1174, 0.8, 0.05); },
      rise: () => { this.tone(73, 1.45, { type: 'sawtooth', vol: 0.14, to: 294, a: 0.5, cut: 1300 }); this.tone(110, 1.45, { type: 'sawtooth', vol: 0.09, to: 440, a: 0.5, cut: 1500 }); this.hiss(1.4, { vol: 0.16, f: 260, to: 4600, a: 1.15, q: 0.8 }); this.thump(T, 0.5, 90, 0.6); },
      sky: () => { [50, 57, 62, 66, 69, 74].forEach((n, i) => { const f = 440 * Math.pow(2, (n - 69) / 12); this.tone(f, 2.2, { type: 'sawtooth', vol: 0.055, at: T + i * 0.012, a: 0.03, cut: 2200 }); this.tone(f * 1.004, 2.2, { type: 'triangle', vol: 0.07, at: T + i * 0.012, a: 0.03 }); }); this.hiss(1.2, { vol: 0.2, type: 'highpass', f: 2200, a: 0.02 }); this.thump(T, 0.6, 100, 0.8); },
      bell: () => this.bell(T, 147, 2.8, 0.24 * k),
      boom: () => { this.tone(105, 1.3, { vol: 0.8, to: 24 }); this.hiss(1.1, { vol: 0.55, type: 'lowpass', f: 1900, to: 70 }); this.hiss(0.05, { vol: 0.5, type: 'highpass', f: 1500 }); },
      ko: () => { this.thump(T, 0.5, 120, 0.5); this.tone(392, 0.7, { type: 'triangle', vol: 0.14, to: 98 }); this.whoosh(T + 0.12, 0.5, 900, 200, 0.12); this.thump(T + 0.55, 0.35, 80, 0.3); },
      win: () => { [[62, 0], [66, 0.14], [69, 0.28], [74, 0.42], [78, 0.42], [81, 0.42], [79, 0.78], [78, 0.94], [74, 1.1], [81, 1.1], [86, 1.1]].forEach(([n, w]) => this.chime(T + w, [n], 0, 0.9, 0.12)); [0, 0.42, 1.1].forEach(w => this.thump(T + w, 0.4, 100, 0.4)); this.metal(T + 1.1, 1174, 1.2, 0.05); },
      clay: () => { this.hiss(0.26, { vol: 0.24, type: 'lowpass', f: 700, to: 1900, q: 1.6, a: 0.12 }); this.thump(T + 0.2, 0.26, 150, 0.16); },
      crumble: () => { for (let i = 0; i < 9; i++) this.hiss(0.05, { at: T + i * 0.035 + Math.random() * 0.02, vol: 0.20 * (1 - i / 11), type: 'lowpass', f: 900 + Math.random() * 1400 }); this.thump(T, 0.24, 120, 0.2); },
      rustle: () => { this.flutter(T, 0.34, 38, 0.20, 3200); this.creak(T + 0.05, 0.2, 170, 0.08); },
      rails: () => { this.metal(T, 262, 0.35, 0.13 * k); this.tone(440, 0.34, { type: 'sawtooth', vol: 0.05 * k, to: 1320, a: 0.2, cut: 2600 }); this.zap(T + 0.04, 0.2, 0.13 * k); },
      hoof: () => { for (let i = 0; i < 4; i++) this.thump(T + i * 0.10, 0.16 + 0.03 * i, 140, 0.09); this.bell(T, 990, 0.5, 0.05); },
      peg: () => { this.tone(900 * k, 0.03, { type: 'triangle', vol: 0.16 }); this.hiss(0.012, { vol: 0.16, f: 3200, q: 2 }); },
      catch: () => { this.thump(T, 0.28, 190, 0.1); this.creak(T, 0.06, 280, 0.08); },
      ding: () => { this.bell(T, 988, 1.1, 0.13); this.chime(T, [74, 78, 81], 0.05, 0.5, 0.12); },
      dud: () => { [311, 277].forEach((f, i) => this.tone(f, 0.22, { at: T + i * 0.17, type: 'triangle', vol: 0.15, to: f * 0.94 })); },
      lose: () => [[69, 0], [65, 0.26], [62, 0.52], [57, 0.85]].forEach(([n, w]) => { this.chime(T + w, [n], 0, 1.1, 0.13); this.chime(T + w, [n - 12], 0, 1.1, 0.10); }),
    };
    if (S[name]) S[name]();
  },
  /* taking an ability in hand: a short sound of the world it comes from, heavier for the big ones */
  equip(world, key = 'quick') {
    if (!this.ctx || !this.on) return; const T = this.ctx.currentTime, big = key === 'strong' || key === 'sky', v = big ? 1 : 0.8, r = 0.97 + Math.random() * 0.06; this.hiss(0.012, { vol: 0.16 * v, type: 'highpass', f: 4200 });
    if (world === 'kiln') { this.metal(T, (big ? 330 : 494) * r, 0.30, 0.09 * v); this.hiss(0.26, { vol: 0.15 * v, type: 'lowpass', f: 500, to: 1900, a: 0.09 }); this.glass(T + 0.06, 3, 0.05 * v, 0.10); }
    if (world === 'tide') { this.drip(T, 330 * r, 0.13 * v); this.drip(T + 0.06, 480 * r, 0.10 * v); this.hiss(0.26, { vol: 0.11 * v, f: 700, to: 1900, q: 0.8, a: 0.10 }); this.bell(T + 0.05, (big ? 294 : 440) * r, 0.5, 0.045 * v); }
    if (world === 'grove') { this.creak(T, 0.14, big ? 130 : 190, 0.10 * v); this.hiss(0.15, { at: T + 0.05, vol: 0.10 * v, f: 2800, to: 5200, q: 1, a: 0.04 }); this.tone((big ? 247 : 330) * r, 0.16, { at: T + 0.08, type: 'triangle', vol: 0.12 * v, to: (big ? 294 : 392) * r }); }
    if (world === 'storm') { this.zap(T, 0.07, 0.11 * v); this.tone((big ? 196 : 294) * r, 0.22, { type: 'sawtooth', vol: 0.09 * v, to: (big ? 392 : 588) * r, a: 0.08, cut: 2400 }); this.hiss(0.02, { at: T + 0.16, vol: 0.20 * v, f: 2600 }); }
    if (world === 'dusk') { this.bell(T, (big ? 196 : 294) * r, 0.9, 0.07 * v); [0, 0.09, 0.18].forEach(w => this.hiss(0.010, { at: T + w, vol: 0.13 * v, f: 2600, q: 4 })); }
    if (world === 'stone') { this.thump(T, 0.22 * v, big ? 95 : 135, 0.16); this.hiss(0.16, { at: T + 0.02, vol: 0.14 * v, type: 'lowpass', f: 1500, to: 600 }); }
    if (world === 'gale') { this.whoosh(T, 0.26, 500, 2300, 0.13 * v); this.flutter(T + 0.05, 0.2, 26, 0.07 * v, 2400); }
    if (world === 'prism') { this.chime(T, big ? [78, 81, 85, 90] : [85, 90], 0.03, 0.5, 0.06 * v, 'sine'); this.glass(T + 0.03, 3, 0.04 * v, 0.08); }
    if (key === 'skill' || key === 'sky') this.chime(T + 0.07, key === 'sky' ? [62, 69, 74, 81] : [69, 76], 0.05, 0.4, 0.07);
  },
  /* power gathering: a swell in the voice of each world, T seconds long */
  power(world, len, k = 1) {
    if (!this.ctx || !this.on) return; const T = this.ctx.currentTime, v = 0.16 * k, up = len * 0.92; this.tone(55, len + 0.05, { at: T, vol: v * 1.05, to: 98, a: up });
    if (world === 'kiln') { this.roar(T, len, v * 1.1); this.tone(110, len, { at: T, type: 'sawtooth', vol: v * 0.5, to: 233, a: up, cut: 900 }); this.glass(T + len * 0.5, 4, 0.03 * k, len * 0.45); }
    if (world === 'tide') { this.hiss(len, { at: T, vol: v * 1.3, f: 320, to: 1700, q: 0.7, a: up }); for (let i = 0; i < 8; i++) this.drip(T + len * (0.1 + 0.85 * i / 8), 300 + i * 90, 0.05 * k); this.tone(147, len, { at: T, vol: v * 0.7, to: 294, a: up, vib: 0.02 }); }
    if (world === 'grove') { this.creak(T, len * 0.9, 110, v * 0.5); this.hiss(len, { at: T, vol: v * 0.7, f: 1800, to: 4200, q: 0.8, a: up }); this.chime(T + len * 0.35, [69, 74, 78, 81], len * 0.14, 0.7, 0.05 * k, 'sine'); }
    if (world === 'storm') { for (let t = 0; t < len; t += 0.16 * (1.25 - t / len)) this.zap(T + t, 0.05, v * (0.35 + 0.8 * t / len)); this.tone(98, len, { at: T, type: 'sawtooth', vol: v * 0.55, to: 392, a: up, cut: 1700 }); this.hiss(len, { at: T, vol: v * 0.6, type: 'highpass', f: 3000, a: up }); }
    if (world === 'dusk') { for (let i = 0, t = 0; t < len; i++, t += 0.24) this.hiss(0.012, { at: T + t, vol: v * (0.7 + 0.5 * (i % 2)), f: i % 2 ? 2300 : 3000, q: 5 }); this.tone(147, len, { at: T, vol: v * 0.7, to: 220, a: up, vib: 0.012 }); this.chime(T + len * 0.3, [57, 64, 69, 73], len * 0.16, 1.0, 0.05 * k, 'sine'); }
    if (world === 'stone') { this.hiss(len, { at: T, vol: v * 1.6, type: 'lowpass', f: 180, to: 620, a: up }); for (let t = 0; t < len; t += 0.13) this.hiss(0.05, { at: T + t, vol: v * 0.8 * Math.random(), type: 'lowpass', f: 700 + Math.random() * 1200 }); this.tone(65, len, { at: T, type: 'triangle', vol: v * 0.9, to: 98, a: up }); }
    if (world === 'gale') { this.hiss(len, { at: T, vol: v * 1.7, f: 380, to: 2500, q: 0.9, a: up }); this.flutter(T, len, 18, v * 0.55, 1900); this.tone(294, len, { at: T, vol: v * 0.30, to: 587, a: up, vib: 0.02 }); }
    if (world === 'prism') { this.chime(T, [74, 78, 81, 86, 90, 93], len / 7, 1.0, 0.055 * k, 'sine'); this.hiss(len, { at: T, vol: v * 0.35, type: 'highpass', f: 5200, a: up }); this.tone(587, len, { at: T, vol: v * 0.22, to: 880, a: up, vib: 0.01 }); }
  },
  /* a blow that holds on: the voice of its world at full strength, rising, and cut off when the damage lands */
  hold(world, len, k = 1) {
    if (!this.ctx || !this.on) return; const T = this.ctx.currentTime, v = 0.30 * k, a = 0.03; this.tone(49, len, { at: T, vol: v * 1.1, to: 66, a }); this.tone(98, len, { at: T, type: 'sawtooth', vol: v * 0.22, to: 147, a, cut: 700 });
    if (world === 'kiln') { this.roar(T, len, v * 1.5); this.hiss(len, { at: T, vol: v * 0.7, type: 'lowpass', f: 700, to: 2600, a }); for (let t = 0; t < len; t += 0.09) this.hiss(0.03, { at: T + t, vol: v * (0.2 + 0.4 * Math.random()), f: 1800 + Math.random() * 2600, q: 2 }); }
    if (world === 'tide') { this.hiss(len, { at: T, vol: v * 1.5, f: 420, to: 1500, q: 0.5, a }); this.hiss(len, { at: T, vol: v * 0.45, type: 'highpass', f: 3600, a: len * 0.5 }); for (let t = 0; t < len; t += 0.11) this.drip(T + t, 260 + Math.random() * 520, 0.05 * k); }
    if (world === 'grove') { this.flutter(T, len, 26, v * 0.75, 2600); this.hiss(len, { at: T, vol: v * 0.9, f: 1500, to: 4200, q: 0.6, a }); this.chime(T, [62, 69, 74, 78, 81, 86], len / 7, 0.8, 0.07 * k, 'sine'); this.creak(T, len * 0.8, 90, v * 0.4); }
    if (world === 'storm') { for (let t = 0; t < len; t += 0.055 + Math.random() * 0.06) this.zap(T + t, 0.05 + Math.random() * 0.05, v * (0.35 + 0.5 * Math.random())); this.hiss(len, { at: T, vol: v * 0.5, type: 'highpass', f: 2400, a }); this.tone(196, len, { at: T, type: 'sawtooth', vol: v * 0.30, to: 311, a, cut: 1900 }); }
    if (world === 'dusk') { for (let i = 0, t = 0; t < len; i++, t += Math.max(0.07, 0.24 * (1 - t / len))) this.hiss(0.012, { at: T + t, vol: v * 0.7, f: i % 2 ? 2300 : 3100, q: 5 }); this.bell(T, 147, len + 0.4, v * 0.45); this.tone(220, len, { at: T, vol: v * 0.35, to: 330, a, vib: 0.02 }); }
    if (world === 'stone') { this.hiss(len, { at: T, vol: v * 1.6, type: 'lowpass', f: 420, to: 1100, a }); for (let t = 0; t < len; t += 0.07) this.hiss(0.05, { at: T + t, vol: v * (0.2 + 0.6 * Math.random()), type: 'lowpass', f: 800 + Math.random() * 1600 }); this.creak(T, len * 0.8, 70, v * 0.35); }
    if (world === 'gale') { this.hiss(len, { at: T, vol: v * 1.7, f: 900, to: 3200, q: 0.7, a }); this.flutter(T, len, 30, v * 0.8, 2300); this.tone(440, len, { at: T, vol: v * 0.18, to: 740, a, vib: 0.03 }); }
    if (world === 'prism') { this.chime(T, [81, 86, 90, 93, 98, 102], len / 8, 0.9, 0.07 * k, 'sine'); this.hiss(len, { at: T, vol: v * 0.7, type: 'highpass', f: 5000, a }); for (let t = 0; t < len; t += 0.16) this.glass(T + t, 2, v * 0.12, 0.08); }
  },
  /* one sound per move; D is the time until the first blow lands */
  move(id, key, D = 0.4) { if (!this.ctx || !this.on) return; const m = MOVE_SOUND[id] && MOVE_SOUND[id][key]; if (m) m(this, this.ctx.currentTime, D); },

  /* ---- music: sixteen bars in D ---- */
  play() {
    const c = this.ctx; if (!c || c.state !== 'running') return; if (this.next < c.currentTime - 0.3) this.next = c.currentTime + 0.05;
    while (this.next < c.currentTime + 0.18) { if (this.on && this.music) this.beat(this.step, this.next); this.step = (this.step + 1) % 256; this.next += 60 / (this.heat ? 124 : 84) / 4; }
  },
  beat(s, t) {
    const bar = Math.floor(s / 16), i = s % 16, hz = n => 440 * Math.pow(2, (n - 69) / 12), bus = this.muBus, hot = this.heat, st = 60 / (hot ? 124 : 84) / 4, sky = this.sky, hum = 0.88 + Math.random() * 0.24; t += Math.random() * 0.006;
    const CH = { Dm: [38, 62, 65, 69], Bb: [34, 58, 62, 65], F: [41, 60, 65, 69], C: [36, 60, 64, 67], Gm: [31, 58, 62, 67], A: [33, 57, 61, 64] }, ch = CH[['Dm', 'Bb', 'F', 'C', 'Dm', 'Gm', 'Bb', 'A', 'Bb', 'C', 'Dm', 'Dm', 'Gm', 'Dm', 'Bb', 'A'][bar]];
    const TUNE = [[[0, 74, 6], [6, 69, 2], [8, 74, 4], [12, 76, 4]], [[0, 77, 8], [8, 76, 4], [12, 74, 4]], [[0, 72, 6], [6, 74, 2], [8, 72, 4], [12, 69, 4]], [[0, 67, 12], [12, 69, 4]], [[0, 74, 6], [6, 76, 2], [8, 77, 4], [12, 81, 4]], [[0, 82, 8], [8, 81, 4], [12, 79, 4]], [[0, 77, 6], [6, 79, 2], [8, 77, 4], [12, 74, 4]], [[0, 76, 8], [8, 73, 8]], [[0, 74, 3], [3, 77, 3], [6, 82, 6], [12, 81, 4]], [[0, 79, 3], [3, 76, 3], [6, 79, 6], [12, 84, 4]], [[0, 81, 8], [8, 77, 4], [12, 74, 4]], [[0, 69, 4], [4, 74, 4], [8, 77, 8]], [[0, 82, 3], [3, 81, 3], [6, 79, 6], [12, 74, 4]], [[0, 81, 8], [8, 77, 8]], [[0, 79, 6], [6, 77, 2], [8, 76, 4], [12, 77, 4]], [[0, 76, 12], [12, 69, 4]]][bar];
    if (i === 0) for (const n of ch.slice(1)) for (const d of [0.997, 1.004]) this.tone(hz(n) * d, st * 17, { type: 'sawtooth', vol: hot ? 0.055 : 0.075, at: t, a: st * 5, bus, cut: hot ? 900 : 700 }); // held strings
    const lead = (f, len, v) => { // the voice of the sky
      if (sky === 'kiln') { this.tone(f, len + 0.5, { vol: v * 0.8, at: t, a: 0.03, bus }); this.tone(f * 2.76, 0.5, { vol: v * 0.22, at: t, bus }); this.tone(f * 5.4, 0.2, { vol: v * 0.1, at: t, bus }); }
      else if (sky === 'tide') { this.tone(f, len + 0.9, { vol: v * 0.75, at: t, a: 0.01, bus }); this.tone(f * 2.005, len + 0.3, { vol: v * 0.35, at: t, a: 0.02, bus }); this.tone(f * 0.5, len + 0.6, { vol: v * 0.25, at: t, a: 0.05, bus }); }
      else if (sky === 'grove') { this.tone(f, len + 0.06, { type: 'triangle', vol: v, at: t, a: 0.045, bus, vib: 0.006, cut: 3000 }); this.hiss(len * 0.8, { vol: v * 0.10, f: f * 2, q: 6, at: t, bus, a: 0.04 }); }
      else if (sky === 'storm') { for (const d of [0.996, 1.005]) this.tone(f * d, len + 0.08, { type: 'sawtooth', vol: v * 0.42, at: t, a: 0.012, bus, cut: 2600 }); this.tone(f * 0.5, len, { type: 'square', vol: v * 0.13, at: t, bus, cut: 1200 }); }
      else if (sky === 'dusk') { this.tone(f, len + 1.1, { vol: v * 0.7, at: t, a: 0.006, bus }); this.tone(f * 3.01, 0.7, { vol: v * 0.22, at: t, bus }); this.tone(f * 0.5, len + 0.7, { type: 'triangle', vol: v * 0.3, at: t, a: 0.08, bus }); }
      else if (sky === 'stone') { this.tone(f, len * 0.7 + 0.12, { type: 'triangle', vol: v * 1.05, at: t, a: 0.004, bus, cut: 1900 }); this.tone(f * 4, 0.06, { vol: v * 0.35, at: t, bus }); this.hiss(0.03, { vol: v * 0.35, type: 'lowpass', f: 900, at: t, bus }); }
      else if (sky === 'gale') { this.tone(f, len + 0.15, { vol: v * 0.85, at: t, a: 0.06, bus, vib: 0.010 }); this.tone(f * 2, len, { vol: v * 0.16, at: t, a: 0.08, bus }); this.hiss(len, { vol: v * 0.16, f: f * 2.5, q: 5, at: t, bus, a: 0.05 }); }
      else if (sky === 'prism') { this.tone(f * 2, len + 0.9, { vol: v * 0.42, at: t, a: 0.05, bus, vib: 0.004 }); this.tone(f, len + 0.7, { vol: v * 0.55, at: t, a: 0.03, bus }); this.tone(f * 4.02, 0.6, { vol: v * 0.12, at: t, bus }); }
      else { this.tone(f, len + 0.4, { type: 'triangle', vol: v, at: t, bus }); this.tone(f * 2, 0.35, { vol: v * 0.3, at: t, bus }); this.hiss(0.02, { vol: v * 0.3, f: 3000, at: t, bus }); }
    };
    for (const [w, n, len] of TUNE) if (w === i && (hot || bar % 4 < 2 || w % 8 === 0)) lead(hz(n + (hot && bar > 7 ? 0 : hot ? 0 : -12)), len * st, (hot ? 0.30 : 0.26) * hum);
    if (hot) { // low strings drive, big drums answer
      const oct = [0, 0, 12, 0, 0, 12, 0, 12][i >> 1]; if (i % 2 === 0) { const v = (i % 8 === 0 ? 0.5 : 0.32) * hum; this.tone(hz(ch[0] + 12 + oct), st * 1.5, { type: 'sawtooth', vol: v, at: t, bus, cut: i % 8 === 0 ? 1100 : 700 }); this.tone(hz(ch[0]), st * 1.7, { vol: v * 0.9, at: t, bus }); }
      const K = [1, 0, 0, 0.35, 0, 0, 0.55, 0, 0.9, 0, 0, 0.5, 0, 0, 0.45, 0][i], fill = bar % 4 === 3 && i >= 12 ? 0.5 + (i - 12) * 0.16 : 0, D = Math.max(K, fill); if (D) { this.tone(118, 0.34, { vol: 1.15 * D, to: 40, at: t, bus }); this.hiss(0.07, { vol: 0.4 * D, type: 'lowpass', f: 1400, to: 300, at: t, bus }); }
      if (i % 8 === 4) { this.hiss(0.17, { vol: 0.42, f: 1700, q: 0.5, at: t, bus }); this.tone(196, 0.1, { type: 'triangle', vol: 0.35, to: 120, at: t, bus }); }
      if (i % 2 === 0) this.hiss(0.035, { vol: (i % 4 ? 0.10 : 0.16) * hum, type: 'highpass', f: 7200, at: t, bus });
      if (sky === 'kiln' && (i === 6 || i === 14)) this.tone(1240, 0.18, { vol: 0.16, at: t, bus }), this.tone(3300, 0.1, { vol: 0.08, at: t, bus }); if (sky === 'grove' && [3, 7, 10, 13].includes(i)) this.tone(i % 2 ? 620 : 830, 0.05, { type: 'triangle', vol: 0.3, at: t, bus }); if (sky === 'tide' && i % 8 === 0) this.hiss(st * 7, { vol: 0.12, f: 700, to: 2400, q: 0.5, at: t, a: st * 4, bus }); if (sky === 'storm' && i >= 14) this.hiss(0.05, { vol: 0.26, f: 2400, q: 0.6, at: t, bus });
    } else { // before the fight: harp and a low note
      if (i % 2 === 0) { const n = ch[1 + [0, 1, 2, 1, 0, 2, 1, 2][i >> 1]] + ([0, 0, 0, 12, 0, 0, 12, 0][i >> 1]); this.tone(hz(n), 0.9, { type: 'triangle', vol: 0.13 * hum, at: t, bus }); this.tone(hz(n) * 2, 0.3, { vol: 0.04, at: t, bus }); } if (i === 0 || i === 10) this.tone(hz(ch[0] + 12), st * 9, { type: 'triangle', vol: 0.26, at: t, a: 0.03, bus, cut: 700 });
    }
  },
};
const MOVE_SOUND = {
  brannoch: {
    quick: (s, T, D) => { s.whoosh(T + D * 0.45, 0.26, 240, 900, 0.34); s.roar(T + D * 0.4, 0.35, 0.12); },
    strong: (s, T, D) => { s.whoosh(T + D * 0.4, 0.4, 150, 640, 0.5); s.roar(T + D * 0.2, 0.8, 0.24); s.tone(64, D * 0.6, { at: T + D * 0.4, vol: 0.25, to: 150, a: 0.1 }); s.thump(T + D, 0.6, 90, 0.6); },
    skill: (s, T) => { [0, 0.26, 0.52].forEach((w, i) => { s.metal(T + w, 392 + i * 46, 0.5, 0.17); s.thump(T + w, 0.3, 120, 0.14); }); s.roar(T + 0.1, 1.1, 0.26); },
    sky: (s, T) => { s.tone(820, 0.8, { at: T, type: 'sawtooth', vol: 0.12, to: 62, cut: 900 }); s.roar(T, 1.2, 0.45); s.whoosh(T, 0.75, 2200, 200, 0.24); },
  },
  isaura: {
    quick: (s, T, D) => { s.whoosh(T, D, 1800, 4800, 0.13, 2); s.tone(2637, 0.4, { at: T, vol: 0.08 }); s.glass(T + D, 5, 0.09, 0.1); },
    strong: (s, T, D) => { s.chime(T, [86, 83, 79, 76, 74], D / 6, 0.5, 0.08, 'sine'); s.whoosh(T, D, 3800, 900, 0.16); s.glass(T + D * 0.8, 16, 0.10, 0.6); },
    skill: (s, T, D) => { [659, 831, 988, 1319].forEach((f, i) => s.tone(f, 1.0, { at: T + i * 0.07, vol: 0.07, a: 0.12, vib: 0.004 })); s.metal(T + D, 1480, 0.6, 0.08); s.glass(T + D + 0.75, 8, 0.08, 0.2); },
    sky: (s, T) => { [294, 440, 587, 880].forEach(f => s.tone(f, 1.1, { at: T, vol: 0.09, a: 0.3, type: 'triangle' })); s.whoosh(T, 0.75, 4200, 500, 0.22); for (let i = 0; i < 6; i++) s.glass(T + 0.72 + i * 0.04, 8, 0.12, 0.5); },
  },
  pip: {
    quick: (s, T, D) => { s.whoosh(T, 0.18, 700, 1700, 0.14); s.tone(520, 0.09, { at: T + D * 0.52, type: 'triangle', vol: 0.24, to: 300 }); s.glass(T + D * 0.52, 2, 0.05, 0.03); s.roar(T + D, 0.25, 0.14); },
    strong: (s, T, D) => { s.tone(140, 0.12, { at: T, type: 'sawtooth', vol: 0.12, to: 80, cut: 600 }); s.roar(T, D + 0.55, 0.42); s.hiss(0.7, { at: T, vol: 0.16, f: 700, to: 2200, a: 0.1, q: 0.5 }); },
    skill: (s, T) => { s.hiss(0.05, { at: T, vol: 0.3, f: 1500, q: 0.7 }); s.chime(T + 0.05, [69, 74, 78], 0.09, 0.6, 0.12); s.roar(T + 0.15, 0.9, 0.12); },
    sky: (s, T) => { for (let i = 0; i < 7; i++) { s.whoosh(T + i * 0.05, 0.5, 1800, 300, 0.09); s.thump(T + 0.72 + i * 0.05, 0.28, 120, 0.3); } s.roar(T + 0.2, 1.5, 0.4); },
  },
  maren: {
    quick: (s, T, D) => { s.bell(T, 880, 0.5, 0.08); s.whoosh(T, D, 500, 1500, 0.14); [0, 0.08, 0.17].forEach((w, i) => s.drip(T + w, 420 + i * 140, 0.09)); },
    strong: (s, T, D) => { s.bell(T, 147, 2.6, 0.26); s.splash(T + D * 0.9, 0.7, 0.24); },
    skill: (s, T) => { s.chime(T, [62, 69, 74, 76, 81], 0.16, 1.4, 0.075, 'sine'); for (let i = 0; i < 9; i++) s.drip(T + i * 0.12 + Math.random() * 0.05, 500 + Math.random() * 500, 0.06); s.hiss(1.4, { at: T, vol: 0.05, f: 900, q: 0.5, a: 0.6 }); },
    sky: (s, T) => { s.whoosh(T, 0.75, 1400, 160, 0.26); s.bell(T + 0.75, 98, 4.2, 0.42); s.bell(T + 0.75, 147, 3, 0.16); s.splash(T + 0.78, 1.3, 0.32); },
  },
  osric: {
    quick: (s, T, D) => { s.chain(T, 5, 0.05); s.whoosh(T + D * 0.4, 0.34, 170, 680, 0.42); s.splash(T + D, 0.3, 0.14); },
    strong: (s, T, D) => { s.whoosh(T, D, 220, 90, 0.34); s.tone(58, 0.9, { at: T + D * 0.5, vol: 0.28, to: 96, a: 0.3 }); s.chain(T, 4, 0.04); s.splash(T + D, 0.9, 0.34); s.metal(T + D, 196, 0.9, 0.16); },
    skill: (s, T) => { s.chain(T, 14, 0.07); s.metal(T + 0.05, 220, 0.9, 0.14); s.tone(98, 1.1, { at: T, vol: 0.24, a: 0.2, to: 130 }); for (let i = 0; i < 6; i++) s.drip(T + 0.2 + i * 0.11, 240 + Math.random() * 200, 0.07); },
    sky: (s, T) => { s.tone(620, 0.75, { at: T, vol: 0.13, to: 90, type: 'triangle' }); s.chain(T, 16, 0.07); s.metal(T + 0.75, 98, 2.0, 0.3); s.splash(T + 0.76, 1.5, 0.45); },
  },
  sionna: {
    quick: (s, T, D) => { for (let i = 0; i < 9; i++) s.hiss(0.012, { at: T + i * 0.02, vol: 0.10, f: 3200, q: 3 }); s.whoosh(T + D * 0.45, 0.22, 500, 2100, 0.32); },
    strong: (s, T, D) => { s.whoosh(T + D * 0.35, 0.34, 420, 2600, 0.36); s.hiss(D, { at: T, vol: 0.16, f: 700, to: 2400, a: D * 0.7, q: 0.5 }); s.splash(T + D, 0.6, 0.34); s.metal(T + D, 740, 0.4, 0.09); },
    skill: (s, T, D) => { for (let i = 0; i < 20; i++) s.hiss(0.011, { at: T + i * i * 0.0016, vol: 0.10, f: 3600, q: 4 }); s.tone(1500, D, { at: T, vol: 0.05, to: 700, type: 'triangle' }); s.metal(T + D, 660, 0.3, 0.12); s.whoosh(T + D, 0.4, 1500, 300, 0.26); s.splash(T + D + 0.05, 0.5, 0.2); },
    sky: (s, T) => { s.hiss(1.7, { at: T, vol: 0.5, type: 'lowpass', f: 200, to: 1500, q: 0.3, a: 0.7 }); s.tone(196, 1.2, { at: T, vol: 0.14, to: 294, a: 0.3, vib: 0.03 }); s.whoosh(T + 0.3, 0.45, 600, 3000, 0.2); s.splash(T + 0.75, 1.6, 0.5); },
  },
  yew: {
    quick: (s, T, D) => { [0.62, 0.9].forEach(k => { s.hiss(0.07, { at: T + D * k, vol: 0.24, f: 5200, to: 2600, q: 1.4 }); s.metal(T + D * k + 0.03, 1650, 0.14, 0.07); }); s.whoosh(T + D * 0.4, 0.22, 700, 1900, 0.16); },
    strong: (s, T, D) => { [D, D + 0.52].forEach((w, i) => { s.whoosh(T + w - 0.26, 0.3, 380, 1900, 0.36); s.hiss(0.09, { at: T + w - 0.02, vol: 0.26, f: 5000, to: 2000, q: 1.2 }); s.metal(T + w, 1174 + i * 220, 0.45, 0.10); }); s.flutter(T + D, 0.5, 26, 0.05, 3000); },
    skill: (s, T) => { s.creak(T, 1.1, 96, 0.13); s.creak(T + 0.1, 0.9, 150, 0.09); s.tone(98, 1.4, { at: T, vol: 0.17, a: 0.4 }); s.chime(T + 0.45, [62, 65, 69], 0.12, 0.9, 0.06, 'sine'); },
    sky: (s, T) => { s.metal(T, 330, 0.9, 0.12); s.creak(T + 0.05, 0.5, 210, 0.07); s.hiss(0.6, { at: T, vol: 0.10, f: 1800, to: 5200, a: 0.45, q: 2 }); s.hiss(0.14, { at: T + 0.70, vol: 0.6, f: 5600, to: 1500, q: 0.9 }); s.metal(T + 0.75, 587, 1.8, 0.24); s.flutter(T + 0.8, 1.1, 30, 0.09, 3200); },
  },
  lumi: {
    quick: (s, T, D) => { s.chime(T, [81, 86, 90], D / 3.4, 0.35, 0.07, 'sine'); s.whoosh(T, D, 900, 2200, 0.09); s.chime(T + D, [93], 0, 0.5, 0.08, 'sine'); },
    strong: (s, T, D) => { s.tone(1175, D, { at: T, vol: 0.10, to: 294, type: 'triangle', vib: 0.01 }); s.glass(T + D, 10, 0.08, 0.2); s.chime(T + D, [74, 78, 81, 86], 0.03, 1.0, 0.10); s.thump(T + D, 0.4, 100, 0.4); },
    skill: (s, T) => { s.chime(T, [74, 81, 78, 86, 83, 90, 86], 0.13, 0.9, 0.08); s.flutter(T, 1.2, 14, 0.025, 3600); },
    sky: (s, T) => { for (let i = 0; i < 16; i++) s.chime(T + i * 0.055, [74 + [0, 4, 7, 12, 16, 19][i % 6]], 0, 0.9, 0.055, 'sine'); s.glass(T + 0.72, 22, 0.08, 0.5); s.chime(T + 0.75, [62, 69, 74, 78, 81], 0.02, 2, 0.10); },
  },
  hesper: {
    quick: (s, T, D) => { s.flutter(T, D + 0.2, 32, 0.13, 1500); s.chime(T + D, [77], 0, 0.4, 0.05, 'sine'); },
    strong: (s, T, D) => { s.creak(T, D + 0.5, 74, 0.17); s.creak(T + 0.08, D + 0.3, 118, 0.12); s.hiss(0.8, { at: T, vol: 0.10, f: 500, q: 0.5, a: 0.3 }); s.tone(66, 1.0, { at: T + D * 0.5, vol: 0.2, a: 0.1, to: 48 }); },
    skill: (s, T) => { [[74, 0], [72, 0.3], [69, 0.6], [65, 0.95], [69, 1.3]].forEach(([n, w]) => { const f = 440 * Math.pow(2, (n - 69) / 12); s.tone(f, 0.8, { at: T + w, vol: 0.10, a: 0.08, vib: 0.006 }); s.tone(f * 2, 0.5, { at: T + w, vol: 0.03, a: 0.08 }); }); s.flutter(T, 1.3, 12, 0.025, 1800); },
    sky: (s, T) => { s.flutter(T, 2.0, 7, 0.28, 420); [50, 57, 62, 65, 69].forEach(n => s.tone(440 * Math.pow(2, (n - 69) / 12), 2.4, { at: T, vol: 0.085, a: 0.6, type: 'triangle' })); s.chime(T + 0.75, [81, 86, 89, 93], 0.09, 1.6, 0.06, 'sine'); },
  },
  kit: {
    quick: (s, T, D) => { s.zap(T, 0.14, 0.20); s.whoosh(T + D * 0.3, 0.2, 900, 3000, 0.24); },
    strong: (s, T, D) => { [D, D + 0.4, D + 0.86].forEach((w, i) => { s.whoosh(T + w - 0.2, 0.22, 520 + i * 160, 2000 + i * 500, 0.28); s.zap(T + w, 0.08 + i * 0.04, 0.10 + i * 0.05); }); },
    skill: (s, T) => { s.tone(196, 0.9, { at: T, type: 'sawtooth', vol: 0.09, to: 784, a: 0.3, cut: 2200 }); s.whoosh(T, 1.0, 300, 3600, 0.24); [0.1, 0.3, 0.5, 0.7].forEach(w => s.zap(T + w, 0.05, 0.09)); s.chime(T + 0.75, [81, 86], 0.06, 0.4, 0.09); },
    sky: (s, T) => { for (let i = 0; i < 14; i++) s.thump(T + 0.72 * (1 - Math.pow(1 - i / 14, 1.6)), 0.16, 150, 0.06); [0.75, 0.89, 1.03, 1.17].forEach(w => { s.zap(T + w, 0.12, 0.24); s.whoosh(T + w - 0.1, 0.16, 900, 3600, 0.22); }); s.thunder(T + 1.37, 0.5); },
  },
  juno: {
    quick: (s, T, D) => { s.flutter(T, 0.12, 40, 0.18, 1300); s.hiss(0.03, { at: T + 0.1, vol: 0.34, f: 2400, q: 0.6 }); s.zap(T + D * 0.5, 0.12, 0.18); },
    strong: (s, T, D) => { [0, 0.16].forEach(w => { s.tone(2093, 0.13, { at: T + w, vol: 0.08, vib: 0.02 }); s.tone(2350, 0.13, { at: T + w, vol: 0.07, vib: 0.02 }); }); s.thunder(T + D * 0.92, 0.34); },
    skill: (s, T) => { s.chime(T, [74, 78, 81, 86], 0.17, 1.0, 0.13); s.tone(147, 0.9, { at: T, vol: 0.10, a: 0.1, type: 'triangle' }); },
    sky: (s, T) => { s.tone(1976, 0.4, { at: T, vol: 0.09, vib: 0.03 }); s.tone(2217, 0.4, { at: T, vol: 0.08, vib: 0.03 }); s.hiss(0.7, { at: T, vol: 0.12, type: 'highpass', f: 2400, a: 0.6 }); [0.62, 0.75, 0.88].forEach((w, i) => s.thunder(T + w, 0.32 + i * 0.05)); },
  },
  dray: {
    quick: (s, T, D) => { s.tone(120, D * 0.8, { at: T, type: 'sawtooth', vol: 0.08, to: 340, cut: 1000 }); [0.2, 0.45].forEach(k => s.thump(T + D * k, 0.2, 90, 0.1)); s.metal(T + D, 233, 0.5, 0.18); },
    strong: (s, T, D) => { s.tone(87, D, { at: T, type: 'sawtooth', vol: 0.14, to: 523, cut: 1500, a: 0.1 }); [0.25, 0.5].forEach(k => s.thump(T + D * k, 0.25, 84, 0.12)); s.thunder(T + D, 0.42); s.metal(T + D, 174, 0.8, 0.12); },
    skill: (s, T) => { s.thunder(T, 0.3); s.tone(98, 1.2, { at: T, type: 'sawtooth', vol: 0.10, cut: 500, a: 0.1 }); s.tone(196, 1.2, { at: T + 0.15, vol: 0.10, a: 0.2 }); s.metal(T + 0.18, 587, 0.9, 0.08); },
    sky: (s, T) => { [311, 370, 466].forEach(f => { s.tone(f, 0.9, { at: T, type: 'sawtooth', vol: 0.09, a: 0.05, cut: 1700 }); s.tone(f * 1.006, 0.9, { at: T, type: 'triangle', vol: 0.08, a: 0.05 }); }); for (let i = 0; i < 16; i++) { s.hiss(0.05, { at: T + 0.2 + i * 0.075, vol: 0.26, type: 'lowpass', f: 900, to: 300 }); s.thump(T + 0.2 + i * 0.075, 0.16, 90, 0.06); } s.zap(T + 0.7, 0.5, 0.22); s.hiss(1.4, { at: T, vol: 0.22, f: 300, to: 900, q: 0.5, a: 0.7 }); },
  },
};
