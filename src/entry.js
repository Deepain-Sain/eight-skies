/* ------------------------------------------------------------------
   Coming on stage. Whoever takes a place on the start screen, under
   Agents, in the team or in a fight comes there in their own way, and
   every way is made of the same few things, so that none of them jerks:
   something carries them, along one line without corners; they look
   round to the front while they are still moving; they come down with
   soft knees; and only then do they stand the way they always stand.
     ENTRY[id]   T: how long it takes. In all that follows u goes from 0 to 1 in that time
       way(u, e)   [how far along 0-1, how far to the side, how high]      turn, far: how much of the angle and the distance is theirs
       face(u, e)  0 they look where they are going, 1 they look to the front      spin, lean: turns of their own
       wide, run   how much room they need; how far what carried them goes on, and in which lane
       show        from when to when they become visible, in the light of edge      keys: what the body does, [u, pose]
       stand       from when on they just stand      land: when they touch the floor      draw(P, e): what can be seen of it
     a.enter()   in they come      a.settle()   they are there, at once
------------------------------------------------------------------- */
const ENTRY = {};
const Come = (() => {
  const { q, on } = Inked, S_ = x => { x = clamp(x); return x * x * (3 - 2 * x); }, up = [0, 1, 0];
  /* seconds since u was passed; seconds since it began */ const past = (e, u) => (e.g < 1 ? (e.g - u) * e.T : (1 - u) * e.T + e.s), tm = e => (e.g < 1 ? e.g * e.T : e.T + e.s);
  /* a place: so far along the line, so far to the side, so high. And a direction */ const at = (e, s, x = 0, y = 0) => [e.a[0] + e.n[0] * e.l * s + e.x[0] * x, y, e.a[2] + e.n[2] * e.l * s + e.x[2] * x], vec = (e, n, x, y = 0) => V(e.n[0] * n + e.x[0] * x, y, e.n[2] * n + e.x[2] * x);
  /* fast, and then slower and slower, until it stands at a */ const slow = (u, a = 0.8, p = 2.4) => 1 - Math.pow(1 - clamp(u / a), p);
  /* one line without corners through [[u, value], ...]: it comes in moving and ends at rest */
  const line = (K, m0 = 1.15) => { const n = K.length, x = K.map(k => k[0]), y = K.map(k => k[1]), m = new Array(n).fill(0); for (let i = 1; i < n - 1; i++) { const a = (y[i] - y[i - 1]) / (x[i] - x[i - 1]), b = (y[i + 1] - y[i]) / (x[i + 1] - x[i]); if (a * b > 0) m[i] = 2 * a * b / (a + b); } m[0] = (y[1] - y[0]) / (x[1] - x[0]) * m0; return u => { if (u <= x[0]) return y[0]; if (u >= x[n - 1]) return y[n - 1]; let i = 0; while (i < n - 2 && u > x[i + 1]) i++; const h = x[i + 1] - x[i], t = (u - x[i]) / h, t2 = t * t, t3 = t2 * t; return y[i] * (2 * t3 - 3 * t2 + 1) + m[i] * h * (t3 - 2 * t2 + t) + y[i + 1] * (3 * t2 - 2 * t3) + m[i + 1] * h * (t3 - t2); }; };
  /* the same pose, seen in a mirror */
  const flip = K => { const o = {}, x = { rh: 'lh', lh: 'rh', re: 'le', le: 're', rw: 'lw', lw: 'rw', rf: 'lf', lf: 'rf', rt: 'lt', lt: 'rt' }; for (const c in K) { const w = K[c]; if (x[c]) o[x[c]] = Array.isArray(w) ? [-w[0], w[1], w[2]] : w; else if (c === 'hip') o[c] = [-w[0], w[1], w[2]]; else if (c === 'sh') o[c] = [w[1], w[0]]; else if (Array.isArray(w)) o[c] = [w[0], -w[1], -w[2]]; else o[c] = w; } return o; };
  /* where somebody is, how they stand, and how much of them there is. W is their entrance */
  const go = function (a, u, e) {
    const W = this, E = a.entry, p = W.way(u, e), k = W.face ? W.face(u, e) : q(u, 0.38, 0.80), d = Math.atan2(Math.sin(a.yaw - E.y), Math.cos(a.yaw - E.y)); a.onWay(e, p[0], (p[1] || 0) * a.big); a.lift = (p[2] || 0) * a.big; a.turnTo = E.y + d * k + (W.spin ? W.spin(u, e) : 0); if (W.lean) a.over(...W.lean(u, e));
    const s = q(u, ...(W.show || [0, 0.14]), 'lin'); a.veiled = s <= 0.01; a.uni.uFade.value = s >= 1 ? 0 : 1.06 * (1 - s); const n = W.mirror && e.side < 0 ? 'm1' : 'n1'; if (u < W.stand && a.anim.has(n)) a.anim.play(n, u * a.anim.len(n), 0.10); else a.loop('idle', 1, W.fade || 0.55);
    if (!E.down && u >= W.land) { E.down = 1; if (E.loud && Sound.ctx) Sound.fx(a.world, 0.5); }
  };
  /* from y0, at the speed v0, to y1, and there it stands. In between no jolt */
  const join = (u, u0, u1, y0, v0, y1) => { const h = u1 - u0, t = clamp((u - u0) / h), t2 = t * t, t3 = t2 * t; return y0 * (2 * t3 - 3 * t2 + 1) + v0 * h * (t3 - 2 * t2 + t) + y1 * (3 * t2 - 2 * t3); };
  return { q, on, S_, up, past, tm, at, vec, slow, line, join, flip, go };
})();
const entry_ = (id, o) => { const W = ENTRY[id] = o; if (!W.way) return; W.soft = 1; W.go = Come.go; W.land = W.land || 0.78; W.stand = W.stand || 0.86; const T = W.T, L = f => (W.keys || [[0, {}]]).map(([u, K]) => [u * T, f ? f(K) : K]), how = { soft: 1, ...(W.how || {}) }; W.poses = { n1: [L(), { ...how }] }; if (W.mirror) W.poses.m1 = [L(Come.flip), { ...how }]; };
/* what they do once they have stood there for a moment. Who would jump for joy after a fight does something smaller here */
const BOW = { kit: 'habit', sionna: 'habit', brannoch: 'habit', cairn: 'habit', pip: 'habit', saffi: 'habit', dray: 'habit' }, bow_ = a => { const n = BOW[a.id] && a.anim.has(BOW[a.id]) ? BOW[a.id] : a.anim.has('win') ? 'win' : 'skill'; a.pose = { name: n, t: -0.30, fade: 0.38 }; };

/* ---- in they come ---- */
{
  const FAR = 3.0, wayOf = id => ENTRY[id] || WAYS[id];
  /* from which side: the angle that is theirs, or the nearest to it at which nobody stands in the way of them and of what carries them (wide), nor of what goes on without them (run: how far) */
  const free_ = (a, W, turn, L) => {
    const O = a.view.actors.filter(o => o && o !== a && !(o.u && o.u.ko) && !o.gone).map(o => o.home); if (!O.length || !turn) return turn; const H = a.home, sd = Math.sign(turn), e = { l: L / a.big, side: sd, T: W.T, g: 0, s: -1 }, P = []; for (let i = 1; i < 18; i++) { const p = W.way(i / 20, e); if (p[2] < 1.75) P.push(p); } for (let d = 0.4; d <= (W.run || 0); d += 0.4) P.push([1 + d / e.l, (W.lane || 0) * sd, 0]); let best = turn, most = -1;
    for (const d of [0, 0.12, -0.12, 0.24, -0.24, 0.36, -0.36, 0.48, -0.48, 0.60, -0.60, 0.72]) { const t = turn + d * sd; if (Math.abs(t) > 1.5) continue; const y = a.yaw + t, nx = Math.sin(y), nz = Math.cos(y); let m = 9; for (const p of P) { const b = (p[0] - 1) * L, c = p[1] * a.big, x = H.x + nx * b + nz * c, z = H.z + nz * b - nx * c; for (const o of O) m = Math.min(m, Math.hypot(x - o.x, z - o.z)); } if (m >= (W.wide || 0.55)) return t; if (m > most + 0.02) { most = m; best = t; } } return best;
  };
  Object.assign(Actor.prototype, {
    /* far: from how far away, turn: at what angle to where they look, wait: how long nobody is there yet, quick: less of its time, where there is no more, then: what they do once they stand */
    enter({ far = FAR, turn = 0.8, wait = 0.12, quick = 1, then = null, loud = 1 } = {}) {
      this.settle(); const W = wayOf(this.id); if (!W) return false; const own = !!W.way, L = far * (W.far || 1) * Math.max(1, 0.5 + 0.5 * this.big), y = this.yaw + (own ? free_(this, W, turn * (W.turn === undefined ? 1 : W.turn), L) : turn), N = V(Math.sin(y), 0, Math.cos(y)), sec = (ENTRY[this.id] ? W.T : Math.max(0.95, W.T * 1.35)) * (own ? quick : 1);
      const act = { entry: 1, key: 'quick', t: 0, phase: 'strike', wind: 0, strike: 9, recover: 1, mv: { key: 'quick', style: 'melee', hits: [sec] } }; this.track = { act, A: this.home.clone().addScaledVector(N, -L), B: this.home.clone(), l: L / this.big, T: sec, TB: 1, g: 0, s: -1, b: 0, side: turn < 0 ? -1 : 1, N, X: V(N.z, 0, -N.x) };
      this.entry = { t: -Math.max(0.05, wait), T: sec, W, act, then, loud, y }; this.pose = null; this.hop = 0; this.veiled = true; this.root.position.copy(this.track.A); this.root.rotation.y = y; this.stp = 0; this.landed = 0; if (own) { this.uni.uFade.value = 1.06; this.uni.uEdge.value.set(...tint(W.edge || this.id, 3)).multiplyScalar(2.6); } return true;
    },
    /* one step of it. Gives back where they look while they move */
    entering(dt, yaw) {
      const E = this.entry, e = this.track, W = E.W, r = this.root; E.t += dt; this.yawNow = E.y; this.lift = 0; this.run = 0; this.tumble = this.cart = 0; this.turnTo = undefined; if (e.act !== E.act) { this.entry = null; this.veiled = false; return yaw; }
      if (E.t < 0) { this.veiled = true; r.position.copy(e.A); const n = W.mirror && e.side < 0 ? 'm1' : 'n1'; if (W.way && this.anim.has(n)) this.anim.play(n, 0, 0.01); else this.loop('idle', 1, 0.01); return E.y; }
      if (!E.on) { E.on = 1; this.veiled = false; this.view.entryDraw(this, E, e); if (E.loud && Sound.ctx) Sound.fx(E.loud > 1 ? 'dash' : 'sweep', 0.4); }
      if (E.t < E.T) { e.g = E.t / E.T; E.act.t = E.t; W.go(this, e.g, e); if (!W.way && this.turnTo === undefined) { const d = Math.atan2(Math.sin(this.yaw - E.y), Math.cos(this.yaw - E.y)); this.turnTo = E.y + d * Inked.q(e.g, 0.60, 1); } /* they look round before they are there, not after */ return E.y; }
      e.g = 1; e.s = E.t - E.T; this.settle(); return yaw;
    },
    settle() {
      const E = this.entry; if (!E) return; this.entry = null; this.veiled = false; this.lift = 0; this.tumble = this.cart = 0; this.turnTo = undefined; this.spin = 0; if (E.W.way) { this.uni.uFade.value = 0; this.uni.uEdge.value.set(6, 2.6, 0.8); } const r = this.root; r.rotation.x = r.rotation.z = 0; r.position.copy(this.home); if (this.track && this.track.act === E.act) { this.track.g = 1; this.track.s = Math.max(0, this.track.s); }
      if (E.on) { this.loop('idle', 1, 0.34); if (!E.W.soft) this.view.fx.dust(this.home, 4); if (E.loud && Sound.ctx && !E.down) Sound.fx(this.world, 0.55); } if (E.then) E.then(this);
    },
  });
  /* the drawing goes on for a moment after they have arrived */
  const stage_ = (v, a, act, T, k) => ({ id: a.id, me: a, foe: null, foes: [], team: [a], fx: v.fx, st: v.stage, view: v, act, key: 'quick', W: 0.01, H: T, end: T + 1.7, T: 0, m: {}, did: {}, k, tw: 1, ts: 0, th: -1, tb: -1, lv: 0 });
  const drawn_ = (S, W, e) => { const k = S.k, a = k.in(e.A), b = k.in(e.B), d = V(b.x - a.x, 0, b.z - a.z), l = d.length() || 1, m = k.in(S.me.root.position); d.divideScalar(l); W.draw(S.say, { g: e.g, s: e.s, b: 0, bend: 0, T: e.T, TB: 1, side: e.side, a: [a.x, 0, a.z], l, n: [d.x, 0, d.z], x: [d.z, 0, -d.x], me: [m.x, m.y, m.z] }); };
  View.prototype.entryDraw = function (a, E, e) {
    const fx = this.fx, W = E.W; if (!W.draw) return; const k = keepsake(fx), S = stage_(this, a, E.act, E.T, k), P = S.say = new Say(S), from = e.A.clone(); let was = 0;
    fx.run(E.T + 1.6, (u, t) => { if (!k.used) return; const dt = t - was; was = t; if (e.g >= 1 || !a.entry || a.entry !== E) { e.g = 1; e.s = Math.max(0, e.s) + (a.entry === E ? 0 : dt); } S.T = t; S.ts = t; S.th = t - E.T; S.tb = t - E.T - 1; if (a.track !== e && e.s > 1.2) { k.o.visible = false; return; } k.place(from, E.y, a.big); k.begin(t + 1); P.start(); drawn_(S, W, e); k.end(); }, () => letGo(fx, k));
  };
  /* the fight is won, and something comes down on them: keys on the one, feathers on the other */
  const rain_ = id => { const T = TRAIL[id], G = HABIT[id] && HABIT[id].grain, I = INKS[id] || ['light', 'light']; return T ? [T[0], T[1], T[2] * 0.85] : G ? [I[0], G[0], G[1] * 1.3] : [I[0], 'spark', 0.06]; };
  View.prototype.rejoice = function (who, at, F) {
    if (!who.length) return; const fx = this.fx, k = keepsake(fx), S = stage_(this, who[0], { entry: 1, key: 'quick', mv: { key: 'quick', hits: [1] } }, 1, k), P = S.say = new Say(S), { on } = Inked, T = 7;
    fx.run(T, (u, t) => { if (!k.used) return; S.T = S.ts = t; k.place(at, F > 0 ? 0 : Math.PI, 1); k.begin(t + 1); P.start(); who.forEach((a, i) => { const [r, shape, size] = rain_(a.id), p = k.in(a.home), g = on(t, 0.15 + 0.35 * i, T - 0.1, 0.9, 1.6); P.drift(r, [p.x, 0, p.z], g, { how: 'rain', shape, n: 44, r0: 1.35, y0: 4.4, spd: 1.25, dir: [0, -1, 0], size: size * 1.1, spin: 2.5, wob: 0.5 }); P.glow(r, [p.x, 0.9, p.z - 0.6], 1.6, 0.25 * g); }); k.end(); }, () => letGo(fx, k));
  };
  /* everything their entrance is drawn with goes to the graphics card beforehand. Is it all there? (ahead: somebody waits for just this) */
  View.prototype.entryReady = function (id, me, ahead) { const g = this.entering(id, me, ahead); for (;;) { const r = g.next(); if (r.done) return r.value; } };
  /* the same in six steps, for whoever has time for one step with every picture */
  View.prototype.entering = function* (id, me = this.actors.find(a => a), ahead = false) {
    const W = wayOf(id), st = this.stage, w = st.works, seen = 'in ' + id; if (!W || !W.draw || !me || w.open || st.lost || w.warmed.has(seen)) return true; const fx = this.fx, k = keepsake(fx), mine = k.used, act = { entry: 1, key: 'quick', mv: { key: 'quick', style: 'melee', hits: [1] } }, S = stage_(this, me, act, 1, k); S.id = id; const P = S.say = new Say(S), e = { A: me.home.clone().add(V(0, 0, -3)), B: me.home.clone(), T: 1, side: 1, g: 0, s: -1 }; let all = true;
    try { for (const [g, s] of [[0.12, -1], [0.45, -1], [0.75, -1], [1, 0.05], [1, 0.4]]) { e.g = g; e.s = s; S.T = S.ts = Math.min(1, g) + Math.max(0, s); k.place(e.A, 0, 1); k.begin(S.T + 1); P.start(); drawn_(S, W, e); k.end(); k.o.visible = false; yield; if (k.used !== mine) return false; /* the field was cleared meanwhile, and the box is somebody else's */ } for (const x of k.all) x.o.traverse(m => { if (m.isMesh && m.material && !w.ready(m, st.scene, ahead)) all = false; }); } catch (x) { /* then it shows a little later */ }
    k.o.visible = false; letGo(fx, k); if (all) w.warmed.add(seen); return all;
  };
}
