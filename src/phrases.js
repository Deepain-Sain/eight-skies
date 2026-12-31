/* ------------------------------------------------------------------
   Phrases: the things a move is made of, said in one line. A score
   (visitors.js) gets one of these as its third word:
     draw(S, k, P)
   P.t is the time of the move, P.g(a, b) how far something is between
   two moments since the release, P.w(a, b) the same for the gathering
   (0 to 1). Everything is asked for in the same order in every
   picture, whether it can be seen or not, so that a piece stays the
   same piece from the first picture to the last.
------------------------------------------------------------------- */
const AR = p => (Array.isArray(p) ? p : [p.x, p.y, p.z]), PV = p => (Array.isArray(p) ? V(p[0], p[1], p[2]) : p);
class Say {
  constructor(S) { this.S = S; this.k = S.k; this.c = {}; this.way = {}; }
  start() { for (const n in this.c) this.c[n] = 0; this.t = this.S.T; return this; }
  get(kind) { const i = this.c[kind] || 0; this.c[kind] = i + 1; return this.k.get(kind, i); }
  /* time */
  w(a, b, e) { return Inked.q(this.S.tw, a, b, e); } g(a, b, e) { return Inked.q(this.S.ts, a, b, e); } h(a, b, e) { return Inked.q(this.S.th, a, b, e); } b(a, b, e) { return Inked.q(this.S.tb, a, b, e); }
  /* places */
  tip(i = 0) { return this.k.in(this.S.me.tip(i)[1]); } hilt(i = 0) { return this.k.in(this.S.me.tip(i)[0]); } hand(i = 0) { return this.k.in(this.S.me.hand(i)); } at(h = 0.55) { return this.k.in(this.S.me.at(h)); } home(y = 0) { const p = this.k.in(this.S.me.home); p.y = y; return p; }
  foe(h = 0.55, i) { const f = i === undefined ? this.S.foe : this.S.foes[i], p = this.k.in(f ? f.home : V(0, 0, 0)); p.y = (f ? f.size : 1.8) * h; return p; }
  pal(i, h = 0) { const a = this.S.team[i], p = this.k.in(a.home); p.y = a.h * a.big * h; return p; }
  every(fn) { this.S.foes.forEach((f, i) => fn(this.foe(0, i), i, f)); } team(fn) { this.S.team.forEach((a, i) => fn(this.pal(i), i, a)); }

  /* n streams that climb round a place. g: how much of them is there */
  spiral(r, g, { c = [0, 0, 0], n = 3, r0 = 1, r1 = 0.55, y0 = 0, y1 = 1.5, w = 0.075, sp = 2.4, turns = 0.9, gap = 0.16, cut = 0.02, rag = 0, airy = 0, al = 1, rate = 1, flat = 0.42, wob = 0.06, heat = 0, a0 = 0 } = {}) {
    const t = this.t; c = AR(c); for (let i = 0; i < n; i++) { const m = this.get('strm'); if (g <= 0.01 || cut >= 1 || al <= 0.01) continue; const p = Inked.helix({ a0: a0 + i * TAU / n + t * sp, turns, r0, r1, y0: y0 + i * gap, y1: y1 + i * gap, wob, c }); m.look({ ramp: r, rag, airy }).set(p, Inked.swell(w * g, 0.6), { flat, ref: Inked.outward(p, [c[0], c[2]]) }); m.time(t * rate + i * 3.1, cut, al, heat); }
  }
  /* one stream along a path; u0..u1 is the part that is there */
  stream(r, path, w, { u0 = 0, u1 = 1, cut = 0.02, rag = 0, airy = 0, al = 1, heat = 0, rate = 1, flat = 0.45, sc, sp, ref, twist, even = 0 } = {}) {
    const m = this.get('strm'); if (u1 - u0 < 0.015 || w < 0.002 || al <= 0.01 || cut >= 1) return; m.look({ ramp: r, rag, airy, sc, sp }).set(s => path(u0 + (u1 - u0) * s), s => w * (even ? 1 : Math.pow(Math.max(0, Math.sin(Math.PI * clamp(s * 0.97 + 0.01))), 0.55)) + 0.002, { flat, ref, twist }); m.time(this.t * rate + (this.c.strm || 0) * 2.3, cut, al, heat);
  }
  /* what something thrown leaves behind it: the head at u, len of the way long */
  tail(r, path, u, w, { len = 0.4, fade = 0, rag = 0.2, airy = 0, al = 1, heat = 0, rate = 3 } = {}) { this.stream(r, path, u > 0.001 ? w * (1 - fade) : 0, { u0: Math.max(0, Math.min(u, 1) - len * (1 - fade * 0.8)), u1: Math.min(1, u), cut: 0.03 + fade * 0.9, rag, airy, al, heat, rate }); }
  /* solid things along a path: vine, rope, rail, iron, bark, glow */
  cord(r, path, w, h1, o = {}) { const m = this.get('cord'); m.lay(path, w, this.t, { ramp: r, h1, ...o }); }
  /* sparks, leaves, dust that run together into one point */
  into(r, p, g, { R = 1.3, n = 50, size = 0.05, shape = 'spark', turns = 0.8, sp = 1.2, glow = 0.6, y = 0.7, star = 1 } = {}) {
    const b = this.get('bits'), gl = this.get('glow'), P = PV(p); if (g <= 0.01) return; b.set(r, 'swirl', this.t, P, { shape, n, size: size * Math.min(1, g * 1.6), r0: R, r1: 0.05, y0: -y, y1: 0, turns, spd: sp, life: 0.9, wob: 0.7, spin: 2, face: shape === 'spark' ? 1 : 0, al: Math.min(1, g * 2) }); gl.set(P, (0.35 + 0.7 * g) * glow * 1.4, 0.55 * g, { col: tint(r, 2) });
  }
  /* small things in the air round somebody */
  drift(r, p, al, o = {}) { const b = this.get('bits'); if (al <= 0.01) return; b.set(r, o.how || 'drift', this.t, p, { shape: 'spark', n: 26, size: 0.05, r0: 1, y0: 0, y1: 2, life: 1.8, wob: 0.2, spd: 1, al, ...o }); }
  /* things that are thrown out, once */
  throw_(r, p, t, o = {}) { const b = this.get('bits'); if (t < 0) return; b.set(r, 'throw', t, p, { shape: 'spark', n: 46, size: 0.06, r0: 0.15, spd: 4.5, spr: 1, grav: 5, life: 1.1, drag: 1.8, ...o }); }
  rocks(r, how, t, p, o = {}) { const m = this.get('rocks'); if (t < 0) return; m.set(r, how, t, p, o); }
  jets(r, k, p, o = {}) { this.get('crown').set(r, k, p, o); }
  puff(k, p, o = {}) { this.get('puff').set(k, p, { ax: [0, 1, 0], R: 1.2, size: 0.3, up: 0.4, r0: 0.2, lo: [0.09, 0.08, 0.10], md: [0.27, 0.24, 0.27], hi: [0.66, 0.58, 0.56], gl: 0.15, ...o }); }
  orb(r, p, R, o = {}) { this.get('orb').set(r, p, R, this.t, o); }
  ball(r, kind, p, R, o = {}) { this.get('ball').set(r, kind, p, R, this.t, o); }
  col(r, p, o = {}) { this.get('col').set(r, p, this.t, o); }
  sign(r, kind, p, R, k, o = {}) { this.get('seal').set(r, kind, p, R, this.t, { k, ...o }); }
  star(r, p, s, al = 1, o = {}) { this.get('star').set(p, s * 0.80, al, { seed: 4, col: Array.isArray(r) ? r : tint(r, 2), ...o }); }
  ring(r, p, s, al = 1, o = {}) { this.get('ring').set(p, s, al, { k: 0.5, col: Array.isArray(r) ? r : tint(r, 2), ...o }); }
  glow(r, p, s, al = 1) { this.get('glow').set(p, s, al, { col: Array.isArray(r) ? r : tint(r, 1) }); }
  /* lightning: k, how bright; life of its own is up to whoever asks */
  zap(r, A, B, w, o = {}) { this.get('bolt').set(r, A, B, w, this.t, o); }

  /* the way the edge of a weapon really goes, from a to b (seconds since the release), and how it wears off after */
  swing(r, a, b, { i = 0, inn = 0.35, fade = 0.34, al = 1, fat = 1, seed = 3, over = 0, far = 0 } = {}) {
    const S = this.S, id = 'e' + (this.c.edge = (this.c.edge || 0) + 1), L = this.way[id] || (this.way[id] = []), t = S.ts, m = this.get('slash'); if (t > a - 0.02 && t < b + 0.02 && !S.loose) { const [p, z] = S.me.tip(i), A = this.k.in(p), Z = this.k.in(z); if (over || far) Z.add(Z.clone().sub(A).normalize().multiplyScalar(over + far)); const last = L[L.length - 1]; if (!last || last[1].distanceTo(Z) > 0.02) L.push([A, Z]); if (L.length > 60) L.shift(); } if (L.length < 3 || t > b + fade) return; m.along(L, inn); m.play(r, 1, Inked.q(t, a + (b - a) * 0.6, b + fade, 'in2') * 0.98, al, seed, fat);
  }
  /* a drawn sweep, where the weapon itself is too short for it. X, Y: the plane; from a0 to a1 */
  arc(r, c, X, Y, R, a0, a1, on_, off, { inn = 0.66, dish = 0.1, al = 1, seed = 3, fat = 1 } = {}) { const m = this.get('slash'); if (on_ <= 0.01 || off >= 0.99) return; m.shape(PV(c), PV(X).clone().normalize(), PV(Y).clone().normalize(), R, a0, a1, inn, dish); m.play(r, on_, off, al, seed, fat); }
  /* the way somebody has come */
  dash(r, a, b, { bone = 'spine_02', w = 0.14, n = 2, fade = 0.5, rag = 0.1, airy = 0, curl = 0.12, len = 2.3 } = {}) {
    const S = this.S, id = 'd' + (this.c.dash = (this.c.dash || 0) + 1), L = this.way[id] || (this.way[id] = []), t = S.ts; if (t > a && t < b && !S.loose) { const p = this.k.pt(S.me, bone), last = L[L.length - 1]; if (!last || last.distanceTo(p) > 0.03) L.push(p); } const ok = L.length > 3 && t < b + fade, P0 = ok ? wayOf(L) : null, whole = ok ? L[0].distanceTo(L[L.length - 1]) : 1, s0 = ok ? clamp(1 - len / Math.max(len, whole)) : 0, P = s => P0(s0 + (1 - s0) * s), cut = 0.04 + 1.05 * Inked.q(t, b - 0.05, b + fade, 'in2'); for (let i = 0; i < n; i++) { const m = this.get('strm'); if (!ok || cut >= 1) continue; m.look({ ramp: r, rag, airy }).set(s => { const p = P(s), q = s * 4.2 - t * 4 + i * 3; return [p[0] + Math.cos(q) * curl * i, p[1] - 0.1 + Math.sin(q) * curl * i, p[2]]; }, s => (i ? w * 0.42 : w) * Math.pow(Math.max(0, Math.sin(Math.PI * clamp(s * 0.98 + 0.01))), 0.6) + 0.002, { flat: 0.45 }); m.time(t * 3 + i, cut); }
  }
  /* a blow lands */
  hit(r, p, t, { s = 1, shape = 'spark', two = r, n = 40, ax = [0, 1, 0.35], jets = 1, ring = 1, star = 1, spd = 4.6, grav = 5, life = 1, size = 0.06, seed = 3, hgt = 1.2, rad = 1.4, wd = 0.11, spin = 6, face = 1, cone = 0.5, dir = [0, 0.6, 0.6], spr = 0.85 } = {}) {
    const a = this.get('star'), b = this.get('ring'), c = this.get('crown'), d = this.get('bits'), q = Inked.q; if (t < -0.01 || this.S.caught) return; a.set(p, 0.74 * s * star * (1 - q(t, 0.03, 0.30)), 1 - q(t, 0.08, 0.30), { seed, col: tint(r, 2) }); b.set(p, s * mix(0.2, 1.5, q(t, 0, 0.36, 'out')) * (ring ? 1 : 0), 0.48 * ring * (1 - q(t, 0.06, 0.36)), { col: tint(r, 2), k: 0.32, seed }); if (jets) c.set(r, t / (0.72 * life), p, { ax, rad: rad * s, hgt: hgt * s, r0: 0.15 * s, wd: wd * s, gr: 1.4, cone }); d.set(two, 'throw', t, p, { shape, n, dir, spr, spd: spd * s, grav, r0: 0.12, life, size: size * Math.sqrt(s), drag: 1.8, spin, face: shape === 'spark' || shape === 'straw' || shape === 'feather' ? 1 : face - 1 });
  }
  /* and what it sets off, from the floor up */
  boom(r, p, t, { s = 1, two = r, shape = 'spark', n = 60, rag = 0.85, hgt = 2.2, rad = 1.9, wd = 0.15, low = 1, ring = 1, col = 0, colr = r, size = 0.07, grav = 5.5, spd = 5.6, seed = 7, face = 0, spin = 6, life = 1.2, star = 1 } = {}) {
    const q = Inked.q, a = this.get('star'), b = this.get('seal'), c = this.get('crown'), e = this.get('crown'), d = this.get('bits'), f = this.get('col'); if (t < -0.01 || this.S.caught) return; const P = PV(p), m = V(P.x, 1.05, P.z);
    a.set(m, 0.76 * s * star * (1 - q(t, 0.02, 0.26)), 0.95 * (1 - q(t, 0.06, 0.26)), { seed, col: tint(r, 2) }); b.set(r, 'ring', [P.x, P.y, P.z], s * mix(0.4, 2.7, q(t, 0, 0.55, 'out')), this.t, { k: 1, al: ring * (1 - q(t, 0.12, 0.55)) }); c.set(r, t / (0.92 * life), P, { rad: rad * s, hgt: hgt * s, r0: 0.25 * s, wd: wd * s, gr: 2, cone: 0.35 }); if (low) e.set(two, t / (1.05 * life), P, { rad: rad * 1.3 * s, hgt: 0.5 * s, r0: 0.4 * s, wd: wd * 0.7 * s, gr: 1, cone: 0.8 }); d.set(two, 'throw', t, m, { shape, n, dir: [0, 1, 0], spr: 0.95, spd: spd * s, grav, r0: 0.3, life, size: size * Math.sqrt(s), drag: 1.8, spin, face: shape === 'spark' || shape === 'straw' ? 1 : face }); if (col) f.set(colr, P, this.t, { r0: 0.42 * s * col, r1: 0.78 * s * col, h: 3.4 * s, k: q(t, 0, 0.22, 'out'), cut: q(t, 0.16, 0.7, 'in2'), rag, airy: 0.35 });
  }
  /* what holds on to somebody until it goes off */
  coil(r, p, g, { h = 1.8, R = 0.95, R1 = 0.6, n = 2, w = 0.085, sp = 6, rag = 0, airy = 0, cut = 0.02, turns = 1, heat = 0 } = {}) { const c = AR(p); this.spiral(r, g, { c: [c[0], 0, c[2]], n, r0: R, r1: R1, y0: 0.05, y1: h, w, sp, turns, rag, airy, cut, heat, gap: 0.05, flat: 0.42, wob: 0.05, rate: 2 }); }
  /* something good for a teammate: a stream that climbs once round them, a sign under their feet, sparks */
  cloak(r, p, t, { two = r, sign = 0, shape = 'spark', n = 22, life = 1.2, R = 0.62, w = 0.06, h = 1.6, size = 0.05, streams = 2, rag = 0, airy = 0 } = {}) {
    const q = Inked.q, P = AR(p), g = q(t, 0, 0.35), o = q(t, life * 0.62, life), on_ = t > 0 && o < 1; for (let i = 0; i < streams; i++) { const f = Inked.helix({ a0: i * Math.PI + 0.6, turns: 1.5, r0: R * 1.1, r1: R * 0.55, y0: 0.02, y1: h, wob: 0.03, c: [P[0], 0, P[2]] }), u = q(t, 0, life * 0.62, 'out'); this.stream(r, f, on_ ? w : 0, { u0: Math.max(0, q(t, life * 0.30, life * 0.95, 'in2')), u1: u, rag, airy, flat: 0.42, ref: Inked.outward(f, [P[0], P[2]]), cut: 0.02 + 0.6 * o }); } const s = this.get('seal'); if (sign && on_) s.set(r, sign, P, R * 1.5, this.t, { k: g, cut: o * 0.9 }); const b = this.get('bits'); if (on_) b.set(two, 'drift', this.t, P, { shape, n, size: size * g * (1 - o), r0: R, y0: 0.1, y1: h * 1.1, life: 1.1, wob: 0.08, al: 1, spin: 3, face: 0 });
  }
  /* threads from one place to many. u: how far they have got */
  threads(r, from, tos, u, w, { arc = 0.7, fade = 0, rag = 0, side = 0.3, airy = 0 } = {}) { tos.forEach((to, i) => { const A = PV(from), B = PV(to), M = A.clone().lerp(B, 0.5).add(V(side * (i % 2 ? 1 : -1), arc, 0)), f = Inked.bez(A, M, B); this.stream(r, f, w, { u0: fade, u1: u, rag, airy, rate: 2 }); }); }
  /* spikes in a ring that come up one after the other */
  spikes(r, p, g, { n = 9, R = 0.8, h = 0.9, w = 0.14, lean = 0.45, clear = 0, heat = 0, off = 0, seed = 1, jit = 0.3, sink = 0, dir = 1 } = {}) { const m = this.get('spk'), P = AR(p), a = Inked.rand(seed * 7 + 3); m.look(r, clear, heat); for (let i = 0; i < n; i++) { const an = i / n * TAU + a() * 0.5 + off, q0 = i / n * 0.45 + a() * 0.1, u = Inked.q(g, q0, q0 + 0.5, 'back'), rr = R * (1 + (a() - 0.5) * jit * 2), H = h * (0.65 + 0.7 * a()); m.put([P[0] + Math.cos(an) * rr, P[1] - 0.05 - sink * H, P[2] + Math.sin(an) * rr], H * u, w * (0.7 + 0.6 * a()), [Math.cos(an) * lean * dir, 1, Math.sin(an) * lean * dir], a()); } }
  /* turned to the lens; turned to look along d */
  cam() { return this.k.turn(this.S.st.cam.quaternion); } to(d) { return new THREE.Quaternion().setFromUnitVectors(V(0, 0, 1), PV(d).clone().normalize()); }
  /* flat pieces that are put one by one. They have numbers of their own */
  plates(i, r, shape) { return this.k.get('plates', 10 + i).look(r, shape); } spk(i, r, clear = 0, heat = 0) { return this.k.get('spk', 10 + i).look(r, clear, heat); }
  /* a box out of six of them: c its middle, s half its width, height and depth */
  box(L, c, s, { yaw = 0, tilt = 0, al = 1, tone = 0.5, heat = 0 } = {}) { const Q = new THREE.Quaternion().setFromEuler(new THREE.Euler(tilt, yaw, tilt * 0.6, 'YXZ')), X = V(1, 0, 0).applyQuaternion(Q), Y = V(0, 1, 0).applyQuaternion(Q), Z = V(0, 0, 1).applyQuaternion(Q), P = PV(c), m = (v, k) => v.clone().multiplyScalar(k); for (const e of [1, -1]) { L.put(P.clone().addScaledVector(Z, s[2] * e), m(X, s[0]), m(Y, s[1]), al, tone, heat); L.put(P.clone().addScaledVector(X, s[0] * e), m(Z, s[2]), m(Y, s[1]), al, tone * 0.55, heat); L.put(P.clone().addScaledVector(Y, s[1] * e), m(X, s[0]), m(Z, s[2]), al, Math.min(1, tone * 1.6), heat); } }
  /* where the lens is, in the box; and a flat stroke that is turned towards it, or lies in a plane of its own (night_ink.js) */
  eye() { return this.k.in(this.S.st.cam.position); }
  brush(r, path, w, o = {}) { const m = this.get('brsh'); m.set(r, path, w, { t: this.t, eye: o.ref ? null : this.eye(), ...o }); }
  sigil(r, kind, p, R, k, o = {}) { this.get('sigl').set(r, kind, p, R, this.t, { k, ...o }); }
  dome(r, kind, p, R, o = {}) { this.get('dome').set(r, kind, p, R, this.t, o); }
  /* the picture itself: gray inside a circle, dark for light, and lines that all run to one point */
  gray(p, R, k) { if (k > 0.01) this.S.st.gry = { p: this.k.out(PV(p)), R: R * this.k.big, k }; } neg(k) { this.S.st.neg = Math.max(this.S.st.neg || 0, k); }
  rays(p, k, col) { if (k < 0.02) return; const L = this.S.st.lines, q = this.k.out(PV(p)).project(this.S.st.cam); L.x = clamp(q.x * 0.5 + 0.5, 0.05, 0.95); L.y = clamp(q.y * 0.5 + 0.5, 0.05, 0.95); L.dx = L.dy = 0; L.k = Math.max(L.k, k); if (col) L.c.set(col); }
  /* a path in the air from A to B */
  arch(A, B, h = 0.7, side = 0) { const a = PV(A), b = PV(B), m = a.clone().lerp(b, 0.5).add(V(side, h, 0)); return Inked.bez(a, m, b); }
}
/* a score is asked with its phrases at hand */
{ const step = Score.step; Score.step = function (S, dt) { if (!S.say) S.say = new Say(S); S.say.start(); return step(S, dt); }; }
/* a move of the fifth rank: a golden sign of their world under whoever makes it, and light that goes up from it */
const gilded_ = (S, P) => { const { q } = Inked, h = P.home(0.02), g = q(S.tw, 0.10, 0.70), o = q(S.ts, 0.55, 1.25); P.sign('gold', FIGHTERS[S.id].world, h, 0.95, g, { cut: o, spin: S.T * 0.6, al: 0.9 }); P.drift('gold', h, g * (1 - o), { n: 34, size: 0.045, r0: 0.75, y0: 0, y1: 2.6, life: 1.1, wob: 0.14, face: 1 }); };
/* all three (or four) moves of somebody become scores: what used to stand here in the older lists is taken away */
const ACTS = {};
const act_ = (id, o) => { SCORES[id] = Object.assign(SCORES[id] || {}, o.score); ACTS[id] = o; };

/* ---- how the figure moves, where running in and striking is not enough ---- */
/* which piece of its own motion a second move uses, if it has none of its own */
const SECOND_CLIP = { brannoch: 'skill', pip: 'sky', saffi: 'skill', jasper: 'call', gaoler: 'strong', hesper: 'sky', orin: 'skill', yew: 'sky', reed: 'skill', tatter: 'call', bryony: 'sky', odile: 'skill', hasp: 'strong', cairn: 'sky', kit: 'strong', juno: 'strong', dray: 'sky', tara: 'sky', rafferty: 'sky', ione: 'skill', tabor: 'sky', maren: 'strong', osric: 'sky', sionna: 'sky', isbrand: 'sky', tamsin: 'skill', isaura: 'sky', nerys: 'sky', lumi: 'quick' };
const clipOf = (a, act) => { const n = mk(act); return act.mv.form ? (a.asset.clips[n] && a.id !== 'kit' ? n : SECOND_CLIP[a.id] || act.key) : act.key; };
/* the time in a clip for a moment of the move: drawn back at ta, landed at th */
const beatOf = c => { const h = c.h && c.h.length ? c.h[0] : (c.n - 1) / c.fps * 0.4; return [c.a !== undefined && c.a > 0 ? c.a : h * 0.6, h, (c.n - 1) / c.fps]; };
/* the way home, the same for all of them: one calm jump, past whoever has been hit */
const homeward_ = (a, act, from, foe) => { const u = clamp((act.t - 0.04) / (act.recover - 0.06)), e = mid(clamp(u / 0.92)); if (u > 0.9) a.loop('idle', 1, 0.24); else a.anim.play('back', a.backAt(u / 0.9), 0.14); a.root.position.copy(from).lerp(a.home, e); if (foe) { const s = a.home.x > foe.home.x + 0.1 ? 1 : a.home.x < foe.home.x - 0.1 ? -1 : (a.side ? 1 : -1), d = foe.home.clone().sub(a.home), n = V(-d.z, 0, d.x).normalize(), past = from.clone().sub(foe.home).dot(d) > 0 ? 1.4 : 0; a.root.position.addScaledVector(n, s * past * Math.sin(Math.PI * clamp(e * 1.05)) * (n.x * s > 0 ? 1 : -1)); } a.lift = 0.30 * Math.sin(e * Math.PI); if (u > 0.9 && !a.landed) { a.landed = 1; a.view.fx.dust(a.home, 4); } };
/* a leap: crouch, a high arc, and the blow at the bottom of it. Then a slide back to where it can be watched from */
function leap_({ high = 1.3, crouch = 0.35, back = 1.7, far = 1, turn = 0 } = {}) { return (a, act, foe) => {
  const r = a.root, H = act.mv.hits[0], hold = act.mv.hold || 0.7, t = act.t, n = clipOf(a, act), c = a.asset.clips[n], [ta, th, L] = beatOf(c), goal = a.goalP || (a.goalP = a.spotBy(foe)), dir = a.home.clone().sub(foe.home).setY(0).normalize(), start = a.home.clone().addScaledVector(dir, crouch), end = goal.clone().addScaledVector(dir, back * 0.55); a.lift = 0; a.run = 0;
  if (act.phase === 'wind') { const p = clamp(t / act.wind); a.tenseGoal = p; if (a.anim.has('call') && p < 0.45) a.gather(t, act.wind); else a.anim.play(n, ta * easeOut(clamp((p - (a.anim.has('call') ? 0.4 : 0)) / 0.6)), 0.22); r.position.copy(a.home).lerp(start, mid(clamp(p * 1.4))); a.landed = 0; return; }
  if (act.phase === 'strike') {
    if (t < H) { const u = clamp(t / (H * 0.96)), e = u < 0.5 ? mix(0, 0.5, easeOut(u * 2)) : mix(0.5, 1, Math.pow((u - 0.5) * 2, 1.25)); r.position.copy(start).lerp(goal, e); a.lift = high * Math.pow(Math.sin(Math.PI * Math.pow(u, 0.85)), 0.8); a.anim.play(n, u < 0.62 ? ta : mix(ta, th, Math.pow((u - 0.62) / 0.38, 1.5)), 0.16); a.tenseGoal = 1; if (turn) r.rotation.y += turn * TAU * mid(u); return; }
    const g = t - H; if (g < 0.22) { r.position.copy(goal); a.anim.play(n, th + g * 0.8, 0.08); if (!a.landed) { a.landed = 1; a.view.fx.dust(goal, 6); } return; } const u = clamp((g - 0.22) / 0.5); r.position.copy(goal).lerp(end, mid(u)); if (u < 0.92) a.anim.play('back', a.backAt(u / 0.92) * 0.98, 0.14); else a.gather(g, 0.8); a.lift = 0.16 * Math.sin(Math.PI * u); a.tenseGoal = 0.5; a.landed = 0; return;
  }
  homeward_(a, act, end, null);
}; }

/* gone from here and there at the same moment: behind whoever is going to be hit */
function vanish_({ x = 0.30, z = 1.20, come = 0.26 } = {}) { return (a, act, foe) => {
  const r = a.root, H = act.mv.hits[0], t = act.t, n = clipOf(a, act), [ta, th, L] = beatOf(a.asset.clips[n]), y = angle(a.home, foe.home), c = Math.cos(y), s = Math.sin(y), P = V(foe.home.x + x * c + z * s, 0, foe.home.z - x * s + z * c); a.lift = 0; a.run = 0;
  if (act.phase === 'wind') { const p = clamp(t / act.wind); a.anim.play(n, ta * 0.85 * easeOut(p), 0.18); r.position.lerp(a.home, 1 - Math.exp(-a.dt * 10)); a.veiled = p > 0.965; a.tenseGoal = p; return; }
  if (act.phase === 'strike') { a.goalP = P; const b = H - come; r.position.copy(P); if (t < b) { a.veiled = true; a.anim.play(n, ta, 0.01); return; } a.veiled = false; const u = (t - b) / come; a.anim.play(n, u < 1 ? mix(ta, th, u * u) : Math.min(L, th + (t - H) * 0.85), 0.05); return; }
  const u = act.t / act.recover; if (u < 0.30) { a.veiled = u > 0.26; } else if (u < 0.55) { a.veiled = true; a.goalP = null; r.position.copy(P).lerp(a.home, mid((u - 0.30) / 0.25)); r.rotation.y = a.yaw; } else { a.veiled = false; a.goalP = a.home.clone().add(V(0, 0, a.side ? -1 : 1)); r.position.copy(a.home); a.loop('idle', 1, 0.01); }
}; }
/* straight through: from home to the rival and out on the other side in one line */
function through_({ over = 1.7, from = 0.30, lift = 0, spin = 0, wait = 0.5 } = {}) { return (a, act, foe) => {
  const r = a.root, H = act.mv.hits[0], t = act.t, n = clipOf(a, act), [ta, th, L] = beatOf(a.asset.clips[n]), d = foe.home.clone().sub(a.home).setY(0).normalize(), s = V(-d.z, 0, d.x).multiplyScalar(0.34), A = a.home.clone().addScaledVector(d, -0.35), M = foe.home.clone().addScaledVector(d, -0.75).add(s), B = foe.home.clone().addScaledVector(d, over).add(s); a.lift = 0; a.run = 0;
  if (act.phase === 'wind') { const p = clamp(t / act.wind); a.anim.play(n, ta * easeOut(clamp(p * 1.1)), 0.2); r.position.copy(a.home).lerp(A, mid(p)); a.lift = lift * mid(clamp((p - 0.5) / 0.5)); a.tenseGoal = p; return; }
  if (act.phase === 'strike') { const go = H * from; if (t < go) { a.anim.play(n, ta, 0.1); r.position.copy(A); a.lift = lift; a.tenseGoal = 1; return; } if (t < H) { const u = (t - go) / (H - go); a.anim.play(n, mix(ta, th, u), 0.05); r.position.copy(A).lerp(M, u * u * (1.6 - 0.6 * u)); a.lift = lift * (1 - u) + 0.05; if (spin) r.rotation.y += spin * TAU * u; return; } const v = clamp((t - H) / 0.30); r.position.copy(M).lerp(B, easeOut(v)); a.anim.play(n, Math.min(L, th + (t - H) * wait), 0.05); a.lift = 0.05 * (1 - v); a.landed = 0; return; }
  const u = clamp((act.t - 0.05) / (act.recover - 0.06)), e = mid(clamp(u / 0.92)), k = a.home.x > foe.home.x + 0.1 ? 1 : a.home.x < foe.home.x - 0.1 ? -1 : (a.side ? 1 : -1); if (u > 0.9) a.loop('idle', 1, 0.24); else a.anim.play('back', a.backAt(u / 0.9), 0.14); r.position.copy(B).lerp(a.home, e).add(V(-d.z, 0, d.x).multiplyScalar(k * (Math.sign(-d.z) || 1) * 1.3 * Math.sin(Math.PI * clamp(e * 1.1)))); a.lift = 0.32 * Math.sin(e * Math.PI); if (u > 0.9 && !a.landed) { a.landed = 1; a.view.fx.dust(a.home, 4); }
}; }
/* somebody who leaves the ground and stays there while the rest happens */
function rise_({ high = 0.5, at = 0.35 } = {}) { return (a, act) => { const n = clipOf(a, act), [ta, th, L] = beatOf(a.asset.clips[n]), T = act.phase === 'wind' ? act.t : act.phase === 'strike' ? act.wind + act.t : act.wind + act.strike + act.t, end = act.wind + act.strike + act.recover, p = clamp(act.t / act.wind); a.root.position.lerp(a.home, 1 - Math.exp(-a.dt * 10)); a.lift = high * (act.phase === 'wind' ? mid(clamp((p - at) / (1 - at))) : act.phase === 'recover' ? 1 - mid(clamp(act.t / (act.recover * 0.8))) : 1) + 0.03 * Math.sin(T * 3); if (act.phase === 'wind') { a.tenseGoal = p; if (a.anim.has('call') && p < 0.4) a.gather(act.t, act.wind); else a.anim.play(n, mix(0, th, Math.pow(clamp((p - (a.anim.has('call') ? 0.35 : 0)) / 0.65), 1.2)), 0.22); return; } if (T > end - 0.3) a.loop('idle', 1, 0.3); else a.anim.play(n, Math.min(L, th + (T - act.wind) * 0.8), 0.12); }; }
