/* ------------------------------------------------------------------
   Finishers, each with a story of its own. The older ones used to be
   one and the same film with other paint: a column of light, a face, a
   medallion, something from above, spikes. Now each of them begins with
   what that fighter really does, their place opens when the story asks
   for it, and one picture goes over into the next the way they would do it.
     gate, sec   when their place opens, and how long that takes
     card, title when the name is there, and how it is written: way, side, height, tilt
     from        when the rivals are there
     play        [when, motion, from, to, until]
     shots       [when, keys of the camera (CAM.lab), more]; rip: the last picture goes away in their own way
     draw        what is painted
------------------------------------------------------------------- */
/* the picture before a cut, that breaks, burns or is wiped away in the way of whoever cuts (open.js) */
Object.assign(Post.prototype, {
  torn(id) {
    const M = this.tears || (this.tears = {}); if (M[id]) return M[id]; const v = x => ({ value: x }), U = this.tearU || (this.tearU = { tOld: v(null), mk: v(0), T: v(0), asp: v(1.6), tNz: NIGHT.tNz, eye: v(V(0, 1.6, 7)), dir: v(1), on: v(1), hot: v(0), turn: v(0), mid: v(new THREE.Vector2()), mo: v(new THREE.Vector4()) }), R = REALMS[id] || REALMS.brannoch;
    return M[id] = new THREE.ShaderMaterial({ depthWrite: false, depthTest: false, transparent: true, blending: THREE.CustomBlending, blendSrc: THREE.OneFactor, blendDst: THREE.OneMinusSrcAlphaFactor, uniforms: { ...U, A: v(C(R[0])), B: v(C(R[1])), C: v(C(R[2])), D: v(C(R[3])) }, vertexShader: 'uniform float asp; varying vec3 vD; varying vec2 vS; void main(){ vS = position.xy; vD = vec3(position.x * asp * .46, position.y * .46 - .05, -1.); gl_Position = vec4(position.xy, 0., 1.); }',
      fragmentShader: `${REALM_LIB}\n${OPEN_LIB}\nuniform sampler2D tOld; uniform float asp; vec4 opening(vec2 s, vec3 d, vec2 q, float G, float A, float k){ ${OPENINGS[id] || OPENINGS.brannoch} }
      void main(){ vec3 d = normalize(vD); float down = step(d.y, -.0006); vec2 q = down > .5 ? vec2(0., 7.) + d.xz * (1.6 / max(-d.y, 1e-4)) : d.xz / max(length(d.xz), 1e-4) * 60.; float r = length(q), an = atan(q.x, -q.y) / 6.2831853 + .5; vec4 ow = opening(vS * vec2(asp, 1.), d, q, down > .5 ? r / (r + 6.) : 1. + asin(clamp(d.y, 0., 1.)) / 1.5708, an, mk); ow *= smoothstep(0., .04, mk);
        float a = 1. - clamp(ow.a, 0., 1.); vec3 g = 1. - exp(-max(ow.rgb, 0.) * 1.2); gl_FragColor = vec4(texture2D(tOld, vS * .5 + .5).rgb * a + g * smoothstep(0., .12, mk) * smoothstep(1., .9, mk), a); }` });
  },
  copier() { if (!this.copy) this.copy = new THREE.ShaderMaterial({ depthWrite: false, depthTest: false, uniforms: { t: { value: null } }, vertexShader: 'varying vec2 u; void main(){ u = uv; gl_Position = vec4(position.xy, 0., 1.); }', fragmentShader: 'varying vec2 u; uniform sampler2D t; void main(){ gl_FragColor = vec4(texture2D(t, u).rgb, 1.); }' }); return this.copy; },
  grab() { const w = this.out.width, h = this.out.height; if (!this.old || this.old.width !== w || this.old.height !== h) { if (this.old) this.old.dispose(); this.old = new THREE.WebGLRenderTarget(w, h, { depthBuffer: false }); } this.copier(); this.copy.uniforms.t.value = this.out.texture; this.pass(this.copy, this.old); this.r.setRenderTarget(null); },
  rip(st) { const e = st.tear, m = this.torn(e.id), u = m.uniforms, r = this.r, was = r.autoClear, x = clamp(e.t / e.sec); u.tOld.value = this.old.texture; u.mk.value = x * x * (3 - 2 * x) * 0.96 + 0.04 * x; u.T.value = 3 + e.t; u.asp.value = this.out.width / this.out.height; r.autoClear = false; this.pass(m, this.out); r.autoClear = was; },
});
Stage.prototype.rip = function (id, sec = 0.62) { const P = this.post; if (!this.quality.post || !P || P.blink || !OPENINGS[id]) return false; const q = this.ripMesh || (this.ripMesh = new THREE.Mesh(this.realm.m.geometry, null)); q.frustumCulled = false; q.material = P.torn(id); if (!this.works.ready(q, P.sc, true)) return false; P.grab(); this.tear = { id, t: 0, sec }; return true; };
{ const was = Stage.prototype.update; Stage.prototype.update = function (dt, real) { if (this.tear && (this.tear.t += dt) >= this.tear.sec) this.tear = null; return was.call(this, dt, real); }; }
{ const was = Realm.prototype.warm; Realm.prototype.warm = function (ids) { was.call(this, ids); const st = this.st, W = st.works; if (!st.quality.post || !st.post) return; const L = ids.map(id => { const q = new THREE.Mesh(this.m.geometry, st.post.torn(id)); q.frustumCulled = false; return q; }); if (!W.open) { W.want(new THREE.Mesh(this.m.geometry, st.post.copier()), st.post.sc, true); L.forEach(q => W.want(q, st.post.sc, true)); return; } /* drawn as the picture's last step, so built for it too */ const r = st.r, S = new THREE.Scene(), old = r.getRenderTarget(); L.forEach(q => S.add(q)); try { r.setRenderTarget(st.post.main); r.compile(S, st.cam); } catch (e) { /* they will be built when needed */ } r.setRenderTarget(old); }; }

const REELS = {}, reel_ = (id, o) => { REELS[id] = o; };
{ const { q, on } = Inked, HIT = CUT.strike, BACK = CUT.back;
  /* motions by the clock */
  const pose_ = L => (a, c) => { const t = c.t; let i = 0; while (i < L.length - 1 && t >= L[i + 1][0]) i++; const [t0, n, f = 0, z = 0, t1 = t0 + 0.6, e = 'io'] = L[i]; a.lift = 0; a.cface = { angry: t > 3 ? 0.7 : 0.35, shout: on(t, 8.2, 9.4, 0.3, 0.4) * 0.6 }; if (['idle', 'guard', 'stun', 'run'].includes(n) || (n === 'win' && a.asset.clips.win && a.asset.clips.win.loop)) a.loop(n, f || 1, 0.22); else if (a.anim.has(n)) a.anim.play(n, Math.min(a.anim.len(n), mix(f, z, q(t, t0, t1, e))), t0 > 0.1 ? 0.14 : 0.2); else a.loop('idle', 1, 0.2); };
  const say_ = (S, k) => { if (!S.P) S.P = new Say(S); const P = S.P; S.tw = clamp(S.T / HIT); S.ts = S.th = S.T - HIT; S.tb = S.T - BACK; P.start(); return P; };
  /* what keeps hold of them, and what it all goes off as: their own (own.js), as large as it has to be here */
  const blow_ = (S, P, t, { hold = 7.5, s = 1, ink } = {}) => { const [r, two] = ink || INKS[S.id], h = t - HIT, n = S.foes.length; if (t >= BACK) return; if (hold) P.every((p, i) => P.coil(r, p, q(t, hold + 0.1 * i, HIT - 0.25 + 0.05 * i) * (1 - q(t, HIT, HIT + 0.12)), { h: 2.0, R: 0.95, R1: 0.55, n: 2 })); P.every((p, i) => P.boom(r, p, h - 0.05 * i, { two, s: (n > 1 ? 1.2 : 1.65) * s })); };
  /* a shot: keys in metres, seen from the fighter; +x is the side the camera likes */
  const shot_ = S => (at, keys, o = {}) => { const B = S.me.big, f = p => p.map(v => v / B); return { at, mix: o.mix, rip: o.rip, cam: () => CAM.lab(S.X, 1, { yaw: S.yaw, keys: keys.map(([t, p, l, tall, roll = 0]) => [t, f(p), f(l), tall / B, roll]), soft: 0, range: 30, moon: 1, ...o }) }; };
  /* the last look at them, back on the field */
  const LAST = { field: (S, X) => CAM.field(X, S.s), behind: (S, X) => CAM.lab(X, 1, { yaw: S.yaw, keys: [[BACK, [1.5 * S.s, 1.9, -3.4], [S.C.x * 0.75, 1.0, S.C.z], 5.2, 0], [12.2, [1.1 * S.s, 1.7, -2.7], [S.C.x * 0.8, 1.0, S.C.z], 4.8, 0]], wide: S.W * 2 + 3.2, soft: 0, range: 30 }), low: (S, X) => CAM.lab(X, 1, { yaw: S.yaw, keys: [[BACK, S.pt(6.6, 3.2 * S.s, 0.35), S.pt(0, 0, 1.25), 4.3, -2 * S.s], [12.2, S.pt(6.2, 1.6 * S.s, 0.45), S.pt(0, 0, 1.2), 4.1, 0]], wide: S.W * 2 + 2.8, soft: 0, range: 30 }), above: (S, X) => CAM.lab(X, 1, { yaw: S.yaw, keys: [[BACK, S.pt(4.6, 1.2 * S.s, 6.4), S.pt(0, 0, 0.5), 5.2, 3 * S.s], [12.2, S.pt(6.2, 0.4 * S.s, 5.2), S.pt(0, 0, 0.7), 5.0, 0]], wide: S.W * 2 + 3, soft: 0, range: 30 }), pull: (S, X) => CAM.lab(X, 1, { yaw: S.yaw, keys: [[BACK, S.pt(4.6, -0.8 * S.s, 1.2), S.pt(0, 0, 1.1), 3.6, 4 * S.s], [10.6, S.pt(8.0, -1.8 * S.s, 1.9), S.pt(0, 0, 1.15), 4.9, 0], [12.2, S.pt(8.8, -2.1 * S.s, 2.0), S.pt(0, 0, 1.15), 5.0, 0]], wide: S.W * 2 + 2.6, soft: 0, range: 30 }) };
  Object.assign(FILMKIT, { pose_, say_, blow_, shot_, LAST });
}
