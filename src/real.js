/* ------------------------------------------------------------------
   The solid things people arrive with: a pot, a key, a boulder, a
   root. They are not painted like an effect but made of the same stuff
   as the floor and the figures: lit by the sun, with the sky in them,
   throwing a shadow and standing in the shadow of others.
     Solid    something round along a path (same call as the form in
              form.js, which sends everything solid here)
     Slabs    square pieces: boards, hands of a clock, the bit of a key
     Sheet    cloth between three corners: a sail, a kite
     Leaves   real leaves, many of them
     Window   a round window of coloured glass in a frame of brass
     Panes    single panes of it, as long as wings
     Down     the hairs of a seed, each with its own small hairs
     Willow   a firework that hangs in the air and comes down burning
   And words for them: P.slabs, P.cloth, P.leaves, P.window, P.panes, P.down, P.willow
   Every one of them carries its own measure (own), so its grain stays
   on it, wherever it goes.
------------------------------------------------------------------- */
const REAL = { plain: 0, bark: 1, metal: 2, stone: 3, clay: 4, wood: 5, cloth: 6, wax: 7 };
{ const T = THREE, { arr } = Inked, v = x => ({ value: x }), K = (d, c, l, g, r = 0.6, w = 1) => ({ d, c, l, g, r, w });
  /* dark, itself, light, what it glows with, how rough, how much it has been through */
  const BODY_ = {
    gold: K([.30, .15, .045], [.93, .59, .18], [1, .80, .44], [2.4, 1.5, .5], .26, .22), brass: K([.17, .105, .045], [.78, .52, .21], [1, .80, .47], [2.2, 1.3, .5], .32, .55), iron: K([.060, .052, .050], [.26, .265, .28], [.56, .56, .58], [2.6, .9, .25], .44),
    bark: K([.030, .017, .010], [.135, .075, .038], [.30, .195, .105], [1.6, .9, .3], .86), leaf: K([.018, .070, .012], [.070, .215, .026], [.27, .46, .085], [.9, 1.5, .4], .50), clay: K([.20, .062, .030], [.43, .152, .070], [.64, .31, .175], [2.4, .8, .25], .40),
    dust: K([.105, .085, .065], [.27, .215, .16], [.47, .40, .31], [1.8, 1.2, .6], .92), bone: K([.30, .25, .18], [.66, .60, .48], [.86, .82, .72], [1.5, 1.3, 1], .55), red: K([.22, .012, .010], [.50, .026, .022], [.70, .12, .075], [2, .5, .3], .34, .30), paper: K([.36, .31, .23], [.74, .68, .56], [.90, .87, .79], [1.5, 1.3, 1], .70, .45),
    wax: K([.16, .004, .005], [.52, .012, .014], [.80, .10, .07], [2, .4, .2], .24), sail: K([.40, .35, .28], [.78, .73, .64], [.92, .90, .84], [1.5, 1.3, 1], .84), flag: K([.30, .02, .015], [.62, .040, .028], [.80, .16, .10], [2, .5, .3], .80), sun: K([.48, .28, .05], [.90, .60, .14], [1, .82, .40], [2, 1.4, .5], .78), sea: K([.01, .15, .15], [.030, .42, .40], [.20, .68, .62], [.5, 1.6, 1.5], .78), vine: K([.018, .030, .009], [.078, .112, .030], [.17, .22, .07], [1, 1.4, .5], .74), willow: K([.030, .050, .012], [.13, .19, .045], [.30, .36, .12], [1, 1.4, .5], .52), hedge: K([.003, .011, .003], [.010, .034, .008], [.024, .072, .016], [.6, 1, .3], .9),
  };
  const lin = c => c.map(x => Math.pow(Math.min(1, Math.max(0, x)) * 0.94, 2.2)), body_ = (n, kind) => typeof n === 'string' && BODY_[n] || (n && n.real) || (q => K(lin(q[0]), lin(q[1].map((x, i) => x * .45 + q[2][i] * .55)), lin(q[3]), q[4].map(x => x * 1.2), kind === 1 ? .84 : kind === 3 ? .92 : .5))(ramp(n));
  const DETAIL = `uniform highp sampler2DArray tDet; uniform float uEnv, uKind, uCut, uHeat, uRep, uSeed, uMoss, uRough, uWear, uPat; uniform vec3 cD, cM, cL, cG, cT, uSunC; varying vec3 vO, vON; varying mat3 vB; varying vec2 vS; varying float vHi;
  vec3 dt(float k, vec2 q) { return texture(tDet, vec3(q, k)).xyz; }
  /* what has been pressed into the wax: a ring, and a star inside it */
  float seal(vec2 q, float R) { float r = length(q) / R, a = atan(q.y, q.x), s = .58 + .20 * cos(a * 8.); return smoothstep(.0, .05, abs(r - .86) - .035) * .8 + smoothstep(.0, .06, r - s) * step(r, .80) * .7 + step(.80, r) * .7 * step(r, .95) - smoothstep(.10, .06, abs(r - .22)) * .5 + 1.5 * step(.95, r); }
  vec4 tri(float k, vec3 p, vec3 w) { vec3 a = dt(k, p.zy), b = dt(k, p.xz), c = dt(k, p.xy); return vec4((vec3(0., a.y - .5, a.x - .5) * w.x + vec3(b.x - .5, 0., b.y - .5) * w.y + vec3(c.x - .5, c.y - .5, 0.) * w.z) * 2., a.z * w.x + b.z * w.y + c.z * w.z); }`;
  const SKIN = `vec3 N0 = normalize(vON + 1e-5), P0 = vO, off = vec3(0.), base = cM; float rough = uRough, metal = 0., cav = 1., emK = uHeat;
  #ifdef SLAB
   vec3 dE = (1. - abs(vQ)) * vH; float bw = min(.016, .30 * min(vH.x, min(vH.y, vH.z))); { vec3 f = step(vec3(.999), abs(vQ)), g = (1. - f) * sign(vQ) * smoothstep(vec3(bw), vec3(0.), dE); N0 = normalize(N0 + g * .85); } /* edges that have been used */
   P0 += vS.x * 3.1; if (vH.x > vH.y && vH.x > vH.z) P0 = P0.yxz; else if (vH.z > vH.y) P0 = P0.xzy; emK = max(emK, vS.y);
  #endif
   vec3 w3 = pow(abs(N0), vec3(5.)); w3 /= w3.x + w3.y + w3.z; P0 += uSeed * 1.37;
   float gone = dt(5., P0.xy * .55 + P0.z * .41).z * .62 + dt(7., P0.zy * 1.9 + P0.x).z * .38 - (uCut * 1.25 - .14); if (gone < 0.) discard; vec3 tg = vec3(-N0.y, N0.x, 0.);
   if (uKind < .5) { vec3 a = dt(7., vec2(vS.y * 3., vO.z * 1.7)), b = dt(5., vec2(vS.y, vO.z * .5)); float rb = abs(fract(vS.y * 7.) - .5) * 2.; base = mix(cM, cL, clamp(.10 + .50 * vS.x + .9 * (b.z - .5), 0., 1.)); base = mix(base, cD, smoothstep(.72, 1., rb) * .42); base *= .84 + .32 * a.z; off = tg * ((a.x - .5) * .5 + .30 * sin(vS.y * 43.98)) + vec3(0., 0., (a.y - .5) * .5); rough += .16 * (a.z - .5); }
   else if (uKind < 1.5) { vec3 a = dt(8., vec2(vS.y * 3., vO.z * .95)), b = dt(8., vec2(vS.y * 7. + .3, vO.z * 2.4)), c = dt(5., vec2(vS.y, vO.z * .45)); float h = a.z * .60 + b.z * .40; base = mix(cD, cM, smoothstep(.20, .56, h)); base = mix(base, cL, smoothstep(.58, .84, h) * .75); base *= .72 + .56 * c.z; cav = smoothstep(.02, .48, h); off = tg * ((a.x - .5) * 2.3 + (b.x - .5) * 1.2) + vec3(0., 0., (a.y - .5) * 1.2 + (b.y - .5) * .6);
     if (uMoss > .01) { vec3 wn = inverseTransformDirection(normalize(vB * N0), viewMatrix); float m = smoothstep(.34, .62, wn.y * .55 + c.z * .5 + (b.z - .5) * .4) * uMoss; base = mix(base, mix(vec3(.030, .085, .010), vec3(.13, .24, .035), a.z), m); off = mix(off, off * .5, m); } }
   else if (uKind < 2.5) { vec4 a = tri(5., P0 * uRep * .32, w3), b = tri(0., P0 * 6.5, w3); float wear = smoothstep(.60, .24, a.w + (b.w - .5) * .35) * uWear; base = mix(cM, cD, wear * .62); base = mix(base, cL, smoothstep(.60, .86, a.w) * .45 * (.3 + .7 * uWear)); rough += .24 * wear + .16 * (b.w - .5); metal = mix(1., .72, wear); off = a.xyz * .30 + b.xyz * .07; cav = 1. - .30 * wear; }
   else if (uKind < 3.5) { vec4 a = tri(4., P0 * .85, w3), b = tri(0., P0 * 3.4, w3), c = tri(5., P0 * .55, w3); float h = a.w * .46 + b.w * .30 + c.w * .24; base = mix(cD, cM, smoothstep(.20, .50, h)); base = mix(base, cL, smoothstep(.50, .80, h) * .8); cav = smoothstep(.06, .40, a.w); off = a.xyz * 1.15 + b.xyz * .75 + c.xyz * .70; }
   else if (uKind < 4.5) { float z = vO.z; vec3 c = dt(5., vec2(vS.y, z * .8)), f = dt(0., vec2(vS.y * 5., z * 4.)); float ph = z * uRep * 9. + 3.2 * c.z + 6.2831853 * vS.y, ps = z * uRep * 3.4 + 1.7 + 1.6 * c.z, h = .5 + .27 * sin(ph) + .23 * sin(ps); base = mix(cM, cD, smoothstep(.60, .05, h) * .46); base = mix(base, cL, smoothstep(.56, .88, c.z + .10 * sin(ps)) * .42); base *= .90 + .20 * f.z; rough = clamp(uRough + .30 * (c.z - .5) + .20 * (f.z - .5), .22, 1.); off = vec3(0., 0., -.30 * cos(ph) - .22 * cos(ps)) + tg * ((c.x - .5) * .5 + (f.x - .5) * .25); cav = .72 + .28 * smoothstep(.0, .45, h); }
   else if (uKind < 5.5) { vec4 a = tri(8., P0 * 1.15, w3), b = tri(6., P0 * 2.6, w3); float h = a.w * .65 + b.w * .35; base = mix(cM, cD, smoothstep(.50, .16, h) * uWear); base = mix(base, cL, smoothstep(.56, .86, h) * .55 * uWear); off = (a.xyz * .55 + b.xyz * .30) * (.25 + .75 * uWear); rough += .18 * (.5 - h); }
   else if (uKind < 6.5) { vec2 q = vO.xy; vec3 a = dt(1., q * 4.2), b = dt(5., q * .55); float two = 0.; if (uPat > .5 && uPat < 1.5) two = smoothstep(-.006, .006, sin(vS.y * 15.707963) * .2); else if (uPat > 1.5) two = smoothstep(-.004, .004, vS.x - vS.y); base = mix(cM, cT, two); base *= .80 + .34 * a.z; base *= .90 + .20 * b.z; float ed = min(min(vS.x, 1. - vS.x) * uRep, min(vS.y, 1. - vS.y) * uSeed), sm = abs(fract(vS.y * 5.) - .5) * 2.; base *= 1. - .26 * smoothstep(.030, .018, ed) - .14 * smoothstep(.965, .985, sm) * step(uPat, 1.5); off = vec3((a.xy - .5) * .55 + (b.xy - .5) * .30, 0.); rough += .1 * (a.z - .5); cav = .9 + .1 * a.z; }
   else { vec2 q = vO.xy; vec3 b = dt(5., q * .9), c = dt(0., q * 3.); float e_ = .006 * uRep, h0 = seal(q, uRep), hx = seal(q + vec2(e_, 0.), uRep), hy = seal(q + vec2(0., e_), uRep), in_ = smoothstep(.98, .92, length(q) / uRep) * smoothstep(.0, .5, N0.z); off = vec3((hx - h0), (hy - h0), 0.) * 1.5 * in_ + vec3((b.xy - .5) * .9 + (c.xy - .5) * .12, 0.); base = mix(cM, cD, clamp(.55 * (1. - h0) * in_ + .5 * smoothstep(.5, .2, b.z), 0., .8)); base = mix(base, cL, smoothstep(.62, .9, b.z) * .35); rough += .16 * (c.z - .4); }
  #ifdef SLAB
   if (uKind > 2.5 || uKind < 1.5) { if (vH.x > vH.y && vH.x > vH.z) off = off.yxz; else if (vH.z > vH.y) off = off.xzy; }
   base = mix(base, cL, smoothstep(bw * .9, 0., min(max(dE.x, step(.999, abs(vQ.x))), min(max(dE.y, step(.999, abs(vQ.y))), max(dE.z, step(.999, abs(vQ.z)))))) * .35);
  #endif
   diffuseColor.rgb = base;`;
  const EASE = '{ vec3 nx = dFdx(normal), ny = dFdy(normal); roughnessFactor = pow(clamp(pow(roughnessFactor, 4.) + min(.5 * (dot(nx, nx) + dot(ny, ny)), .18), 0., 1.), .25); }';
  /* where a corner of it is, which way it looks, and its own three directions */
  const HEAD = { round: 'attribute vec3 own, fx, ft; ', slab: 'attribute vec4 pa, pb, pc, pd; varying vec3 vQ, vH; ' }, BACK = 'varying vec3 vO, vON; varying mat3 vB; varying vec2 vS; varying float vHi;\n';
  const TURN = { round: 'vec3 fy_ = cross(ft, fx); vO = own; vON = vec3(dot(normal, fx), dot(normal, fy_), dot(normal, ft)); vB = normalMatrix * mat3(fx, fy_, ft); vS = uv;', slab: 'vec3 X_ = normalize(pb.xyz + 1e-7), Y_ = normalize(pc.xyz + 1e-7), Z_ = normalize(pd.xyz + 1e-7); vQ = position; vH = vec3(length(pb.xyz), length(pc.xyz), length(pd.xyz)); vO = position * vH; vON = normal; vB = normalMatrix * mat3(X_, Y_, Z_); vS = vec2(pb.w, pa.w); objectNormal = X_ * normal.x + Y_ * normal.y + Z_ * normal.z;' };
  const GO = { round: '', slab: 'transformed = pa.xyz + pb.xyz * position.x + pc.xyz * position.y + pd.xyz * position.z;' };
  function stuff(u, how) {
    const M = new T.MeshStandardMaterial({ side: how === 'slab' ? T.FrontSide : T.DoubleSide, shadowSide: T.BackSide }); M.name = 'real ' + how; if (how === 'slab') M.defines = { ...M.defines, SLAB: 1 }; M.customProgramCacheKey = () => 'real' + how; M.userData.spare = () => new T.MeshStandardMaterial({ side: T.DoubleSide, roughness: .7, color: u.cM.value });
    M.onBeforeCompile = s => { Object.assign(s.uniforms, u, { tDet: Rig3D.shared.det, uEnv: Rig3D.shared.env, uSunC: Rig3D.shared.sunC });
      s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\n' + HEAD[how] + BACK).replace('#include <beginnormal_vertex>', '#include <beginnormal_vertex>\n' + TURN[how]).replace('#include <begin_vertex>', '#include <begin_vertex>\n' + GO[how] + ' vHi = (modelMatrix * vec4(transformed, 1.)).y;');
      s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\n' + (how === 'slab' ? 'varying vec3 vQ, vH; ' : '') + DETAIL).replace('#include <color_fragment>', SKIN)
        .replace('#include <roughnessmap_fragment>', 'float roughnessFactor = clamp(rough, .06, 1.);').replace('#include <metalnessmap_fragment>', 'float metalnessFactor = metal;')
        .replace('#include <normal_fragment_maps>', 'normal = normalize(vB * normalize(N0 + off)) * faceDirection; ' + EASE)
        .replace('#include <emissivemap_fragment>', 'totalEmissiveRadiance = cG * (emK + smoothstep(.07, 0., gone) * step(.01, uCut) * 1.5) + base * uSunC * (uKind < .5 ? .10 : uKind > 6.5 ? .05 : uKind > 5.5 ? .20 : 0.);')
        .replace('#include <aomap_fragment>', 'float low_ = mix(.50, 1., smoothstep(0., .45, vHi)); reflectedLight.indirectDiffuse *= uEnv * cav * low_; reflectedLight.indirectSpecular *= uEnv * cav * cav * low_; reflectedLight.directSpecular *= cav; reflectedLight.directDiffuse *= mix(1., cav, .5);');
    };
    return M;
  }
  const values = () => ({ uKind: v(0), uCut: v(0), uHeat: v(0), uRep: v(6), uSeed: v(0), uMoss: v(0), uRough: v(0.6), uWear: v(1), uPat: v(0), cT: v(new T.Color()), cD: v(new T.Color()), cM: v(new T.Color()), cL: v(new T.Color()), cG: v(new T.Color()) });
  const dress = (u, r, z) => { if (u.was === r && u.uKind.value === z) return; u.was = r; const b = body_(r, z); u.cD.value.setRGB(...b.d); u.cM.value.setRGB(...b.c); u.cL.value.setRGB(...b.l); u.cG.value.setRGB(...b.g); u.uRough.value = b.r; u.uWear.value = b.w === undefined ? 1 : b.w; u.uKind.value = z; };
  /* uneven in the way a stone is: one table for each stone, kept for good */
  const LUMPS = {}, hash = (x, y, z) => { const q = Math.sin(x * 127.1 + y * 311.7 + z * 74.7) * 43758.5453; return q - Math.floor(q); }, sm = t => t * t * (3 - 2 * t), vn3 = (x, y, z) => { const i = Math.floor(x), j = Math.floor(y), k = Math.floor(z), a = sm(x - i), b = sm(y - j), c = sm(z - k), L = (p, q, t) => p + (q - p) * t, H = (p, q, r) => hash(i + p, j + q, k + r); return L(L(L(H(0, 0, 0), H(1, 0, 0), a), L(H(0, 1, 0), H(1, 1, 0), a), b), L(L(H(0, 0, 1), H(1, 0, 1), a), L(H(0, 1, 1), H(1, 1, 1), a), b), c); };
  const lumps = (n, m, seed) => LUMPS[seed] || (LUMPS[seed] = (() => { const o = new Float32Array((n + 1) * (m + 1)), cut = Array.from({ length: 9 }, (_, i) => { const y = 1 - 2 * (i + 0.5) / 9, a = i * 2.39996 + seed * 1.7, r = Math.sqrt(1 - y * y); return [Math.cos(a) * r, y, Math.sin(a) * r, 0.70 + 0.22 * hash(i, seed, 3)]; }); for (let i = 0, k = 0; i <= n; i++) for (let j = 0; j <= m; j++) { const z = -Math.cos(i / n * Math.PI), r = Math.sin(i / n * Math.PI), x = Math.cos(j / m * TAU) * r, y = Math.sin(j / m * TAU) * r; let R = 1 + 0.30 * (vn3(x * 1.7 + seed * 5, y * 1.7, z * 1.7) - 0.5) + 0.12 * (vn3(x * 4.1, y * 4.1 + seed * 3, z * 4.1) - 0.5); for (const c of cut) { const d = (x * c[0] + y * c[1] + z * c[2]) * R; if (d > c[3]) R *= 1 - 0.85 * (d - c[3]) / d; } o[k++] = R; } return o; })());

  /* ---- something round and solid. s runs along it from 0 to 1, a round it ---- */
  class Solid {
    constructor(n = 52, m = 36) {
      this.n = n; this.m = m; const N = (n + 1) * (m + 1), g = this.g = new T.BufferGeometry(), uv = new Float32Array(N * 2), I = []; this.cs = []; for (let j = 0; j <= m; j++) this.cs.push([Math.cos(j / m * TAU), Math.sin(j / m * TAU)]);
      for (let i = 0, k = 0; i <= n; i++) for (let j = 0; j <= m; j++) { uv[k++] = i / n; uv[k++] = j / m; if (i < n && j < m) { const a = i * (m + 1) + j, b = a + m + 1; I.push(a, a + 1, b, a + 1, b + 1, b); } }
      for (const k of ['position', 'normal', 'own', 'fx', 'ft']) { const B = new T.BufferAttribute(new Float32Array(N * 3), 3); B.setUsage(T.DynamicDrawUsage); g.setAttribute(k, B); } g.setAttribute('uv', new T.BufferAttribute(uv, 2)); g.setIndex(I); this.u = values();
      const q = this.q = new T.Mesh(g, stuff(this.u, 'round')); q.frustumCulled = false; q.castShadow = q.receiveShadow = true; this.o = new T.Group(); this.o.add(q); this.o.visible = false;
    }
    lay(r, path, rad, t, { kind = 'plain', up = null, ax = null, rim = null, al = 1, cut = 0, heat = 0, rep = 6, lump = 0, seed = 0, moss = 0, shade = true } = {}) {
      cut = Math.max(cut, al < 1 ? 1 - al : 0); if (cut >= 1) { this.o.visible = false; return this; } const { n, m, cs, u } = this, A_ = this.g.attributes, p = A_.position.array, q = A_.normal.array, w = A_.own.array, X = A_.fx.array, Y = A_.ft.array, e = 1e-3, ST = lump ? lumps(n, m, seed) : null; dress(u, r, REAL[kind]); u.uCut.value = cut; u.uHeat.value = heat; u.uRep.value = rep; u.uSeed.value = seed; u.uMoss.value = moss; this.q.castShadow = shade && cut < 0.5;
      let k = 0, far = 0, L0 = null; for (let i = 0; i <= n; i++) { const s = i / n, A = path(s); if (ax) TT.set(ax[0], ax[1], ax[2]); else { const a = path(Math.max(0, s - e)), b = path(Math.min(1, s + e)); TT.set(b[0] - a[0], b[1] - a[1], b[2] - a[2]); } TT.normalize(); if (up) { const w_ = typeof up === 'function' ? up(s) : up; UU.set(w_[0], w_[1], w_[2]); } else if (Math.abs(TT.y) > 0.92) UU.set(0, 0, 1); else UU.set(0, 1, 0); YY.copy(UU).addScaledVector(TT, -UU.dot(TT)).normalize(); XX.crossVectors(YY, TT); const R = rad(s), rx = R.length ? R[0] : R, ry = R.length ? R[1] : R; if (L0) far += Math.hypot(A[0] - L0[0], A[1] - L0[1], A[2] - L0[2]); L0 = A;
        for (let j = 0; j <= m; j++) { const c = cs[j]; let f = 1, al_ = 0; if (rim) { const h = rim(s, j / m * TAU); if (h.length) { f = h[0]; al_ = h[1]; } else f = h; } if (ST) f *= 1 + (ST[i * (m + 1) + j] - 1) * lump; const x = c[0] * rx * f, y = c[1] * ry * f; w[k] = x; w[k + 1] = y; w[k + 2] = far + al_; X[k] = XX.x; X[k + 1] = XX.y; X[k + 2] = XX.z; Y[k] = TT.x; Y[k + 1] = TT.y; Y[k + 2] = TT.z; p[k] = A[0] + XX.x * x + YY.x * y + TT.x * al_; p[k + 1] = A[1] + XX.y * x + YY.y * y + TT.y * al_; p[k + 2] = A[2] + XX.z * x + YY.z * y + TT.z * al_; k += 3; } }
      const W = (m + 1) * 3; for (let i = 0; i <= n; i++) for (let j = 0; j <= m; j++) { const o = (i * (m + 1) + j) * 3, l = o + ((j ? j - 1 : m - 1) - j) * 3, g = o + ((j < m ? j + 1 : 1) - j) * 3, a = i ? o - W : o, b = i < n ? o + W : o, ax_ = p[g] - p[l], ay = p[g + 1] - p[l + 1], az = p[g + 2] - p[l + 2], bx = p[b] - p[a], by = p[b + 1] - p[a + 1], bz = p[b + 2] - p[a + 2], x = ay * bz - az * by, y = az * bx - ax_ * bz, h = ax_ * by - ay * bx, d = Math.hypot(x, y, h); if (d > 1e-9) { q[o] = x / d; q[o + 1] = y / d; q[o + 2] = h / d; } else { const c = i < n / 2 ? -1 : 1; q[o] = TT.x * c; q[o + 1] = TT.y * c; q[o + 2] = TT.z * c; } }
      for (const c of ['position', 'normal', 'own', 'fx', 'ft']) A_[c].needsUpdate = true; this.o.visible = true; return this;
    }
  }
  const TT = new T.Vector3(), XX = new T.Vector3(), YY = new T.Vector3(), UU = new T.Vector3();

  /* ---- square pieces: the middle, and half of each of the three sides. Their edges are worn ---- */
  class Slabs {
    constructor(N = 72) {
      this.N = N; const g = this.g = new T.InstancedBufferGeometry(), b = new T.BoxGeometry(2, 2, 2); g.index = b.index; g.setAttribute('position', b.attributes.position); g.setAttribute('normal', b.attributes.normal); this.A = ['pa', 'pb', 'pc', 'pd'].map(n => { const q = new T.InstancedBufferAttribute(new Float32Array(N * 4), 4); q.setUsage(T.DynamicDrawUsage); g.setAttribute(n, q); return q; }); this.u = values(); const o = this.o = new T.Mesh(g, stuff(this.u, 'slab')); o.frustumCulled = false; o.visible = false; o.castShadow = o.receiveShadow = true;
      const D = o.customDepthMaterial = new T.MeshDepthMaterial({ depthPacking: T.RGBADepthPacking, side: T.DoubleSide }); D.customProgramCacheKey = () => 'realslab'; D.onBeforeCompile = s => { s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nattribute vec4 pa, pb, pc, pd;').replace('#include <begin_vertex>', '#include <begin_vertex>\n' + GO.slab); }; this.n = 0;
    }
    start() { this.n = 0; }
    look(r, kind = 'wood', cut = 0) { dress(this.u, r, REAL[kind]); this.u.uCut.value = cut; this.o.castShadow = cut < 0.5; return this; }
    put(p, X, Y, Z, heat = 0) { if (this.n >= this.N) return; const i = this.n++, w = [arr(p), arr(X), arr(Y), arr(Z)]; for (let k = 0; k < 4; k++) this.A[k].setXYZW(i, w[k][0], w[k][1], w[k][2], k ? (i * 0.618) % 1 : heat); }
    set(p, s, r = [0, 0, 0], heat = 0) { const Q = BQ.setFromEuler(EU.set(r[0], r[1], r[2], 'YXZ')); this.put(p, B1.set(s[0], 0, 0).applyQuaternion(Q), B2.set(0, s[1], 0).applyQuaternion(Q), B3.set(0, 0, s[2]).applyQuaternion(Q), heat); }
    end() { this.o.visible = this.n > 0 && this.u.uCut.value < 1; if (!this.n) return; this.g.instanceCount = this.n; for (const a of this.A) a.needsUpdate = true; }
  }
  const BQ = new T.Quaternion(), EU = new T.Euler(), B1 = new T.Vector3(), B2 = new T.Vector3(), B3 = new T.Vector3();

  /* ---- leaves: X is half its length with its direction, Y half its width ---- */
  let LEAF = null, LEAFM = null; const TINTS = { leaf: [[.055, .17, .022], [.20, .36, .060]], green: [[.022, .090, .018], [.075, .20, .032]], dark: [[.008, .032, .010], [.022, .070, .018]], autumn: [[.34, .085, .016], [.60, .30, .045]], willow: [[.075, .17, .035], [.25, .36, .11]], white: [[.66, .62, .60], [.86, .85, .84]], pink: [[.70, .22, .34], [.86, .52, .60]] };
  class Leaves {
    constructor(N = 1100) { this.N = N; LEAF = LEAF || FX.leaf(); LEAFM = LEAFM || FX.leafSkin(); const q = this.o = new T.InstancedMesh(LEAF, LEAFM, N); q.instanceMatrix.setUsage(T.DynamicDrawUsage); q.setColorAt(0, new T.Color(1, 1, 1)); q.instanceColor.setUsage(T.DynamicDrawUsage); q.frustumCulled = false; q.castShadow = q.receiveShadow = true; q.visible = false; q.count = 0; this.n = 0; }
    start() { this.n = 0; }
    put(p, X, Y, tone = 'leaf', h = 0.5) { if (this.n >= this.N) return; const i = this.n++, M = this.o.instanceMatrix.array, C = this.o.instanceColor.array, o = i * 16, l = Math.hypot(X.x, X.y, X.z) || 1e-6, w = Math.hypot(Y.x, Y.y, Y.z) || 1e-6, nx = Y.y * X.z - Y.z * X.y, ny = Y.z * X.x - Y.x * X.z, nz = Y.x * X.y - Y.y * X.x, d = l / (Math.hypot(nx, ny, nz) || 1e-9), a = 2.17; M[o] = Y.x * a; M[o + 1] = Y.y * a; M[o + 2] = Y.z * a; M[o + 3] = 0; M[o + 4] = X.x; M[o + 5] = X.y; M[o + 6] = X.z; M[o + 7] = 0; M[o + 8] = nx * d; M[o + 9] = ny * d; M[o + 10] = nz * d; M[o + 11] = 0; M[o + 12] = p[0]; M[o + 13] = p[1]; M[o + 14] = p[2]; M[o + 15] = 1; const [A, B] = TINTS[tone]; C[i * 3] = A[0] + (B[0] - A[0]) * h; C[i * 3 + 1] = A[1] + (B[1] - A[1]) * h; C[i * 3 + 2] = A[2] + (B[2] - A[2]) * h; }
    end() { const q = this.o; q.count = this.n; q.visible = this.n > 0; if (this.n) q.instanceMatrix.needsUpdate = q.instanceColor.needsUpdate = true; }
  }
  /* ---- cloth. P: the corner it is measured from, X and Y its two sides; it stands full of wind and ripples. pat: 0 plain, 1 striped, 2 half and half ---- */
  class Sheet {
    constructor(n = 26, m = 18) {
      this.n = n; this.m = m; const N = (n + 1) * (m + 1), g = this.g = new T.BufferGeometry(), uv = new Float32Array(N * 2), I = []; for (let i = 0, k = 0; i <= n; i++) for (let j = 0; j <= m; j++) { uv[k++] = i / n; uv[k++] = j / m; if (i < n && j < m) { const a = i * (m + 1) + j, b = a + m + 1; I.push(a, b, a + 1, a + 1, b, b + 1); } }
      for (const k of ['position', 'normal', 'own', 'fx', 'ft']) { const B = new T.BufferAttribute(new Float32Array(N * 3), 3); B.setUsage(T.DynamicDrawUsage); g.setAttribute(k, B); } g.setAttribute('uv', new T.BufferAttribute(uv, 2)); g.setIndex(I); this.u = values(); const q = this.q = new T.Mesh(g, stuff(this.u, 'round')); q.frustumCulled = false; q.castShadow = q.receiveShadow = true; this.o = new T.Group(); this.o.add(q); this.o.visible = false;
    }
    set(r, two, pat, p0, X, Y, t, { wave = 0.03, belly = 0, cut = 0 } = {}) {
      if (cut >= 1) { this.o.visible = false; return; } const { n, m, u } = this, A = this.g.attributes, p = A.position.array, q = A.normal.array, w = A.own.array, F = A.fx.array, G = A.ft.array; dress(u, r, REAL.cloth); u.uCut.value = cut; u.uHeat.value = 0; u.uPat.value = pat; u.cT.value.setRGB(...body_(two || r, 6).c); const a = arr(p0), x = arr(X), y = arr(Y), lx = Math.hypot(...x) || 1e-5, ly = Math.hypot(...y) || 1e-5; u.uRep.value = lx; u.uSeed.value = ly; TT.set(x[1] * y[2] - x[2] * y[1], x[2] * y[0] - x[0] * y[2], x[0] * y[1] - x[1] * y[0]).normalize(); const z = [TT.x, TT.y, TT.z];
      for (let i = 0, k = 0; i <= n; i++) for (let j = 0; j <= m; j++, k += 3) { const s = i / n, c = j / m, h = belly * (1 - Math.pow(2 * s - 1, 2)) * (1 - 0.55 * Math.pow(2 * c - 1, 2)) + wave * (Math.sin(s * 7 - t * 5.5 + c * 1.6) + 0.5 * Math.sin(s * 12.3 - t * 8 - c * 3)) * (0.35 + 0.65 * Math.sin(Math.PI * s)); for (let d = 0; d < 3; d++) { p[k + d] = a[d] + x[d] * s + y[d] * c + z[d] * h; F[k + d] = x[d] / lx; G[k + d] = z[d]; } w[k] = s * lx; w[k + 1] = c * ly; w[k + 2] = 0; }
      const W = (m + 1) * 3; for (let i = 0; i <= n; i++) for (let j = 0; j <= m; j++) { const o = (i * (m + 1) + j) * 3, l = j ? o - 3 : o, g = j < m ? o + 3 : o, b = i ? o - W : o, e = i < n ? o + W : o, ax = p[e] - p[b], ay = p[e + 1] - p[b + 1], az = p[e + 2] - p[b + 2], bx = p[g] - p[l], by = p[g + 1] - p[l + 1], bz = p[g + 2] - p[l + 2], X_ = ay * bz - az * by, Y_ = az * bx - ax * bz, Z_ = ax * by - ay * bx, d = Math.hypot(X_, Y_, Z_) || 1; q[o] = X_ / d; q[o + 1] = Y_ / d; q[o + 2] = Z_ / d; }
      for (const c of ['position', 'normal', 'own', 'fx', 'ft']) A[c].needsUpdate = true; this.q.castShadow = cut < 0.5; this.o.visible = true;
    }
  }

  /* ---- a round window: coloured glass in a frame of brass. C: its middle, X and U its two directions, R how big, turn how far it has turned ---- */
  class Window {
    constructor() {
      const g = new T.CircleGeometry(1, 72), u = this.u = { uCut: v(0), uLit: v(0), uTurn: v(0), uBack: v(1) }, M = new T.MeshStandardMaterial({ side: T.DoubleSide, transparent: true, depthWrite: true }); M.name = 'real window'; M.customProgramCacheKey = () => 'realwindow'; M.userData.spare = () => new T.MeshStandardMaterial({ side: T.DoubleSide, transparent: true, opacity: .5, color: 0xc08060 });
      M.onBeforeCompile = s => { Object.assign(s.uniforms, u, { tDet: Rig3D.shared.det, uEnv: Rig3D.shared.env, uSunC: Rig3D.shared.sunC }); s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nvarying vec2 vQ; varying mat3 vB;').replace('#include <beginnormal_vertex>', '#include <beginnormal_vertex>\nvQ = position.xy; vB = normalMatrix;');
        s.fragmentShader = s.fragmentShader.replace('#include <common>', `#include <common>
  varying vec2 vQ; varying mat3 vB; uniform highp sampler2DArray tDet; uniform float uEnv, uCut, uLit, uTurn; uniform vec3 uSunC; float gI;
  /* one ring of panes: how far it is to the nearest edge (inside below nought), and which pane it is */
  float ring_(vec2 q, float n, float r0, float l, float b, float turn, float base) { float a = atan(q.y, q.x) - turn, w = 6.2831853 / n, i = floor(a / w + .5), d = a - i * w, r = length(q); vec2 p = vec2(r * cos(d) - r0, r * sin(d)); float t = clamp(p.x / l, -1., 1.), h = b * sqrt(max(0., 1. - t * t)) * (1. + .22 * t); gI = base + mod(i, n); return max(abs(p.y) - h, abs(p.x) - l) * .9; }
  float panes(vec2 q) { float i = 0., d = ring_(q, 12., .665, .235, .150, uTurn, 0.); i = gI; float e = ring_(q, 12., .385, .092, .078, uTurn + .2618, 20.); if (e < d) { d = e; i = gI; } e = ring_(q, 6., .165, .118, .076, -uTurn, 40.); if (e < d) { d = e; i = gI; } e = ring_(q, 12., .872, .060, .060, uTurn + .2618, 60.); if (e < d) { d = e; i = gI; } gI = i; return d; }`)
        .replace('#include <color_fragment>', `float d0 = panes(vQ), id = gI, r0 = length(vQ), ang = atan(vQ.y, vQ.x); float gone = texture(tDet, vec3(vQ * .8, 5.)).z * .7 + .15 + .15 * r0 - uCut * 1.2 + .1; if (gone < 0.) discard; float dx = panes(vQ + vec2(.006, 0.)) - d0, dy = panes(vQ + vec2(0., .006)) - d0; float px = fwidth(d0) * .8 + 1e-4, glassK = smoothstep(px, -px, d0 + .010); vec3 n1 = texture(tDet, vec3(vQ * 1.1 + id * .37, 5.)).xyz, n2 = texture(tDet, vec3(vQ * 2.7 + id * .71, 6.)).xyz; float pick = mod(id * 1.0 + floor(id / 20.) * 2., 4.), tone = fract(sin(id * 12.9898) * 43758.5453);
    vec3 gl = pick < .5 ? vec3(.80, .010, .045) : pick < 1.5 ? vec3(.012, .070, .80) : pick < 2.5 ? vec3(.95, .40, .012) : vec3(.004, .46, .21); gl *= .80 + .45 * tone; /* each pane is a single cast, no two the same */
    vec2 sl = vec2(dx, dy) / .006, bev = sl * smoothstep(.060, .0, abs(d0 - .012)); vec3 off = glassK > .5 ? vec3((n1.xy - .5) * .9 + (n2.xy - .5) * .35 - sl * .35 * smoothstep(-.035, -.008, d0), 0.) : vec3(bev * .75 + (n2.xy - .5) * .10, 0.); vec3 brass = mix(vec3(.60, .38, .14), vec3(.22, .13, .05), smoothstep(.55, .25, n1.z) * .7); diffuseColor.rgb = mix(brass, gl * .35, glassK); diffuseColor.a = mix(1., .80 + .14 * n1.z, glassK);`)
        .replace('#include <roughnessmap_fragment>', 'float roughnessFactor = mix(.34, .10, glassK);').replace('#include <metalnessmap_fragment>', 'float metalnessFactor = 1. - glassK;')
        .replace('#include <normal_fragment_maps>', 'normal = normalize(vB * normalize(vec3(0., 0., 1.) + off)) * faceDirection; ' + EASE)
        .replace('#include <emissivemap_fragment>', 'totalEmissiveRadiance = gl * glassK * (.16 + 1.05 * n1.z * n1.z + .45 * n2.z) * (.55 + .45 * uSunC) * (1. + uLit) * smoothstep(0., -.05, d0 + .002) + vec3(2.2, 1.4, .7) * smoothstep(.06, 0., gone) * step(.01, uCut);')
        .replace('#include <aomap_fragment>', 'reflectedLight.indirectDiffuse *= uEnv; reflectedLight.indirectSpecular *= uEnv;'); };
      const q = this.o = new T.Mesh(g, M); q.frustumCulled = false; q.visible = false; q.castShadow = false; q.receiveShadow = false; q.renderOrder = 2; q.matrixAutoUpdate = true;
    }
    set(c, X, U, R, turn, { cut = 0, lit = 0 } = {}) { if (R < 0.01 || cut >= 1) { this.o.visible = false; return; } TT.crossVectors(X, U).normalize(); WM.makeBasis(XX.copy(X).normalize(), YY.crossVectors(TT, XX), TT); this.o.quaternion.setFromRotationMatrix(WM); this.o.position.copy(c); this.o.scale.setScalar(R); this.u.uTurn.value = turn; this.u.uCut.value = cut; this.u.uLit.value = lit; this.o.visible = true; }
  }
  const WM = new T.Matrix4();

  /* ---- panes like petals: the middle, half the length and half the width of each, and its colour (0 red, 1 green, 2 yellow, 3 blue, 4 violet) ---- */
  class Panes {
    constructor(N = 24) {
      this.N = N; const b = new T.PlaneGeometry(2, 2, 10, 2), g = this.g = new T.InstancedBufferGeometry(); g.index = b.index; g.setAttribute('position', b.attributes.position); g.setAttribute('normal', b.attributes.normal); this.A = ['pa', 'pb', 'pc'].map(n => { const q = new T.InstancedBufferAttribute(new Float32Array(N * 4), 4); q.setUsage(T.DynamicDrawUsage); g.setAttribute(n, q); return q; }); const u = this.u = { uAl: v(1) }, M = new T.MeshStandardMaterial({ side: T.DoubleSide, transparent: true, depthWrite: true }); M.name = 'real panes'; M.customProgramCacheKey = () => 'realpanes'; M.userData.spare = () => new T.MeshStandardMaterial({ side: T.DoubleSide, transparent: true, opacity: .5, color: 0xc08060 });
      M.onBeforeCompile = s => { Object.assign(s.uniforms, u, { tDet: Rig3D.shared.det, uEnv: Rig3D.shared.env, uSunC: Rig3D.shared.sunC }); s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nattribute vec4 pa, pb, pc; varying vec2 vQ; varying vec3 vI; varying mat3 vB;').replace('#include <beginnormal_vertex>', '#include <beginnormal_vertex>\nvec3 X_ = normalize(pb.xyz + 1e-7), Y_ = normalize(pc.xyz + 1e-7), Z_ = normalize(cross(X_, Y_)); vQ = position.xy; vI = vec3(pa.w, pb.w, pc.w); vB = normalMatrix * mat3(X_, Y_, Z_); objectNormal = Z_;').replace('#include <begin_vertex>', '#include <begin_vertex>\ntransformed = pa.xyz + pb.xyz * position.x + pc.xyz * position.y + Z_ * length(pb.xyz) * (.10 * position.x * position.x - .05);');
        s.fragmentShader = s.fragmentShader.replace('#include <common>', `#include <common>
  varying vec2 vQ; varying vec3 vI; varying mat3 vB; uniform highp sampler2DArray tDet; uniform float uEnv, uAl; uniform vec3 uSunC;
  float rim_(vec2 q) { return abs(q.y) - .94 * sqrt(max(0., 1. - q.x * q.x)) * (.80 + .20 * q.x); }
  /* the lead between its pieces */
  float lead_(vec2 q) { float a = abs(q.x + .46 - .10 * q.y * q.y) * 2.6, b = abs(q.x - .10 - .12 * q.y * q.y) * 2.6, c = abs(q.x - .58 - .10 * q.y * q.y) * 2.6, m = abs(q.y) + step(q.x, -.46) * 9.; return min(min(a, b), min(c, m)) - .045; }
  float edge_(vec2 q) { return max(rim_(q) + .13, -lead_(q)); }`)
        .replace('#include <color_fragment>', `float rm = rim_(vQ), px0 = fwidth(rm) + 1e-4, d0 = edge_(vQ), px = fwidth(d0) * .8 + 1e-4, cv = smoothstep(px0, -px0, rm) * uAl; if (cv < .01) discard; float dx = edge_(vQ + vec2(.012, 0.)) - d0, dy = edge_(vQ + vec2(0., .012)) - d0, glassK = smoothstep(px, -px, d0); float part = step(-.46, vQ.x) + step(.10, vQ.x) + step(.58, vQ.x) + 4. * step(0., vQ.y) + vI.y * 31.; float tone = fract(sin(part * 12.9898 + 3.) * 43758.5453); vec3 n1 = texture(tDet, vec3(vQ * vec2(.5, .22) + part * .37, 5.)).xyz, n2 = texture(tDet, vec3(vQ * vec2(1.2, .5) + part * .71, 6.)).xyz;
    vec3 gl = vI.x < .5 ? vec3(.80, .010, .045) : vI.x < 1.5 ? vec3(.004, .46, .21) : vI.x < 2.5 ? vec3(.95, .40, .012) : vI.x < 3.5 ? vec3(.012, .070, .80) : vec3(.36, .030, .72); gl *= .72 + .55 * tone; gl = mix(gl, gl.brg * .9 + gl * .3, .22 * step(.72, tone));
    vec2 sl = vec2(dx * .4, dy) / .012, bev = sl * smoothstep(.11, .0, abs(d0 - .03)); vec3 off = glassK > .5 ? vec3((n1.xy - .5) * .9 + (n2.xy - .5) * .35 - sl * .30 * smoothstep(-.12, -.02, d0), 0.) : vec3(bev * .65 + (n2.xy - .5) * .10, 0.); vec3 brass = mix(vec3(.60, .38, .14), vec3(.22, .13, .05), smoothstep(.55, .25, n1.z) * .7); diffuseColor.rgb = mix(brass, gl * .35, glassK); diffuseColor.a = mix(1., .78 + .14 * n1.z, glassK) * cv;`)
        .replace('#include <roughnessmap_fragment>', 'float roughnessFactor = mix(.34, .10, glassK);').replace('#include <metalnessmap_fragment>', 'float metalnessFactor = 1. - glassK;')
        .replace('#include <normal_fragment_maps>', 'normal = normalize(vB * normalize(vec3(0., 0., 1.) + off)) * faceDirection; ' + EASE)
        .replace('#include <emissivemap_fragment>', 'totalEmissiveRadiance = gl * glassK * (.09 + .62 * n1.z * n1.z + .24 * n2.z) * (.55 + .45 * uSunC) * (1. + vI.z) * smoothstep(0., -.06, d0);')
        .replace('#include <aomap_fragment>', 'reflectedLight.indirectDiffuse *= uEnv; reflectedLight.indirectSpecular *= uEnv * mix(1., .55, glassK);'); };
      const q = this.o = new T.Mesh(g, M); q.frustumCulled = false; q.visible = false; q.renderOrder = 2; this.n = 0;
    }
    start() { this.n = 0; }
    look(al) { this.u.uAl.value = al; return this; }
    put(p, X, Y, tone = 0, lit = 0) { if (this.n >= this.N) return; const i = this.n++; this.A[0].setXYZW(i, ...arr(p), tone); this.A[1].setXYZW(i, ...arr(X), (i * 0.618) % 1); this.A[2].setXYZW(i, ...arr(Y), lit); }
    end() { this.o.visible = this.n > 0 && this.u.uAl.value > 0.01; if (!this.n) return; this.g.instanceCount = this.n; for (const a of this.A) a.needsUpdate = true; }
  }

  /* ---- the hairs of a seed: each a fine line that bends, with finer ones on both sides of it ---- */
  class Down {
    constructor(N = 132, n = 10) {
      const b = Inked.parts.strip(n, 1), g = new T.InstancedBufferGeometry(); g.setAttribute('position', Inked.parts.f3(new Float32Array(b.p))); g.setIndex(b.I); const a = new T.InstancedBufferAttribute(new Float32Array(N * 4), 4); for (let i = 0; i < N; i++) { const f = (i + 0.5) / N, z = 0.20 + 1.42 * Math.sqrt(f), w = i * 2.39996; a.setXYZW(i, Math.sin(z) * Math.cos(w), Math.cos(z), Math.sin(z) * Math.sin(w), (i * 0.618034) % 1); } g.setAttribute('hd', a); g.instanceCount = N; const u = this.u = { C: v(new T.Vector3()), A: v(new T.Vector3(0, 1, 0)), R: v(1), t: v(0), al: v(1) };
      this.o = Inked.parts.mesh(g, Inked.parts.mat(`uniform vec3 C, A; uniform float R, t; attribute vec4 hd; varying vec2 u; varying float sd, L, sh; void main() { float s = position.x, k = hd.w, l = R * (.80 + .28 * fract(k * 7.3)); vec3 Z = normalize(A), X = normalize(cross(Z, vec3(.31, .05, .95))), Y = cross(Z, X); vec3 d = normalize(X * hd.x + Z * hd.y + Y * hd.z); float w = sin(t * 2.1 + k * 40.) * .035; d = normalize(d + X * w + Y * w * .6); vec3 p = C + d * l * s + Z * l * .16 * s * s * (1. - hd.y), q = C + d * l * (s + .03) + Z * l * .16 * (s + .03) * (s + .03) * (1. - hd.y);
        vec4 a = modelViewMatrix * vec4(p, 1.), b = modelViewMatrix * vec4(q, 1.); vec2 e = normalize((b.xy / -b.z - a.xy / -a.z) + 1e-6); float wd = .078 * R * (.30 + .85 * smoothstep(.0, .55, s)) * length(modelMatrix[0].xyz); a.xy += vec2(-e.y, e.x) * position.y * wd; u = vec2(s, position.y); sd = k; L = l; sh = d.y * .5 + .5; gl_Position = projectionMatrix * a; }`,
        `uniform float al; varying vec2 u; varying float sd, L, sh; void main() { float s = u.x, y = abs(u.y), fy = fwidth(u.y) * .5 + 1e-4, c = .045 * (1. - .55 * s), m = clamp(c / fy, .18, 1.) * (1. - smoothstep(c, c + fy * 2., y)); /* the hair itself; what is thinner than a point of the picture gets paler instead */
        float n = s * 34. + y * (3.4 + 1.2 * sd) + sd * 9., f = abs(fract(n) - .5) * 2., fn_ = fwidth(n), ff = fn_ * 2. + 1e-4, bw = .17, b = mix((1. - smoothstep(bw, bw + ff, 1. - f)), .30, smoothstep(.16, .42, fn_)) * /* seen from far away the small hairs are only a haze */ smoothstep(1., .25, y + .25 * vn(vec2(s * 30., sd * 50.))) * smoothstep(.08, .35, s) * .55; float a = max(m, b) * smoothstep(1., .93, s) * al; if (a < .004) discard; vec3 k = mix(vec3(.70, .74, .84), vec3(1.10, 1.09, 1.05), smoothstep(.1, .8, sh + .25 * s)); over(k, a * .92); }`, u, {}), 5);
    }
    set(c, A, R, t, al = 1) { if (R < 0.01 || al < 0.01) { this.o.visible = false; return; } const u = this.u; u.C.value.set(...arr(c)); u.A.value.set(...arr(A)); u.R.value = R; u.t.value = t; u.al.value = al; this.o.visible = true; }
  }

  /* ---- a firework like a willow: lines of light that fan out, hang over and burn down to their ends ---- */
  class Willow {
    constructor(N = 84, n = 22) {
      const b = Inked.parts.strip(n, 1), g = new T.InstancedBufferGeometry(); g.setAttribute('position', Inked.parts.f3(new Float32Array(b.p))); g.setIndex(b.I); const a = new T.InstancedBufferAttribute(new Float32Array(N * 4), 4); for (let i = 0; i < N; i++) a.setXYZW(i, i * 2.39996, 0.55 + 0.75 * Math.sqrt((i * 0.618034) % 1), (i * 0.7548) % 1, i % 5 === 0 ? 1 : 0); g.setAttribute('hd', a); g.instanceCount = N; const u = this.u = { C: v(new T.Vector3()), op: v(0), dn: v(0), t: v(0), al: v(1), c0: v(new T.Color(1.15, .62, .16)), c1: v(new T.Color(1.2, .30, .52)) };
      this.o = Inked.parts.mesh(g, Inked.parts.mat(`uniform vec3 C; uniform float op, dn, t; attribute vec4 hd; varying vec2 u; varying vec2 k; vec3 at_(float s) { float a = hd.x + .10 * sin(t * .9 + hd.z * 20.), R = hd.y * op * (1. + .35 * dn), D = (1.05 + 1.05 * hd.z) * op * op, q = 1. - pow(1. - s, 1.8); vec3 p = C + vec3(cos(a) * R * q, .22 * op * sin(3.14159 * min(1., s * 2.2)) * (1. - s) - D * pow(s, 2.1), sin(a) * R * q); p.xz += .03 * s * vec2(sin(s * 7. - t * 3. + hd.z * 30.), cos(s * 6. - t * 2.6 + hd.z * 17.)); p.y = max(p.y, .03); return p; }
        void main() { float s = position.x; vec3 p = at_(s), q = at_(s + .02); vec4 a = modelViewMatrix * vec4(p, 1.), b = modelViewMatrix * vec4(q, 1.); vec2 e = normalize((b.xy / -b.z - a.xy / -a.z) + 1e-6); a.xy += vec2(-e.y, e.x) * position.y * .046 * length(modelMatrix[0].xyz); u = vec2(s, position.y); k = hd.zw; gl_Position = projectionMatrix * a; }`,
        `uniform float al, t, dn, op; uniform vec3 c0, c1; varying vec2 u; varying vec2 k; void main() { float s = u.x, y = abs(u.y), fy = fwidth(u.y) * .5 + 1e-4, hd_ = smoothstep(1., .965, s), burn = smoothstep(dn * 1.15 - .15, dn * 1.15 + .05, s + .25 * k.x), tail = mix(.16, 1., pow(s, 1.5)) * burn * hd_ * smoothstep(0., .05, s); float tw = .55 + .45 * sin(t * (14. + 9. * k.x) + s * 60. + k.x * 40.), sp = smoothstep(.60, .95, vn(vec2(s * 46. + k.x * 90., t * 7. + k.x * 30.))) * (1. - s * .4), core = clamp(.10 / fy, .2, 1.) * (1. - smoothstep(.10, .10 + fy * 2., y)), halo = exp(-y * y * 7.) * (1. - y); vec3 c = mix(c0, c1, k.y * .85), h = mix(c, vec3(1.45, 1.20, .80), smoothstep(.55, 1., s)); float a = al * tail; glow(h * (core * 1.25 + halo * .34) * a + vec3(1.5, 1.25, .8) * sp * tw * (core * .9 + halo * .5) * al * burn * smoothstep(0., .1, s)); }`, u, { light: 0 }), 7);
    }
    set(c, t, { op = 1, dn = 0, al = 1 } = {}) { if (op < 0.01 || dn >= 1 || al < 0.01) { this.o.visible = false; return; } const u = this.u; u.C.value.set(...arr(c)); u.op.value = op; u.dn.value = dn; u.al.value = al; u.t.value = t; this.o.visible = true; }
  }
  Inked.more({ solid: () => new Solid(), rod: () => new Solid(64, 12), slab: () => new Slabs(), sheet: () => new Sheet(), lvs: () => new Leaves(), rosew: () => new Window(), panes: () => new Panes(), down: () => new Down(), wilw: () => new Willow() }); Inked.NEED.all.push('solid', 'slab', 'lvs', 'rosew', 'panes', 'down', 'wilw');

  const painted = Say.prototype.form;
  Object.assign(Say.prototype, {
    form(r, path, rad, o = {}) { if (o.kind in REAL || !o.kind) this.get(o.thin ? 'rod' : 'solid').lay(r, path, rad, this.t, o); else painted.call(this, r, path, rad, o); },
    slabs(r, kind, cut) { return this.get('slab').look(r, kind, cut); },
    cloth(r, two, pat, p, X, Y, o) { this.get('sheet').set(r, two, pat, p, X, Y, this.t, o); },
    leaves() { return this.get('lvs'); },
    window(c, X, U, R, turn, o) { this.get('rosew').set(c, X, U, R, turn, o); },
    panes(al = 1) { return this.get('panes').look(al); },
    down(c, A, R, al) { this.get('down').set(c, A, R, this.t, al); },
    willow(c, o) { this.get('wilw').set(c, this.t, o); },
  });
}
