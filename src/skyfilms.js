/* ------------------------------------------------------------------
   How the last four end a fight. Like the films of the three in
   homes.js: one long score each, with a pose, a drawing, shots and
   sounds. The first three seconds are the same for all of them: they
   come as they are, and the armour goes on (Dress, arrive.js).
     samay    the great dial is turned the wrong way
     caspar   the sky is cut into a window, and light comes through it
     tavi     up with the wind, and down through the middle
     hedda    two walls, and one who stands between them
------------------------------------------------------------------- */
const FILMKIT = {}; // what the films of the long night use as well (night_films.js)
{ const { q, on, bez } = Inked, D0 = 0.86, D1 = 2.92, CL = 3.20, HERO = 4.62, GO = 6.08, HIT = 9.00;
  /* the clothes, at the time of the film */
  const wear = (a, t) => { const p = q(t, D0, D1, 'lin'), I = a.I, U = I.u; I.wearing(1 - q(p, 0.10, 0.44)); U.uForm.value = p < 0.42 ? 0 : p >= 1 ? 9 : 1.25 * q(p, 0.42, 0.97, 'lin'); I.weapon(q(p, 0.84, 0.98)); U.uHotW.value = p > 0.8 ? 1 - q(p, 0.90, 1) : 0; U.uHotB.value = 0.96 * on(p, 0.20, 0.72, 0.10, 0.20); return p; };
  const begin = S => { S.team = S.view.b ? S.view.b.live(S.me.side).map(u => S.view.of(u)) : [S.me]; S.P = new Say(S); S.dd = { say: S.P, end: 0, did: {} }; };
  /* the clock of the phrases: ts counts from the blow */
  const clock = (S, k) => { if (!S.P) begin(S); const P = S.P; S.tw = clamp(S.T / HIT); S.ts = S.th = S.T - HIT; S.tb = S.T - CUT.back; P.start(); if (S.T > D0 && S.T < D1 + 0.75) { S.dd.end = Math.max(0, S.T - D1); Dress[S.me.id](k, S.me, q(S.T, D0, D1, 'lin'), S.T, 0, S.dd); } return P; };
  const face = (S, X) => { const a = X.me; return [a.headAt().y / a.big, a.wideHead || 1, (a.asset.info.top || a.h) / 1.8]; };
  /* the first four pictures */
  const open = (S, X, s = 1) => { const [hy, wd, H] = face(S, X), m = (at, keys, o = {}) => ({ at, cam: () => CAM.lab(X, 1, { yaw: S.yaw, keys, soft: 0, range: 9, alone: 1, moon: 1, ...o }) }); return [
    m(0, [[0, [1.7 * s, 1.15, 4.4], [0, 1.15 * H, 0], 3.5, 0], [0.55, [1.4 * s, 1.05, 3.8], [0, 1.2 * H, 0], 3.1, 0]], { soft: 0.2, range: 4, alone: 0 }),
    m(0.78, [[0.78, [1.5 * s, 0.30, 2.7], [0, 0.62, 0], 1.75, 6 * s], [2.05, [0.6 * s, 0.85, 3.3], [0, 1.02 * H, 0], 2.35, 0]], { wide: 1.5 }),
    m(2.05, [[2.05, [-1.7 * s, 0.45, 3.7], [0, 1.18 * H, 0], 2.9, -5 * s], [CL, [-0.7 * s, 0.85, 3.8], [0, 1.15 * H, 0], 2.65, 0]], { wide: 2.2 }),
    m(CL, [[CL, [0.95 * s, hy - 0.06, 1.65], [0.04 * s, hy - 0.06, 0], 1.02 * wd, 3 * s], [HERO, [0.45 * s, hy - 0.02, 1.45], [0.02 * s, hy, 0], 0.76 * wd, 0]], { soft: 0.6, range: 0.45, wide: 0.6 }),
    m(HERO, [[HERO, [1.35 * s, 0.28, 3.6], [0, 1.18 * H, 0], 2.7, 6 * s], [5.2, [1.05 * s, 0.34, 3.9], [0, 1.20 * H, 0], 3.0, 1.5 * s], [GO, [0.7 * s, 0.45, 4.3], [0, 1.22 * H, 0], 3.25, 0]], { wide: 2.4 }) ]; };
  const lab = (X, S, keys, o = {}) => () => CAM.lab(X, 1, { yaw: S.yaw, keys, soft: 0, range: 30, moon: 1, ...o });
  const start = (w, e) => ({ 0: () => Sound.fx(w, 1.0), 0.95: () => { Sound.fx(w, 1.1); Sound.power(w, 1.9, 0.8); }, 1.75: () => Sound.fx('deploy', 1.2), 2.25: () => Sound.fx('deploy', 1.35), 2.92: S => { Sound.fx('ready', 0.9); Sound.fx('snap', 0.9); S.st.shake = Math.max(S.st.shake, 0.4); }, 3.45: () => Sound.fx('hush'), 4.66: S => { Sound.fx('burst', 0.9); Sound.fx(w, 1.4); S.st.shake = Math.max(S.st.shake, 0.7); S.view.kick = 0.45; }, ...e });
  Object.assign(FILMKIT, { D0, D1, CL, HERO, GO, HIT, wear, clock, face, open, lab, start });
  const SKY4 = {
    /* ================= Samay: The day runs backwards ================= */
    samay: {
      card: [4.72, 6.02], from: 6.05,
      pose(a, c, dt) {
        const t = c.t, I = a.I; a.place = null; a.lift = 0; a.shut = undefined; a.cface = { angry: 0.3 }; if (t < 0.52) { a.gather(t, 0.9); return; } wear(a, t); I.dialW = t > CL && t < CUT.back ? -7 : 0.35;
        if (t < CL) { a.loop('day', 1, 0.05); if (t > 1.5) a.anim.play('call', Math.min(1.1, (t - 1.5) * 0.8), 0.25); return; } if (t < HERO) { a.loop('idle', 1, 0.10); a.cface = { angry: 0.8 }; a.shut = 1 - q(t, 3.75, 4.0); return; }
        a.cface = { angry: 1, shout: on(t, 8.7, 9.3, 0.2, 0.3) }; if (t < GO) { a.anim.play('sky', mix(0.35, 1.22, q(t, HERO, 5.15, 'out')), 0.10); return; } if (t < CUT.back) { a.anim.play('sky', t < 6.6 ? mix(1.22, 1.60, q(t, 6.2, 6.5, 'in2')) : mix(1.60, 3.2, q(t, 6.6, 9.4, 'lin')), 0.08); return; } a.loop('idle', 1, 0.01);
      },
      draw(S, k) {
        const t = S.T, P = clock(S, k), [hy] = [S.me.headAt().y], D = S.C.z, C = [S.C.x, 0.03, D], b = t - CUT.back - 0.02;
        if (t < CL) return;
        if (t < HERO) { P.sign('gold', 'dusk', [0, hy, -0.55], 0.62, q(t, CL, CL + 0.5), { q: P.cam(), hand: -t * 5, spin: -t * 0.5, al: 0.9 }); P.drift('amber', P.at(0.8), q(t, CL, CL + 0.4), { how: 'swirl', n: 40, size: 0.018, r0: 0.75, r1: 0.45, y0: -0.6, y1: 0.7, turns: -0.6, spd: 0.5, life: 1.6, wob: 0.4, face: 1 }); return; }
        if (t < GO) { P.sign('amber', 'dusk', [0, 1.55, -1.0], 2.0, q(t, HERO, 5.15, 'back'), { q: P.to([0, 0, 1]), hand: -t * 4, spin: -t * 0.5 }); P.sign('gold', 'ring', [0, 1.55, -1.1], 2.5, q(t, 4.8, 5.4), { q: P.to([0, 0, 1]), spin: t * 0.4, al: 0.7 }); P.spiral('gold', q(t, HERO, 5.0), { n: 3, r0: 0.9, r1: 1.5, y0: 0, y1: 2.6, w: 0.06, sp: -2.2, turns: 0.9, gap: 0.14, airy: 0.3, cut: 0.02 + 0.9 * q(t, 5.7, GO) }); P.throw_('amber', P.at(0.5), t - HERO - 0.04, { n: 60, spd: 5, grav: 1.5, life: 1.6, size: 0.055, face: 1 }); P.jets('amber', (t - HERO) / 1.1, [0, 0, 0], { rad: 2.4, hgt: 0.6, r0: 0.3, wd: 0.11, gr: 1.2, cone: 0.85 }); return; }
        if (t < CUT.back) {
          const g = q(t, GO, 6.9), run = q(t, 6.5, HIT, 'in2'), an = -t * 0.6 - run * 22, hot = q(t, 8.4, HIT); P.sign('amber', 'dusk', C, 4.6, g, { hand: an, spin: -an * 0.10, heat: hot, al: 1 }); P.sign('gold', 'ring', C, 5.6, q(t, GO + 0.2, 7.2), { spin: an * 0.2, al: 0.7 }); P.sign('gold', 'dusk', [0, 0.03, 0], 1.3, g, { hand: -an, al: 0.8 });
          P.every((p, i) => { P.ball('amber', 'amber', [p.x, 1.0, p.z], 1.18, { open: q(t, 6.9 + 0.16 * i, 7.5 + 0.16 * i, 'back'), crack: q(t, 8.45, HIT - 0.02), heat: 0.6 * hot, cut: q(t, HIT, HIT + 0.06, 'lin'), rot: an * 0.1 }); P.sign('gold', 'dusk', [p.x, 1.0, p.z], 1.45, q(t, 7.2 + 0.16 * i, 7.8 + 0.16 * i) * (1 - q(t, HIT, HIT + 0.1)), { q: P.cam(), hand: an * 1.3, spin: -an * 0.2, al: 0.75 }); });
          /* the light goes back to where it came from */
          P.threads('gold', [0, 1.1, 0.1], S.foes.map(f => { const p = k.in(f.home); p.y = 1.1; return p; }), 1, 0.05 * q(t, 7.4, 7.8) * (1 - q(t, 8.8, HIT)), { arc: 1.4, side: 0.6, airy: 0.3, fade: 1 - q(t, 7.4, 8.3) }); P.drift('gold', C, q(t, 6.6, 7.2), { how: 'swirl', n: 90, size: 0.05, r0: 4.2, r1: 1.0, y0: 0, y1: 3.4, turns: -1.1, spd: 0.7 + 0.5 * run, life: 1.6, wob: 0.4, face: 1 });
          P.arc('amber', [C[0], 1.0, C[2]], [1, 0, 0], [0, 0.06, 1], 5.2, 2.6, -2.4, q(t, 8.62, HIT + 0.02, 'in2'), q(t, HIT + 0.05, HIT + 0.5), { inn: 0.55, fat: 1.3, seed: 6 }); P.every((p, i) => { P.boom('amber', p, t - HIT - 0.05 * i, { two: 'gold', shape: 'shard', s: 1.15, rag: 0.4, n: 70, spin: 7 }); }); return;
        }
        P.every((p, i) => { const g = b - 0.10 * i; P.boom('amber', p, g, { two: 'gold', shape: 'shard', s: 1.2, rag: 0.4, n: 70, spin: 7 }); P.sign('amber', 'dusk', [p.x, 0.03, p.z], 1.5, q(g, 0, 0.22), { hand: -b * 9, spin: b * 0.6, cut: q(b, 1.2, 1.9) }); });
      },
      shots(X, S) { const D = S.C.z; return [...open(S, X, 1),
        { at: GO, cam: lab(X, S, [[GO, [S.C.x + 4.2, 6.2, -1.5], [S.C.x, 0.2, D * 0.62], 8.4, 9], [7.42, [S.C.x + 1.4, 8.6, -0.6], [S.C.x, 0.1, D * 0.78], 9.6, -3]], { wide: S.W * 2 + 5 }) },
        { at: 7.42, cam: lab(X, S, [[7.42, [1.8, 1.9, -3.3], [S.C.x * 0.6, 1.25, D * 0.62], 5.0, 4], [8.55, [1.4, 1.6, -2.7], [S.C.x * 0.6, 1.25, D * 0.72], 4.4, 0]], { wide: S.W * 2 + 2 }) },
        { at: 8.55, cam: lab(X, S, [[8.55, S.pt(8.4, -2.8, 2.7), S.pt(0, 0, 1.3), 6.0, -5], [9.72, S.pt(9.2, -2.2, 3.0), S.pt(0, 0, 1.5), 6.6, -1]], { wide: S.W * 2 + 3 }) },
        { at: CUT.back, cam: () => CAM.field(X, S.s) }]; },
      tick(S) { const r = S.st.realm; if (r.id) r.u.hot.value = 0.12 * q(S.T, CL, HERO) + 0.88 * q(S.T, 6.4, 9.2, 'in2'); },
      events: start('kiln', { 6.12: () => { Sound.fx('rise'); Sound.power('kiln', 2.8, 1.2); }, 6.45: S => { Sound.fx('boom', 0.6); S.st.shake = Math.max(S.st.shake, 0.7); }, 6.95: () => Sound.fx('ting', 0.9), 7.4: S => { Sound.fx('ting', 0.75); S.foes.forEach(f => { f.grip = { t: 0, T: 1.8, lift: 0.30 }; }); }, 7.85: () => Sound.fx('ting', 0.6), 8.25: S => Sound.move('samay', 'sky'), 8.7: () => Sound.fx('sweep', 0.8) }),
    },
    /* ================= Caspar: The sky becomes a window ================= */
    caspar: {
      card: [4.72, 6.02], from: 6.05,
      pose(a, c, dt) {
        const t = c.t, I = a.I; a.place = null; a.lift = 0; a.shut = undefined; a.cface = { angry: 0.2 }; if (t < 0.52) { a.gather(t, 0.9); return; } wear(a, t); I.fan = t < HERO ? 0 : t < CUT.back ? 1 : undefined; I.fanS = 7;
        if (t < CL) { a.loop('day', 1, 0.05); if (t > 1.5) a.anim.play('call', Math.min(1.1, (t - 1.5) * 0.8), 0.25); return; } if (t < HERO) { a.loop('idle', 1, 0.10); a.cface = { angry: 0.5 }; a.shut = 1 - q(t, 3.75, 4.0); return; }
        a.cface = { angry: 0.9, shout: on(t, 8.6, 9.3, 0.2, 0.3) }; if (t < CUT.back) { a.anim.play('sky', t < GO ? mix(0.2, 1.67, q(t, HERO, 5.7, 'io')) : mix(1.67, 3.1, q(t, GO, 9.5, 'lin')), 0.12); return; } a.loop('idle', 1, 0.01);
      },
      draw(S, k) {
        const t = S.T, P = clock(S, k), D = S.C.z, C = [S.C.x, 0.03, D], hy = S.me.headAt().y, b = t - CUT.back - 0.02; if (t < CL) return;
        if (t < HERO) { /* one line, at the height of his eyes */ const u = q(t, 3.55, 4.35, 'io'), y0 = hy + 0.015, path = s => [mix(-0.95, 0.95, s), y0 + 0.01 * Math.sin(s * 9), 0.42 - 0.25 * Math.pow(Math.abs(s - 0.5) * 2, 2)]; P.stream('light', path, 0.010, { u1: u, even: 1, heat: 0.7, cut: 0.02 }); P.glow('light', path(u), 0.16 * (u > 0 && u < 1 ? 1 : 0), 0.8); P.star('light', path(u), 0.07 * on(t, 3.55, 4.42, 0.05, 0.1), 0.9); P.drift('caspar', P.at(0.8), q(t, CL, CL + 0.4), { how: 'swirl', shape: 'shard', n: 24, size: 0.022, r0: 0.80, r1: 0.55, y0: -0.6, y1: 0.7, turns: 0.5, spd: 0.4, life: 1.8, wob: 0.4 }); return; }
        if (t < GO) { P.sign('light', 'prism', [0, 2.3, -1.3], 2.5, q(t, 4.75, 5.4, 'back'), { q: P.to([0, 0, 1]), spin: t * 0.3 }); P.throw_('caspar', P.at(0.7), t - HERO - 0.04, { shape: 'shard', n: 60, spd: 5, grav: 1.2, life: 1.8, size: 0.08, spin: 6 }); P.jets('light', (t - HERO) / 1.1, [0, 0, 0], { rad: 2.4, hgt: 0.6, r0: 0.3, wd: 0.10, gr: 1.2, cone: 0.85 }); P.drift('light', [0, 0, 0], q(t, 4.8, 5.3), { n: 50, r0: 2.2, y0: 0, y1: 3.8, size: 0.05, life: 2.4, wob: 0.3, face: 1 }); return; }
        if (t < CUT.back) {
          const tip = P.tip(0), g = q(t, 6.15, 7.0, 'io'); for (let i = 0; i < 7; i++) { const a = (i - 3) * 0.42, Z = V(S.C.x + Math.sin(a) * 26, 15 + 5 * Math.cos(i * 2.1), D + Math.cos(a) * 26); P.stream('light', s => { const p = tip.clone().lerp(Z, s * s); return [p.x, p.y, p.z]; }, 0.045, { u0: q(t, 6.7, 7.4, 'in2') * 0.96, u1: g, even: 1, heat: 0.6 }); } P.star('light', tip, 1.1 * on(t, 6.1, 7.2, 0.15, 0.4), 0.9); P.sign('light', 'prism', C, 4.4, q(t, 7.5, 8.3), { spin: t * 0.2, heat: 0.4 * q(t, 8.4, HIT) });
          /* and now it comes through */
          const down = q(t, 7.9, 8.5), hot = q(t, 8.5, HIT, 'in2'); P.every((p, i) => { const c = ['rose', 'light', 'teal'][i % 3]; P.col(c, [p.x, 0, p.z], { r0: mix(0.75, 1.0, hot), r1: 1.35, h: 15, k: q(t, 7.9 + 0.12 * i, 8.4 + 0.12 * i), cut: q(t, HIT + 0.05, HIT + 0.55, 'in2'), airy: 0.55, al: (0.55 + 0.35 * hot) * (c === 'light' ? 0.62 : 1), heat: (c === 'light' ? 0.25 : 0.6) * hot, sp: 0.6 }); }); P.drift('caspar', [C[0], 0, C[2]], down * (1 - q(t, HIT, HIT + 0.4)), { how: 'rain', shape: 'shard', n: 90, size: 0.11, r0: 3.4, y0: 0, y1: 7, spd: 1.2, life: 1.4, spin: 4 });
          P.every((p, i) => P.boom('light', p, t - HIT - 0.05 * i, { two: 'caspar', shape: 'shard', s: 1.15, rag: 0.1, n: 80, spin: 7 })); return;
        }
        P.every((p, i) => { const g = b - 0.10 * i, c = ['rose', 'light', 'teal'][i % 3]; P.col(c, [p.x, 0, p.z], { r0: 0.8, r1: 1.05, h: 10, k: q(g, 0, 0.12), cut: q(g, 0.35, 0.95, 'in2'), airy: 0.5, al: 0.8, heat: 0.5 * (1 - q(g, 0, 0.4)) }); P.boom('light', p, g, { two: 'caspar', shape: 'shard', s: 1.2, rag: 0.1, n: 80, spin: 7 }); P.sign('light', 'prism', [p.x, 0.03, p.z], 1.5, q(g, 0, 0.22), { spin: b, cut: q(b, 1.2, 1.9) }); });
      },
      shots(X, S) { const D = S.C.z; return [...open(S, X, -1),
        { at: GO, cam: lab(X, S, [[GO, [0.9, 1.9, -3.4], [0.2, 2.6, D], 5.6, -3], [7.45, [0.5, 1.5, -4.4], [0.1, 3.6, D], 8.2, 0]], { wide: 5 }) },
        { at: 7.45, cam: lab(X, S, [[7.45, S.pt(4.4, 2.6, 0.50), S.pt(0, 0, 2.0), 5.2, 4], [8.55, S.pt(4.6, 1.5, 0.55), S.pt(0, 0, 1.8), 4.8, 0]], { wide: S.W * 2 + 2.6 }) },
        { at: 8.55, cam: lab(X, S, [[8.55, S.pt(8.6, -2.6, 2.4), S.pt(0, 0, 1.7), 6.4, -5], [9.72, S.pt(9.4, -2.0, 2.7), S.pt(0, 0, 1.9), 7.0, -1]], { wide: S.W * 2 + 3 }) },
        { at: CUT.back, cam: () => CAM.field(X, S.s) }]; },
      tick(S) { const r = S.st.realm; if (r.id) r.u.hot.value = q(S.T, 6.55, 8.6, 'io'); },
      events: start('prism', { 3.55: () => Sound.fx('ting', 1.6), 6.12: () => { Sound.fx('rise'); Sound.power('prism', 2.8, 1.2); }, 6.6: () => Sound.fx('ting', 1.5), 6.95: () => Sound.fx('ting', 1.3), 7.3: () => Sound.fx('snap', 1.1), 7.9: S => { Sound.move('caspar', 'sky'); S.foes.forEach(f => { f.grip = { t: 0, T: 1.3, lift: 0.25 }; }); }, 8.4: () => Sound.fx('ready', 0.8) }),
    },
    /* ================= Tavi: Riding the morning ================= */
    tavi: {
      card: [4.72, 6.02], from: 7.60,
      way(t, S) { /* up in a wide bend, and down through all of them */ const D = S.C.z, x = S.C.x; if (t < 7.5) { const u = q(t, 6.35, 7.45, 'out'); return V(1.2 * Math.sin(u * 2.4), 0.2 + 9.0 * u, -2.6 * u); } const u = q(t, 7.62, 8.98, 'in2'), v = q(t, 8.98, 9.5, 'out'), A = V(1.2 * Math.sin(2.4), 9.2, -2.6), B = V(x, 0.45, D), p = A.clone().lerp(B, u); p.y += 1.1 * Math.sin(Math.PI * u) * (1 - u); return v > 0 ? B.clone().add(V(0, 0.9 * v, 4.6 * v)) : p; },
      pose(a, c, dt) {
        const t = c.t, I = a.I, S = c.S; a.place = null; a.lift = 0; a.shut = undefined; a.cface = { smile: 0.3 }; if (t < 0.52) { a.gather(t, 0.9); return; } wear(a, t); I.kite = t < HERO ? 0 : 1; I.pinW = t < HERO ? 5 : t < CUT.back ? 16 : undefined; I.kiteX = t > 6.3 && t < CUT.back ? 0.35 : 0; I.u.uWind.value = t > CL ? 0.8 : 0.4;
        if (t < CL) { a.loop('day', 1, 0.05); if (t > 1.5) a.anim.play('call', Math.min(1.1, (t - 1.5) * 0.8), 0.25); return; } if (t < HERO) { a.loop('idle', 1, 0.10); a.cface = { smile: 0.5 * q(t, 3.9, 4.3), angry: 0.3 }; a.shut = 1 - q(t, 3.65, 3.9); return; }
        a.cface = { angry: 0.7, smile: 0.4, shout: on(t, 8.3, 9.3, 0.2, 0.3) }; if (t < 6.0) { a.anim.play('win', mix(0.1, 1.5, q(t, HERO, 6.0, 'lin')), 0.12); return; } if (t < CUT.back) { a.anim.play('sky', t < 6.35 ? mix(0.2, 0.9, q(t, 6.0, 6.35)) : mix(1.0, 2.9, q(t, 6.35, 9.6, 'lin')), 0.10); if (S && S.C) { const p = this.way(t, S), h = a.home, w = h.clone().add(V(p.x * Math.cos(a.fy) + p.z * Math.sin(a.fy), 0, -p.x * Math.sin(a.fy) + p.z * Math.cos(a.fy))); a.place = V(w.x, 0, w.z); a.lift = Math.max(0, p.y - 0.2); } return; } I.kiteX = 0; a.loop('idle', 1, 0.01);
      },
      draw(S, k) {
        const t = S.T, P = clock(S, k), D = S.C.z, C = [S.C.x, 0.03, D], b = t - CUT.back - 0.02; if (t < CL) return; const at = s => { const p = this.way(s, S); return [p.x, p.y + 0.9, p.z]; };
        if (t < HERO) { P.drift('wind', P.at(0.8), q(t, CL, CL + 0.4), { how: 'swirl', shape: 'feather', n: 22, size: 0.04, r0: 0.95, r1: 0.6, y0: -0.6, y1: 0.7, turns: 0.8, spd: 0.9, life: 1.2, wob: 0.4, spin: 3 }); for (let i = 0; i < 3; i++) { const y = 1.15 + i * 0.28; P.stream('wind', s => [mix(-1.4, 1.4, s), y + 0.10 * Math.sin(s * 6 + t * 4 + i * 2), -0.55 + 0.2 * Math.sin(s * 5 + i)], 0.022 * q(t, 3.5, 4.0), { u0: ((t * 0.9 + i * 0.33) % 1) * 0.9, u1: Math.min(1, ((t * 0.9 + i * 0.33) % 1) * 0.9 + 0.45), airy: 0.5, al: 0.8 }); } return; }
        if (t < GO + 0.25) { P.sign('teal', 'gale', [0, 0.03, 0], 1.9, q(t, HERO, 5.2), { spin: t * 1.6, cut: q(t, 6.1, 6.33) }); P.spiral('wind', q(t, HERO, 5.0), { n: 3, r0: 1.5, r1: 0.9, y0: 0, y1: 2.4, w: 0.065, sp: 1.7, turns: 0.9, gap: 0.16, airy: 0.4 }); P.throw_('teal', P.at(0.5), t - HERO - 0.04, { shape: 'feather', n: 46, spd: 5, grav: 0.8, life: 1.8, size: 0.09, spin: 4 }); P.jets('teal', (t - HERO) / 1.1, [0, 0, 0], { rad: 2.4, hgt: 0.6, r0: 0.3, wd: 0.11, gr: 1.2, cone: 0.85 }); P.stream('kite', s => [-0.3 - 2.2 * s, 1.5 + 0.7 * s + 0.25 * Math.sin(s * 8 - t * 5), -0.6 - 0.5 * s], 0.035 * q(t, 4.8, 5.3), { cut: 0.02 }); return; }
        if (t < CUT.back) {
          /* what she leaves behind her */
          for (let i = 0; i < 4; i++) { const w = i * 1.571, len = i ? 0.55 : 0.8; P.stream(i % 2 ? 'wind' : 'teal', s => { const u = t - len * (1 - s) - 0.03, p = at(Math.max(6.3, u)), r = (0.22 + 0.34 * (1 - s)) * (i ? 1 : 0.2), an = u * 9 + w; return [p[0] + Math.cos(an) * r, p[1] + Math.sin(an) * r * 0.8, p[2] + Math.sin(an) * r * 0.5]; }, i ? 0.085 : 0.15, { airy: 0.25, rate: 3, cut: 0.03 + 0.95 * q(t, 9.35, CUT.back) }); }
          P.puff((t - 6.35) / 1.3, [0, 0.1, 0], { R: 2.4, size: 0.45, up: 0.4, lo: [0.22, 0.38, 0.42], md: [0.58, 0.76, 0.80], hi: [0.95, 1, 1] }); P.ring('teal', [0, 0.6 + 3 * q(t, 6.35, 7.2), 0], mix(0.5, 2.6, q(t, 6.35, 7.2, 'out')), 0.35 * on(t, 6.35, 7.2, 0.08, 0.5)); P.drift('wind', [0, 0, 0], q(t, 6.5, 7.0), { n: 60, r0: 7, y0: 0, y1: 11, size: 0.10, shape: 'feather', life: 2.6, wob: 0.5, spin: 3 });
          /* the drill in front of her on the way down */
          const g = q(t, 7.7, 8.4) * (1 - q(t, HIT, HIT + 0.25)), p = this.way(t, S), n = this.way(Math.min(t + 0.08, 8.97), S).sub(p); if (n.lengthSq() < 1e-4) n.set(0, -0.6, 1); n.normalize(); const X1 = V(1, 0, 0), Y1 = n.clone().cross(X1).normalize(), tipz = V(p.x, p.y + 0.9, p.z).addScaledVector(n, 1.5); for (let i = 0; i < 4; i++) { const a0 = i * 1.571 + t * 16; P.stream(i % 2 ? 'light' : 'teal', s => { const r = 1.0 * Math.pow(1 - s, 0.8) + 0.03, an = a0 + s * 4.5; return [tipz.x - n.x * (1 - s) * 2.4 + (X1.x * Math.cos(an) + Y1.x * Math.sin(an)) * r, tipz.y - n.y * (1 - s) * 2.4 + (X1.y * Math.cos(an) + Y1.y * Math.sin(an)) * r, tipz.z - n.z * (1 - s) * 2.4 + (X1.z * Math.cos(an) + Y1.z * Math.sin(an)) * r]; }, 0.10 * g, { rate: 4, airy: 0.1 }); } P.sign('teal', 'gale', C, 3.8, q(t, 7.9, 8.6) * (1 - q(t, HIT + 0.3, HIT + 0.7)), { spin: t * 3 });
          P.every((f, i) => { P.boom('teal', f, t - HIT - 0.05 * i, { two: 'wind', shape: 'feather', s: 1.15, rag: 0.1, n: 60, spin: 6 }); }); P.jets('wind', (t - HIT) / 1.1, C, { rad: 4.4, hgt: 1.6, r0: 0.8, wd: 0.22, gr: 1.5, cone: 0.6 }); return;
        }
        P.every((p, i) => { const g = b - 0.10 * i; P.col('wind', [p.x, 0, p.z], { r0: 0.6, r1: 1.3, h: 4.2, k: q(g, 0, 0.18, 'out'), cut: q(g, 0.25, 0.95, 'in2'), airy: 0.5, tw: 1.4, sp: 3 }); P.boom('teal', p, g, { two: 'wind', shape: 'feather', s: 1.2, rag: 0.1, n: 60, spin: 6 }); P.sign('teal', 'gale', [p.x, 0.03, p.z], 1.5, q(g, 0, 0.22), { spin: b * 5, cut: q(b, 1.2, 1.9) }); });
      },
      shots(X, S) { const D = S.C.z; return [...open(S, X, 1),
        { at: GO, cam: lab(X, S, [[GO, [2.3, 0.30, 3.4], [0, 1.4, 0], 3.7, 6], [6.45, [2.3, 0.32, 3.5], [0, 2.2, 0], 4.4, 5], [7.05, [2.2, 0.36, 3.7], [0.5, 7.2, -1.8], 6.0, 2], [7.60, [2.1, 0.40, 3.8], [0.8, 9.4, -2.4], 5.4, 0]], { alone: 1, wide: 3 }) },
        { at: 7.60, cam: lab(X, S, [[7.60, [2.2, 11.4, -6.6], [0.8, 8.9, -1.6], 5.0, 0], [8.30, [1.8, 8.6, -5.6], [0.3, 4.6, D * 0.45], 6.2, -3], [8.98, [1.2, 3.8, D - 7.4], [S.C.x, 0.9, D], 5.8, -6]], { wide: S.W * 2 + 1.4 }) },
        { at: 8.98, cam: lab(X, S, [[8.98, [S.C.x + 3.0, 1.0, D + 8.2], [S.C.x, 1.4, D + 1.0], 5.6, 5], [9.72, [S.C.x + 2.4, 1.2, D + 9.6], [S.C.x, 1.6, D + 1.4], 6.6, 0]], { wide: S.W * 2 + 3 }) },
        { at: CUT.back, cam: () => CAM.field(X, S.s) }]; },
      tick(S) { const r = S.st.realm; if (r.id) r.u.hot.value = q(S.T, 6.2, 7.6); },
      events: start('gale', { 6.32: S => { Sound.fx('dash', 1.1); Sound.fx('burst', 0.8); S.st.shake = Math.max(S.st.shake, 0.7); }, 6.4: () => Sound.power('gale', 2.5, 1.2), 7.62: () => Sound.fx('sweep', 0.9), 7.9: S => { S.foes.forEach(f => { f.grip = { t: 0, T: 1.3, lift: 0.15 }; }); }, 8.2: S => Sound.move('tavi', 'sky'), 8.6: () => Sound.fx('dash', 0.8) }),
    },
    /* ================= Hedda: One shell, two walls ================= */
    hedda: {
      card: [4.72, 6.02], from: 6.05, solo: [7.52, 8.32],
      pose(a, c, dt) {
        const t = c.t, I = a.I; a.place = null; a.lift = 0; a.shut = undefined; a.cface = { angry: 0.4 }; if (t < 0.52) { a.gather(t, 0.9); return; } wear(a, t); I.half = t < 2.1 ? 0 : 1; if (t < CL) { a.loop('day', 1, 0.05); if (t > 1.7) a.anim.play('idle', (t - 1.7) * 0.5, 0.3); return; } if (t < HERO) { a.loop('idle', 1, 0.10); a.cface = { angry: 0.8 }; return; }
        a.cface = { angry: 1, shout: on(t, 8.5, 9.3, 0.2, 0.3) }; if (t < GO) { a.anim.play('call', mix(0.35, 1.38, q(t, HERO, 5.2, 'out')), 0.12); return; } if (t < CUT.back) { a.anim.play('sky', t < 8.45 ? mix(0, 0.55, q(t, GO, 8.0, 'io')) : t < HIT ? mix(0.55, 1.25, q(t, 8.45, 8.98, 'in2')) : mix(1.25, 1.75, q(t, 9.2, 9.7)), 0.12); return; } a.loop('idle', 1, 0.01);
      },
      draw(S, k) {
        const t = S.T, P = clock(S, k), E = S.E, D = E.z, b = t - CUT.back - 0.02; if (t < CL) return;
        if (t < HERO) { P.drift('gold', P.at(0.8), q(t, CL, CL + 0.4), { how: 'swirl', n: 36, size: 0.018, r0: 0.80, r1: 0.5, y0: -0.6, y1: 0.7, turns: 0.4, spd: 0.35, life: 1.8, wob: 0.4, face: 1 }); P.sign('gold', 'stone', [0, S.me.headAt().y, -0.75], 0.85, q(t, 3.5, 4.2), { q: P.cam(), spin: t * 0.15, al: 0.7 }); return; }
        if (t < GO) { P.sign('gold', 'stone', [0, 1.55, -1.1], 2.2, q(t, HERO, 5.15, 'back'), { q: P.to([0, 0, 1]), spin: t * 0.12 }); P.spikes('dust', [0, 0, -0.5], q(t, HERO, 5.1), { n: 12, R: 2.0, h: 1.1, w: 0.36, lean: 0.35, seed: 5, jit: 0.2 }); P.rocks('dust', 'throw', t - HERO - 0.03, [0, 0.2, 0], { n: 26, size: 0.16, spr: 1, spd: 5, dir: [0, 0.8, 0], r0: 0.6, life: 1.3, grav: 7 }); P.puff((t - HERO) / 1.5, [0, 0.1, 0], { R: 2.6, size: 0.45, up: 0.3, lo: [0.12, 0.09, 0.06], md: [0.38, 0.29, 0.19], hi: [0.82, 0.68, 0.48] }); P.drift('gold', [0, 0, 0], q(t, 4.8, 5.3), { n: 50, r0: 2.2, y0: 0, y1: 3.4, size: 0.045, life: 2.2, wob: 0.2, face: 1 }); return; }
        const wall = (rise, X0, heat, out) => { [-1, 1].forEach((s, j) => { const L = P.plates(j, 'shell', 'slab'); if (out >= 1) return; for (let r = 0; r < 5; r++) for (let c = 0; c < 4; c++) { const u = rise(r, c, j), z = D + (c - 1.5 + (r % 2 ? 0.25 : -0.25)) * 1.12; if (u <= 0.01) continue; L.put([E.x + s * (X0 + 0.05 * ((r * 3 + c * 5) % 3)), 0.55 + r * 1.10 - 6.5 * (1 - u), z], V(0, 0, 0.55), V(0, 0.54, 0), 1 - out, 0.30 + 0.45 * (((r * 5 + c * 3 + j) % 7) / 7), heat * (0.5 + 0.5 * ((r + c) % 2))); } P.sign('gold', 'stone', [E.x + s * (X0 - 0.10), 2.6, D], 1.7, clamp(rise(3, 2, j) * 1.4 - 0.4) * (1 - out), { q: P.to([-s, 0, 0]), al: 0.85, heat: heat * 0.6 }); }); };
        if (t < CUT.back) {
          const go = q(t, 8.0, HIT, 'in2'), x0 = mix(2.9, 0.66, go), hot = q(t, 8.4, HIT); wall((r, c, j) => q(t, 6.2 + 0.13 * r + 0.05 * c + 0.06 * j, 6.95 + 0.13 * r + 0.05 * c + 0.06 * j, 'out'), x0, 0.5 * hot, 0); [-1, 1].forEach((s, i) => { P.puff(((t - 6.2) % 1.1) / 1.1 * (t < 7.7 ? 1 : 2), [E.x + s * 2.9, 0.1, D], { R: 1.6, size: 0.42, up: 0.5, lo: [0.12, 0.09, 0.06], md: [0.38, 0.29, 0.19], hi: [0.82, 0.68, 0.48] }); P.rocks('dust', 'throw', t < 7.6 ? (t - 6.25) % 0.8 : -1, [E.x + s * 2.6, 0.2, D], { n: 14, size: 0.13, spr: 0.9, spd: 3.6, dir: [-s * 0.3, 0.8, 0], r0: 1.2, life: 0.8, grav: 8 }); P.puff((t - 8.35) / 1.2, [E.x + s * (x0 + 0.3), 0.1, D], { R: 1.3, size: 0.40, up: 0.4, lo: [0.12, 0.09, 0.06], md: [0.38, 0.29, 0.19], hi: [0.82, 0.68, 0.48] }); });
          P.sign('gold', 'stone', [E.x, 0.03, D], 2.4, q(t, 6.4, 7.2), { spin: t * 0.2, heat: 0.4 * hot }); P.spiral('gold', on(t, 7.6, 8.5, 0.2, 0.3), { n: 3, r0: 0.95, r1: 0.6, y0: 0, y1: 1.9, w: 0.05, sp: 2.4, turns: 0.9, gap: 0.12, airy: 0.3 }); const h = t - HIT; P.star('gold', [E.x, 1.3, D - 0.3], 1.5 * (1 - q(h, 0.02, 0.4)) * (h > 0 ? 1 : 0), 0.9); P.ring('gold', [E.x, 1.4, D], mix(0.5, 4.2, q(h, 0, 0.6, 'out')), h > 0 ? 0.5 * (1 - q(h, 0.1, 0.6)) : 0); P.boom('gold', [E.x, 0, D], h, { two: 'dust', s: 1.4, rag: 0.2, n: 80, grav: 4 }); P.rocks('dust', 'throw', h, [E.x, 1.6, D], { n: 40, size: 0.20, spr: 1, spd: 6, dir: [0, 0.6, -0.2], r0: 0.8, life: 1.3, grav: 8 }); return;
        }
        const out = q(b, 0.42, 0.50, 'lin'); wall(() => 1, 0.66, 0.7 * (1 - q(b, 0, 0.35)), out); P.boom('gold', [E.x, 0, D], b, { two: 'dust', s: 1.3, rag: 0.2, n: 70, grav: 4 }); P.rocks('shell', 'throw', b - 0.42, [E.x, 1.8, D], { n: 60, size: 0.30, spr: 1, spd: 5.6, dir: [0, 0.6, 0], r0: 1.0, life: 1.5, grav: 9 }); P.puff((b - 0.36) / 1.7, [E.x, 1.0, D], { R: 2.8, size: 0.7, up: 0.6, lo: [0.12, 0.09, 0.06], md: [0.38, 0.29, 0.19], hi: [0.82, 0.68, 0.48] }); P.sign('gold', 'stone', [E.x, 0.03, D], 1.9, q(b, 0, 0.22), { spin: b * 0.4, cut: q(b, 1.3, 2.0) });
      },
      shots(X, S) { const D = S.D, x = S.E.x; return [...open(S, X, 1),
        { at: GO, cam: lab(X, S, [[GO, [x + 1.2, 0.45, D + 6.0], [x, 1.9, D - 1], 5.4, -4], [7.52, [x + 0.5, 0.50, D + 6.8], [x, 2.7, D - 1], 7.0, 0]], { wide: 7.4 }) },
        { at: 7.52, cam: lab(X, S, [[7.52, [0.5, 1.15, 3.7], [0, 1.25, 0], 2.8, 3], [8.32, [0.25, 1.25, 3.2], [0, 1.32, 0], 2.4, 0]], { wide: 2.4, alone: 1, range: 6 }) },
        { at: 8.32, cam: lab(X, S, [[8.32, [x + 0.4, 9.6, D - 2.2], [x, 0.4, D], 7.4, 7], [8.96, [x + 0.1, 8.2, D - 1.6], [x, 0.6, D], 6.0, 0]], { wide: 6.4 }) },
        { at: 8.96, cam: lab(X, S, [[8.96, [x + 3.4, 0.9, D - 7.2], [x, 2.2, D], 6.4, -5], [9.72, [x + 2.8, 1.1, D - 8.0], [x, 2.4, D], 7.0, -1]], { wide: 5 }) },
        { at: CUT.back, cam: () => CAM.blaze(X, S.s, { tall: 6.0 }) }]; },
      tick(S) { const r = S.st.realm; if (r.id) r.u.hot.value = 0.25 * q(S.T, HERO, 5.3) + 0.75 * q(S.T, 7.6, HIT, 'in2'); },
      events: start('stone', { 6.2: () => { Sound.fx('rise'); Sound.power('stone', 2.8, 1.2); }, 6.5: S => { Sound.fx('boom', 0.5); S.st.shake = Math.max(S.st.shake, 0.7); }, 6.95: S => { Sound.fx('boom', 0.6); S.st.shake = Math.max(S.st.shake, 0.6); }, 7.5: () => Sound.fx('hush'), 7.95: S => { if (S.foe) S.foe.grip = { t: 0, T: 1.2, lift: 0.0 }; Sound.fx('block', 0.6); }, 8.2: S => Sound.move('hedda', 'sky'), 8.5: S => { S.st.shake = Math.max(S.st.shake, 0.8); } }),
    },
  };
  for (const id in SKY4) { const F = SKY4[id]; ['pose', 'draw'].forEach(n => { F[n] = F[n].bind(F); }); FILMS[id] = { T: 2, dir: 0.05, kind: kindOf(id), ...F, own: 1, clear: 1 }; }
}
