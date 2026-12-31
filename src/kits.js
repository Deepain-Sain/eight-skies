/* ------------------------------------------------------------------
   How the 48 regular abilities play out, in painted power (brush.js)
   over the fire, water and dust of moves.js.
     up      power builds while the world goes dark
     g       it is let go and crosses the field
     h       it lands
     hold    it holds on to its target, T seconds
     burst   the damage lands
   Each fighter keeps to one idea: Brannoch splits the floor, Isaura
   rains coloured glass, Maren rings, Osric crushes inwards, Yew cuts
   first and lets it show later, and so on.
------------------------------------------------------------------- */
TONES.guard = ['#0b1d2b', '#4f9fc4', '#c4ecff', '#ffffff']; TONES.foe = ['#2a0508', '#f0303a', '#ff9a8a', '#fff1ec']; TONES.noon = ['#2b1a05', '#e59a22', '#ffe3a0', '#ffffff']; TONES.mend = ['#0c2a16', '#3fbf62', '#b6f7c0', '#ffffff'];
const RAMP = {};
FX.prototype.tones = function (w) { if (Array.isArray(w)) return w; if (TONES[w]) return TONES[w]; if (RAMP[w]) return RAMP[w]; const c = C(w); return (RAMP[w] = ['#' + c.clone().multiplyScalar(0.07).getHexString(), w, '#' + c.clone().lerp(C('#ffffff'), 0.5).getHexString(), '#ffffff']); };
/* the angle, on the screen, of a direction in the world */
FX.prototype.tilt = function (at, d) { const m = this.stage.cam.matrixWorldInverse, a = at.clone().applyMatrix4(m), b = at.clone().add(d).applyMatrix4(m); return Math.atan2(b.y - a.y, b.x - a.x); };
const blow = (x, f) => { const d = f.home.clone().sub(x.me.root.position).setY(0); return d.lengthSq() > 0.01 ? d.normalize() : way(x.me.home, f.home); };

/* shared pieces, drawn again with clear edges */
FX.prototype.hitBase = function (world, at, k, blocked, id) {
  if (blocked) { this.star(at, 'guard', { r: 0.42 + 0.14 * k, n: 6, life: 0.22, fat: 0.8 }); this.halo(at, 'guard', { r0: 0.25, r1: 0.85, life: 0.3, cut: 6 }); this.sparks(at, 8, '#cfe9ff', { speed: 5 }); return; }
  const h = HUE[world], q = world === 'storm' ? 0.5 : 1; this.shock(at, { r0: 0.12, r1: 0.72 * k, life: 0.2 + 0.05 * k, k: 0.65 }); this.stage.flare(at, h[0], 12 * k * q, 0.2 + 0.1 * k); this.glint(at, '#ffffff', 0.42 * k, 0.12); if (k > 1.1) this.dust(at, Math.round(7 * k));
};
FX.prototype.dome = function (at, c, { r0 = 0.3, r1 = 2, life = 0.5, wait = 0, sy = 1 } = {}) { this.halo(at, c, { r0: Math.min(r0, r1 * 0.45), r1: r1 * 0.9, life: Math.min(life, 0.5), wide: 0.12, cut: 6, wait, squash: sy, turn: sy === 1 ? rnd(0, TAU) : 0 }); };
FX.prototype.pillar = function (at, c, { r = 0.6, h = 4, life = 0.6, wait = 0 } = {}) { this.rise(at, c, { n: 16, r, high: h, speed: h * 1.7, over: life * 0.7, wait, s: [0.02, 0.06], l: [0.4, 1.1] }); };
/* gathering power: the ability's own sign is drawn on the floor, and when its ring closes the move is let go */
FX.prototype.seal = function (x, { r = 1.35 } = {}) {
  const b = low(x.me.home), key = x.act ? x.act.key : 'sky', id = x.me.id || 'noon', S = this.sign(b, x.me.id ? `${id}.${GLYPH.G[id + '.' + key] ? key : 'sky'}` : 'noon', id, { r: r * 0.92, draw: x.T, even: true, back: 0.42, turn: x.F > 0 ? 0 : Math.PI, spin: 1 }); if (!S) return;
  this.after(x.T, () => { S.end(0.42); this.halo(V(b.x, 0.05, b.z), id, { r0: r * 0.7, r1: r * 1.7, dir: UP, life: 0.38, wide: 0.13, cut: 4 }); });
};
FX.prototype.aura = function (at, color) { const b = low(at); this.halo(V(b.x, 0.06, b.z), color, { r0: 0.4, r1: 1.05, dir: UP, life: 0.45, wide: 0.16 }); for (let i = 0; i < 2; i++) this.halo(V(b.x, 0.5 + i * 0.55, b.z), color, { r0: 0.62, r1: 0.72, dir: UP, life: 0.42, wide: 0.10, cut: 3, wait: 0.07 + i * 0.09 }); this.spray(V(b.x, 0.15, b.z), 12, { f: F.ember, c: hot(color, 2.6), s: 0.026, speed: 0.3, up: 1.8, g: -0.4, drag: 0.8, life: 0.9, spread: 0.45, over: 0.25 }); };

const spokes = (fx, b, w, n, len, o = {}) => { const a0 = rnd(0, TAU); for (let i = 0; i < n; i++) { const a = a0 + (i + rnd(-0.18, 0.18)) / n * TAU; fx.rift(b, V(b.x + Math.sin(a) * len, 0, b.z + Math.cos(a) * len), w, { wide: 0.42, sec: 0.18, over: 0.4, life: 1.8, ...o }); } };
/* the moment the damage lands */
const boom = (fx, f, w, { r = 2.1, kind = kindOf(w), dir = null, at = 0.58, wash = 0.9, ring = 5, i = 0 } = {}) => { const p = f.at(at), b = low(f.home); fx.splat(p, w, { r, kind, dir, life: 0.62 }); if (wash) fx.wash(p, w, { k: i ? wash * 0.35 : wash }); if (ring) fx.rings(b, w, { r: ring, n: 2, life: 0.7, wide: 0.30, gap: 0.10 }); fx.shine(b, w, { k: 16, life: 0.45, h: 1.4 }); };
const tipTop = x => () => x.me.tip()[1], palms = x => () => x.me.hand(0).lerp(x.me.hand(1), 0.5), middle = L => L.reduce((p, a) => p.add(low(a.home)), V(0, 0, 0)).multiplyScalar(1 / Math.max(1, L.length));

const KITS = {
  /* ============================== Kiln ============================== */
  brannoch: { // the floor splits under the hammer and the forge below comes up through it
    quick: { h: (fx, x, f) => { const p = f.at(0.6), b = low(f.home); fx.splat(p, 'brannoch', { r: 1.2, life: 0.44, dir: fx.tilt(p, blow(x, f)) }); fx.fury(b, 'brannoch', { r: 0.95, life: 0.36 }); fx.shine(b, 'brannoch', { k: 8, life: 0.4 }); } },
    strong: {
      up: (fx, x) => fx.brew(x, 'brannoch', tipTop(x), { r: 0.25, light: 10 }),
      g: (fx, x) => fx.stream(() => x.me.at(0.5), x.foe.at(0.35), 'brannoch', { n: 18, spread: 0.8, speed: 15, over: x.D * 0.7, s: [0.03, 0.14] }),
      hold: (fx, x, f, T) => { const b = low(f.home); spokes(fx, b, 'brannoch', 5, 2.4, { life: T + 1.2 }); fx.tower(b, 'brannoch', { r: 0.82, life: T + 0.12, wait: 0.07 }); fx.fury(b, 'brannoch', { r: 2.1, life: T, wait: 0.05 }); fx.shine(b, 'brannoch', { k: 15, life: T + 0.2 }); fx.run(T, () => { if (Math.random() < 0.5) fx.toss('stone', V(b.x, 0.2, b.z), 1, { speed: 2.6, up: 7, size: 0.09, colors: ['#8b8377', '#5a4a40'], life: 1.1, spread: 0.5 }); fx.embers(V(b.x, 0.3, b.z), 1, { up: 5, spread: 0.8, s: 0.035 }); }); },
      burst: (fx, x, f) => { boom(fx, f, 'brannoch', { r: 2.5 }); fx.vol('boom', f.at(0.6), { s: 1.0, life: 0.9, hot: 1 }); },
    },
    skill: {
      up: (fx, x) => { fx.brew(x, 'brannoch', tipTop(x), { r: 0.16, far: 1.6, light: 7 }); },
      hold: (fx, x, f, T) => { const b = low(x.me.home), P = tipTop(x); spokes(fx, b, 'brannoch', 4, 1.7, { life: T + 0.9 }); fx.tower(b, 'brannoch', { r: 0.70, life: T + 0.1, front: -0.5 }); fx.fury(b, 'brannoch', { r: 1.7, life: T }); fx.core(P, 'brannoch', { r: 0.24, life: T + 0.3 }); fx.shine(b, 'brannoch', { k: 12, life: T }); fx.after(T, () => { fx.splat(x.me.at(0.7), 'brannoch', { r: 1.8, life: 0.5 }); fx.rings(b, 'brannoch', { r: 4.6, n: 2, life: 0.6 }); }); },
    },
  },
  isaura: { // sheets of coloured glass, falling, standing and breaking
    quick: { g: (fx, x) => fx.stream(x.me.hand(0), x.foe.at(0.62), 'isaura', { n: 5, spread: 0.10, fan: 0.02, speed: x.me.home.distanceTo(x.foe.home) / x.D * 1.15, over: 0.06, s: [0.05, 0.10], l: [0.5, 0.9] }), h: (fx, x, f) => { const p = f.at(0.62); fx.splat(p, 'isaura', { r: 1.05, kind: 5, life: 0.42, dir: fx.tilt(p, blow(x, f)) }); fx.gash(p, 'isaura', { r: 1.1, wide: 0.13, roll: fx.tilt(p, blow(x, f)), life: 0.28 }); fx.shine(low(f.home), 'isaura', { k: 6, life: 0.35 }); } },
    strong: {
      up: (fx, x) => fx.brew(x, 'isaura', palms(x), { kind: 5, r: 0.20, light: 9 }),
      g: (fx, x) => x.foes.forEach((f, i) => fx.hail(low(f.home), 'isaura', { kind: 5, n: 24, r: 1.15, over: x.D + 0.55, wait: i * 0.05, s: [0.06, 0.17], l: [0.9, 2.2] })),
      hold: (fx, x, f, T, i) => { const b = low(f.home); fx.tower(b, 'isaura', { kind: 5, r: 0.55, life: T + 0.1, wait: i * 0.06 }); fx.fury(b, 'isaura', { kind: 5, r: 1.35, life: T, wait: i * 0.06 }); fx.spikes(b, 'isaura', { n: 8, r: 0.72, h: 1.0, wide: 0.10, life: T + 0.9, lean: -0.2 }); fx.shine(b, 'isaura', { k: 11, life: T + 0.1, man: i === 1 ? 1 : 0 }); },
      burst: (fx, x, f, d, i) => { boom(fx, f, 'isaura', { r: 1.8, kind: 5, ring: 3, i }); fx.toss('glass', f.at(0.6), 16, { speed: 6, up: 4, size: 0.13, colors: ['#ff4a3a', '#ffae2e', '#3a9ae8', '#a04ad0'], life: 1.3 }); },
    },
    skill: {
      up: (fx, x) => fx.brew(x, 'isaura', palms(x), { kind: 5, r: 0.17, far: 1.6, light: 7 }),
      hold: (fx, x, f, T) => { const b = low(f.home); fx.tower(b, 'isaura', { kind: 5, r: 0.66, life: T + 0.08 }); fx.rings(b, 'isaura', { r: 4, n: 3, inw: 1, life: T, wide: 0.24 }); fx.gather(f.at(0.55), 'isaura', { kind: 5, n: 26, r: 2.4, life: T, sec: 0.3, s: [0.04, 0.10], l: [0.4, 0.9] }); fx.shine(b, 'isaura', { k: 11, life: T }); },
      burst: (fx, x, f) => boom(fx, f, 'isaura', { r: 1.7, kind: 5, ring: 4, wash: 0.6 }),
    },
  },
  pip: { // one very large breath
    quick: { h: (fx, x, f) => { const p = f.at(0.6); fx.splat(p, 'pip', { r: 1.1, life: 0.44 }); fx.fury(low(f.home), 'pip', { r: 0.85, life: 0.32 }); fx.shine(low(f.home), 'pip', { k: 7, life: 0.4 }); } },
    strong: {
      up: (fx, x) => fx.brew(x, 'pip', palms(x), { r: 0.24, light: 10 }),
      g: (fx, x) => { const a = palms(x)(); fx.stream(a, x.foe.at(0.5), 'pip', { n: 62, spread: 0.5, fan: 0.10, speed: 13, over: x.D + 0.55, past: 1.2, s: [0.06, 0.34], l: [0.7, 2.4] }); fx.core(palms(x), 'pip', { r: 0.30, life: x.D + 0.6 }); },
      hold: (fx, x, f, T) => { const b = low(f.home); fx.whirl(b, 'pip', { r0: 0.8, r1: 1.7, h: 4.0, life: T + 0.1, dense: 0.62 }); fx.fury(b, 'pip', { r: 1.8, life: T }); fx.tower(b, 'pip', { r: 0.42, life: T, wait: 0.12 }); fx.shine(b, 'pip', { k: 14, life: T + 0.1 }); },
      burst: (fx, x, f) => { boom(fx, f, 'pip', { r: 2.2 }); fx.vol('boom', f.at(0.55), { s: 1.0, life: 1.0, hot: 1 }); },
    },
    skill: {
      up: (fx, x) => fx.brew(x, 'pip', palms(x), { r: 0.18, far: 1.6, light: 8 }),
      hold: (fx, x, f, T) => { const c = middle(x.team); fx.rings(c, 'pip', { r: 7, n: 3, life: 1.0, wide: 0.34 }); x.team.forEach((a, i) => fx.after(0.10 + i * 0.05, () => { const b = low(a.home); fx.tower(b, ['#331003', '#ff8a2a', '#ffd98a', '#fffbe8'], { kind: 2, r: 0.46, life: T, front: -0.4 }); fx.rise(b, 'pip', { n: 16, r: 0.75, over: T * 0.9, kind: 0, s: [0.03, 0.09], l: [0.25, 0.7] }); fx.shine(b, 'pip', { k: 7, life: T, man: 0 }); fx.after(T - 0.12, () => fx.splat(a.at(0.6), 'pip', { r: 1.0, life: 0.4 })); })); },
    },
  },
  odile: { // slip and wet clay
    quick: { h: (fx, x, f) => { const p = f.at(0.6); fx.splat(p, 'odile', { r: 1.1, kind: 1, life: 0.46, dir: fx.tilt(p, blow(x, f)) }); fx.shine(low(f.home), 'odile', { k: 6, life: 0.35 }); } },
    strong: { up: (fx, x) => { const D = x.double, at = D ? () => V(D.home.x, 0.7, D.home.z) : palms(x); fx.brew(x, 'odile', at, { kind: 0, r: 0.24, floor: 0 }); if (D) fx.rings(low(D.home), 'odile', { r: 3, n: 3, inw: 1, life: x.T }); }, g: (fx, x) => { const D = x.view.double; if (D) { fx.fury(low(D.home), 'odile', { kind: 0, r: 1.3, life: 0.4 }); fx.rings(low(D.home), 'odile', { r: 3.4, n: 2, life: 0.5 }); } } },
    skill: {
      up: (fx, x) => fx.brew(x, 'odile', palms(x), { kind: 0, r: 0.17, far: 1.5, light: 7 }),
      hold: (fx, x, f, T) => { const c = middle(x.team); fx.rings(c, 'odile', { r: 7, n: 3, life: 0.9 }); if (x.act.mv.as) return; x.team.forEach((a, i) => fx.after(i * 0.07, () => { const b = low(a.home); fx.whirl(b, 'odile', { kind: 1, r0: 0.95, r1: 0.85, h: 2.2, life: T, dense: 0.5, spin: 1.1 }); fx.fury(b, 'odile', { kind: 1, r: 1.1, life: T * 0.6 }); fx.shine(b, 'odile', { k: 6, life: T, man: 0 }); })); },
    },
  },
  /* ============================== Tide ============================== */
  maren: { // one note, seen: hoops that run out over the floor until the sea answers
    quick: { g: (fx, x) => fx.rings(low(x.me.home), 'maren', { r: 3.4, n: 2, life: 0.5, wide: 0.22 }), h: (fx, x, f) => { const p = f.at(0.6), b = low(f.home); fx.splat(p, 'maren', { r: 1.05, life: 0.46 }); fx.rings(b, 'maren', { r: 2.4, n: 2, life: 0.55, wide: 0.20 }); fx.shine(b, 'maren', { k: 6, life: 0.4 }); } },
    strong: {
      up: (fx, x) => fx.brew(x, 'maren', () => x.me.bone('bell1') || x.me.tip()[1], { r: 0.20, light: 8 }),
      g: (fx, x) => { const b = low(x.me.home), T = x.me.tip()[1]; fx.rings(b, 'maren', { r: 13, n: 2, gap: 0.3, life: 1.25, wide: 0.34 }); fx.wash(T, 'maren', { k: 0.5 }); for (let i = 0; i < 3; i++) fx.halo(T, 'maren', { r0: 0.1, r1: 2.0 + i * 0.6, wait: i * 0.12, life: 0.5, cut: 7, wide: 0.12 }); },
      hold: (fx, x, f, T, i) => { const b = low(f.home); fx.tower(b, 'maren', { r: 0.62, h: 9, life: T + 0.12, wait: i * 0.05 }); fx.fury(b, 'maren', { r: 1.55, life: T, wait: i * 0.05 }); fx.shine(b, 'maren', { k: 9, life: T, man: i === 1 ? 1 : 0 }); },
      burst: (fx, x, f, d, i) => { boom(fx, f, 'maren', { r: 1.8, ring: 3.4, i }); fx.water(f.at(0.6), 20, { speed: 5, up: 4 }); },
    },
    skill: {
      up: (fx, x) => fx.brew(x, 'maren', () => x.me.bone('bell1') || x.me.tip()[1], { r: 0.15, far: 1.6, light: 6 }),
      hold: (fx, x, f, T) => { const c = middle(x.team), w = ['#02303a', '#12b8b0', '#c8fff0', '#ffffff']; fx.rings(c, 'maren', { r: 8.5, n: 4, gap: 0.16, life: 1.5, wide: 0.34 }); x.team.forEach((a, i) => fx.after(0.12 + i * 0.09, () => { const b = low(a.home); fx.tower(b, w, { kind: 2, r: 0.55, life: T, front: -0.4 }); fx.rise(b, w, { n: 22, r: 0.9, over: T, speed: 4, high: 3 }); fx.whirl(b, w, { kind: 1, r0: 0.95, r1: 0.7, h: 2.0, life: T, spin: 0.8, dense: 0.34 }); fx.shine(b, 'maren', { k: 7, life: T, man: 0 }); fx.after(T - 0.1, () => fx.splat(a.at(0.62), w, { kind: 2, r: 1.1, life: 0.45 })); })); },
    },
  },
  osric: { // the weight of the sea, from every side at once
    quick: { h: (fx, x, f) => { const p = f.at(0.58), b = low(f.home); fx.gash(p, 'osric', { r: 1.7, wide: 0.20, roll: 0.5, life: 0.32 }); fx.splat(p, 'osric', { r: 1.4, life: 0.5, dir: fx.tilt(p, blow(x, f)) }); fx.fury(b, 'osric', { r: 1.2, life: 0.42 }); fx.shine(b, 'osric', { k: 9, life: 0.45 }); } },
    strong: {
      up: (fx, x) => fx.brew(x, 'osric', tipTop(x), { r: 0.24, light: 9 }),
      g: (fx, x) => { const b = low(x.me.home); fx.fury(b, 'osric', { r: 1.7, life: 0.4 }); fx.rings(b, 'osric', { r: 4, n: 2, life: 0.6 }); },
      hold: (fx, x, f, T) => { const b = low(f.home), c = f.at(0.5); fx.whirl(b, 'osric', { r0: 2.1, r1: 1.5, h: 3.4, life: T + 0.08, spin: 2.4, dense: 0.58 }); fx.rings(b, 'osric', { r: 6, n: 5, gap: 0.14, inw: 1, life: T, wide: 0.42 }); fx.gather(c, 'osric', { kind: 1, n: 46, r: 3.4, life: T, sec: 0.32, s: [0.03, 0.12], l: [0.6, 1.8] }); const g = new THREE.SphereGeometry(1, 40, 26), S = fx.shell(g, 'osric', { kind: 2, fill: 0.05, rim: 1.1, tile: 5, scroll: -1.6, at: c }); S.m.userData.own = 1; fx.run(T, u => S.m.scale.setScalar(1.9 - 1.15 * easeIn(u)), () => fx.drop(S.m)); fx.core(c, 'osric', { r: 0.5, life: T, size: u => 0.2 + 0.8 * u }); fx.shine(b, 'osric', { k: 12, life: T }); },
      burst: (fx, x, f) => { const b = low(f.home); boom(fx, f, 'osric', { r: 2.7, ring: 7 }); fx.tower(b, 'osric', { r: 1.15, h: 10, life: 0.75, shut: 0.4, front: -0.6 }); fx.crown(b, 1.5, 2.0); fx.water(f.at(0.5), 50, { speed: 7, up: 6 }); },
    },
    skill: {
      up: (fx, x) => fx.brew(x, 'osric', tipTop(x), { r: 0.16, far: 1.6, light: 7 }),
      hold: (fx, x, f, T) => { const b = low(x.me.home); fx.whirl(b, 'osric', { r0: 1.5, r1: 1.2, h: 2.5, life: T + 0.1, spin: 1.6, dense: 0.52 }); fx.fury(b, 'osric', { r: 1.7, life: T * 0.8 }); fx.rings(b, 'osric', { r: 5, n: 3, inw: 1, life: T }); fx.shine(b, 'osric', { k: 10, life: T }); fx.after(T, () => { fx.splat(x.me.at(0.55), 'osric', { r: 1.7, life: 0.5 }); fx.rings(b, 'osric', { r: 5, n: 2, life: 0.6 }); }); },
    },
  },
  sionna: { // a line of water, straight through and out at the back
    quick: { h: (fx, x, f) => { const p = f.at(0.6); fx.gash(p, 'sionna', { r: 1.35, wide: 0.15, roll: -0.75, side: -1, life: 0.32 }); fx.splat(p, 'sionna', { r: 1.0, life: 0.42, dir: fx.tilt(p, blow(x, f)) }); fx.shine(low(f.home), 'sionna', { k: 6, life: 0.35 }); } },
    strong: {
      up: (fx, x) => fx.brew(x, 'sionna', tipTop(x), { r: 0.22, light: 8 }),
      g: (fx, x) => fx.stream(() => x.me.at(0.6), x.foe.at(0.6), 'sionna', { n: 26, spread: 0.9, fan: 0.03, speed: 20, over: x.D * 0.8, s: [0.04, 0.16], l: [1.0, 2.6] }),
      hold: (fx, x, f, T) => { const d = blow(x, f), p = f.at(0.58), b = low(f.home); fx.stream(p.clone().addScaledVector(d, -1.6), p.clone().addScaledVector(d, 6), 'sionna', { n: 74, spread: 0.55, fan: 0.055, speed: 21, over: T, past: 2, s: [0.06, 0.36], l: [1.2, 4.2] }); fx.core(p, 'sionna', { r: 0.42, life: T }); fx.rift(b.clone().addScaledVector(d, -0.6), b.clone().addScaledVector(d, 4.2), 'sionna', { wide: 0.6, sec: 0.18, life: T + 1.0 }); fx.fury(b, 'sionna', { r: 1.5, life: T }); fx.shine(b, 'sionna', { k: 10, life: T }); },
      burst: (fx, x, f) => { const p = f.at(0.58), a = fx.tilt(p, blow(x, f)); boom(fx, f, 'sionna', { r: 2.4, dir: a }); fx.gash(p, 'sionna', { r: 3.2, wide: 0.30, roll: a, life: 0.44 }); fx.water(p, 36, { speed: 7, up: 3 }); },
    },
    skill: {
      up: (fx, x) => fx.brew(x, 'sionna', tipTop(x), { r: 0.16, far: 1.6, light: 7 }),
      hold: (fx, x, f, T) => { const b = low(f.home); fx.whirl(b, 'sionna', { r0: 1.5, r1: 0.9, h: 2.8, life: T + 0.08, spin: 2.6, dense: 0.6 }); fx.rings(b, 'sionna', { r: 5, n: 4, inw: 1, life: T, gap: 0.12 }); fx.shine(b, 'sionna', { k: 10, life: T }); },
      burst: (fx, x, f) => { boom(fx, f, 'sionna', { r: 1.8, wash: 0.6, ring: 4 }); fx.tower(low(f.home), 'sionna', { r: 0.6, h: 6, life: 0.6, shut: 0.35, front: -0.4 }); },
    },
  },
  rafferty: { // spray and brass
    quick: { h: (fx, x, f) => { const p = f.at(0.6); fx.splat(p, 'rafferty', { r: 1.05, life: 0.44 }); fx.rings(low(f.home), 'rafferty', { r: 2.2, n: 1, life: 0.45 }); fx.shine(low(f.home), 'rafferty', { k: 6, life: 0.35 }); } },
    strong: {
      up: (fx, x) => fx.brew(x, 'rafferty', () => x.me.bone('wheel') || x.me.hand(0), { r: 0.24, light: 8 }),
      h: (fx, x, f, n = 0) => { const p = f.at(0.5 + (n % 3) * 0.12); fx.gash(p, 'rafferty', { r: 1.5 + 0.2 * n, wide: 0.18, roll: 0.5 + n * 1.3, side: n % 2 ? -1 : 1, life: 0.30 }); fx.splat(p, 'rafferty', { r: 1.1 + 0.14 * n, life: 0.42 }); fx.rings(low(f.home), 'rafferty', { r: 2.6 + 0.4 * n, n: 1, life: 0.45 }); fx.shine(low(f.home), 'rafferty', { k: 8, life: 0.35 }); },
      hold: (fx, x, f, T) => { const b = low(f.home); fx.whirl(b, 'rafferty', { r0: 1.2, r1: 1.6, h: 3.2, life: T + 0.08, spin: 3, dense: 0.56 }); fx.fury(b, 'rafferty', { r: 1.6, life: T }); fx.shine(b, 'rafferty', { k: 10, life: T }); },
      burst: (fx, x, f) => { boom(fx, f, 'rafferty', { r: 2.2 }); fx.splat(f.at(0.6), ['#2b1a05', '#e5a522', '#ffe9a0', '#ffffff'], { kind: 2, r: 1.7, life: 0.5, wait: 0.05 }); fx.water(f.at(0.6), 30, { speed: 6, up: 4 }); },
    },
    skill: { up: (fx, x) => fx.rings(low(x.me.home), 'rafferty', { r: 3.4, n: 3, inw: 1, life: x.T, wide: 0.16 }), g: (fx, x) => fx.after(1.15, () => { const p = x.me.wheelAt || x.me.at(1.1); fx.splat(p.clone(), ['#2b1a05', '#e5a522', '#ffe9a0', '#ffffff'], { kind: 2, r: 1.7, life: 0.5 }); fx.rings(middle(x.team), 'rafferty', { r: 6.5, n: 2, life: 0.7 }); }) },
  },
  /* ============================== Grove ============================== */
  yew: { // the cut is made first and is only seen afterwards
    quick: { h: (fx, x, f) => { const p = f.at(0.62); fx.gash(p, 'yew', { r: 1.25, wide: 0.15, roll: 0.75, life: 0.30 }); fx.gash(p, 'yew', { r: 1.25, wide: 0.15, roll: -0.75, side: -1, life: 0.30, wait: 0.05 }); fx.splat(p, 'yew', { r: 0.85, life: 0.40, wait: 0.05 }); fx.shine(low(f.home), 'yew', { k: 6, life: 0.35 }); } },
    strong: {
      up: (fx, x) => { fx.brew(x, 'yew', () => x.me.tip(0)[1].lerp(x.me.tip(1)[1], 0.5), { kind: 2, r: 0.18, light: 8 }); fx.whirl(low(x.me.home), 'yew', { r0: 1.1, r1: 1.5, h: 2.6, life: x.T, spin: 1.2, dense: 0.34 }); },
      h: (fx, x, f, n = 0) => { const p = f.at(0.58); fx.gash(p, 'yew', { r: 2.3, wide: 0.26, roll: n ? -0.72 : 0.78, side: n ? -1 : 1, life: 0.36 }); if (!n) { fx.splat(p, 'yew', { r: 1.2, life: 0.42 }); fx.shine(low(f.home), 'yew', { k: 9, life: 0.4 }); } },
      hold: (fx, x, f, T) => { const b = low(f.home), p = f.at(0.58), thin = ['#1e1a04', '#5fa526', '#fffbe0', '#ffffff']; for (const [r, s] of [[0.78, 1], [-0.72, -1]]) fx.gash(p, thin, { kind: 2, r: 2.5, wide: 0.045, roll: r, side: s, life: T + 0.12 }); fx.whirl(b, 'yew', { r0: 1.3, r1: 2.2, h: 4.2, life: T + 0.1, spin: 1.5, dense: 0.50 }); fx.rings(b, 'yew', { r: 5, n: 2, inw: 1, life: T }); fx.shine(b, 'yew', { k: 9, life: T }); },
      burst: (fx, x, f) => { const p = f.at(0.58), b = low(f.home); fx.gash(p, 'yew', { r: 3.6, wide: 0.46, roll: 0.78, life: 0.46 }); fx.gash(p, 'yew', { r: 3.6, wide: 0.46, roll: -0.72, side: -1, life: 0.46 }); boom(fx, f, 'yew', { r: 2.3 }); fx.fury(b, 'yew', { r: 1.9, life: 0.4 }); fx.leaves(p, 40, { speed: 8, up: 5, size: 0.12 }); },
    },
    skill: {
      up: (fx, x) => fx.brew(x, 'yew', () => V(x.me.home.x, 0.4, x.me.home.z), { kind: 2, r: 0.18, far: 2.0, light: 7 }),
      hold: (fx, x, f, T) => { const b = low(x.me.home); for (let i = 0; i < 6; i++) { const a = i / 6 * TAU + 0.3; fx.rift(V(b.x + Math.sin(a) * 3.0, 0, b.z + Math.cos(a) * 3.0), b, 'yew', { kind: 4, wide: 0.34, sec: 0.35, over: 0, life: T + 0.8 }); } fx.whirl(b, 'yew', { r0: 1.0, r1: 1.4, h: 3.0, life: T + 0.1, dense: 0.5 }); fx.rise(b, 'yew', { n: 26, r: 1.0, over: T, kind: 4, s: [0.05, 0.12], l: [0.3, 0.8] }); fx.shine(b, 'yew', { k: 10, life: T }); fx.after(T, () => { fx.splat(x.me.at(0.55), 'yew', { r: 1.6, life: 0.5 }); fx.rings(b, 'yew', { r: 4.5, n: 2, life: 0.6 }); }); },
    },
  },
  lumi: { // light comes down like something heavy
    quick: { h: (fx, x, f) => { const p = f.at(0.6); fx.splat(p, 'lumi', { r: 1.05, kind: 2, life: 0.46 }); fx.rings(low(f.home), 'lumi', { r: 2.0, n: 1, life: 0.45 }); fx.shine(low(f.home), 'lumi', { k: 7, life: 0.4 }); } },
    strong: {
      up: (fx, x) => fx.brew(x, 'lumi', () => x.me.bone('lan1') || x.me.tip()[1], { kind: 2, r: 0.22, light: 9 }),
      g: (fx, x) => { const b = low(x.foe.home); fx.tower(b, 'lumi', { kind: 2, r: 0.20, life: x.D + 0.05, shut: 0.95 }); fx.rings(b, 'lumi', { r: 3.6, n: 3, inw: 1, life: x.D }); fx.shine(b, 'lumi', { k: 6, life: x.D }); },
      hold: (fx, x, f, T) => { const b = low(f.home); fx.tower(b, 'lumi', { kind: 2, r: 1.0, life: T + 0.1 }); fx.fury(b, 'lumi', { kind: 2, r: 2.0, life: T }); fx.rings(b, 'lumi', { r: 7, n: 4, gap: 0.16, life: T + 0.3, wide: 0.36 }); fx.rise(b, 'lumi', { n: 30, r: 1.7, high: 5, speed: 8, over: T, s: [0.02, 0.06] }); fx.shine(b, 'lumi', { k: 15, life: T + 0.1 }); },
      burst: (fx, x, f) => { const b = low(f.home); boom(fx, f, 'lumi', { r: 2.4, kind: 2 }); for (let i = 0; i < 9; i++) { const a = i / 9 * TAU; fx.bloom(V(b.x + Math.cos(a) * rnd(0.8, 1.5), 0, b.z + Math.sin(a) * rnd(0.8, 1.5)), pick(['#ffd76a', '#f29ab0', '#fff0c8']), rnd(0.12, 0.18), 1.5, i * 0.02); } fx.spray(f.at(0.6), 40, { f: F.ember, c: hot('#ffe07a', 4), s: 0.036, speed: 5, up: 2, g: 0.4, drag: 1.4, life: 1.5, wob: 7 }); },
    },
    skill: {
      up: (fx, x) => fx.brew(x, 'lumi', () => x.me.bone('lan1') || x.me.tip()[1], { kind: 2, r: 0.17, far: 1.8, light: 7 }),
      hold: (fx, x, f, T) => { const c = middle(x.team); fx.rings(c, 'lumi', { r: 8.5, n: 4, gap: 0.15, life: 1.4, wide: 0.32 }); fx.rise(c, 'lumi', { n: 46, r: 4.6, high: 4.5, speed: 3.4, over: T * 1.2, s: [0.02, 0.05], l: [0.2, 0.7] }); x.team.forEach((a, i) => fx.after(0.12 + i * 0.09, () => { const b = low(a.home); fx.tower(b, 'lumi', { kind: 2, r: 0.42, life: T, front: -0.5 }); fx.shine(b, 'lumi', { k: 8, life: T + 0.2, man: 0 }); fx.after(T - 0.1, () => fx.splat(a.at(0.6), 'lumi', { kind: 2, r: 1.0, life: 0.45 })); })); },
    },
  },
  hesper: { // everything she touches gives its strength back to the wood
    quick: { g: (fx, x) => fx.stream(x.me.hand(1), x.foe.at(0.6), 'hesper', { kind: 4, n: 16, spread: 0.6, fan: 0.05, speed: x.me.home.distanceTo(x.foe.home) / x.D, over: x.D * 0.35, s: [0.04, 0.13], l: [0.4, 1.1] }), h: (fx, x, f) => { const p = f.at(0.62); fx.splat(p, 'hesper', { r: 1.2, kind: 4, life: 0.5 }); fx.shine(low(f.home), 'hesper', { k: 6, life: 0.4 }); } },
    strong: {
      up: (fx, x) => fx.brew(x, 'hesper', palms(x), { kind: 4, r: 0.18, light: 8 }),
      g: (fx, x) => { for (const s of [-0.7, 0, 0.7]) fx.rift(V(x.me.home.x + s, 0, x.me.home.z), low(x.foe.home), 'hesper', { kind: 4, wide: 0.42, sec: x.D * 0.95, over: 0, life: x.D + 1.4 }); },
      hold: (fx, x, f, T) => { const b = low(f.home); fx.whirl(b, 'hesper', { kind: 4, r0: 1.7, r1: 0.9, h: 3.4, life: T + 0.1, spin: 1.8, dense: 0.54 }); fx.fury(b, 'hesper', { kind: 4, r: 1.7, life: T }); fx.stream(() => f.at(0.6), () => x.me.at(0.7), 'hesper', { kind: 2, n: 44, spread: 0.7, fan: 0.02, speed: 9, over: T * 0.85, s: [0.02, 0.09], l: [0.4, 1.4] }); fx.core(palms(x), 'hesper', { kind: 4, r: 0.22, life: T + 0.2 }); fx.shine(b, 'hesper', { k: 9, life: T }); },
      burst: (fx, x, f) => { boom(fx, f, 'hesper', { r: 2.2, kind: 4 }); fx.toss('leaf', f.at(0.8), 40, { colors: ['#6b4a2a', '#c98a3f', '#e8c47a'], speed: 5, up: 3, g: 2, drag: 1.4, wob: 7, life: 2.2, size: 0.10, spread: 0.6 }); },
    },
    skill: {
      up: (fx, x) => fx.brew(x, ['#2a1638', '#8a5ad0', '#e8c8ff', '#ffffff'], palms(x), { kind: 2, r: 0.16, far: 1.8, light: 6 }),
      hold: (fx, x, f, T) => { const w = ['#2a1638', '#8a5ad0', '#e8c8ff', '#ffffff'], b = low(f.home); fx.whirl(b, w, { kind: 4, r0: 1.0, r1: 1.7, h: 3.2, life: T + 0.3, spin: 0.7, dense: 0.40 }); fx.rings(b, w, { r: 5, n: 3, life: 1.1, wide: 0.24 }); fx.rise(b, w, { n: 24, r: 1.0, speed: 2.4, high: 2.6, over: T }); fx.night2(w); fx.shine(b, w, { k: 8, life: T + 0.3 }); },
      burst: (fx, x, f) => fx.splat(f.at(0.95), ['#2a1638', '#8a5ad0', '#e8c8ff', '#ffffff'], { kind: 2, r: 1.5, life: 0.6 }),
    },
  },
  reed: { // hooves, chaff and willow
    quick: { h: (fx, x, f) => { const p = f.at(0.64); fx.gash(p, 'reed', { r: 1.5, wide: 0.13, roll: -0.55, life: 0.32 }); fx.splat(p, 'reed', { r: 0.95, life: 0.42 }); fx.shine(low(f.home), 'reed', { k: 6, life: 0.35 }); } },
    strong: {
      up: (fx, x) => { const p = () => x.ram ? x.ram.at(0.6) : x.me.at(0.6); fx.brew(x, 'reed', p, { kind: 4, r: 0.22, light: 8 }); },
      g: (fx, x) => { const R = x.ram, a = R ? R.root.position : x.me.home; fx.stream(V(a.x, 0.7, a.z), x.foe.at(0.45), 'reed', { n: 34, spread: 1.5, fan: 0.02, speed: 15, over: x.D * 0.9, s: [0.05, 0.22], l: [0.8, 2.2] }); fx.rift(low(a), low(x.foe.home), 'reed', { kind: 4, wide: 0.6, sec: x.D * 0.96, over: 0.2, life: x.D + 1.4 }); },
      hold: (fx, x, f, T) => { const b = low(f.home), d = x.ram ? way(x.ram.root.position, f.home) : blow(x, f), p = f.at(0.5); fx.stream(p.clone().addScaledVector(d, -0.8), p.clone().addScaledVector(d, 5), 'reed', { n: 40, spread: 1.3, fan: 0.12, speed: 13, over: T, s: [0.06, 0.26], l: [0.8, 2.6] }); fx.fury(b, 'reed', { r: 1.9, life: T }); fx.rings(b, 'reed', { r: 6, n: 4, gap: 0.15, life: T + 0.3, wide: 0.4 }); fx.shine(b, 'reed', { k: 10, life: T }); },
      burst: (fx, x, f) => { const p = f.at(0.55), d = x.ram ? way(x.ram.root.position, f.home) : blow(x, f); boom(fx, f, 'reed', { r: 2.4, dir: fx.tilt(p, d), ring: 6 }); fx.tower(low(f.home), 'reed', { kind: 4, r: 0.8, life: 0.6, shut: 0.35, front: -0.5 }); fx.leaves(p, 40, { speed: 8, up: 5, size: 0.12 }); },
    },
    ram: { h: (fx, x, f) => { const p = f.at(0.5); fx.splat(p, 'reed', { r: 1.1, life: 0.42 }); fx.rings(low(f.home), 'reed', { r: 2.4, n: 1, life: 0.45 }); } },
    skill: {
      up: (fx, x) => { const p = low(x.view ? x.view.ramHome(x.me) : x.me.home); fx.brew(x, 'reed', () => V(p.x, 0.7, p.z), { kind: 4, r: 0.24, floor: 0, light: 8 }); fx.rings(p, 'reed', { r: 3.4, n: 3, inw: 1, life: x.T }); },
      hold: (fx, x, f, T) => { const p = low(x.view.ramHome(x.me)); fx.whirl(p, 'reed', { r0: 1.2, r1: 1.7, h: 3.0, life: T + 0.1, dense: 0.52 }); spokes(fx, p, 'reed', 5, 1.9, { kind: 4, life: T + 0.9 }); fx.fury(p, 'reed', { r: 1.6, life: T * 0.8 }); fx.shine(p, 'reed', { k: 10, life: T }); fx.after(T, () => { fx.splat(V(p.x, 0.8, p.z), 'reed', { r: 1.8, life: 0.5 }); fx.rings(p, 'reed', { r: 5, n: 2, life: 0.6 }); }); },
    },
  },
  /* ============================== Storm ============================== */
  kit: { // gone before the thunder
    quick: { g: (fx, x) => { [0.14, 0.26, 0.38].forEach(q => fx.ghost(x.me, 'kit', { life: 0.3, wait: x.D * q })); fx.stream(() => x.me.at(0.5), x.foe.at(0.5), 'kit', { kind: 2, n: 14, spread: 0.7, fan: 0.02, speed: 22, over: x.D * 0.6, s: [0.02, 0.07], l: [1, 2.4] }); }, h: (fx, x, f) => { const p = f.at(0.58); fx.splat(p, 'kit', { r: 1.1, life: 0.40, dir: fx.tilt(p, blow(x, f)) }); fx.gash(p, 'kit', { r: 1.4, wide: 0.12, roll: 0.35, life: 0.26 }); fx.shine(low(f.home), 'kit', { k: 9, life: 0.3 }); } },
    strong: {
      up: (fx, x) => fx.brew(x, 'kit', () => x.me.bone('ball_r') || x.me.at(0.05), { r: 0.20, light: 9 }),
      g: (fx, x) => { [0.12, 0.22, 0.32].forEach(q => fx.ghost(x.me, 'kit', { life: 0.34, wait: x.D * q })); [0.55, 0.95, 1.2].forEach(q => fx.ghost(x.me, 'kit', { life: 0.3, wait: q })); fx.stream(() => x.me.at(0.5), x.foe.at(0.5), 'kit', { kind: 2, n: 30, spread: 1.1, fan: 0.02, speed: 26, over: x.D * 0.7, s: [0.03, 0.12], l: [1.4, 4] }); },
      h: (fx, x, f, n = 0) => { const p = f.at([0.55, 0.7, 0.6][n % 3]); fx.gash(p, 'kit', { r: 1.8 + 0.35 * n, wide: 0.20 + 0.04 * n, roll: [0.45, -0.85, 1.35][n % 3], side: n % 2 ? -1 : 1, life: 0.30 }); fx.splat(p, 'kit', { r: 1.1 + 0.2 * n, life: 0.36 }); fx.shine(low(f.home), 'kit', { k: 12, life: 0.3 }); },
      hold: (fx, x, f, T) => { const b = low(f.home); fx.tower(b, 'kit', { r: 0.8, life: T + 0.1 }); fx.fury(b, 'kit', { r: 1.8, life: T }); fx.whirl(b, 'kit', { r0: 0.9, r1: 1.5, h: 3.4, life: T, spin: 2.2 }); fx.shine(b, 'kit', { k: 20, life: T, flick: 0.5 }); },
      burst: (fx, x, f) => { boom(fx, f, 'kit', { r: 2.3, wash: 0.8 }); spokes(fx, low(f.home), 'kit', 5, 2.2, { life: 0.7 }); },
    },
    skill: {
      up: (fx, x) => fx.brew(x, 'kit', () => x.me.bone('ball_r') || x.me.at(0.05), { r: 0.17, far: 1.7, light: 8 }),
      hold: (fx, x, f, T) => { const b = low(x.me.home); fx.tower(b, 'kit', { r: 0.72, life: T * 0.7, front: -0.5 }); fx.whirl(b, 'kit', { r0: 0.8, r1: 1.2, h: 2.6, life: T + 0.2, spin: 2.6 }); fx.fury(b, 'kit', { r: 1.6, life: T }); fx.shine(b, 'kit', { k: 18, life: T, flick: 0.5 }); for (let i = 0; i < 4; i++) fx.ghost(x.me, 'kit', { life: 0.5, wait: i * 0.16 }); fx.after(T, () => { fx.splat(x.me.at(0.55), 'kit', { r: 1.6, life: 0.45 }); fx.rings(b, 'kit', { r: 4.6, n: 2, life: 0.5 }); }); },
    },
  },
  juno: { // two flags cross, and the sky takes it for an order
    quick: { g: (fx, x) => fx.stream(x.me.tip()[1], x.foe.at(0.6), 'juno', { kind: 3, n: 7, spread: 0.3, fan: 0.02, speed: x.me.home.distanceTo(x.foe.home) / x.D * 1.2, over: x.D * 0.3, s: [0.14, 0.24], l: [1.0, 2.2] }), h: (fx, x, f) => { const p = f.at(0.6); fx.splat(p, 'juno', { r: 1.2, life: 0.40 }); fx.gash(p, 'juno', { r: 1.1, wide: 0.10, roll: -0.6, life: 0.26 }); fx.shine(low(f.home), 'juno', { k: 9, life: 0.3 }); } },
    strong: {
      up: (fx, x) => fx.brew(x, 'juno', () => x.me.at(1.15), { r: 0.24, light: 9 }),
      g: (fx, x) => { const c = middle(x.foes), p = V(c.x, 3.9, c.z); fx.gash(p, 'juno', { kind: 2, r: 3.0, wide: 0.22, roll: 0.78, life: x.D + 0.9 }); fx.gash(p, 'juno', { kind: 2, r: 3.0, wide: 0.22, roll: -0.78, side: -1, life: x.D + 0.9, wait: 0.12 }); x.foes.forEach(f => fx.rings(low(f.home), 'juno', { r: 3, n: 2, inw: 1, life: x.D })); },
      hold: (fx, x, f, T, i) => { const b = low(f.home); fx.tower(b, 'juno', { r: 0.62, life: T + 0.1, wait: i * 0.05 }); fx.fury(b, 'juno', { r: 1.5, life: T, wait: i * 0.05 }); fx.shine(b, 'juno', { k: 16, life: T, flick: 0.55, man: i === 1 ? 1 : 0 }); for (let k = 0; k < 3; k++) fx.after(k * T * 0.3 + i * 0.06, () => fx.bolt(V(b.x + rnd(-1.5, 1.5), 9, b.z - 0.5), V(b.x + rnd(-0.3, 0.3), 0.1, b.z), { w: 0.07, life: 0.22, rough: 0.16, forks: 2, k: 4 })); },
      burst: (fx, x, f, d, i) => boom(fx, f, 'juno', { r: 1.8, ring: 3.4, wash: 0.8, i }),
    },
    skill: {
      up: (fx, x) => fx.brew(x, ['#06240f', '#25b84c', '#a6ffb8', '#ffffff'], () => x.me.tip(0)[1], { kind: 2, r: 0.17, far: 1.7, light: 7 }),
      hold: (fx, x, f, T) => { const w = ['#06240f', '#25b84c', '#a6ffb8', '#ffffff'], c = middle(x.team); fx.night2(w); fx.rings(c, w, { r: 8, n: 3, life: 1.1, wide: 0.32 }); x.team.forEach((a, i) => fx.after(0.08 + i * 0.12, () => { const b = low(a.home); fx.tower(b, w, { kind: 2, r: 0.44, life: T, front: -0.4 }); fx.rise(b, w, { n: 20, r: 0.8, speed: 9, high: 4, over: T * 0.9, l: [0.6, 1.6] }); fx.shine(b, w, { k: 8, life: T, man: 0 }); fx.after(T - 0.15, () => fx.splat(a.at(0.6), w, { kind: 2, r: 1.0, life: 0.42 })); })); },
    },
  },
  dray: { // everything he was hit with, given back
    quick: { h: (fx, x, f) => { const p = f.at(0.6), b = low(f.home); fx.splat(p, 'dray', { r: 1.45, life: 0.48, dir: fx.tilt(p, blow(x, f)) }); fx.rings(b, 'dray', { r: 3, n: 1, life: 0.45 }); fx.wash(p, 'dray', { k: 0.35, life: 0.18 }); fx.shine(b, 'dray', { k: 12, life: 0.35 }); } },
    strong: {
      up: (fx, x) => { fx.brew(x, 'dray', () => x.me.hand(0), { r: 0.30, far: 2.8, light: 11 }); fx.whirl(low(x.me.home), 'dray', { r0: 1.2, r1: 1.5, h: 3.0, life: x.T, spin: 1.4 }); },
      g: (fx, x) => fx.stream(() => x.me.at(0.5), x.foe.at(0.5), 'dray', { n: 18, spread: 1.0, fan: 0.03, speed: 17, over: x.D * 0.7, s: [0.10, 0.22], l: [1.2, 2.6] }),
      hold: (fx, x, f, T) => { const b = low(f.home), p = f.at(0.6); fx.core(p, 'dray', { r: 0.42, life: T, k: 0.8, size: u => 0.35 + 0.65 * u }); fx.whirl(b, 'dray', { r0: 1.4, r1: 2.3, h: 4.4, life: T + 0.1, spin: 2.0 }); fx.fury(b, 'dray', { r: 1.8, life: T, k: 0.8 }); fx.tower(b, 'dray', { r: 0.8, life: T + 0.05, wait: 0.15 }); spokes(fx, b, 'dray', 6, 2.8, { life: T + 0.7 }); fx.shine(b, 'dray', { k: 18, life: T, flick: 0.5 }); for (let k = 0; k < 4; k++) fx.after(k * T / 4, () => { const a = rnd(0, TAU); fx.bolt(p, V(p.x + Math.cos(a) * 2.4, rnd(0.1, 2.4), p.z + Math.sin(a) * 2.0), { w: 0.06, life: 0.2, forks: 1 }); }); },
      burst: (fx, x, f) => { boom(fx, f, 'dray', { r: 2.9, wash: 1.1, ring: 7 }); fx.vol('boom', f.at(0.5), { s: 0.9, life: 0.8, hot: 0.4 }); },
    },
    skill: {
      up: (fx, x) => fx.brew(x, 'dray', () => x.me.hand(0), { r: 0.20, far: 2.0, light: 8 }),
      hold: (fx, x, f, T) => { const b = low(x.me.home); fx.tower(b, 'dray', { r: 0.85, life: T * 0.8, front: -0.5 }); fx.fury(b, 'dray', { r: 1.8, life: T }); x.team.forEach((a, i) => { if (a !== x.me) fx.rift(b, low(a.home), 'dray', { wide: 0.45, sec: 0.25, over: 0, life: T + 0.6 }); fx.after(0.22 + i * 0.05, () => { const q = low(a.home); fx.whirl(q, 'dray', { r0: 0.85, r1: 0.8, h: 2.2, life: T, spin: 1.6 }); fx.shine(q, 'dray', { k: 10, life: T, man: 0, flick: 0.4 }); }); }); fx.wash(x.me.at(1.2), 'dray', { k: 0.6 }); fx.rings(b, 'dray', { r: 7, n: 2, life: 0.8, wait: 0.2 }); },
    },
  },
  tara: { // two lines, one crossing
    quick: { h: (fx, x, f) => { const p = f.at(0.62); fx.splat(p, 'tara', { r: 1.05, kind: 2, life: 0.42, dir: fx.tilt(p, blow(x, f)) }); fx.gash(p, 'tara', { r: 1.3, wide: 0.12, roll: 0.0, life: 0.28 }); fx.shine(low(f.home), 'tara', { k: 8, life: 0.35 }); } },
    strong: {
      up: (fx, x) => fx.brew(x, 'tara', tipTop(x), { kind: 3, r: 0.22, light: 9 }),
      g: (fx, x) => { const A = x.foe, B = x.other, m = B ? A.home.clone().lerp(B.home, 0.5) : A.home.clone(); fx.rings(low(m), 'tara', { r: 5, n: 3, inw: 1, life: x.D }); if (B) for (const [p, q] of [[A, B], [B, A]]) fx.stream(p.at(0.5), q.at(0.5), 'tara', { kind: 2, n: 20, spread: 0.8, fan: 0.01, speed: 16, over: x.D * 0.6, wait: x.D * 0.35, s: [0.03, 0.10], l: [1, 2.6] }); },
      hold: (fx, x, f, T, i) => { if (i) return; const B = x.other, m = B ? x.foe.home.clone().lerp(B.home, 0.5) : f.home.clone(), b = low(m), p = V(m.x, 1.1, m.z); fx.gash(p, 'tara', { r: 3.4, wide: 0.34, roll: 0.42, life: 0.5 }); fx.gash(p, 'tara', { r: 3.4, wide: 0.34, roll: -0.42, side: -1, life: 0.5, wait: 0.05 }); fx.fury(b, 'tara', { kind: 3, r: 2.2, life: T }); fx.tower(b, 'tara', { kind: 3, r: 0.8, life: T, wait: 0.1 }); fx.core(p, 'tara', { kind: 3, r: 0.55, life: T }); spokes(fx, b, 'tara', 4, 3.0, { kind: 3, life: T + 0.6 }); fx.shine(b, 'tara', { k: 18, life: T, flick: 0.4 }); },
      burst: (fx, x, f, d, i) => boom(fx, f, 'tara', { r: 2.0, kind: 3, i, ring: 4 }),
    },
    skill: {
      up: (fx, x) => fx.brew(x, 'tara', tipTop(x), { kind: 2, r: 0.16, far: 1.7, light: 7 }),
      hold: (fx, x, f, T) => { const c = middle(x.team), L = x.team; fx.rings(c, 'tara', { r: 7.5, n: 3, life: 1.0, wide: 0.30 }); L.forEach((a, i) => { const n = L[(i + 1) % L.length]; if (n !== a) fx.rift(low(a.home), low(n.home), 'tara', { kind: 3, wide: 0.36, sec: 0.3, over: 0, life: T + 0.7 }); fx.after(i * 0.08, () => { const b = low(a.home); fx.whirl(b, 'tara', { kind: 3, r0: 0.9, r1: 0.9, h: 2.0, life: T, spin: 1.8 }); fx.shine(b, 'tara', { k: 9, life: T, man: 0 }); fx.after(T - 0.1, () => fx.splat(a.at(0.62), 'tara', { kind: 2, r: 1.0, life: 0.42 })); }); }); },
    },
  },
};
/* some abilities have a dark of their own colour */
FX.prototype.night2 = function (w) { const N = this.stage.night; if (N.k < 0.2) return; NIGHT.uNb.value.set(DARK.storm[1]).lerp(C(w[1]), 0.55); NIGHT.uNc.value.set(w[2]); };
for (const id in KITS) for (const k in KITS[id]) {
  const add = KITS[id][k], m = MOVES[id][k] || (MOVES[id][k] = {}); for (const part in add) { const was = m[part]; m[part] = was && 'gh'.includes(part) ? (fx, x, f, n) => { was(fx, x, f, n); add[part](fx, x, f, n); } : add[part]; }
}
/* a mark that goes off: the sign of the world that left it breaks open */
const REACT = { kiln: ['#062436', '#5cc3ea', '#d4f6ff', '#ffffff'], tide: 'kit', grove: 'brannoch', storm: 'yew', dusk: 'dusk', stone: 'stone', gale: 'gale', prism: 'prism' };
{ const was = FX.prototype.reaction; FX.prototype.reaction = function (world, at) { was.call(this, world, at); const w = REACT[world], b = low(at); this.star(at, w, { r: 1.25, n: { kiln: 6, tide: 12, grove: 9, storm: 7 }[world] || 8, fat: world === 'kiln' ? 0.7 : 1, life: 0.36 }); this.front(b, w, { kind: { kiln: 0, tide: 3, grove: 0, storm: 2 }[world] || 0, r1: world === 'tide' ? 4.2 : 1.9, h: 0.7, life: 0.6 }); if (world === 'kiln') this.spikes(b, w, { n: 9, r: 0.7, h: 0.8, wide: 0.12, life: 1.2, kind: 1 }); this.sign(b, world, w, { r: 1.05, life: 1.2, draw: 0.1 }); }; }
