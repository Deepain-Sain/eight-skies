/* ------------------------------------------------------------------
   Four more tools for the brush, for everything that carries somebody.
     form   something round along a path that light goes through or that
            shines by itself: a whale, a slide of ice, a flower, lava.
            (What is solid stands in real.js, with the same call)
     mist   soft clouds put one by one: steam, smoke, dust, sea spray
     chn3   a chain with real links
     ray    a beam of light, soft on all sides
   And words for them (phrases.js): P.form, P.plume, P.settle_, P.chain3, P.ray
------------------------------------------------------------------- */
const STUFF = { water: 0, petal: 1, light: 2, molten: 3 };
{ const T = THREE, { L } = Drawn, { arr, cl } = Inked, { mat, mesh, f3 } = Inked.parts, v = x => ({ value: x });
  const five = n => ramp(n).map(c => v(new T.Color(...c))), FIVE = 'uniform vec3 c0, c1, c2, c3, c4; ', five_ = u => { const c = u.c; return { c0: c[0], c1: c[1], c2: c[2], c3: c[3], c4: c[4] }; }, paint = (u, n) => { if (u.was === n) return; u.was = n; ramp(n).forEach((c, i) => u.c[i].value.setRGB(...c)); };
  const P0 = [0, 0, 0], TT = new T.Vector3(), XX = new T.Vector3(), YY = new T.Vector3(), UU = new T.Vector3();

  /* ---- something round. s runs along it from 0 to 1, a round it ---- */
  class Form {
    constructor(n = 44, m = 30) {
      this.n = n; this.m = m; const N = (n + 1) * (m + 1), g = this.g = new T.BufferGeometry(), uv = new Float32Array(N * 2), I = []; this.p = new Float32Array(N * 3); this.q = new Float32Array(N * 3); this.cs = []; for (let j = 0; j <= m; j++) this.cs.push([Math.cos(j / m * TAU), Math.sin(j / m * TAU)]);
      for (let i = 0, k = 0; i <= n; i++) for (let j = 0; j <= m; j++) { uv[k++] = i / n; uv[k++] = j / m; if (i < n && j < m) { const a = i * (m + 1) + j, b = a + m + 1; I.push(a, a + 1, b, a + 1, b + 1, b); } }
      for (const [k, A, z] of [['position', this.p, 3], ['normal', this.q, 3]]) { const B = new T.BufferAttribute(A, z); B.setUsage(T.DynamicDrawUsage); g.setAttribute(k, B); } g.setAttribute('uv', new T.BufferAttribute(uv, 2)); g.setIndex(I);
      const u = this.u = { t: v(0), kind: v(0), al: v(1), cut: v(0), heat: v(0), len: v(2), rep: v(6), rim: v(0), key: L.uKey, c: five('light') };
      const vs = 'varying vec2 u; varying vec3 N, W, O; void main() { u = uv; O = position; N = normalize(mat3(modelMatrix) * normal + 1e-6); vec4 w = modelMatrix * vec4(position, 1.); W = w.xyz; gl_Position = projectionMatrix * viewMatrix * w; }';
      const fs = `${FIVE}uniform float t, kind, al, cut, heat, len, rep, rim, bk; uniform vec3 key; varying vec2 u; varying vec3 N, W, O; 
        void main() { vec3 n = normalize(N), v = normalize(cameraPosition - W); if (bk > .5) n = -n; float d = abs(dot(n, v)), fr = pow(1. - d, 2.), l = dot(n, key) * .5 + .5, s = u.x * len, A = 1.; vec3 c; float gn = fb(O.xy * 2.6 + O.z * 2.1 + 3.) - (cut * 1.3 - .14); if (gn < 0.) discard; vec2 ro = vec2(cos(u.y * 6.2831853), sin(u.y * 6.2831853));
          if (kind < .5) { vec2 p = vec2(s * 1.1 - t * .55, 0.) + ro * 1.15; float f = fb(p + .55 * fb(p * .8 + t * .22)), g = fb(p * 2.3 + 9.); c = mix(c1, c2, smoothstep(.30, .66, f + .25 * l)); float ln = 1. - aa(.045, abs(fract(f * 4.5 - g * .8) - .5)); c = mix(c, c3, ln * .8); c = mix(c, c3, smoothstep(.45, .8, fr)); c = mix(c, c4, aa(.80, fr) * .8); A = clamp(mix(.38, .96, pow(1. - d, 1.3)) + .35 * ln + .12 * l, 0., 1.) * (bk > .5 ? .5 : 1.); }
          else if (kind < 1.5) { c = mix(c1, c2, smoothstep(0., .42, u.x)); c = mix(c, c3, smoothstep(.40, .96, u.x)); float vn_ = abs(fract(u.y * rep) - .5); c = mix(c, c1, (1. - smoothstep(.0, .07, .5 - vn_)) * .34 * (1. - u.x * .6)); c = mix(c, c4, smoothstep(.0, .5, vn_ < .06 ? .06 - vn_ : 0.) * 2.); c *= .74 + .40 * smoothstep(.15, .85, l) + (bk > .5 ? .06 : 0.); c = mix(c, c4, .42 * smoothstep(.35, 1., fr)); }
          else if (kind < 2.5) { c = mix(c2, c4, .25 + .6 * smoothstep(.1, .9, fr)); A = mix(.30, .95, smoothstep(.05, .9, fr)); }
          else { vec2 p = vec2(s * 1.5 - t * .5, 0.) + ro * 1.3; float hn = fb(p + .6 * fb(p * .7 + t * .15)), cr = fb(p * 1.9 + 21.); c = mix(c1, c2, smoothstep(.28, .58, hn + .3 * d)); c = mix(c, c3, smoothstep(.52, .84, hn + .34 * d)); c = mix(c, c4, smoothstep(.80, 1.04, hn + .40 * d)); vec3 k = mix(c0, c1, smoothstep(.15, .9, l)) * (.22 + .34 * cr); float cool = smoothstep(-.06, .06, rim * 1.5 - .25 - cr); c = mix(c, mix(k, c2, (1. - smoothstep(.0, .09, abs(rim * 1.5 - .25 - cr))) * .8), cool); }
          if (kind < 1.5 || kind > 2.5) c = mix(c, c4, heat); c = mix(c, c4, (1. - smoothstep(0., .07, gn)) * step(.01, cut) * .9); over(c, A * al); }`;
      this.o = new T.Group(); this.o.visible = false; const M = s => { const q = mesh(g, mat(vs, fs, { ...u, ...five_(u), bk: v(s === T.BackSide ? 1 : 0) }, { side: s, depthWrite: true }), s === T.BackSide ? 3 : 5); q.visible = true; this.o.add(q); return q; }; this.in = M(T.BackSide); this.out = M(T.FrontSide);
    }
    /* path(s): its middle. rad(s): how thick, one number or [to the side, up]. How else: kind (STUFF, or REAL in real.js), up (where its upper side is), ax (its axis, if the middle does not move), rim(s, a): a factor, or [factor, how far along] */
    lay(r, path, rad, t, { kind = 'water', up = null, ax = null, rim = null, al = 1, cut = 0, heat = 0, len = 2, rep = 6, cool = 0 } = {}) {
      if (al <= 0.01 || cut >= 1) { this.o.visible = false; return this; } const { n, m, p, q, cs } = this, u = this.u, z = STUFF[kind]; paint(u, r); u.t.value = t; u.kind.value = z; u.al.value = al; u.cut.value = cut; u.heat.value = heat; u.len.value = len; u.rep.value = rep; u.rim.value = cool; const e = 1e-3; let k = 0;
      for (let i = 0; i <= n; i++) { const s = i / n, A = path(s); if (ax) TT.set(ax[0], ax[1], ax[2]); else { const a = path(Math.max(0, s - e)), b = path(Math.min(1, s + e)); TT.set(b[0] - a[0], b[1] - a[1], b[2] - a[2]); } TT.normalize(); if (up) { const w = typeof up === 'function' ? up(s) : up; UU.set(w[0], w[1], w[2]); } else if (Math.abs(TT.y) > 0.92) UU.set(0, 0, 1); else UU.set(0, 1, 0); YY.copy(UU).addScaledVector(TT, -UU.dot(TT)).normalize(); XX.crossVectors(YY, TT); const R = rad(s), rx = R.length ? R[0] : R, ry = R.length ? R[1] : R;
        for (let j = 0; j <= m; j++) { const c = cs[j]; let f = 1, al_ = 0; if (rim) { const w = rim(s, j / m * TAU); if (w.length) { f = w[0]; al_ = w[1]; } else f = w; } const x = c[0] * rx * f, y = c[1] * ry * f; p[k++] = A[0] + XX.x * x + YY.x * y + TT.x * al_; p[k++] = A[1] + XX.y * x + YY.y * y + TT.y * al_; p[k++] = A[2] + XX.z * x + YY.z * y + TT.z * al_; } }
      const w = (m + 1) * 3; for (let i = 0; i <= n; i++) for (let j = 0; j <= m; j++) { const o = (i * (m + 1) + j) * 3, l = o + ((j ? j - 1 : m - 1) - j) * 3, g = o + ((j < m ? j + 1 : 1) - j) * 3, a = i ? o - w : o, b = i < n ? o + w : o, ax_ = p[g] - p[l], ay = p[g + 1] - p[l + 1], az = p[g + 2] - p[l + 2], bx = p[b] - p[a], by = p[b + 1] - p[a + 1], bz = p[b + 2] - p[a + 2]; let x = ay * bz - az * by, y = az * bx - ax_ * bz, h = ax_ * by - ay * bx; const d = Math.hypot(x, y, h); if (d > 1e-9) { q[o] = x / d; q[o + 1] = y / d; q[o + 2] = h / d; } else { const c = i < n / 2 ? -1 : 1; q[o] = TT.x * c; q[o + 1] = TT.y * c; q[o + 2] = TT.z * c; } }
      this.g.attributes.position.needsUpdate = this.g.attributes.normal.needsUpdate = true; this.in.material.depthWrite = z === 1 || z === 3; this.o.visible = true; return this;
    }
  }

  /* ---- a soft cloud, and as many of them as there is room for ---- */
  class Mist {
    constructor(N = 96) {
      this.N = N; const g = this.g = new T.InstancedBufferGeometry(), b = new T.PlaneGeometry(2, 2); g.index = b.index; g.setAttribute('position', b.attributes.position); this.A = [0, 1].map(() => { const q = new T.InstancedBufferAttribute(new Float32Array(N * 4), 4); q.setUsage(T.DynamicDrawUsage); return q; }); g.setAttribute('pa', this.A[0]); g.setAttribute('pb', this.A[1]); g.instanceCount = 0; const u = this.u = { t: v(0), key: L.uKey, c: five('light') };
      this.o = mesh(g, mat('attribute vec4 pa, pb; varying vec2 u, w; varying vec4 q; varying float h; void main() { u = position.xy; q = pb; float r = pb.z * 6.2831853, c = cos(r), s = sin(r); w = vec2(c * u.x - s * u.y, s * u.x + c * u.y); vec4 W = modelMatrix * vec4(pa.xyz, 1.); float z = pa.w * length(modelMatrix[0].xyz); vec4 V_ = viewMatrix * W; V_.xy += w * z; h = (W.y + (transpose(mat3(viewMatrix)) * vec3(w * z, 0.)).y); gl_Position = projectionMatrix * V_; }',
        `${FIVE}uniform float t; uniform vec3 key; varying vec2 u, w; varying vec4 q; varying float h; void main() { float r = length(u), sd = q.z * 17., n = fb(u * 1.35 + sd + t * .10), n2 = fb(u * 3.1 + sd * 1.7 - t * .12), m = 1. - r - (n - .28) * .62 - (n2 - .4) * .26 - q.y * .30, cv = smoothstep(0., .10 + .16 * q.y, m); if (cv < .01) discard; vec3 kv = normalize((viewMatrix * vec4(key, 0.)).xyz), nn = normalize(vec3(w * 1.15 + (vec2(n, n2) - .45) * .8, sqrt(max(.06, 1. - r * r)))); float l = dot(nn, kv) * .5 + .5 + (n - .45) * .30; vec3 c = mix(c1, c2, smoothstep(.30, .62, l)); c = mix(c, c3, smoothstep(.56, .88, l)); c = mix(c, vec3(1.25, .62, .22), clamp(q.w * (1. - .5 * r), 0., 1.)); c = mix(c, vec3(1.35, 1.02, .58), clamp(q.w * 1.6 - .75, 0., 1.) * (1. - r)); over(c, q.x * cv * smoothstep(-.02, .12, h)); }`, { ...u, ...five_(u) }, {}), 6); this.n = 0;
    }
    start(t) { this.n = 0; this.u.t.value = t || 0; }
    look(r) { paint(this.u, r); return this; }
    /* where, how big, how dense, how old (0 to 1), which one, and how much fire is in it */
    put(p, size, al = 1, age = 0, seed = 0, warm = 0) { if (this.n >= this.N || al <= 0.01 || size < 0.004) return; const i = this.n++ * 4, a = this.A[0].array, b = this.A[1].array; a[i] = p[0]; a[i + 1] = p[1]; a[i + 2] = p[2]; a[i + 3] = size; b[i] = al; b[i + 1] = age; b[i + 2] = seed || (this.n * 0.618) % 1; b[i + 3] = warm; }
    end() { this.g.instanceCount = this.n; this.o.visible = this.n > 0; if (this.n) this.A.forEach(q => { q.needsUpdate = true; }); }
  }
  /* ---- a chain: links of iron, each turned a quarter against the last ---- */
  class Links3 {
    constructor(N = 64) {
      this.N = N; const g = this.g = new T.InstancedBufferGeometry(), b = new T.TorusGeometry(1, 0.24, 8, 26), a = b.attributes.position, h = b.attributes.normal; for (let i = 0; i < a.count; i++) { const y = a.getY(i), k = Math.hypot(a.getX(i), y) || 1; a.setX(i, a.getX(i) * 0.66); a.setY(i, y + 0.52 * Math.sign(y) * Math.min(1, Math.abs(y / k) * 3)); h.setXYZ(i, h.getX(i) * 1.3, h.getY(i), h.getZ(i)); } g.index = b.index; g.setAttribute('position', a); g.setAttribute('normal', h); this.A = [0, 1].map(() => { const q = new T.InstancedBufferAttribute(new Float32Array(N * 4), 4); q.setUsage(T.DynamicDrawUsage); return q; }); g.setAttribute('pa', this.A[0]); g.setAttribute('pq', this.A[1]); g.instanceCount = 0; const u = this.u = { heat: v(0), al: v(1), key: L.uKey, c: five('iron') };
      const Q = 'attribute vec4 pa, pq; vec3 rot(vec3 v) { return v + 2. * cross(pq.xyz, cross(pq.xyz, v) + pq.w * v); } '; this.o = new T.Group(); this.o.visible = false;
      const m = mesh(g, mat(Q + 'varying vec3 N, W; void main() { N = normalize(mat3(modelMatrix) * rot(normal)); vec4 w = modelMatrix * vec4(pa.xyz + rot(position) * pa.w, 1.); W = w.xyz; gl_Position = projectionMatrix * viewMatrix * w; }', `${FIVE}uniform float heat, al; uniform vec3 key; varying vec3 N, W; void main() { vec3 n = normalize(N), v = normalize(cameraPosition - W); float l = dot(n, key) * .5 + .5, r = dot(reflect(-v, n), key) * .5 + .5, fr = pow(1. - max(dot(n, v), 0.), 2.); vec3 c = mix(c0 * 1.4, c1, aa(.26, l)); c = mix(c, c2, aa(.54, l)); c = mix(c, c3, aa(.84, r) * .6); c = mix(c, c4, aa(.95, r)); c = mix(c, c3, .5 * aa(.55, fr)); over(mix(c, c4, heat), al); }`, { ...u, ...five_(u) }, { side: T.FrontSide, depthWrite: true }), 4); m.visible = true; this.o.add(m);
      const k = mesh(g, mat(Q + 'void main() { vec4 p = projectionMatrix * modelViewMatrix * vec4(pa.xyz + rot(position) * pa.w, 1.); vec3 n = normalize(normalMatrix * rot(normal)); p.xy += normalize(n.xy + 1e-5) * .0026 * p.w * vec2(projectionMatrix[0][0] / projectionMatrix[1][1], 1.); p.z += .0004 * p.w; gl_Position = p; }', 'uniform vec3 c0; uniform float al; void main() { over(c0 * .5, al); }', { c0: u.c[0], al: u.al }, { side: T.BackSide, depthWrite: true }), 3); k.visible = true; this.o.add(k); this.n = 0;
    }
    start() { this.n = 0; } look(r, heat = 0, al = 1) { paint(this.u, r); this.u.heat.value = heat; this.u.al.value = al; return this; }
    put(p, size, q) { if (this.n >= this.N || size < 0.003) return; const i = this.n++ * 4, a = this.A[0].array, b = this.A[1].array; a[i] = p[0]; a[i + 1] = p[1]; a[i + 2] = p[2]; a[i + 3] = size; b[i] = q.x; b[i + 1] = q.y; b[i + 2] = q.z; b[i + 3] = q.w; }
    /* along a path from h0 to h1; its links stay where they are on it, whatever moves */
    lay(path, size, { h0 = 0, h1 = 1, n = 30, turn = 0 } = {}) { const q = new T.Quaternion(), w = new T.Quaternion(), Y = new T.Vector3(0, 1, 0); for (let i = 0; i < n; i++) { const s = (i + 0.5) / n; if (s < h0 || s > h1) continue; const a = path(Math.max(0, s - 0.01)), b = path(Math.min(1, s + 0.01)), p = path(s); TT.set(b[0] - a[0], b[1] - a[1], b[2] - a[2]).normalize(); q.setFromUnitVectors(Y, TT); w.setFromAxisAngle(Y, turn + (i % 2) * Math.PI / 2); this.put(p, size * Math.min(1, cl((h1 - s) * n) + 0.2), q.multiply(w)); } }
    end() { this.g.instanceCount = this.n; this.o.visible = this.n > 0 && this.u.al.value > 0.01; if (this.n) this.A.forEach(q => { q.needsUpdate = true; }); }
  }
  /* ---- light that falls from a to b and gets wider on the way; nothing but light, soft on all sides ---- */
  class Ray {
    constructor() {
      const g = new T.PlaneGeometry(1, 2, 24, 1), u = this.u = { a: v(new T.Vector3()), b: v(new T.Vector3()), w0: v(0.1), w1: v(1), al: v(1), t: v(0), c: v(new T.Color(1, 1, 1)) };
      this.o = mesh(g, mat('uniform vec3 a, b; uniform float w0, w1; varying vec2 u; varying float side; void main() { u = vec2(position.x + .5, position.y); vec3 A = (modelViewMatrix * vec4(a, 1.)).xyz, B = (modelViewMatrix * vec4(b, 1.)).xyz, p = mix(A, B, u.x), e = normalize(p), D = normalize(B - A), d = cross(D, e); side = length(d); p += d / max(side, .25) * position.y * mix(w0, w1, u.x) * length(modelMatrix[0].xyz); gl_Position = projectionMatrix * vec4(p, 1.); }',
        'uniform vec3 c; uniform float al, t; varying vec2 u; varying float side; void main() { float y = abs(u.y), x = u.x, n = fb(vec2(u.y * 2.6 + 3., t * .12)) * .5 + .62, e = smoothstep(0., .05, x) * pow(1. - x, .85) * smoothstep(.06, .40, side), g = (exp(-y * y * 4.5) * .62 + exp(-y * 9.) * .30) * smoothstep(1., .72, y) * n; over(c, g * e * al); }', u, {}), 6);
    }
    set(r, p, q, t, { w0 = 0.1, w1 = 1, al = 1, tone = 3 } = {}) { const u = this.u; if (al <= 0.01) { this.o.visible = false; return; } u.a.value.set(...arr(p)); u.b.value.set(...arr(q)); u.w0.value = w0; u.w1.value = w1; u.al.value = al; u.t.value = t; u.c.value.setRGB(...tint(r, tone)); this.o.visible = true; }
  }
  Inked.more({ form: () => new Form(), mist: () => new Mist(), chn3: () => new Links3(), ray: () => new Ray() }); Inked.NEED.all.push('form', 'mist', 'chn3', 'ray');
  /* two more boxes of paint: white that is white to its edge, and smoke */ RAMP5.down = [[.60, .65, .74], [.80, .84, .90], [.95, .98, 1.02], [1.08, 1.09, 1.10], [1.32, 1.33, 1.34]]; Object.assign(RAMP5, { /* glass that light goes through: no tone of it is pale */ ruby: [[.22, .01, .08], [.74, .06, .24], [1.02, .16, .36], [1.14, .36, .50], [1.42, 1.15, 1.18]], jade: [[.01, .16, .14], [.03, .50, .44], [.08, .82, .70], [.32, 1.04, .90], [1.15, 1.42, 1.36]], topaz: [[.28, .13, .01], [.84, .46, .04], [1.10, .74, .12], [1.20, .94, .34], [1.44, 1.36, 1.05]], sapph: [[.02, .04, .26], [.07, .16, .72], [.16, .36, 1.06], [.40, .62, 1.18], [1.2, 1.3, 1.46]], ameth: [[.14, .03, .24], [.40, .12, .66], [.64, .28, .98], [.84, .52, 1.14], [1.36, 1.24, 1.46]] }); RAMP5.smoke = [[.05, .045, .07], [.13, .12, .16], [.27, .25, .30], [.52, .48, .52], [.95, .72, .55]];

  Object.assign(Say.prototype, {
    form(r, path, rad, o) { this.get('form').lay(r, path, rad, this.t, o); },
    ray(r, a, b, o) { this.get('ray').set(r, a, b, this.t, o); },
    chain3(r, path, size, { heat = 0, al = 1, ...o } = {}) { const m = this.get('chn3').look(r, heat, al); if (al > 0.01) m.lay(path, size, o); },
    /* what comes out of something that moves. from(t): where it was then; out(i, age): how far a piece of it has got since */
    plume(r, from, t, { t0 = 0, t1 = 99, rate = 26, life = 1.1, size = 0.16, grow = 2.2, al = 0.9, out = null, warm = 0, seed = 0, floor = 0 } = {}) {
      const M = this.get('mist').look(r); if (t < t0 || t > t1 + life) return; const a = Math.max(0, Math.ceil((t - life - t0) * rate)), b = Math.floor((Math.min(t, t1) - t0) * rate); for (let i = a; i <= b; i++) { const c = t0 + i / rate, g = (t - c) / life, h = rnd_(i + seed, 3), p = from(c), d = out ? out(i, g * life) : P0; let x = p[0] + d[0], y = p[1] + d[1], z = p[2] + d[2]; if (floor && y < 0.14) { const w = (0.14 - y) * 0.85, a = i * 2.39996; x += Math.cos(a) * w; z += Math.sin(a) * w; y = 0.14 + 0.14 * h * Math.min(1, w); } /* what comes down on the floor runs out over it */ M.put([x, y, z], size * (0.55 + 0.6 * h) * (0.45 + grow * (1 - Math.pow(1 - g, 2.2))) * 0.6, al * cl(g * 9) * (1 - g * g), g, (rnd_(i + seed, 5) + 0.01) % 1, warm * Math.pow(1 - g, 3)); }
    },
    /* dust or foam that runs out over the floor where something heavy has come down */
settle_(r, c, t, { R = 1.3, r0 = 0.3, n = 26, size = 0.20, life = 1.25, al = 0.75, up = 0.16, seed = 0 } = {}) { const M = this.get('mist').look(r); if (t <= 0 || t >= life * 1.2) return; for (let i = 0; i < n; i++) { const h = rnd_(i + seed, 2), w = rnd_(i + seed, 6), g = t / (life * (0.72 + 0.48 * rnd_(i + seed, 8))); if (g >= 1) continue; const e = 1 - Math.pow(1 - g, 3), a = i * 2.39996 + 0.6 * h, x = r0 * (0.5 + h) + R * e * (0.35 + 0.80 * Math.sqrt(h)); M.put([c[0] + Math.cos(a) * x, (c[1] || 0) + 0.05 + 0.08 * w + up * e * (0.2 + 1.5 * w * (1 - h)), c[2] + Math.sin(a) * x], size * (0.55 + 1.0 * e) * (0.55 + 1.15 * w), al * (0.55 + 0.45 * h) * (1 - g * g) * cl(g * 9), g * 0.9, (rnd_(i + seed, 7) + 0.01) % 1); } },
    /* the line somebody has come along. pos(t): where they were then; sec: how much of it can still be seen */
    wake(r, pos, t, w, { sec = 0.9, off = null, t1 = 99, fade = 0.6, ...o } = {}) { const a = Math.min(t, t1), k = 1 - cl((t - t1) / fade); this.stream(r, v => { const c = Math.max(0, a - sec * k * (1 - v)), p = pos(c), d = off ? off(c) : P0; return [p[0] + d[0], p[1] + d[1], p[2] + d[2]]; }, t > 0.03 && k > 0.02 ? w * k : 0, { rate: 2, ...o }); },
  });
}
