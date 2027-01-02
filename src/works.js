/* ------------------------------------------------------------------
   Everything the graphics card draws with has to be built for it first.
   Many things at once, in the middle of a blow, can hold the card up
   for seconds, and a browser that waits too long switches the picture
   off. So: one or two things are built at a time, in the background, and what is
   not ready yet is left out of the picture instead of being waited for.
     want(mesh, scene)   will be needed: build it when there is time (slow: after everything else)
     ready(mesh, scene)  can it be drawn now? if not, it goes to the front
     turn()              once before every picture: by then the card is done with the last one, and a question does not have to wait for it
   And nothing is ever drawn with a program the machine could not build:
   Windows browsers use a compiler of their own, and one draw with a
   failed program costs the page its whole picture. Its report is read
   first; whoever is hit gets a plain surface instead.
------------------------------------------------------------------- */
class Works {
  constructor(stage) {
    this.st = stage; this.r = stage.r; this.open = !!window.__TEST__ && !window.__GENTLE__; /* open: build at once, for the workshop */ this.fresh(); const r = this.r, was = r.renderBufferDirect; r.debug.checkShaderErrors = this.open; /* its report is read once, below (sound): every further question to the card costs a few milliseconds */
    r.renderBufferDirect = (cam, scene, geo, mat, obj, group) => { if (!this.may(scene, geo, mat, obj)) return; if (Diag.deep) Diag.draw(r, () => was.call(r, cam, scene, geo, mat, obj, group), geo, mat, obj); else was.call(r, cam, scene, geo, mat, obj, group); }; Diag.wrap(r.getContext());
  }
  fresh() { this.warmed = new Set(); this.bad = new Set(); this.heard = new WeakMap(); this.known = new Set(); this.asked = new Set(); this.now = []; this.later = []; this.slow = []; this.jobs = []; this.long = []; this.count = 0; this.whole = new Map(); }
  get left() { return this.now.length + this.later.length + this.jobs.length; }
  /* the picture's own last steps, and the light taken from the sky, are never left out */
  mine(s) { const t = this.st; return !!s && (s === t.scene || s === t.fine || s === t.mist || s === t.bent); }
  sign(m, o, g, scene, side) { // the arena has lights, the layers over it have none: that makes two different programs
    const A = g && g.attributes || {}, t = [!scene || scene === this.st.scene, m.type, side === undefined ? m.side : side, m.transparent, m.blending, m.fog, !!o.isInstancedMesh, !!o.isSkinnedMesh, !!(m.vertexColors && A.color), !!(o.morphTargetInfluences && o.morphTargetInfluences.length)]; if (m.isShaderMaterial) return t.join() + m.vertexShader + m.fragmentShader;
    return t.concat([m.flatShading, !!m.map, !!m.normalMap, !!m.roughnessMap, !!m.metalnessMap, !!m.emissiveMap, !!m.alphaMap, m.alphaTest > 0, !!m.envMap, !!o.instanceColor, !!(m.normalMap && A.tangent), m.defines ? Object.keys(m.defines).join('+') : '', m.customProgramCacheKey()]).join();
  }
  /* did the machine manage to build it? (three's own wrapper round a program) */
  sound(p) { let s = this.heard.get(p); if (s === undefined) { const gl = this.r.getContext(), t = gl.getProgramInfoLog(p.program) || ''; s = !/compilation failed[^\n]*(?:\n(?!\s*Retrying)|$)/i.test(t) && gl.getProgramParameter(p.program, gl.LINK_STATUS) !== false; /* it tries three ways; failed for good is a failure that no new try follows */ this.heard.set(p, s); if (!s) console.warn('Eight Skies: a surface could not be built here, a plain one takes its place. ' + t.slice(0, 160)); } return s; }
  done(m) { const P = this.r.properties.get(m).programs; if (!P || !P.size) return false; for (const p of P.values()) if (!p.isReady()) return false; return true; }
  may(scene, geo, mat, obj) {
    if (!this.mine(scene) || this.open) return true; const F = obj.userData.figure; if (F) { let all = this.whole.get(F); if (all === undefined) { all = true; for (const n in F) if (F[n].visible && !(this.fit(F[n], scene) & Pics.here(F[n].material))) all = false; this.whole.set(F, all); } return all; } // a figure is shown whole or not at all; asked once per picture
    return Pics.here(mat) && this.fit(obj, scene, mat, geo);
  }
  fit(obj, scene, mat = obj.material, geo = obj.geometry) {
    const p = this.r.properties.get(mat).currentProgram; if (p) { if (!p.isReady()) return false; if (this.sound(p)) return true; return this.plain(obj, mat); }
    const k = this.sign(mat, obj, geo, scene); if (this.bad.has(k)) return this.plain(obj, mat); if (this.known.has(k)) return true; this.ask(k, mat, obj, scene, true); return false;
  }
  /* the stand-in: an ordinary surface without any code of ours. It is built like everything else, so it shows a moment later */
  plain(obj, mat) { const f = mat.userData.spare; if (f && obj.material === mat) { const m = obj.material = f(obj); m.userData.stood = true; } return false; }
  ask(k, mat, obj, scene, first, slow, ahead) { // ahead: somebody is waiting for just this
    if (ahead) { const q = { k, mat, obj, scene }; let had = this.asked.has(k); this.asked.add(k); for (const L of [this.now, this.later, this.slow]) { const i = L.findIndex(x => x.k === k); if (i >= 0) { L.splice(i, 1); had = false; break; } } if (!had) this.now.unshift(q); return; }
    if (this.asked.has(k)) { if (first) for (const L of [this.later, this.slow]) { const i = L.findIndex(q => q.k === k); if (i >= 0) this.now.push(L.splice(i, 1)[0]); } return; } this.asked.add(k); (first ? this.now : slow ? this.slow : this.later).push({ k, mat, obj, scene });
  }
  want(o, scene, slow) { if (this.open) return; const k = this.sign(o.material, o, o.geometry, scene); if (!this.known.has(k)) this.ask(k, o.material, o, scene, false, slow); }
  ready(o, scene, ahead) { if (this.open) return true; const k = this.sign(o.material, o, o.geometry, scene); if (this.known.has(k)) return true; this.ask(k, o.material, o, scene, true, false, ahead); return false; }
  turn() {
    this.whole.clear(); if (this.open || this.st.lost) return; const r = this.r, st = this.st, far = r.extensions.has('KHR_parallel_shader_compile'), t = performance.now();
    /* whoever asks the machine about a program it is still working on stands still until it is done, and every other page of the browser with them. So nobody asks before it says so itself. What takes very long (a slow machine, several games at once) makes room for the others and is looked at again and again; until then it is missing in the picture */
    const over = J => { const P = r.properties.get(J.mat).programs; if (P) { if ([...P.values()].some(p => !this.sound(p))) this.bad.add(J.k); else for (const p of P.values()) { try { p.getUniforms(); p.getAttributes(); } catch (e) { /* asked again when it is drawn */ } } } this.known.add(J.k); if (J.two) J.two.forEach(k => this.known.add(k)); this.count++; Diag.news.push('done ' + J.name); const d = t - J.at; if (d > 500) Diag.say(`built ${J.name}`, d); };
    let one = false; /* one with every picture is enough, unless the curtain is down */
    this.jobs = this.jobs.filter(J => { J.n++; if ((!one || curtain()) && (J.none || (this.done(J.mat) && (far || J.n > (curtain() ? 1 : 3))))) { one = true; over(J); return false; } if (t - J.at > 15000) { this.long.push(J); return false; } return true; });
    if (this.long.length) this.long = this.long.filter(J => { if (!this.done(J.mat)) return true; over(J); return false; });
    while (this.jobs.length < (far ? 2 : 1) && this.long.length < 5) {
      const q = this.now.shift() || this.later.shift() || this.slow.shift(); if (!q) return; const M_ = q.mat, J = { k: q.k, mat: q.mat, two: M_.transparent && M_.side === THREE.DoubleSide && !M_.forceSinglePass ? [0, 1].map(k => this.sign(M_, q.obj, q.obj.geometry, q.scene, k)) : null, /* drawn twice, the back first: both are built in one go */ n: 0, at: performance.now(), name: `${q.mat.name || q.obj.name || q.mat.type} ${(q.mat.fragmentShader || '').length}/${(q.mat.vertexShader || '').length}` }, was = r.getRenderTarget(), P = st.post; this.jobs.push(J); Diag.news.push('begun ' + J.name);
      try { r.setRenderTarget(st.quality.post && P && q.mat !== P.show ? P.main : null); r.compile(q.obj, st.cam, q.scene); } catch (e) { J.none = true; /* it is built when it is drawn, then */ } r.setRenderTarget(was); { const d = performance.now() - J.at; if (d > 60) Diag.say('handed over ' + J.name, d); }
    }
  }
}
