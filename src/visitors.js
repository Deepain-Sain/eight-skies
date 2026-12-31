/* ------------------------------------------------------------------
   The three who came from elsewhere: Tamsin Reef lets the tide arrive,
   Orin Vale waits for a star, and the Gaoler has a key for everybody.
   They are drawn (drawn.js), and so is everything they do (inkfx.js).

   A move of theirs is a score: one function that says, for any moment
   of the move, where every piece of it is. It is asked once per picture.
     S.tw   how far the gathering has got, 0 to 1
     S.ts   seconds since the move was let go
     S.th   seconds since it reached its target
     S.tb   seconds since the damage landed (all below 0 before that)
     S.E    where the target stands, seen from the box of pieces
   body(a, act, foe) moves the figure where the usual way (run in, hit,
   jump home) will not do.
------------------------------------------------------------------- */
Object.assign(TONES, { tamsin: ['#032a3c', '#12a3b8', '#9af2ee', '#ffffff'], orin: ['#141a48', '#e8a23a', '#ffe0a0', '#ffffff'], gaoler: ['#170509', '#d8401a', '#ff9a4a', '#ffe9c8'] });
Object.assign(REACH, { tamsin: 1.72, orin: 1.35, gaoler: 1.8 }); Object.assign(LIFTS, { tamsin: 0.10, orin: 0.12, gaoler: 0.10 });
const SCORES = { tamsin: {}, orin: {}, gaoler: {} }, INKY = { cy: [0.45, 1, 1], gold: [1, 0.74, 0.34], blue: [0.48, 0.64, 1], ember: [1, 0.40, 0.14] };

const Score = {
  start(fx, x, id, key) {
    const sc = SCORES[id] && SCORES[id][key], a = x.act; if (!sc || !a) return null; const L = fx.scores || (fx.scores = []), was = L.find(S => S.act === a && S.id === id); if (was) return was;
    const me = x.me, W = a.wind || a.wait || 1, H = (a.mv.hits || [0.05])[0], S = { id, key, sc, k: Inked.kit(fx), fx, st: fx.stage, view: x.view, x, me, foe: x.foe, foes: x.foes, team: x.team, act: a, W, H, hold: a.mv.hold || 0, T: a.phase === 'strike' ? W : 0, m: {}, did: {}, soft: fx.stage.calm }; S.end = W + H + S.hold + (sc.tail || 1.1); L.push(S); if (sc.open) sc.open(S);
    S.job = fx.run(1e6, (u, t) => { const dt = t - (S.last || 0); S.last = t; Score.step(S, dt); }, () => Score.stop(S)); return S;
  },
  /* a rival gathers power in the open, for as long as it takes */
  gather(fx, x) { const S = Score.start(fx, x, x.me.id, 'gather'); if (S) { S.end = S.W + 0.4; } return S; },
  step(S, dt) {
    const a = S.act, live = a.u.act === a && !S.loose; if (!live) S.loose = 1; S.T = live ? (a.phase === 'strike' ? S.W + a.t : a.phase === 'recover' ? S.W + a.strike + a.t : a.t) : S.T + dt; const f = S.view.foeOf(a); if (f && S.T < S.W + S.H + 0.02) S.foe = f;
    S.tw = clamp(S.T / S.W); S.ts = S.T - S.W; S.th = S.ts - S.H; S.tb = S.th - S.hold; if (S.T > S.end || (S.view.cine && S.view.cine.u !== a.u) || (S.loose && S.ts < 0)) { if (S.job) S.job.dur = 1e-9; S.k.o.visible = false; return; }
    Score.set(S); S.k.begin(S.T + 1); S.sc.draw(S, S.k, S.say); if (S.act.mv.rank >= 5 && S.say && S.key !== 'gather') gilded_(S, S.say); S.k.end();
  },
  /* where the box stands: at home, at the target, or where the blow is struck from */
  set(S) {
    const { me, foe, k, sc } = S, h = me.home, F = me.side ? 1 : -1; let p = h, yaw = me.yaw; if (sc.at === 'team') { const L = S.team.length ? S.team : [me]; p = L.reduce((q, b) => q.add(b.home), V(0, 0, 0)).multiplyScalar(1 / L.length); } else if (foe) { yaw = angle(h, foe.home); if (sc.at === 'foe') p = foe.home; if (sc.at === 'spot') { p = me.goalP || me.spotBy(foe); yaw = angle(p, foe.home); } } else if (S.foes && S.foes.length) { const c = S.foes.reduce((q, b) => q.add(b.home), V(0, 0, 0)).multiplyScalar(1 / S.foes.length); yaw = angle(h, c); }
    k.place(p, yaw, 1); S.E = foe ? k.in(foe.home) : V(0, 0, 5); S.eh = foe ? foe.size : 1.8; S.F = F;
  },
  stop(S) { const L = S.fx.scores || [], i = L.indexOf(S); if (i >= 0) L.splice(i, 1); const u = S.me.I && S.me.I.u; if (u) { if (u.uHotB) u.uHotB.value = u.uHotW.value = 0; S.me.veiled = false; if (S.me.I.weapon) S.me.I.weapon(1); } if (S.sc.shut) S.sc.shut(S); S.k.done(); },
  /* something that happens once */
  once(S, n, when, f) { if (when && !S.did[n]) { S.did[n] = 1; f(); } },
};
{ const was = FX.prototype.clear; FX.prototype.clear = function () { (this.scores || []).splice(0).forEach(S => { S.me.veiled = false; S.k.done(); }); (this.kept || []).splice(0).forEach(k => k.done()); was.call(this); }; }
/* a box that stays: for what lasts of a move. It is given back when the field is cleared */
const keepsake = fx => { const k = Inked.kit(fx); (fx.kept || (fx.kept = [])).push(k); return k; }, letGo = (fx, k) => { const L = fx.kept || [], i = L.indexOf(k); if (i < 0) return; /* the field was cleared: it is somebody else's by now */ L.splice(i, 1); k.done(); };
/* which way something points, seen from the box */
const aimOf = (k, a, bone, d) => { const q = k.rot(a, bone); return V(...d).applyQuaternion(q); };
/* the way somebody has come, as a path */
const wayOf = L => s => { const q = clamp(s) * (L.length - 1), i = Math.min(L.length - 2, Math.floor(q)), f = q - i, a = L[Math.max(0, i)], b = L[Math.min(L.length - 1, i + 1)]; return [mix(a.x, b.x, f), mix(a.y, b.y, f), mix(a.z, b.z, f)]; };

/* ============================== Tamsin Reef ============================== */
{ const { q, on, helix, outward, coil, swell, V3, rand } = Inked, cy = INKY.cy;
  const around = (k, i, c, t, o = {}) => { const p = helix({ a0: i * 2.094 + t * (o.sp || 2.4), turns: o.turns || 0.9, r0: o.r0 || 0.9, r1: o.r1 || 0.6, y0: (o.y0 || 0) + i * (o.gap || 0.18), y1: (o.y1 || 1.5) + i * (o.gap || 0.18), wob: 0.06, c: [c.x, c.y || 0, c.z] }); k.rib(i).set(p, swell((o.w || 0.075) * (o.k === undefined ? 1 : o.k), 0.6), { flat: 0.42, ref: outward(p, [c.x, c.z]) }); k.rib(i).time(t * (o.rate || 1) + i * 3.1, o.cut || 0.02, o.al === undefined ? 1 : o.al); };
  /* rival gathering: the sea comes up round her */
  SCORES.tamsin.gather = { draw(S, k) { const t = S.T, g = q(t, 0, 0.7) * (1 - q(t, S.W, S.end)); for (let i = 0; i < 4; i++) around(k, i, V(0, 0, 0), t, { r0: 1.15, r1: 0.55, y1: 1.7, w: 0.09, cut: (1 - g) * 0.9, sp: 2.0 }); k.drops(0).set(t, [0, 0.2, 0], { dir: [0, 1, 0], spr: 0.55, spd: 2.2, grav: -0.6, r0: 0.75, life: 1.5, loop: 1, size: 0.018, drag: 0.8, al: g }); k.glow(0).set([0, 1.1, -0.5], 2.0, 0.55 * g, { col: [0.10, 0.45, 0.50] }); } };

  SCORES.tamsin.quick = { at: 'spot', tail: 1.0, draw(S, k) {
    const { me, foe, E, tw, ts, th, tb, H, hold, T: t } = S, u = me.I.u, G = k.pt(me, 'prop'), ax = aimOf(k, me, 'prop', [0, 0, 1]), tip = k.pt(me, 'prop', [0, 0, 1.25]);
    u.uHotW.value = ts < 0 ? 0.70 * q(tw, 0.2, 0.95) : 0.70 * (1 - q(ts, H + 0.02, H + 0.42));
    if (ts < 0.12) { k.streaks.set(q(tw, 0.05, 1, 'lin') * 0.98, G, ax, 1.0, 1.5); k.glow(0).set(G.clone().addScaledVector(ax, 0.7), 0.4 + 0.5 * tw, 0.55 * tw, { col: [0.16, 0.62, 0.68] }); }
    if (ts < H + 0.15) { const a = G.clone().addScaledVector(ax, -0.7), b = tip, w = on(tw, 0.15, 2, 0.4, 1) * (1 - q(ts, H - 0.02, H + 0.15)); for (let i = 0; i < 2; i++) { k.rib(3 + i).set(coil(a, b, { r0: 0.07, r1: 0.15, turns: 2.6, a0: i * Math.PI + t * 9 }), s => (0.028 + 0.012 * s) * w * Math.pow(Math.sin(Math.PI * clamp(s * 0.94 + 0.03)), 0.5) + 0.002, { flat: 0.5, ref: [0.2, 1, 0.1] }); k.rib(3 + i).time(t * 2 + i, 0.02); } }
    /* a ribbon of water follows her in */
    if (ts > 0 && ts < H + 0.6) { const L = S.m.way || (S.m.way = []); if (ts < H * 0.98) L.push(k.pt(me, 'spine_02')); if (L.length > 3) { const P = wayOf(L), cut = q(ts, H * 0.8, H + 0.6, 'in2') * 1.1; for (let i = 0; i < 2; i++) { k.rib(i).set(s => { const p = P(s), a = s * 9 - t * 5 + i * 3; return [p[0] + Math.cos(a) * (0.10 + 0.12 * i), p[1] - 0.15 + Math.sin(a) * 0.12, p[2]]; }, s => (i ? 0.06 : 0.14) * Math.pow(Math.max(0, Math.sin(Math.PI * clamp(s * 0.97 + 0.01))), 0.6), { flat: 0.45 }); k.rib(i).time(t * 3 + i, 0.04 + cut); } } }
    /* over her head, and down */
    if (ts > H - 0.2) { k.cut(0).shape(V(-0.05, 1.05, 0.30), V(-0.35, 0.93, 0.05).normalize(), V(0.35, 0.05, 0.93).normalize(), 1.66, -0.6, 2.75, 0.62, 0.10); k.cut(0).play(q(ts, H - 0.17, H + 0.03, 'out'), q(ts, H + 0.05, H + 0.40, 'in2'), 1, 7); k.cut(1).shape(V(0.02, 1.02, 0.30), V(-0.30, 0.95, 0.05).normalize(), V(0.30, 0.05, 0.95).normalize(), 1.28, -0.9, 2.5, 0.80, 0.04); k.cut(1).play(q(ts, H - 0.14, H + 0.05, 'out'), q(ts, H + 0.03, H + 0.30, 'in2'), 0.8, 3); }
    if (th > -0.02) { const p = V(E.x, 1.15, E.z - 0.30), b = V(E.x, 0, E.z); k.star(0).set(p, 1.15 * (1 - q(th, 0.03, 0.34)), 1 - q(th, 0.10, 0.34), { seed: 5, col: cy }); k.ring(0).set(p, mix(0.2, 1.45, q(th, 0, 0.34, 'out')), 0.75 * (1 - q(th, 0.06, 0.34)), { col: cy, k: 0.55 }); k.splash(0).set(th / 0.72, b.clone().setZ(E.z - 0.25), { ax: [0, 1, 0.5], rad: 1.5, hgt: 1.25, r0: 0.2, wd: 0.11, gr: 1.3, cone: 0.5 }); k.drops(0).set(th, p, { dir: [0, 0.7, 0.7], spr: 0.8, spd: 4.4, grav: 6, r0: 0.15, life: 0.9, size: 0.024, drag: 1.8 });
      const g = q(th, 0, 0.12) * (1 - q(tb, 0.02, 0.22)); if (g > 0.01) for (let i = 0; i < 2; i++) { const s = clamp(th / Math.max(0.1, hold)), P = helix({ a0: i * 3.14 + t * 7, turns: 1.0, r0: mix(0.95, 0.70, s), r1: mix(0.7, 0.5, s), y0: 0.05, y1: mix(0.7, 1.9, s), wob: 0.05, c: [E.x, 0, E.z] }); k.rib(5 + i).set(P, swell(0.085 * g, 0.5), { flat: 0.42, ref: outward(P, [E.x, E.z]) }); k.rib(5 + i).time(t * 2 + i, 0.02); }
      if (tb > -0.01) { const c = V(E.x, 1.05, E.z); k.splash(1).set(tb / 0.92, b, { ax: [0, 1, 0], rad: 1.9, hgt: 2.4, r0: 0.25, wd: 0.15, gr: 2.0, cone: 0.35 }); k.splash(2).set(tb / 1.05, b, { rad: 2.4, hgt: 0.55, r0: 0.4, wd: 0.10, gr: 1.0, cone: 0.8 }); k.ring(1).set(c, mix(0.4, 2.3, q(tb, 0, 0.42, 'out')), 0.75 * (1 - q(tb, 0.08, 0.44)), { col: cy, seed: 3, k: 0.45 }); k.star(1).set(c, 1.15 * (1 - q(tb, 0.02, 0.30)), 0.9 * (1 - q(tb, 0.06, 0.30)), { seed: 9, col: cy }); k.drops(1).set(tb, c, { dir: [0, 1, 0], spr: 0.95, spd: 5.4, grav: 5.5, r0: 0.3, life: 1.2, size: 0.026, drag: 1.9 }); } }
  } };

  /* eight cuts: where she is at each of them, seen from the one she goes through */
  const CUTS = [[0.95, 0.35, -0.3], [-1.0, 0.65, 0.15], [-0.85, 0.15, -0.55], [1.05, 0.75, -0.1], [0.75, 0.10, 0.55], [-0.95, 0.45, 0.4], [0.90, 0.25, -0.35], [-0.35, 0.35, 0.75]], LANDS = [0.10, 0, 1.95];
  SCORES.tamsin.strong = { at: 'foe', tail: 1.5,
    body(a, act, foe) {
      const r = a.root, H = act.mv.hits[0], hold = act.mv.hold || 0.8, t = act.t, back = a.home.clone().sub(foe.home).setY(0).normalize(), y = angle(a.home, foe.home), c = Math.cos(y), n = Math.sin(y), at = p => V(foe.home.x + p[0] * c + p[2] * n, 0, foe.home.z - p[0] * n + p[2] * c), up = V(a.home.x, 0, a.home.z).addScaledVector(back, 0.45), fr = f => f / 24; a.lift = 0; a.run = 0;
      if (act.phase === 'wind') { const p = clamp(t / act.wind); a.anim.play('strong', fr(18) * easeOut(clamp(p * 1.25)), 0.18); a.lift = 0.62 * q(p, 0.30, 0.85); r.position.copy(a.home).lerp(up, q(p, 0.25, 0.9)); a.tenseGoal = p; return; }
      if (act.phase === 'strike') {
        const go = H * 0.46, dt = hold / 8.4, th = t - H, L = at(LANDS); a.landed = 0;
        if (t < go) { a.anim.play('strong', fr(18), 0.1); a.lift = 0.62 + 0.05 * Math.sin(t * 7); r.position.copy(up); a.tenseGoal = 1; return; }
        if (th < 0) { const u = clamp((t - go) / (H - go)), P = at(CUTS[0]); a.anim.play('strong', mix(fr(19), fr(22), u), 0.06); r.position.copy(up).lerp(P, u * u * (2 - u)); a.lift = mix(0.62, CUTS[0][1], u); return; }
        const i = Math.floor(th / dt); if (i < 8) { const u = th / dt - i, A = CUTS[i], B = CUTS[Math.min(7, i + 1)], e = clamp((u - 0.52) / 0.48), g = e * e * (3 - 2 * e); a.anim.play('strong', fr(i % 2 ? 27.5 : 24.5) + 0.02 * u, 0.03); r.position.copy(at([mix(A[0], B[0], g), 0, mix(A[2], B[2], g)])); a.lift = mix(A[1], B[1], g) + 0.10 * Math.sin(u * Math.PI); return; }
        const u = clamp((th - 8 * dt) / 0.16); r.position.copy(at(CUTS[7])).lerp(L, easeOut(u)); a.lift = CUTS[7][1] * (1 - easeOut(u)); a.anim.play('strong', fr(46) + Math.max(0, th - 8 * dt) * 0.6, 0.05); return;
      }
      /* and home again, round the one who was hit */
      const u = clamp((act.t - 0.02) / (act.recover - 0.02)), e = mid(clamp(u / 0.92)), s = a.home.x > foe.home.x + 0.1 ? 1 : a.home.x < foe.home.x - 0.1 ? -1 : (a.side ? 1 : -1), side = V(c, 0, -n).multiplyScalar(s * 1.35 * Math.sin(Math.PI * clamp(e * 1.1))); if (u > 0.9) a.loop('idle', 1, 0.24); else a.anim.play('back', a.backAt(u / 0.9), 0.14); r.position.copy(at(LANDS)).lerp(a.home, e).add(side); a.lift = 0.34 * Math.sin(e * Math.PI); if (u > 0.9 && !a.landed) { a.landed = 1; a.view.fx.dust(a.home, 4); }
    },
    draw(S, k) {
      const { me, tw, ts, th, tb, H, hold, T: t } = S, u = me.I.u, C = V(0, 1.10, 0), dt = hold / 8.4, chest = k.pt(me, 'spine_03'), Q = k.rot(me, 'spine_03'), foot = k.pt(me, 'pelvis'); u.uTip.value = 0.85; u.uHotB.value = th > 8 * dt ? 0.34 * (1 - q(th, 8 * dt, 8 * dt + 0.35)) : 0.34 * q(ts, H * 0.40, H * 0.62); u.uHotW.value = th > 8 * dt ? 0.6 * (1 - q(th, 8 * dt, 8 * dt + 0.5)) : ts > 0 ? 0.6 : 0.6 * q(tw, 0.3, 1);
      /* she rises out of a spiral of water and hangs there with her fins open */
      if (ts < H * 0.5) { const g = q(tw, 0.05, 0.35), f = k.in(me.home); for (let i = 0; i < 4; i++) around(k, i, V(f.x, 0, f.z), t, { r0: 1.0, r1: 0.45, y1: mix(0.5, 1.8, q(tw, 0.1, 0.8)), w: 0.085, k: g, sp: 3.0, gap: 0.14, cut: 0.02 + 0.95 * q(ts, 0, H * 0.45) }); k.splash(0).set(q(tw, 0.18, 0.95, 'lin') * 1.04, [f.x, 0, f.z], { rad: 1.3, hgt: 0.8, r0: 0.4, wd: 0.085, gr: 0.9, cone: 0.6 }); k.drops(0).set(t, foot, { dir: [0, 1, 0], spr: 1, spd: 0.7, grav: -0.5, r0: 1.1, life: 1.6, loop: 1, size: 0.013, al: 0.9 * g }); k.glow(0).set(chest.clone().add(V(0, 0.1, -0.5)), 1.7, 0.55 * q(tw, 0.35, 0.9), { col: [0.10, 0.42, 0.48] }); const tp = k.pt(me, 'prop', [0, 0, 1.25]); k.star(0).set(tp, 0.55 * on(tw, 0.80, 1.08, 0.10, 0.16), 1, { seed: 4, col: cy }); }
      k.mantle.set(chest, Q, ts < H * 0.42 ? 0.92 * q(tw, 0.28, 0.75, 'back') : th < 8 * dt ? 0.34 : mix(0.34, 0.62, q(th, 8 * dt, 8 * dt + 0.4)) * (1 - q(tb, 0.75, 1.15)), t * (ts > H * 0.42 && th < 8 * dt ? 2 : 0.9), { amp: ts < H * 0.42 ? 1.05 : 0.6, drift: ts > H * 0.42 && th < 8 * dt ? [0, 0.1, -0.5] : [0, 0, 0], al: 1 - q(tb, 0.85, 1.15), dis: q(tb, 0.75, 1.15) });
      /* the way in */
      if (ts > H * 0.44 && th < 0.55) { const L = S.m.way || (S.m.way = []); if (th < 0.02) L.push(k.pt(me, 'spine_02')); if (L.length > 2) { const P = wayOf(L), cut = 0.04 + 1.05 * q(th, 0.05, 0.55, 'in2'); for (let i = 0; i < 2; i++) { k.rib(5 + i).set(s => { const p = P(s), a = s * 12 + i * 3; return [p[0] + 0.14 * i * Math.cos(a), p[1] + 0.14 * i * Math.sin(a), p[2]]; }, s => (i ? 0.06 : 0.17) * Math.pow(Math.max(0, Math.sin(Math.PI * clamp(s * 0.98 + 0.01))), 0.6), { flat: 0.5 }); k.rib(5 + i).time(t * 4 + i, cut); } } }
      /* the cuts */
      for (let i = 0; i < 8; i++) { const g = th - i * dt; if (g < -0.02 || g > 0.62) continue; const r = rand(i * 13 + 5), a = i * 2.4 + r() * 0.6, N = V(Math.cos(a) * 0.5, Math.sin(a) * 0.6, (i % 2 ? 1 : -1) * 0.75).normalize(), X = V(Math.cos(a + 1.4), Math.sin(a + 1.4), 0.2).normalize(), Y = V3().crossVectors(N, X).normalize(); X.crossVectors(Y, N).normalize(); const c = C.clone().add(V((r() - 0.5) * 0.3, (r() - 0.5) * 0.7, (r() - 0.5) * 0.2)); k.cut(i).shape(c.clone().addScaledVector(X, -0.55), X, Y, 1.45 + 0.35 * r(), -1.45, 1.45, 0.64, 0.10); k.cut(i).play(q(g, -0.02, 0.09, 'out'), q(g, 0.12, 0.46, 'in2'), 1, i * 5 + 1); if (g < 0.16 && !(S.soft && i % 2)) k.star(i % 3).set(c, 0.42 * (1 - q(g, 0.02, 0.16)), 0.9, { seed: i * 3 + 1, col: cy, push: 0.9 }); if (i % 2 === 0) k.drops(1 + (i / 2) % 3).set(g, c, { dir: X, spr: 0.65, spd: 5.4, grav: 4, r0: 0.15, life: 0.7, size: 0.022, drag: 2 }); Score.once(S, 'c' + i, g >= 0, () => { S.st.shake = Math.max(S.st.shake, 0.45); S.view.kick = Math.max(S.view.kick || 0, 0.10); if (i % 2 === 0) Sound.fx('blade', 0.8 + 0.06 * i); if (S.foe) S.foe.flash = 0.7; }); }
      /* quiet. Then what she left behind bursts */
      const land = th - 8 * dt; if (land > 0) { const f = V(...LANDS); k.splash(1).set(0.10 + 0.86 * q(land, 0, 0.9, 'out'), [f.x, 0, f.z - 0.1], { ax: [0, 1, 0.3], rad: 1.7, hgt: 0.7, r0: 0.3, wd: 0.10, gr: 0.9, cone: 0.6 }); k.drops(0).set(land, [f.x, 0.5, f.z], { dir: [0, 0.7, 0.7], spr: 1, spd: 3.4, grav: 2.2, r0: 0.4, life: 1.4, size: 0.016, drag: 2.4 }); }
      if (th > 6 * dt) { const sw = q(th, 7 * dt, hold, 'in2'), sh = q(tb, 0.02, 0.75, 'out'), rr = tb < 0 ? mix(0.05, 1.10, sw) : mix(1.55, 0, sh); if (rr > 0.03) { k.star(3).set(C, rr, tb < 0 ? 0.7 : 1, { seed: 4, col: cy, push: 0.2 }); k.star(4).set(C, rr * 0.62, 0.7, { seed: 9, rot: 0.4 + t, col: cy, push: 0.2 }); } k.glow(1).set(C, rr * 1.4 + 0.05, tb < 0 ? 0.55 * sw : 0.6 * (1 - sh), { col: [0.16, 0.60, 0.64] }); }
      if (tb > -0.01) { k.ring(0).set(C, mix(0.6, 3.1, q(tb, 0, 0.5, 'out')), 0.75 * (1 - q(tb, 0.10, 0.5)), { seed: 5, col: cy, k: 0.4 }); k.splash(0).set(tb / 0.95, [0, 0.35, 0], { ax: [0, 1, 0], rad: 2.4, hgt: 2.0, r0: 0.2, wd: 0.15, gr: 1.9, cone: 0.3 }); k.splash(2).set(tb / 1.15, [0, 0, 0], { rad: 2.8, hgt: 0.6, r0: 0.5, wd: 0.12, gr: 1.0, cone: 0.8 }); k.drops(1).set(tb, C, { dir: [0, 1, 0], spr: 1, spd: 6, grav: 4.5, r0: 0.4, life: 1.5, size: 0.026, drag: 2 }); }
    } };

  SCORES.tamsin.skill = { tail: 0.9, draw(S, k) {
    const { me, tw, ts, tb, T: t } = S, u = me.I.u, C = V(0, 0.96, 0), chest = k.pt(me, 'spine_03'); u.uTip.value = 0.6; const g = q(tw, 0.1, 0.6);
    for (let i = 0; i < 4; i++) around(k, i, V(0, 0, 0), t, { r0: mix(1.7, 1.16, q(tw, 0.1, 1)), r1: mix(1.4, 1.02, q(tw, 0.1, 1)), y0: 0.05, y1: mix(0.35, 1.3, q(tw, 0.2, 1)), w: 0.095, k: g, sp: 2.6, gap: 0.16, cut: 0.02 + 0.98 * q(ts, 0.05, 0.45) });
    k.splash(0).set(q(tw, 0.45, 1, 'lin') * 0.9 + 0.2 * clamp(ts / 0.3), [0, 0, 0], { rad: 1.0, hgt: 0.9, r0: 0.9, wd: 0.09, gr: 0.9, cone: 0.2 }); k.drops(0).set(t, [0, 0.3, 0], { dir: [0, 1, 0], spr: 0.5, spd: 2, grav: -0.4, r0: 1.0, life: 1.3, loop: 1, size: 0.016, drag: 0.8, al: g * (1 - q(tb, 0, 0.5)) });
    const o = q(ts, -0.10, 0.22, 'out'); if (o > 0 && tb < 0.5 && !me.balled) k.shell.set(C, 1.16 * (1 + 0.05 * Math.exp(-Math.max(0, ts) * 7) * Math.sin(ts * 30)), t, { open: o, sq: 1.03, crack: 0.5 * (1 - q(ts, 0.1, 0.5)), heat: 0.35 * (1 - q(ts, 0, 0.35)) });
    k.mantle.set(chest, k.rot(me, 'spine_03'), 0.55 * q(tw, 0.4, 1, 'back') * (1 - q(ts, 0.05, 0.4)), t, { amp: 0.8 }); if (ts > 0) { k.ring(0).set(C, mix(0.9, 2.1, q(ts, 0, 0.45, 'out')), 0.6 * (1 - q(ts, 0.08, 0.46)), { col: cy, k: 0.4 }); }
  } };
  /* what lasts: the ball of water stands round her, gets a dent for every blow, and cracks as it fills */
  const wall = FIELD.shield; FIELD.shield = (fx, a, w) => {
    if (!(w.by || '').startsWith('tamsin.skill')) return wall(fx, a, w); const k = keepsake(fx), hits = []; let g = (fx.scores || []).some(S => S.me === a && S.key === 'skill') ? 1.05 : 0, t = 0; /* the ball of the move becomes the ball that stays, without a gap */ return { ms: [k.o], tick: dt => { t += dt; a.balled = 1; g = settle(g, 1, dt, 7); hits.forEach(h => { h.t += dt; }); while (hits.length && hits[0].t > 1.2) hits.shift(); const p = a.root.position; k.place(V(p.x, a.lift || 0, p.z), a.root.rotation.y, a.big); k.begin(t); k.shell.set([0, 0.96, 0], 1.10 * g, t, { open: 1, sq: 1.03, crack: 0.12 + 0.6 * clamp((a.u.held || 0) / (a.u.maxHp * 0.25)), hits: hits.slice(-4).map(h => ({ d: h.d, a: 0.8 * Math.exp(-h.t * 4), p: h.t * 24 })) }); k.end(); }, tap: p => { const d = k.in(p).sub(V(0, 0.96, 0)).normalize(); hits.push({ d, t: 0 }); }, end: why => { a.balled = 0; letGo(fx, k); if (why === 'broken') { const c = a.at(0.52); fx.water(c, 46, { speed: 5, up: 3, spread: 0.6 }); fx.rings(low(a.home), 'tamsin', { r: 3.4, n: 2, life: 0.6, wide: 0.3 }); Sound.fx('tide', 1.4); } } };
  };
}

/* ============================== Orin Vale ============================== */
{ const { q, on, helix, coil, bez, rand, V3 } = Inked, gold = INKY.gold, blue = INKY.blue;
  const windUp = (k, t, al, o = {}) => { for (let i = 0; i < (o.n || 3); i++) { const c = o.c || [0, 0, 0], h = helix({ a0: i / (o.n || 3) * TAU + t * (o.sp || 2.2), turns: 0.9 + 0.15 * i, r0: (o.r0 || 0.62) + 0.08 * i, r1: (o.r1 || 0.95) + 0.10 * i, y0: (o.y0 || 0) + 0.10 * i, y1: (o.y1 || 1.7) + 0.18 * i, wob: 0.10, c }); k.band(i).set(h, s => (o.w || 0.075) * Math.pow(Math.sin(Math.PI * clamp(s * 0.94 + 0.03)), 0.8) * (1 + 0.3 * Math.sin(s * 7 + i)), { flat: 0.12, twist: 0.6 }); k.band(i).time(t + i, o.cut || 0.04, al); } };
  const motes = (k, t, al, o = {}) => { const r = rand(o.seed || 5), c = o.c || [0, 0, 0]; for (let i = 0; i < (o.n || 22); i++) { const a = r() * TAU + t * (0.15 + 0.25 * r()), R = (o.R || 1.5) * (0.45 + 0.8 * r()), y = ((r() * 2.4 + t * (0.10 + 0.16 * r())) % 2.4) - 0.25; k.nodes.put([c[0] + Math.cos(a) * R, y + (o.y || 0), c[2] + Math.sin(a) * R], 0.026 + 0.055 * r() * r(), al * (0.35 + 0.65 * Math.abs(Math.sin(t * 1.7 + i * 2.1))) * smooth(-0.25, 0.1, y) * (1 - smooth(1.8, 2.15, y)), i, r() > 0.55 ? 1 : 0, i); } };
  /* the stars on his body, and which of them are joined */
  const BODY = [['head', [0, 0.30, 0.02]], ['neck_01', [0, 0, 0.10]], ['upperarm_l', [0.10, 0.09, 0]], ['upperarm_r', [-0.10, 0.09, 0]], ['lowerarm_l', [0, 0.03, -0.05]], ['lowerarm_r', [0, 0.03, -0.05]], ['hand_l', [0.10, 0, 0.02]], ['hand_r', [-0.10, 0, 0.02]], ['spine_03', [0, 0.03, 0.20]], ['spine_01', [0.17, 0.02, 0.05]], ['spine_01', [-0.17, 0.02, 0.05]], ['pelvis', [0, -0.02, 0.18]], ['thigh_l', [0.12, -0.16, 0.06]], ['thigh_r', [-0.12, -0.16, 0.06]], ['calf_l', [0.03, 0, 0.11]], ['calf_r', [-0.03, 0, 0.11]], ['foot_l', [0.02, -0.04, 0.12]], ['foot_r', [-0.02, -0.04, 0.12]], ['spine_03', [0.42, 0.34, -0.25]], ['spine_03', [-0.46, 0.38, -0.25]], ['pelvis', [0.34, -0.62, -0.34]], ['pelvis', [-0.34, -0.62, -0.34]]];
  const JOIN = [[0, 1], [1, 8], [8, 2], [8, 3], [2, 4], [3, 5], [4, 6], [5, 7], [8, 9], [8, 10], [9, 11], [10, 11], [11, 12], [11, 13], [12, 14], [13, 15], [14, 16], [15, 17], [2, 18], [3, 19], [9, 20], [10, 21], [0, 18], [0, 19]];
  /* f: how much of the figure has been drawn, 0 to 1 */
  const figure = (k, a, f, al, t) => { const B = BODY.map(([b, o]) => k.pt(a, b, o)); B.forEach((p, i) => k.nodes.put(p, (0.085 + 0.045 * (i % 3 === 0 ? 1 : 0)) * q(f, i / 34, i / 34 + 0.16, 'back'), al, i + t * 0.6, i % 4 === 1 ? 1 : 0, i)); JOIN.forEach(([a0, b0], i) => k.links.put(B[a0], B[b0], 0.024, 0.95 * al, q(f, 0.30 + i / 40, 0.45 + i / 40), i % 5 === 2 ? 1 : 0)); }; SCORES.figure = figure; SCORES.windUp = windUp; SCORES.motes = motes;
  SCORES.orin.gather = { draw(S, k) { const t = S.T, g = q(t, 0, 0.7) * (1 - q(t, S.W, S.end)); figure(k, S.me, clamp(t / Math.max(0.5, S.W * 0.8)), g, t); windUp(k, t, 0.8 * g, { n: 3, r0: 1.1, r1: 0.7, y0: -0.1, y1: 1.3, w: 0.07 }); motes(k, t, g, { n: 24, R: 1.6 }); k.flow(0).set(t, [0, 1.1, 0], [0, 1, 0], { R: 2.2, w: 0.012, al: 0.6 * g, sq: 0.8, rate: 1.2, hue: 0 }); } };

  /* a crystal closes round him, and he is somewhere else */
  SCORES.orin.quick = { tail: 1.2,
    body(a, act, foe) {
      const r = a.root, H = act.mv.hits[0], t = act.t, y = angle(a.home, foe.home), c = Math.cos(y), n = Math.sin(y), at = (x, z) => V(foe.home.x + x * c + z * n, 0, foe.home.z - x * n + z * c), A = at(0.35, -1.25), B = at(-0.20, 1.45); a.lift = 0; a.run = 0; a.stepB = B;
      if (act.phase === 'wind') { const p = clamp(t / act.wind); a.anim.play('quick', 14 / 24 * easeOut(p), 0.16); r.position.lerp(a.home, 1 - Math.exp(-a.dt * 10)); a.veiled = p > 0.965; a.tenseGoal = p; return; }
      if (act.phase === 'strike') {
        const come = H - 0.24; if (t < come) { const u = mid(clamp(t / come)); a.veiled = true; r.position.copy(a.home).lerp(A, u); a.anim.play('quick', 16 / 24, 0.01); return; }
        a.veiled = false; const u = (t - come) / 0.24; if (u < 1) { a.anim.play('quick', mix(16, 23, u) / 24, 0.02); r.position.copy(A).lerp(at(0, 0.2), u * u); a.lift = 0.10 * (1 - u); return; }
        const v = clamp((t - H) / 0.16); r.position.copy(at(0, 0.2)).lerp(B, easeOut(v)); a.lift = 0.10 * Math.sin(v * Math.PI); a.anim.play('quick', Math.min(40, 23 + (t - H) * 24 * 1.0) / 24, 0.06); return;
      }
      /* the way back is the same trick */
      const R = act.recover, u = act.t / R; if (u < 0.30) { a.anim.play('quick', (40 + 8 * u) / 24, 0.12); r.position.copy(B); a.veiled = u > 0.26; } else if (u < 0.55) { a.veiled = true; r.position.copy(B).lerp(a.home, mid((u - 0.30) / 0.25)); } else { a.veiled = false; r.position.copy(a.home); a.loop('idle', 1, 0.01); }
    },
    draw(S, k) {
      const { me, E, tw, ts, th, tb, H, hold, T: t } = S, u = me.I.u, A = V(0, 1.08, 0), D = E.z, P = [A, V(-1.25, 2.2, D * 0.30), V(1.20, 0.75, D * 0.55), V(-0.75, 1.75, D * 0.78), V(0.35, 1.15, D - 1.25)], Z = V(-0.20, 1.0, D + 1.45); u.uHotB.value = ts < 0 ? q(tw, 0.80, 0.97) : ts < H ? 0.75 * (1 - q(ts, H - 0.14, H + 0.02)) : 0; u.uWind.value = 0.6;
      if (ts < 0.02) { const c = q(tw, 0.05, 0.55), cl = q(tw, 0.80, 0.985, 'in2'), r = mix(0.82, 0.004, cl); k.cryst.set(A, r, mix(1.40, 1.75, cl), t, { k: c, heat: 0.9 * q(tw, 0.78, 0.97), ry: t * 0.6 }); for (let i = 0; i < 14; i++) k.nodes.put(k.cryst.pt(i), (i === 0 || i === 13 ? 0.17 : 0.10) * q(tw, 0.02 + i * 0.03, 0.18 + i * 0.03, 'back'), 1, t * 2 + i, i % 2, i); for (const [a, b] of k.cryst.e) k.links.put(k.cryst.pt(a), k.cryst.pt(b), 0.016, 0.55, q(tw, 0.12, 0.5), (a + b) % 2); windUp(k, t * 1.5, 0.75 * on(tw, 0.05, 0.98, 0.3, 0.15), { n: 3, r0: 0.95, r1: 0.6, y1: 1.6, w: 0.05 }); k.glow(0).set(A, 1.3, 0.4 * c, { col: [0.80, 0.70, 0.55] }); }
      /* gone: a star where he stood, then one after another on the way */
      const fl = on(ts, -0.05, 0.22, 0.05, 0.2); if (fl > 0) k.nodes.put(A, 1.15 * fl, 1, 0, 0, 1); if (ts > 0 && ts < 0.55) { const r = rand(6), g = ts / 0.55; for (let i = 0; i < 40; i++) { const z = r() * 2 - 1, a = r() * TAU, c = Math.sqrt(1 - z * z), R = 0.25 + 1.4 * r() * (1 - Math.pow(1 - g, 3)); k.nodes.put([A.x + Math.cos(a) * c * R, A.y + z * R * 1.2, A.z + Math.sin(a) * c * R], 0.03 + 0.06 * r() * r(), (1 - g) * (0.5 + 0.5 * Math.sin(t * 48 + i)), i + t, i % 2, i); } }
      if (ts > -0.02 && th < 0.8) { const step = (H - 0.24) / 4, fade = 1 - q(th, 0.15, 0.7); for (let i = 1; i < 5; i++) { const g = ts - i * step; k.nodes.put(P[i], (0.17 + 0.20 * on(g, 0, 0.22, 0.04, 0.16)) * q(g, -0.12, 0.02, 'back') * fade, 1, t + i, i % 2, i); k.links.put(P[i - 1], P[i], 0.026, 0.9 * fade, q(ts, (i - 1) * step, i * step), i % 2); if (g > -step && g < 0.16) k.beam(i % 2).set(P[i - 1], P[i], 0.085 * (1 - q(g, 0, 0.16)), t, { hd: q(g, -step, 0, 'out'), tl: q(g, -step * 0.4, 0.14), al: 1 - q(g, 0.04, 0.16), tp0: 0.5 }); } k.links.put(P[4], Z, 0.026, 0.9 * fade, q(ts, H - 0.08, H + 0.1), 0); }
      /* through, and out on the other side */
      if (ts > H - 0.1) { const X = V(-0.18, -0.10, 1).normalize(), Y = V3().crossVectors(X, V(0.35, 0.25, 1)).normalize(), c = V(E.x, 1.18, D); k.gold(0).shape(c.clone().addScaledVector(Y, -0.60), X, Y, 1.55, 0.25, 2.9, 0.70, 0.10); k.gold(0).play(q(ts, H - 0.08, H + 0.07, 'out'), q(ts, H + 0.10, H + 0.42, 'in2'), 1, 4); k.beam(0).set(c.clone().addScaledVector(X, -1.6), c.clone().addScaledVector(X, 2.4), 0.13 * (1 - q(th, 0.02, 0.24)), t, { hd: q(ts, H - 0.10, H + 0.04, 'out'), tl: q(ts, H, H + 0.22), tp0: 0.5 }); k.star(0).set(c, 1.1 * (1 - q(th, 0.02, 0.30)), 1 - q(th, 0.08, 0.30), { seed: 5, col: [1, 0.80, 0.46] }); k.sparks(0).set(th, c, { dir: X, spr: 0.6, spd: 6.5, grav: 6, size: 0.012, r0: 0.1, life: 0.8 }); if (th > 0) k.puff(0).set(th / 0.9, [Z.x, 0.06, Z.z], { ax: [0, 1, 0], R: 1.2, size: 0.22, up: 0.25, flat_: 1, r0: 0.2 }); }
      /* the cut stays on the rival as a line of stars, and then goes off */
      if (th > 0 && tb < 0.5) { const c = V(E.x, 0, D), pts = [[-0.42, 1.72, -0.18], [-0.12, 1.36, -0.30], [0.16, 1.10, -0.30], [0.40, 0.70, -0.20]].map(p => c.clone().add(V(...p))), al = 1 - q(tb, 0.05, 0.4); pts.forEach((p, i) => { k.nodes.put(p, (0.11 + 0.10 * q(th, hold * 0.4, hold)) * q(th, 0.02 + i * 0.03, 0.12 + i * 0.03, 'back'), al, t * 3 + i, 0, i); if (i) k.links.put(pts[i - 1], p, 0.026, al, q(th, 0.03 + i * 0.03, 0.12 + i * 0.03), 0); }); }
      if (tb > -0.01) { const c = V(E.x, 1.18, D); k.star(1).set(c, 1.20 * (1 - q(tb, 0.02, 0.32)), 0.95 * (1 - q(tb, 0.08, 0.32)), { seed: 8, col: [1, 0.80, 0.46] }); k.ring(0).set(c, mix(0.3, 2.0, q(tb, 0, 0.42, 'out')), 0.8 * (1 - q(tb, 0.08, 0.42)), { col: [1, 0.80, 0.46], k: 0.45 }); k.sparks(1).set(tb, c, { dir: [0, 0.4, 0.6], spr: 0.95, spd: 7, grav: 6.5, size: 0.014, r0: 0.15, life: 1.0 }); k.puff(1).set(tb / 1.0, c, { ax: [0, 0, 1], R: 1.0, size: 0.34, up: 0.5, flat_: 0, r0: 0.15, lo: [0.17, 0.14, 0.31], md: [0.46, 0.40, 0.62], hi: [0.98, 0.84, 0.70], gl: 0.6 }); }
      /* home */
      const rt = S.act.phase === 'recover' && !S.loose ? S.act.t / S.act.recover : -1; if (rt > 0.12) { k.nodes.put(Z, 1.0 * on(rt, 0.14, 0.52, 0.12, 0.26), 1, 0, 0, 1); k.links.put(Z, A, 0.028, 1 - q(rt, 0.62, 0.9), q(rt, 0.28, 0.54), 1); k.nodes.put(A, 1.2 * on(rt, 0.46, 0.86, 0.10, 0.3), 1, 0, 0, 2); }
    } };

  /* the bow, three rings to aim through, and one line of light */
  SCORES.orin.strong = { tail: 1.5,
    body(a, act, foe) { a.lift = 0; const c = a.asset.clips.strong, h = c.h[0]; if (act.phase === 'wind') { const p = clamp(act.t / act.wind); a.anim.play('strong', p < 0.8 ? 21 / 24 * easeOut(p / 0.8) : mix(21 / 24, h, Math.pow((p - 0.8) / 0.2, 1.5)), 0.2); a.root.position.lerp(a.home, 1 - Math.exp(-a.dt * 10)); a.tenseGoal = 0; return; } const t = act.phase === 'strike' ? act.t : act.strike + act.t; if (act.phase === 'recover' && act.t > act.recover - 0.34) a.loop('idle', 1, 0.34); else a.anim.play('strong', Math.min(a.anim.len('strong'), h + t * 0.9), 0.08); },
    draw(S, k) {
      const { me, E, tw, ts, th, tb, H, hold, T: t } = S, Lh = k.pt(me, 'hand_l', [0.07, -0.03, 0]), Rh = k.pt(me, 'hand_r', [-0.09, -0.02, 0]), aim = V(E.x, 1.35, E.z), rel = ts >= 0, c0 = q(tw, 0.12, 0.42, 'out'), ax = aim.clone().sub(Lh).normalize(), full = 1 + (S.act.mv.waited || 0); me.I.u.uWind.value = 0.75; if (me.I.weapon) me.I.weapon(1 - q(tw, 0.06, 0.18) + q(tb, 0.35, 0.6));
      if (!rel) { const up = V(0, 1, 0), T1 = Lh.clone().addScaledVector(up, 1.10 * c0).addScaledVector(ax, -0.34 * c0), T2 = Lh.clone().addScaledVector(up, -1.10 * c0).addScaledVector(ax, -0.32 * c0), C1 = Lh.clone().addScaledVector(up, 0.50).addScaledVector(ax, 0.20), C2 = Lh.clone().addScaledVector(up, -0.50).addScaledVector(ax, 0.20); [[C1, T1], [C2, T2]].forEach(([C, T0], i) => { k.com(i).set(bez(Lh, C, T0), s => 0.050 * (1 - 0.6 * s) * c0, { flat: 0.5, ref: [1, 0, 0] }); k.com(i).time(t * 2, 0.05, c0, 0, 0.35); }); k.nodes.put(T1, 0.17 * c0, 1, t * 2, 0, 1); k.nodes.put(T2, 0.17 * c0, 1, -t * 2, 0, 2); k.nodes.put(Lh, 0.12 * c0, 0.9, t, 0, 3); const g = q(tw, 0.30, 0.72); k.links.put(T1, Rh, 0.014, 0.95 * g); k.links.put(T2, Rh, 0.014, 0.95 * g); k.beam(0).set(Rh, Rh.clone().addScaledVector(ax, mix(0.1, 1.30, g)), 0.022 * g * (1 + 0.12 * Math.sin(t * 50)), t, { al: g }); k.nodes.put(Rh.clone().addScaledVector(ax, mix(0.1, 1.34, g)), 0.18 * g, 1, t * 3, 0, 4);
        /* the longer he has waited, the more rings there are */
        const n = 3 + Math.round((full - 1) / 0.22); for (let i = 0; i < n; i++) { const s = q(tw, 0.36 + i * 0.36 / n, 0.52 + i * 0.36 / n, 'back'); if (s <= 0) continue; const C = Lh.clone().addScaledVector(ax, 0.42 + 0.46 * i), R = (0.20 + 0.11 * i) * s, X = V3().crossVectors(ax, up).normalize(), Y = V3().crossVectors(X, ax).normalize(), m = 18; let pv = null; for (let j = 0; j <= m; j++) { const a = j / m * TAU + t * (i % 2 ? -1.6 : 1.6), p = C.clone().addScaledVector(X, Math.cos(a) * R).addScaledVector(Y, Math.sin(a) * R); if (pv) k.links.put(pv, p, 0.020, 0.85 * s, 1, i % 2); pv = p; if (j % 6 === 0 && j < m) k.nodes.put(p, 0.08 * s, 1, a, i % 2, j + i * 9); } }
        k.flow(0).set(t, Lh, ax, { R: 1.7, w: 0.012, turn: 2.9, al: 0.65 * on(tw, 0.12, 1.02, 0.2, 0.06), sq: 1.3, rate: 1.4, hue: 0 }); k.glow(0).set(Lh, 0.8 * g, 0.18 * g, { col: [0.75, 0.66, 0.55] }); motes(k, t, 0.8 * c0, { n: 16, R: 1.6 }); return; }
      if (!S.m.A) { S.m.A = Lh.clone().addScaledVector(ax, 0.10); S.m.ax = ax.clone(); } const A = S.m.A, X = S.m.ax, L = A.distanceTo(aim), far = A.clone().addScaledVector(X, L).add(V(0, 0, 0)), B = A.clone().addScaledVector(X, 30).add(V(0, 9.5, 0)), end = A.clone().addScaledVector(X, L + 0.2), w = 0.23 * mix(1, 0.16, q(th, 0.02, hold * 0.8)) * (1 - q(tb, 0.05, 0.4));
      k.beam(0).set(A, end, w, t, { hd: q(ts, 0, H * 0.9, 'out'), tp0: 0.02, al: 1 - q(tb, 0.08, 0.4) }); if (th > -0.02) k.beam(1).set(end, B, w * 1.1, t, { hd: q(th, 0, 0.35, 'out'), tp0: 0.02, al: (1 - q(tb, 0.05, 0.5)) });
      for (let i = 0; i < 2; i++) { k.band(i).set(coil(A, end, { r0: 0.16, r1: 0.50, turns: 4, a0: i * Math.PI + t * 9 }), s => 0.070 * Math.pow(Math.max(0, Math.sin(Math.PI * s)), 0.7) * mix(1, 0.4, q(ts, 0.2, H + hold)), { flat: 0.12 }); k.band(i).time(t * 2.4 + i, mix(0.02, 0.95, q(ts, H, H + hold + 0.2)), 0.95); }
      k.sparks(0).set(ts, A, { dir: X, spr: 0.35, spd: 9, grav: 3, size: 0.014, r0: 0.05, life: 0.8 }); k.puff(0).set(ts / 0.80, A.clone().addScaledVector(X, 0.45), { ax: X, R: 0.85, size: 0.17, up: 0.2, flat_: 1, r0: 0.24, lo: [0.20, 0.17, 0.37], md: [0.46, 0.42, 0.68], hi: [0.88, 0.80, 0.90], gl: 0.1 }); k.ring(0).set(A.clone().addScaledVector(X, 0.3), mix(0.2, 1.35, q(ts, 0, 0.36, 'out')), 0.8 * (1 - q(ts, 0.05, 0.34)), { col: [1, 0.80, 0.46], k: 0.5 }); k.star(0).set(A, 0.80 * (1 - q(ts, 0, 0.28)), 0.9 * (1 - q(ts, 0.04, 0.28)), { seed: 2, col: [1, 0.80, 0.46] });
      if (th > -0.02) { const c = aim.clone().addScaledVector(X, -0.15); k.star(1).set(c, 1.5 * (1 - q(th, 0.02, 0.42)) + 0.55 * on(th, 0.2, hold + 0.1, 0.2, 0.1), 0.95, { seed: 9 + Math.floor(t * 8) % 3, col: [1, 0.80, 0.46] }); k.ring(1).set(c, mix(0.3, 1.8, q(th, 0, 0.44, 'out')), 0.8 * (1 - q(th, 0.08, 0.44)), { col: [1, 0.70, 0.36], k: 0.5 }); k.sparks(1).set(th % 0.5, c, { dir: [0, 0.3, 0.9], spr: 0.8, spd: 7, grav: 6, size: 0.015, r0: 0.1, life: 0.9, al: 1 - q(tb, 0, 0.3) }); }
      if (tb > -0.01) { const c = aim; k.star(2).set(c, 1.65 * (1 - q(tb, 0.02, 0.42)), 0.95 * (1 - q(tb, 0.10, 0.42)), { seed: 3, col: [1, 0.80, 0.46] }); k.ring(2).set(c, mix(0.5, 3.0, q(tb, 0, 0.5, 'out')), 0.8 * (1 - q(tb, 0.10, 0.5)), { col: [1, 0.76, 0.42], k: 0.4 }); k.puff(1).set(tb / 1.3, c.clone().addScaledVector(X, 0.4), { ax: X, R: 1.6, size: 0.52, up: 0.5, flat_: 0, r0: 0.25, lo: [0.16, 0.12, 0.26], md: [0.44, 0.34, 0.52], hi: [1.0, 0.80, 0.62], gl: 0.9 }); k.sparks(2).set(tb, c, { dir: [X.x, 0.35, X.z], spr: 0.85, spd: 9, grav: 6, size: 0.017, r0: 0.15, life: 1.2 }); /* and far away, over the edge of the field, a star answers */ const o = q(tb, 0, 0.35, 'out') * (1 - q(tb, 0.7, 1.4)); k.nodes.put(B, 4.2 * o, o, 0, 0, 1); }
    } };

  /* two stars, the line between them, and a disc of glass that opens from it. What is left of it goes to everybody */
  SCORES.orin.skill = { at: 'team', tail: 1.1, draw(S, k) {
    const { me, team, tw, ts, tb, hold, T: t } = S, R = 1.72, C = V(0, 1.30, 1.05), s1 = q(tw, 0.55, 0.85, 'back'), op = q(ts, 0.02, 0.34), fd = 1 - q(tb, 0.05, 0.5), n = V(-R, 0, 0).applyAxisAngle(V(0, 0, 1), -0.168), A = C.clone().add(n), B = C.clone().sub(n), me0 = k.in(me.home); me.I.u.uWind.value = 0.4;
    windUp(k, t, 0.75 * on(tw, 0.05, 1.3, 0.3, 0.3) * (1 - q(ts, 0.05, 0.4)), { n: 3, r0: 0.7, r1: 0.95, y1: 1.5, w: 0.06, c: [me0.x, 0, me0.z] }); motes(k, t, 0.8 * q(tw, 0.2, 0.6) * fd, { n: 22, R: 2.2 });
    const hd = k.pt(me, 'hand_l', [0.09, -0.045, 0]); k.nodes.put(hd, 0.14 * q(tw, 0.25, 0.5, 'back') * fd, 0.95, t * 2, 0, 5); k.links.put(hd, A, 0.018, 0.7 * (1 - q(ts, 0.1, 0.4)), q(tw, 0.45, 0.8), 1); k.links.put(hd, B, 0.018, 0.7 * (1 - q(ts, 0.1, 0.4)), q(tw, 0.45, 0.8), 1);
    if (s1 > 0) { k.nodes.put(A, 0.28 * s1, fd, t * 0.7, 0, 1); k.nodes.put(B, 0.28 * s1, fd, -t * 0.7, 0, 2); k.links.put(A, B, 0.032, (1 - 0.65 * op) * fd, q(tw, 0.80, 1.0, 'in2'), 0); }
    if (op > 0) { k.pane.set(C, new THREE.Quaternion(), R * (1 + 0.06 * q(tb, 0, 0.3, 'out')), t, { k: op, al: fd, sweep: mix(-1.5, 1.6, q(ts, 0.20, 0.30 + hold)), cut: mix(0, 0.95, q(tb, 0.05, 0.5)), heat: 0.6 * on(ts, 0.18, 0.55, 0.08, 0.25) }); for (let i = 0; i < 8; i++) { const a = i * Math.PI / 4 + t * 0.15; k.nodes.put(C.clone().add(V(Math.cos(a) * R, Math.sin(a) * R, 0)), (i % 2 ? 0.08 : 0.13) * q(ts, 0.20 + i * 0.02, 0.36 + i * 0.02, 'back'), fd, t + i, i % 2, i); } k.glow(0).set(C.clone().add(V(0, 0, -0.3)), 1.9, 0.22 * op * fd, { col: [0.45, 0.55, 0.95] }); }
    if (tb > 0) team.forEach((a, i) => { const p = k.in(a.at(0.62)), u = q(tb, 0.05 + i * 0.05, 0.42 + i * 0.05), s = C.clone().add(V((i - 1) * 0.6, 0.3 - 0.3 * Math.abs(i - 1), 0)), m = s.clone().lerp(p, 0.5).add(V(0, 0.8, 0.2)), P = bez(s, m, p); if (u < 1) { k.nodes.put(P(u), 0.26, 1, t * 5, i % 2, i); k.links.put(P(Math.max(0, u - 0.18)), P(u), 0.03, 0.8, 1, i % 2); } else { k.nodes.put(p, 0.75 * (1 - q(tb, 0.42 + i * 0.05, 0.75 + i * 0.05)), 1, 0, 0, i); } });
  } };
  /* what lasts: a small disc in front of everybody, and it takes the next blow */
  FIELD['ward+'] = (fx, a) => { const k = keepsake(fx); let g = 0, t = 0; const Q = new THREE.Quaternion(); return { ring: 'orin', ms: [k.o], tick: dt => { t += dt; g = settle(g, 1, dt, 6); const p = a.root.position, h = a.h * a.big; k.place(V(p.x, 0, p.z), a.root.rotation.y, 1); k.begin(t); const s = a.slot === 0 ? 1 : a.slot === 2 ? -1 : 1, C = V(0.10 * s, h * 0.60 + 0.03 * Math.sin(t * 1.7), 0.74), R = 0.44 * g; Q.setFromEuler(new THREE.Euler(-0.10, 0.18 * s, 0.1 * Math.sin(t * 0.6))); k.pane.set(C, Q, R, t, { k: 1, al: 0.62, sweep: ((t * 0.5) % 4) - 1.6 }); for (let i = 0; i < 4; i++) { const q0 = i * Math.PI / 2 + t * 0.5; k.nodes.put(V(Math.cos(q0) * R, Math.sin(q0) * R, 0).applyQuaternion(Q).add(C), 0.055 * g, 0.9, t + i, i % 2, i); } k.end(); }, end: () => { const w = k.o.position.clone(), y = a.root.rotation.y; letGo(fx, k); const c = V(w.x + Math.sin(y) * 0.74, a.h * a.big * 0.60, w.z + Math.cos(y) * 0.74); if (a.u && !a.u.ko) fx.star(c, 'orin', { r: 0.42, n: 8, fat: 0.6, life: 0.24 }); } }; };
}

/* ============================== The Gaoler ============================== */
{ const { q, on, bez, coil, helix, swell, rand, V3 } = Inked, em = INKY.ember, coal = { lo: [0.10, 0.07, 0.10], md: [0.28, 0.18, 0.22], hi: [0.86, 0.50, 0.34] };
  const blast = (k, i, tb, c, o = {}) => { const r = o.r || 1; if (tb < -0.01) return; k.star(i).set(c, 1.25 * r * (1 - q(tb, 0.02, 0.34)), 0.95 * (1 - q(tb, 0.08, 0.34)), { seed: 3 + i * 2, col: [1, 0.62, 0.28] }); k.ring(i).set(c, mix(0.3, 2.1 * r, q(tb, 0, 0.42, 'out')), 0.8 * (1 - q(tb, 0.08, 0.44)), { col: em, seed: 2 + i, k: 0.45 }); k.blaze(i).set(tb / 0.9, [c.x, 0, c.z], { ax: [0, 1, 0], rad: 1.5 * r, hgt: 1.9 * r, r0: 0.25, wd: 0.15 * r, gr: 1.1, cone: 0.4 }); k.sparks(i).set(tb, c, { dir: [0, 0.8, 0.2], spr: 0.9, spd: 6.5, grav: 5, size: 0.014, r0: 0.2, life: 1.2, col: [1, 0.50, 0.18] }); k.puff(i).set(tb / 1.2, c, { ax: [0, 1, 0], R: 1.1 * r, size: 0.42 * r, up: 0.9, flat_: 0, r0: 0.2, ...coal, gl: 0.8 }); };
  SCORES.blast = blast;
  SCORES.gaoler.gather = { draw(S, k) { const t = S.T, g = q(t, 0.05, 0.6) * (1 - q(t, S.W, S.end)); for (let i = 0; i < 5; i++) { const bx = (i - 2) * 0.62, b = V(bx, 0, -0.75 - 0.2 * (i % 2)), h = V(bx * 1.25 + 0.12 * Math.sin(t * 1.6 + i), mix(0.2, 2.2 + 0.3 * Math.sin(i * 2.1), g), -0.15 + 0.15 * Math.sin(t * 1.3 + i * 2)); k.chain(i).set(bez(b, b.clone().add(V(0.1 * Math.sin(t + i), h.y * 0.9, -0.3)), h.clone().add(V(0, 0.55, -0.1)), h), 0.15, t, { gl: 0.7 * g, h1: g, tw: 3 + i }); } k.sparks(0).set(t, [0, 0.1, -0.3], { dir: [0, 1, 0], spr: 0.4, spd: 2.4, grav: -0.8, r0: 0.9, life: 1.3, loop: 1, size: 0.008, col: [1, 0.45, 0.16], al: g }); } };

  /* one chain out of the sleeve, straight through whatever is in the way */
  SCORES.gaoler.quick = { tail: 0.9, draw(S, k) {
    const { me, E, tw, ts, th, tb, H, T: t } = S, h = k.pt(me, 'hand_r', [-0.09, -0.02, 0.02]), aim = V(E.x, 1.12, E.z - 0.12), d = aim.clone().sub(h).normalize(); let path, h1 = 1, gl = 0.5, jit = 0;
    if (ts < 0) { const g = q(tw, 0.20, 0.95), a = t * 3; path = bez(h, h.clone().add(V(-0.25, -0.35 * g, 0.10)), h.clone().add(V(0.10 + 0.25 * Math.sin(a), -0.85 * g, 0.15 + 0.25 * Math.cos(a))), h.clone().add(V(0.35 * Math.sin(a + 0.9), -0.65 * g, 0.35 * Math.cos(a + 0.9)))); h1 = g; gl = 0.4 + 0.7 * g; }
    else { const s = q(ts, 0.0, H, 'in2'), bk = q(tb, 0.10, 0.42), tip = h.clone().addScaledVector(d, 0.45).lerp(aim, s).lerp(h.clone().addScaledVector(d, 0.3), bk), wob = (1 - q(th, 0, 0.12)) * 0.35 + 0.45 * bk * (1 - bk); jit = th > 0 && tb < 0 ? 0.018 * Math.sin(t * 70) : 0; const m1 = h.clone().lerp(tip, 0.35).add(V(0.3 * wob * Math.sin(t * 16), wob * 0.9 + jit, 0)), m2 = h.clone().lerp(tip, 0.70).add(V(-0.3 * wob * Math.sin(t * 14), 0.5 * wob - jit, 0)); path = bez(h, m1, m2, tip); h1 = 1 - q(tb, 0.36, 0.52); gl = 0.9 + 0.6 * on(th, 0, 0.5, 0.05, 0.3); }
    k.chain(0).set(path, 0.155, t, { gl, h1, tw: 4, tip: 2.3, heat: 0.55 * on(tb, -0.12, 0.2, 0.12, 0.2) }); k.glow(0).set(h, 0.45 + 0.35 * tw, 0.55 * tw * (1 - q(ts, 0.1, 0.4)), { col: em }); k.sparks(3).set(t, h, { dir: [0, 1, 0], spr: 0.8, spd: 1.6, grav: -0.5, r0: 0.12, life: 0.8, loop: 1, size: 0.007, col: [1, 0.45, 0.16], al: tw * (1 - q(ts, 0, 0.3)) });
    if (th > -0.01) { k.star(0).set(aim, 0.95 * (1 - q(th, 0.02, 0.30)), 1 - q(th, 0.08, 0.30), { seed: 7, col: [1, 0.62, 0.28] }); k.sparks(0).set(th, aim, { dir: d, spr: 0.55, spd: 7, grav: 6, size: 0.013, r0: 0.08, life: 0.7, col: [1, 0.55, 0.20] }); k.ring(2).set(aim, mix(0.2, 1.3, q(th, 0, 0.3, 'out')), 0.8 * (1 - q(th, 0.08, 0.34)), { col: em }); }
    blast(k, 1, tb, V(E.x, 1.05, E.z), { r: 0.85 });
  } };

  /* ten chains come up behind him like something that has been waiting, and go over his shoulders */
  SCORES.gaoler.strong = { tail: 1.2, whole: 1, draw(S, k) {
    const { foes, tw, ts, th, tb, H, hold, T: t } = S, n = S.st.quality && S.st.quality.light ? 6 : 10, L = foes.filter(f => f && f.u).map(f => k.in(f.home)); if (!L.length) return; const r = rand(17);
    for (let i = 0; i < n; i++) { const c = [r(), r(), r(), r()], x0 = (i - (n - 1) / 2) * (4.6 / n), j = i % L.length, f = L[j], b = V(x0 * 0.9, 0, -0.75 - 0.35 * c[0]), g = q(tw, 0.12 + 0.045 * i, 0.58 + 0.03 * i), hv = V(x0 * 1.15 + 0.10 * Math.sin(t * 1.7 + i * 2), 2.35 + 0.55 * c[1] - 0.10 * Math.abs(x0) + 0.06 * Math.sin(t * 2.3 + i), 0.10 + 0.35 * c[2]), a = (Math.floor(i / L.length) + 0.5) * 2.1 + j, aim = V(f.x + 0.26 * Math.cos(a), 0.75 + 0.75 * c[3], f.z + 0.16 * Math.sin(a) - 0.1), s = q(ts, 0.012 * i, H * (0.86 + 0.014 * i), 'in2'), jit = th > 0 && tb < 0 ? 0.016 * Math.sin(t * 64 + i * 2) : 0, bk = q(tb, 0.10 + 0.02 * i, 0.62 + 0.02 * i, 'in2');
      const tip = hv.clone().lerp(aim, s), m1 = b.clone().add(V(x0 * 0.25, 2.2 + c[1], -0.35 + 0.25 * s)), m2 = tip.clone().lerp(b, mix(0.10, 0.30, s)).add(V(0, mix(0.75, 1.0, s) * (1 - 0.35 * q(th, 0, 0.15)) + jit, mix(-0.05, 0, s))); k.chain(i).set(bez(b, m1, m2, tip.add(V(jit, 0, 0))), 0.17, t, { gl: 0.35 + 0.5 * g + 0.8 * on(ts, H - 0.05, H + hold + 0.2, 0.1, 0.3), h1: g * (1 - bk), tw: 4 + i % 3, tip: 2.2, heat: 0.5 * on(tb, -0.14, 0.22, 0.14, 0.22) }); }
    k.sparks(3).set(t, [0, 0.05, -0.8], { dir: [0, 1, 0], spr: 0.5, spd: 2.6, grav: -0.9, r0: 1.4, life: 1.4, loop: 1, size: 0.008, col: [1, 0.45, 0.16], al: q(tw, 0.1, 0.5) * (1 - q(tb, 0.2, 0.9)) }); k.puff(3).set(clamp(tw * 0.9), [0, 0.05, -0.8], { ax: [0, 1, 0], R: 1.6, size: 0.30, up: 0.3, flat_: 1, r0: 0.6, ...coal, gl: 0.3 });
    L.slice(0, 3).forEach((f, i) => { const c = V(f.x, 1.1, f.z); if (th > -0.01 && tb < 0) k.star(i).set(c, 0.8 * (1 - q(th, 0.02, 0.28)), 1 - q(th, 0.08, 0.28), { seed: 5 + i, col: [1, 0.62, 0.28] }); if (tb >= -0.01) blast(k, i, tb - 0.04 * i, c, { r: 0.9 }); });
  } };

  /* four chains out of the floor: wrists, waist and throat */
  const wrists = (k, f, t, g, o = {}) => { const E = k.in(f.home), P = [['hand_l', [0, 0, 0]], ['hand_r', [0, 0, 0]], ['spine_01', [0, 0, 0.10]], ['neck_01', [0, 0, 0.06]]]; for (let i = 0; i < (o.n || 4); i++) { const a = [0.6, 2.54, 4.4, 5.3][i], R = o.R || 1.2, b = V(E.x + Math.cos(a) * R, 0, E.z + Math.sin(a) * R), p = f.I && f.I.by[P[i][0]] ? k.pt(f, P[i][0], P[i][1]) : V(E.x, 1, E.z), e = b.clone().add(V(0, 1.4, 0)).lerp(p, o.s === undefined ? 1 : o.s), mz = b.clone().lerp(e, 0.5).add(V(Math.cos(a) * 0.25, (o.slack === undefined ? 0.5 : o.slack), Math.sin(a) * 0.25)); k.chain(i).set(bez(b, b.clone().add(V(Math.cos(a) * 0.1, 0.5, Math.sin(a) * 0.1)), mz, e), o.size || 0.13, t + i, { gl: o.gl === undefined ? 0.6 : o.gl, h1: g, tw: 3 + i, tip: 1.7, heat: o.heat || 0 }); } };
  SCORES.gaoler.skill = { tail: 0.9, draw(S, k) {
    const { me, foe, E, tw, ts, th, tb, H, hold, T: t } = S; if (!foe) return; const hl = k.pt(me, 'hand_l'), hr = k.pt(me, 'hand_r'), g = q(tw, 0.1, 0.8), b = V(E.x, 0, E.z); k.glow(0).set(hl, 0.55 * g, 0.6 * g * (1 - q(ts, 0, 0.4)), { col: em }); k.glow(1).set(hr, 0.55 * g, 0.6 * g * (1 - q(ts, 0, 0.4)), { col: em }); k.sparks(3).set(t, [E.x, 0.03, E.z], { dir: [0, 1, 0], spr: 0.35, spd: 1.8, grav: -0.6, r0: 1.2, life: 1.0, loop: 1, size: 0.007, col: [1, 0.45, 0.16], al: g * (1 - q(tb, 0.1, 0.5)) });
    /* the floor opens in a ring */ k.fire(0).set(helix({ a0: t * 2, turns: 1.0, r0: 1.2, r1: 1.2, y0: 0.05, y1: 0.05, c: [E.x, 0, E.z] }), swell(0.09 * on(tw, 0.35, 1.6, 0.3, 0.4) * (1 - q(ts, 0.1, 0.5)), 0.2, 0.3), { flat: 0.3, ref: [0, 1, 0] }); k.fire(0).time(t * 1.4, 0.05);
    if (ts > -0.12) wrists(k, foe, t, q(ts, -0.10, H * 0.75) * (1 - q(tb, 0.35, 0.6)), { s: q(ts, H * 0.35, H, 'in2'), slack: mix(0.9, 0.10, q(ts, H * 0.8, H + 0.12)), gl: 0.6 + 0.8 * on(th, 0, hold + 0.4, 0.08, 0.3), size: 0.175, heat: 0.5 * on(tb, -0.12, 0.2, 0.12, 0.2) });
    if (th > -0.01) { const c = V(E.x, 1.0, E.z); k.star(0).set(c, 0.7 * (1 - q(th, 0.02, 0.26)), 0.9 * (1 - q(th, 0.07, 0.26)), { seed: 6, col: [1, 0.62, 0.28] }); k.ring(0).set(c, mix(1.7, 0.7, q(th, 0, 0.35, 'out')), 0.9 * (1 - q(th, 0.2, 0.42)), { col: em }); k.ring(1).set(c, mix(0.5, 2.0, q(tb, 0, 0.4, 'out')), tb > 0 ? 0.9 * (1 - q(tb, 0.1, 0.45)) : 0, { col: em, seed: 4 }); k.blaze(0).set(tb / 0.8, b, { rad: 1.3, hgt: 0.8, r0: 0.7, wd: 0.10, gr: 0.8, cone: 0.7 }); }
  } };
  /* what lasts: two chains hold on to the wrists */
  FIELD['bound+'] = (fx, a) => { const k = keepsake(fx); let g = 0, t = 0; return { ring: 'gaoler', ms: [k.o], tick: dt => { t += dt; g = settle(g, 1, dt, 5); if (!a.root.visible) return; const p = a.home; k.place(V(p.x, 0, p.z), a.yaw, 1); k.begin(t); wrists(k, a, t, g, { n: 2, R: 0.95, slack: 0.12 + 0.05 * Math.sin(t * 1.3), gl: 0.45 + 0.2 * Math.sin(t * 2.2), size: 0.125 }); k.end(); }, end: () => { letGo(fx, k); const c = a.at(0.45); fx.sparks(c, 14, '#ff9a4a', { speed: 4 }); fx.toss('stone', c, 6, { colors: ['#3a3c4a', '#565a6c'], size: 0.06, speed: 3.5, up: 2 }); Sound.fx('block', 0.8); } }; };
  SCORES.wrists = wrists;
}

/* ---- the moves, as the rest of the game asks for them ---- */
{ const go = (id, key) => (fx, x) => Score.start(fx, x, id, key), lit = (id, k, life) => (fx, x, f) => { fx.shine(low(f.home), id, { k, life, man: 0 }); };
  const mv = (id, key, o = {}) => ({ up: go(id, key), g: go(id, key), h: (fx, x, f) => { fx.shine(low(f.home), id, { k: o.k || 9, life: 0.35, man: 0 }); fx.dust(f.home, 4); }, hold: (fx, x, f, T) => { const b = low((f || x.me).home); fx.shine(b, id, { k: (o.k || 9) * 0.8, life: T + 0.15, man: 0 }); if (o.hold) o.hold(fx, x, f, T); }, burst: (fx, x, f) => { fx.shine(low(f.home), id, { k: (o.k || 9) * 1.7, life: 0.6, man: 0 }); fx.rings(low(f.home), id, { r: o.r || 5, n: 2, life: 0.7, wide: 0.36 }); fx.stage.shake = Math.max(fx.stage.shake, o.shake || 0.6); } });
  Object.assign(MOVES, {
    tamsin: { quick: mv('tamsin', 'quick'), strong: mv('tamsin', 'strong', { k: 12, r: 7, shake: 1.0 }), skill: { up: go('tamsin', 'skill'), g: go('tamsin', 'skill'), hold: (fx, x, f, T) => { const b = low(x.me.home); fx.shine(b, 'tamsin', { k: 9, life: T + 0.4 }); fx.rings(b, 'tamsin', { r: 4, n: 2, gap: 0.14, life: 0.8, wide: 0.3 }); } }, sky: () => {} },
    orin: { quick: mv('orin', 'quick', { k: 7 }), strong: mv('orin', 'strong', { k: 11, r: 7, shake: 1.0 }), skill: { up: go('orin', 'skill'), g: go('orin', 'skill'), hold: (fx, x, f, T) => { const b = low(x.me.home); fx.shine(b, 'orin', { k: 7, life: T + 0.4 }); } }, sky: () => {} },
    gaoler: { quick: mv('gaoler', 'quick', { k: 9 }), strong: mv('gaoler', 'strong', { k: 11, r: 5, shake: 1.0 }), skill: mv('gaoler', 'skill', { k: 9, r: 4 }), sky: () => {} },
  });
  const hum = (c, k) => (fx, x) => { if (x.act && x.act.phase === 'charge') Score.gather(fx, x); fx.kindle(x, c, k); };
  Object.assign(POWER, { tamsin: { quick: hum('#5fe0e0', 5), strong: hum('#5fe0e0', 8), skill: hum('#5fe0e0', 6) }, orin: { quick: hum('#ffd08a', 4), strong: hum('#ffd08a', 7), skill: hum('#a8b8ff', 6) }, gaoler: { quick: hum('#ff7a34', 5), strong: hum('#ff7a34', 8), skill: hum('#ff7a34', 7) } });
}

/* ---- what they sound like ---- */
Object.assign(MOVE_SOUND, {
  tamsin: {
    quick: (s, T, D) => { s.whoosh(T, D * 0.7, 500, 1500, 0.20); s.hiss(0.20, { at: T + D - 0.22, vol: 0.14, f: 3600, to: 6400, q: 2.2, a: 0.06 }); s.whoosh(T + D - 0.16, 0.24, 2600, 500, 0.36); s.splash(T + D, 0.5, 0.34); s.thump(T + D, 0.5, 120, 0.24); s.metal(T + D, 1046, 0.5, 0.05); },
    strong: (s, T, D) => { s.whoosh(T + D * 0.42, D * 0.6, 420, 3400, 0.42); for (let i = 0; i < 8; i++) { const w = T + D + i * 0.165; s.whoosh(w - 0.03, 0.12, 2400 + i * 160, 700, 0.22); s.splash(w, 0.16, 0.13); s.metal(w, 1174 + 90 * (i % 3), 0.18, 0.035); } s.tone(330, 1.0, { at: T + D + 1.34, to: 165, vol: 0.06, a: 0.2 }); },
    skill: (s, T) => { s.hiss(0.9, { at: T, vol: 0.20, f: 500, to: 1800, q: 0.6, a: 0.3 }); s.splash(T + 0.08, 0.7, 0.24); [0, 0.10, 0.20].forEach((w, i) => s.bell(T + 0.18 + w, 440 * [1, 1.335, 1.5][i], 1.0, 0.06)); for (let i = 0; i < 9; i++) s.drip(T + 0.2 + Math.random() * 0.8, 320 + Math.random() * 500, 0.07); },
    sky: (s, T) => { s.hiss(2.4, { at: T, vol: 0.34, f: 200, to: 1600, q: 0.4, a: 1.6 }); s.tone(49, 2.4, { at: T, vol: 0.34, to: 73, a: 1.2 }); s.splash(T + 0.75, 1.8, 0.55); s.thump(T + 0.75, 0.9, 54, 0.8); },
  },
  orin: {
    quick: (s, T, D) => { s.glass(T, 5, 0.05, 0.10, 3000, 7000); s.chime(T, [84, 88, 91, 96], Math.max(0.05, D / 5), 0.5, 0.09, 'sine'); s.whoosh(T + D - 0.12, 0.2, 5200, 900, 0.32); s.metal(T + D, 1568, 0.6, 0.06); s.thump(T + D, 0.35, 170, 0.16); },
    strong: (s, T, D) => { s.hiss(0.02, { at: T, type: 'highpass', f: 3000, vol: 0.5 }); s.tone(1760, 0.5, { at: T, to: 220, vol: 0.16, type: 'triangle' }); s.whoosh(T, 0.5, 6200, 500, 0.44); s.tone(110, 1.2, { at: T + D, vol: 0.30, type: 'sawtooth', cut: 900, to: 82 }); s.bell(T + D, 1318, 1.8, 0.07); s.thump(T + D, 0.6, 90, 0.4); },
    skill: (s, T) => { s.glass(T, 7, 0.05, 0.3, 2600, 6000); s.chime(T, [72, 79, 84, 91], 0.09, 1.4, 0.10, 'sine'); s.tone(196, 1.3, { at: T, vol: 0.12, to: 392, a: 0.5 }); s.metal(T + 0.3, 784, 1.4, 0.05); },
    sky: (s, T) => { s.tone(73, 2.2, { at: T, type: 'sawtooth', vol: 0.20, to: 294, a: 1.4, cut: 1500 }); s.chime(T + 0.1, [79, 84, 88, 91, 96], 0.14, 1.2, 0.08, 'sine'); s.whoosh(T + 0.6, 0.6, 6000, 300, 0.5); s.thump(T + 0.75, 1.0, 52, 0.9); },
  },
  gaoler: {
    quick: (s, T, D) => { s.chain(T, 7, 0.045); s.whoosh(T, D, 700, 2200, 0.24); s.metal(T + D, 330, 0.6, 0.16); s.thump(T + D, 0.5, 120, 0.22); s.chain(T + D + 0.55, 6, 0.05); },
    strong: (s, T, D) => { s.chain(T, 14, 0.035); s.whoosh(T, D, 260, 1500, 0.36); s.metal(T + D, 147, 1.4, 0.24); s.metal(T + D + 0.04, 220, 1.0, 0.14); s.thump(T + D, 0.9, 64, 0.6); s.roar(T + D, 0.9, 0.24); s.chain(T + D + 0.2, 12, 0.06); },
    skill: (s, T, D) => { s.creak(T, 0.4, 70, 0.20); s.chain(T, 10, 0.04); s.metal(T + D, 392, 0.4, 0.18); s.metal(T + D + 0.09, 311, 0.5, 0.18); s.thump(T + D, 0.6, 90, 0.4); },
    sky: (s, T) => { s.hiss(0.9, { at: T, vol: 0.20, type: 'lowpass', f: 900, to: 90 }); s.chain(T + 0.2, 16, 0.045); s.roar(T + 0.75, 1.8, 0.6); s.thump(T + 0.75, 1.0, 48, 1.0); s.metal(T + 0.75, 98, 2.2, 0.26); },
  },
});

/* ---- the camera ---- */
/* a shot in the box's own space: where the lens is, what it looks at, how high the picture is there. Keys: [seconds, eye, at, tall, roll] */
CAM.lab = (x, s, o) => { const a = x.me, y = o.yaw === undefined ? (x.foe ? angle(a.home, x.foe.home) : a.yaw) : o.yaw, c = Math.cos(y), n = Math.sin(y), P = o.at || a.home, B = a.big, w = p => V(P.x + (p[0] * c + p[2] * n) * B, p[1] * B, P.z + (-p[0] * n + p[2] * c) * B), K = o.keys, T0 = K[0][0], T1 = K[K.length - 1][0]; return (k, dt, st) => { const t = mix(T0, T1, k); let i = 0; while (i < K.length - 2 && t >= K[i + 1][0]) i++; const A = K[i], Z = K[Math.min(K.length - 1, i + 1)], u = mid(clamp((t - A[0]) / Math.max(1e-3, Z[0] - A[0]))), L = (p, q) => [mix(p[0], q[0], u), mix(p[1], q[1], u), mix(p[2], q[2], u)], e = w(L(A[1], Z[1])), l = w(L(A[2], Z[2])), d = e.clone().sub(l), D = d.length(), yw = o.moon && x.sky ? x.sky(Math.atan2(d.x, d.z)) : 0, tall = mix(A[3], Z[3], u) * B, wide = (o.wide || 0) * B; return { at: l, yaw: Math.atan2(d.x, d.z), pitch: Math.asin(clamp(d.y / D, -1, 1)), dist: D, tall: Math.max(tall, wide / st.aspect()), roll: mix(A[4] || 0, Z[4] || 0, u) * Math.PI / 180, soft: o.soft === undefined ? 0.35 : o.soft, range: o.range || 1.4, alone: o.alone, only: o.only, room: o.room }; }; };
/* from the far side of the one she has gone through: she in front, and behind her what is about to happen */
CAM.after = (x, s) => { const a = x.me, f = x.foe, y = angle(a.home, f.home); return (k, dt, st) => { const P = a.at(0.45), Q = f.at(0.60), at = P.clone().lerp(Q, 0.42), tall = Math.max(3.1, 2.5 / st.aspect()) * mix(1.06, 0.96, k); at.y = 0.36 * tall; return { at, yaw: y + s * mix(0.42, 0.30, k), pitch: mix(0.03, 0.08, k), dist: 5.0, tall, roll: s * 0.03, soft: 0.12, range: 3.0, room: 0 }; }; };
{ const own_ = (L, stay) => Object.assign(L, { own: 1, stay }), one = x => x.act && (x.act.first && !x.act.charged);
  const hero = (x, o) => (one(x) ? [[0, 'hero', o]] : []), from = (x, t) => (one(x) ? t : 0);
  Object.assign(SHOTS, {
    tamsin: {
      quick: () => [[0, 'follow']],
      strong: x => { const L = x.H[0] + (x.act.mv.hold || 0.8) * 0.955; return own_([...hero(x, { yaw: 0.50, turn: 0.34, tall: 3.5 }), [from(x, x.W + 0.05), 'duel', { turn: 1.05 }], [x.W + L, 'after']], 1); },
      skill: x => own(x, ['face', { yaw: 0.45 }], [x.W * 0.5, 'rise', { tall: 2.9 }], [x.W, 'orbit']),
    },
    orin: {
      quick: () => [[0, 'follow']],
      strong: x => own_([...(one(x) ? [[0, 'lab', { keys: [[0, [3.7, 1.15, 1.6], [0.0, 1.45, 0.50], 2.7, -3], [x.W, [3.3, 1.35, 2.2], [0.0, 1.60, 0.72], 2.5, 0]], wide: 2.7, alone: 1, soft: 0.5 }]] : []), [from(x, x.W - 0.10), 'aimed', {}]]),
      skill: x => own(x, ['face', { yaw: -0.45 }], [x.W * 0.45, 'rise', { tall: 2.8 }], [x.W, 'row', { own: 1 }]),
    },
    gaoler: {
      quick: () => [[0, 'follow']],
      strong: x => cast(x, ['face', { yaw: 0.35 }], { tall: 3.9 }, [x.W, 'row', { up: 0.24 }]),
      skill: x => { const f = x.foe, at = f && { at: f.home, yaw: angle(f.home, x.me.home), wide: 2.2, soft: 0.35, range: 1.6, room: 2.5 }; return f ? own_([...hero(x, { yaw: 0.36, turn: 0.26, tall: 3.7 }), [from(x, x.W - 0.16), 'lab', { ...at, keys: [[0, [1.9, 0.42, 3.9], [0, 0.90, 0], 3.2, 5], [1, [1.2, 0.72, 3.5], [0, 1.0, 0], 2.8, 1], [2, [0.7, 0.95, 3.7], [0, 1.02, 0], 2.8, -1]] }]], 1) : [[0, 'follow']]; },
    },
  }); }

/* ---- how they carry their power ---- */
const Visitors = {
  /* once per picture, for every drawn figure on the field */
  tick(a, dt) {
    const I = a.I, u = I.u, act = a.u && a.u.act, c = a.view.cine, busy = act || (c && c.u === a.u), o = a.held, K = Drawn.LOOK[a.id], ko = a.u && a.u.ko, g = ko ? 0 : busy ? (act && act.phase === 'recover' ? 0.35 : 1) : o && (o.key === 'strong' || o.key === 'sky') ? 0.8 : o && o.key !== 'guard' ? 0.5 : a.mood === 'win' || (a.pose && a.mood) ? 0.9 : 0; a.pw = settle(a.pw || 0, g, dt, g > (a.pw || 0) ? 5 : 2.6); if (a.id === 'gaoler') { u.uCrack.value = 0.30 + 0.9 * a.pw; return; } const S = (a.view.fx.scores || []).find(q => q.me === a); u.uPow.value = Math.max(K.calm, a.pw); if (!S) { u.uTip.value = mix(K.tips, 0.8, a.pw); u.uWind.value = mix(0.15, 0.55, a.pw); }
    if (a.id === 'orin') Visitors.rings(a, dt);
  },
  /* three bronze rings turn behind his shoulders while he holds his power */
  rings(a, dt) {
    const shot = a.u && a.u.act && a.u.act.key === 'strong' && a.u.act.phase !== 'wind', k0 = a.pw > 0.35 && !shot && !(a.view.cine && a.view.cine.S && a.view.cine.u === a.u && !a.view.cine.home) && a.root.visible && !a.away && !a.gone && !(a.u && a.u.ghost && a.clay) ? clamp((a.pw - 0.35) / 0.45) : 0; a.rk = settle(a.rk || 0, k0, dt, k0 > (a.rk || 0) ? 6 : 9); if (a.rk < 0.02) { if (a.rkit) { letGo(a.view.fx, a.rkit); a.rkit = null; } return; } if (!a.rkit || !a.rkit.used) a.rkit = keepsake(a.view.fx); const k = a.rkit, t = a.view.fx.time.value; k.place(V(0, 0, 0), 0, 1); k.o.visible = true; k.begin(t); const b = a.I.by.spine_03, p = V(0, 0.14, -0.36), q = new THREE.Quaternion(); b.updateWorldMatrix(true, false); b.localToWorld(p); b.getWorldQuaternion(q); const R = 0.64 * a.big * a.rk; k.halo.set(p, q, R, t); for (let i = 0; i < 8; i++) { const w = i / 8 * TAU + t * 0.35; k.nodes.put(V(Math.cos(w) * R * 1.02, Math.sin(w) * R * 1.02, 0).applyQuaternion(k.halo.b[0].quaternion).applyQuaternion(q).add(p), (i % 2 ? 0.05 : 0.085) * a.rk, 0.85, t * 0.4 + i, i % 2, i); } k.end();
  },
};
{ const was = Actor.prototype.update; Actor.prototype.update = function (dt, real) { was.call(this, dt, real); if (this.I.drawn) Visitors.tick(this, dt); }; }
{ const was = Actor.prototype.perform; Actor.prototype.perform = function (a, foe) { const n = mk(a), sc = SCORES[this.id] && SCORES[this.id][n]; if (sc && a.phase !== 'charge') { if (sc.body && (foe || sc.body.length < 3)) return sc.body(this, a, foe); if (sc.whole && a.phase === 'wind') { const cn = this.asset.clips[n] ? n : a.key, c = this.asset.clips[cn]; this.lift = 0; this.anim.play(cn, c.h[0] * clamp(a.t / a.wind), 0.2); this.tenseGoal = 0.6 * clamp(a.t / a.wind); return; } } return was.call(this, a, foe); }; }
{ const was = Actor.prototype.drop; Actor.prototype.drop = function () { if (this.rkit) { letGo(this.view.fx, this.rkit); this.rkit = null; } was.call(this); }; }
/* what they hold while a move is chosen: water that climbs the shaft, a star over the palm, a chain that waits */
{ const { helix, outward, swell, bez, q } = Inked, box = draw => (fx, a, key) => { const k = keepsake(fx); let g = 0, t = 0; return { tick: dt => { if (!k.used) return; t += dt; g = settle(g, 1, dt, 5); const p = a.root.position; k.place(V(p.x, a.lift || 0, p.z), a.root.rotation.y, a.big); k.begin(fx.time.value); if (a.root.visible) draw(k, a, key, fx.time.value, g); else k.o.visible = false; k.end(); }, end: () => { if (k.used) letGo(fx, k); } }; };
  Object.assign(HANDFUL, {
    tamsin: box((k, a, key, t, g) => {
      if (key === 'skill') { for (let i = 0; i < 2; i++) { const h = helix({ a0: i * 3.14 + t * 1.6, turns: 0.8, r0: 0.95, r1: 0.80, y0: 0.10 + i * 0.12, y1: 0.75 + i * 0.12, wob: 0.05 }); k.rib(i).set(h, swell(0.055 * g), { flat: 0.42, ref: outward(h) }); k.rib(i).time(t + i * 3, 0.03); } }
      else { const w = k.pt(a, 'prop', [0, 0, 0.35]), e = k.pt(a, 'prop', [0, 0, 1.22]), n = key === 'quick' ? 1 : 2; for (let i = 0; i < n; i++) { k.rib(i).set(Inked.coil(w, e, { r0: 0.05, r1: 0.11, turns: 2.4, a0: i * Math.PI + t * 3.2 }), s => 0.024 * g * Math.pow(Math.max(0, Math.sin(Math.PI * clamp(s * 0.94 + 0.03))), 0.5) + 0.002, { flat: 0.5, ref: [0.2, 1, 0.1] }); k.rib(i).time(t * 1.4 + i, 0.02); } }
      if (key === 'strong' || key === 'sky') k.mantle.set(k.pt(a, 'spine_03'), k.rot(a, 'spine_03'), 0.30 * g, t * 0.8, { amp: 0.6 }); k.drops(0).set(t, [0, 0.3, 0], { dir: [0, 1, 0], spr: 0.8, spd: 0.8, grav: -0.4, r0: 0.7, life: 1.5, loop: 1, size: 0.011, drag: 0.8, al: 0.7 * g });
    }),
    orin: box((k, a, key, t, g) => {
      const h = k.pt(a, 'hand_l', [0.085, -0.07, 0.02]).add(V(0, 0.10, 0)); if (key === 'skill') { k.pane.set(h.add(V(0, 0.10, 0.08)), new THREE.Quaternion().setFromEuler(new THREE.Euler(-0.25, 0.5 * Math.sin(t * 0.7), 0)), 0.20 * g, t, { al: 0.8 }); return; }
      k.nodes.put(h, 0.10 * g * (1 + 0.10 * Math.sin(t * 5)), 1, t * 0.8); const n = key === 'quick' ? 3 : 5; let was = null; for (let i = 0; i < n; i++) { const w = t * 1.1 + i / n * TAU, p = h.clone().add(V(Math.cos(w) * 0.17 * g, 0.05 * Math.sin(w * 2), Math.sin(w) * 0.17 * g)); k.nodes.put(p, 0.045 * g, 0.9, t + i, i % 2, i); if (was) k.links.put(was, p, 0.010, 0.7 * g, 1, i % 2); was = p; }
    }),
    gaoler: box((k, a, key, t, g) => {
      const out = (i, z, x0) => { const h = k.pt(a, 'hand_' + z, [z === 'r' ? -0.09 : 0.09, -0.02, 0.02]), w = t * 1.5 + i * 2; k.chain(i).set(bez(h, h.clone().add(V(0.05 * x0, -0.25 * g, 0.04)), h.clone().add(V(0.10 * Math.sin(w), -0.50 * g, 0.08 * Math.cos(w))), h.clone().add(V(0.18 * Math.sin(w - 0.5), -0.72 * g, 0.14 * Math.cos(w - 0.5)))), 0.115, t, { gl: 0.55, h1: g, tw: 3, tip: 2.0 }); };
      if (key === 'quick') return out(0, 'r', -1); if (key === 'skill') { out(0, 'r', -1); out(1, 'l', 1); return; } for (let i = 0; i < 4; i++) { const x = (i - 1.5) * 0.62, b = V(x, 0, -0.62), h = V(x * 1.25 + 0.08 * Math.sin(t * 1.4 + i * 2), (1.25 + 0.25 * (i % 2)) * g, -0.35 + 0.08 * Math.sin(t + i)); k.chain(i).set(bez(b, b.clone().add(V(0, h.y * 0.8, -0.18)), h.clone().add(V(0, 0.35 * g, -0.05)), h), 0.12, t, { gl: 0.5, h1: g, tw: 3 + i }); }
    }),
  }); }
/* where the held pose would look odd: seconds into the move */
Object.assign(STANCE, { 'tamsin.strong': 0.25, 'orin.quick': 0.30, 'orin.strong': 0.62, 'gaoler.strong': 1.1 });

/* ---- what the rules report about them ---- */
{ const was = View.prototype.arrivals; View.prototype.arrivals = function (e, d) {
  was.call(this, e, d); const fx = this.fx, hud = this.hud, st = this.stage, at = u => this.of(u);
  if (e === 'mod' && ['ward', 'bound', 'shell'].includes(d.m)) { const a = at(d.u), now = this.b.now, more = now && now.mv.target !== 'one' && now.u !== d.u && d.m === 'ward'; if (!more && d.m !== 'shell') hud.pop(a, d.m === 'ward' ? 'Warded' : 'Shackled', d.m === 'ward' ? 'up' : 'down'); if (d.m === 'bound') Sound.fx('block', 1.1); }
  if (e === 'warded') { const a = at(d.u), y = a.root.rotation.y, p = a.at(0.60).add(V(Math.sin(y) * 0.74, 0, Math.cos(y) * 0.74)); hud.pop(a, 'Ward holds', 'up'); fx.star(p, 'orin', { r: 0.8, n: 8, life: 0.3 }); fx.halo(p, 'orin', { r0: 0.3, r1: 1.1, life: 0.36, cut: 6, wide: 0.12 }); fx.toss('glass', p, 12, { speed: 4, up: 2, size: 0.08, colors: ['#9ab8ff', '#ffe0a0'], life: 0.8, spread: 0.3 }); Sound.fx('shatter'); Sound.fx('block', 1.2); }
  if (e === 'held') { const a = at(d.u); hud.pop(a, 'Only its light move', 'down'); }
  /* what the water held back goes over all the rivals */
  if (e === 'shell') { const a = at(d.u), foes = this.b.foes(d.u).map(at); this.stage.night.to(1, 'tamsin', 0.12, 1.0); Score.start(fx, { me: a, foes, foe: null, team: [a], view: this, act: { u: d.u, mv: { hits: [0.30], hold: 0 }, key: 'burst', phase: 'strike', t: 0, wind: 0.01 }, F: d.u.side ? 1 : -1 }, 'tamsin', 'burst'); fx.shine(low(a.home), 'tamsin', { k: 16, life: 0.7 }); fx.rings(low(a.home), 'tamsin', { r: 8, n: 3, life: 0.9, wide: 0.6 }); st.shake = Math.max(st.shake, 0.9); hud.pop(a, 'The shell bursts', 'up'); Sound.fx('tide', 1.6); Sound.fx('burst', 0.8); }
}; }
{ const { q, bez, swell } = Inked, cy = INKY.cy;
  SCORES.tamsin.burst = { tail: 1.3, draw(S, k) {
    const t = S.T, C = V(0, 0.96, 0); k.shell.set(C, mix(1.10, 2.6, q(t, 0, 0.30, 'out')), t, { open: 1, cut: q(t, 0.02, 0.32, 'lin'), crack: 0.8, heat: 0.4 * (1 - q(t, 0, 0.15)) }); k.splash(0).set(t / 0.8, C, { ax: [0, 1, 0], rad: 2.4, hgt: 1.4, r0: 0.9, wd: 0.16, gr: 1.9, cone: 0.4 }); k.ring(0).set(C, mix(1.0, 3.6, q(t, 0, 0.45, 'out')), 1 - q(t, 0.12, 0.5), { col: cy }); k.drops(0).set(t, C, { dir: [0, 1, 0], spr: 1, spd: 6, grav: 5, r0: 1.0, life: 1.4, size: 0.026, drag: 1.9 });
    S.foes.forEach((f, i) => { const e = k.in(f.home), p = bez([0, 1.0, 0.6], [e.x * 0.3, 2.9, e.z * 0.35], [e.x * 0.9, 2.4, e.z * 0.75], [e.x, 0.2, e.z]), h = q(t, 0.02, 0.34, 'in2'), z = q(t, 0.30, 0.75, 'in2'); if (t < 0.8) { k.rib(i).set(s => p(mix(z, h, s)), s => 0.16 * Math.pow(Math.max(0, Math.sin(Math.PI * clamp(s * 0.98 + 0.01))), 0.5) + 0.002, { flat: 0.5 }); k.rib(i).time(t * 4 + i, 0.03); } const b = t - 0.32 - 0.03 * i; if (b > 0) { const c = V(e.x, 1.0, e.z); k.splash(1 + i).set(b / 0.85, [e.x, 0, e.z], { ax: [0, 1, 0], rad: 1.6, hgt: 1.7, r0: 0.25, wd: 0.13, gr: 1.7, cone: 0.4 }); k.star(i).set(c, 1.0 * (1 - q(b, 0.02, 0.3)), 1 - q(b, 0.08, 0.3), { seed: 4 + i, col: cy }); k.ring(1 + i).set(c, mix(0.3, 1.8, q(b, 0, 0.36, 'out')), 0.8 * (1 - q(b, 0.1, 0.4)), { col: cy, seed: 5 + i }); } });
  } };
  const hurt = View.prototype.hurt; View.prototype.hurt = function (d) { if (d.burn && d.by === 'shell') { const a = this.of(d.u); a.hurt = 0.4; a.hitNew = 1; this.fx.after(0.32, () => { if (!a.u) return; a.hurt = 0.4; a.hitNew = 1; a.flash = 1; this.hud.pop(a, Math.round(d.dmg), 'hit', WORLDS.tide); a.body.hit(V(0, 0, a.side ? -1 : 1), 0.8); Sound.fx('hit', 0.8); Sound.fx('tide', 1); }); return; } hurt.call(this, d); };
}
