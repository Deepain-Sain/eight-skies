/* ------------------------------------------------------------------
   Where one watches a move from. Every big move used to be seen from the
   same spot: over the right shoulder of whoever acts. Now each move has a
   way of its own to be looked at, in one calm movement of the camera from
   the first moment to the last: alongside, over the shoulder of the one
   who is hit, down from above, up from the floor, from a tripod ...
     a way: [when, where the lens is, where it looks, metres in the picture, tilt]
       when    0 it begins, 1 they let go, 2 it lands, 3 it is over
       where   [from whom, towards the other one, to the side, up]
               A who acts, P the same as they move, F who it is for, M between them
   first: how somebody is shown the first time they use a big move
------------------------------------------------------------------- */
const EYES = {}, eyes_ = L => Object.assign(EYES, L);
{ const DEG = Math.PI / 180;
  /* a curve through the numbers that swings through where they go on and stops where they stop */
  const run_ = (ts, ys, t) => { const n = ts.length; if (n < 2 || t <= ts[0]) return ys[0]; if (t >= ts[n - 1]) return ys[n - 1]; let i = 0; while (i < n - 2 && t > ts[i + 1]) i++; const sl = j => (ys[j + 1] - ys[j]) / Math.max(1e-3, ts[j + 1] - ts[j]), m = j => { if (j <= 0 || j >= n - 1) return 0; const a = sl(j - 1), b = sl(j); return a * b > 0 ? 2 * a * b / (a + b) : 0; }, h = Math.max(1e-3, ts[i + 1] - ts[i]), u = (t - ts[i]) / h, u2 = u * u, u3 = u2 * u; return ys[i] * (2 * u3 - 3 * u2 + 1) + m(i) * h * (u3 - 2 * u2 + u) + ys[i + 1] * (3 * u2 - 2 * u3) + m(i + 1) * h * (u3 - u2); };
  CAM.path = (x, s0, o) => {
    const a = x.me, dir = x.view.dir, mv = x.act.mv, own = mv.target === 'team' || mv.target === 'self', W = x.W, D = x.D || 0.05, s = -s0 * (o.flip ? -1 : 1), F = V(0, 0, 0), P = a.root.position.clone().setY(0); let on = 0, tall = 0, hide = null, slow = null;
    const whom = () => (own ? (mv.target === 'self' || !x.team.length ? [a] : x.team) : mv.target === 'all' && x.foes.length ? x.foes : x.other ? [x.foe, x.other] : [x.foe || x.foes[0] || a]);
    return (k, dt, st) => {
      const L = whom(), c = L.reduce((p, q) => p.add(q.home), V(0, 0, 0)).multiplyScalar(1 / L.length).setY(0), A = a.home, H = W + D, E = Math.max(dir.end || 0, H + 0.4), T = o.span ? o.span[0] + k * (o.span[1] - o.span[0]) : dir.T, when = l => (o.span ? o.span[0] + l * (o.span[1] - o.span[0]) : l <= 1 ? l * W : l <= 2 ? W + (l - 1) * D : H + (l - 2) * (E - H));
      if (!on) { F.copy(c); on = 1; } else { F.lerp(c, 1 - Math.exp(-dt * 7)); P.lerp(V(a.root.position.x, 0, a.root.position.z), 1 - Math.exp(-dt * 5)); }
      const far = Math.hypot(F.x - A.x, F.z - A.z), y = own || far < 0.6 ? a.yaw + Math.PI : Math.atan2(A.x - F.x, A.z - F.z), ux = -Math.sin(y), uz = -Math.cos(y), wx = Math.cos(y) * s, wz = -Math.sin(y) * s, bA = a.big, bF = Math.max(0.9, L[0].big || 1);
      const put = q => { const n = q[0], B = n === 'A' ? A : n === 'P' ? P : F, m = n === 'M', b = n === 'F' ? bF : bA; return [(m ? (A.x + F.x) / 2 : B.x) + ux * q[1] + wx * q[2], q[3] * b, (m ? (A.z + F.z) / 2 : B.z) + uz * q[1] + wz * q[2]]; };
      const K = o.keys, ts = K.map(q => when(q[0])), e = K.map(q => put(q[1])), l = K.map(q => put(q[2]));
      /* where there is little time there is not far to go: nobody is thrown about */
      if (!slow) { slow = K.map(() => 0); for (let i = K.length - 2; i >= 0; i--) { const h = Math.max(0.05, ts[i + 1] - ts[i]), A_ = [0, 1, 2].map(j => l[i][j] - e[i][j]), B_ = [0, 1, 2].map(j => l[i + 1][j] - e[i + 1][j]), n = Math.hypot(...A_) * Math.hypot(...B_) || 1, turn = Math.acos(clamp((A_[0] * B_[0] + A_[1] * B_[1] + A_[2] * B_[2]) / n, -1, 1)) / DEG / h, go = Math.hypot(...[0, 1, 2].map(j => e[i][j] - e[i + 1][j])) / h, f = slow[i] = Math.max(0, 1 - 48 / Math.max(turn, 1), 1 - 6.0 / Math.max(go, 0.1)); for (let j = 0; j < 3; j++) { e[i][j] = mix(e[i][j], e[i + 1][j], f); l[i][j] = mix(l[i][j], l[i + 1][j], f); } } }
      else for (let i = K.length - 2; i >= 0; i--) if (slow[i] > 0) for (let j = 0; j < 3; j++) { e[i][j] = mix(e[i][j], e[i + 1][j], slow[i]); l[i][j] = mix(l[i][j], l[i + 1][j], slow[i]); }
      const at = V(...[0, 1, 2].map(i => run_(ts, l.map(p => p[i]), T))), eye = V(...[0, 1, 2].map(i => run_(ts, e.map(p => p[i]), T))), T0 = run_(ts, K.map(q => q[3]), T) * (own || o.span ? bA : 1), roll = run_(ts, K.map(q => q[4] || 0), T) * DEG * s;
      const d = eye.sub(at), dist = Math.max(1.2, d.length()), pitch = Math.asin(clamp(d.y / dist, -0.98, 0.985)), asp = st.aspect(); let yaw = Math.atan2(d.x, d.z);
      /* on a phone held upright one sees more when it happens one behind the other */
      if (asp < 1) { const q = Math.atan2(Math.sin(yaw - y), Math.cos(yaw - y)), back = Math.abs(q) < Math.PI / 2, r = back ? q : Math.atan2(Math.sin(yaw - y - Math.PI), Math.cos(yaw - y - Math.PI)); yaw = y + (back ? 0 : Math.PI) + r * mix(0.40, 1, clamp((asp - 0.55) / 0.45)); }
      /* everybody who matters has room in the picture */
      if (!hide) { hide = new Set(); if (!o.alone) { const cast = x.view.cast(), mine = own ? [...L, a] : [...L, a], t0 = o.span ? 0 : T; for (let j = 0; j <= 8; j++) { const t = mix(t0, E, j / 8), g = [0, 1, 2].map(i => run_(ts, e.map(p => p[i]), t)), lo = Math.hypot(g[0] - at.x, g[2] - at.z) < 0.8 * Math.abs(g[1] - at.y); if (lo) continue; const ends = mine.map(q => [q.home.x, q.home.z]); if (mv.style === 'melee' && !own) ends.push([mix(A.x, F.x, 0.8 * smooth(W, H, t)), mix(A.z, F.z, 0.8 * smooth(W, H, t))]); const way = (px, pz, r) => ends.some(([qx, qz]) => { const dx = qx - g[0], dz = qz - g[2], m = dx * dx + dz * dz || 1, u = ((px - g[0]) * dx + (pz - g[2]) * dz) / m; return u > 0 && u < 0.99 && Math.hypot(g[0] + dx * u - px, g[2] + dz * u - pz) < r && Math.hypot(px - qx, pz - qz) > 0.4; }); for (const q of cast) if (!mine.includes(q) && !q.scripted && (way(q.home.x, q.home.z, 1.0) || Math.hypot(q.home.x - g[0], q.home.z - g[2]) < 2.2)) hide.add(q); for (const q of st.pillars) if (way(q.position.x, q.position.z, 1.3) || Math.hypot(q.position.x - g[0], q.position.z - g[2]) < 4.2) hide.add(q); } } }
      const co = Math.cos(yaw), si = Math.sin(yaw); let need = 0; const fit = (p, pad, w = 1) => { const vx = p.x - at.x, vz = p.z - at.z, lat = Math.abs(vx * co - vz * si) + pad, al = vx * si + vz * co, z = Math.max(1.8, dist - al * Math.cos(pitch)); need = Math.max(need, 2 * lat * dist / z / asp * w, 2 * (Math.abs(al) * Math.abs(Math.sin(pitch)) + pad) * dist / z * w * (pitch > 0.7 ? 1 : 0)); };
      if (!o.alone) { for (const q of L) fit(q.root.position, own ? 0.75 : 0.95); if (!own) { const p = a.root.position, al = (p.x - at.x) * si + (p.z - at.z) * co; fit(p, 0.70, (o.both ? 1 : 1 - smooth(H - 0.15, H + 0.45, T)) * (o.both ? 1 : smooth(2.0, 3.6, dist - al * Math.cos(pitch)))); } } /* whoever stands beside the lens need not be in the picture */ const G = Math.max(T0, Math.min(o.max || 8.4, need)); tall = tall && !st.calm ? mix(tall, G, 1 - Math.exp(-dt * 8)) : G; at.y += Math.max(0, tall - T0) * 0.10;
      return { at, yaw, pitch, dist, tall, roll, soft: o.soft === undefined ? 0.06 : o.soft, range: o.range || 4, room: o.room || 0, alone: o.alone, hide };
    };
  };
  { const was = Director.prototype.clear; Director.prototype.clear = function (c) { was.call(this, c); if (c.hide) for (const g of c.hide) { this.hid.add(g); if (g.home) g.away = true; else g.visible = false; } }; }
  /* a light move is over quickly: the camera has less of a way to go */
  const less = (P, k) => { const K = P.keys, z = K.find(q => q[0] === 2) || K[K.length - 1]; return { ...P, keys: K.map(q => (q[0] >= 2 ? q : [q[0], q[1][0] === z[1][0] ? [q[1][0], ...[1, 2, 3].map(i => mix(q[1][i], z[1][i], k))] : [q[1][0], q[1][1], mix(q[1][2], z[1][2], k), mix(q[1][3], z[1][3], k)], q[2], mix(q[3], z[3], k * 0.7), (q[4] || 0) * (1 - k)])) }; };
  /* ---- for one ---- */
  const ONE = {
    rail: { keys: [[0, ['A', .6, 5.8, 1.15], ['A', 1.0, 0, 1.15], 3.2], [1, ['A', 1.4, 6.0, 1.15], ['A', 1.8, 0, 1.2], 3.6], [2, ['F', -.8, 6.4, 1.25], ['F', -.35, 0, 1.55], 4.5], [3, ['F', .6, 6.0, 1.25], ['F', 0, 0, 1.45], 4.1]] },
    face: { keys: [[0, ['F', 2.8, 1.3, 1.80], ['A', 1.4, 0, 1.15], 4.0], [1, ['F', 3.1, 1.7, 1.70], ['A', 1.9, 0, 1.2], 4.1], [2, ['F', 3.2, 3.8, 1.40], ['F', -.8, 0, 1.45], 4.6], [3, ['F', 1.7, 5.2, 1.30], ['F', -.1, 0, 1.45], 4.2]] },
    crane: { keys: [[0, ['M', -1.6, 3.6, 7.4], ['M', .2, 0, .4], 7.2, -8], [1, ['M', -2.0, 3.7, 6.0], ['M', .5, 0, .6], 6.5, -5], [2, ['F', -5.0, 3.4, 2.3], ['F', 0, 0, 1.45], 4.9, 0], [3, ['F', -4.8, 2.8, 1.2], ['F', 0, 0, 1.45], 4.2, 0]] },
    lift: { keys: [[0, ['A', -2.7, 1.5, .35], ['A', .3, 0, 1.3], 3.0, 4], [1, ['A', -2.7, 1.8, .8], ['M', 0, 0, 1.3], 3.9, 2], [2, ['F', -4.6, 2.4, 4.4], ['F', 0, 0, .95], 5.0, 0], [3, ['F', -3.8, 1.8, 5.4], ['F', 0, 0, .75], 4.8, -4]] },
    floor: { keys: [[0, ['M', .6, 5.0, .20], ['M', -.9, 0, 1.35], 3.9, -4], [1, ['M', .7, 5.0, .20], ['M', -.5, 0, 1.45], 4.1, -3], [2, ['F', -2.6, 4.6, .24], ['F', -.2, 0, 1.95], 4.8, 2], [3, ['F', -3.4, 3.8, .30], ['F', 0, 0, 1.70], 4.4, 0]] },
    orbit: { keys: [[0, ['M', -4.6, 2.2, 1.9], ['M', -.4, 0, 1.2], 4.6], [1, ['M', -3.4, 4.9, 1.7], ['M', 0, 0, 1.25], 4.6], [2, ['F', -.6, 6.0, 1.5], ['F', -.3, 0, 1.45], 4.6], [3, ['F', 3.4, 4.8, 1.4], ['F', 0, 0, 1.45], 4.2]] },
    push: { keys: [[0, ['M', -2.6, 10.5, 2.6], ['M', 0, 0, 1.7], 6.9], [1, ['M', -2.1, 9.4, 2.3], ['M', .3, 0, 1.6], 6.2], [2, ['F', -2.7, 5.8, 1.4], ['F', -.1, 0, 1.5], 4.4], [3, ['F', -2.4, 4.8, 1.2], ['F', 0, 0, 1.4], 3.8]] },
    pull: { keys: [[0, ['A', 2.1, 1.5, 1.35], ['A', .3, 0, 1.25], 1.8, -3], [1, ['A', 2.7, 2.9, 1.4], ['A', .6, 0, 1.25], 2.7, -2], [2, ['M', .8, 6.6, 1.5], ['F', -1.1, 0, 1.45], 4.7, 0], [3, ['F', -1.4, 6.2, 1.4], ['F', -.2, 0, 1.45], 4.3, 0]], late: 1 },
    ride: { keys: [[0, ['A', -2.9, 1.0, 1.95], ['M', 0, 0, 1.1], 3.7], [1, ['A', -2.1, .8, 1.75], ['F', 0, 0, 1.1], 3.6], [2, ['F', -4.0, 1.2, 1.5], ['F', 0, 0, 1.35], 3.9], [3, ['F', -5.0, 2.4, 1.4], ['F', 0, 0, 1.45], 4.5]] },
    top: { keys: [[0, ['M', -1.7, .5, 9.4], ['M', -.1, 0, 0], 7.6, 14], [1, ['M', -1.6, .4, 8.8], ['M', .2, 0, 0], 7.2, 8], [2, ['F', -2.2, .6, 7.0], ['F', -.3, 0, .2], 6.0, -4], [3, ['F', -3.8, 1.8, 4.6], ['F', 0, 0, .8], 4.8, -2]] },
    still: { keys: [[0, ['M', .5, 7.4, .75], ['M', .3, 0, 1.6], 4.6], [3, ['M', 1.0, 7.1, .75], ['M', .7, 0, 1.6], 4.4]], both: 1 },
    lean: { keys: [[0, ['M', -3.7, 4.0, .5], ['M', 0, 0, 1.3], 4.2, 9], [1, ['M', -3.3, 4.3, .5], ['M', .5, 0, 1.4], 4.3, 7], [2, ['F', -3.3, 4.4, .6], ['F', -.1, 0, 1.6], 4.6, -6], [3, ['F', -2.4, 4.8, .8], ['F', 0, 0, 1.5], 4.2, -3]] },
    /* and when they go there themselves */
    meet: { keys: [[0, ['P', .3, 5.4, 1.10], ['P', .7, 0, 1.12], 3.2], [1, ['P', .6, 5.5, 1.10], ['P', 1.1, 0, 1.12], 3.4], [2, ['F', -1.1, 5.6, 1.15], ['F', -.6, 0, 1.32], 3.8], [3, ['F', -.3, 5.0, 1.20], ['F', -.25, 0, 1.32], 3.7]] },
    wait: { keys: [[0, ['F', 2.7, 1.3, 1.75], ['A', .8, 0, 1.15], 3.8], [1, ['F', 2.8, 1.6, 1.65], ['P', .2, 0, 1.15], 3.7], [2, ['F', 2.0, 4.0, 1.35], ['F', -.6, 0, 1.32], 3.9], [3, ['F', .8, 4.9, 1.25], ['F', -.25, 0, 1.32], 3.8]] },
    circle: { keys: [[0, ['A', -3.5, 1.7, 1.75], ['P', .7, 0, 1.15], 3.6], [1, ['P', -3.6, 2.3, 1.65], ['P', 1.1, 0, 1.15], 3.8], [2, ['F', -2.7, 4.5, 1.40], ['F', -.5, 0, 1.32], 3.9], [3, ['F', 3.3, 4.0, 1.30], ['F', -.1, 0, 1.32], 3.8]] },
    run: { keys: [[0, ['P', 1.5, 4.0, .30], ['P', .9, 0, 1.20], 3.3, -6], [1, ['P', 1.6, 4.1, .30], ['P', 1.1, 0, 1.20], 3.4, -5], [2, ['F', -.9, 4.6, .45], ['F', -.6, 0, 1.32], 3.9, 3], [3, ['F', .2, 4.7, .75], ['F', -.2, 0, 1.32], 3.8, 0]] },
    dive: { keys: [[0, ['M', -1.8, 2.4, 7.4], ['P', .8, 0, .3], 6.4, 10], [1, ['M', -1.8, 2.7, 6.2], ['P', 1.1, 0, .5], 6.0, 7], [2, ['F', -3.6, 3.9, 2.2], ['F', -.4, 0, 1.25], 4.3, 0], [3, ['F', -3.4, 3.8, 1.2], ['F', -.25, 0, 1.32], 3.8, 0]] },
  };
  /* ---- for all of them ---- */
  const ALL = {
    back: { keys: [[0, ['A', -3.4, .45, 2.0], ['F', -1.2, 0, 1.2], 4.9], [1, ['A', -3.8, .3, 2.2], ['F', -.6, 0, 1.3], 5.5], [2, ['A', -3.4, .1, 2.4], ['F', 0, 0, 1.5], 6.0], [3, ['A', -2.4, -.3, 2.1], ['F', 0, 0, 1.5], 5.5]] },
    them: { keys: [[0, ['F', 3.6, 2.4, 1.9], ['A', .8, 0, 1.25], 4.6], [1, ['F', 4.0, 3.0, 1.9], ['A', 1.8, 0, 1.3], 5.2], [2, ['F', 4.2, 5.4, 2.0], ['F', -.4, 0, 1.45], 5.6], [3, ['F', 2.8, 6.8, 1.8], ['F', 0, 0, 1.45], 5.2]] },
    sky: { keys: [[0, ['M', -2.4, 2.8, 8.8], ['M', .3, 0, 0], 8.0, -8], [1, ['M', -2.8, 2.8, 7.8], ['M', .6, 0, .2], 7.6, -5], [2, ['F', -5.6, 2.6, 5.4], ['F', 0, 0, .8], 6.0, 0], [3, ['F', -6.0, 1.8, 3.4], ['F', 0, 0, 1.2], 5.5, 0]] },
    worm: { keys: [[0, ['F', -4.4, 3.6, .22], ['A', 1.4, 0, 1.5], 4.7, -4], [1, ['F', -4.7, 3.3, .22], ['M', .7, 0, 1.7], 5.1, -3], [2, ['F', -5.6, 2.6, .25], ['F', 0, 0, 2.2], 6.2, 2], [3, ['F', -5.8, 1.6, .35], ['F', 0, 0, 1.9], 5.7, 0]] },
    along: { keys: [[0, ['F', -4.6, 4.2, 1.5], ['F', -.6, 2.2, 1.2], 4.6], [1, ['F', -4.8, 3.0, 1.5], ['F', -.3, 1.4, 1.3], 4.9], [2, ['F', -5.0, .8, 1.5], ['F', 0, .3, 1.45], 5.3], [3, ['F', -4.8, -2.8, 1.5], ['F', 0, -.5, 1.45], 5.1]] },
    fan: { keys: [[0, ['M', .4, 9.6, 1.3], ['M', .2, 0, 1.7], 5.0], [1, ['M', .6, 9.4, 1.3], ['M', .4, 0, 1.7], 5.0], [2, ['F', -2.4, 8.6, 1.4], ['F', -.6, 0, 1.7], 5.2], [3, ['F', -3.6, 7.6, 1.4], ['F', -.2, 0, 1.6], 5.0]], both: 1 },
    over: { keys: [[0, ['M', -1.9, .4, 10.4], ['M', 0, 0, 0], 8.6, 12], [1, ['M', -1.8, .3, 10.0], ['M', .3, 0, 0], 8.4, 8], [2, ['F', -2.6, .4, 8.4], ['F', -.4, 0, .1], 7.0, -5], [3, ['F', -4.8, 1.4, 5.2], ['F', 0, 0, .8], 5.8, -2]] },
    round: { keys: [[0, ['A', -2.6, 3.4, 1.4], ['M', -.6, 0, 1.3], 4.8], [1, ['M', -4.2, 5.4, 1.6], ['M', .2, 0, 1.4], 5.4], [2, ['F', -3.4, 7.0, 1.7], ['F', -.3, 0, 1.5], 5.6], [3, ['F', 2.6, 7.0, 1.7], ['F', 0, 0, 1.5], 5.3]] },
  };
  /* ---- for their own side: 'towards' is where they look ---- */
  const OWN = {
    ring: { keys: [[0, ['F', 3.0, 3.8, 1.5], ['F', 0, 0, 1.2], 3.6], [1, ['F', 4.6, 2.0, 1.4], ['F', 0, 0, 1.25], 4.0], [3, ['F', 4.6, -3.2, 1.4], ['F', 0, 0, 1.35], 4.3]] },
    front: { keys: [[0, ['A', 3.6, .9, 1.35], ['A', 0, 0, 1.25], 2.6], [1, ['A', 4.4, .9, 1.25], ['A', 0, 0, 1.30], 3.2], [3, ['F', 7.0, .6, 1.2], ['F', 0, 0, 1.45], 4.4]] },
    back: { keys: [[0, ['A', -3.0, 1.5, 1.9], ['A', .4, 0, 1.2], 3.2], [1, ['A', -3.8, 1.3, 2.1], ['A', 1.0, 0, 1.2], 3.9], [3, ['F', -5.6, .9, 2.5], ['F', 1.0, 0, 1.2], 4.9]] },
    line: { keys: [[0, ['F', 3.8, 3.8, 1.2], ['F', 0, 1.9, 1.2], 3.0], [1, ['F', 4.0, 1.8, 1.2], ['F', 0, .8, 1.25], 3.4], [3, ['F', 4.8, -2.8, 1.3], ['F', 0, -.5, 1.35], 4.2]] },
    rise: { keys: [[0, ['A', 3.0, 1.9, .22], ['A', 0, 0, .45], 1.8, -4], [1, ['A', 3.6, 1.7, .55], ['A', 0, 0, 1.15], 2.9, -2], [3, ['F', 5.4, 1.4, 1.5], ['F', 0, 0, 1.40], 4.2, 0]] },
    sky: { keys: [[0, ['F', 2.2, 2.0, 7.2], ['F', 0, 0, .2], 6.4, 12], [1, ['F', 3.0, 1.8, 6.0], ['F', 0, 0, .5], 5.7, 8], [3, ['F', 5.6, 1.6, 2.2], ['F', 0, 0, 1.2], 4.5, 0]] },
    up: { keys: [[0, ['A', 2.8, 1.3, .24], ['A', 0, 0, 1.25], 2.9, -4], [1, ['A', 3.2, 1.3, .24], ['A', 0, 0, 1.65], 3.6, -2], [3, ['F', 4.8, 1.6, .30], ['F', 0, 0, 2.05], 4.9, 3]] },
    tell: { keys: [[0, ['A', 2.0, 1.1, 1.40], ['A', 0, 0, 1.32], 1.7, 3], [1, ['A', 2.6, 1.3, 1.38], ['A', 0, 0, 1.30], 2.2, 2], [3, ['F', 5.0, 1.4, 1.2], ['F', 0, 0, 1.35], 3.9, 0]] },
  };
  /* ---- the first time: who is that? ---- */
  const FIRST = {
    waist: { keys: [[0, ['A', 3.0, 1.5, 1.35], ['A', 0, 0, 1.30], 1.7, -2], [1, ['A', 3.4, .9, 1.0], ['A', 0, 0, 1.12], 2.6, -2]] },
    boots: { keys: [[0, ['A', 2.6, 1.7, .25], ['A', 0, 0, .35], 1.35, -5], [1, ['A', 3.0, 1.4, .55], ['A', 0, 0, 1.15], 2.5, 0]] },
    side: { keys: [[0, ['A', .3, 4.6, 1.35], ['A', .1, 0, 1.15], 2.9, 0], [1, ['A', .9, 3.2, 1.45], ['A', .1, 0, 1.38], 1.6, 3]] },
    behind: { keys: [[0, ['A', -2.8, .9, 1.75], ['A', .2, 0, 1.25], 2.6, 0], [1, ['A', -.4, 3.3, 1.45], ['A', .1, 0, 1.25], 2.4, 0]] },
    high: { keys: [[0, ['A', 2.0, 1.3, 4.0], ['A', 0, 0, .95], 3.2, 8], [1, ['A', 2.8, 1.4, 2.0], ['A', 0, 0, 1.15], 2.4, 0]] },
    low: { keys: [[0, ['A', 3.6, -1.3, .22], ['A', 0, 0, 1.25], 3.0, 6], [1, ['A', 2.9, -.5, .25], ['A', 0, 0, 1.30], 2.6, 2]] },
    eyes: { keys: [[0, ['A', 2.2, .7, 1.62], ['A', 0, 0, 1.58], .92, 2], [1, ['A', 2.8, .9, 1.45], ['A', 0, 0, 1.36], 1.7, 0]] },
    plain: { keys: [[0, ['A', 4.4, 0, 1.25], ['A', 0, 0, 1.12], 2.8, 0], [1, ['A', 3.6, 0, 1.30], ['A', 0, 0, 1.22], 2.2, 0]] },
  };
  /* ---- who is seen how: first, light, strong, skill, second ('' as before) ---- */
  eyes_({
    brannoch: ['low', 'meet', '', 'rise', 'worm'], pip: ['boots', 'ride', 'floor', 'ring', 'lean'], saffi: ['eyes', 'floor', 'push', 'ride', 'line'], jasper: ['side', 'wait', 'lift', 'back', 'front'], marisol: ['plain', 'circle', 'rail', 'tell', 'sky'], gaoler: ['low', 'face', 'them', 'floor', 'back'],
    hesper: ['high', 'orbit', 'orbit', 'crane', 'along'], orin: ['waist', 'rail', 'still', 'sky', 'worm'], samay: ['side', 'still', 'face', 'line', 'ring'], rook: ['behind', 'dive', '', 'rail', 'them'], ottilie: ['plain', 'meet', 'crane', 'them', 'along'],
    yew: ['eyes', 'run', 'circle', 'rise', 'still'], reed: ['boots', 'meet', '', '', 'front'], tatter: ['high', 'wait', 'push', 'ring', 'orbit'], bryony: ['waist', 'circle', 'pull', 'front', 'sky'], liana: ['boots', 'face', 'sky', 'line', 'front'], odile: ['side', 'circle', '', '', 'ring'],
    hasp: ['behind', 'wait', 'crane', 'ring', 'still'], cairn: ['low', 'run', '', 'front', 'sky'], hedda: ['plain', 'meet', 'wait', 'tell', 'back'], lode: ['low', 'push', 'still', 'sky', ''], ambrose: ['side', 'wait', 'orbit', 'front', 'fan'],
    kit: ['eyes', 'still', 'run', 'ring', 'over'], juno: ['plain', 'rail', 'over', 'back', 'round'], dray: ['behind', 'meet', 'circle', 'up', 'wait'], tara: ['waist', 'dive', '', 'sky', 'rail'], kiran: ['eyes', 'wait', 'still', '', ''],
    rafferty: ['high', 'run', 'floor', '', 'fan'], ione: ['boots', 'floor', '', 'up', 'line'], tabor: ['plain', 'pull', 'back', '', 'ring'], tavi: ['waist', 'meet', 'wait', 'up', ''], aeshna: ['plain', 'still', 'still', 'face', 'round'],
    maren: ['high', 'top', 'fan', 'sky', 'back'], osric: ['low', 'circle', '', 'rise', 'floor'], sionna: ['waist', 'run', 'meet', 'ride', 'sky'], isbrand: ['side', 'dive', 'circle', 'front', 'worm'], tamsin: ['behind', 'meet', 'run', 'ring', 'crane'],
    isaura: ['high', 'rail', 'worm', 'orbit', 'front'], nerys: ['boots', 'still', 'back', 'line', 'lean'], lumi: ['waist', 'lift', 'crane', 'sky', 'line'], caspar: ['plain', 'face', 'face', 'tell', 'round'], noor: ['side', 'circle', 'dive', '', 'over'],
  });
  const NTH = { quick: 1, strong: 2, skill: 3, strong2: 4, skill2: 4 }, kindOf_ = mv => (mv.target === 'team' || mv.target === 'self' ? OWN : mv.target === 'all' ? ALL : ONE);
  const was = Director.prototype.take; Director.prototype.take = function (act, x) {
    const id = act.u.id, key = mk(act), E = EYES[id], n = E && E[NTH[key]], mv = act.mv, special = x.double || (mv.ram && x.ram) || mv.spin !== undefined || (x.other && (mv.target === 'team' || mv.target === 'self')), P = n && !special && kindOf_(mv)[n];
    const S = SHOTS[id] || (SHOTS[id] = {}), old = S[key], first = act.first && !act.charged && key !== 'quick' && E && FIRST[E[0]], H = act.wind + ((mv.hits || [])[0] || 0.05); if (!P || !this.cine) return was.call(this, act, x);
    S[key] = () => { const own = kindOf_(mv) === OWN, t0 = first ? Math.max(0.5, own ? act.wind * 0.9 : H - 0.95) : 0, L = [[t0, 'path', { ...(key === 'quick' ? less(P, 0.45) : P), mix: 0 }]]; if (first) L.unshift([0, 'path', { ...first, span: [0, t0], alone: 1, soft: 0.6, range: 0.9, mix: 0 }]); L.own = L.stay = 1; return L; };
    try { return was.call(this, act, x); } finally { if (old) S[key] = old; else delete S[key]; }
  };
}
