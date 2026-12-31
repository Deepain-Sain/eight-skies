/* ------------------------------------------------------------------
   Bodies that belong to no team: clay doubles, the willow ram, and an
   empty place that can be aimed at. They move and act like fighters,
   so the camera and the effects can treat them the same way.
------------------------------------------------------------------- */
class Spot { // somewhere a fighter just was
  constructor(a) { this.home = a.home.clone(); this.yaw = a.yaw; this.h = a.h; this.big = a.big; this.size = a.size; this.wideHead = 1; this.world = a.world; this.root = { position: this.home, rotation: { y: a.yaw } }; this.asset = { info: {} }; }
  at(h = 0.55) { return V(this.home.x, this.h * this.big * h, this.home.z); } headAt() { return this.at(0.93); } topAt() { return this.size; } hand() { return this.at(0.7); } bone() { return null; } tip() { return [this.at(0.6), this.at(0.7)]; } ride() { return this; }
}
const CLAY = ['#a8623e', '#8f4f31', '#c07a52', '#6f3a24'];
FX.prototype.crumbs = function (at, n = 16, o = {}) { this.toss('stone', at, n, { colors: CLAY, size: 0.055, speed: 3.2, up: 2.6, life: 1.1, spread: 0.3, ...o }); this.dust(at, Math.ceil(n / 3), { s: 0.22 }); };

/* a clay copy of a fighter: the same body and the same move, in one colour */
class Double extends Actor {
  constructor(view, id, side, home, yaw) {
    super(view, id, side, home.x > 0.6 ? 2 : home.x < -0.6 ? 0 : 1); this.home = home.clone(); this.yaw = yaw; this.root.position.copy(home); this.root.rotation.y = yaw; this.clay = true; this.uni.uClay.value = 1; this.uni.uHeat.value = 1; this.age = -1; this.end = 0; this.up = 0;
    this.u = { id, f: FIGHTERS[id], world: FIGHTERS[id].world, side, slot: this.slot, hp: 1, maxHp: 1, shield: 0, mods: [], marks: {}, stun: 0, ko: false, act: null, ghost: true };
  }
  /* not clay but a memory of someone, made of sound and light: for whoever plays a teammate's attack once more */
  echo() { this.clay = false; this.sound = true; this.uni.uClay.value = this.uni.uHeat.value = 0; return this; }
  /* play a move in step with the one who made it */
  follow(a, key, lead = 0.5) { this.from = a; this.lead = Math.min(lead, a.wind * 0.6); this.rise = a.first && !a.charged ? Math.max(0.05, a.wind - this.lead - 0.62) : 0.04; const f = FIGHTERS[this.id][key]; this.part = { u: this.u, mv: { ...f, hits: a.mv.hits || f.hits }, key: f.form ? f.key : key, target: a.target, caught: null, phase: 'wind', t: 0, wind: this.lead, charged: false, first: true, hit: 0, strike: a.strike, recover: 0.5, other: a.other }; return this; }
  /* its clip while it plays that part: run in, then the blow at the right moment */
  scene() { const q = this.play, T1 = q.T - 0.18, c = this.asset.clips.quick, h = (c.h || [0.4])[0]; if (q.t < T1) this.loop(this.anim.has('run') ? 'run' : 'idle', 1.6, 0.1); else this.anim.play('quick', q.t < q.T ? mix(c.a || 0, h, clamp((q.t - T1) / 0.18)) : Math.min((c.n - 1) / c.fps, h + (q.t - q.T) * 0.7), 0.06); }
  leave() { if (this.end) return; this.end = 1e-4; this.u.act = null; this.home = this.root.position.clone(); if (this.sound) { this.view.fx.rings(low(this.home), 'tabor', { r: 3.2, n: 3, gap: 0.10, life: 0.7, wide: 0.24 }); this.view.fx.rise(low(this.home), 'tabor', { n: 26, r: 0.6, high: 3 }); Sound.fx('snap', 0.7); return; } this.view.fx.crumbs(this.at(0.55), 20, { spread: 0.45 }); this.view.fx.dust(this.root.position, 8); Sound.fx('crumble'); }
  update(dt, real) {
    const p = this.from; let t = null; if (this.play) { const q = this.play, r = this.root; q.t += dt; const foe = q.foe, d = foe.home.clone().sub(q.a).setY(0), L = d.length() || 1, goal = foe.home.clone().addScaledVector(d, -1.15 / L), T1 = q.T - 0.18, s = clamp((q.t - 0.16) / (T1 - 0.16)); this.home = q.a.clone().lerp(goal, q.t < T1 ? s * s * (1.5 - 0.5 * s) : 1); this.yaw = Math.atan2(d.x, d.z); r.position.copy(this.home); if (q.t > q.T + 0.62) this.leave(); if (this.end) this.play = null; }
    if (p && !this.end) {
      const live = p.u.act === p, A = this.part; t = p.phase === 'wind' ? p.t : p.wind + p.t;
      if (!live || p.phase === 'recover') this.leave(); else if (p.phase === 'wind') { const w = p.t - (p.wind - this.lead); A.phase = 'wind'; A.t = Math.max(0, w); this.u.act = w > 0 ? A : null; } else { A.phase = 'strike'; A.t = p.t; A.target = p.target; A.caught = p.caught; A.missed = p.missed; A.spot = p.spot; this.u.act = A; }
    }
    if (this.age < 0 && (t === null || t >= this.rise)) { this.age = 0; const b = low(this.root.position); if (this.sound) { this.view.fx.rings(b, 'tabor', { r: 3.6, n: 4, gap: 0.10, life: 0.8, wide: 0.26 }); this.view.fx.tower(b, 'tabor', { r: 0.7, h: 9, life: 0.7 }); Sound.fx('bell', 0.5); } else { this.view.fx.crumbs(V(b.x, 0.1, b.z), 14, { up: 3.4 }); this.view.fx.floor(b, { c: '#ff7a3a', k: 1.4, from: 0.3, to: 1.5, life: 0.8, kind: 5 }); Sound.fx('clay'); } }
    if (this.age >= 0) this.age += dt; const k = this.k = this.age < 0 ? 0 : easeOut(clamp(this.age / 0.42)); this.root.scale.setScalar(this.big); super.update(dt, real); // cloth is worked out at full size, then the whole figure is squashed
    const wob = 1 + 0.10 * Math.sin(this.age * 26) * Math.exp(-this.age * 5), b = this.big; this.root.scale.set(b * (1.5 - 0.5 * k) / wob, Math.max(0.02, b * k * wob), b * (1.5 - 0.5 * k) / wob); this.uni.uHeat.value = this.age < 0 || this.sound ? 0 : Math.max(0, 1 - this.age / 1.25); if (this.sound) { const e = 0.75 + 0.25 * Math.sin(this.age * 13), f = 1.6 * Math.exp(-Math.max(0, this.age) * 3.5); const U = this.uni.uFlash.value; U.r += 0.16 * e + f; U.g += 0.05 * e + f * 0.6; U.b += 0.34 * e + f; }
    if (this.end) { this.end += dt; this.uni.uFade.value = clamp(this.end / 0.6) * 1.08; this.blob.material.opacity *= 1 - clamp(this.end / 0.6); if (this.end > 0.62) this.dead = true; }
  }
  get unseen() { return this.age < 0; }
}

/* the ram: runs in, butts, runs home; or stands in front of somebody */
class Ram extends Actor {
  constructor(view, side, home, { clay = false, scale = 1, temp = false, wait = 0 } = {}) {
    super(view, 'ram', side, 1); this.home = home.clone(); this.post = home.clone(); this.root.position.copy(home); this.clay = clay; this.uni.uClay.value = clay ? 1 : 0; this.uni.uHeat.value = clay ? 1 : 0; this.scale = scale; this.big *= scale; this.size = 1.42 * this.big; this.temp = temp; this.age = -wait; this.end = 0; this.job = null; this.u = null; this.root.visible = false; this.root.scale.setScalar(this.big); this.anim.first = true;
  }
  get unseen() { return this.age < 0; }
  at(h = 0.55) { const v = this.root.position.clone(); v.y += 1.15 * this.big * h; return v; }
  headAt() { const b = this.I.by.head; return b ? b.getWorldPosition(V(0, 0, 0)) : this.at(0.9); }
  topAt() { return this.root.position.y + 1.42 * this.big; }
  spotBy(foe) { const d = foe.home.clone().sub(this.home).setY(0); const L = d.length() || 1; return foe.home.clone().addScaledVector(d, -(0.98 * this.big) / L); }
  hand() { return this.headAt(); }
  tip() { const h = this.headAt(); return [h.clone().add(V(0, 0.12, 0)), h.clone().add(V(0, -0.12, 0))]; }
  /* reach the rival exactly when the blow is due */
  charge(foe, hit) { this.goalP = this.spotBy(foe); this.job = { kind: 'charge', t: 0, hit, foe, a: this.root.position.clone(), b: this.goalP }; }
  /* stand in the way */
  guard(ally, from) { const d = from.home.clone().sub(ally.home).setY(0).normalize(); this.home = ally.home.clone().addScaledVector(d, 1.05); this.job = { kind: 'guard', t: 0, from, a: this.root.position.clone() }; return this.home.clone(); }
  relieve() { if (this.job && this.job.kind === 'guard') { this.home = this.post.clone(); this.job = { kind: 'back', t: 0, a: this.root.position.clone() }; } }
  struck() { this.hurt = 0.4; this.hitNew = 1; this.flash = 1; this.view.fx.leaves(this.at(0.6), 16, { speed: 4 }); }
  /* run through everything along a line */
  stampede(a, b, T, D) { this.job = { kind: 'run', t: 0, a: a.clone(), b: b.clone(), T, D, step: 0 }; this.home = b.clone(); this.root.position.copy(a); this.age = 1; }
  leave() { if (this.end) return; this.end = 1e-4; const fx = this.view.fx, c = this.at(0.5); if (this.clay) fx.crumbs(c, 24, { spread: 0.5 }); else { fx.leaves(c, 34, { speed: 4.5, up: 3, spread: 0.6 }); fx.toss('leaf', c, 14, { colors: ['#a8813f', '#8f6a32', '#77562a'], size: 0.09, speed: 4, up: 3, spread: 0.5 }); } Sound.fx(this.clay ? 'crumble' : 'rustle'); }
  update(dt, real) {
    this.dt = dt; const r = this.root, fx = this.view.fx, st = this.view.stage, j = this.job, B = this.big, was = this.age; this.age += dt; this.hurt = Math.max(0, this.hurt - dt); this.flash = Math.max(0, this.flash - real * 6); this.uni.uFlash.value.setScalar(this.flash * this.flash * 0.30); if (this.clay) this.uni.uHeat.value = Math.max(0, 1 - Math.max(0, this.age) / 1.2);
    if (was < 0 && this.age >= 0 || was === 0) this.born(); let yaw = this.side ? 0 : Math.PI, y = 0; const k = clamp(this.age / 0.55);
    if (this.hurt > 0 && !(j && j.kind === 'charge')) { if (this.hitNew) { this.lt = 0; this.hitNew = 0; this.anim.name = null; } this.once('hit', 1.2, 0.05); if (j && j.kind === 'guard') { j.t += dt; r.position.lerp(this.home, 1 - Math.exp(-dt * 14)); yaw = Math.atan2(j.from.home.x - this.home.x, j.from.home.z - this.home.z); } }
    else if (!j) { this.loop(this.age < 1.3 && this.age > 0.2 && this.scale === 1 ? 'call' : 'idle', 1, 0.2); r.position.lerp(this.home, 1 - Math.exp(-dt * 8)); const f = this.view.focusOf(this); if (f) yaw = Math.atan2(f.home.x - r.position.x, f.home.z - r.position.z); }
    else {
      j.t += dt;
      if (j.kind === 'charge') {
        const T1 = j.hit - 0.17, d = j.b.clone().sub(j.a); yaw = Math.atan2(d.x, d.z);
        if (j.t < T1) { const u = clamp(j.t / T1), q = u * u * (1.6 - 0.6 * u); r.position.copy(j.a).lerp(j.b, q * 0.92); this.loop('run', 1.5 + u, 0.08); if (Math.random() < 0.7) fx.dust(r.position, 1, { speed: 0.9 }); }
        else if (j.t < j.hit + 0.34) { const u = clamp((j.t - T1) / 0.17), c = this.asset.clips.quick; r.position.copy(j.a).lerp(j.b, 0.92 + 0.08 * u); this.anim.play('quick', j.t < j.hit ? c.a + (c.h[0] - c.a) * u : c.h[0] + (j.t - j.hit) * 0.8, 0.07); }
        else if (this.temp) this.leave(); else { this.job = { kind: 'back', t: 0, a: r.position.clone() }; }
      } else if (j.kind === 'back') { const u = clamp(j.t / 0.7), d = this.home.clone().sub(j.a); r.position.copy(j.a).lerp(this.home, mid(u)); this.anim.play('back', u * this.anim.len('back'), 0.1); y = Math.sin(u * Math.PI) * 0.18; yaw = d.lengthSq() > 0.01 ? Math.atan2(-d.x, -d.z) : yaw; if (u >= 1) this.job = null; }
      else if (j.kind === 'guard') { const u = clamp(j.t / 0.22); r.position.copy(j.a).lerp(this.home, mid(u)); yaw = Math.atan2(j.from.home.x - this.home.x, j.from.home.z - this.home.z); if (u < 1) this.loop('run', 1.8, 0.06); else this.loop('idle', 1, 0.12); y = Math.sin(u * Math.PI) * 0.3; if (j.t > 3.2) this.relieve(); }
      else if (j.kind === 'run') { const u = clamp(j.t / j.D); r.position.copy(j.a).lerp(j.b, u); yaw = Math.atan2(j.b.x - j.a.x, j.b.z - j.a.z); this.loop('run', 0.95, 0.05); if ((j.step -= dt) <= 0) { j.step = 0.13; st.shake = Math.max(st.shake, 0.4); fx.dust(r.position, 6, { s: 0.5, speed: 2.6 }); fx.leaves(this.at(0.7), 5, { speed: 3, size: 0.12, spread: 0.8 }); } if (u >= 1) { this.dead = true; } }
    }
    if (this.rail) yaw = this.riding(dt, yaw);
    r.position.y = y + (k < 1 ? -(1 - easeOut(k)) * 1.25 * B : 0); let d = yaw - r.rotation.y; d = Math.atan2(Math.sin(d), Math.cos(d)); r.rotation.y += this.fresh === undefined ? d : d * (1 - Math.exp(-dt * 11)); this.fresh = 1; r.scale.set(B * (0.72 + 0.28 * k), B * (0.55 + 0.45 * easeOut(k)), B * (0.72 + 0.28 * k)); this.anim.update(dt || 1e-5); r.updateMatrixWorld(true);
    if (k < 1 && this.age > 0 && Math.random() < 0.8) fx.leaves(V(r.position.x, 0.2, r.position.z), 2, { up: 3, speed: 1.4, spread: 0.5 });
    this.blob.position.set(r.position.x, 0.012, r.position.z); this.blob.material.opacity = 0.55 * k; if (this.end) { this.end += dt; this.uni.uFade.value = clamp(this.end / 0.6) * 1.08; this.blob.material.opacity *= 1 - clamp(this.end / 0.6); if (this.end > 0.62) this.dead = true; }
  }
  born() { if (this.scale > 1 || this.birth) return; this.birth = 1; const b = low(this.home), fx = this.view.fx; if (this.clay) { fx.crumbs(V(b.x, 0.1, b.z), 16, { up: 3.4 }); Sound.fx('clay'); return; } fx.toss('leaf', V(b.x, 0.3, b.z), 12, { colors: ['#a8813f', '#8f6a32', '#7c8f3e'], size: 0.08, speed: 3, up: 4, spread: 0.4 }); fx.leaves(V(b.x, 0.4, b.z), 26, { up: 3.4, speed: 3 }); fx.floor(b, { c: '#c8e87a', k: 1.3, to: 1.9, life: 0.8, kind: 5 }); Sound.fx('rustle'); }
  mimic() { }
}

/* ---- being carried off along a rail of light ---- */
Actor.prototype.ride = function (P, D, o = {}) { this.rail = { c: new THREE.CatmullRomCurve3(P), D, t: -(o.wait || 0), ease: o.ease || (u => u), end: o.end, spin: o.spin || 0, hold: o.hold || 0, arc: o.arc || 0 }; return this; };
Actor.prototype.riding = function (dt, yaw) {
  const q = this.rail, r = this.root, ko = this.u && this.u.ko; q.t += dt; if (q.t < 0) return yaw; const u = clamp(q.t / q.D), e = clamp(q.ease(u)), p = q.c.getPoint(e), v = q.c.getTangent(e), fx = this.view.fx; r.position.x = p.x; r.position.z = p.z;
  if (!ko) { const c = this.asset.clips.hit; if (c) { this.anim.play('hit', Math.min((c.n - 1) / c.fps * 0.55, 0.10 + q.t * 0.25), 0.08); } this.lift = 0.05 + q.arc * Math.sin(u * Math.PI); }
  if (u < 1 && !q.arc && Math.random() < 0.9) fx.sparks(V(p.x, 0.06, p.z), 2, '#ffe27a', { dir: V(-v.x, 0.25, -v.z), cone: 0.35, speed: 4.5, s: 0.045, life: 0.3 });
  if (u >= 1 && (q.hold -= dt) <= 0) { this.rail = null; if (q.end) q.end(); } return ko ? r.rotation.y : Math.atan2(-v.x, -v.z) + q.spin * u; // they are dragged backwards
};
/* an S from one place to another that leaves room for someone coming the other way */
const track = (a, b, bow = 0.75) => { const d = b.clone().sub(a), n = V(-d.z, 0, d.x).normalize().multiplyScalar(bow); return [0, 0.16, 0.36, 0.5, 0.64, 0.84, 1].map(u => a.clone().addScaledVector(d, u).addScaledVector(n, Math.sin(u * TAU) * (u < 0.5 ? 1 : 1)).setY(0)); };

/* ---- what the view does with them ---- */
Object.assign(View.prototype, {
  /* everybody on stage */
  cast() { return [...this.actors.filter(a => a), ...this.extras]; },
  /* who a blow is really going to land on */
  foeOf(a) { return a.caught ? this.rams[a.caught.side] || null : a.target ? this.of(a.target) : a.spot || null; },
  /* the place a double grows: beside its maker, on the side with more room, a little ahead */
  beside(me, out = 1.05, ahead = 0.85) { const s = me.home.x > 0.5 ? -1 : 1, F = me.side ? 1 : -1; return V(me.home.x + s * out, 0, me.home.z + F * ahead); },
  makeDouble(u, a) { const me = this.of(u), D = new Double(this, a.mv.as, u.side, this.beside(me), me.yaw).follow(a, a.mv.asKey); if (u.f.skill.encore) D.echo(); this.extras.push(D); return D; },
  ramHome(me) { const F = me.side ? 1 : -1, s = me.home.x > 0.5 ? -1 : 1; return V(me.home.x + s * 0.95, 0, me.home.z + F * 1.15); },
  /* the ram for a charge: the one that is out, or one that comes only for this */
  ramFor(me, wait) { const R = !me.clay && this.rams[me.side]; if (R && !R.end) return R; const t = new Ram(this, me.side, this.ramHome(me), { clay: !!me.clay, temp: true, wait }); this.extras.push(t); return t; },
  /* two people change places, and change back when it is over */
  trade(A, B, D) {
    const a = A.home.clone(), b = B.home.clone(), P = track(a, b), Q = track(b, a); this.fx.rails(P, { life: D + 0.5 }); this.fx.rails(Q, { life: D + 0.5 }); A.home = b; B.home = a; A.ride(P, D, { ease: mid }); B.ride(Q, D, { ease: mid }); Sound.fx('rails');
    return () => { if (A.home !== b && B.home !== a) return; A.home = a; B.home = b; const P2 = track(b, a), Q2 = track(a, b); this.fx.rails(P2, { life: 0.8, a: 0.7 }); this.fx.rails(Q2, { life: 0.8, a: 0.7 }); if (!A.u.ko) A.ride(P2, 0.36, { ease: mid }); B.ride(Q2, 0.36, { ease: mid }); Sound.fx('rails', 0.7); };
  },
  extra(e, d) {
    const fx = this.fx, hud = this.hud;
    if (e === 'divert') { const A = this.of(d.from), B = d.to && this.of(d.to), me = this.of(d.u), a = d.act; if (!me.goalP && a.mv.style === 'melee') me.goalP = me.spotBy(A); hud.pop(A, 'Switched', 'react', WORLDS.storm); if (B) { a.undo = this.trade(A, B, 0.28); this.dir.retarget(B, A); } else { const h = A.home.clone(), s = h.x > 0.2 ? -1 : 1; a.spot = new Spot(A); const p = V(h.x + s * 1.3, 0, h.z + (A.side ? -0.7 : 0.7)), P = [h, V(h.x + s * 0.5, 0, h.z), V(h.x + s * 0.9, 0, p.z), p]; fx.rails(P, { life: 0.9 }); A.home = p; A.ride(P, 0.28, { ease: mid }); a.undo = () => { A.home = h; }; Sound.fx('rails'); this.dir.retarget(a.spot); this.dir.show(A); } }
    if (e === 'catch') { const R = this.rams[d.pet.side], me = this.of(d.u), A = this.of(d.t); if (R) { const h = R.guard(A, me); this.dir.retarget(R, A); if (d.act.mv.style === 'melee') { const v = me.home.clone().sub(h).setY(0).normalize(); me.goalP = h.addScaledVector(v, (REACH[me.id] || 1.5) * 0.95 + 0.35); } } }
    if (e === 'caught') { const R = this.rams[d.pet.side]; if (R) { R.struck(); fx.hitBase(d.u.world, R.at(0.6), 0.7, true); if (!d.n) hud.pop(R, 'Caught', 'stop'); Sound.fx('block'); Sound.fx('rustle'); this.stop = Math.max(this.stop, 0.05); } }
    if (e === 'ram') { const s = d.pet.side; if (this.rams[s] && !this.rams[s].end) { this.rams[s].flash = 1; fx.leaves(this.rams[s].at(0.6), 18, { up: 3 }); } else { const R = new Ram(this, s, this.ramHome(this.of(d.u))); R.off = !!this.cine; this.rams[s] = R; this.extras.push(R); this.dir.show(R); } }
    if (e === 'ramEnd') { const R = this.rams[d.pet.side]; if (R) { R.leave(); this.rams[d.pet.side] = null; } }
    if (e === 'butt') { const R = this.rams[d.pet.side], f = this.of(d.target); if (R && f) { this.dir.show(R, f); R.charge(f, RULES.ram.hit); Sound.fx('hoof'); } }
    if (e === 'spin') { const S = SPINS[d.k]; hud.result(d.u, S); this.spun = d.k; Sound.fx(S.back ? 'dud' : 'ding'); }
    if (e === 'done' && d.act.undo) { const f = d.act.undo; d.act.undo = null; fx.after(0.32, f); }
    if ((e === 'done' || e === 'idle') && d.act && d.act.caught) { const R = this.rams[d.act.caught.side]; if (R) fx.after(0.25, () => R.relieve()); }
  },
});
