/* ------------------------------------------------------------------
   What the second moves sound like, and all the moves of the four who
   came last. s: the workshop of sounds (audio.js), T: now, D: seconds
   until the blow lands.
------------------------------------------------------------------- */
{ const caw = (s, t, f = 640, v = 0.07) => s.tone(f, 0.15, { at: t, type: 'sawtooth', vol: v, to: f * 0.66, cut: 1900 }), tick = (s, t, v = 0.16, f = 2700) => s.hiss(0.012, { at: t, vol: v, f, q: 4 }), up = (s, T, L, a, b, v) => s.hiss(L, { at: T, vol: v, f: a, to: b, a: L * 0.8, q: 0.7 });
  const SECOND = {
    brannoch: (s, T, D) => { s.creak(T, 0.5, 70, 0.14); s.metal(T + D * 0.5, 110, 1.4, 0.22); s.thump(T + D * 0.6, 0.6, 80, 0.5); s.roar(T + D * 0.6, 1.4, 0.5); },
    pip: (s, T, D) => { for (let i = 0; i < 8; i++) s.tone(1200 + 160 * (i % 3), 0.05, { at: T + i * D * 0.12, type: 'triangle', vol: 0.10, to: 800 }); [0, 0.22, 0.44].forEach(w => { s.thump(T + D + w, 0.35, 130, 0.3); s.glass(T + D + w, 5, 0.09, 0.08); }); },
    saffi: (s, T, D) => { s.hiss(D, { at: T, vol: 0.12, f: 5200, q: 1.4, a: 0.05 }); [0, 0.13, 0.26].forEach((w, i) => { s.whoosh(T + D + w, 0.4, 500, 3200, 0.14); s.chime(T + D + w + 0.35, [74 + i * 4, 81 + i * 3], 0.04, 0.8, 0.10); }); },
    jasper: (s, T) => { [0, 0.16].forEach(w => s.hiss(0.18, { at: T + w, vol: 0.10, f: 2600, to: 4200, q: 0.7, a: 0.08 })); s.bell(T + 0.25, 880, 1.2, 0.10); s.chime(T + 0.32, [76, 81, 88], 0.09, 0.8, 0.08, 'sine'); },
    gaoler: (s, T, D) => { s.chain(T, 12, 0.06); s.tone(196, D + 0.4, { at: T, vol: 0.22, to: 41, a: 0.1 }); s.hiss(0.9, { at: T + D * 0.5, vol: 0.16, type: 'lowpass', f: 900, to: 90, a: 0.3 }); s.thump(T + D, 0.6, 62, 0.55); },
    hesper: (s, T, D) => { s.flutter(T, D + 1.0, 34, 0.24, 2600); s.flutter(T + 0.1, D + 0.8, 27, 0.18, 3600); s.tone(220, D + 0.6, { at: T, vol: 0.10, to: 165, a: 0.2, vib: 0.02 }); s.bell(T + D, 196, 1.6, 0.14); },
    orin: (s, T, D) => { [0, 0.18, 0.36, 0.54, 0.72].forEach((w, i) => { s.tone(2400 - i * 190, 0.34, { at: T + w * 0.6, vol: 0.07, to: 420, a: 0.02 }); s.thump(T + D + w * 0.7, 0.32, 120, 0.3); s.glass(T + D + w * 0.7, 4, 0.06, 0.2); }); },
    samay: (s, T, D) => { for (let i = 0; i < 9; i++) tick(s, T + D * (1 - Math.pow(1 - i / 9, 1.7)), 0.18, i % 2 ? 2300 : 3000); s.glass(T, 14, 0.07, D); s.whoosh(T, D, 3600, 700, 0.12); s.chime(T + D, [81, 76, 72, 69], 0.08, 0.9, 0.11, 'sine'); },
    yew: (s, T, D) => { [0, 0.10].forEach(w => { s.whoosh(T + D - 0.30 + w, 0.44, 260, 2400, 0.42); s.hiss(0.14, { at: T + D - 0.02 + w, vol: 0.26, f: 5600, to: 1800, q: 1 }); }); s.metal(T + D, 988, 0.7, 0.12); s.flutter(T + D, 0.8, 30, 0.10, 3000); },
    reed: (s, T) => { for (let i = 0; i < 7; i++) { s.creak(T + i * 0.09, 0.12, 150 + i * 22, 0.09); s.thump(T + 0.05 + i * 0.09, 0.14, 200, 0.12); } s.flutter(T + 0.3, 0.6, 26, 0.10, 3200); },
    tatter: (s, T, D) => { [0, 0.16, 0.30, 0.5, 0.62].forEach((w, i) => caw(s, T + w, 560 + 70 * (i % 3), 0.07)); s.flutter(T, D + 0.9, 20, 0.26, 1900); s.flutter(T + 0.2, D + 0.7, 25, 0.18, 2700); s.thump(T + D, 0.35, 110, 0.25); },
    bryony: (s, T, D) => { s.glass(T, 5, 0.08, 0.1); up(s, T, D, 600, 2600, 0.14); for (let i = 0; i < 16; i++) { s.drip(T + D * 0.8 + i * 0.07 + Math.random() * 0.03, 700 + Math.random() * 900, 0.06); s.hiss(0.10, { at: T + D + i * 0.07, vol: 0.06, f: 3600, q: 1.2 }); } },
    odile: (s, T) => { s.hiss(0.6, { at: T, vol: 0.26, type: 'lowpass', f: 500, to: 1700, a: 0.3, q: 1.4 }); [0.15, 0.34, 0.52].forEach((w, i) => s.thump(T + w, 0.26, 170 - i * 20, 0.18)); s.tone(294, 0.5, { at: T + 0.5, type: 'triangle', vol: 0.10, to: 440 }); },
    hasp: (s, T, D) => { [0, 0.07, 0.13, 0.18].forEach(w => tick(s, T + w, 0.2, 1900)); s.metal(T + 0.24, 330, 0.5, 0.14); s.whoosh(T + D * 0.4, D * 0.6, 900, 140, 0.34); s.thump(T + D, 0.8, 58, 0.7); s.metal(T + D, 98, 1.6, 0.28); },
    cairn: (s, T, D) => { s.hiss(D + 0.9, { at: T, vol: 0.42, type: 'lowpass', f: 160, to: 620, a: D * 0.8 }); for (let i = 0; i < 14; i++) s.thump(T + D * 0.7 + i * 0.08, 0.3 + 0.2 * Math.random(), 90 + Math.random() * 60, 0.3); },
    hedda: (s, T, D) => { [0, 0.16].forEach(w => { s.whoosh(T + D * 0.3 + w, 0.26, 500, 160, 0.2); s.thump(T + D * 0.8 + w, 0.55, 88, 0.45); s.metal(T + D * 0.8 + w, 262, 0.5, 0.10); }); s.chime(T + D + 0.2, [62, 69, 74], 0.09, 0.9, 0.10, 'sine'); },
    kit: (s, T, D) => { s.zap(T, D, 0.14); s.whoosh(T, D, 700, 3600, 0.3); s.thump(T + D, 0.4, 150, 0.3); s.whoosh(T + D + 0.18, 0.36, 3600, 600, 0.26); s.zap(T + D + 0.3, 0.2, 0.16); s.chime(T + D + 0.5, [76, 83], 0.05, 0.4, 0.09); },
    juno: (s, T, D) => { s.hiss(0.24, { at: T, vol: 0.16, f: 3300, to: 3500, q: 9 }); s.bell(T + 0.10, 659, 0.8, 0.12); s.bell(T + 0.34, 659, 0.8, 0.12); s.zap(T + D * 0.7, 0.4, 0.2); s.metal(T + D, 220, 0.8, 0.16); s.thump(T + D, 0.5, 90, 0.4); },
    dray: (s, T, D) => { s.hiss(0.5, { at: T, vol: 0.20, f: 1800, to: 700, q: 0.5 }); for (let i = 0; i < 6; i++) s.metal(T + D * 0.3 + i * 0.05, 1480 + 60 * i, 0.28, 0.05); s.hiss(0.9, { at: T + D * 0.5, vol: 0.20, f: 4200, to: 2600, q: 6, a: 0.1 }); s.thump(T + D, 0.8, 70, 0.6); },
    tara: (s, T, D) => { s.metal(T, 294, 0.6, 0.12); s.tone(110, D, { at: T, type: 'sawtooth', vol: 0.12, to: 440, a: D * 0.8, cut: 1800 }); [0, 0.12, 0.24].forEach(w => s.zap(T + D + w, 0.22, 0.24)); s.thump(T + D, 0.5, 100, 0.4); },
    rafferty: (s, T, D) => { for (let i = 0; i < 8; i++) s.creak(T + i * 0.05, 0.05, 240, 0.08); up(s, T, D, 300, 2400, 0.26); s.whoosh(T + D - 0.1, 0.7, 2600, 360, 0.36); s.flutter(T + D, 0.7, 16, 0.2, 1500); },
    ione: (s, T) => { s.whoosh(T, 0.5, 500, 1900, 0.2); s.creak(T + 0.4, 0.18, 210, 0.10); s.thump(T + 0.46, 0.22, 180, 0.16); s.chime(T + 0.5, [69, 74, 78, 81], 0.09, 0.8, 0.09, 'sine'); s.flutter(T + 0.3, 0.6, 14, 0.12, 1600); },
    tabor: (s, T) => { for (let i = 0; i < 26; i++) s.thump(T + i * 0.036, 0.10 + 0.012 * i, 210, 0.06); s.thump(T + 1.0, 0.7, 92, 0.5); s.metal(T + 1.0, 587, 1.1, 0.10); },
    tavi: (s, T, D) => { s.flutter(T, D * 0.7, 22, 0.22, 2000); s.whoosh(T, D * 0.55, 400, 2400, 0.26); s.tone(1600, D * 0.45, { at: T + D * 0.55, vol: 0.10, to: 240 }); s.whoosh(T + D * 0.6, D * 0.4, 3200, 300, 0.36); s.thump(T + D, 0.6, 110, 0.5); },
    maren: (s, T, D) => { s.bell(T, 73, 3.4, 0.36); s.tone(55, 2.0, { at: T, vol: 0.30, a: 0.3, vib: 0.03 }); s.bell(T + D, 98, 2.6, 0.24); s.splash(T + D, 0.9, 0.24); },
    osric: (s, T, D) => { s.chain(T, 18, 0.045); s.tone(420, D, { at: T, vol: 0.12, to: 80, type: 'triangle' }); s.metal(T + D, 110, 1.8, 0.30); s.thump(T + D, 0.8, 60, 0.6); s.splash(T + D, 0.9, 0.34); },
    sionna: (s, T, D) => { s.whoosh(T, D * 0.8, 900, 2600, 0.24); s.flutter(T + D * 0.4, 0.5, 30, 0.14, 2600); for (let i = 0; i < 7; i++) s.drip(T + D + i * 0.05, 500 + 90 * i, 0.07); s.splash(T + D, 0.8, 0.34); s.creak(T + D + 0.2, 0.3, 160, 0.10); },
    isbrand: (s, T, D) => { s.creak(T, 0.5, 340, 0.12); s.hiss(0.02, { at: T + D * 0.6, vol: 0.4, type: 'highpass', f: 3000 }); s.whoosh(T + D * 0.6, D * 0.5, 2400, 240, 0.26); for (let i = 0; i < 5; i++) { s.glass(T + D + i * 0.07, 10, 0.11, 0.2); s.thump(T + D + i * 0.07, 0.4, 100, 0.3); } },
    tamsin: (s, T, D) => { s.hiss(D + 0.6, { at: T, vol: 0.34, type: 'lowpass', f: 1500, to: 200, a: D * 0.5 }); s.tone(147, D + 0.4, { at: T, vol: 0.18, to: 62, a: 0.2, vib: 0.02 }); for (let i = 0; i < 8; i++) s.drip(T + D * 0.4 + i * 0.07, 600 - 50 * i, 0.07); s.splash(T + D, 1.0, 0.32); },
    isaura: (s, T, D) => { s.chime(T, [74, 78, 81, 86, 90], D / 6, 1.2, 0.07, 'sine'); s.metal(T + D * 0.7, 1174, 0.8, 0.06); s.glass(T + D, 10, 0.06, 0.5); s.tone(587, 1.2, { at: T + D * 0.6, vol: 0.07, a: 0.3, vib: 0.006 }); },
    nerys: (s, T, D) => { tick(s, T, 0.24, 1700); s.tone(440, D + 0.5, { at: T, vol: 0.10, to: 1760, a: D * 0.9 }); s.hiss(0.9, { at: T + D * 0.8, vol: 0.18, type: 'highpass', f: 4600, a: 0.1 }); s.roar(T + D, 0.8, 0.24); },
    lumi: (s, T) => { for (let i = 0; i < 6; i++) s.drip(T + i * 0.08, 380 + i * 70, 0.08); s.hiss(0.3, { at: T + 0.4, vol: 0.10, f: 2600, to: 5200, a: 0.05 }); s.chime(T + 0.45, [74, 78, 81, 86], 0.07, 0.8, 0.10); },
    caspar: (s, T, D) => { s.tone(3520, D, { at: T, vol: 0.05, to: 3560, a: 0.02 }); s.hiss(D, { at: T, vol: 0.09, f: 7200, q: 9, a: 0.02 }); [0, 0.10, 0.20, 0.30].forEach((w, i) => { s.whoosh(T + D + w * 0.8, 0.14, 1500, 6000, 0.18); s.glass(T + D + w, 8, 0.09, 0.2); }); s.thump(T + D, 0.4, 160, 0.26); },
  };
  for (const id in SECOND) { const f = FIGHTERS[id]; if (!f || !f.second) continue; (MOVE_SOUND[id] || (MOVE_SOUND[id] = {}))[f.second] = SECOND[id]; }
  Object.assign(MOVE_SOUND.samay, {
    quick: (s, T, D) => { tick(s, T, 0.24); s.hiss(0.12, { at: T, vol: 0.10, f: 4200, to: 900, a: 0.02 }); tick(s, T + D * 0.5, 0.24, 2300); s.whoosh(T + D * 0.6, 0.24, 700, 3000, 0.26); s.metal(T + D, 740, 0.5, 0.12); },
    strong: (s, T, D) => { for (let i = 0; i < 5; i++) { tick(s, T + i * D * 0.16, 0.2, 2300 + 200 * i); s.bell(T + i * D * 0.16, 294 + 73 * i, 0.9, 0.06); } s.whoosh(T + D * 0.6, 0.4, 300, 1700, 0.3); s.bell(T + D, 147, 2.2, 0.28); s.tone(82, 0.9, { at: T + D, vol: 0.3, to: 55 }); },
    skill: (s, T) => { [0, 0.24, 0.48, 0.72].forEach((w, i) => tick(s, T + w, 0.22 * (1 - i * 0.18), i % 2 ? 2300 : 3000)); s.glass(T + 0.1, 8, 0.06, 0.6); s.bell(T + 0.75, 440, 2.0, 0.14); s.tone(220, 1.2, { at: T + 0.1, vol: 0.10, a: 0.4 }); },
    sky: (s, T) => { for (let i = 0, t = 0; i < 14; i++, t += 0.07 - i * 0.002) tick(s, T + t, 0.2, i % 2 ? 2300 : 3000); s.whoosh(T, 0.9, 3000, 200, 0.3); s.bell(T + 0.75, 110, 3.6, 0.4); s.bell(T + 0.80, 165, 2.6, 0.16); s.thump(T + 0.75, 0.8, 66, 0.6); },
  });
  Object.assign(MOVE_SOUND.caspar, {
    quick: (s, T, D) => { s.tone(2093, 0.2, { at: T, vol: 0.06 }); s.whoosh(T, D, 1600, 5200, 0.16, 2); s.glass(T + D, 8, 0.10, 0.12); },
    strong: (s, T, D) => { [0, 0.30, 0.60].forEach((w, i) => { s.whoosh(T + w + D * 0.3, D * 0.7, 1200, 5000, 0.16); s.glass(T + D + w, 12, 0.11, 0.2); s.tone(1319 + 180 * i, 0.4, { at: T + w, vol: 0.05 }); }); },
    skill: (s, T, D) => { for (let i = 0; i < 9; i++) { s.glass(T + i * 0.07, 2, 0.06, 0.05); s.tone(784 * Math.pow(2, i / 9), 0.5, { at: T + i * 0.07, vol: 0.05, a: 0.02 }); } s.metal(T + 0.7, 1480, 0.9, 0.07); },
    sky: (s, T) => { [349, 523, 698, 1047].forEach(f => s.tone(f, 1.6, { at: T, vol: 0.08, a: 0.5, type: 'triangle' })); s.whoosh(T, 0.8, 5200, 600, 0.22); for (let i = 0; i < 9; i++) s.glass(T + 0.72 + i * 0.05, 9, 0.12, 0.5); s.thump(T + 0.74, 0.7, 90, 0.5); },
  });
  Object.assign(MOVE_SOUND.tavi, {
    quick: (s, T, D) => { s.whoosh(T, D * 0.7, 800, 3600, 0.22); s.flutter(T, 0.2, 40, 0.14, 2600); s.metal(T + D, 1175, 0.3, 0.08); s.thump(T + D, 0.22, 200, 0.16); },
    strong: (s, T, D) => { for (let i = 0; i < 10; i++) tick(s, T + i * D * 0.07, 0.12, 2000 + i * 180); s.whoosh(T, D, 260, 3400, 0.36); s.flutter(T, D + 0.3, 44, 0.24, 2400); s.thump(T + D, 0.6, 120, 0.5); s.whoosh(T + D, 0.6, 3000, 400, 0.26); },
    skill: (s, T) => { s.whoosh(T, 0.9, 260, 1900, 0.28); s.flutter(T + 0.1, 0.9, 15, 0.18, 1700); s.chime(T + 0.3, [69, 74, 76, 81], 0.10, 0.8, 0.09, 'sine'); },
    sky: (s, T) => { s.tone(1760, 0.75, { at: T, vol: 0.11, to: 160 }); s.whoosh(T, 0.8, 4200, 200, 0.42); s.flutter(T, 0.8, 50, 0.24, 2600); s.thump(T + 0.76, 0.9, 80, 0.6); s.whoosh(T + 0.8, 1.0, 300, 2600, 0.3); },
  });
  Object.assign(MOVE_SOUND.hedda, {
    quick: (s, T, D) => { s.whoosh(T + D * 0.4, 0.28, 180, 620, 0.36); s.thump(T + D, 0.5, 110, 0.4); s.metal(T + D, 330, 0.5, 0.12); },
    strong: (s, T, D) => { [0.2, 0.5, 0.8].forEach(k => s.thump(T + D * k, 0.3, 80, 0.3)); s.whoosh(T + D * 0.5, D * 0.5, 160, 460, 0.42); s.thump(T + D, 0.8, 60, 0.7); s.metal(T + D, 165, 1.1, 0.22); },
    skill: (s, T, D) => { s.whoosh(T + 0.1, 0.3, 700, 200, 0.2); s.thump(T + D, 0.55, 92, 0.45); s.metal(T + D, 247, 1.2, 0.18); s.tone(123, 1.0, { at: T + D, vol: 0.16, a: 0.05 }); },
    sky: (s, T) => { s.hiss(1.1, { at: T, vol: 0.6, type: 'lowpass', f: 140, to: 420, a: 0.7 }); s.thump(T + 0.76, 1.0, 48, 0.9); s.metal(T + 0.76, 82, 2.4, 0.34); for (let i = 0; i < 8; i++) s.thump(T + 0.85 + i * 0.07, 0.3, 100 + Math.random() * 60, 0.25); },
  });
}
