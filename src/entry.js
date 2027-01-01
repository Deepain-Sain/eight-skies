/* ------------------------------------------------------------------
   Coming on stage. Whoever took a place on the start screen, under
   Agents, in the team or in a fight stood there all at once, in the
   same column of light as everybody before them. Now each of them
   comes the way they get about in a fight (ways.js). The twelve who
   never leave their place there have an entrance of their own here: a
   fuse and a bang, a gate, a crescent moon, stairs of glass.
     ENTRY[id]   T: how long, go(a, u, e): where they are, draw(P, e): what can be seen of it, poses: what the body does
     a.enter()   in they come      a.settle()   they are there, at once
------------------------------------------------------------------- */
const ENTRY = {}, entry_ = (id, o) => { ENTRY[id] = o; };
{
  const { q, on } = Inked, S_ = x => x * x * (3 - 2 * x), hop = (u, n = 1) => Math.abs(Math.sin(Math.PI * u * n)), up = [0, 1, 0];
  const past = (e, u) => (e.g < 1 ? (e.g - u) * e.T : (1 - u) * e.T + e.s), at = (e, s, x = 0, y = 0) => [e.a[0] + e.n[0] * e.l * s + e.x[0] * x, y, e.a[2] + e.n[2] * e.l * s + e.x[2] * x];
  const vec = (e, n, x, y = 0) => V(e.n[0] * n + e.x[0] * x, y, e.n[2] * n + e.x[2] * x); /* a direction: so much forward, so much to the side, so much up */

  /* three jumps, and at every one of them the furnace has its say */
  entry_('pip', { T: 1.05, poses: { n1: [[[0, { hip: [0, -.12, 0], spine: [18, 0, 0], head: [-14, 0, 0], rh: [-.62, .16, .30], lh: [.62, .16, .30], rf: [-.05, .16, .14], lf: [.05, .12, .08], rt: 26, lt: 26, free: 1 }]], { loop: true }] },
    go(a, u, e) { const k = Math.min(2.999, u * 3), i = Math.floor(k), f = k - i; a.onWay(e, (i + f) / 3); a.lift = (0.34 + 0.14 * i) * 4 * f * (1 - f); a.loop('n1', 1, 0.12); },
    draw(P, e) {
      for (let i = 0; i < 4; i++) { const t = past(e, i / 3), p = at(e, i / 3, 0, 0.16), b = vec(e, -1, 0); P.puff(t / 1.15, [p[0] + b.x * 0.35, 0.34, p[2] + b.z * 0.35], { R: 0.50 + 0.10 * i, size: 0.17, up: 0.55, flat_: 0, lo: [0.05, 0.04, 0.06], md: [0.30, 0.23, 0.24], hi: [0.86, 0.70, 0.56], gl: 0.15 }); P.throw_('ember', p, t, { shape: 'spark', n: 18, dir: [b.x, 0.8, b.z], spr: 0.45, spd: 3.4, grav: 7, size: 0.060, face: 1, life: 0.7 }); }
      /* the last one is a smoke ring */ const z = e.s, c = P.at(1.02), w = Math.max(0, z), R = 0.16 + 0.42 * q(z, 0, 0.9, 'out'); const SM = P.flat('bone', 'puffy'); if (z > 0 && z < 1.25) for (let n = 0; n < 18; n++) { const g = n / 18 * TAU + z * 0.9, w_ = (0.085 + 0.05 * rnd_(n, 7)) * (0.5 + 0.9 * q(z, 0, 0.7)), r = R * (1 + 0.10 * (rnd_(n, 8) - 0.5)); SM.put([c.x + Math.cos(g) * r, c.y + 0.22 + 0.85 * q(z, 0, 1.2, 'out') + 0.05 * (rnd_(n, 9) - 0.5), c.z + Math.sin(g) * r], ...P.face_(w_ * 1.25, w_), 0.85 * (1 - q(z, 0.55, 1.2)), 0.35 + 0.5 * rnd_(n, 3), 0); }
    } });

  /* a fuse runs along the floor. Then there is a bang, and she comes down out of it */
  const fuse_ = (e, s) => at(e, s, 0.26 * Math.sin(s * 8.5) * Math.sin(Math.PI * s), 0.030);
  entry_('saffi', { T: 1.15, soft: 1, poses: { n1: [[[0, { rh: [-.62, .78, .05], lh: [.62, .78, .05], rw: [-.5, .85, .1], spine: [-8, 0, 0], head: [-10, 0, 0], rf: [-.24, .14, .02], lf: [.24, .14, .02], rt: 30, lt: 30, free: 1 }]], { loop: true }] },
    go(a, u, e) { a.onWay(e, u < 0.56 ? 0 : 1); a.veiled = u < 0.58; a.lift = u < 0.56 ? 0 : 1.65 * (1 - Math.pow((u - 0.56) / 0.44, 1.9)); a.loop('n1', 1, 0.05); },
    draw(P, e) {
      const h = q(e.g, 0.02, 0.55, 'lin'), tip = fuse_(e, h); P.cord('soot', s => fuse_(e, s), h < 1 ? 0.016 : 0, 1, { kind: 'rope', h0: h, taper: 0 }); P.star('gold', [tip[0], 0.07, tip[2]], e.g > 0.02 && h < 1 ? 0.42 : 0, 1, { seed: Math.floor(P.t * 16) }); P.drift('gold', [tip[0], 0.06, tip[2]], e.g > 0.02 && h < 1 ? 1 : 0, { shape: 'spark', n: 26, r0: 0.05, y0: 0, y1: 0.7, life: 0.42, size: 0.050, face: 1 });
      const t = past(e, 0.56), c = at(e, 1, 0, 1.25); P.flare('sun', 'rose', c, 1.55, t / 0.42, { two: 'gold', seed: 3 }); ['rose', 'gold', 'teal'].forEach((r, i) => P.throw_(r, c, t - 0.03 * i, { shape: 'spark', n: 40, spr: 1, spd: 5.2 - i, drag: 2.4, grav: 2.0, size: 0.075, face: 1, life: 1.25, r0: 0.2 })); P.puff(t / 1.3, [c[0], 0.75, c[2]], { R: 0.95, size: 0.24, up: 0.35, flat_: 0, lo: [0.12, 0.04, 0.14], md: [0.50, 0.20, 0.46], hi: [1.0, 0.62, 0.80], gl: 0.2 });
    } });

  /* a gate comes out of the ground. He has the key; he takes his time; and he shuts it behind him */
  entry_('gaoler', { T: 1.45, poses: { n1: [[[0, { spine: [12, 0, 0], head: [6, 0, 0], rh: [-.34, -.62, .30], lh: [.40, -.52, .34] }]], { loop: true }] },
    go(a, u, e) { a.onWay(e, S_(clamp((u - 0.34) / 0.66))); a.loop('n1', 1, 0.2); a.lift = 0; },
    draw(P, e) {
      const k = q(e.g, 0, 0.24, 'out') * (1 - q(e.s, 0.45, 0.85, 'in2')), op = q(e.g, 0.26, 0.52) * (1 - q(e.s, 0.02, 0.32, 'in2')), B = P.blocks('iron', 'metal'), C = at(e, 0.40), W = 0.98, H = 2.75 * k; if (k > 0.02) for (const s of [-1, 1]) {
        const o = V(...at(e, 0.40, s * W)), a = s * op * 1.75, D = vec(e, Math.abs(Math.sin(a)), -s * Math.cos(a)), Z = vec(e, Math.cos(a), s * Math.abs(Math.sin(a))); B.put([o.x, H / 2 + 0.05, o.z], vec(e, 0, 0.07), [0, H / 2 + 0.05, 0], vec(e, 0.07, 0), 0); B.put([o.x, H + 0.16, o.z], vec(e, 0, 0.11), [0, 0.06, 0], vec(e, 0.11, 0), 0.1);
        for (let i = 0; i < 5; i++) { const p = o.clone().addScaledVector(D, 0.16 + 0.19 * i), h = H * (0.90 + 0.10 * Math.sin((i + 1) / 5 * 1.5)); B.put([p.x, h / 2, p.z], D.clone().multiplyScalar(0.028), [0, h / 2, 0], Z.clone().multiplyScalar(0.028), 0); B.put([p.x, h + 0.05, p.z], D.clone().multiplyScalar(0.045), [0, 0.06, 0], Z.clone().multiplyScalar(0.045), 0); }
        for (const y of [0.16, 0.52, 0.86]) { const m = o.clone().addScaledVector(D, 0.52); B.put([m.x, H * y, m.z], D.clone().multiplyScalar(0.46), [0, 0.034, 0], Z.clone().multiplyScalar(0.034), 0); } }
      for (const [t, y] of [[past(e, 0.02), 0], [e.s - 0.32, 1.1]]) P.throw_(y ? 'gold' : 'dust', [C[0], y || 0.05, C[2]], t, { shape: y ? 'spark' : 'slab', n: 22, r0: 0.8, dir: up, spr: 0.7, spd: 2.4, grav: 9, size: 0.060, spin: 5, life: 0.8 }); P.puff(past(e, 0.02) / 1.2, [C[0], 0.06, C[2]], { R: 1.3, size: 0.24, up: 0.12, flat_: 1, lo: [0.05, 0.04, 0.05], md: [0.24, 0.20, 0.22], hi: [0.60, 0.50, 0.50] });
      P.drift('lava', [C[0], 0, C[2]], on(e.g, 0.02, 0.75, 0.2, 0.2), { shape: 'spark', n: 26, r0: 0.9, y0: 0, y1: 2.2, life: 1.1, size: 0.050, face: 1 });
    } });

  /* the moon brings her, and goes up again without her */
  const moon_ = e => { const u = e.g < 1 ? S_(e.g) : 1, r = q(e.s, 0.05, 1.05, 'in2'); return { s: 0.30 + 0.70 * u, y: mix(3.35, 0.66, u) + 3.2 * r, k: q(e.g, 0, 0.14) * (1 - q(e.s, 0.55, 1.05)) }; };
  entry_('hesper', { T: 1.35, soft: 1, poses: { n1: [[[0, { hip: [0, -.26, -.06], turn: [-6, 0, 0], spine: [-4, 0, 0], head: [6, 0, 0], rh: [-.80, -.42, .08], lh: [.80, -.42, .08], rf: [-.02, .34, .46], lf: [.02, .28, .40], rt: 20, lt: 16, free: 1 }]], { loop: true }] },
    go(a, u, e) { const m = moon_({ g: u, s: 0 }); a.onWay(e, m.s); a.lift = Math.max(0, m.y - 0.60) * (1 - q(u, 0.90, 1)); if (u < 0.90) a.loop('n1', 1, 0.05); else a.loop('idle', 1, 0.30); },
    draw(P, e) {
      const m = moon_(e), L = P.flat('moth', 'moon'), sw = 0.05 * Math.sin(P.t * 1.6), c = at(e, m.s, 0, m.y - 0.02), r = 1.02 * m.k; if (r > 0.02) { const X = V(sw, 1, 0), F = P.face_(1, 1)[0], H = V(F.x, 0, F.z).normalize(); const E = P.eye(), B = V(c[0] - E.x, 0, c[2] - E.z).normalize().multiplyScalar(0.16 + 0.7 * q(e.s, 0, 0.3)); /* it stays behind her */ L.put([c[0] + B.x, c[1] + 0.36, c[2] + B.z], X.clone().multiplyScalar(r), H.clone().multiplyScalar(r), m.k, 0.75, 0.55); }
      P.glow('moth', [c[0], c[1] + 0.1, c[2]], 1.9 * m.k, 0.42 * m.k); P.drift('moth', [c[0], m.y - 0.7, c[2]], m.k, { how: 'swirl', shape: 'moth', n: 22, r0: 0.75, r1: 1.10, y0: 0, y1: 1.9, turns: 0.5, spd: 0.6, life: 1.6, size: 0.085, face: 1 }); P.drift('light', [c[0], m.y - 1.2, c[2]], m.k * 0.8, { shape: 'spark', n: 24, r0: 0.7, y0: 0.6, y1: -0.6, life: 1.4, size: 0.035, face: 1 });
    } });

  /* something green comes along under the floor; there it comes up, and it opens */
  entry_('liana', { T: 1.35, soft: 1, poses: { n1: [[[0, { hip: [0, -.36, .02], spine: [26, 0, 0], head: [24, 0, 0], rh: [.12, -.12, .42], re: [-.9, -.3, 0], lh: [-.12, -.12, .42], le: [.9, -.3, 0], rf: [.02, 0, .04], lf: [-.02, 0, -.02] }]], { loop: true }] },
    go(a, u, e) { a.onWay(e, 1); a.veiled = u < 0.60; if (u < 0.86) a.loop('n1', 1, 0.05); else a.loop('idle', 1, 0.34); a.lift = 0; },
    draw(P, e) {
      const root = (s, d) => at(e, s, (0.12 + 0.10 * d) * Math.sin(s * 9 + d * 2.1) * Math.sin(Math.PI * clamp(s * 0.95)), 0.035 + 0.035 * Math.sin(s * 14 + d)), h = q(e.g, 0, 0.42, 'io'), gone = q(e.s, 0.10, 0.6); for (let d = 0; d < 3; d++) P.cord('green', s => root(s, d - 1), 0.040 * (1 - gone), h, { kind: 'vine', h0: gone * 0.9, len: 5 });
      const L = P.flat('leaf', 'leaf'); for (let i = 0; i < 12; i++) { const s = 0.06 + i / 13, g = q(past(e, s * 0.42), 0, 0.25, 'back') * (1 - gone), p = root(s, i % 3 - 1), x = i % 2 ? 1 : -1, D = vec(e, 0.4, x, 0.6).normalize().multiplyScalar(0.13 * g); if (g > 0.02) L.put([p[0] + D.x, p[1] + D.y, p[2] + D.z], D, vec(e, 0.8, 0).multiplyScalar(0.10 * g), 1, 0.35 + 0.4 * rnd_(i), 0); }
      const b = at(e, 1), g = q(e.g, 0.36, 0.62, 'back'), op = q(e.g, 0.66, 1), wilt = q(e.s, 0.35, 1.05), A = P.flat('lily', 'petal'), B = P.flat('light', 'petal'); for (let i = 0; i < 12; i++) { const out = i < 6, a = i / 6 * TAU + (out ? 0 : 0.52), th = mix(out ? 0.10 : 0.02, out ? 1.22 : 0.80, op) + 0.5 * wilt, l = (out ? 0.88 : 0.98) * g * (1 - 0.6 * wilt), R = V(Math.sin(a), 0, Math.cos(a)), D = R.clone().multiplyScalar(Math.sin(th)).add(V(0, Math.cos(th), 0)), w = V(R.z, 0, -R.x); if (l > 0.02 && wilt < 1) (out ? A : B).put([b[0] + R.x * 0.24 + D.x * l, 0.03 + D.y * l, b[2] + R.z * 0.24 + D.z * l], D.multiplyScalar(l), w.multiplyScalar(0.62 * l), 1 - wilt * wilt, 0.35 + 0.35 * rnd_(i, 2), 0); }
      P.throw_('light', [b[0], 0.9, b[2]], past(e, 0.68), { shape: 'bead', n: 34, r0: 0.3, dir: up, spr: 0.8, spd: 2.2, grav: 0.6, drag: 1.6, size: 0.040, life: 1.5 });
    } });

  /* the barrier is down. She looks both ways. It goes up */
  entry_('juno', { T: 1.30, poses: { n1: [[[0, { rh: [-.30, .86, .20], rw: [0, 1, 0], lh: [.24, -.80, .10], spine: [-2, 0, 0], head: [-2, 0, 0] }]], { over: 'run', loop: true, rate: 1 }] },
    go(a, u, e) { a.onWay(e, u < 0.30 ? 0 : S_((u - 0.30) / 0.70)); if (u < 0.30) a.loop('idle', 1, 0.2); else a.loop('n1', 1.0, 0.16); a.lift = 0; },
    draw(P, e) {
      const k = q(e.g, 0, 0.14, 'out') * (1 - q(e.s, 0.55, 0.9, 'in2')), a = 1.38 * (q(e.g, 0.24, 0.50) - q(e.s, 0.10, 0.50)), s = e.side, B = P.blocks('red', 'soft'), W = P.blocks('bone', 'soft'), G = P.blocks('iron', 'metal'), o = at(e, 0.46, -1.02 * s), up_ = Math.max(0, a), D = vec(e, 0, s * Math.cos(up_), Math.sin(up_)), Y = vec(e, 0, -s * Math.sin(up_), Math.cos(up_)), Z = vec(e, 1, 0); if (k > 0.02) {
        G.put([o[0], 0.62 * k, o[2]], vec(e, 0, 0.055), [0, 0.62 * k, 0], vec(e, 0.055, 0), 0); G.put([o[0], 0.05, o[2]], vec(e, 0, 0.16), [0, 0.05, 0], vec(e, 0.16, 0), 0); const c = V(o[0], 1.02 * k, o[2]); G.put(c.clone().addScaledVector(D, -0.24), D.clone().multiplyScalar(0.15), Y.clone().multiplyScalar(0.085), Z.clone().multiplyScalar(0.085), 0);
        for (let i = 0; i < 9; i++) (i % 2 ? W : B).put(c.clone().addScaledVector(D, 0.11 + 0.225 * i), D.clone().multiplyScalar(0.112), Y.clone().multiplyScalar(0.050 - 0.002 * i), Z.clone().multiplyScalar(0.036), 0); }
      /* two lamps take turns; then both are green */ const go = e.g > 0.26 && e.s < 0.12, bl = Math.sin(P.t * 9) > 0; for (const j of [0, 1]) { const p = [o[0] + e.x[0] * (j - 0.5) * 0.30, 1.40 * k, o[2] + e.x[2] * (j - 0.5) * 0.30], lit = go || (j === 0) === bl ? 1 : 0.25; P.orb(go ? 'lime' : 'red', p, 0.085 * k, { heat: 0.55 * lit }); P.glow(go ? 'lime' : 'red', p, 0.62 * k * lit, 0.8 * lit); }
      P.puff(past(e, 0) / 1.0, [o[0], 0.05, o[2]], { R: 0.6, size: 0.14, up: 0.1, flat_: 1 });
    } });

  /* the parade: a drum for every step */
  entry_('tabor', { T: 1.35, poses: { n1: [[[0, { spine: [-6, 0, 0], head: [-6, 0, 0], rh: [-.52, .10, .42], lh: [.52, .10, .42], rf: [-.02, .30, .22], lf: [.02, .02, -.04], rt: 10, free: 1 }], [.30, { spine: [-6, 0, 0], head: [-6, 0, 0], rh: [-.52, -.10, .42], lh: [.52, .30, .42], rf: [-.02, .02, -.04], lf: [.02, .30, .22], lt: 10, free: 1 }]], { loop: true, soft: 1.2 }] },
    go(a, u, e) { const k = Math.min(3.999, u * 4), i = Math.floor(k), f = k - i, h = [0, 0.30, 0.44, 0.30, 0]; a.onWay(e, (i + f) / 4); a.lift = mix(h[i], h[i + 1], f) + 0.95 * f * (1 - f); a.loop('n1', 1, 0.12); },
    draw(P, e) {
      const L = P.flat('bone', 'bead'), S = P.flat('gold', 'star5'), D = [P.blocks('violet', 'wood'), P.blocks('red', 'wood')]; for (let i = 1; i < 4; i++) { const t = past(e, i / 4), k = q(past(e, (i - 1) / 4), 0, 0.16, 'back') * (1 - q(t, 0.22, 0.55, 'in2')), h = [0, 0.30, 0.44, 0.30][i] * k - 0.03 * on(t, 0, 0.16, 0.03, 0.12), R = 0.46, p = at(e, i / 4), ring = y => s => [p[0] + Math.cos(s * TAU) * R, y, p[2] + Math.sin(s * TAU) * R];
        for (let j = 0; j < 14; j++) { const a = j / 14 * TAU, c = Math.cos(a), z = Math.sin(a); if (k > 0.02) D[i % 2].put([p[0] + c * R * 0.96, h / 2, p[2] + z * R * 0.96], [-z * 0.096, 0, c * 0.096], [0, h / 2, 0], [c * 0.02, 0, z * 0.02], 0); } P.cord('gold', ring(h), k > 0.02 ? 0.034 : 0, 1, { kind: 'iron', taper: 0 }); P.cord('gold', ring(0.03), k > 0.02 ? 0.034 : 0, 1, { kind: 'iron', taper: 0 }); if (k > 0.02) { L.put([p[0], h + 0.012, p[2]], [R, 0, 0], [0, 0, R], 1, 0.8, 0.2); S.put([p[0], h + 0.022, p[2]], [R * 0.62, 0, 0], [0, 0, R * 0.62], 1, 0.6, 0); }
        P.sign('gold', 'ring', [p[0], Math.max(0.02, h) + 0.03, p[2]], 0.4 + 1.1 * q(t, 0, 0.45, 'out'), t > 0 ? 1 : 0, { al: 1 - q(t, 0.05, 0.45) }); P.throw_('gold', [p[0], h, p[2]], t, { shape: 'note', n: 9, r0: 0.25, dir: up, spr: 0.6, spd: 2.6, grav: 3, size: 0.10, spin: 1.5, life: 1.0 }); }
    } });

  /* the last boat, the one that never left. It is only light and a little water */
  entry_('maren', { T: 1.35, poses: {},
    go(a, u, e) { a.onWay(e, Math.pow(S_(u), 0.85)); a.lift = 0.20 * (1 - q(u, 0.86, 1)) + 0.025 * Math.sin(u * 14) * (1 - u); a.loop('idle', 1, 0.3); },
    draw(P, e) {
      const u = e.g < 1 ? Math.pow(S_(e.g), 0.85) : 1, k = q(e.g, 0, 0.16), out = q(e.s, 0, 0.7), bob = 0.03 * Math.sin(P.t * 3), rl = 0.05 * Math.sin(P.t * 2.3), HULL = 1.50, hw = f => 0.42 * Math.pow(Math.max(0, 1 - Math.pow(Math.abs(f), 2.2)), 0.85), top = f => 0.40 + 0.46 * Math.pow(Math.abs(f), 2.4), low_ = f => 0.05 + 0.60 * Math.pow(Math.abs(f), 3.4), pt = (f, x, y) => { const p = at(e, u, x * (1 + 1.1 * out), (y + bob + x * rl) * (1 - 0.92 * out) + 0.02); return [p[0] + e.n[0] * f * HULL, p[1], p[2] + e.n[2] * f * HULL]; }, w = 0.015 * k * (1 - q(e.s, 0.25, 0.75));
      for (const s of [-1, 1]) P.cord('teal', v => { const f = v * 2 - 1; return pt(f, s * hw(f), top(f)); }, w * 1.25, 1, { kind: 'glow', taper: 0 }); P.cord('lamp', v => { const f = v * 2 - 1; return pt(f, 0, low_(f)); }, w, 1, { kind: 'glow', taper: 0 }); for (const f of [-0.62, -0.22, 0.18, 0.58]) P.cord('teal', v => { const g = (v - 0.5) * Math.PI, y = 1 - Math.cos(g); return pt(f, Math.sin(g) * hw(f), mix(low_(f), top(f), y)); }, w * 0.7, 1, { kind: 'glow', taper: 0 });
      for (const s of [-1, 1]) for (const y of [0.34, 0.68]) P.stream('water', v => { const f = v * 1.9 - 0.95; return pt(f, s * hw(f) * Math.pow(y, 0.45), mix(low_(f), top(f), y)); }, 0.075 * k * (1 - out), { airy: 0.75, flat: 0.10, rate: 0.6, even: 1 });
      const l = pt(0.98, 0, 1.30), st = 1 - q(e.s, 0, 0.45); P.cord('teal', v => pt(0.98 - 0.05 * Math.sin(v * 3), 0, mix(0.84, 1.24, v)), w * 0.8, 1, { kind: 'glow', taper: 0 }); P.orb('lamp', l, 0.075 * k * st, { heat: 0.5 }); P.glow('lamp', l, 0.75 * k * st, 0.7 * st);
      for (const s of [-1, 1]) P.stream('water', v => { const p = at(e, u - 0.6 * v * u, s * (0.10 + 0.95 * v), 0.04 + 0.16 * Math.sin(Math.PI * Math.sqrt(v))); return [p[0] + e.n[0] * 1.25, p[1], p[2] + e.n[2] * 1.25]; }, 0.085 * k * (1 - q(e.g, 0.72, 1)), { rag: 0.5, airy: 0.35, flat: 0.4, rate: 2 }); const c = at(e, 1); P.sign('water', 'ring', [c[0], 0.03, c[2]], 0.5 + 1.8 * q(e.s, 0, 0.8, 'out'), e.s > 0 ? 1 : 0, { al: 1 - q(e.s, 0.1, 0.8) }); P.throw_('water', [c[0], 0.15, c[2]], e.s, { shape: 'drop', n: 40, r0: 0.7, dir: up, spr: 0.7, spd: 2.8, grav: 8, size: 0.065, face: 1, life: 0.9 });
    } });

  /* ten panes, shut like the iris of an eye. It opens, and she walks through the middle */
  entry_('isaura', { T: 1.30, poses: { n1: [[[0, { rh: [-.62, -.30, .30], lh: [.62, -.30, .30], spine: [-4, 0, 0], head: [-4, 0, 0] }]], { over: 'run', loop: true, rate: 1 }] },
    go(a, u, e) { a.onWay(e, mix(0.10, 1, S_(clamp((u - 0.20) / 0.80)))); if (u < 0.20) a.loop('idle', 1, 0.2); else a.loop('n1', 0.8, 0.2); a.lift = 0; },
    draw(P, e) {
      const g = q(e.g, 0, 0.22, 'out'), op = q(e.g, 0.20, 0.50) * (1 - q(e.s, -0.05, 0.28)), fly = q(e.s, 0.32, 0.95, 'in2'), C = V(...at(e, 0.44, 0, 1.18)), N = 10, X = vec(e, 0, 1), Y = V(0, 1, 0), S = [P.flat('rose', 'petal'), P.flat('teal', 'petal'), P.flat('gold', 'petal'), P.flat('violet', 'petal'), P.flat('light', 'petal')], dir = a => X.clone().multiplyScalar(Math.cos(a)).addScaledVector(Y, Math.sin(a)), me = P.at(0.6);
      if (g > 0.02 && fly < 1) for (let i = 0; i < N; i++) { const a = i / N * TAU + 0.5 * op, R = 1.24 * g, hinge = C.clone().addScaledVector(dir(a), R), D = dir(a + Math.PI + 1.35 * op), l = 0.60 * g * (1 - 0.7 * fly), c = hinge.clone().addScaledVector(D, l).lerp(me, fly), W = V(e.n[0], 0, e.n[2]).cross(D).normalize(); S[i % 5].put(c, D.clone().multiplyScalar(l), W.multiplyScalar(0.44 * l), (1 - 0.6 * fly) * 0.92, 0.35 + 0.5 * rnd_(i), 0.10); }
      P.cord('gold', s => { const a = s * TAU, p = C.clone().addScaledVector(dir(a), 1.27 * g); return [p.x, p.y, p.z]; }, 0.040 * g * (1 - q(e.s, 0.30, 0.6)), q(e.g, 0, 0.22), { kind: 'iron', taper: 0 }); P.throw_('light', [C.x, C.y, C.z], past(e, 0.24), { shape: 'shard', n: 22, r0: 0.9, spr: 1, spd: 1.4, grav: 2.5, size: 0.055, spin: 4, life: 1.0 });
    } });

  /* it is dark over there, and then the light goes round */
  const sweep_ = e => ({ a: -1.05 + 1.05 * q(e.g, 0.10, 0.62, 'io') + 1.15 * q(e.s, 0.15, 0.85, 'in2'), k: q(e.g, 0.02, 0.14) * (1 - q(e.s, 0.45, 0.85)) });
  entry_('nerys', { T: 1.20, soft: 1, poses: { n1: [[[0, { spine: [14, 0, 0], head: [-10, 0, 0], lh: [.30, .40, .35], lw: [-.4, .9, .1] }]], { over: 'run', loop: true, rate: 1 }] },
    go(a, u, e) { a.onWay(e, mix(0.35, 1, S_(u))); a.veiled = u < 0.54; a.loop('n1', 0.7, 0.1); a.lift = 0; },
    draw(P, e) {
      const w = sweep_(e), s = e.side, L = V(...at(e, 1.05, -4.6 * s, 3.3)), B = V(...at(e, 1, 0, 0.9)), d0 = B.clone().sub(L).setY(0), len = d0.length(), n = d0.clone().normalize(), ca = Math.cos(w.a * s), sa = Math.sin(w.a * s), d = V(n.x * ca + n.z * sa, 0, -n.x * sa + n.z * ca), end = v => [L.x + d.x * len * v, mix(3.3, 0.03, v), L.z + d.z * len * v];
      const X = V(d.z, 0, -d.x), p = end(1.0); for (let j = -3; j <= 3; j++) P.stream(j % 2 ? 'lamp' : 'light', v => { const f = end(0.02 + v * 0.98), o = 0.17 * j * v; return [f[0] + X.x * o, f[1], f[2] + X.z * o]; }, 0.085 * w.k, { airy: 1, al: 0.24 * w.k, heat: 0.45, rate: 0.25, even: 1, flat: 0.3 }); P.sign('lamp', 'ring', [p[0], 0.03, p[2]], 0.80, w.k > 0.02 ? 1 : 0, { al: 0.8 * w.k, heat: 0.5 }); P.glow('lamp', [p[0], 0.5, p[2]], 1.7, 0.55 * w.k); P.glow('light', [L.x, L.y, L.z], 0.9, w.k); P.star('light', [L.x, L.y, L.z], 0.9 * w.k, w.k, { seed: 6 });
      const c = at(e, 1); for (const t of [past(e, 0.10), past(e, 0.54)]) P.puff(t / 1.6, [c[0], 0.05, c[2]], { R: 1.2, size: 0.28, up: 0.10, flat_: 1, lo: [0.20, 0.24, 0.30], md: [0.46, 0.52, 0.58], hi: [0.92, 0.95, 0.92] });
    } });

  /* she skips along, and whatever she passes lights up */
  entry_('lumi', { T: 1.20, poses: { n1: [[[0, { spine: [-6, 0, -4], head: [-8, 0, 8], lh: [.75, -.10, .10], rf: [0, .26, .14], lf: [0, .02, -.02], rt: 20, lt: 34, free: 1 }], [.28, { spine: [-6, 0, 4], head: [-8, 0, -8], lh: [.72, .16, .06], rf: [0, .02, -.02], lf: [0, .26, .14], rt: 34, lt: 20, free: 1 }]], { loop: true, soft: 1.2 }] },
    go(a, u, e) { a.onWay(e, u); a.lift = 0.26 * hop(u, 4); a.loop('n1', 1, 0.14); },
    draw(P, e) {
      const L = P.flat('lamp', 'petal'), C = P.flat('leaf', 'leaf'); for (let i = 0; i < 5; i++) { const s = 0.06 + i * 0.21, x = i % 2 ? 0.62 : -0.62, g = q(e.g, 0.05 * i, 0.05 * i + 0.22, 'back') * (1 - q(e.s, 0.35 + 0.08 * i, 0.70 + 0.08 * i, 'in2')), t = past(e, s), lit = q(t, -0.04, 0.10), h = 0.98 + 0.26 * rnd_(i), f = at(e, s, x), n = -Math.sign(x) * 0.24, sw = 0.03 * Math.sin(P.t * 2.4 + i * 1.7) + 0.06 * on(t, 0, 0.6, 0.06, 0.5) * Math.sin(t * 16), b = at(e, s, x + (n + sw) * g, (h - 0.20) * g);
        P.cord('green', v => { const p = at(e, s, x + n * Math.pow(v, 3) * g, h * g * Math.sin(v * 1.75) / Math.sin(1.75) * (v < 0.9 ? 1 : 1)); return p; }, 0.030 * g, 1, { kind: 'vine', taper: 0.4 }); if (g > 0.05) for (let j = 0; j < 5; j++) { const a = j / 5 * TAU + 0.4, D = V(Math.cos(a) * 0.085, 0, Math.sin(a) * 0.085); L.put([b[0] + D.x, b[1], b[2] + D.z], [0, 0.165 * g, 0], V(-Math.sin(a), 0, Math.cos(a)).multiplyScalar(0.115 * g), 1, 0.4, 0.25 + 0.75 * lit); }
        if (g > 0.05) C.put([b[0], b[1] + 0.19 * g, b[2]], vec(e, 0.15 * g, 0.03, 0.02), vec(e, 0, 0.09 * g), 1, 0.5, 0); P.glow('lamp', b, 1.05 * lit * g, 0.85 * lit); P.throw_('lamp', b, t, { shape: 'bead', n: 14, r0: 0.08, dir: up, spr: 0.7, spd: 1.5, grav: 0.4, size: 0.040, life: 1.1 }); }
    } });

  /* stairs. There is only ever as much of them as he needs */
  const step_ = i => 1.72 * Math.pow(1 - i / 5.6, 1.15);
  entry_('caspar', { T: 1.40, poses: { n1: [[[0, { spine: [-3, 0, 0], head: [2, 0, 0], rh: [.18, -.40, -.32], re: [-.95, 0, -.2], lh: [.16, -.86, .06], rf: [0, .10, .16], lf: [0, .02, -.10], rt: 24, lt: 20, free: 1 }], [.27, { spine: [-3, 0, 0], head: [2, 0, 0], rh: [.18, -.40, -.32], re: [-.95, 0, -.2], lh: [.16, -.86, .06], rf: [0, .02, -.10], lf: [0, .10, .16], rt: 20, lt: 24, free: 1 }]], { loop: true, soft: 1.3 }] },
    go(a, u, e) { const k = u * 5, i = Math.min(4, Math.floor(k)), f = clamp(k - i), m = q(f, 0.18, 0.95); a.onWay(e, (i + m) / 5); a.lift = Math.max(0, mix(step_(i), i === 4 ? 0 : step_(i + 1), Math.pow(m, 1.6)) + 0.05 * Math.sin(Math.PI * m)); a.loop('n1', 1, 0.18); },
    draw(P, e) {
      const G = [P.blocks('teal', 'glass'), P.blocks('rose', 'glass'), P.blocks('gold', 'glass')]; for (let i = 0; i < 5; i++) { const y = step_(i) - 0.02, t = past(e, i / 5 - 0.14), z = past(e, (i + 0.72) / 5), g = q(t, 0, 0.16, 'back'), p = at(e, i / 5, 0, y); if (g > 0.02 && z < 0) G[i % 3].put([p[0], y - 0.05, p[2]], vec(e, 0, 0.48 * g), [0, 0.052, 0], vec(e, 0.25 * g, 0), 0.1 + 0.6 * on(t, 0.02, 0.35, 0.05, 0.25));
        P.throw_(i % 2 ? 'teal' : 'light', p, z, { shape: 'shard', n: 24, r0: 0.34, dir: [0, -0.4, 0], spr: 0.8, spd: 1.7, grav: 8, size: 0.110, spin: 5, life: 0.9 }); P.star('light', [p[0], y + 0.02, p[2]], 0.5 * on(z, -0.02, 0.18, 0.02, 0.14), 1, { seed: i + 2 }); }
    } });
}

/* ---- in they come ---- */
{
  const FAR = 3.0, calm = () => Save.d.cam === 'steady' || matchMedia('(prefers-reduced-motion: reduce)').matches, wayOf = id => ENTRY[id] || WAYS[id];
  Object.assign(Actor.prototype, {
    /* far: from how far away, turn: at what angle to where they look, wait: how long nobody is there yet, then: what they do once they stand */
    enter({ far = FAR, turn = 0.8, wait = 0.12, T = 0, then = null, loud = 1 } = {}) {
      this.settle(); const W = wayOf(this.id); if (!W) return false; const y = this.yaw + turn, N = V(Math.sin(y), 0, Math.cos(y)), L = far * Math.max(1, 0.5 + 0.5 * this.big), sec = T || (ENTRY[this.id] ? W.T : Math.max(0.95, W.T * 1.35));
      const act = { entry: 1, key: 'quick', t: 0, phase: 'strike', wind: 0, strike: 9, recover: 1, mv: { key: 'quick', style: 'melee', hits: [sec] } }; this.track = { act, A: this.home.clone().addScaledVector(N, -L), B: this.home.clone(), T: sec, TB: 1, g: 0, s: -1, b: 0, side: turn < 0 ? -1 : 1, N, X: V(N.z, 0, -N.x) };
      this.entry = { t: -Math.max(0.05, wait), T: sec, W, act, then, loud, y }; this.pose = null; this.hop = 0; this.veiled = true; this.root.position.copy(this.track.A); this.root.rotation.y = y; this.stp = 0; this.landed = 0; return true;
    },
    /* one step of it. Gives back where they look while they move */
    entering(dt, yaw) {
      const E = this.entry, e = this.track, W = E.W, r = this.root; E.t += dt; this.yawNow = E.y; this.lift = 0; this.run = 0; this.tumble = this.cart = 0; this.turnTo = undefined; if (e.act !== E.act) { this.entry = null; this.veiled = false; return yaw; }
      if (E.t < 0) { this.veiled = true; r.position.copy(e.A); this.loop('idle', 1, 0.01); return E.y; }
      if (!E.on) { E.on = 1; this.veiled = false; this.view.entryDraw(this, E, e); if (E.loud && Sound.ctx) Sound.fx(E.loud > 1 ? 'dash' : 'sweep', 0.4); }
      if (E.t < E.T) { e.g = E.t / E.T; E.act.t = E.t; W.go(this, e.g, e); return E.y; }
      e.g = 1; e.s = E.t - E.T; this.settle(); return yaw;
    },
    settle() {
      const E = this.entry; if (!E) return; this.entry = null; this.veiled = false; this.lift = 0; this.tumble = this.cart = 0; this.turnTo = undefined; const r = this.root; r.rotation.x = r.rotation.z = 0; r.position.copy(this.home); if (this.track && this.track.act === E.act) { this.track.g = 1; this.track.s = Math.max(0, this.track.s); }
      if (E.on) { this.loop('idle', 1, 0.24); if (!E.W.soft) this.view.fx.dust(this.home, 4); if (E.loud && Sound.ctx) Sound.fx(this.world, 0.55); } if (E.then) E.then(this);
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
  /* everything their entrance is drawn with goes to the graphics card beforehand. Is it all there? */
  View.prototype.entryReady = function (id, me = this.actors.find(a => a)) {
    const W = wayOf(id), st = this.stage, w = st.works; if (!W || !W.draw || !me || w.open || st.lost) return true; const fx = this.fx, k = keepsake(fx), act = { entry: 1, key: 'quick', mv: { key: 'quick', style: 'melee', hits: [1] } }, S = stage_(this, me, act, 1, k); S.id = id; const P = S.say = new Say(S), e = { A: me.home.clone().add(V(0, 0, -3)), B: me.home.clone(), T: 1, side: 1, g: 0, s: -1 }; let all = true;
    try { for (const [g, s] of [[0.12, -1], [0.45, -1], [0.75, -1], [1, 0.05], [1, 0.4]]) { e.g = g; e.s = s; S.T = S.ts = Math.min(1, g) + Math.max(0, s); k.place(e.A, 0, 1); k.begin(S.T + 1); P.start(); drawn_(S, W, e); k.end(); } for (const x of k.all) x.o.traverse(m => { if (m.isMesh && m.material && !w.ready(m, st.scene)) all = false; }); } catch (x) { /* then it shows a little later */ }
    k.o.visible = false; letGo(fx, k); return all;
  };
}
