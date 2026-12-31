/* Realistic fighters: loading, materials, skeleton, motion. Shared by the forge viewer and the game. */
/* fetching with honest progress: sizes are filled in by the build */
const Load = {
  sizes: {}, got: 0, need: 0, on: null,
  plan(files, on) { this.got = 0; this.need = files.reduce((s, f) => s + (this.sizes[f] || 1e5), 0) || 1; this.on = on; }, // what the bar should count
  add(n) { this.got += n; if (this.on) this.on(Math.min(1, this.got / this.need)); },
  async json(base, f) {
    const r = await fetch(base + f); if (!r.ok) throw new Error('missing ' + f); if (!r.body || !r.body.getReader) { const j = await r.json(); this.add(this.sizes[f] || 0); return j; }
    const rd = r.body.getReader(), parts = []; let n = 0; for (;;) { const { done, value } = await rd.read(); if (done) break; parts.push(value); n += value.length; this.add(value.length); } const all = new Uint8Array(n); let o = 0; for (const p of parts) { all.set(p, o); o += p.length; } return JSON.parse(new TextDecoder().decode(all));
  },
  async image(base, f) { const i = await Rig3D.image(base + f); this.add(this.sizes[f] || 0); return i; },
};
/* the curtain is down: nobody is watching, work may take its time */
const curtain = () => { const e = document.getElementById('load'); return !!e && !e.hidden; };
/* Long sums in small bites, one after every picture: nobody should notice that somebody is being unpacked while they play. */
const Bite = {
  at: 0, L: [], rush: 0, size: 4, // rush: somebody is waiting for it. size: about a quarter of the time a picture takes here, at least 4 ms
  due() { return !Pics.sync && performance.now() - this.at > (curtain() ? 40 : this.rush ? this.size * 2.5 : this.size); },
  rest() { return new Promise(r => { this.L.push(r); if (this.L.length === 1) this.next(); }); },
  next() { let done = false; const t0 = performance.now(), go = () => { if (done) return; done = true; const n = performance.now(); this.size = Math.max(4, Math.min(240, (n - t0) * 0.27)); this.at = n; const r = this.L.shift(); if (this.L.length) this.next(); r(); }; if (document.hidden || curtain()) { setTimeout(go, 0); return; } const look = () => { if (done) return; if (!this.rush && (this.hold() || performance.now() - this.at < 10)) { requestAnimationFrame(look); return; } setTimeout(go, 0); }; requestAnimationFrame(look); setTimeout(() => { if (!this.hold()) go(); }, 1500); },
  hold: () => false, // set by the game: true while a move, a film or an opening plays, and nothing else should happen then
};
/* Pictures. Left alone, a browser unpacks a picture at the moment it goes to the graphics card, on the very thread that draws the game: 40 to 160 ms each,
   and everything stands still. So they are unpacked ahead, on a thread of their own, and handed over one with every frame.
     make(base, file, how)  a texture that is still empty; only its file is fetched
     send(t)                unpack it and put it on the card
     need(material, list)   what is drawn with this material waits for these pictures
     here(material)         are they all on the card? those that are not are sent for
     drop(t)                off the card again; the file stays
     again()                after the 3D picture was lost: everything that was there goes back */
const Pics = {
  r: null, sync: !!window.__TEST__ && !window.__GENTLE__ /* the workshop does it the simple way */, all: new Set(), wait: [], q: [], out: 0, age: 0, at: 0, of: new WeakMap(),
  /* older Safari and Firefox cannot unpack a picture upside down */
  able: typeof createImageBitmap === 'function' && (() => { const u = navigator.userAgent, m = /Version\/(\d+)[\d.]* .*Safari/.exec(u), i = /iP(?:hone|ad|od).* OS (\d+)_/.exec(u), f = /Firefox\/(\d+)/.exec(u); return !(m && !/Chrom/.test(u) && +m[1] < 17) && !(i && +i[1] < 17) && !(f && +f[1] < 98); })(),
  async make(base, f, { flip = false, srgb = false, red = false, aniso = 4, mips = true } = {}) {
    const t = new THREE.Texture(); t.flipY = flip; t.anisotropy = aniso; t.colorSpace = srgb ? 'srgb' : ''; if (red) t.format = THREE.RedFormat; if (!mips) { t.generateMipmaps = false; t.minFilter = THREE.LinearFilter; }
    const p = t.userData.pic = { f, on: false, way: null, n: 0, blob: null }; if (!this.sync && this.able) { try { const r = await fetch(base + f); if (r.ok) p.blob = await r.blob(); } catch (e) { /* then the simple way */ } }
    if (!p.blob) { t.image = await Rig3D.image(base + f); t.needsUpdate = true; p.on = true; } else this.all.add(t); Load.add(Load.sizes[f] || 0); return t;
  },
  send(t) { const p = t && t.userData.pic; if (!p || p.on || !p.blob) return Promise.resolve(t); if (p.way) return p.way; const n = ++p.n; return (p.way = new Promise(ok => { this.wait.push({ t, p, n, ok }); this.more(); })); },
  more() { while (this.out < 4 && this.wait.length) { const J = this.wait.shift(); if (J.p.n !== J.n) { J.ok(J.t); continue; } this.out++; this.unpack(J.p.blob, J.t.flipY).then(b => { J.b = b; this.q.push(J); this.next(); }, e => { this.out--; J.p.way = null; console.warn('picture ' + J.p.f, e); J.ok(J.t); this.more(); }); } },
  async unpack(blob, flip) { const o = { premultiplyAlpha: 'none', colorSpaceConversion: 'none' }; if (flip) o.imageOrientation = 'flipY'; try { return await createImageBitmap(blob, o); } catch (e) { const u = URL.createObjectURL(blob); try { return await Rig3D.image(u); } finally { URL.revokeObjectURL(u); } } },
  next() { if (this.due || !this.q.length) return; this.due = true; let done = false; const go = () => { if (done) return; done = true; this.due = false; this.turn(); this.next(); }; if (document.hidden) { setTimeout(go, 20); return; } const look = () => { if (done) return; if (!curtain() && performance.now() - this.at < 10) requestAnimationFrame(look); else go(); }; requestAnimationFrame(look); setTimeout(go, 250); },
  /* has the card really caught up with everything it was given? */
  async settled(most = 2.5) { if (this.sync || !this.r) return; const gl = this.r.getContext(); if (gl.isContextLost() || !gl.fenceSync) return; const f = gl.fenceSync(gl.SYNC_GPU_COMMANDS_COMPLETE, 0), t0 = performance.now(); gl.flush(); while (performance.now() - t0 < most * 1000 && !gl.isContextLost() && gl.getSyncParameter(f, gl.SYNC_STATUS) !== gl.SIGNALED) await new Promise(r => setTimeout(r, 12)); gl.deleteSync(f); const d = performance.now() - t0; if (d > 60) Diag.say('waited for the card', d); },
  /* the next strip of a picture; true when all of it is there. Nothing here waits for the card */
  strip(J) {
    const r = this.r, gl = r.getContext(), { t, b } = J, w = b.width, h = b.height, red = t.format === THREE.RedFormat, form = red ? gl.RED : gl.RGBA;
    if (!J.tex || J.age !== this.age) {
      J.age = this.age; J.y = 0; J.tex = gl.createTexture(); r.state.bindTexture(gl.TEXTURE_2D, J.tex, gl.TEXTURE0); const mips = t.generateMipmaps, set = (k, v) => gl.texParameteri(gl.TEXTURE_2D, k, v), wrap = v => (v === THREE.RepeatWrapping ? gl.REPEAT : gl.CLAMP_TO_EDGE); set(gl.TEXTURE_WRAP_S, wrap(t.wrapS)); set(gl.TEXTURE_WRAP_T, wrap(t.wrapT)); set(gl.TEXTURE_MAG_FILTER, gl.LINEAR); set(gl.TEXTURE_MIN_FILTER, mips ? gl.LINEAR_MIPMAP_LINEAR : gl.LINEAR);
      const X = r.extensions.get('EXT_texture_filter_anisotropic'); if (X && t.anisotropy > 1) gl.texParameterf(gl.TEXTURE_2D, X.TEXTURE_MAX_ANISOTROPY_EXT, Math.min(t.anisotropy, r.capabilities.getMaxAnisotropy())); gl.texStorage2D(gl.TEXTURE_2D, mips ? Math.floor(Math.log2(Math.max(w, h))) + 1 : 1, red ? gl.R8 : t.colorSpace === 'srgb' ? gl.SRGB8_ALPHA8 : gl.RGBA8, w, h);
    } else r.state.bindTexture(gl.TEXTURE_2D, J.tex, gl.TEXTURE0);
    const n = Math.min(h - J.y, Math.max(16, Math.round((1 << 19) / w))); gl.pixelStorei(gl.UNPACK_SKIP_ROWS, J.y); gl.texSubImage2D(gl.TEXTURE_2D, 0, 0, J.y, w, n, form, gl.UNSIGNED_BYTE, b); gl.pixelStorei(gl.UNPACK_SKIP_ROWS, 0); J.y += n; if (J.y < h) return false;
    if (t.generateMipmaps) gl.generateMipmap(gl.TEXTURE_2D); r.properties.get(t).__webglTexture = J.tex; r.info.memory.textures++; return true;
  },
  turn() {
    const r = this.r; this.at = performance.now(); if (r.getContext().isContextLost()) return; const t0 = this.at, most = curtain() ? 30 : Math.max(2.5, Math.min(120, (t0 - (this.was || t0)) * 0.18)); this.was = t0;
    do {
      const J = this.q[0], { t, p, b, ok } = J, w = b.width, h = b.height; if (p.n === J.n) { if (b.close) { if (!this.strip(J)) continue; } else { t.image = b; t.needsUpdate = true; r.initTexture(t); } t.version = 0; /* it is there, and nobody looks for its file again */ t.image = { width: w, height: h }; p.on = true; p.way = null; } else if (J.tex) r.getContext().deleteTexture(J.tex);
      this.q.shift(); this.out--; if (b.close) b.close(); Diag.news.push('picture ' + p.f); ok(t);
    } while (this.q.length && performance.now() - t0 < most); if (!this.q.length) this.was = 0; r.state.unbindTexture(); const d = performance.now() - t0; if (d > 25) Diag.say('pictures handed over', d); this.more();
  },
  need(m, L) { L = L.filter(t => t && t.userData.pic); if (L.length) this.of.set(m, L); return m; },
  here(m) { const L = this.of.get(m); if (!L) return true; let ok = true; for (const t of L) if (!t.userData.pic.on) { this.send(t); ok = false; } return ok; },
  drop(t) { const p = t && t.userData.pic; if (p && p.blob) { p.n++; p.way = null; if (!p.on) return; p.on = false; const P = this.r.properties, x = P.get(t).__webglTexture; if (x) { this.r.getContext().deleteTexture(x); this.r.info.memory.textures--; } P.remove(t); } if (t) t.dispose(); },
  async again() { this.age++; const L = [...this.all].filter(t => t.userData.pic.on); for (const t of L) { t.userData.pic.on = false; this.r.properties.remove(t); t.dispose(); } this.next(); await Promise.all(L.map(t => this.send(t))); },
};
const Rig3D = (() => {
  // smoothed edges can read colours from just outside a triangle: keep every pixel in a sane range
  THREE.ShaderChunk.opaque_fragment = 'outgoingLight = dot(outgoingLight, vec3(1.)) < 1e5 ? clamp(outgoingLight, vec3(0.), vec3(60.)) : vec3(.04);\n' + THREE.ShaderChunk.opaque_fragment;
  const T = THREE, bytes = s => { const b = atob(s), u = new Uint8Array(b.length); for (let i = 0; i < b.length; i++) u[i] = b.charCodeAt(i); return u.buffer; };
  const bigBytes = async s => { if (Uint8Array.fromBase64) return Uint8Array.fromBase64(s); const N = 1 << 18, L = [], u = new Uint8Array(Math.ceil(s.length / 4) * 3); let n = 0; for (let i = 0; i < s.length; i += N) { const b = atob(s.slice(i, i + N)); for (let k = 0; k < b.length; k++) u[n++] = b.charCodeAt(k); if (Bite.due()) await Bite.rest(); } return u.subarray(0, n); };
  /* A packed file keeps all its columns in one squeezed block. Each column is stored as folded steps from the value before it, low bytes first. */
  async function inflate(u) {
    try { const s = new Blob([u]).stream().pipeThrough(new DecompressionStream('deflate')); return new Uint8Array(await new Response(s).arrayBuffer()); } catch (e) { return slowInflate(u); }
  }
  function slowInflate(src) { // for browsers without the built-in one
    let i = 2, bb = 0, bn = 0, o = new Uint8Array(src.length * 4), n = 0; const need = k => { if (n + k > o.length) { const q = new Uint8Array(Math.max(o.length * 2, n + k)); q.set(o.subarray(0, n)); o = q; } }, bits = k => { while (bn < k) { bb |= src[i++] << bn; bn += 8; } const v = bb & ((1 << k) - 1); bb >>>= k; bn -= k; return v; };
    const tree = L => { const c = new Uint16Array(16), s = new Uint16Array(L.length), f = new Uint16Array(16); for (const l of L) c[l]++; c[0] = 0; for (let k = 1; k < 16; k++) f[k] = f[k - 1] + c[k - 1]; for (let k = 0; k < L.length; k++) if (L[k]) s[f[L[k]]++] = k; return { c, s }; }, read = t => { let code = 0, first = 0, at = 0; for (let k = 1; k < 16; k++) { code |= bits(1); const m = t.c[k]; if (code - m < first) return t.s[at + code - first]; at += m; first = (first + m) << 1; code <<= 1; } throw new Error('packed file'); };
    const LB = [3, 4, 5, 6, 7, 8, 9, 10, 11, 13, 15, 17, 19, 23, 27, 31, 35, 43, 51, 59, 67, 83, 99, 115, 131, 163, 195, 227, 258], LX = [0, 0, 0, 0, 0, 0, 0, 0, 1, 1, 1, 1, 2, 2, 2, 2, 3, 3, 3, 3, 4, 4, 4, 4, 5, 5, 5, 5, 0], DB = [1, 2, 3, 4, 5, 7, 9, 13, 17, 25, 33, 49, 65, 97, 129, 193, 257, 385, 513, 769, 1025, 1537, 2049, 3073, 4097, 6145, 8193, 12289, 16385, 24577], DX = [0, 0, 0, 0, 1, 1, 2, 2, 3, 3, 4, 4, 5, 5, 6, 6, 7, 7, 8, 8, 9, 9, 10, 10, 11, 11, 12, 12, 13, 13];
    for (let last = 0; !last;) { last = bits(1); const type = bits(2); if (!type) { bb = bn = 0; const l = src[i] | src[i + 1] << 8; i += 4; need(l); o.set(src.subarray(i, i + l), n); n += l; i += l; continue; } let lt, dt; if (type === 1) { lt = tree(Array.from({ length: 288 }, (_, k) => k < 144 ? 8 : k < 256 ? 9 : k < 280 ? 7 : 8)); dt = tree(new Array(30).fill(5)); } else { const a = bits(5) + 257, b = bits(5) + 1, c = bits(4) + 4, cl = new Array(19).fill(0), ord = [16, 17, 18, 0, 8, 7, 9, 6, 10, 5, 11, 4, 12, 3, 13, 2, 14, 1, 15]; for (let k = 0; k < c; k++) cl[ord[k]] = bits(3); const ct = tree(cl), L = []; while (L.length < a + b) { const s = read(ct); if (s < 16) L.push(s); else { const v = s === 16 ? L[L.length - 1] : 0; let r = s === 16 ? 3 + bits(2) : s === 17 ? 3 + bits(3) : 11 + bits(7); while (r--) L.push(v); } } lt = tree(L.slice(0, a)); dt = tree(L.slice(a)); }
      for (;;) { const s = read(lt); if (s < 256) { need(1); o[n++] = s; } else if (s === 256) break; else { const l = LB[s - 257] + bits(LX[s - 257]), d = read(dt), q = DB[d] + bits(DX[d]); need(l); for (let k = 0; k < l; k++, n++) o[n] = o[n - q]; } } }
    return o.subarray(0, n);
  }
  async function unpack(j) { // every [start, count, bytes, stride, stepped] becomes the numbers it stands for
    if (!j.z) return j; if (Bite.due()) await Bite.rest(); const Z = await inflate(await bigBytes(j.z)); delete j.z; Bite.at = Bite.at || performance.now(); if (Bite.due()) await Bite.rest(); const open = ([at, n, w, st, step]) => { const o = new Uint8Array(n * w), m = n / st; for (let b = 0; b < w; b++) for (let c = 0; c < st; c++) { let q = at + (b * st + c) * m, p = c * w + b; for (let k = 0; k < m; k++, p += st * w) o[p] = Z[q++]; } if (step) { const U = w === 1 ? o : w === 2 ? new Uint16Array(o.buffer) : new Uint32Array(o.buffer); for (let k = 0; k < n; k++) { const v = U[k]; U[k] = ((v >>> 1) ^ -(v & 1)) + (k < st ? 0 : U[k - st]); } } return o.buffer; };
    const isCol = v => Array.isArray(v) && v.length === 5 && v.every(Number.isInteger), cols = [], walk = o => { for (const k in o) { const v = o[k]; if (k === 'bones' || k === 'chains' || k === 'info' || k === 'anim' || k === 'src' || k === 'h') continue; if (isCol(v)) cols.push([o, k, v]); else if (v && typeof v === 'object' && !(v instanceof ArrayBuffer)) walk(v); } };
    walk(j); for (const [o, k, v] of cols) { o[k] = open(v); if (Bite.due()) await Bite.rest(); } for (const d of [...Object.values(j), ...Object.values(j.parts || {})]) { if (!d || !d.hw) continue; const q = new Uint32Array(d.idx), I = d.n > 65535 ? new Uint32Array(q.length) : new Uint16Array(q.length); let h = 0; for (let i = 0; i < q.length; i++) { const v = h - q[i]; I[i] = v; if (!q[i]) h++; } d.idx = I.buffer; if (Bite.due()) await Bite.rest(); } return j;
  }
  const arr = (s, A) => new A(typeof s === 'string' ? bytes(s) : s);
  /* packed columns: normals and tangents as 3 bytes, surface values as numbers into a short list */
  const three = s => { const q = arr(s, Int8Array), n = q.length / 3, o = new Int8Array(n * 4); for (let i = 0; i < n; i++) { o[i * 4] = q[i * 3]; o[i * 4 + 1] = q[i * 3 + 1]; o[i * 4 + 2] = q[i * 3 + 2]; } return o; };
  const listed = (pal, ix) => { const p = arr(pal, Uint8Array), q = arr(ix, Uint8Array), o = new Uint8Array(q.length * 4); for (let i = 0; i < q.length; i++) { const k = q[i] * 4; o[i * 4] = p[k]; o[i * 4 + 1] = p[k + 1]; o[i * 4 + 2] = p[k + 2]; o[i * 4 + 3] = p[k + 3]; } return o; };
  const column = (d, k) => k === 'mat' ? (d.pal ? listed(d.pal, d.mi) : d.mat && arr(d.mat, Uint8Array)) : d[k + '3'] ? three(d[k + '3']) : d[k] && arr(d[k], Int8Array);
  const shared = { det: null, hair: null, sun: { value: new T.Vector3(0.4, 0.7, 0.5) }, sunC: { value: new T.Color(1, 1, 1) }, time: { value: 0 }, env: { value: 1 }, low: false };
  const image = src => new Promise((ok, no) => { const i = new Image(); i.onload = () => ok(i); i.onerror = () => no(new Error('picture ' + src.slice(0, 40))); i.src = src; });
  async function common(detail, hair) {
    if (shared.det) return;
    const [d, h] = await Promise.all([image(detail), image(hair)]), n = 256, L = d.height / d.width | 0, c = document.createElement('canvas'); c.width = n; c.height = n * L; const g = c.getContext('2d', { willReadFrequently: true }); g.drawImage(d, 0, 0, n, n * L);
    const t = new T.DataArrayTexture(new Uint8Array(g.getImageData(0, 0, n, n * L).data.buffer), n, n, L); t.wrapS = t.wrapT = T.RepeatWrapping; t.minFilter = T.LinearMipmapLinearFilter; t.magFilter = T.LinearFilter; t.generateMipmaps = true; t.anisotropy = 4; t.needsUpdate = true; shared.det = { value: t };
    const q = new T.Texture(h); q.flipY = false; q.minFilter = T.LinearMipmapLinearFilter; q.generateMipmaps = true; q.anisotropy = 4; q.needsUpdate = true; shared.hair = { value: q };
  }
  /* the pictures of a fighter's clothes: colour in one; the other holds four grey ones side by side: bend x, bend y, roughness, shade */
  const picture = (i, srgb) => { const t = new T.Texture(i); t.flipY = false; t.anisotropy = 4; if (srgb) t.colorSpace = 'srgb'; else { t.format = T.RedFormat; t.colorSpace = ''; } t.needsUpdate = true; return t; };
  const SHEET = `uniform sampler2D tCol, tPan; varying vec2 vGU; float gAO;
  vec4 panel(vec2 u) { vec2 h = u * .5; return vec4(texture2D(tPan, h).r, texture2D(tPan, h + vec2(.5, 0.)).r, texture2D(tPan, h + vec2(0., .5)).r, texture2D(tPan, h + .5).r); }
  // the folds and seams: the picture says how far the surface leans along its own two directions
  vec3 lean(vec3 N, vec2 t) { vec3 a = dFdx(vRP), b = dFdy(vRP); vec2 s = dFdx(vGU), u = dFdy(vGU); float d = s.x * u.y - u.x * s.y; d = d < 0. ? -1. : 1.; vec3 U = (a * u.y - b * s.y) * d, W = (b * s.x - a * u.x) * d; U -= N * dot(U, N); float l = dot(U, U); if (l < 1e-16) return N; U *= inversesqrt(l); vec3 B = cross(N, U); B *= dot(B, W) < 0. ? -1. : 1.; t = (t * 255. - 127.5) / 127.5; return normalize(U * t.x + B * t.y + N * sqrt(max(.04, 1. - dot(t, t)))); }`;
  const VHEAD = `
#ifdef PLAIN
 uniform vec4 uMat; uniform vec3 uCol; uniform float uUnit;
 #define mat uMat
#else
 attribute vec4 mat;
#endif
 varying vec3 vRP, vRN; varying mat3 vB; varying vec4 vC; varying vec4 vM; flat varying float vD; uniform vec4 uWep;`;
  const VBODY = `vRP = position; vRN = normal;
  #ifdef PLAIN
   vRP *= uUnit;
  #endif
  vM = vec4(mat.xy, mat.w, 0.); vD = floor(mat.z * 255. + .5);
  #ifdef USE_SKINNING
   { vec4 wq = step(abs(vec4(skinIndex.x) - uWep), vec4(.5)); vM.w = max(max(wq.x, wq.y), max(wq.z, wq.w)) * smoothstep(.45, .8, skinWeight.x); } // the parts that can be charged: weapon, gauntlets, boots or glass
   vB = normalMatrix * mat3(skinMatrix);
  #elif defined(USE_INSTANCING)
   vB = normalMatrix * mat3(instanceMatrix); vB[0] = normalize(vB[0]); vB[1] = normalize(vB[1]); vB[2] = normalize(vB[2]); vRP += instanceMatrix[3].xyz * 0. + vec3(float(gl_InstanceID) * 3.7);
  #else
   vB = normalMatrix;
  #endif`;
  /* melt() cuts holes. The compiler Windows browsers use (fxc) loses the variables of whatever follows such a call IN THE SAME EXPRESSION ("invalid access of unbound variable"), and drawing
     with a program it could not build costs the page its whole 3D picture. So: a function that can discard always gets a statement of its own */
  const DET = `uniform float uEnv; uniform highp sampler2DArray tDet; uniform vec3 uSun, uSunC, uFlash; uniform float uTime, uGlow, uFade, uClay, uHeat; uniform vec3 uEdge; uniform vec4 uAura; varying vec3 vRP, vRN; varying mat3 vB; varying vec4 vC; varying vec4 vM; flat varying float vD;
  const float DS[10] = float[10](9., 34., 30., 26., 23., 8., 5.5, 11., 4.5, 46.); const float DN[10] = float[10](.35, .8, .8, 1.1, .75, .5, .34, .8, 1.15, .42); const float DA[10] = float[10](.05, .16, .2, .3, .22, .12, .17, .22, .5, .05); const float DR[10] = float[10](.12, .08, .08, .1, .22, .22, .16, .06, .1, .12);
  vec4 detail(vec3 N) { int k = int(vD); float s = DS[k]; vec3 p = vRP * s, w = pow(abs(N), vec3(5.)); w /= w.x + w.y + w.z; vec3 a = texture(tDet, vec3(p.zy, vD)).xyz, b = texture(tDet, vec3(p.xz, vD)).xyz, c = texture(tDet, vec3(p.xy, vD)).xyz; vec3 n = vec3(0., a.y - .5, a.x - .5) * w.x + vec3(b.x - .5, 0., b.y - .5) * w.y + vec3(c.x - .5, c.y - .5, 0.) * w.z; return vec4(n * 2. * DN[k], a.z * w.x + b.z * w.y + c.z * w.z - .5); }
  vec3 lin(vec3 c) { return pow(c, vec3(2.2)); }
  // clay: every colour becomes a tone of one lump, fingermarks and all; fresh from the fire it still glows
  vec3 clay(vec3 b) { float l = sqrt(clamp(dot(b, vec3(.3, .55, .15)), 0., 1.)), n = texture(tDet, vec3(vRP.xy * 3.1 + vRP.z, 4.)).z; return mix(vec3(.17, .065, .035), vec3(.46, .20, .11), clamp(l * 1.15 + .12, 0., 1.)) * (.72 + .56 * n); }
  vec3 fired() { if (uHeat <= 0.) return vec3(0.); float n = texture(tDet, vec3(vRP.xy * 1.3 + vRP.z, 7.)).z; return vec3(3.4, .80, .14) * uHeat * uHeat * smoothstep(.25, .85, n + .35 * uHeat); }
  vec3 melt() { if (uFade <= 0.) return vec3(0.); float n = texture(tDet, vec3(vRP.xy * 1.7 + vRP.z, 7.)).z * .5 + texture(tDet, vec3(vRP.zy * 4.3, 7.)).z * .5; float e = n + (vRP.y - .9) * -.12 - uFade; if (e < 0.) discard; return uEdge * smoothstep(.07, 0., e); }
  // power runs through a weapon: it spreads over the surface, creeps along it and gathers at the outline
  vec3 aura(vec3 N, vec3 E) { float k = uAura.a * vM.w; if (k < .004) return vec3(0.); vec3 w = abs(vRN); bool side = w.x > w.z; vec2 q = side ? vRP.zy : vRP.xy; float d = side ? vRP.x : vRP.z; /* seen from the front, whichever way it faces: flat things get no stripes */ float n = texture(tDet, vec3(q * .52 + vec2(d, -uTime * .16), 7.)).z, m = texture(tDet, vec3(q * 1.15 + vec2(uTime * .08 + d, -uTime * .30), 7.)).z, f = pow(1. - clamp(dot(N, E), 0., 1.), 2.2), v = n * .7 + m * .5 + .12, s = smoothstep(.92 - k, 1.36 - k, v); return uAura.rgb * s * (.10 + 1.7 * f + 1.1 * smoothstep(.46, .82, n * .5 + m * .5) + .30 * smoothstep(.16, .0, abs(v - 1.06 + k))); }`;
  /* where a surface bends within a single point of the picture, its shine is spread out: no glints that come and go */
  const EASE = '{ vec3 nx = dFdx(normal), ny = dFdy(normal); roughnessFactor = pow(clamp(pow(roughnessFactor, 4.) + min(.5 * (dot(nx, nx) + dot(ny, ny)), .18), 0., 1.), .25); }';
  /* cloth, leather, metal, wood: everything that is painted per vertex */
  function gearMaterial(u, maps, plain) { if (!u.uFade) u.uFade = { value: 0 }; if (!u.uEdge) u.uEdge = { value: new T.Vector3(6, 2.6, .8) }; if (!u.uAura) { u.uAura = { value: new T.Vector4(0, 0, 0, 0) }; u.uWep = { value: new T.Vector4(-9, -9, -9, -9) }; } if (!u.uClay) { u.uClay = { value: 0 }; u.uHeat = { value: 0 }; }
    const m = new T.MeshStandardMaterial({ side: T.DoubleSide }); m.userData.spare = o => { const g = o.geometry; if (g.attributes.col && !g.attributes.color) g.setAttribute('color', g.attributes.col); return new T.MeshStandardMaterial({ side: T.DoubleSide, map: maps ? maps.c : null, color: plain ? new T.Color(...plain.uCol.value.toArray()) : 0xffffff, vertexColors: !maps && !plain, roughness: .8 }); }; if (maps) m.defines = { ...m.defines, SHEETS: 1 }; if (plain) m.defines = { ...m.defines, PLAIN: 1 };
    m.onBeforeCompile = s => {
      Object.assign(s.uniforms, u, { tDet: shared.det, uSun: shared.sun, uSunC: shared.sunC, uTime: shared.time, uEnv: shared.env }); if (maps) { s.uniforms.tCol = { value: maps.c }; s.uniforms.tPan = { value: maps.n }; } if (plain) Object.assign(s.uniforms, plain);
      s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\n' + VHEAD + '\n#ifdef SHEETS\n varying vec2 vGU;\n#elif !defined(PLAIN)\n attribute vec4 col;\n#endif').replace('#include <skinnormal_vertex>', '#include <skinnormal_vertex>\n' + VBODY + '\n#ifdef SHEETS\n vGU = uv; vC = vec4(1.);\n#elif defined(PLAIN)\n vC = vec4(uCol, 1.);\n#else\n vC = col;\n#endif');
      s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\n' + DET + '\n#ifdef SHEETS\n' + SHEET + '\n#endif')
        .replace('#include <color_fragment>', 'vec3 rN = normalize(vRN + 1e-5); float gR = vM.x, gA = clamp(vC.a, 0., 1.);\n#ifdef SHEETS\n vec4 gP = panel(vGU); rN = lean(rN, gP.xy); gR = gP.z; gA = gP.w; vec3 base = texture2D(tCol, vGU).rgb;\n#else\n vec3 base = lin(clamp(vC.rgb, 0., 1.));\n#endif\n vec4 dt = detail(rN); int dk = int(vD); \n#ifdef USE_COLOR\n base *= vColor;\n#endif\n if (uClay > .5) base = clay(base); diffuseColor.rgb = base * (1. + dt.w * DA[dk] * 2.2);')
        .replace('#include <roughnessmap_fragment>', 'float roughnessFactor = clamp(mix(gR, .80, uClay) + dt.w * DR[dk], .05, 1.);').replace('#include <metalnessmap_fragment>', 'float metalnessFactor = clamp(vM.y, 0., 1.) * (1. - uClay);')
        .replace('#include <normal_fragment_maps>', 'normal = normalize(vB * normalize(rN + dt.xyz)) * faceDirection; ' + EASE)
        .replace('#include <emissivemap_fragment>', 'vec3 eA = melt(); vec3 eB = fired(); vec3 eC = aura(normal, normalize(vViewPosition)); totalEmissiveRadiance = base * vM.z * uGlow * 5. * (1. - uClay) + uFlash + eA + eB + eC;')
        .replace('#include <aomap_fragment>', `float ao = gA; { float own = smoothstep(.04, .25, vM.z); reflectedLight.directDiffuse *= 1. - own; reflectedLight.directSpecular *= 1. - own; } /* what shines by itself needs no sun, and thin glass throws no streaks on itself */ reflectedLight.indirectDiffuse *= uEnv; reflectedLight.indirectSpecular *= uEnv; reflectedLight.indirectDiffuse *= ao; reflectedLight.indirectSpecular *= ao * ao; reflectedLight.directDiffuse *= mix(1., ao, .45); reflectedLight.directSpecular *= ao;
          { float nv = clamp(dot(normal, normalize(vViewPosition)), 0., 1.), cl = step(.5, vD) * step(vD, 3.5) + step(6.5, vD) * step(vD, 7.5); reflectedLight.indirectDiffuse += base * pow(1. - nv, 3.) * .5 * cl * ao * (.35 + .65 * uSunC); }`);
    };
    return m;
  }
  /* the same surfaces for things that are not worn: bark, stone, clay, brass. unit: metres for each step of the shape */
  function surface(c, { r = .8, m = 0, det = 8, e = 0, unit = 1, flat = false } = {}) { const q = new T.Color(c).convertLinearToSRGB(), t = gearMaterial({ uFlash: { value: new T.Color(0, 0, 0) }, uGlow: { value: 1 } }, null, { uMat: { value: new T.Vector4(r, m, det / 255, e) }, uCol: { value: new T.Vector3(q.r, q.g, q.b) }, uUnit: { value: unit } }); t.flatShading = flat; return t; }
  /* skin: light sinks in and comes out red, two layers of shine, pores and creases from the picture; also eyes, teeth and the inside of the mouth */
  const SKINLIT = `vec3 gSoft; float gSk, gRg;
  void RE_Direct_Physical(const in IncidentLight L, const in vec3 P, const in vec3 N, const in vec3 E, const in vec3 cc, const in PhysicalMaterial m, inout ReflectedLight o) {
   float a = dot(N, L.direction), s = dot(gSoft, L.direction); vec3 k = mix(vec3(a), vec3(s), vec3(.90, .52, .38) * gSk), w = vec3(.30, .085, .04) * gSk; k = clamp((k + w) / (1. + w), 0., 1.); k *= mix(vec3(1.), .55 + .45 * k, gSk * .6);
   o.directDiffuse += k * L.color * BRDF_Lambert(m.diffuseColor); vec3 q = saturate(a) * L.color; PhysicalMaterial m2 = m; m2.roughness = max(.06, m.roughness * .52); o.directSpecular += q * mix(BRDF_GGX(L.direction, E, N, m), BRDF_GGX(L.direction, E, N, m2), .17 * gSk) * mix(1., .66, gSk);
  }`;
  function skinMaterial(u, map, sheet) {
    const m = new T.MeshStandardMaterial({ map }); m.userData.spare = () => new T.MeshStandardMaterial({ map, roughness: .6 });
    m.onBeforeCompile = s => {
      Object.assign(s.uniforms, u, { tDet: shared.det, tPan: { value: sheet }, uSun: shared.sun, uSunC: shared.sunC, uTime: shared.time, uEnv: shared.env }); const PH = T.ShaderChunk.lights_physical_pars_fragment, a = PH.indexOf('void RE_Direct_Physical('), b = PH.indexOf('void RE_IndirectDiffuse_Physical(');
      s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\n' + VHEAD + 'varying vec2 vGU;').replace('#include <skinnormal_vertex>', '#include <skinnormal_vertex>\n' + VBODY + '\n vC = vec4(1.); vGU = vec2(uv.x, 1. - uv.y);');
      s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\n' + DET + SHEET.replace('uniform sampler2D tCol, tPan;', 'uniform sampler2D tPan;')).replace('#include <lights_physical_pars_fragment>', PH.slice(0, a) + SKINLIT + '\n' + PH.slice(b))
        .replace('#include <color_fragment>', `vec3 rG = normalize(vRN + 1e-5), rN = rG; float lit = 1., eyeK = (1. - vM.y) * step(vM.z, .05); vec4 gP = panel(vGU); gSk = vM.y; if (gSk > .5) rN = lean(rG, gP.xy); vec4 dt = detail(rN) * vM.y; float gA = mix(1., gP.w, vM.y);
          if (vM.z > .05) { float q = vM.z < .38 ? vM.z - .10 : vM.z < .70 ? vM.z - .44 : vM.z - .76; lit = 1. - clamp(q / .22, 0., 1.); diffuseColor.rgb = vM.z < .38 ? vec3(.78, .71, .58) : vM.z < .70 ? vec3(.40, .10, .09) : mix(vec3(.10, .015, .012), vec3(.42, .12, .10), smoothstep(.55, 1., lit)); diffuseColor.rgb *= lit; } // inside the mouth: teeth, gums and tongue, throat
          if (uClay > .5) diffuseColor.rgb = clay(diffuseColor.rgb);
          vec3 base = diffuseColor.rgb;`)
        .replace('#include <roughnessmap_fragment>', 'float roughnessFactor = clamp(mix(mix(vM.x, gP.z + dt.w * .22, vM.y), .82, uClay), .04, 1.);').replace('#include <metalnessmap_fragment>', 'float metalnessFactor = 0.;')
        .replace('#include <normal_fragment_maps>', 'normal = normalize(vB * normalize(rN + dt.xyz * .62)) * faceDirection; gSoft = normalize(vB * rG) * faceDirection; ' + EASE).replace('#include <emissivemap_fragment>', 'vec3 eA = melt(); vec3 eB = fired(); totalEmissiveRadiance = uFlash + eA + eB;')
        .replace('#include <aomap_fragment>', `{ float d = dot(gSoft, uSun), t = smoothstep(-.42, .06, d) * (1. - smoothstep(.0, .42, d)); reflectedLight.directDiffuse += base * uSunC * vec3(.36, .075, .035) * t * .5 * vM.y; float nv = clamp(dot(normal, normalize(vViewPosition)), 0., 1.), so = clamp(pow(nv + gA, 1.6) - 1. + gA, 0., 1.);
          reflectedLight.indirectDiffuse *= mix(vec3(1.), pow(vec3(max(gA, .02)), vec3(.78, 1.12, 1.2)), vM.y) * uEnv; reflectedLight.indirectSpecular *= uEnv * mix(1., .58 * so, vM.y); reflectedLight.directDiffuse *= mix(1., gA, .35 * vM.y); reflectedLight.indirectDiffuse += base * pow(1. - nv, 4.) * .16 * vM.y * gA;
          if (eyeK > .5) { vec3 ev = normalize(vViewPosition); reflectedLight.indirectDiffuse += base * (.06 + .09 * uSunC) * smoothstep(-.1, .7, nv); reflectedLight.directDiffuse *= .80; reflectedLight.directSpecular += vec3(1.) * (pow(max(0., dot(normal, normalize(ev + vec3(-.34, .46, .55)))), 900.) * 2.2 + pow(max(0., dot(normal, normalize(ev + vec3(-.34, .46, .55)))), 60.) * .05); } // a light in the eye
          reflectedLight.directSpecular *= lit * lit; reflectedLight.indirectSpecular *= lit * lit; if (vM.z > .05) { float w = step(vM.z, .38); reflectedLight.directDiffuse *= .72; reflectedLight.directSpecular *= .10 + .35 * w; reflectedLight.indirectDiffuse *= .8; reflectedLight.indirectSpecular *= .3 + .3 * w; } }`);
    };
    return m;
  }
  function hairMaterial(u) {
    const m = new T.MeshStandardMaterial({ side: T.DoubleSide, alphaTest: 0.36, roughness: 0.62, metalness: 0 }); m.alphaToCoverage = true; m.userData.spare = o => { const g = o.geometry; if (g.attributes.col && !g.attributes.color) g.setAttribute('color', g.attributes.col); return new T.MeshStandardMaterial({ side: T.DoubleSide, vertexColors: true, roughness: .7 }); };
    m.onBeforeCompile = s => {
      Object.assign(s.uniforms, u, { tHair: shared.hair, uSun: shared.sun, uSunC: shared.sunC, uEnv: shared.env });
      s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nattribute vec4 col; attribute vec3 tan; attribute vec2 huv; varying vec4 vC; varying vec3 vT; varying vec2 vH; uniform float uJaw; uniform vec2 uLip;').replace('#include <begin_vertex>', '#include <begin_vertex>\ntransformed += uJaw * vec3(0., -.024, -.011) * (1. - smoothstep(uLip.x - .012, uLip.x + .003, position.y)) * smoothstep(uLip.y - .085, uLip.y - .035, position.z); // a beard goes down with the jaw').replace('#include <skinnormal_vertex>', `#include <skinnormal_vertex>
        vC = col; vH = huv;
        #ifdef USE_SKINNING
         vT = normalMatrix * (mat3(skinMatrix) * tan);
        #else
         vT = normalMatrix * tan;
        #endif`);
      s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\nuniform float uEnv; uniform sampler2D tHair; uniform vec3 uSun, uSunC, uFlash; uniform float uFade, uClay, uHeat; varying vec4 vC; varying vec3 vT; varying vec2 vH;')
        .replace('#include <color_fragment>', `vec3 hx = texture2D(tHair, vH).rgb; vec2 tx = vH * vec2(2048., 1024.); float lod = max(0., .5 * log2(max(dot(dFdx(tx), dFdx(tx)), dot(dFdy(tx), dFdy(tx))))); diffuseColor.a = clamp(hx.g * (1. + lod * .32), 0., 1.) * (1. - uFade); vec3 base = pow(clamp(vC.rgb, 0., 1.), vec3(2.2)) * (.45 + 1.1 * hx.r) * (.55 + .45 * hx.b); if (uClay > .5) base = vec3(.34, .145, .08) * (.45 + 1.1 * hx.r); diffuseColor.rgb = base;`)
        .replace('#include <normal_fragment_maps>', 'normal = normalize(vNormal);').replace('#include <emissivemap_fragment>', 'totalEmissiveRadiance = uFlash + vec3(3., .7, .12) * uHeat * uHeat * hx.r;')
        .replace('#include <aomap_fragment>', `{ vec3 V = normalize(vViewPosition), t = normalize(vT + normal * (hx.r - .5) * .35), H = normalize(uSun + V); float th = dot(t, H), k = sqrt(max(0., 1. - th * th)), att = smoothstep(-.5, .5, dot(normal, uSun)); float th2 = dot(normalize(vT - normal * .18), H), k2 = sqrt(max(0., 1. - th2 * th2)); reflectedLight.directSpecular *= .25; reflectedLight.directSpecular += uSunC * att * vC.a * (.16 * pow(k, 90.) + base * 1.1 * pow(k2, 22.)) * (.4 + hx.r); reflectedLight.directDiffuse += base * uSunC * .22 * (1. - att) * vC.a; reflectedLight.indirectDiffuse *= vC.a * uEnv; reflectedLight.indirectSpecular *= vC.a * .5 * uEnv; reflectedLight.directDiffuse *= mix(1., vC.a, .5); }`);
    };
    return m;
  }
  const geo = (d, extra) => {
    const g = new T.BufferGeometry(), n = d.n, sc = d.ps, po = d.po, q = arr(d.pos, Uint16Array), p = new Float32Array(n * 3); for (let i = 0; i < n * 3; i++) p[i] = q[i] / 65535 * sc[i % 3] + po[i % 3];
    g.setAttribute('position', new T.BufferAttribute(p, 3)); const nor = column(d, 'nor'), mat = column(d, 'mat'), tan = column(d, 'tan'); if (nor) g.setAttribute('normal', new T.BufferAttribute(nor, 4, true)); g.setAttribute('skinIndex', new T.BufferAttribute(arr(d.si, Uint8Array), 4)); g.setAttribute('skinWeight', new T.BufferAttribute(arr(d.sw, Uint8Array), 4, true));
    if (d.col) g.setAttribute('col', new T.BufferAttribute(arr(d.col, Uint8Array), 4, true)); if (mat) g.setAttribute('mat', new T.BufferAttribute(mat, 4, true)); if (tan) g.setAttribute('tan', new T.BufferAttribute(tan, 4, true));
    if (d.uv) g.setAttribute(extra || 'uv', new T.BufferAttribute(arr(d.uv, Uint16Array), 2, true)); g.setIndex(new T.BufferAttribute(n > 65535 ? arr(d.idx, Uint32Array) : arr(d.idx, Uint16Array), 1));
    if (d.morph) { g.morphAttributes.position = []; g.morphTargetsRelative = true; d.morph.forEach(m => { const o = new Float32Array(n * 3), i = arr(m.i, Uint16Array), v = arr(m.d, Int16Array); for (let k = 0; k < i.length; k++) for (let c = 0; c < 3; c++) o[i[k] * 3 + c] = v[k * 3 + c] * m.k; const a = new T.BufferAttribute(o, 3); a.name = m.name; g.morphAttributes.position.push(a); }); }
    g.boundingSphere = new T.Sphere(new T.Vector3(0, 1, 0), 3); return g;
  };
  async function asset(j, base) { // base: the folder
    await unpack(j); if (j.drawn) return Drawn.asset(j, base); // those who are painted: see drawn.js
    const a = { id: j.id, bones: j.bones, anim: j.anim || [], chains: j.chains || [], clips: {}, info: j.info || {}, geo: {} }; for (const k of ['skin', 'gear', 'hair', 'shade']) if (j[k]) { a.geo[k] = geo(j[k], k === 'hair' ? 'huv' : 'uv'); if (Bite.due()) await Bite.rest(); } a.morphs = j.skin && j.skin.morph ? j.skin.morph.map(m => m.name) : [];
    if (j.gear && j.gear.uv) { const [c, n] = await Promise.all([Pics.make(base, j.id + '_c.webp', { srgb: true }), Pics.make(base, j.id + '_n.webp', { red: true })]); a.maps = { c, n }; }
    if (j.skin) { [a.map, a.sheet] = await Promise.all([Pics.make(base, j.id + '.webp', { srgb: true, flip: true }), Pics.make(base, j.id + '_s.webp', { red: true })]); }
    for (const [n, c] of Object.entries(j.clips || {})) { a.clips[n] = ready({ ...c, q: arr(c.q, Int16Array), p: arr(c.p, Float32Array), x2: c.x2 ? arr(c.x2, Float32Array) : null }); if (Bite.due()) await Bite.rest(); }
    return a;
  }
  /* which bones carry what a fighter charges with power */
  const HOLDS = { isaura: ['pane0', 'pane1', 'pane2', 'pane3'], dray: ['hand_r', 'hand_l', 'lowerarm_r', 'lowerarm_l'], kit: ['foot_r', 'foot_l', 'ball_r', 'ball_l'], pip: ['hand_r', 'hand_l', 'chim'], rafferty: ['prop', 'wheel'], reed: ['prop', 'sw0', 'sw1', 'sw2'], maren: ['prop', 'bell0', 'bell1'], hesper: ['hand_r', 'hand_l'] };
  const charge = a => { const n = HOLDS[a.id] || ['prop', 'prop2'], v = [0, 1, 2, 3].map(i => { const k = n[i] ? a.bones.findIndex(b => b.n === n[i]) : -1; return k < 0 ? -9 : k; }); return new T.Vector4(...v); };
  const live = new Set(); // every figure now on the dial
  function make(a) { if (a.drawn) return Drawn.make(a);
    const u = { uFlash: { value: new T.Color(0, 0, 0) }, uGlow: { value: 1 }, uFade: { value: 0 }, uEdge: { value: new T.Vector3(6, 2.6, .8) }, uAura: { value: new T.Vector4(0, 0, 0, 0) }, uWep: { value: charge(a) }, uClay: { value: 0 }, uHeat: { value: 0 }, uJaw: { value: 0 }, uLip: { value: new T.Vector2(...(a.info.jaw || [-99, 0])) } }, bones = a.bones.map(b => { const o = new T.Bone(); o.name = b.n; return o; }), root = new T.Group(), by = {};
    a.bones.forEach((b, i) => { const p = b.p < 0 ? null : a.bones[b.p]; bones[i].position.set(b.h[0] - (p ? p.h[0] : 0), b.h[1] - (p ? p.h[1] : 0), b.h[2] - (p ? p.h[2] : 0)); (p ? bones[b.p] : root).add(bones[i]); by[b.n] = bones[i]; });
    root.updateMatrixWorld(true); const sk = new T.Skeleton(bones), meshes = {}, mk = { gear: x => Pics.need(gearMaterial(x, a.maps), [a.maps && a.maps.c, a.maps && a.maps.n]), skin: x => Pics.need(skinMaterial(x, a.map, a.sheet), [a.map, a.sheet]), hair: hairMaterial, shade: () => new T.MeshBasicMaterial({ colorWrite: false, depthWrite: false, depthTest: false }) };
    for (const k in a.geo) { const m = new T.SkinnedMesh(a.geo[k], mk[k](u)); m.bind(sk, new T.Matrix4()); m.frustumCulled = false; m.castShadow = k === 'shade' || !a.geo.shade; m.receiveShadow = k !== 'shade'; m.renderOrder = k === 'shade' ? -9 : 0; root.add(m); meshes[k] = m; m.userData.figure = meshes; }
    if (meshes.hair) { const d = meshes.hair.customDepthMaterial = new T.MeshDepthMaterial({ depthPacking: T.RGBADepthPacking, alphaTest: 0.4, side: T.DoubleSide }); d.onBeforeCompile = s => { s.uniforms.tHair = shared.hair; s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nattribute vec2 huv; varying vec2 vH;').replace('#include <begin_vertex>', '#include <begin_vertex>\nvH = huv;'); s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\nuniform sampler2D tHair; varying vec2 vH;').replace('#include <map_fragment>', 'diffuseColor.a = texture2D(tHair, vH).g;'); }; } // single locks throw shadows
    const I = { asset: a, root, bones, by, meshes, u, rest: bones.map(b => b.position.clone()) }; live.add(I); return I;
  }
  /* one clip at time t, written into plain arrays: q[4n], hip[3] */
  function sample(c, n, t, q, hip) { curve(c, c.q, c.b * 4, t, q, 1 / 32767); curve(c, c.p, 3, t, hip, 1); return q; }
  /* from pose to pose in a curve, not in straight lines: also a slow motion never jerks. A: k numbers for each pose */
  function curve(c, A, k, t, out, s) {
    const N = c.n - 1, f = Math.max(0, Math.min(N, t * c.fps)), i = Math.min(N, f | 0), j = Math.min(N, i + 1), w = f - i, H = (i > 0 ? i - 1 : c.loop ? N - 1 : 0) * k, I = i * k, J = j * k, L = (j < N ? j + 1 : c.loop ? 1 : N) * k;
    const a = w * (-0.5 + w * (1 - 0.5 * w)) * s, b = (1 + w * w * (-2.5 + 1.5 * w)) * s, d = w * (0.5 + w * (2 - 1.5 * w)) * s, e = w * w * (-0.5 + 0.5 * w) * s; for (let x = 0; x < k; x++) out[x] = A[H + x] * a + A[I + x] * b + A[J + x] * d + A[L + x] * e; return out;
  }
  /* turns that are written the long way round are turned about; and does the clip end where it began? */
  function ready(c) {
    const Q = c.q, m = c.b * 4; for (let i = 1; i < c.n; i++) for (let b = 0; b < m; b += 4) { const x = i * m + b, y = x - m; if (Q[x] * Q[y] + Q[x + 1] * Q[y + 1] + Q[x + 2] * Q[y + 2] + Q[x + 3] * Q[y + 3] < 0) for (let k = 0; k < 4; k++) Q[x + k] = -Q[x + k]; }
    let far = 0; for (let k = 0; k < m; k++) far = Math.max(far, Math.abs(Q[k] - Q[(c.n - 1) * m + k])); c.loop = c.n > 3 && far < 700; for (let b = 0; b < m; b += 4) mend(c, b, m); return c;
  }
  /* where a joint snaps over within one single step, the turn is spread over a quarter of a second; a pose that sticks out alone is laid between its neighbours */
  function mend(c, b, m) {
    const Q = c.q, N = c.n, at = (i, q) => q.set(Q[i * m + b], Q[i * m + b + 1], Q[i * m + b + 2], Q[i * m + b + 3]).normalize(), to = (i, q) => { const s = Q[i * m + b] * q.x + Q[i * m + b + 1] * q.y + Q[i * m + b + 2] * q.z + Q[i * m + b + 3] * q.w < 0 ? -32767 : 32767; q.normalize(); Q[i * m + b] = q.x * s; Q[i * m + b + 1] = q.y * s; Q[i * m + b + 2] = q.z * s; Q[i * m + b + 3] = q.w * s; }, turn = (i, j) => at(i, q1).angleTo(at(j, q2));
    const A = new Float32Array(N + 1); let any = false; for (let i = 1; i < N; i++) { A[i] = turn(i - 1, i); if (A[i] > 0.26) any = true; } if (!any) return;
    for (let i = 1; i < N - 1; i++) if (Math.min(A[i], A[i + 1]) > 0.26 && turn(i - 1, i + 1) < 0.4 * Math.min(A[i], A[i + 1])) { to(i, at(i - 1, q1).slerp(at(i + 1, q2), 0.5)); A[i] = A[i + 1] = turn(i - 1, i); }
    const K = 3, W = [0.463, 0.25, 0.037], L = []; for (let i = 1; i < N; i++) if (A[i] > 0.35 && A[i] > 2.4 * Math.max(A[i - 1], A[i + 1], 0.04)) L.push(i);
    for (const i of L) { at(i, q3).invert().multiply(at(i - 1, q4)); if (q3.w < 0) q3.set(-q3.x, -q3.y, -q3.z, -q3.w); q4.copy(q3).invert(); for (let j = 0; j < K; j++) { if (i + j < N) to(i + j, at(i + j, q1).multiply(q2.identity().slerp(q3, W[j]))); if (i - 1 - j >= 0) to(i - 1 - j, at(i - 1 - j, q1).multiply(q2.identity().slerp(q4, W[j]))); } }
  }
  const q1 = new T.Quaternion(), q2 = new T.Quaternion(), q3 = new T.Quaternion(), q4 = new T.Quaternion();
  /* cloth, hair and scarves: short chains of bones that lag, fall and slide off the legs and body */
  const v1 = new T.Vector3(), v2 = new T.Vector3(), v3 = new T.Vector3(), v4 = new T.Vector3(), v5 = new T.Vector3(), v6 = new T.Vector3(), qa = new T.Quaternion(), qb = new T.Quaternion(), qc = new T.Quaternion(), qd = new T.Quaternion(), m1 = new T.Matrix4();
  const CAP = [['thigh_l', 'calf_l', .088, .066], ['thigh_r', 'calf_r', .088, .066], ['calf_l', 'foot_l', .066, .052], ['calf_r', 'foot_r', .066, .052], ['pelvis', 'spine_01', .135, .13], ['spine_02', 'spine_03', .125, .13], ['spine_03', 'neck_01', .13, .06], ['upperarm_l', 'lowerarm_l', .055, .045], ['upperarm_r', 'lowerarm_r', .055, .045], ['neck_01', 'head', .058, .075]];
  const rotOf = (o, q) => q.setFromRotationMatrix(m1.extractRotation(o.matrixWorld));
  function physics(I, dt, wind) { if (I.help) for (const [h, b, k] of I.help) h.quaternion.identity().slerp(b.quaternion, k); // plates over a joint take half of its bend
    if (I.own) I.own(dt); // a fan, a kite, a dial, two shields
    const C = I.asset.chains; if (!C.length) return; const R = I.rest, B = I.bones, sc = I.root.scale.x, bulk = I.asset.info.bulk || 1;
    if (!I.cap) I.cap = CAP.filter(c => I.by[c[0]] && I.by[c[1]]).map(c => ({ shin: c[0].startsWith('calf'), a: I.by[c[0]], b: I.by[c[1]], ra: c[2] * bulk, rb: c[3] * bulk, p: new T.Vector3(), d: new T.Vector3(), l: 1 }));
    if (!I.ch) I.ch = C.map(c => ({ c: { ...c }, p: c.b.map(() => new T.Vector3()), q: c.b.map(() => new T.Vector3()), n: c.b.map(() => new T.Quaternion()), len: c.b.map(i => R[i].length()), on: false }));
    I.root.updateMatrixWorld(true); for (const c of I.cap) { c.p.setFromMatrixPosition(c.a.matrixWorld); c.d.setFromMatrixPosition(c.b.matrixWorld).sub(c.p); c.l = c.d.lengthSq() || 1; }
    const fwd = v5.setFromMatrixColumn(I.root.matrixWorld, 2).normalize(), upright = I.by.pelvis ? I.by.pelvis.matrixWorld.elements[5] > .6 * sc : true; const steps = Math.max(1, Math.min(3, Math.round(dt * 60))), h = Math.min(dt, .05) / steps, f = h * 60;
    for (const s of I.ch) {
      const c = s.c, b = c.b, par = B[b[0]].parent; rotOf(par, qa); const base = s.n[0]; base.copy(qa);
      if (c.f) for (let k = 0; k < 2; k++) if (c.fw[k] > 0) { rotOf(B[c.f[k]], qb); base.slerp(qb, c.fw[k]); }
      v1.copy(R[b[0]]).applyMatrix4(par.matrixWorld); const jump = s.on ? v1.distanceTo(s.p[0]) : 9;
      if (jump > .8 * sc) { s.p[0].copy(v1); s.q[0].copy(v1); qc.copy(base); for (let i = 1; i < b.length; i++) { s.p[i].copy(R[b[i]]).multiplyScalar(sc).applyQuaternion(qc).add(s.p[i - 1]); s.q[i].copy(s.p[i]); } s.on = true; }
      v4.subVectors(v1, s.p[0]).multiplyScalar(1 / steps); const K = 1 - Math.pow(1 - c.k, f), D = Math.pow(1 - c.d, f);
      for (let st = 0; st < steps; st++) {
        s.p[0].add(v4); qc.copy(base);
        for (let i = 1; i < b.length; i++) {
          const p = s.p[i], q = s.q[i]; v2.subVectors(p, q).multiplyScalar(D); const sp = v2.length(), mx = .12 * sc; if (sp > mx) v2.multiplyScalar(mx / sp); q.copy(p); p.add(v2); p.y -= 9.8 * c.g * h * h * sc * 6 * (c.o && I.grav !== undefined ? I.grav : 1); if (wind) p.addScaledVector(wind, h * h * 6 * i); if (c.w) p.addScaledVector(v6.set(c.w[0], c.w[1] + 0.25 * Math.sin(shared.time.value * 2.3 - i * 0.6 + b[0]), c.w[2]).applyQuaternion(I.root.quaternion), h * h * 6 * i); /* ribbons have a wind of their own, from the front */ if (I.lift) { const L = I.lift * (c.f ? 0.06 : 1) * h * h * 6 * i, w = shared.time.value * 8 + b[0] * 1.7 - i * 1.1; const S = 0.95 + 0.35 * Math.sin(w); p.y += L * (0.55 + 0.30 * Math.sin(w * 0.7 + 1)); p.x += L * (I.gx * S + 0.22 * Math.cos(w * 0.83)); p.z += L * (I.gz * S + 0.22 * Math.sin(w * 0.61)); }
          v3.copy(R[b[i]]).multiplyScalar(sc).applyQuaternion(qc); v2.copy(s.p[i - 1]).add(v3); p.lerp(v2, K);
          for (const o of I.cap) { v2.subVectors(p, o.p); const u = Math.max(0, Math.min(1, v2.dot(o.d) / o.l)); v2.addScaledVector(o.d, -u); const r = (o.ra + (o.rb - o.ra) * u + c.r * (c.f && o.shin ? 1.25 : .6)) * sc, dd = v2.lengthSq(); if (dd < r * r && dd > 1e-8) { if (c.z) { const k3 = v2.dot(fwd); p.addScaledVector(fwd, Math.sqrt(Math.max(0, k3 * k3 + r * r - dd)) - k3); } else p.addScaledVector(v2, r / Math.sqrt(dd) - 1); } }
          v2.subVectors(p, s.p[i - 1]); const L = s.len[i] * sc; v2.multiplyScalar(L / (v2.length() || 1)); { const lim = i === 1 ? .12 : .64, al = v2.dot(v3) / (L * L || 1); if (al < lim && !(c.o && I.grav < 0.5)) v2.addScaledVector(v3, (lim - al) * 1.25).setLength(L); } /* hair and scarves never stand on end */ if (c.f && upright && v2.y > -.12 * L) { const h2 = Math.hypot(v2.x, v2.z) || 1e-6, k2 = .9928 * L / h2; v2.set(v2.x * k2, -.12 * L, v2.z * k2); } p.copy(s.p[i - 1]).add(v2); if (p.y < .02 * sc) p.y = .02 * sc;
          v3.normalize(); v2.normalize(); qd.setFromUnitVectors(v3, v2); qc.premultiply(qd); s.n[i].copy(qc);
        }
      }
      qb.copy(qa).invert(); for (let i = 0; i < b.length - 1; i++) { const w = s.n[i + 1]; B[b[i]].quaternion.copy(qb).multiply(w); qb.copy(w).invert(); }
    }
  }
  return { shared, live, picture, unpack, common, asset, make, ready, sample, curve, image, physics, arr, column, gearMaterial, hairMaterial, skinMaterial, surface };
})();
