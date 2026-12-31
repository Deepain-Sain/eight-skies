/* ------------------------------------------------------------------
   Every move in the lists above, as the rest of the game asks for it:
   what it does to the light, how the floor answers, and what is made
   ready before a fight.
------------------------------------------------------------------- */
{ const go = (id, key) => (fx, x) => Score.start(fx, x, id, key), lit = { quick: 5, strong: 9, skill: 6 };
  const hex = n => '#' + tint(n, 2).map(v => Math.round(Math.min(1, Math.max(0, v)) * 255).toString(16).padStart(2, '0')).join('');
  /* the light on the floor has the colour of what they do */ const hx = a => '#' + a.map(v => Math.round(Math.min(1, Math.max(0, v)) * 255).toString(16).padStart(2, '0')).join(''); for (const id in INKS) { const r = ramp(id); TONES['i_' + id] = [hx(r[0]), hx(r[1].map((v, i) => (v + r[2][i]) / 2)), hx(r[3]), '#ffffff']; }
  for (const id in ACTS) { const M = MOVES[id] || (MOVES[id] = {}), Q = POWER[id] || (POWER[id] = {}), c = hex(id);
    for (const key in ACTS[id].score) { const m = FIGHTERS[id][key]; if (!m) continue; const slot = m.form ? m.key : key, k = lit[slot] || 6, all = m.target === 'all', also = ACTS[id].also || {}, st = go(id, key), up = also[key + '+'] ? (fx, x) => { also[key + '+'](fx, x); st(fx, x); } : st, g = also[key] ? (fx, x) => { also[key](fx, x); st(fx, x); } : st;
      M[key] = m.target === 'one' || all ? { up, g,
        h: (fx, x, f) => { fx.shine(low(f.home), 'i_' + id, { k: k * 0.9, life: 0.32, man: 0 }); if (slot !== 'quick') fx.dust(f.home, 3); },
        hold: (fx, x, f, T) => { fx.shine(low((f || x.me).home), 'i_' + id, { k: k * 0.7, life: T + 0.12, man: 0 }); },
        burst: (fx, x, f) => { fx.shine(low(f.home), 'i_' + id, { k: k * (all ? 1.1 : 1.5), life: 0.55, man: 0 }); fx.stage.shake = Math.max(fx.stage.shake, slot === 'quick' ? 0.4 : all ? 0.8 : 1.0); } }
        : { up, g, hold: (fx, x, f, T) => { fx.shine(low(x.me.home), 'i_' + id, { k: k * 0.9, life: T + 0.35, man: 0 }); } };
      Q[key] = (fx, x) => { if (x.act && x.act.phase === 'charge') Score.gather(fx, x); fx.kindle(x, c, slot === 'quick' ? 3.5 : 6); }; }
    if (!SCORES[id].gather) SCORES[id].gather = gather_(id); }
}
/* how somebody without a gathering of their own builds up power in the open */
function gather_(id) { const [a, b] = INKS[id] || ['light', 'light'], w = FIGHTERS[id].world; return { draw(S, k, P) { const t = S.T, g = Inked.q(t, 0, 0.7) * (1 - Inked.q(t, S.W, S.end)); P.sign(a, w, [0, 0, 0], 1.6, Inked.q(t, 0, 0.9), { cut: 1 - g > 0.98 ? 1 : (1 - g) * 0.5 * (t > S.W ? 1 : 0) }); P.spiral(a, g, { n: 4, r0: 1.2, r1: 0.55, y1: 1.7, w: 0.085, sp: 2 }); P.drift(b, [0, 0, 0], g, { n: 40, r0: 1.1, y1: 2.3, size: 0.055, life: 1.4, face: 1 }); P.glow(a, [0, 1.1, -0.5], 1.7, 0.45 * g); } }; }
/* the same in a film: for T seconds round whoever it is about */
function swell_(fx, x, T) { const k = keepsake(fx), S = { id: x.me.id, me: x.me, foe: null, foes: [], team: [x.me], fx, st: fx.stage, view: x.view, act: { mv: {} }, W: T * 0.9, end: T + 0.35, T: 0, m: {}, did: {}, k, tw: 0, ts: -1, th: -1, tb: -1 }, P = S.say = new Say(S), id = x.me.id, [a, b] = INKS[id] || ['light', 'light'], H = x.me.headAt().y; fx.run(T + 0.4, (u, t) => { if (!k.used) return; S.T = t; S.tw = clamp(t / S.W); S.ts = t - S.W; k.place(x.me.home, x.me.root.rotation.y, 1); k.begin(t + 1); P.start(); /* below the chin and slowly: the lens is close, and nothing bright sweeps across it */ const g = Inked.q(t, 0, 0.8) * (1 - Inked.q(t, T - 0.1, T + 0.35)); P.sign(a, FIGHTERS[id].world, [0, 0.02, 0], 1.7, Inked.q(t, 0, 0.9), { cut: 1 - g, spin: t * 0.4 }); P.spiral(a, g, { n: 3, r0: 1.0, r1: 0.62, y0: 0, y1: H * 0.62, w: 0.055, sp: 1.1, turns: 0.8, gap: 0.10 }); P.drift(b, [0, 0, 0], g, { n: 46, r0: 1.1, y0: 0, y1: 2.4, size: 0.045, life: 1.7, wob: 0.2, face: 1 }); P.glow(a, [0, H * 0.7, -0.7], 1.9, 0.40 * g); k.end(); }, () => letGo(fx, k)); }
const drawnMove = (id, mv) => { const L = mv && SCORES[mv.as || id]; return !!(L && L[mv.as ? mv.asKey : mv.form || mv.key]); };
