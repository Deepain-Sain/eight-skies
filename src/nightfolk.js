/* ------------------------------------------------------------------
   The four of the long night, in a fight: how far they reach, what
   colour they are, how much of their power can be seen, and what it
   looks like when a blow is stopped, taken, or comes a second time.
------------------------------------------------------------------- */
Object.assign(TONES, { kiran: ['#0c100a', '#7fae1c', '#c8ff3a', '#ffffff'], noor: ['#0a0c16', '#4460e8', '#a8b8ff', '#ffffff'], rook: ['#160e18', '#8a4f5c', '#ff9466', '#ffe6d4'], lode: ['#120d1c', '#6a4fc0', '#a884ff', '#efe6ff'] });
Object.assign(REACH, { kiran: 1.72, noor: 1.70, rook: 1.18, lode: 1.60 }); Object.assign(LIFTS, { kiran: 0.05, noor: 0.02, rook: 0.0, lode: 0.10 });

/* how much of it they show, by what they are doing */
{ const was = Visitors.tick; Visitors.tick = function (a, dt) {
  was.call(this, a, dt); const I = a.I, K = Drawn.LOOK[a.id], p = a.pw || 0; if (!NIGHT4.includes(a.id)) return; if (I.hush && !I.hush.eye) I.hush.eye = a.view.stage.cam; I.u.uLit.value = a.litK !== undefined ? a.litK : mix(K.lit, 1, p); if (I.worn > 0.5) { I.u.uPow.value = 0; I.u.uLit.value = K.lit; I.two = 0; I.inkG = 0; return; } if (a.free) return; /* a film decides for itself */
  const page = !a.u || a.u.ghost, act = a.u && a.u.act; if (a.id === 'kiran') {
    const tw = !page && a.u.mods && a.u.mods.find(m => m.m === 'twin'); I.two = page ? (a.single ? 0 : 1) : tw && !a.u.ko ? 1 : 0; I.bars = tw ? Math.max(1, Math.ceil(5 * (tw.t + (tw.fresh ? 1 : 0)) / Math.max(1, tw.n + (tw.fresh ? 1 : 0)))) : 5; const m = I.maskK || 0; I.u.uPow.value = Math.max(I.u.uPow.value, m); I.u.uLit.value = Math.max(I.u.uLit.value, 0.15 + 0.8 * m); I.u.uTip.value = Math.max(I.u.uTip.value, 0.9 * m);
    /* the other one waits until the blow has landed, and then does it again */
    if (I.hush) { const H = act && act.twin && act.phase === 'strike' ? act.mv.hits : null, h1 = H && H[H.length - 1], full = H && (act.mv.hold || 0) + RULES.twin; I.hush.want = H && act.t > h1 - 0.02 ? full : act && act.phase === 'recover' && act.twin && act.t < 0.25 ? I.hush.lt : undefined; }
  }
  if (a.id === 'lode') { const cine = a.view.cine; I.ring = page ? 1 : a.u.ko || (act && act.key === 'quick') || (a.held && a.held.key === 'quick') || (cine && !cine.noon) ? 0 : Math.max(0, Math.min(1, p * 1.4 - 0.2)); }
  if (a.id === 'noor') I.inkG = page ? 0.6 : p;
}; }
{ const was = Actor.prototype.drop; Actor.prototype.drop = function () { const I = this.I; if (I.hush) { I.hush.drop(); I.hush = null; } if (I.barsO) { I.barsO.drop(); I.barsO = null; } was.call(this); }; }

/* ---- the camera ---- */
{ const own_ = (L, stay) => Object.assign(L, { own: 1, stay }), one = x => x.act && x.act.first && !x.act.charged, hero = (x, o) => (one(x) ? [[0, 'hero', o]] : []), from = (x, t) => (one(x) ? t : 0), near = (x, keys, o = {}) => ({ at: x.foe.home, yaw: angle(x.foe.home, x.me.home), keys, ...o }), quick = () => [[0, 'follow']], side = x => (x.me.home.x < x.foe.home.x - 0.1 ? -1 : 1) * (x.me.side ? -1 : 1);
  Object.assign(SHOTS, {
    /* he walks towards us, and behind him it happens */
    kiran: { quick, strong: x => own_([...hero(x, { yaw: 0.46, turn: 0.30, tall: 3.1 }), [from(x, x.W - 0.14), 'duel', { turn: 0.92 }], [x.W + x.H[0] + 0.20, 'after']], 1),
      skill: x => own_([...hero(x, { yaw: 0.40, turn: 0.26, tall: 2.9 }), [from(x, x.W * 0.62), 'lab', { yaw: x.me.yaw, keys: [[0, [0.9, 1.25, 5.2], [0, 1.18, 0], 3.7, 0], [1, [0.35, 1.05, 5.0], [0, 1.16, 0], 3.3, 0]], wide: 3.3, soft: 0.25, range: 1.6, alone: 1 }]], 1), skill2: x => own_([...hero(x, { yaw: 0.42, turn: 0.28, tall: 2.9 }), [from(x, x.W * 0.70), 'lab', { yaw: x.me.yaw, keys: [[0, [1.7, 1.35, 4.6], [0, 1.12, 0.1], 3.3, 0], [1, [1.0, 1.15, 4.8], [0, 1.06, 0.1], 3.1, 0]], wide: 3.0, soft: 0.25, range: 1.6, alone: 1 }]], 1) },
    noor: { quick, strong: x => own_([...hero(x, { yaw: 0.44, turn: 0.30, tall: 3.0 }), [from(x, x.W - 0.14), 'duel', { turn: 1.05 }], [x.W + x.H[0] + 0.30, 'after']], 1),
      skill: x => own_([...hero(x, { yaw: 0.42, turn: 0.28, tall: 2.8 }), [from(x, x.W * 0.60), 'lab', { yaw: x.me.yaw, keys: [[0, [1.9, 2.5, 4.2], [0, 0.92, 0], 3.7, 0], [1, [1.2, 1.7, 4.5], [0, 0.98, 0], 3.2, 0]], wide: 3.4, soft: 0.2, range: 1.8, alone: 1 }]], 1) },
    /* the arm needs the whole width of the picture; and whoever stands on nothing has to be seen from below */
    lode: { quick, strong: x => own_([...hero(x, { yaw: 0.40, turn: 0.26, tall: 3.7 }), [from(x, x.W - 0.30), 'duel', { turn: 1.12 }]], 1),
      strong2: x => { const s = side(x); return own_([...hero(x, { yaw: 0.40, turn: 0.26, tall: 3.7 }), [from(x, x.W * 0.52), 'lab', near(x, [[0, [2.9 * s, 0.75, 5.6], [0.1 * s, 2.35, 0.5], 5.6, 0], [0.62, [2.7 * s, 0.85, 5.6], [0.1 * s, 2.25, 0.4], 5.2, 0], [0.74, [2.7 * s, 1.35, 6.4], [0, 1.35, 0.2], 4.9, 0], [1.6, [2.3 * s, 1.6, 6.6], [0, 1.30, 0.3], 4.6, 0]], { wide: 4.4, soft: 0.05, range: 4, room: 0 })]], 1); } },
    /* the lens lies on the floor with him */
    rook: { quick, strong: x => { const s = side(x); return own_([...hero(x, { yaw: 0.42, turn: 0.28, tall: 3.0 }), [from(x, x.W - 0.24), 'lab', near(x, [[0, [2.6 * s, 0.55, 7.0], [0, 0.62, 4.6], 2.9, 0], [0.40, [3.1 * s, 0.46, 4.9], [0, 0.72, 2.3], 3.0, 2 * s], [0.68, [3.5 * s, 0.70, 4.3], [0, 1.18, 0.25], 3.7, 0], [1.5, [2.9 * s, 1.05, 5.0], [0, 1.22, 0.2], 3.6, 0]], { wide: 3.4, soft: 0.15, range: 3, room: 0 })]], 1); } },
  }); }

/* ---- what lies on somebody for a while ---- */
{ const { q, bez, helix } = Inked, box = (ring, draw, shut) => (fx, a, w) => { const k = keepsake(fx); let g = 0, t = 0; return { ring, ms: [k.o], tick: dt => { if (!k.used) return; t += dt; g = settle(g, 1, dt, 4.5); const p = a.root.position; k.place(V(p.x, 0, p.z), a.root.rotation.y, a.big); k.begin(fx.time.value); if (a.root.visible) draw(k, a, t, g, w); k.end(); }, end: why => { if (k.used) letGo(fx, k); if (shut) shut(fx, a, why); } }; };
  /* an open hand: her sign under her, and one line of ink that goes round it */
  FIELD['parry+'] = box('noor', (k, a, t, g) => { k.sigl(0).set('ink', 'nib', [0, 0, 0], 1.02 * g, k.t, { k: g, spin: 0, al: 0.95 }); const P = helix({ a0: t * 0.5, turns: 0.82, r0: 1.18, r1: 1.10, y0: 0.05, y1: 0.05 }); k.brsh(0).set('ink', P, s => 0.075 * Math.pow(Math.sin(Math.PI * clamp(s * 0.96 + 0.03)), 0.5), { t: k.t, ref: [0, 1, 0], hd: g, dry: 0.75, seed: 4 }); });
  /* a place where nothing arrives */
  FIELD['stop+'] = box('kiran', (k, a, t, g) => { const h = a.h; k.dome(0).set('lime', 'still', [0, h * 0.50, 0], h * 0.70 * g, k.t, { al: 0.75 }); k.sigl(0).set('lime', 'fork', [0, 0, 0], 0.98 * g, k.t, { k: g, al: 0.8 }); a.view.stage.gry = { p: a.at(0.5), R: a.h * a.big * 0.70 * g, k: 0.75 * g }; });
  /* the second soul keeps to himself: only the sign of the two on the floor */
  FIELD['twin+'] = (fx, a, w) => ({ ring: 'kiran', ms: [], tick: () => {}, end: () => {} });
  /* a cut that has not arrived yet: a thin blue line that stands in the air across somebody */
  FIELD['late+'] = box('noor', (k, a, t, g) => { const h = a.h, C = k.in(a.view.stage.cam.position), y = Math.atan2(C.x, C.z), X = V(Math.cos(y), 0, -Math.sin(y)), Z = V(Math.sin(y), 0, Math.cos(y)), at = (u, v) => X.clone().multiplyScalar(u).add(Z.clone().multiplyScalar(0.42)).add(V(0, h * 0.56 + v, 0)), A = at(-0.72, -0.44), B = at(0.72, 0.44), b = 0.5 + 0.5 * Math.sin(t * 3.2); k.brsh(0).set('ink', bez(A, B), s => (0.020 + 0.012 * b) * Math.pow(Math.sin(Math.PI * clamp(s)), 0.6) + 0.001, { t: k.t, eye: C, kind: 'line', num: 5, hd: g, heat: 0.35 + 0.35 * b }); const p = A.lerp(B, (t * 0.55) % 1); k.star(0).set(p, 0.16 * g, 0.9, { seed: 5, col: [0.62, 0.74, 1.35] }); });
  /* whoever draws attacks: rings that close in on them. The rod belongs to the one who conducts lightning */
  const rod = FIELD['taunt+']; FIELD['taunt+'] = (fx, a, w) => { const by = (w.by || '').split('.')[0]; if (['osric', 'tatter', 'dray'].includes(by)) return rod(fx, a, w); let e = 0.2; const tone = TONES[by] ? by : a.world; return { ring: tone, ms: [], tick: dt => { if ((e -= dt) < 0 && a.root.visible) { e = 1.25; fx.halo(V(a.root.position.x, 0.05, a.root.position.z), tone, { r0: 1.75, r1: 0.70, dir: UP, life: 0.9, wide: 0.10, cut: 6 }); } }, end: () => {} }; };
}

/* ---- what the rules report about them ---- */
{ const was = View.prototype.arrivals; View.prototype.arrivals = function (e, d) {
  was.call(this, e, d); const fx = this.fx, hud = this.hud, st = this.stage, b = this.b, at = u => this.of(u);
  /* a score that nobody asked for with a move of their own: an answer, or something that comes late */
  const extra = (id, key, me, foe, more = {}) => Score.start(fx, { me, foes: foe ? [foe] : [], foe, team: [me], view: this, act: { u: me.u, mv: { hits: [more.h || 0.14], hold: 0 }, key, phase: 'strike', t: 0, wind: 0.01, target: foe && foe.u }, F: me.side ? 1 : -1 }, id, key);
  if (e === 'strike' && d.act.mv.power) { const mv = d.act.mv, L = b.foes(d.u).filter(t => b.bars(d.u, t, mv) && (mv.target === 'all' || t === d.act.target)); if (mv.target === 'one' && L.length) { const S = (fx.scores || []).find(q => q.act === d.act); if (S) S.caught = 1; }
    for (const t of L) fx.after(Math.max(0, (mv.hits || [0.05])[0] - 0.13), () => { if (t.ko || !b.bars(d.u, t, mv)) return; const a = at(t), how = b.sum(t, 'parry') > 0 ? 'parry' : 'stop', id = SCORES[t.id] && SCORES[t.id][how] ? t.id : how === 'parry' ? 'noor' : 'kiran', far = 0.24, me = a.stand = { name: a.anim.has('catch') ? 'catch' : 'call', t: 0, T: 6, who: at(d.u), near: mv.style === 'melee', at: s => { const L_ = a.anim.len(s.name); if (s.go === undefined) return Math.min(0.17, s.t) + 0.10 * clamp((s.t - 0.17) / 1.2); return how === 'parry' ? Math.min(L_, 0.56 + (s.t - s.go)) : Math.min(L_, s.t - s.go < 0.3 ? 0.27 : 1.12 + (s.t - s.go - 0.3)); } }; a.catching = extra(id, how, a, at(d.u)); if (a.catching) { a.catching.end = 9; a.catching.near = me.near; } }); }
  if (e === 'parry') { hud.pop(at(d.u), d.how === 'parry' ? 'Caught' : 'It ends here', 'up'); Sound.fx('block', d.how === 'parry' ? 1.2 : 0.7); }
  if (e === 'parried') { const a = at(d.u), S = a.catching; if (S) { S.m.go = S.T; S.end = S.T + 1.9; a.catching = null; } if (a.stand) { a.stand.go = a.stand.t; a.stand.T = a.stand.t + (d.how === 'parry' ? 1.9 : 1.0); } st.shake = Math.max(st.shake, 0.4); if (d.how === 'stop') { Sound.fx('hush', 1); const f = at(d.by); f.flash = 0.6; } }
  if (e === 'twin') { const a = at(d.u); Sound.move('kiran', 'twin'); Score.start(fx, { me: a, foes: d.targets.map(at), foe: at(d.targets[0]), team: [a], view: this, act: { u: d.u, mv: { hits: [0.01], hold: 0 }, key: 'twin', phase: 'strike', t: 0, wind: 0.01, target: d.targets[0] }, F: d.u.side ? 1 : -1 }, 'kiran', 'twin'); if (a.I.hush) a.I.hush.u.uHot.value = 0.8; st.shake = Math.max(st.shake, 0.45); Sound.fx('blade', 0.7); Sound.fx('hit', 0.8); }
  if (e === 'late') { const f = at(d.u), src = at(d.m.src) || this.actors.find(q => q && q.id === 'noor') || f; this.stage.night.to(1, 'noor', 0.16, 1.2); extra('noor', 'late', src, f, { h: LATE }); Sound.fx('blade', 0.6); fx.after(LATE, () => { st.shake = Math.max(st.shake, 0.8); this.kick = 0.3; Sound.fx('blade', 1.2); Sound.fx('hit', 1); }); hud.pop(f, 'The rest of the cut', 'down');
    if (this.dir.cine) fx.after(0.01, () => { if (this.cine || b !== this.b || b.over) return; const s = f.home.x > 0.5 ? -1 : 1; this.scene = { t: 0, end: 1.75 }; this.dir.play([{ at: 0, cam: () => k => ({ at: V(f.home.x, mix(1.12, 1.0, k) * f.big, f.home.z), yaw: f.yaw + s * mix(0.52, 0.34, k), pitch: 0.06, dist: 6.0, tall: mix(4.3, 3.7, easeOut(k)) * f.big, roll: 0, soft: 0.25, range: 2.4, room: 1.5 }) }], 1.8, [f]); }); }
  if (e === 'steal') { const a = at(d.u), f = at(d.from); if (d.any) { hud.pop(f, 'Robbed', 'down'); hud.pop(a, d.sh ? 'Takes the shield' : d.n > 1 ? `Takes ${d.n} boosts` : 'Takes the boost', 'up'); } if (d.v > 0.5) fx.after(0.35, () => hud.pop(a, `Sun +${Math.round(d.v)}%`, 'up')); Sound.fx('ready', 0.5); }
  if (e === 'mod' && ['twin', 'parry', 'stop'].includes(d.m) && !d.u.side) hud.pop(at(d.u), { twin: 'Hits land twice', parry: 'Waits for the first blow', stop: 'Nothing arrives' }[d.m], 'up');
}; }
const LATE = 0.42; // from the thin line to the whole cut
{ const hurt = View.prototype.hurt; View.prototype.hurt = function (d) {
  const later = (T, f) => { const w = WORLDS[d.by && d.by.world] || WORLDS.prism; const a = this.of(d.u); this.fx.after(T, () => { if (!a.u) return; a.hurt = 0.4; a.hitNew = 1; a.flash = 1; this.hud.pop(a, Math.round(d.dmg), 'hit' + (d.type > 1 ? ' strong' : d.type < 1 ? ' weak' : ''), w); if (f) f(a); }); };
  if (d.burn && d.by === 'late') return later(LATE, a => a.body.hit(V(0, 0, a.side ? -1 : 1), 0.9)); if (d.back === 'parry') return later(0.26, a => { a.beat = { id: d.by.id, key: 'skill' }; const p = a.home.clone().sub(this.of(d.by).home).setY(0).normalize(); a.push = p.clone().multiplyScalar(4); a.body.hit(p, 1.1); this.stage.shake = Math.max(this.stage.shake, 0.6); Sound.fx('blade', 1.1); Sound.fx('hit', 1); });
  if (d.twin) { const a = this.of(d.u); a.hurt = 0.34; a.hitNew = 1; a.flash = 1; this.hud.pop(a, Math.round(d.dmg), 'hit' + (d.type > 1 ? ' strong' : d.type < 1 ? ' weak' : ''), WORLDS[d.by.world]); a.body.hit(a.home.clone().sub(this.of(d.by).home).setY(0).normalize(), 0.7); return; } hurt.call(this, d); }; }
