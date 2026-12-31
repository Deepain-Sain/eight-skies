/* ------------------------------------------------------------------
   The five of the glasshouse: who they are, what their moves sound
   like, what they hold while a move is being chosen, and the scenes
   in which the Agents section shows them.
------------------------------------------------------------------- */
Object.assign(LORE, {
  liana: {
    know: 'A crown of leaves, a white moonflower on one shoulder and red lilies on the other. Her armour is grown, not made, and so is her bow. Off duty: green dungarees, a yellow headscarf and round glasses.',
    origin: 'Liana is a botanist. She lost a whole winter\u2019s work when a stove went out, so she stopped asking the weather. Now she keeps a garden under glass, far up in the snow, and plants what other people have given up on. Most of it has recovered. Some of it has become ambitious.',
    power: ['White holds, red burns', 'She knows two flowers very well. The white one closes round whatever it likes and does not let go. The red one burns. She carries both as seeds, and she has never needed more than one at a time.'],
    good: ['Sow gives everybody 22% of their health back, if you can wait a turn for it', 'Red lilies reaches every rival and burns on for 2 turns', 'Deep roots, her second move, keeps your weakest fighter standing, whatever happens'],
    bad: ['Her healing comes a turn late', 'Hits lightly', 'Sow does nothing for somebody who has already fallen'],
    pair: 'Sow first, and let somebody else take the blows until it opens. Ambrose does not mind.',
  },
  ottilie: {
    know: 'Red hair pinned up, six burning candles on her shoulders, and a dress like running wax. She carries a brass press as tall as she is. Off duty: an aubergine suit, buttoned up.',
    origin: 'Ottilie is a notary in the city of Dusk. People bring her promises, and she puts wax on them. One evening two men wanted her to certify something that was not true. She sealed it anyway. By the next morning it was true, and they did not like it at all. Since then she reads everything twice.',
    power: ['What she seals is settled', 'Wax, a press and her sign: a flame in a ring of dots. Whatever lies under it counts. It can be a promise, a debt, or somebody who ought to have stayed out of it.'],
    good: ['Signed and sealed makes 40% of everything that hits a rival fall due a second time', 'Null and void cancels the support the rivals have planned, or strikes out their shields and boosts', 'Candle out, her second move, takes a quarter of their sun'],
    bad: ['Without teammates who hit hard, not much falls due', 'Null and void is worth most when a rival has support planned, so read the labels above them', 'Cannot heal or shield anybody'],
    pair: 'Seal one rival, then hit it with everything you have, for two turns. Aeshna and Yew are good at that.',
  },
  aeshna: {
    know: 'Goggles, short dark hair, blades on both forearms and four long wings that shimmer like oil on water. The smallest of the five. Off duty: a white shirt, teal overalls and an orange harness.',
    origin: 'Aeshna cleans the windows of the towers in Gale, the ones nobody else goes near. One day the rope broke. On the way down she had time to think about it, and by the fortieth floor she had decided not to arrive. She has not used a rope since.',
    power: ['Too small to find', 'She can be as small as a dragonfly, and as quick. The only thing that does not shrink is her weight. When she comes back to her full size, all of it arrives at once.'],
    good: ['Nine cuts hits 45% harder on a rival she left alone last turn', 'After Clean glass every hit on that rival finds a weakness, no matter who makes it', 'Small things, her Skybreak, takes away shields and boosts before it lands'],
    bad: ['Very little health', 'Weaker when she stays with the same rival', 'Cannot heal or shield anybody'],
    pair: 'Change the target every turn. Bring Ottilie: most of what Aeshna does then falls due again.',
  },
  ambrose: {
    know: 'Very tall, with white hair, a white beard and a coat that has turned to bark. His fists are amber, and there is a window in his chest with a dragonfly in it. Off duty: an ochre coat, a green waistcoat and a stick.',
    origin: 'Ambrose collects things that hold still. He began with stones and went on to insects in amber. Then the resin took a liking to him. He sat very quietly for forty years. When he got up again the collection was complete, and he was part of it.',
    power: ['It closes again', 'Bark on the outside, amber underneath. Whatever cuts him, it runs out like honey and sets before it reaches the ground. He likes to be hit first. It gives him time to look at people.'],
    good: ['More health than anybody else', 'Into the collection shuts a rival away for a whole move', 'Cut me all you like draws the single attacks, and he gets 60% of it back'],
    bad: ['Your own team cannot hurt a rival in amber either', 'He cannot keep attacks on everybody away from the others', 'Slow to finish a fight'],
    pair: 'Shut away whoever is gathering for a Skybreak, and deal with the other two in the meantime. Liana looks after what does not close by itself.',
  },
  marisol: {
    know: 'Cobalt armour, shoulders of coloured glass, arms that glow up to the elbow and a blowpipe taller than she is. Her hair is molten. Off duty: a blue shirt, a leather apron and a red bandana.',
    origin: 'Marisol is a glassblower in Kiln. Everybody there makes glass that is small enough to sell. She wanted to know how large it can get. The answer is: as large as your breath is long. The hall has a new roof now, and she has been asked to practise somewhere else.',
    power: ['One long breath', 'Glass is fire that has slowed down, and Marisol can make it hurry. While she holds her breath it runs like honey. When she lets go it stands. When she hits it, it is everywhere.'],
    good: ['The glass bull runs through all three rivals', 'White heat makes her stronger every turn, for 3 turns', 'Floats, her second move, gives everybody a shield that hurts whoever hits it'],
    bad: ['White heat does nothing in the turn she uses it', 'With one rival left, the bull is only one blow', 'Cannot heal anybody'],
    pair: 'Let her warm up early, behind Ambrose or Hedda. Her third turn is the one that counts.',
  },
});

/* ---- the scenes in which the Agents section shows them ---- */
{ const planned = (b, u, T, Q) => { const x = b.live(1).find(y => !y.f.skill.power && !y.f.skill.echo && !y.f.skill.encore) || T, o = Q(x, 'skill', x.f.skill.target === 'one' ? u : null); x.pick = o; return [o]; };
  Object.assign(SCENES, {
    'do.seed': { hurt: 0.5, mv: { do: [{ k: 'mod', m: 'seed', v: 0.22, t: 1, to: 'team' }] } }, 'do.root': { hurt: 0.6, set: b => { b.units[0].hp = Math.round(b.units[0].maxHp * 0.24); }, then: (b, u, T, Q) => [Q(T, 'strong', b.units[0])] }, 'do.due': { mv: { do: [{ k: 'mod', m: 'due', v: 0.4, t: 1, to: 'target' }] }, then: (b, u, T, Q) => [Q(b.units[0], 'strong', T)] }, 'do.void': { then: planned }, 'do.dim': { set: b => { b.sides[1].gauge = 80; } },
    'aeshna.sky': { set: (b, u, T) => { T.shield = T.maxHp * 0.12; T.shieldT = T.shieldN = 2; b.mod(T, { m: 'atk', v: 0.3, t: 3, src: T }); b.on('shield', { u: T }); } }, 'do.clear': { then: (b, u, T, Q) => [Q(b.units[0], 'quick', T)] }, 'do.amber': { then: (b, u, T, Q) => { const o = Q(T, 'strong', u); T.pick = o; return [o]; } }, 'ambrose.skill': { hurt: 0.85, then: (b, u, T, Q) => [Q(T, 'quick', u), Q(b.units[3], 'quick', u)] }, 'do.ramp': { hurt: 0.9 },
  });
}

/* ---- what they hold while a move is being chosen ---- */
{ const holding = draw => (fx, a, key) => {
    const k = keepsake(fx), P = new Say({ k, fx, st: a.view.stage, me: a, team: [a], foe: null, foes: [], m: {}, T: 0, ts: -1, th: -1, tb: -1, tw: 0 }), I = a.I; let g = 0;
    return { tick: dt => { if (!k.used) return; g = settle(g, 1, dt, 5); const p = a.root.position, t = fx.time.value; k.place(V(p.x, a.lift || 0, p.z), a.root.rotation.y, a.big); k.begin(t); P.S.T = t; P.start(); if (a.root.visible) draw(P, k, a, key, t, g); else k.o.visible = false; k.end(); }, end: () => { if (k.used) letGo(fx, k); I.buzz = I.wing = I.gather = undefined; } };
  }, big = key => key === 'strong' || key === 'sky', { helix } = Inked, mod = (x, n) => ((x % n) + n) % n;
  Object.assign(HANDFUL, {
    /* two flowers that cannot make up their minds */
    liana: holding((P, k, a, key, t, g) => { const F = k.flor(0), red = key === 'strong'; F.look(red ? 'lily' : 'moon', red ? 1 : 0); P.sign('green', 'grove', [0, 0.03, 0], (key === 'quick' ? 0.75 : 1.05) * g, 1, { spin: t * 0.10, al: 0.85 }); P.drift(red ? 'lily' : 'green', [0, 0, 0], g, { how: 'swirl', shape: red ? 'petal' : 'leaf', n: key === 'quick' ? 12 : 26, size: 0.048, r0: 0.92, r1: 0.62, y0: 0.05, y1: 1.8, turns: 0.7, spd: 0.6, life: 1.8, wob: 0.3, spin: 3 }); const n = key === 'quick' ? 2 : 5; for (let i = 0; i < n; i++) { const an = 0.5 + i * TAU / n, u = 0.35 + 0.30 * Math.sin(t * 0.9 + i * 1.9); F.put([Math.sin(an) * 0.86, 0.02, Math.cos(an) * 0.86], (0.15 + 0.05 * (i % 2)) * g, [Math.sin(an) * 0.4, 1, Math.cos(an) * 0.4], u, { turn: i, seed: i * 0.2 }); } }),
    /* the wax is warm already */
    ottilie: holding((P, k, a, key, t, g) => { const F = k.flms(0), n = key === 'quick' ? 6 : 12; P.sign('brass', 'dusk', [0, 0.03, 0], (key === 'quick' ? 0.78 : 1.08) * g, 1, { spin: -t * 0.07, al: 0.85 }); for (let i = 0; i < n; i++) { const an = i / n * TAU + t * 0.08; F.put([Math.sin(an) * 0.98, 0.03, Math.cos(an) * 0.98], 0.075 * g, 1, { seed: i }); } if (key !== 'quick') k.waxs(0).set('wax', [0, 0.004, 0], 0.62 * g, t, { k: 0.92 + 0.06 * Math.sin(t * 1.3), dry: 0.35, sign: 0, seed: 6, al: 0.95 }); P.drift('wax', [0, 0, 0], g, { n: key === 'quick' ? 10 : 20, size: 0.024, r0: 0.9, y0: 0.05, y1: 1.7, life: 2.0, wob: 0.2, face: 1 }); }),
    /* the wings run ahead */
    aeshna: holding((P, k, a, key, t, g) => { a.I.wing = 0.35 + 0.65 * g * (key === 'quick' ? 0.6 : 1); a.I.buzz = (key === 'quick' ? 0.12 : 0.30) * g; P.sign('shellb', 'gale', [0, 0.03, 0], (key === 'quick' ? 0.75 : 1.05) * g, 1, { spin: t * 0.5, al: 0.85 }); for (let i = 0; i < (key === 'quick' ? 1 : 2); i++) { const at = s => { const w = t * 2.1 + i * Math.PI + s; return [Math.sin(w) * 0.92, 1.05 + 0.34 * Math.sin(w * 0.73 + i), Math.cos(w) * 0.92]; }; P.brush('wind', s => at(-0.9 * (1 - s)), s => 0.013 * s * g + 0.0008, { kind: 'line', num: 5, heat: 0.4, seed: 3 + i }); P.star([0.62, 1.08, 1.40], at(0), 0.10 * g, 1, { seed: 5 + i }); } P.drift('wind', [0, 0, 0], g, { how: 'swirl', n: key === 'quick' ? 10 : 20, size: 0.022, r0: 0.95, r1: 0.6, y0: 0.05, y1: 1.7, turns: 0.9, spd: 0.9, life: 1.4, wob: 0.3, face: 1 }); }),
    /* pieces of him, on a walk */
    ambrose: holding((P, k, a, key, t, g) => { const n = key === 'quick' ? 2 : 4; P.sign('resin', 'stone', [0, 0.03, 0], (key === 'quick' ? 0.95 : 1.25) * g, 1, { spin: t * 0.05, al: 0.85 }); for (let i = 0; i < n; i++) { const an = t * 0.35 + i / n * TAU; k.resn(i).set('resin', [Math.sin(an) * 1.12, 0.75 + 0.34 * (i % 3) + 0.06 * Math.sin(t * 1.1 + i * 2), Math.cos(an) * 1.12], (0.085 + 0.025 * (i % 2)) * g, t, { rot: an * 1.4 }); } P.drift('resin', [0, 0, 0], g, { n: key === 'quick' ? 10 : 20, size: 0.026, r0: 1.1, y0: 0, y1: 2.0, life: 2.4, wob: 0.15, face: 1 }); }),
    /* small ones, to keep in practice */
    marisol: holding((P, k, a, key, t, g) => { const n = key === 'quick' ? 1 : 3; a.I.gather = 1; P.sign('molten', 'kiln', [0, 0.03, 0], (key === 'quick' ? 0.78 : 1.08) * g, 1, { spin: t * 0.12, al: 0.85 }); for (let i = 0; i < n; i++) { const u = mod(t * 0.22 + i / n, 1), an = 0.9 + i * 2.1; k.bubl(i).set(['cobalt', 'teal', 'rose'][i], [Math.sin(an) * 0.92, 0.35 + 1.5 * u, Math.cos(an) * 0.92], 0.105 * g * Math.min(1, u * 6) * (1 - Math.max(0, u - 0.88) / 0.12), t, { hot: 1 - Math.min(1, u * 3), seed: i * 3 }); } P.drift('molten', [0, 0, 0], g, { n: key === 'quick' ? 12 : 24, size: 0.022, r0: 0.9, y0: 0.05, y1: 1.8, life: 1.6, wob: 0.3, face: 1 }); }),
  });
}

/* ---- what they sound like. s: the workshop of sounds, T: now, D: seconds until the blow lands ---- */
{ /* something growing; wax and a stamp; wings; resin; and glass, hot and cold */
  const grow = (s, t, len, v = 0.12, f = 160) => { s.creak(t, len, f, v); s.hiss(len, { at: t, vol: v * 0.8, f: 700, to: 2600, q: 0.9, a: len * 0.6 }); }, rustle = (s, t, len, v = 0.12) => s.flutter(t, len, 26, v, 3200), bloom = (s, t, v = 0.08, a = [74, 78, 81]) => { s.chime(t, a, 0.06, 1.1, v, 'sine'); s.hiss(0.35, { at: t, vol: v, f: 1800, to: 4200, q: 1.2, a: 0.2 }); };
  const wax = (s, t, len, v = 0.16) => { s.hiss(len, { at: t, vol: v, type: 'lowpass', f: 520, to: 1100, a: len * 0.4 }); for (let i = 0; i < 4; i++) s.drip(t + len * (0.2 + 0.2 * i) + Math.random() * 0.03, 240 + Math.random() * 160, v * 0.5); }, stamp = (s, t, v = 0.6, f = 92) => { s.thump(t, v, f, 0.34); s.hiss(0.05, { at: t, vol: v * 0.7, f: 1400, to: 500, q: 0.8 }); s.metal(t + 0.01, 311, 0.6, v * 0.13); };
  const wings = (s, t, len, f = 118, v = 0.10) => { s.tone(f, len, { at: t, type: 'sawtooth', vol: v, a: len * 0.3, cut: 1500, vib: 0.03 }); s.tone(f * 1.503, len * 0.9, { at: t, type: 'triangle', vol: v * 0.6, a: len * 0.3, vib: 0.02 }); }, cut = (s, t, v = 0.26) => { s.hiss(0.09, { at: t, vol: v, f: 6800, to: 2800, q: 1.2 }); s.metal(t, 1980, 0.35, v * 0.22); };
  const amber = (s, t, v = 0.12, n = 5) => { s.glass(t, n, v, 0.12, 700, 1900); s.metal(t, 392, 0.9, v * 0.7); }, knock = (s, t, v = 0.4) => { s.thump(t, v, 176, 0.18); s.tone(330, 0.10, { at: t, type: 'triangle', vol: v * 0.5, to: 180 }); }, breath = (s, t, len, v = 0.16) => { s.hiss(len, { at: t, vol: v, f: 420, to: 900, q: 0.7, a: len * 0.5 }); s.tone(98, len, { at: t, vol: v * 0.6, to: 147, a: len * 0.5 }); }, shards = (s, t, n = 16, v = 0.12, w = 0.35) => { s.glass(t, n, v, w); s.hiss(0.12, { at: t, vol: v * 1.8, type: 'highpass', f: 3400 }); };
  Object.assign(MOVE_SOUND, {
    liana: {
      quick: (s, T, D) => { s.tone(196, 0.16, { at: T, type: 'triangle', vol: 0.22, to: 98 }); s.whoosh(T + 0.02, D * 0.9, 900, 3000, 0.18); knock(s, T + D, 0.26); grow(s, T + D + 0.04, 0.4, 0.10, 220); bloom(s, T + D + 0.18, 0.05); },
      strong: (s, T, D) => { grow(s, T, D + 0.2, 0.18, 74); s.thump(T + D * 0.5, 0.3, 58, 0.5); bloom(s, T + D, 0.09, [69, 72, 76, 81]); s.roar(T + D + 0.75, 1.1, 0.34); s.hiss(0.9, { at: T + D + 0.75, vol: 0.12, f: 2400, q: 1.6, a: 0.1 }); },
      skill: (s, T, D) => { [0, 0.14, 0.28].forEach((w, i) => { s.thump(T + w, 0.16, 150 - 14 * i, 0.12); s.drip(T + w + 0.05, 420 + 70 * i, 0.07); }); rustle(s, T + 0.35, 0.6, 0.08); s.chime(T + 0.6, [62, 69], 0.16, 1.4, 0.07, 'sine'); },
      skill2: (s, T, D) => { grow(s, T, 0.9, 0.20, 62); [0.1, 0.32, 0.55].forEach(w => knock(s, T + w, 0.20)); s.bell(T + 0.85, 294, 1.4, 0.07); },
      bloom: (s, T) => { grow(s, T, 0.35, 0.10, 240); bloom(s, T + 0.18, 0.10, [74, 78, 81, 86, 90]); rustle(s, T + 0.25, 0.8, 0.10); },
      sky: (s, T) => { grow(s, T, 0.7, 0.34, 52); s.thump(T + 0.02, 1.0, 50, 0.9); s.roar(T, 1.2, 0.30); for (let i = 0; i < 7; i++) knock(s, T + 0.06 + i * 0.06, 0.18); rustle(s, T + 0.30, 1.4, 0.24); bloom(s, T + 0.45, 0.11, [62, 69, 74, 78, 81, 86]); },
    },
    ottilie: {
      quick: (s, T, D) => { s.whoosh(T, D, 260, 900, 0.20); stamp(s, T + D, 0.6, 118); s.drip(T + D + 0.09, 300, 0.10); },
      strong: (s, T, D) => { wax(s, T, D, 0.24); s.whoosh(T + D * 0.5, D * 0.5, 900, 160, 0.34); stamp(s, T + D, 1.0, 62); s.bell(T + D + 0.04, 131, 1.8, 0.14); s.hiss(0.7, { at: T + D + 0.06, vol: 0.14, f: 3200, to: 1200, q: 0.8 }); },
      skill: (s, T, D) => { s.hiss(D + 0.12, { at: T, vol: 0.26, f: 1800, to: 700, q: 1.6, a: 0.02 }); s.hiss(0.16, { at: T + D, vol: 0.34, f: 900, to: 3800, q: 0.8 }); stamp(s, T + D + 0.16, 0.45, 104); s.flutter(T + D + 0.2, 0.6, 18, 0.12, 1900); },
      skill2: (s, T, D) => { s.hiss(0.16, { at: T + D - 0.05, vol: 0.30, f: 5200, to: 900, q: 0.8 }); s.tone(523, 1.2, { at: T + D, vol: 0.12, to: 65, a: 0.02 }); s.hiss(1.2, { at: T + D, vol: 0.18, type: 'lowpass', f: 700, to: 80, a: 0.1 }); s.bell(T + D + 0.05, 98, 2.0, 0.12); },
      due: (s, T) => { [0, 0.14, 0.27].forEach((w, i) => s.hiss(0.09, { at: T + w, vol: 0.16, f: 2100 + 200 * i, to: 1300, q: 1.8 })); stamp(s, T + 0.46, 0.9, 72); s.bell(T + 0.47, 165, 1.4, 0.12); s.glass(T + 0.5, 6, 0.07, 0.15, 1200, 2600); },
      sky: (s, T) => { s.whoosh(T, 0.42, 1300, 90, 0.50); s.tone(110, 0.42, { at: T, vol: 0.26, to: 41 }); stamp(s, T + 0.42, 1.2, 44); s.bell(T + 0.42, 65, 3.2, 0.24); s.thump(T + 0.44, 1.0, 38, 1.0); wax(s, T + 0.5, 1.0, 0.26); s.bell(T + 1.22, 262, 2.0, 0.08); },
    },
    aeshna: {
      quick: (s, T, D) => { wings(s, T, 0.7, 196, 0.08); [0, 0.14, 0.28].forEach((w, i) => { s.whoosh(T + D + w - 0.10, 0.14, 1400, 5200, 0.18); cut(s, T + D + w, 0.24 + 0.03 * i); }); },
      strong: (s, T, D) => { wings(s, T, D * 0.8, 131, 0.12); s.whoosh(T + D * 0.62, D * 0.4, 600, 6200, 0.44); s.hiss(0.05, { at: T + D - 0.02, vol: 0.4, type: 'highpass', f: 6000 }); for (let i = 0; i < 9; i++) cut(s, T + D + 0.05 + i * 0.045, 0.20); s.thump(T + D + 0.48, 0.5, 110, 0.35); },
      skill: (s, T, D) => { s.tone(880, D, { at: T, vol: 0.10, to: 1320, a: 0.05, vib: 0.02 }); s.hiss(D, { at: T, vol: 0.14, f: 2600, to: 3800, q: 2.2, a: 0.1 }); s.drip(T + D, 900, 0.10); s.chime(T + D + 0.05, [88, 93, 100], 0.05, 1.0, 0.07, 'sine'); },
      strong2: (s, T, D) => { wings(s, T, D + 0.2, 147, 0.12); [0, 0.14, 0.26].forEach((w, i) => { s.whoosh(T + D + w - 0.08, 0.12, 900 + 500 * i, 6000, 0.22 + 0.05 * i); shards(s, T + D + w, 9 + 4 * i, 0.10 + 0.02 * i, 0.22); s.thump(T + D + w, 0.34 + 0.12 * i, 120, 0.25); }); },
      sky: (s, T) => { s.tone(1760, 0.17, { at: T, vol: 0.08, to: 220 }); s.whoosh(T, 0.2, 300, 7000, 0.50); s.thump(T + 0.18, 1.1, 54, 0.9); s.hiss(0.06, { at: T + 0.17, vol: 0.6, type: 'highpass', f: 5200 }); for (let i = 0; i < 13; i++) cut(s, T + 0.20 + i * 0.035, 0.20); shards(s, T + 0.22, 14, 0.12, 0.4); wings(s, T + 0.3, 1.4, 98, 0.12); },
    },
    ambrose: {
      quick: (s, T, D) => { s.whoosh(T, D, 180, 620, 0.24); knock(s, T + D, 0.6); s.thump(T + D, 0.5, 92, 0.3); amber(s, T + D + 0.03, 0.08, 4); },
      strong: (s, T, D) => { s.tone(82, D, { at: T, vol: 0.20, to: 123, a: D * 0.5 }); s.creak(T + D * 0.3, D * 0.6, 110, 0.14); s.thump(T + D, 0.8, 66, 0.6); amber(s, T + D, 0.20, 12); s.metal(T + D, 262, 2.2, 0.16); s.hiss(0.5, { at: T + D, vol: 0.18, type: 'lowpass', f: 1600, to: 200 }); },
      skill: (s, T, D) => { s.creak(T, 0.7, 84, 0.16); s.tone(131, 1.6, { at: T + 0.2, vol: 0.16, a: 0.3 }); s.tone(196, 1.4, { at: T + 0.35, vol: 0.09, a: 0.3 }); knock(s, T + 0.45, 0.3); knock(s, T + 0.62, 0.3); },
      closes: (s, T) => { wax(s, T, 0.5, 0.14); [0, 0.16, 0.3, 0.42].forEach((w, i) => { knock(s, T + 0.18 + w, 0.16); s.tone(262 * Math.pow(2, i / 6), 0.8, { at: T + 0.18 + w, vol: 0.07, a: 0.02 }); }); s.metal(T + 0.8, 392, 1.2, 0.08); },
      strong2: (s, T, D) => { s.creak(T, D, 60, 0.16); s.whoosh(T + D * 0.4, D * 0.6, 1100, 140, 0.40); s.thump(T + D, 1.1, 48, 0.9); s.thump(T + D + 0.05, 0.8, 70, 0.5); amber(s, T + D + 0.03, 0.18, 12); s.roar(T + D, 0.7, 0.26); },
      sky: (s, T) => { s.tone(330, 0.5, { at: T, vol: 0.10, to: 82 }); s.whoosh(T, 0.52, 900, 80, 0.44); s.thump(T + 0.52, 1.1, 42, 1.0); amber(s, T + 0.54, 0.22, 16); s.metal(T + 0.54, 98, 3.0, 0.24); for (let i = 0; i < 12; i++) s.tone(1400 - i * 60, 0.03, { at: T + 0.8 + i * (0.07 - i * 0.003), type: 'triangle', vol: 0.05 }); },
    },
    marisol: {
      quick: (s, T, D) => { s.whoosh(T, D, 240, 1100, 0.26); s.hiss(0.4, { at: T + D, vol: 0.26, f: 3800, to: 900, q: 0.7 }); s.metal(T + D, 587, 0.7, 0.14); s.thump(T + D, 0.45, 130, 0.25); },
      strong: (s, T, D) => { breath(s, T, D * 0.5, 0.20); s.glass(T + D * 0.4, 5, 0.06, 0.2); for (let i = 0; i < 6; i++) s.thump(T + D * 0.45 + i * D * 0.09, 0.34, 88 + 12 * (i % 2), 0.16); s.roar(T + D * 0.5, 0.7, 0.28); [0, 0.18, 0.36].forEach((w, i) => { s.thump(T + D + w, 0.8 - 0.2 * i, 72, 0.4); s.glass(T + D + w, 6, 0.09, 0.14); }); shards(s, T + D + 0.62, 18, 0.12, 0.4); },
      skill: (s, T, D) => { breath(s, T, 1.2, 0.24); s.tone(220, 1.3, { at: T, vol: 0.10, to: 880, a: 0.6 }); s.hiss(0.9, { at: T + 0.5, vol: 0.18, f: 900, to: 5200, q: 0.8, a: 0.7 }); s.bell(T + 1.2, 659, 1.6, 0.08); },
      skill2: (s, T, D) => { breath(s, T, 0.5, 0.18); [0, 0.13, 0.26].forEach((w, i) => { s.tone(392 * Math.pow(2, [0, 4, 7][i] / 12), 0.9, { at: T + 0.35 + w, vol: 0.10, to: 392 * Math.pow(2, ([0, 4, 7][i] + 0.4) / 12), a: 0.03 }); s.glass(T + 0.35 + w, 3, 0.05, 0.06); }); },
      sky: (s, T) => { s.whoosh(T, 0.2, 300, 2200, 0.34); s.metal(T + 0.19, 440, 1.6, 0.22); s.thump(T + 0.20, 1.1, 50, 0.9); shards(s, T + 0.21, 40, 0.20, 0.7); s.roar(T + 0.24, 1.5, 0.46); shards(s, T + 0.6, 20, 0.10, 0.9); },
    },
  });
}
