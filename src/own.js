/* ------------------------------------------------------------------
   Nobody hits like anybody else. Every fighter says for themselves how
   they gather power, what a blow of theirs looks like, how it holds on,
   what it breaks up into and how they do a teammate good. The moves ask
   for these in phrases (phrases.js); here is what each fighter answers.
     gather  round the fighter, while the power comes      (g: 0 to 1)
     grip    the same, small, round a hand or a weapon
     hit     the blow itself        (t: seconds since then, below 0: not yet)
     hold    what keeps hold of the one who was hit        (g: 0 to 1)
     end     what it all goes off as
     bless   something good for a teammate
   Everything is asked for in the same order in every picture, seen or
   not, so that a piece stays the same piece from first to last.
------------------------------------------------------------------- */
const HABIT = {}, habit_ = (id, o) => { HABIT[id] = o; };
const rnd_ = (i, j = 0) => { const x = Math.sin(i * 12.9898 + j * 78.233 + 1.3) * 43758.5453; return x - Math.floor(x); };
/* how high something is that was thrown up from y with speed v and bounces off the floor a few times */
const bounce_ = (t, y, v, g = 9.8, b = 0.38, r = 0.05) => { if (t < 0) return y; for (let n = 0; n < 5; n++) { const T = (v + Math.sqrt(Math.max(0, v * v + 2 * g * Math.max(0, y - r)))) / g; if (t < T) return Math.max(r, y + v * t - g * t * t / 2); t -= T; v = (g * T - v) * b; y = r; if (v < 0.35) return r; } return r; };
Object.assign(Say.prototype, {
  /* square pieces, cloth, flames, bubbles, flowers, links and points: one more of each every time it is asked for */
  blocks(r, kind = 'stone') { return this.get('blok').look(r, kind); } , flat(r, shape) { return this.get('plates').look(r, shape); }, sail(r, kind, p, X, Y, o = {}) { this.get('sail').set(r, kind, p, X, Y, this.t, o); }, fires() { return this.get('flms'); },
  flower(r, kind) { return this.get('flor').look(r, kind); }, bubble(r, p, R, o = {}) { this.get('bubl').set(r, p, R, this.t, o); }, thorns(r, clear = 0, heat = 0) { return this.get('spk').look(r, clear, heat); },
  /* the flash of a blow. k: how far it is over */
  flare(form, r, p, s, k, o = {}) { const m = this.get('flr'); m.set(form, p, k < 0 || k >= 1 ? 0 : s, 1, { ...o, col: tint(r, 2), two: tint(o.two || r, 3), k }); },
  /* pieces of the floor that jump up and settle again, in a wave from the middle. at(i): [x, z, half width, half depth, turn, delay] */
  tiles(r, kind, p, t, list, { up = 0.5, tilt = 0.6, thick = 0.05, T = 0.7, heat = 0, out = 1, sink = 0 } = {}) { const B = this.blocks(r, kind); if (t < 0) return; for (let i = 0; i < list.length; i++) { const [x, z, w, d, a, wait, k = 1] = list[i], u = clamp((t - wait) / T); if (t < wait || u >= 1 && sink) continue; const h = Math.sin(Math.PI * Math.pow(u, 0.7)) * up * k, l = Math.hypot(x, z) || 1, tl = Math.sin(Math.PI * Math.min(1, u * 1.15)) * tilt * out * (0.6 + 0.8 * rnd_(i, 3)), end = 1 - Inked.q(t, 1.0, 1.35); if (end <= 0.02) continue; B.set([p[0] + x, p[1] + thick * 0.2 + h, p[2] + z], [w * end, thick, d * end], [tl * z / l, a, -tl * x / l], heat * (1 - u)); } },
  /* n things thrown out that bounce on the floor. each(i, place, seconds, share of its life) puts them */
  scatter(p, t, n, { v = 3, up = 3, y = 0.8, life = 1.3, g = 11, b = 0.4, r = 0.05, seed = 1, cone = null, drag = 1.2 } = {}, each) { if (t < 0 || t > life) return; for (let i = 0; i < n; i++) { const a = cone ? cone[0] + (rnd_(i, seed) - 0.5) * cone[1] : (i + rnd_(i, seed)) / n * TAU, V_ = v * (0.45 + 0.9 * rnd_(i, seed + 1)), e = (1 - Math.exp(-drag * t)) / drag, u = t / (life * (0.7 + 0.3 * rnd_(i, seed + 3))); if (u >= 1) continue; each(i, [p[0] + Math.sin(a) * V_ * e, bounce_(t, p[1] + y, up * (0.5 + 0.8 * rnd_(i, seed + 2)), g, b, r), p[2] + Math.cos(a) * V_ * e], t, u, a); } },
});
/* the moves ask, and whoever makes them answers */
{ const S_ = Say.prototype, was = { hit: S_.hit, coil: S_.coil, boom: S_.boom, spiral: S_.spiral, cloak: S_.cloak, into: S_.into, star: S_.star }, LV = { quick: 0, strong: 1, skill: 2 };
  const lv = S => S.lv !== undefined ? S.lv : (S.lv = S.act && S.act.mv ? (S.act.mv.form ? 3 : LV[S.act.mv.key] === undefined ? (S.key === 'quick' ? 0 : 1) : LV[S.act.mv.key]) : 1);
  const two_ = (id, o) => (o.two && o.two !== o.r ? o.two : (INKS[id] || ['light', 'light'])[1]), mine = P => (P.S.plain ? null : HABIT[P.S.id]), W = (P, f, ...a) => { P.busy = 1; f(P, ...a); P.busy = 0; };
  S_.hit = function (r, p, t, o = {}) { const O = mine(this); if (!O || !O.hit || this.busy) return was.hit.call(this, r, p, t, o); W(this, O.hit, r, AR(p), this.S.caught ? -1 : t, { s: 1, seed: 3, dir: [0, 0.4, 1], ...o, two: two_(this.S.id, { ...o, r }), lv: lv(this.S) }); };
  S_.boom = function (r, p, t, o = {}) { const O = mine(this); if (!O || !O.end || this.busy) return was.boom.call(this, r, p, t, o); W(this, O.end, r, AR(p), this.S.caught ? -1 : t, { s: 1, seed: 7, ...o, two: two_(this.S.id, { ...o, r }), lv: lv(this.S) }); };
  S_.coil = function (r, p, g, o = {}) { const O = mine(this); if (!O || !O.hold || this.busy) return was.coil.call(this, r, p, g, o); W(this, O.hold, r, AR(p), this.S.caught ? 0 : g, { h: 1.8, s: 1, ...o, lv: lv(this.S) }); };
  S_.spiral = function (r, g, o = {}) { const O = mine(this), small = o.r0 !== undefined && o.r0 < 0.8; if (!O || this.busy || !(small ? O.grip : O.gather)) return was.spiral.call(this, r, g, o); const k = g * (1 - Inked.q(o.cut || 0, 0.02, 0.98, 'lin')); W(this, small ? O.grip : O.gather, r, AR(o.c || [0, 0, 0]), k, { h: o.y1 || 1.7, ...o, lv: lv(this.S) }); };
  S_.cloak = function (r, p, t, o = {}) { const O = mine(this); if (!O || !O.bless || this.busy) return was.cloak.call(this, r, p, t, o); W(this, O.bless, r, AR(p), t, { h: 1.6, life: 1.2, ...o, two: two_(this.S.id, { ...o, r }) }); };
  S_.into = function (r, p, g, o = {}) { const O = mine(this), G = O && O.grain; if (!G || (o.shape && o.shape !== 'spark')) return was.into.call(this, r, p, g, o); return was.into.call(this, r, p, g, { ...o, shape: G[0], size: G[1], n: Math.round((o.n || 50) * (G[2] || 0.7)) }); };
  S_.star = function (r, p, s, al = 1, o = {}) { const O = mine(this), F = O && O.flash; if (!F) return was.star.call(this, r, p, s, al, o); const m = this.get('flr'), f = Array.isArray(F) ? F[(this.c.flr || 0) % F.length] : F; m.set(f, p, s * 0.86, al, { col: Array.isArray(r) ? r : tint(r, 2), two: Array.isArray(r) ? r : tint(r, 3), seed: o.seed || 4, sy: o.sy || 1, rot: o.rot || 0, k: 0 }); };
}
/* what else has to be built before the fight for some of them */
Object.assign(Inked.NEED, { nerys: ['beam'], orin: [...new Set([...(Inked.NEED.orin || []), 'halo', 'nodes', 'links'])], saffi: ['nodes', 'links'], gaoler: [...new Set([...(Inked.NEED.gaoler || []), 'chain'])], hasp: ['chain'], osric: ['crest', 'bubl', 'chain'], sionna: ['splash'], pip: ['bubl'], marisol: ['bubl'], ottilie: ['waxs', 'flms'], odile: ['waxs'], liana: ['flor'], ambrose: ['resn'], caspar: ['glaz'], noor: ['brsh', 'sigl', 'dome'], samay: ['dome'], tabor: ['dome'] });
