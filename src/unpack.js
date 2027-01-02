/* ------------------------------------------------------------------
   Unpacking. A fighter's file is one squeezed block of numbers. To
   undo that takes a good part of a second on an ordinary laptop, and
   if it happens in the thread that draws the game, every fighter who
   arrives in the background holds up the fight. So a second thread
   does it, and only finished lists of numbers come back.
     Unpack.open(file)   the bytes of a .json file, made ready for use
   Where there is no second thread, the same work is done here, in bites.
------------------------------------------------------------------- */
/* all that the second thread needs to know: nothing in here may look outside */
const UNPACK = () => {
  /* turns, reckoned as three.js does */
  class Turn {
    constructor() { this.x = this.y = this.z = 0; this.w = 1; }
    set(x, y, z, w) { this.x = x; this.y = y; this.z = z; this.w = w; return this; } copy(q) { return this.set(q.x, q.y, q.z, q.w); } identity() { return this.set(0, 0, 0, 1); } invert() { this.x *= -1; this.y *= -1; this.z *= -1; return this; }
    normalize() { let l = Math.sqrt(this.x * this.x + this.y * this.y + this.z * this.z + this.w * this.w); if (l === 0) return this.identity(); l = 1 / l; return this.set(this.x * l, this.y * l, this.z * l, this.w * l); }
    angleTo(q) { return 2 * Math.acos(Math.abs(Math.max(-1, Math.min(1, this.x * q.x + this.y * q.y + this.z * q.z + this.w * q.w)))); }
    multiply(b) { const ax = this.x, ay = this.y, az = this.z, aw = this.w, bx = b.x, by = b.y, bz = b.z, bw = b.w; return this.set(ax * bw + aw * bx + ay * bz - az * by, ay * bw + aw * by + az * bx - ax * bz, az * bw + aw * bz + ax * by - ay * bx, aw * bw - ax * bx - ay * by - az * bz); }
    slerp(b, t) { if (t === 0) return this; if (t === 1) return this.copy(b); const { x, y, z, w } = this; let c = w * b.w + x * b.x + y * b.y + z * b.z; if (c < 0) { this.set(-b.x, -b.y, -b.z, -b.w); c = -c; } else this.copy(b); if (c >= 1) return this.set(x, y, z, w); const s2 = 1 - c * c; if (s2 <= Number.EPSILON) { const s = 1 - t; return this.set(s * x + t * this.x, s * y + t * this.y, s * z + t * this.z, s * w + t * this.w).normalize(); } const s = Math.sqrt(s2), h = Math.atan2(s, c), A = Math.sin((1 - t) * h) / s, B = Math.sin(t * h) / s; return this.set(x * A + this.x * B, y * A + this.y * B, z * A + this.z * B, w * A + this.w * B); }
  }
  const q1 = new Turn(), q2 = new Turn(), q3 = new Turn(), q4 = new Turn();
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
  const bytes = s => { const b = atob(s), u = new Uint8Array(b.length); for (let i = 0; i < b.length; i++) u[i] = b.charCodeAt(i); return u.buffer; }, arr = (s, A) => new A(typeof s === 'string' ? bytes(s) : s);
  const bigBytes = async (s, rest) => { if (Uint8Array.fromBase64) return Uint8Array.fromBase64(s); const N = 1 << 16, u = new Uint8Array(Math.ceil(s.length / 4) * 3); let n = 0; for (let i = 0; i < s.length; i += N) { const b = atob(s.slice(i, i + N)); for (let k = 0; k < b.length; k++) u[n++] = b.charCodeAt(k); await rest(); } return u.subarray(0, n); };
  /* A packed file keeps all its columns in one squeezed block. Each column is stored as folded steps from the value before it, low bytes first. */
  async function inflate(u, rest) {
    try { // a little at a time: a browser undoes as much as it is given in one go
      const d = new DecompressionStream('deflate'), w = d.writable.getWriter(), r = d.readable.getReader(), L = []; let n = 0; const give = (async () => { for (let i = 0; i < u.length; i += 1 << 14) { await w.ready; w.write(u.subarray(i, i + (1 << 14))).catch(() => {}); await rest(); } await w.close(); })(); give.catch(() => {});
      for (;;) { const { done, value } = await r.read(); if (done) break; L.push(value); n += value.length; } await give; const o = new Uint8Array(n); n = 0; for (const p of L) { o.set(p, n); n += p.length; } return o;
    } catch (e) { return slowInflate(u); }
  }
  function slowInflate(src) { // for browsers without the built-in one
    let i = 2, bb = 0, bn = 0, o = new Uint8Array(src.length * 4), n = 0; const need = k => { if (n + k > o.length) { const q = new Uint8Array(Math.max(o.length * 2, n + k)); q.set(o.subarray(0, n)); o = q; } }, bits = k => { while (bn < k) { bb |= src[i++] << bn; bn += 8; } const v = bb & ((1 << k) - 1); bb >>>= k; bn -= k; return v; };
    const tree = L => { const c = new Uint16Array(16), s = new Uint16Array(L.length), f = new Uint16Array(16); for (const l of L) c[l]++; c[0] = 0; for (let k = 1; k < 16; k++) f[k] = f[k - 1] + c[k - 1]; for (let k = 0; k < L.length; k++) if (L[k]) s[f[L[k]]++] = k; return { c, s }; }, read = t => { let code = 0, first = 0, at = 0; for (let k = 1; k < 16; k++) { code |= bits(1); const m = t.c[k]; if (code - m < first) return t.s[at + code - first]; at += m; first = (first + m) << 1; code <<= 1; } throw new Error('packed file'); };
    const LB = [3, 4, 5, 6, 7, 8, 9, 10, 11, 13, 15, 17, 19, 23, 27, 31, 35, 43, 51, 59, 67, 83, 99, 115, 131, 163, 195, 227, 258], LX = [0, 0, 0, 0, 0, 0, 0, 0, 1, 1, 1, 1, 2, 2, 2, 2, 3, 3, 3, 3, 4, 4, 4, 4, 5, 5, 5, 5, 0], DB = [1, 2, 3, 4, 5, 7, 9, 13, 17, 25, 33, 49, 65, 97, 129, 193, 257, 385, 513, 769, 1025, 1537, 2049, 3073, 4097, 6145, 8193, 12289, 16385, 24577], DX = [0, 0, 0, 0, 1, 1, 2, 2, 3, 3, 4, 4, 5, 5, 6, 6, 7, 7, 8, 8, 9, 9, 10, 10, 11, 11, 12, 12, 13, 13];
    for (let last = 0; !last;) { last = bits(1); const type = bits(2); if (!type) { bb = bn = 0; const l = src[i] | src[i + 1] << 8; i += 4; need(l); o.set(src.subarray(i, i + l), n); n += l; i += l; continue; } let lt, dt; if (type === 1) { lt = tree(Array.from({ length: 288 }, (_, k) => k < 144 ? 8 : k < 256 ? 9 : k < 280 ? 7 : 8)); dt = tree(new Array(30).fill(5)); } else { const a = bits(5) + 257, b = bits(5) + 1, c = bits(4) + 4, cl = new Array(19).fill(0), ord = [16, 17, 18, 0, 8, 7, 9, 6, 10, 5, 11, 4, 12, 3, 13, 2, 14, 1, 15]; for (let k = 0; k < c; k++) cl[ord[k]] = bits(3); const ct = tree(cl), L = []; while (L.length < a + b) { const s = read(ct); if (s < 16) L.push(s); else { const v = s === 16 ? L[L.length - 1] : 0; let r = s === 16 ? 3 + bits(2) : s === 17 ? 3 + bits(3) : 11 + bits(7); while (r--) L.push(v); } } lt = tree(L.slice(0, a)); dt = tree(L.slice(a)); }
      for (;;) { const s = read(lt); if (s < 256) { need(1); o[n++] = s; } else if (s === 256) break; else { const l = LB[s - 257] + bits(LX[s - 257]), d = read(dt), q = DB[d] + bits(DX[d]); need(l); for (let k = 0; k < l; k++, n++) o[n] = o[n - q]; } } }
    return o.subarray(0, n);
  }
  async function unpack(j, rest) { // every [start, count, bytes, stride, stepped] becomes the numbers it stands for
    if (!j.z) return j; const u = await bigBytes(j.z, rest); delete j.z; await rest(); const Z = await inflate(u, rest); await rest(); const open = ([at, n, w, st, step]) => { const o = new Uint8Array(n * w), m = n / st; for (let b = 0; b < w; b++) for (let c = 0; c < st; c++) { let q = at + (b * st + c) * m, p = c * w + b; for (let k = 0; k < m; k++, p += st * w) o[p] = Z[q++]; } if (step) { const U = w === 1 ? o : w === 2 ? new Uint16Array(o.buffer) : new Uint32Array(o.buffer); for (let k = 0; k < n; k++) { const v = U[k]; U[k] = ((v >>> 1) ^ -(v & 1)) + (k < st ? 0 : U[k - st]); } } return o.buffer; };
    const isCol = v => Array.isArray(v) && v.length === 5 && v.every(Number.isInteger), cols = [], walk = o => { for (const k in o) { const v = o[k]; if (k === 'bones' || k === 'chains' || k === 'info' || k === 'anim' || k === 'src' || k === 'h') continue; if (isCol(v)) cols.push([o, k, v]); else if (v && typeof v === 'object' && !(v instanceof ArrayBuffer)) walk(v); } };
    walk(j); for (const [o, k, v] of cols) { o[k] = open(v); await rest(); } for (const d of [...Object.values(j), ...Object.values(j.parts || {})]) { if (!d || !d.hw) continue; const q = new Uint32Array(d.idx), I = d.n > 65535 ? new Uint32Array(q.length) : new Uint16Array(q.length); let h = 0; for (let i = 0; i < q.length; i++) { const v = h - q[i]; I[i] = v; if (!q[i]) h++; } d.idx = I.buffer; await rest(); } return j;
  }
  /* packed columns: normals and tangents as 3 bytes, surface values as numbers into a short list */
  const three = s => { const q = arr(s, Int8Array), n = q.length / 3, o = new Int8Array(n * 4); for (let i = 0; i < n; i++) { o[i * 4] = q[i * 3]; o[i * 4 + 1] = q[i * 3 + 1]; o[i * 4 + 2] = q[i * 3 + 2]; } return o; };
  const listed = (pal, ix) => { const p = arr(pal, Uint8Array), q = arr(ix, Uint8Array), o = new Uint8Array(q.length * 4); for (let i = 0; i < q.length; i++) { const k = q[i] * 4; o[i * 4] = p[k]; o[i * 4 + 1] = p[k + 1]; o[i * 4 + 2] = p[k + 2]; o[i * 4 + 3] = p[k + 3]; } return o; };
  const column = (d, k) => k === 'mat' ? (d.pal ? listed(d.pal, d.mi) : d.mat && arr(d.mat, Uint8Array)) : d[k + '3'] ? three(d[k + '3']) : d[k] && arr(d[k], Int8Array);
  /* a shape as the graphics card wants it: [numbers, how many belong together, are they shares of one]. mid: where the middle of it is */
  function shape(d, drawn, uv) {
    const n = d.n, q = arr(d.pos, Uint16Array), p = new Float32Array(n * 3), lo = [1e9, 1e9, 1e9], hi = [-1e9, -1e9, -1e9], A = {}, big = n > 65535 ? Uint32Array : Uint16Array; for (let i = 0; i < n * 3; i++) { const c = i % 3, x = p[i] = q[i] / 65535 * d.ps[c] + d.po[c]; if (x < lo[c]) lo[c] = x; if (x > hi[c]) hi[c] = x; } A.position = [p, 3, false];
    if (drawn) {
      const nr = new Int8Array(n * 4); if (d.nor) { const o = arr(d.nor, Int8Array); for (let i = 0; i < n; i++) for (let c = 0; c < 3; c++) nr[i * 4 + c] = o[i * 3 + c]; } else nr.fill(64); A.normal = [nr, 4, true];
      const t = new Float32Array(n * 2); if (d.uv) { const o = arr(d.uv, Uint16Array); for (let i = 0; i < n * 2; i++) t[i] = o[i] / 65535 * d.us[i % 2] + d.uo[i % 2]; } A.uv = [t, 2, false]; A.skinIndex = [arr(d.si, Uint8Array), 4, false]; A.skinWeight = [arr(d.sw, Uint8Array), 4, true]; A.color = [d.col ? arr(d.col, Uint8Array) : new Uint8Array(n * 4).fill(255), 4, true];
    } else {
      const nor = column(d, 'nor'), mat = column(d, 'mat'), tan = column(d, 'tan'); if (nor) A.normal = [nor, 4, true]; if (d.si) { A.skinIndex = [arr(d.si, Uint8Array), 4, false]; A.skinWeight = [arr(d.sw, Uint8Array), 4, true]; } if (d.col) A.col = [arr(d.col, Uint8Array), 4, true]; if (mat) A.mat = [mat, 4, true]; if (tan) A.tan = [tan, 4, true]; if (d.uv) A[uv] = [arr(d.uv, Uint16Array), 2, true];
    }
    const morph = d.morph && d.morph.map(m => { const o = new Float32Array(n * 3); if (m.i) { const I = arr(m.i, Uint16Array), D = arr(m.d, Int16Array); for (let k = 0; k < I.length; k++) for (let c = 0; c < 3; c++) o[I[k] * 3 + c] = D[k * 3 + c] * m.k; } return { name: m.name, o }; });
    return { n, lists: A, index: arr(d.idx, big), far: d.far ? arr(d.far, big) : null, morph: morph || null, mid: n ? [0, 1, 2].map(c => (lo[c] + hi[c]) / 2) : [0, 1, 0], wear: d.wear };
  }
  /* a whole file: a fighter, or the arena */
  async function open(file, rest = async () => {}) {
    const j = JSON.parse(new TextDecoder().decode(file)); await rest(); await unpack(j, rest); const fighter = !!j.bones, D = j.drawn ? j.parts : j;
    for (const k in D) { const d = D[k]; if (!d || typeof d !== 'object' || !d.pos) continue; D[k] = shape(d, !!j.drawn, k === 'hair' ? 'huv' : 'uv'); await rest(); } if (!fighter) return j;
    for (const k in j.clips || {}) { const c = j.clips[k]; j.clips[k] = ready({ ...c, q: arr(c.q, Int16Array), p: arr(c.p, Float32Array), x2: c.x2 && !j.drawn ? arr(c.x2, Float32Array) : null }); await rest(); }
    if (!j.drawn) { /* height with hat, antlers or helmet */ const h = j.bones.findIndex(b => b.n === 'head'); let y = 0; for (const k of ['gear', 'hair']) { const g = j[k]; if (!g) continue; const P = g.lists.position[0], S = g.lists.skinIndex[0], W = g.lists.skinWeight[0]; for (let i = 0; i < g.n; i++) if (S[i * 4] === h && W[i * 4] / 255 > 0.8 && P[i * 3 + 1] > y) y = P[i * 3 + 1]; } j.info = j.info || {}; j.info.top = Math.min(Math.max(j.info.h, y), j.info.h + 0.45); } return j;
  }
  return { open, ready };
};
const Unpack = (() => {
  const own = UNPACK(), wait = new Map(); let W = null, dead = false, no = 0;
  /* lists are handed over, not copied */
  const TALK = core => { onmessage = async e => { const { n, file } = e.data; try { const j = await core.open(file), L = new Set(), walk = o => { for (const k in o) { const v = o[k]; if (!v || typeof v !== 'object') continue; if (ArrayBuffer.isView(v)) L.add(v.buffer); else walk(v); } }; walk(j); postMessage({ n, j }, [...L]); } catch (x) { postMessage({ n, x: String(x && x.message || x) }); } }; };
  const here = file => own.open(file, async () => { if (Bite.due()) await Bite.rest(); }), fail = () => { dead = true; if (W) W.terminate(); W = null; const L = [...wait.values()]; wait.clear(); for (const J of L) here(J.file).then(J.ok, J.no); };
  const start = () => { if (W || dead) return; try { const u = URL.createObjectURL(new Blob([`(${TALK})((${UNPACK})());`], { type: 'text/javascript' })); W = new Worker(u); W.onmessage = e => { const J = wait.get(e.data.n); if (!J) return; wait.delete(e.data.n); clearTimeout(J.late); if (e.data.j) J.ok(e.data.j); else here(J.file).then(J.ok, J.no); }; W.onerror = e => { if (e.preventDefault) e.preventDefault(); Diag.say('no second thread'); fail(); }; } catch (e) { dead = true; } };
  return { ready: own.ready, open(file) { start(); if (!W) return here(file); return new Promise((ok, no_) => { const n = ++no; wait.set(n, { file, ok, no: no_, late: setTimeout(() => { if (wait.has(n)) { Diag.say('the second thread does not answer'); fail(); } }, 20000) }); W.postMessage({ n, file }); }); }, get alone() { return dead; } };
})();
