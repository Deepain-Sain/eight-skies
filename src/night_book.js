/* ------------------------------------------------------------------
   The four who keep the night: who they are, what their moves sound
   like, what they hold while a move is being chosen, and the scenes
   in which the Agents section shows them.
------------------------------------------------------------------- */
Object.assign(LORE, {
  kiran: {
    know: 'Short brown locks, dark steel armour with thin green lines in it, and a long scarf that goes from black to white. His sword is split down the middle like a tuning fork. When the other one is awake, half of his face is black. Off duty: a green waistcoat and an orange neckerchief.',
    origin: 'Kiran tunes the lightning rails. He strikes his fork, holds it against the iron and listens whether the two agree. One winter, on the last stretch before the hills, a second voice hummed along, a little late. He turned round, and there was nobody. He turned back, and there was nobody there either, but closer.',
    power: ['The other one', 'The voice is called Hush. It does everything Kiran does, a moment later, and it hits as well. Kiran does not command it. He says that the two of them have an agreement, and that he has never read it.'],
    good: ['Already behind you is one of the hardest strong moves on a single rival', 'Second waking lets his light and strong moves land a second time for 3 turns', 'Dead stop, his second move, ends the first attack on him and strips whoever made it'],
    bad: ['Low health', 'Only one rival at a time', 'Cannot heal or shield anybody'],
    pair: 'Wake Hush first and then give the two of them energy. Tavi and Juno are good at that.',
  },
  noor: {
    know: 'A dark blue head wrap, a very long black braid, a white coat with blue edges, and black lacquer armour tied with blue thread. Her blade is shaped like the nib of a pen. Off duty: a blue and white tunic.',
    origin: 'Every night of the eight skies is written down in the book of the great lamps: who was awake, and why. Noor copied it for years. One evening she came to a line that was not there. Everybody before her had copied the gap. She filled it in, and by the next morning it had happened.',
    power: ['What is written, happens', 'Her blade is a pen, and the cut is the ink. She can draw a line now and let it become true later. She does not cross things out. When somebody else is careless, she stops it with one hand and corrects it.'],
    good: ['Between the lines lands most of its damage when the turn ends, and Guard does not help against that part', 'Bare hand catches the first attack on her and answers it', 'Her Skybreak goes through Guard and shields'],
    bad: ['The larger half of her strong move comes late, and a fight can be over before it', 'Her attacks reach only one rival', 'Cannot heal anybody'],
    pair: 'Bring two fighters who leave marks of different worlds. Underlined, her second move, sets one of them off on every rival.',
  },
  rook: {
    know: 'A hood and a coat of black feathers, a bird mask with yellow eyes, and long claws on both hands. He seldom stands up straight. Off duty: grey hair, a grey beard and a long purple coat.',
    origin: 'There are letters that people only dare to read in the dark. Rook delivers them. He goes over the roofs, because the street belongs to the day post. He has been bitten, shot at and thanked. He has kept the thank-you letters. There are two.',
    power: ['Everything arrives', 'The feathers are not his. They came one by one, each for a letter that was delivered. By now there are enough of them to be an arm, a shadow or a whole flock, whichever the evening needs.'],
    good: ['Low shadow hits half as hard again on a rival below half health', 'The long arm takes the shield, the boosts and some sun away from a rival and keeps them', 'A hundred wings, his second move, hurts every rival and heals your weakest'],
    bad: ['Hits lightly as long as nobody is hurt', 'Cannot protect the others', 'The long arm works 3 times a fight'],
    pair: 'Let somebody else begin, Lode for example, and let Rook finish. Whatever a rival has just put on, he can take off again.',
  },
  lode: {
    know: 'Huge, with a bare head and a ring drawn on it, a bronze collar with fourteen weights, and a dark red robe. When he is serious, twelve iron bars turn round him. He is always dressed like this.',
    origin: 'Lode measures walls. He hangs a weight on a string, and it tells him where down is. One day, in the deepest quarry of the hills, it pointed at him. He thought about that for a while. Then he asked it to point somewhere else. It did, and the floor went along. The quarry has hung above itself ever since.',
    power: ['He decides where down is', 'Things fall because everything has agreed on a direction. Lode has not signed. He can make a thing heavier than it is, let it fall sideways, or turn the whole field over and wait.'],
    good: ['The world gets heavy takes a tenth of the health from every rival, whatever they hide behind', 'The long fist hits up to 90% harder, the healthier the rival is', 'A great deal of health'],
    bad: ['His fist does little to a rival who is almost beaten', 'Slow to finish a fight', 'A boss loses only half as much when the world gets heavy'],
    pair: 'He begins fights, and Rook ends them. Put somebody quick between the two.',
  },
});

/* ---- the scenes in which the Agents section shows them ---- */
Object.assign(SCENES, {
  'do.twin': { hurt: 0.9, then: (b, u, T, Q) => [Q(u, 'quick', T)] }, 'do.parry': { hurt: 0.8, then: (b, u, T, Q) => [Q(T, 'quick', u)] }, 'do.stop': { hurt: 0.8, then: (b, u, T, Q) => { const o = Q(T, 'strong', u); return [o]; } }, 'do.steal': { set: (b, u, T) => { T.shield = T.maxHp * 0.14; T.shieldT = T.shieldN = 2; b.mod(T, { m: 'atk', v: 0.3, t: 3, src: T }); b.sides[1].gauge = 60; b.on('shield', { u: T }); } },
  'do.setoff': { set: b => { b.live(1).forEach((x, i) => b.mark(x, ['tide', 'kiln', 'storm'][i % 3])); } }, 'rook.strong': { set: (b, u, T) => { T.hp = Math.round(T.maxHp * 0.42); } }, 'rook.strong2': { set: b => { b.units[0].hp = Math.round(b.units[0].maxHp * 0.35); } },
});

/* ---- what they hold while a move is being chosen ---- */
{ const holding = draw => (fx, a, key) => {
    const k = keepsake(fx), P = new Say({ k, fx, st: a.view.stage, me: a, team: [a], foe: null, foes: [], m: {}, T: 0, ts: -1, th: -1, tb: -1, tw: 0 }), I = a.I; let g = 0;
    return { tick: dt => { if (!k.used) return; g = settle(g, 1, dt, 5); const p = a.root.position, t = fx.time.value; k.place(V(p.x, a.lift || 0, p.z), a.root.rotation.y, a.big); k.begin(t); P.S.T = t; P.start(); if (a.root.visible) draw(P, k, a, key, t, g); else k.o.visible = false; k.end(); }, end: () => { if (k.used) letGo(fx, k); I.ring = I.hushK = I.grav = I.litK = undefined; } };
  }, big = key => key === 'strong' || key === 'sky', { helix, bez } = Inked, mod = (x, n) => ((x % n) + n) % n;
  Object.assign(HANDFUL, {
    /* the fork is humming: one ring after another leaves it */
    kiran: holding((P, k, a, key, t, g) => { const p = P.tip(0), n = key === 'quick' ? 2 : 3; for (let i = 0; i < n; i++) { const u = mod(t * 0.55 + i / n, 1); P.sigil('lime', 'tone', [p.x, p.y, p.z], mix(0.06, big(key) ? 0.62 : 0.42, u), g, { q: P.cam(), al: 0.8 * Math.sin(Math.PI * Math.pow(u, 0.7)) }); } P.sigil('lime', 'fork', [0, 0.03, 0], (key === 'quick' ? 0.75 : 1.05) * g, 1, { spin: t * 0.10, al: 0.85 }); if (key === 'sky') a.I.hushK = 0.95; P.drift('lime', [0, 0, 0], g, { n: key === 'quick' ? 12 : 24, size: 0.026, r0: 0.85, y0: 0.05, y1: 1.9, life: 1.7, wob: 0.2, face: 1 }); }),
    /* a stroke that is never quite finished */
    noor: holding((P, k, a, key, t, g) => { const u = mod(t * 0.30, 1), s = big(key) ? 1 : 0.8; P.sigil('ink', 'nib', [0, 0.03, 0], (key === 'quick' ? 0.75 : 1.05) * g, 1, { spin: -t * 0.08, al: 0.85 }); P.brush('ink', helix({ a0: 2.2 + t * 0.35, turns: 0.92, r0: 0.86 * s, r1: 0.70 * s, y0: big(key) ? 0.55 : 0.80, y1: big(key) ? 1.45 : 1.10 }), x => (key === 'quick' ? 0.035 : 0.060) * g * Math.min(1, x * 9 + 0.1), { ref: [0, 1, 0.001], hd: clamp(u * 1.7), tl: clamp((u - 0.55) * 2.3), dry: 0.7, seed: 8 }); P.drift('ink', [0, 0, 0], g, { how: 'swirl', shape: 'petal', n: key === 'quick' ? 10 : 20, size: 0.030, r0: 0.85, r1: 0.55, y0: 0.05, y1: 1.7, turns: 0.6, spd: 0.6, life: 1.7, wob: 0.3, spin: 2 }); }),
    /* the coat does not want to stay a coat */
    rook: holding((P, k, a, key, t, g) => { P.sigil('raven', 'wing', [0, 0.03, 0], (key === 'quick' ? 0.78 : 1.10) * g, 1, { spin: t * 0.10, al: 0.9 }); P.drift('raven', [0, 0, 0], g, { how: 'swirl', shape: 'feather', n: key === 'quick' ? 12 : big(key) ? 34 : 22, size: 0.085, r0: 1.0, r1: 0.62, y0: 0, y1: 2.0, turns: 0.9, spd: 0.7, life: 1.8, wob: 0.4, spin: 3 }); if (key !== 'quick') P.drift('ember', [0, 0, 0], g, { n: 14, size: 0.024, r0: 0.9, y0: 0.1, y1: 1.7, life: 1.6, wob: 0.3, face: 1 }); }),
    /* small things begin to have second thoughts about the floor */
    lode: holding((P, k, a, key, t, g) => { const n = key === 'quick' ? 1 : 3, B = k.bobs(0), m = 1 / a.big; a.I.ring = key === 'quick' ? 0 : 1; a.I.grav = 1 - 1.5 * g * (key === 'quick' ? 0.4 : 1); P.sigil('violet', 'plumb', [0, 0.03, 0], (key === 'quick' ? 1.0 : 1.35) * g, 1, { spin: t * 0.06, al: 0.85 }); for (let i = 0; i < n; i++) { const an = 0.75 + (i - (n - 1) / 2) * 0.8 + 0.12 * Math.sin(t * 0.7 + i), R = 1.28, y = 1.55 + 0.10 * Math.sin(t * 1.3 + i * 2); B.put([Math.sin(an) * R, y, Math.cos(an) * R], 0.55 * g, [0.16 * Math.sin(t * 1.9 + i * 1.7), -1, 0.16 * Math.cos(t * 1.6 + i)], 0.5); } P.rocks('dust', 'swirl', t, [0, 0, 0], { n: key === 'quick' ? 8 : 18, size: 0.055 * g, r0: 1.35, r1: 1.0, y0: 0, y1: 1.7, spd: 0.5, life: 2.2 }); P.drift('violet', [0, 0, 0], g, { n: 16, size: 0.028, r0: 1.2, y0: 0, y1: 2.0, life: 1.8, face: 1 }); }),
  });
}

/* ---- what they sound like. s: the workshop of sounds, T: now, D: seconds until the blow lands ---- */
{ /* one note, and the same note a little late; a brush; feathers; something very heavy */
  const hum = (s, t, f, len, v) => { s.tone(f, len, { at: t, vol: v, a: 0.03, vib: 0.004 }); s.tone(f * 2.006, len * 0.7, { at: t, vol: v * 0.35, a: 0.02 }); s.tone(f * 0.997, len * 0.9, { at: t + 0.16, vol: v * 0.55, a: 0.05, vib: 0.008 }); }, brush = (s, t, len, v, a = 900, b = 2600) => { s.hiss(len, { at: t, vol: v, f: a, to: b, q: 0.7, a: len * 0.35 }); s.hiss(len * 0.8, { at: t + 0.02, vol: v * 0.45, f: a * 2.6, to: b * 1.7, q: 1.6, a: len * 0.4 }); }, claw = (s, t, v = 0.3) => { [0, 0.022, 0.044].forEach((w, i) => s.hiss(0.10, { at: t + w, vol: v * (1 - i * 0.2), f: 5200 - i * 500, to: 2100, q: 1.3 })); s.whoosh(t - 0.10, 0.2, 700, 2800, v * 0.6); }, plumb = (s, t, v = 0.2, f = 523) => { s.metal(t, f, 0.8, v * 0.6); s.thump(t, v * 2, 84, 0.4); };
  Object.assign(MOVE_SOUND, {
    kiran: {
      quick: (s, T, D) => { s.whoosh(T, 0.2, 500, 1600, 0.14); hum(s, T + D * 0.3, 294, 0.7, 0.10); s.hiss(0.10, { at: T + D - 0.02, vol: 0.28, f: 5600, to: 2000, q: 1 }); s.metal(T + D, 1175, 0.6, 0.09); },
      strong: (s, T, D) => { s.hiss(D * 0.7, { at: T, vol: 0.10, f: 2200, to: 300, q: 0.8, a: D * 0.3 }); s.tone(147, D * 0.8, { at: T, vol: 0.16, to: 73, a: 0.05 }); s.hiss(0.05, { at: T + D - 0.03, vol: 0.5, type: 'highpass', f: 5200 }); hum(s, T + D, 440, 1.6, 0.12); s.thump(T + D + 0.10, 0.6, 96, 0.5); s.metal(T + D + 0.06, 1760, 0.9, 0.07); },
      skill: (s, T, D) => { [0, 0.22, 0.62, 0.84].forEach((w, i) => s.thump(T + w, i % 2 ? 0.22 : 0.34, 66, 0.22)); s.hiss(0.9, { at: T, vol: 0.14, f: 300, to: 3200, q: 1.2, a: 0.8 }); hum(s, T + 0.5, 110, 2.0, 0.16); hum(s, T + 0.95, 294, 1.4, 0.07); },
      skill2: (s, T, D) => { s.hiss(0.35, { at: T, vol: 0.24, f: 400, to: 5200, q: 0.8, a: 0.33 }); s.tone(1175, 0.34, { at: T, vol: 0.05, a: 0.3 }); s.thump(T + 0.36, 0.3, 120, 0.2); hum(s, T + 0.42, 220, 1.2, 0.05); },
      twin: (s, T, D) => { s.hiss(0.3, { at: T, vol: 0.12, f: 260, to: 1500, q: 0.9, a: 0.25 }); s.hiss(0.10, { at: T + 0.26, vol: 0.24, f: 3600, to: 1100, q: 1 }); hum(s, T + 0.2, 220, 0.9, 0.10); s.thump(T + 0.28, 0.4, 82, 0.35); },
      sky: (s, T) => { hum(s, T, 147, 3.2, 0.18); s.whoosh(T + 0.12, 0.4, 260, 5200, 0.44); s.hiss(0.05, { at: T + 0.43, vol: 0.6, type: 'highpass', f: 4200 }); s.thump(T + 0.45, 1.0, 64, 0.9); hum(s, T + 0.45, 587, 2.6, 0.10); s.hiss(1.8, { at: T + 0.6, vol: 0.16, f: 3200, to: 180, q: 0.6, a: 0.05 }); },
    },
    noor: {
      quick: (s, T, D) => { brush(s, T + D * 0.35, D * 0.75, 0.30); s.drip(T + D + 0.08, 900, 0.10); s.thump(T + D, 0.3, 150, 0.2); },
      strong: (s, T, D) => { [0, 0.34].forEach(w => s.thump(T + D * w, 0.16, 120, 0.12)); brush(s, T + D * 0.45, D * 0.55, 0.22, 700, 3400); s.bell(T + D + 0.12, 988, 1.4, 0.06); s.drip(T + D + 0.5, 700, 0.06); },
      skill: (s, T, D) => { s.flutter(T, 0.5, 18, 0.14, 1500); s.tone(196, 1.2, { at: T + 0.25, vol: 0.12, a: 0.15 }); brush(s, T + 0.3, 0.6, 0.12, 500, 1400); s.bell(T + 0.8, 494, 1.6, 0.07); },
      skill2: (s, T, D) => { brush(s, T, D + 0.35, 0.30, 500, 3000); [0, 0.14, 0.28].forEach((w, i) => { s.drip(T + D + w, 640 + 140 * i, 0.12); s.thump(T + D + w, 0.24, 140, 0.2); }); },
      sky: (s, T) => { s.hiss(0.42, { at: T, vol: 0.20, type: 'lowpass', f: 260, to: 1400, a: 0.38 }); brush(s, T + 0.30, 0.9, 0.50, 340, 3600); s.thump(T + 0.42, 0.9, 70, 0.7); s.flutter(T + 0.5, 1.2, 11, 0.20, 900); for (let i = 0; i < 9; i++) s.drip(T + 0.8 + i * 0.08 + Math.random() * 0.04, 500 + Math.random() * 700, 0.06); s.bell(T + 1.0, 494, 2.4, 0.09); },
    },
    rook: {
      quick: (s, T, D) => { s.flutter(T, 0.3, 30, 0.14, 2400); [0, 0.26].forEach(w => { claw(s, T + D + w, 0.3); s.thump(T + D + w, 0.3, 150, 0.2); }); },
      strong: (s, T, D) => { s.flutter(T, D, 26, 0.22, 1700); s.whoosh(T, D * 0.8, 180, 700, 0.30); s.thump(T + D * 0.85, 0.5, 74, 0.4); claw(s, T + D, 0.42); s.flutter(T + D, 0.9, 18, 0.18, 2600); s.tone(196, 0.5, { at: T + D, type: 'sawtooth', vol: 0.08, to: 98, cut: 900 }); },
      skill: (s, T, D) => { s.flutter(T, D + 0.3, 40, 0.20, 2200); s.creak(T, D, 120, 0.12); s.whoosh(T, D, 260, 1500, 0.24); s.thump(T + D, 0.4, 170, 0.2); s.glass(T + D + 0.06, 6, 0.07, 0.16); s.whoosh(T + D + 0.2, 0.5, 1500, 240, 0.24); },
      strong2: (s, T, D) => { s.flutter(T, D + 1.2, 22, 0.28, 1800); s.flutter(T + 0.15, D + 1.0, 29, 0.20, 2900); [0.1, 0.42, 0.7, 1.0].forEach((w, i) => s.tone(620 + 60 * (i % 3), 0.15, { at: T + w * (D + 0.4), type: 'sawtooth', vol: 0.055, to: 400, cut: 1800 })); s.whoosh(T + D * 0.6, 0.7, 300, 2200, 0.30); s.thump(T + D, 0.5, 100, 0.35); s.chime(T + D + 0.7, [62, 65, 69], 0.10, 0.9, 0.07, 'sine'); },
      sky: (s, T) => { [0, 0.26].forEach(w => { s.whoosh(T + w, 0.34, 420, 90, 0.42); s.thump(T + w + 0.1, 0.4, 54, 0.4); }); for (let i = 0; i < 18; i++) { const t = T + 0.48 + i * 0.045; s.hiss(0.05, { at: t, vol: 0.16, f: 6200 - Math.random() * 1800, to: 2600, q: 1.4 }); if (i % 3 === 0) s.thump(t, 0.35, 120, 0.2); } s.flutter(T + 0.5, 1.6, 20, 0.22, 2000); s.bell(T + 0.55, 131, 2.6, 0.14); },
    },
    lode: {
      quick: (s, T, D) => { s.tone(392, D, { at: T, vol: 0.10, to: 98, a: 0.02 }); s.whoosh(T + D * 0.3, D * 0.7, 900, 240, 0.22); plumb(s, T + D, 0.24, 466); },
      strong: (s, T, D) => { s.tone(41, D + 0.4, { at: T, vol: 0.34, to: 62, a: D * 0.6 }); s.whoosh(T + D * 0.35, D * 0.65, 140, 700, 0.44); s.thump(T + D, 1.0, 58, 0.8); s.metal(T + D, 110, 1.5, 0.24); for (let i = 0; i < 6; i++) s.thump(T + D + 0.12 + i * 0.07, 0.24, 110 + 40 * Math.random(), 0.2); },
      skill: (s, T, D) => { s.tone(123, D + 0.7, { at: T, vol: 0.30, to: 33, a: 0.08 }); s.hiss(D + 0.6, { at: T, vol: 0.30, type: 'lowpass', f: 900, to: 90, a: 0.2 }); s.creak(T + D * 0.5, 0.8, 70, 0.14); [0, 0.08, 0.16].forEach(w => s.thump(T + D + w, 0.7, 52, 0.6)); s.metal(T + D, 73, 1.8, 0.18); },
      strong2: (s, T, D) => { s.tone(62, D * 0.6, { at: T, vol: 0.22, to: 196, a: 0.1 }); s.hiss(D * 0.6, { at: T, vol: 0.16, f: 300, to: 1600, q: 0.8, a: D * 0.5 }); s.tone(1175, D * 0.32, { at: T + D * 0.68, vol: 0.09, to: 110 }); s.thump(T + D, 1.1, 46, 1.0); s.metal(T + D, 87, 2.0, 0.26); s.roar(T + D, 0.9, 0.30); for (let i = 0; i < 8; i++) s.thump(T + D + 0.15 + i * 0.07, 0.24, 90 + Math.random() * 60, 0.2); },
      sky: (s, T) => { s.tone(880, 0.36, { at: T, vol: 0.10, to: 82 }); s.whoosh(T, 0.4, 2600, 160, 0.40); for (let i = 0; i < 14; i++) plumb(s, T + 0.34 + i * 0.030, 0.15, 392 + 47 * (i * 5 % 7)); s.thump(T + 0.42, 1.1, 48, 1.0); s.tone(41, 1.6, { at: T + 0.42, vol: 0.40, to: 27 }); s.hiss(1.4, { at: T + 0.45, vol: 0.40, type: 'lowpass', f: 900, to: 80, a: 0.03 }); },
    },
  });
}
