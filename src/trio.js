/* ------------------------------------------------------------------
   High noon is struck by three. It used to be the same three flashes,
   whoever they were. Now it is made of what the three of them are:
   each builds up their power in their own way, comes the way they
   always come, hits as only they hit, keeps hold of the rival with
   what they have, and all of it goes off together under the sun.
------------------------------------------------------------------- */
View.prototype.trio = function (c, mates, foe) {
  const fx = this.fx, N = NOONCUT, side = mates[1].u.side, { q, on } = Inked, END = 9.0;
  const L = mates.map((a, i) => {
    const k = keepsake(fx), act = { mv: { ...a.u.f.strong, key: 'strong', form: undefined }, key: 'strong' }, S = { id: a.id, me: a, foe: foe(), foes: [foe()], team: mates, fx, st: this.stage, view: this, act, key: 'strong', W: 0.01, H: 0.01, end: END, T: 0, m: {}, did: {}, k, tw: 1, ts: 0, th: -1, tb: -1, lv: 1 };
    S.say = new Say(S); return { a, i, k, S, P: S.say, ink: INKS[a.id] || ['light', 'light'] };
  });
  fx.run(END, (u, t) => L.forEach(M => {
    const { a, i, k, S, P, ink } = M, f = foe(), hit = N.beat[i]; if (!k.used) return; if (this.cine !== c && t < N.back) { k.o.visible = false; return; } S.T = S.ts = t; S.foe = f; S.foes = [f];
    /* first they stand in front of the sun; after that everything is measured from where they come from, towards the rival */
    const up = t < N.world - 0.02, e = a.track && a.track.cine === c ? a.track : null, D = V(f.home.x, 0, f.home.z), from = e ? e.A : a.root.position.clone().setY(0), d = D.clone().sub(M.from || from), w = M.from || (t > hit - 0.5 ? (M.from = from.clone()) : from);
    if (up) k.place(V((i - 1) * 0.98, 0, (side ? -1 : 1) * (i === 1 ? 2.2 : 3.0)), a.yaw, a.big); else k.place(w, Math.atan2(d.x, d.z), 1); k.begin(t + 1); P.start();
    const g = on(t, N.team + 0.08, N.world - 0.06, 0.6, 0.12); P.spiral(ink[0], g, { c: [0, 0, 0], r0: 1.05, r1: 0.50, y0: 0, y1: 1.7, n: 4, w: 0.085 }); P.into(ink[1], [0, 1.15, 0.1], g, { R: 1.3, n: 40 });
    const F = k.in(f.home), h = f.size, p = [F.x, h * 0.58, F.z - 0.25], foot = [F.x, 0, F.z], z = up ? -1 : t - hit; P.hit(ink[0], p, z, { two: ink[1], s: 1.45, seed: 3 + i, dir: [0, 0.45, 1], ax: [0, 0, 1], n: 46 });
    P.coil(ink[0], foot, up ? 0 : on(t, hit + 0.12, N.back + 0.02, 0.30, 0.06) * (0.85 - 0.12 * i), { h: h, s: 1 }); P.boom(ink[0], foot, up ? -1 : t - N.back - 0.06 - 0.08 * i, { two: ink[1], s: 1.30, seed: 7 + i });
    const W = WAYS[a.id]; if (W && W.draw && !up) { const A = e ? k.in(e.A) : V(0, 0, 0), B = e ? k.in(e.B) : V(0, 0, 1), v = V(B.x - A.x, 0, B.z - A.z), l = v.length() || 1, m = k.in(a.root.position); v.divideScalar(l); W.draw(P, { g: e ? e.g : 0, s: e && e.g >= 1 ? t - hit + 0.46 : -1, b: 0, bend: 0, T: 0.74, TB: 1, side: i === 1 ? -1 : 1, a: [A.x, 0, A.z], l, n: [v.x, 0, v.z], x: [v.z, 0, -v.x], me: [m.x, m.y, m.z] }); }
    k.end();
  }), () => L.forEach(M => letGo(fx, M.k)));
};
