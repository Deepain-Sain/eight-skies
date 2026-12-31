/* ------------------------------------------------------------------
   Kiln: Brannoch works in slag, Pip in marbles, Saffi in powder and
   Jasper in soot. What each of their moves looks like, moment by
   moment (see phrases.js).
------------------------------------------------------------------- */
{ const { q, on, helix, bez, rand } = Inked, up = [0, 1, 0];

/* ============================== Brannoch ============================== */
act_('brannoch', { cam: { strong: ['vault', {}] }, score: {
  /* embers run into the head of the hammer, and all of them come out again */
  quick: { at: 'foe', tail: 1.0, draw(S, k, P) {
    const { H, hold, th, tb } = S, h = P.tip(), c = P.foe(0.55), hot = P.w(0.15, 0.95) * (1 - P.g(H, H + 0.25));
    P.into('lava', h, P.w(0.05, 0.9) * (1 - P.g(0, 0.12)), { R: 1.2, n: 46 }); P.orb('lava', h, 0.15 * hot, { heat: 0.5 * hot }); P.dash('lava', 0, H * 0.85, { w: 0.11, rag: 0.7 }); P.swing('lava', H - 0.24, H + 0.06, { over: 0.40, inn: 0.25, fade: 0.32 });
    P.hit('lava', V(c.x, c.y, c.z - 0.25), th, { two: 'gold', ax: [0, 0.7, 1], dir: [0, 0.5, 0.8] }); P.coil('lava', P.foe(0), on(th, 0, hold + 0.12, 0.1, 0.16), { rag: 0.85, n: 3, w: 0.11, h: 1.5, R: 0.75, R1: 0.30, turns: 0.7 }); P.boom('lava', P.foe(0), tb, { s: 0.78, two: 'gold' }); P.rocks('lava', 'throw', tb, [c.x, 0.7, c.z], { n: 14, size: 0.09, spd: 4.5, hot: 1.2 });
  } },
  /* the floor under him opens, the metal climbs into the hammer, and then he is in the air */
  strong: { at: 'foe', tail: 1.5, body: leap_({ high: 1.35, lean: 1 }), draw(S, k, P) {
    const { H, hold, th, tb, tw, ts } = S, h = P.tip(), me = P.home(), f = P.foe(0), hot = P.w(0.2, 0.95) * (1 - P.g(H + 0.1, H + hold));
    P.sign('lava', 'crack', me, 1.9, P.w(0.05, 0.7), { heat: 0.5 * P.w(0.5, 1), cut: P.g(0.1, 0.9), al: 1 }); P.spiral('lava', P.w(0.12, 0.5), { c: me, n: 4, r0: 1.35, r1: 0.35, y0: 0.05, y1: 1.6, w: 0.11, sp: 1.8, turns: 0.8, cut: 0.02 + P.g(0, 0.35), rate: 1.4 }); P.rocks('soot', 'swirl', S.T, [me.x, 0.1, me.z], { n: 16, size: 0.09 * P.w(0.2, 0.6) * (1 - P.g(0.05, 0.4)), r0: 1.5, r1: 1.0, y0: 0, y1: 2.2, turns: 0.4, spd: 0.8, life: 1.6, hot: 1.4 });
    P.orb('lava', h, 0.30 * hot * (1 + 0.06 * Math.sin(S.T * 22)), { heat: 0.85 * P.w(0.6, 1) }); P.star('gold', h, 0.6 * on(ts, -0.14, 0.12, 0.12, 0.12), 1);
    /* over, and down */ P.dash('lava', 0, H, { bone: 'pelvis', w: 0.16, rag: 0.75, n: 3, curl: 0.2 }); P.swing('lava', H - 0.32, H + 0.05, { over: 0.65, inn: 0.1, fade: 0.4, fat: 1.05 }); P.swing('gold', H - 0.26, H + 0.05, { over: 0.45, inn: 0.62, fade: 0.28, seed: 9 });
    P.hit('lava', [f.x, 0.55, f.z - 0.2], th, { s: 1.25, two: 'gold', jets: 1, ax: up, rad: 1.8, hgt: 1.5, seed: 6 }); P.sign('lava', 'crack', f, 2.9, P.h(0, 0.4, 'out'), { heat: 0.35 + 0.5 * P.h(hold * 0.4, hold), cut: P.b(0.5, 1.4), spin: 1 });
    /* the slag holds on: it climbs him, and lumps of it turn round him, closer and closer */
    P.coil('lava', f, on(th, 0.02, hold + 0.08, 0.2, 0.1), { n: 4, w: 0.13, h: 1.8, R: mix(1.35, 0.7, P.h(0, hold)), R1: 0.45, sp: 5 }); P.rocks('lava', 'swirl', S.T, [f.x, 0.1, f.z], { n: 20, size: 0.13 * on(th, 0.05, hold + 0.02, 0.2, 0.05), r0: mix(1.7, 0.8, P.h(0, hold)), r1: 0.7, y0: 0, y1: 2.0, turns: 0.8, spd: 1.3, life: 1.0, hot: 1.6 });
    P.boom('lava', f, tb, { s: 1.35, two: 'gold', col: 1, n: 80, seed: 11 }); P.rocks('soot', 'throw', tb, [f.x, 0.5, f.z], { n: 26, size: 0.17, spd: 6.5, hot: 1.5 }); P.puff(tb / 1.4, [f.x, 0.1, f.z], { R: 2.6, size: 0.42, flat_: 1, up: 0.3, lo: [0.09, 0.05, 0.06], md: [0.30, 0.14, 0.12], hi: [0.95, 0.55, 0.30], gl: 0.5 });
  } },
  /* one blow on his own chest, and the furnace in there is wide open */
  skill: { tail: 1.0, draw(S, k, P) {
    const { tb, ts, T: t } = S, c = P.at(0.66), g = P.w(0.05, 0.7), o = 1 - P.b(0, 0.5); P.sign('lava', 'kiln', [0, 0, 0], 1.7, P.w(0.05, 0.75), { cut: P.b(0.05, 0.7) });
    for (let i = 0; i < 5; i++) { const a = i / 5 * TAU + 0.4, f = bez([Math.cos(a) * 2.1, 0.05, Math.sin(a) * 2.1], [Math.cos(a + 0.7) * 1.6, 0.9, Math.sin(a + 0.7) * 1.6], [Math.cos(a + 1.2) * 0.7, 1.5, Math.sin(a + 1.2) * 0.7], AR(c)); P.stream('lava', f, 0.10, { u0: P.g(-0.1, 0.12, 'in2'), u1: P.w(0.08 + i * 0.05, 0.7 + i * 0.05), rag: 0.5, rate: 3 }); }
    P.col('lava', [0, 0, 0], { r0: 0.95, r1: 0.55, h: 3.0, k: P.g(-0.02, 0.2, 'out'), cut: P.g(0.25, 0.75, 'in2'), rag: 1, airy: 0.4, sp: 2 }); P.jets('lava', P.g(0, 0.85, 'lin') * 1.04, [0, 0, 0], { rad: 1.9, hgt: 1.5, r0: 0.4, wd: 0.13, gr: 1.5 }); P.star('gold', c, 0.6 * on(ts, -0.03, 0.3, 0.04, 0.26), 1); P.glow('lava', c, 1.3, 0.55 * g * o);
    /* it stays on his shoulders */ for (let i = 0; i < 6; i++) { const s = (i - 2.5) / 2.5, a = P.k.pt(S.me, 'spine_03', [0.26 * s, 0.12, -0.10]), z = a.clone().add(V(0.35 * s + 0.12 * Math.sin(t * 3 + i), 0.75 - 0.25 * s * s + 0.06 * Math.sin(t * 5 + i * 2), -0.35)); P.stream('lava', bez(a, a.clone().add(V(0.1 * s, 0.2, -0.3)), z), 0.12 * P.g(0.02, 0.3) * o, { rag: 0.95, rate: 3 }); }
    P.drift('gold', [0, 0, 0], g * o, { n: 40, size: 0.05, r0: 0.9, y1: 2.6, life: 1.1 }); P.throw_('gold', c, ts, { n: 50, spd: 5, size: 0.06, face: 1 });
  } },
  /* two iron doors stand up in front of him. He pulls them open, and what is behind them comes out */
  strong2: { tail: 1.4, draw(S, k, P) {
    const { H, hold, th, tb, ts, T: t } = S, g = P.w(0.05, 0.42, 'back'), op = P.w(0.66, 1.0, 'io'), gone = P.g(H + 0.05, H + 0.5, 'in2'), z = 1.0, W = 0.92, Hh = 2.6 * g * (1 - gone), D = P.plates(0, 'soot', 'slab'), IR = P.plates(1, 'lava', 'slab'); P.sign('soot', 'crack', [0, 0, z], 1.8, P.w(0, 0.5), { cut: P.b(0, 0.6) }); P.col('lava', [0, 0, z - 0.05], { r0: 0.50, r1: 0.80, h: 2.7, k: op, cut: gone, rag: 1, airy: 0.2, sp: 2.2 });
    for (const s of [-1, 1]) { const a = op * 2.0, w = W * 0.5, X = V(-s * Math.cos(a) * w, 0, Math.sin(a) * w), hinge = V(s * W, Hh / 2, z), m = hinge.clone().add(X), n = V(-X.z, 0, X.x).normalize().multiplyScalar(0.022); if (Hh > 0.05) { D.put(m, X, [0, Hh * 0.48, 0], 1, 0.35 + 0.15 * s, 0); for (const e of [-1, 1]) for (const y of [0.26, -0.02, -0.30]) IR.put(m.clone().add(V(0, Hh * y, 0)).addScaledVector(n, e), X.clone().multiplyScalar(0.80), [0, 0.045, 0], 1, 0.5, 0.25 * op); } }
    const F = [[-W, 0, z], [-W, Hh, z], [W, Hh, z], [W, 0, z]], way = s => { const u = clamp(s) * 3, i = Math.min(2, Math.floor(u)), f = u - i; return [mix(F[i][0], F[i + 1][0], f), mix(F[i][1], F[i + 1][1], f), z]; }; P.cord('soot', way, Hh > 0.05 ? 0.12 : 0, 1, { kind: 'iron', taper: 0, len: 6, heat: 0.10 * op });
    P.star('gold', [0, 1.4, z + 0.2], 0.8 * on(ts, -0.1, 0.25, 0.08, 0.25), 1); P.throw_('gold', [0, 1.2, z + 0.3], ts + 0.05, { n: 80, dir: [0, 0.25, 1], spr: 0.35, spd: 9, grav: 2, size: 0.07, face: 1, life: 1.2 });
    /* a river of it for each of them */
    P.every((f, i) => { for (let j = 0; j < 2; j++) { const s = j ? 1 : -1, w = bez([0.35 * s, 1.0 + 0.4 * j, z + 0.2], [0.9 * s, 1.5 - 0.7 * j, f.z * 0.35], [f.x + 0.8 * s, 0.35 + 0.5 * j, f.z * 0.7], [f.x, 0.8, f.z]); P.stream('lava', w, 0.30 - 0.08 * j, { u0: P.g(H * 0.55, H + 0.35, 'in2'), u1: P.g(-0.05 + 0.03 * i, H * 0.95 + 0.02 * i, 'in2'), rag: 0.85, rate: 4 }); }
      P.hit('lava', [f.x, 0.9, f.z], th - 0.03 * i, { s: 0.85, two: 'gold', n: 26, seed: 3 + i }); P.coil('lava', f, on(th, 0.05 + 0.03 * i, hold + 0.05, 0.15, 0.1), { rag: 0.9, n: 3, w: 0.13, h: 1.7, R: 0.8, R1: 0.35 }); P.boom('lava', f, tb - 0.05 * i, { s: 0.95, two: 'gold', n: 40, col: 0.8, seed: 5 + i, low: 0 }); });
  } },
} });

/* ============================== Pip ============================== */
act_('pip', { score: {
  /* a marble that bounces once */
  quick: { at: 'foe', tail: 1.0, draw(S, k, P) {
    const { H, hold, th, tb, ts } = S, h = P.hand(0), c = P.foe(0.5), A = S.m.a || (ts >= 0 ? (S.m.a = h.clone()) : h), mid_ = V(mix(A.x, c.x, 0.58), 0.10, mix(A.z, c.z, 0.58)), W = s => { const u = clamp(s); return u < 0.6 ? bez(A, V(mix(A.x, mid_.x, 0.5), 1.9, mix(A.z, mid_.z, 0.5)), mid_)(u / 0.6) : bez(mid_, V(mix(mid_.x, c.x, 0.5), 1.5, mix(mid_.z, c.z, 0.5)), c)((u - 0.6) / 0.4); }, u = P.g(0, H, 'lin'), b = ts - H * 0.6;
    P.into('lamp', h, P.w(0.05, 0.8) * (1 - P.g(0, 0.1)), { R: 0.8, n: 34, y: 0.4 }); P.orb('lava', ts < 0 ? h : W(u), 0.15 * P.w(0.1, 0.8, 'back') * (1 - P.h(-0.02, 0.05)), { heat: 0.3, sq: 1 - 0.3 * on(b, -0.04, 0.10, 0.04, 0.06) }); P.tail('lamp', W, u, 0.07, { len: 0.38, fade: P.h(0, 0.25), rag: 0.4 }); P.jets('lamp', b / 0.5, mid_, { rad: 0.6, hgt: 0.5, r0: 0.05, wd: 0.05, gr: 1 }); P.sign('lava', 'ring', mid_, 0.8 * q(b, 0, 0.35, 'out'), b > 0 ? 1 : 0, { al: 1 - q(b, 0.1, 0.4) });
    P.hit('lamp', c, th, { two: 'lava', shape: 'shard', n: 30, size: 0.07, spin: 9, face: 0 }); P.coil('lamp', P.foe(0), on(th, 0, hold + 0.1, 0.1, 0.12), { n: 3, w: 0.05, h: 1.5, R: 0.7, R1: 0.5, turns: 1.3, sp: 7 }); P.boom('lamp', P.foe(0), tb, { s: 0.72, two: 'lava', shape: 'shard', size: 0.09, col: 0 });
  } },
  /* a deep breath, and out it comes */
  strong: { at: 'foe', tail: 1.2, draw(S, k, P) {
    const { H, hold, th, tb, ts, tw, T: t } = S, m = P.k.pt(S.me, 'head', [0, 0.02, 0.16]), f = P.foe(0), c = P.foe(0.55), d = PV(c).clone().sub(m), D = d.length(); d.normalize(); P.into('lava', m, P.w(0.05, 0.9) * (1 - P.g(0, 0.1)), { R: 1.7, n: 60, y: 0.5, shape: 'flame', size: 0.09 }); P.orb('lava', P.at(0.45), 0.16 * P.w(0.3, 1) * (1 - P.g(0, 0.15)), { heat: 0.4 });
    for (let i = 0; i < 4; i++) { const a0 = i / 4 * TAU, path = s => { const r = 0.05 + 0.55 * s, a = a0 + s * 3.2 + t * 3; return [m.x + d.x * D * s + Math.cos(a) * r, m.y + d.y * D * s + Math.sin(a) * r * 0.8, m.z + d.z * D * s]; }; P.stream('lava', path, 0.17 + 0.05 * (i % 2), { u0: P.g(H * 0.6, H + 0.35, 'in2'), u1: P.g(0, H * 0.95, 'out'), rag: 0.9, rate: 4, flat: 0.6 }); }
    P.jets('lamp', ts / 0.55, m, { ax: d, rad: 0.8, hgt: 1.8, r0: 0.08, wd: 0.09, gr: 0.2, cone: 0.7 }); for (let i = 0; i < 2; i++) { const u = P.g(0.02 + i * 0.12, 0.6 + i * 0.2, 'out'); P.sign('soot', 'ring', m.clone().addScaledVector(d, D * 0.75 * u), 0.2 + 0.8 * u, u > 0 ? 1 : 0, { al: 0.9 * (1 - P.g(0.3 + i * 0.12, 0.75 + i * 0.15)), q: new THREE.Quaternion().setFromUnitVectors(V(0, 0, 1), d) }); }
    P.hit('lava', c, th, { two: 'lamp', ax: d, s: 1.1 }); P.coil('lava', f, on(th, 0.02, hold + 0.1, 0.12, 0.12), { rag: 0.9, n: 4, w: 0.12, h: 1.6, R: 0.85, R1: 0.3, turns: 0.6 }); P.boom('lava', f, tb, { s: 0.95, two: 'lamp', col: 0.8 }); P.puff(ts > 0 ? clamp(ts / 1.1) : -1, m.clone().addScaledVector(d, 0.5), { ax: d, R: 0.7, size: 0.15, up: 0.6, flat_: 0, lo: [0.06, 0.04, 0.05], md: [0.20, 0.13, 0.12], hi: [0.7, 0.42, 0.26], gl: 0.4 });
  } },
  /* a thread of warm glass for everybody */
  skill: { at: 'team', tail: 1.0, draw(S, k, P) {
    const { ts, tw, T: t } = S, h = P.at(0.5), top = V(0, 2.5, 0.3), b = h.clone().lerp(top, P.w(0.35, 0.95)); P.into('lamp', b, P.w(0.02, 0.6) * (1 - P.g(0.1, 0.4)), { R: 1.1, n: 40 }); P.orb('lava', b, 0.26 * P.w(0.05, 0.7, 'back') * (1 - P.g(0.45, 0.8)), { heat: 0.25 + 0.4 * P.w(0.8, 1) }); P.sign('lamp', 'kiln', [b.x, b.y, b.z], 0.75 * P.w(0.5, 1, 'back'), P.w(0.45, 1), { q: k.turn(S.st.cam.quaternion), cut: P.g(0.4, 0.8), al: 0.9 }); P.star('lamp', b, 1.0 * on(ts, -0.02, 0.35, 0.04, 0.3), 1);
    const T_ = S.team.map((a, i) => P.pal(i, 0.5)); P.threads('lamp', b, T_, P.g(0, 0.34, 'in2'), 0.075, { arc: 0.9, fade: P.g(0.25, 0.65, 'in2') }); P.team((p, i) => { P.cloak('lava', p, ts - 0.30 - 0.05 * i, { two: 'lamp', sign: 'kiln', shape: 'flame', size: 0.08, streams: 3, w: 0.07, rag: 0.4 }); });
  } },
  /* four of them, one after another, down the same track */
  strong2: { at: 'foe', tail: 1.3, draw(S, k, P) {
    const { hold, tb, ts, act } = S, HH = act.mv.hits, A = P.home(1.5).add(V(0.15, 0, 0.4)), c = P.foe(0.52), L = V(mix(A.x, c.x, 0.45) + 1.1, 1.3, mix(A.z, c.z, 0.45)), base = bez(A, V(A.x, 2.6, A.z + 0.8), V(L.x, 2.8, L.z), V(L.x + 0.3, 0.2, L.z + 0.9), V(c.x - 0.9, 0.5, c.z - 0.9), V(c.x, c.y, c.z)), W = s => { const p = base(s), a = clamp((s - 0.30) / 0.34) * TAU, r = 0.42 * Math.sin(Math.PI * clamp((s - 0.30) / 0.34)); return [p[0] + Math.sin(a) * r, p[1] + (1 - Math.cos(a)) * r * 0.9, p[2]]; };
    const g = P.w(0.05, 0.85), off = P.b(0.1, 0.6); for (const s of [-1, 1]) P.cord(s < 0 ? 'gold' : 'lamp', u => { const p = W(u), n = W(Math.min(1, u + 0.01)), x = n[2] - p[2], z = -(n[0] - p[0]), l = Math.hypot(x, z) || 1; return [p[0] + x / l * 0.10 * s, p[1] - 0.12, p[2] + z / l * 0.10 * s]; }, 0.030, g, { h0: off, kind: 'iron', taper: 0, len: 9, heat: 0.15 }); P.sign('lamp', 'kiln', P.home(), 1.3, P.w(0, 0.6), { cut: off });
    for (let i = 0; i < 4; i++) { const h = HH[i], t0 = i * 0.26 - 0.05, u = q(ts, t0, h, 'in2'), z = ts - h, R = 0.17 * q(S.tw, 0.35 + i * 0.12, 0.6 + i * 0.12, 'back') * (z > 0 ? 0 : 1), wait = V(...W(0.0)).add(V(-0.36 * i, 0.18 + 0.05 * Math.sin(S.T * 4 + i), 0.02)); P.orb(i % 2 ? 'lamp' : 'lava', ts < t0 ? wait : W(u), R, { heat: 0.35 }); P.tail(i % 2 ? 'lamp' : 'lava', W, u, 0.085, { len: 0.22, fade: q(z, 0, 0.2), rag: 0.5 }); P.hit(i % 2 ? 'lamp' : 'lava', V(c.x + (i % 2 ? 0.15 : -0.15), c.y + 0.12 * (i - 1.5), c.z - 0.1), z, { s: 0.7 + 0.08 * i, two: 'gold', shape: 'shard', n: 22, seed: 3 + i, life: 0.8 }); }
    P.coil('lamp', P.foe(0), on(S.th, HH[3] - HH[0], HH[3] - HH[0] + hold, 0.1, 0.1), { n: 3, w: 0.08, h: 1.7 }); P.boom('lava', P.foe(0), tb, { s: 1.1, two: 'lamp', shape: 'shard', size: 0.09, col: 0.8 });
  } },
} });

/* ============================== Saffi ============================== */
{ const peony = (P, p, t, a, b, s = 1, n = 70) => { P.throw_(a, p, t, { n, spd: 6.2 * s, spr: 1, grav: 1.1, drag: 3.0, size: 0.075 * s, life: 1.25, face: 1, r0: 0.05 }); P.throw_(b, p, t - 0.03, { n: Math.round(n * 0.6), spd: 3.4 * s, spr: 1, grav: 0.8, drag: 2.6, size: 0.065 * s, life: 1.0, face: 1, r0: 0.05 }); P.star(b, p, 1.05 * s * on(t, -0.02, 0.34, 0.03, 0.3), 1); P.ring(a, p, s * mix(0.2, 1.7, q(t, 0, 0.4, 'out')), t > 0 ? 0.8 * (1 - q(t, 0.08, 0.42)) : 0); };
act_('saffi', { score: {
  quick: { at: 'foe', tail: 1.1, draw(S, k, P) {
    const { H, hold, th, tb, ts, T: t } = S, h = P.tip(), A = S.m.a || (ts >= 0 ? (S.m.a = h.clone()) : h), c = P.foe(0.55), W = s => { const a = s * 15, r = 0.22 * Math.sin(Math.PI * s); return [mix(A.x, c.x, s) + Math.cos(a) * r, mix(A.y, c.y, s) + Math.sin(a) * r + 0.35 * Math.sin(Math.PI * s), mix(A.z, c.z, s)]; }, u = P.g(0, H, 'in2'), p = W(u);
    P.drift('lamp', h, P.w(0.1, 0.4) * (1 - P.g(0, 0.1)), { n: 30, how: 'swirl', r0: 0.05, r1: 0.45, y0: 0, y1: 0.2, spd: 3, life: 0.5, size: 0.05, face: 1 }); P.star('lamp', h, 0.42 * P.w(0.1, 0.5) * (1 - P.g(0, 0.08)), 0.9, { rot: t * 6 }); P.jets('lamp', ts / 0.5, A, { ax: [0, 0.2, -1], rad: 0.5, hgt: 0.9, r0: 0.04, wd: 0.06, gr: 0.4 });
    P.tail('rose', W, u, 0.10, { len: 0.42, fade: P.h(0, 0.25), rag: 0.8, rate: 5 }); P.tail('lamp', W, u, 0.045, { len: 0.6, fade: P.h(0, 0.3), rag: 0.2 }); P.star('lamp', p, 0.45 * on(ts, 0, H + 0.04, 0.05, 0.05), 1, { rot: t * 9 });
    peony(P, c, th, 'rose', 'lamp', 0.62, 50); P.drift('lamp', P.foe(0), on(th, 0.05, hold + 0.1, 0.1, 0.12), { how: 'swirl', n: 60, r0: 0.9, r1: 0.7, y0: 0.2, y1: 1.7, spd: 2.4, life: 0.8, size: 0.06, turns: 1, face: 1 }); peony(P, V(c.x, c.y + 0.2, c.z), tb, 'teal', 'rose', 0.95, 80); P.jets('rose', tb / 0.8, P.foe(0), { rad: 1.4, hgt: 1.6, r0: 0.2, wd: 0.11, gr: 1.6 });
  } },
  /* up out of the mortar, one breath of dark, and then it opens */
  strong: { at: 'foe', tail: 1.7, draw(S, k, P) {
    const { H, hold, th, tb, ts, tw, T: t } = S, h = P.tip(), f = P.foe(0), top = V(f.x, 3.7, f.z), A = S.m.a || (ts >= 0 ? (S.m.a = h.clone()) : h), W = bez(A, V(A.x, 4.4, A.z + 1.2), V(f.x * 0.6 + A.x * 0.4, 4.6, mix(A.z, f.z, 0.7)), top), u = P.g(0, H, 'out');
    P.sign('rose', 'ring', P.home(), 1.4 * P.w(0, 0.5, 'back'), P.w(0, 0.5), { cut: P.g(0, 0.4) }); P.into('lamp', h, P.w(0.05, 0.9) * (1 - P.g(0, 0.1)), { R: 1.5, n: 60 }); P.star('lamp', h, 0.55 * P.w(0.3, 0.9) * (1 - P.g(0, 0.1)), 0.95, { rot: t * 7 }); P.jets('lamp', ts / 0.7, A, { ax: up, rad: 0.8, hgt: 1.6, r0: 0.08, wd: 0.10, gr: 0.9 }); P.puff(ts > 0 ? ts / 1.2 : -1, [A.x, 0.15, A.z], { R: 1.6, size: 0.34, flat_: 1, up: 0.3 });
    P.tail('lamp', W, u, 0.12, { len: 0.5, fade: P.h(-0.05, 0.3), rag: 0.85, rate: 5 }); P.orb('rose', W(u), 0.17 * on(ts, 0, H + 0.02, 0.06, 0.04), { heat: 0.3 });
    peony(P, top, th, 'rose', 'lamp', 1.35, 130); P.throw_('teal', top, th - 0.10, { n: 90, spd: 8.6, grav: 1.0, drag: 3.0, size: 0.085, life: 1.4, face: 1 });
    /* the sparks do not go out: they come down round one of them like a willow */
    for (let i = 0; i < 8; i++) { const a = i / 8 * TAU + 0.3, R = 1.45, w = bez(top, [top.x + Math.cos(a) * R, 4.3, top.z + Math.sin(a) * R], [top.x + Math.cos(a) * R * 1.25, 2.2, top.z + Math.sin(a) * R * 1.25], [f.x + Math.cos(a) * 0.55, 0.15, f.z + Math.sin(a) * 0.55]); P.stream(i % 2 ? 'lamp' : 'rose', w, 0.085, { u0: P.b(-0.1, 0.25, 'in2'), u1: P.h(0.05 + 0.02 * i, hold * 0.92, 'in2'), rag: 0.75, rate: 4 }); }
    P.drift('lamp', [top.x, 0, top.z], on(th, 0.1, hold + 0.3, 0.2, 0.3), { how: 'rain', n: 80, r0: 1.4, y0: 3.4, spd: 2.6, dir: [0, -1, 0], size: 0.06, face: 1, wob: 0.1 });
    P.boom('rose', f, tb, { s: 1.15, two: 'lamp', n: 90 }); peony(P, V(f.x, 1.5, f.z), tb, 'lamp', 'rose', 1.25, 120); P.every((g, i) => { const o = S.foes[i] === S.foe; P.tail('rose', P.arch([f.x, 1.2, f.z], [g.x, 1.0, g.z], 1.4), o ? 0 : P.b(0.02, 0.28), 0.09, { len: 0.5, fade: P.b(0.28, 0.5), rag: 0.7 }); P.hit('lamp', [g.x, 1.0, g.z], o ? -1 : tb - 0.28, { s: 0.7, two: 'rose', n: 24, seed: 5 + i }); });
  } },
  /* a round black thing with a very long string on it */
  skill: { at: 'foe', tail: 1.0, draw(S, k, P) {
    const { H, hold, th, tb, ts, tw, T: t } = S, h = P.tip(), f = P.foe(0), A = S.m.a || (ts >= 0 ? (S.m.a = h.clone()) : h), hang = V(f.x, P.foe(1.0).y + 0.55 + 0.05 * Math.sin(t * 3), f.z), W = bez(A, V(mix(A.x, f.x, 0.5), 3.6, mix(A.z, f.z, 0.5)), hang), u = P.g(0, H), p = ts < 0 ? h : th < 0 ? V(...W(u)) : hang;
    P.orb('soot', p, 0.24 * P.w(0.1, 0.7, 'back'), { heat: 0.1 + 0.25 * on(tb, -0.2, 0.3, 0.2, 0.3) }); const rope = bez(P.home(1.0), V(mix(A.x, f.x, 0.3), 0.6, mix(A.z, f.z, 0.3)), V(mix(A.x, f.x, 0.7), 1.2, mix(A.z, f.z, 0.7)), p.clone().add(V(0, 0.22, 0))); P.cord('straw', rope, 0.026, 1, { h0: P.h(0.05, hold), kind: 'rope', taper: 0, len: 5 }); const sp = V(...rope(P.h(0.05, hold))); P.star('lamp', sp, 0.42 * on(th, -0.1, hold + 0.05, 0.1, 0.05), 1, { rot: t * 11 }); P.drift('lamp', sp, on(th, 0, hold + 0.1, 0.05, 0.05), { how: 'swirl', n: 40, r0: 0.03, r1: 0.4, y0: 0, y1: 0.2, spd: 3, life: 0.4, size: 0.045, face: 1 });
    P.into('lamp', h, P.w(0.1, 0.8) * (1 - P.g(0, 0.1)), { R: 0.9, n: 30 }); P.sign('rose', 'ring', f, 1.35, P.h(0, 0.4), { cut: P.b(0.2, 0.8) }); P.ring('rose', hang, mix(0.9, 0.35, P.b(0, 0.4)), on(tb, 0, 0.5, 0.05, 0.3)); P.star('lamp', hang.clone().add(V(0, 0.24, 0)), 0.7 * on(tb, -0.02, 0.4, 0.05, 0.3), 1);
  } },
  /* sparklers, and three of the small ones overhead */
  skill2: { at: 'team', tail: 1.2, draw(S, k, P) {
    const { ts, tw, T: t } = S, h = P.tip(); P.into('lamp', h, P.w(0.02, 0.8) * (1 - P.g(0, 0.12)), { R: 1.0, n: 40 }); P.star('lamp', h, 0.6 * P.w(0.2, 0.8) * (1 - P.g(0.05, 0.3)), 1, { rot: t * 7 }); const T_ = S.team.map((a, i) => a === S.me ? P.at(0.8) : P.pal(i, 0.72)); P.threads('rose', h, T_, P.g(0, 0.26, 'in2'), 0.06, { arc: 1.1, fade: P.g(0.2, 0.5, 'in2'), rag: 0.6 });
    P.team((p, i, a) => { const z = ts - 0.26 - 0.05 * i, o = on(z, 0, 1.25, 0.1, 0.4), hd = k.in(a.hand(0)), w = s => { const an = t * 5 - s * 3.6 + i * 2; return [hd.x + Math.cos(an) * 0.42, hd.y + 0.45 + Math.sin(an * 2) * 0.24, hd.z + 0.2 + Math.sin(an) * 0.12]; }, c = V(...w(0)); P.stream(i % 2 ? 'rose' : 'lamp', s => w(1 - s), 0.045 * o, { rag: 0.3 }); P.star('lamp', c, 0.50 * o, 1, { rot: t * 9, seed: 3 + i }); P.drift('lamp', c, o, { how: 'swirl', n: 44, r0: 0.03, r1: 0.55, y0: 0, y1: 0.15, spd: 3.4, life: 0.5, size: 0.055, face: 1 }); });
    for (let i = 0; i < 3; i++) peony(P, V((i - 1) * 1.7, 3.0 + 0.35 * (i === 1), -0.6), ts - 0.45 - 0.16 * i, ['rose', 'lamp', 'teal'][i], ['lamp', 'rose', 'lamp'][i], 0.85, 70);
  } },
} }); }

/* ============================== Jasper ============================== */
act_('jasper', { score: {
  quick: { at: 'foe', tail: 1.0, draw(S, k, P) {
    const { H, hold, th, tb, ts } = S, h = P.tip(), c = P.foe(0.68), coal = { lo: [0.03, 0.03, 0.04], md: [0.10, 0.09, 0.10], hi: [0.32, 0.22, 0.18], gl: 0.3 }; P.into('soot', h, P.w(0.05, 0.9) * (1 - P.g(0, 0.12)), { R: 1.1, n: 40, shape: 'petal', size: 0.08, glow: 0 }); P.drift('lava', h, P.w(0.3, 0.9) * (1 - P.g(H, H + 0.2)), { how: 'swirl', n: 40, r0: 0.18, r1: 0.42, y0: -0.2, y1: 0.2, spd: 2.4, life: 0.6, size: 0.05, face: 1 }); P.dash('soot', 0, H * 0.85, { w: 0.16, rag: 0.8 });
    P.swing('soot', H - 0.26, H + 0.08, { over: 0.35, inn: 0.1, fade: 0.42 }); P.swing('lava', H - 0.22, H + 0.05, { over: 0.42, inn: 0.72, fade: 0.26, seed: 6 }); P.hit('lava', c, th, { two: 'soot', shape: 'petal', size: 0.10, n: 36, jets: 0, seed: 5 }); P.puff(th > 0 ? th / 1.1 : -1, c, { ax: [0, 0, 1], R: 1.1, size: 0.40, up: 0.4, flat_: 0, ...coal }); P.coil('soot', P.foe(0), on(th, 0.03, hold + 0.1, 0.1, 0.12), { rag: 0.8, n: 3, w: 0.13, h: 1.8, R: 0.7, R1: 0.5 }); P.boom('lava', P.foe(0), tb, { s: 0.75, two: 'soot', shape: 'petal', size: 0.10 });
  } },
  /* a chimney grows round one of them, brick by brick, and somebody lights it */
  strong: { at: 'foe', tail: 1.6, draw(S, k, P) {
    const { H, hold, th, tb, ts, tw, T: t } = S, f = P.foe(0), h = P.tip(), B = k.get('plates', 0).look('clay', 'slab'), n = 9, m = 10, R = 0.92, fall = P.b(0, 0.05); P.sign('soot', 'crack', f, 1.7, P.w(0.4, 1), { cut: P.b(0.4, 1.1) }); P.into('lava', h, P.w(0.05, 0.9) * (1 - P.g(0, 0.15)), { R: 1.3, n: 50 }); P.spiral('soot', P.w(0.1, 0.6), { c: P.home(), n: 3, r0: 1.2, r1: 0.6, y1: 1.6, w: 0.12, rag: 0.8, cut: 0.02 + P.g(0, 0.4) });
    if (!fall) for (let j = 0; j < m; j++) for (let i = 0; i < n; i++) { const s = (j + (i % n) / n) / m, g = q(ts, -0.25 + s * (H + 0.18), 0.02 + s * (H + 0.18), 'back'); if (g <= 0) continue; const a = (i + (j % 2) * 0.5) / n * TAU, y = 0.13 + j * 0.245, r = R * (1 - 0.018 * j) + (1 - g) * 1.6, jit = 0.012 * P.h(hold * 0.5, hold) * Math.sin(t * 60 + i * 3 + j), X = [-Math.sin(a) * 0.31, 0, Math.cos(a) * 0.31]; B.put([f.x + Math.cos(a) * r + jit, y + (1 - g) * 0.6, f.z + Math.sin(a) * r], X, [0, 0.115, 0], Math.min(1, g * 2), 0.2 + 0.6 * ((i * 7 + j * 5) % 9) / 9, 0.35 * P.h(0.1 + 0.05 * j, hold) * (1 - j / m)); }
    P.col('lava', [f.x, 0, f.z], { r0: 0.72, r1: 0.80, h: 4.6, k: P.h(-0.05, 0.4, 'out'), cut: P.b(0.15, 0.8, 'in2'), rag: 1, airy: 0.15, sp: 2.6 }); P.jets('lava', P.h(0.1, 0.9, 'lin') * 1.04, [f.x, 2.5, f.z], { rad: 0.9, hgt: 2.6, r0: 0.5, wd: 0.17, gr: 1.4, cone: 0.3 }); P.star('lamp', [f.x, 2.6, f.z], 1.1 * on(th, 0.08, 0.5, 0.05, 0.4), 1); P.drift('gold', [f.x, 2.3, f.z], on(th, 0.1, hold + 0.4, 0.2, 0.4), { n: 70, r0: 0.6, y1: 3, life: 1.0, size: 0.07, face: 1 }); P.puff(th > 0.1 ? (th - 0.1) / 1.8 : -1, [f.x, 3.6, f.z], { R: 1.5, size: 0.6, up: 1.3, flat_: 0, lo: [0.03, 0.03, 0.04], md: [0.09, 0.08, 0.09], hi: [0.4, 0.2, 0.14], gl: 0.4 });
    P.rocks('clay', 'throw', tb, [f.x, 1.1, f.z], { n: 40, size: 0.16, spd: 6.2, r0: 0.7, hot: 0.8 }); P.boom('lava', f, tb, { s: 1.2, two: 'soot', shape: 'petal', size: 0.11, n: 60 });
  } },
  /* soot over everything */
  skill: { tail: 1.0, draw(S, k, P) {
    const { H, hold, th, tb, ts, T: t } = S, h = P.tip(), coal = { lo: [0.02, 0.02, 0.03], md: [0.07, 0.06, 0.08], hi: [0.22, 0.16, 0.16], gl: 0.15 }; P.spiral('soot', P.w(0.05, 0.6), { n: 4, r0: 1.6, r1: 0.4, y1: 2.2, w: 0.17, rag: 0.8, sp: 3, cut: 0.02 + P.g(0.1, 0.5) }); P.swing('soot', -0.1, 0.4, { over: 0.6, inn: 0, fade: 0.4 }); P.puff(P.w(0.2, 1, 'lin') * 0.5 + 0.5 * P.g(0, 0.8, 'lin'), [0, 0.1, 0], { R: 1.8, size: 0.42, flat_: 1, ...coal });
    P.every((f, i, a) => { const c = P.foe(0.92, i), w = bez(P.at(1.2), [f.x * 0.3, 3.4, f.z * 0.4], [f.x * 0.9, 3.0, f.z * 0.85], AR(c)); for (let j = 0; j < 2; j++) P.stream('soot', s => { const p = w(s); return [p[0] + 0.3 * Math.sin(s * 7 + j * 3 + t * 2), p[1] + 0.25 * Math.cos(s * 6 + j * 3), p[2]]; }, 0.24, { u0: P.g(H * 0.5, H + 0.5, 'in2'), u1: P.g(0.02 * i, H, 'in2'), rag: 0.75, rate: 2.5 }); P.puff(th > 0 ? 0.12 + th / 1.7 : -1, c, { ax: up, R: 0.8, size: 0.42, up: 0.15, flat_: 0, r0: 0.25, ...coal }); P.coil('soot', f, on(th, 0.02, hold + 0.35, 0.15, 0.3), { rag: 0.8, n: 3, w: 0.15, h: 1.9, R: 0.95, R1: 0.75, sp: 3 }); P.star('lamp', c, 0.5 * on(th, -0.05, 0.4, 0.05, 0.35), 0.9, { seed: 4 + i }); P.drift('soot', f, on(th, 0.1, hold + 0.8, 0.2, 0.5), { how: 'rain', shape: 'petal', n: 30, r0: 0.9, y0: 2.4, spd: 0.9, dir: [0, -1, 0], size: 0.07 }); });
  } },
  /* one touch of the sleeve for each */
  skill2: { at: 'team', tail: 1.0, draw(S, k, P) {
    const { ts, T: t } = S, h = P.hand(0); P.into('gold', h, P.w(0.05, 0.9) * (1 - P.g(0, 0.2)), { R: 1.0, n: 40 }); const T_ = S.team.map((a, i) => P.pal(i, 0.62)); P.threads('soot', h, T_, P.g(-0.05, 0.26), 0.08, { rag: 0.6, arc: 0.8, fade: P.g(0.2, 0.5, 'in2') });
    P.team((p, i, a) => { const z = ts - 0.25 - 0.07 * i, c = P.pal(i, 0.62).add(V(0, 0, 0.32)), Q = k.turn(S.st.cam.quaternion), o = q(z, 0.75, 1.2); P.sign('soot', 'grove', c, 0.34 * q(z, 0, 0.14, 'back'), z > 0 ? 1 : 0, { q: Q, cut: q(z, 0.18, 0.5) }); P.star('gold', c, 0.8 * on(z, 0.12, 0.75, 0.1, 0.5), 1, { rot: t }); P.sign('gold', 'ring', c, 0.62 * q(z, 0.15, 0.45, 'back'), z > 0.15 ? 1 : 0, { q: Q, cut: o }); P.cloak('gold', p, z - 0.15, { sign: 'kiln', streams: 2, w: 0.055, n: 26 }); P.throw_('soot', c, z - 0.1, { shape: 'petal', n: 22, spd: 2.2, size: 0.06, grav: 2 }); });
  } },
} });
}
