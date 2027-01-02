/* ------------------------------------------------------------------
   Bodies with weight. A recorded clip says what to do; this says how a
   living body does it: a new motion takes over the speed of the last,
   chest and head arrive a little late and swing past, blows push, feet
   stay where they are planted, lungs fill, eyes wander.
------------------------------------------------------------------- */
const BQ = Array.from({ length: 8 }, () => new THREE.Quaternion()), BV = Array.from({ length: 12 }, () => new THREE.Vector3());
/* a turn as an axis times an angle, and back */
const turnOf = (q, out) => { const s = q.w < 0 ? -1 : 1, l = Math.hypot(q.x, q.y, q.z); if (l < 1e-7) return out.set(2 * q.x * s, 2 * q.y * s, 2 * q.z * s); return out.set(q.x, q.y, q.z).multiplyScalar(2 * Math.atan2(l, q.w * s) / l * s); };
const byTurn = (v, q) => { const a = v.length(); if (a < 1e-7) return q.set(v.x / 2, v.y / 2, v.z / 2, 1).normalize(); const s = Math.sin(a / 2) / a; return q.set(v.x * s, v.y * s, v.z * s, Math.cos(a / 2)); };
/* something soft that is pulled back to rest: f times a second, k how quickly it calms down */
class Springy {
  constructor(f, k) { this.w = f * TAU; this.k = k; this.x = V(0, 0, 0); this.v = V(0, 0, 0); }
  step(dt) { const n = Math.max(1, Math.ceil(dt * 120)), h = dt / n, w2 = this.w * this.w, c = 2 * this.k * this.w; for (let i = 0; i < n; i++) { this.v.addScaledVector(this.x, -w2 * h).multiplyScalar(1 / (1 + c * h)); this.x.addScaledVector(this.v, h); } return this.x; }
  get still() { return this.x.lengthSq() + this.v.lengthSq() < 1e-7; }
}

/* plays one clip at a time; when the clip changes, the difference to the old pose dies away with the speed it had */
class Anim {
  constructor(I) { this.I = I; const n = this.n = I.asset.anim.length, id = () => { const a = new Float32Array(n * 4); for (let i = 0; i < n; i++) a[i * 4 + 3] = 1; return a; }, F = k => new Float32Array(k); this.q = id(); this.p = id(); this.out = id(); this.last = id(); this.x = F(n * 3); this.v = F(n * 3); this.w = F(n * 3); this.h = F(3); this.h2 = F(3); this.ho = F(3); this.hl = F(3); this.hx = F(3); this.hv = F(3); this.hw = F(3); this.px = F(3); this.po = F(3); this.name = null; this.t = 0; this.d = 0.2; this.first = true; this.fresh = false; }
  len(name) { const c = this.I.asset.clips[name]; return c ? (c.n - 1) / c.fps : 0; }
  has(name) { return !!this.I.asset.clips[name]; }
  play(name, t, fade = 0.16) { if (!this.has(name)) name = 'idle'; if (name !== this.name) { this.fresh = true; this.d = fade; this.name = name; } this.t = t; }
  update(dt) {
    const c = this.I.asset.clips[this.name], B = this.I.bones, A = this.I.asset.anim, n = this.n, { q, out, last, x, v, w } = this; if (!c) return; Rig3D.sample(c, 0, this.t, q, this.h); for (let i = 0; i < n; i++) { const a = i * 4, l = 1 / Math.hypot(q[a], q[a + 1], q[a + 2], q[a + 3]); q[a] *= l; q[a + 1] *= l; q[a + 2] *= l; q[a + 3] *= l; }
    const G = c.x2 && this.I.by.prop2 ? 1 : -1, X_ = this.x2 || (this.x2 = new Float32Array(3)), X = k => G < 0 ? this.po[k] : X_[k]; if (G > 0) Rig3D.curve(c, c.x2, 3, this.t, X_, 1);
    if (this.fresh) { // how far, and how fast, the old pose was going away from the new one
      this.fresh = false; if (this.first) { x.fill(0); v.fill(0); this.hx.fill(0); this.hv.fill(0); this.px.fill(0); } else {
        Rig3D.sample(c, 0, this.t + 1 / 60, this.p, this.h2); for (let i = 0; i < n; i++) { const a = i * 4, b = i * 3; BQ[0].set(q[a], q[a + 1], q[a + 2], q[a + 3]).invert(); turnOf(BQ[1].set(out[a], out[a + 1], out[a + 2], out[a + 3]).multiply(BQ[0]), BV[0]); turnOf(BQ[2].set(this.p[a], this.p[a + 1], this.p[a + 2], this.p[a + 3]).normalize().multiply(BQ[0]), BV[1]); x[b] = BV[0].x; x[b + 1] = BV[0].y; x[b + 2] = BV[0].z; BV[2].set(w[b] - BV[1].x * 60, w[b + 1] - BV[1].y * 60, w[b + 2] - BV[1].z * 60).clampLength(0, 9); v[b] = BV[2].x; v[b + 1] = BV[2].y; v[b + 2] = BV[2].z; }
        for (let k = 0; k < 3; k++) { this.hx[k] = this.ho[k] - this.h[k]; this.hv[k] = clamp(this.hw[k] - (this.h2[k] - this.h[k]) * 60, -1.5, 1.5); this.px[k] = this.po[k] - X(k); }
      }
    }
    this.first = false; const y = 1.3863 / Math.max(0.010, this.d * 0.34), e = Math.exp(-y * dt), real = dt > 0.004;
    for (let i = 0; i < n; i++) {
      const a = i * 4, b = i * 3; for (let k = 0; k < 3; k++) { const j = v[b + k] + x[b + k] * y; x[b + k] = e * (x[b + k] + j * dt); v[b + k] = e * (v[b + k] - j * y * dt); } BQ[0].set(q[a], q[a + 1], q[a + 2], q[a + 3]); if (Math.abs(x[b]) + Math.abs(x[b + 1]) + Math.abs(x[b + 2]) > 1e-5) BQ[0].premultiply(byTurn(BV[0].set(x[b], x[b + 1], x[b + 2]), BQ[1])); B[A[i]].quaternion.copy(BQ[0]);
      if (real) { turnOf(BQ[2].copy(BQ[0]).multiply(BQ[1].set(-out[a], -out[a + 1], -out[a + 2], out[a + 3])), BV[0]); w[b] = BV[0].x / dt; w[b + 1] = BV[0].y / dt; w[b + 2] = BV[0].z / dt; } out[a] = BQ[0].x; out[a + 1] = BQ[0].y; out[a + 2] = BQ[0].z; out[a + 3] = BQ[0].w;
    }
    for (let k = 0; k < 3; k++) { const j = this.hv[k] + this.hx[k] * y; this.hx[k] = e * (this.hx[k] + j * dt); this.hv[k] = e * (this.hv[k] - j * y * dt); const o = this.h[k] + this.hx[k]; if (real) this.hw[k] = (o - this.ho[k]) / dt; this.ho[k] = o; this.px[k] *= e; if (G >= 0) this.po[k] = X(k) + this.px[k]; } B[0].position.set(this.ho[0], this.ho[1], this.ho[2]); if (G >= 0) this.I.by.prop2.position.set(this.po[0], this.po[1], this.po[2]);
  }
}

class Body {
  constructor(a) {
    this.a = a; const by = this.by = a.I.by; this.on = ['thigh_l', 'calf_l', 'foot_l', 'thigh_r', 'calf_r', 'foot_r', 'spine_01', 'spine_02', 'spine_03', 'head'].every(n => by[n]); const heavy = a.asset.info.robot ? 0.72 : a.id === 'osric' ? 0.85 : 1; this.heavy = heavy;
    this.bend = new Springy(2.5 * heavy, 0.40); this.whip = new Springy(4.0 * heavy, 0.34); this.hips = new Springy(2.3 * heavy, 0.46); this.lean = V(0, 0, 0); this.vel = V(0, 0, 0); this.acc = V(0, 0, 0); this.was = null; this.lag = [['spine_03', 5.6, 0.60, 0.42], ['head', 4.6, 0.48, 0.62]].map(([n, f, k, w]) => ({ n, w, W: f * TAU * heavy, k, q: new THREE.Quaternion(), v: V(0, 0, 0), on: false })); this.breath = rnd(0, TAU); this.tire = 0; this.eye = V(0, 0, 0); this.eyeT = 0; this.lift = 0; this.calm = 0; this.brace = 0;
    this.foot = ['_l', '_r'].map(z => ({ z, p: V(0, 0, 0), q: new THREE.Quaternion() })); this.seed = rnd(0, 50);
  }
  /* a push along dir (in the world); k 1 is a solid blow */
  hit(dir, k = 1) { if (!this.on) return; const ax = BV[0].set(dir.z, 0, -dir.x); this.bend.v.addScaledVector(ax, 5.2 * k * this.heavy); this.whip.v.addScaledVector(ax, -6.5 * k).add(BV[1].set(0, rnd(-3, 3) * k, 0)); this.hips.v.addScaledVector(dir, 1.05 * k * this.heavy); this.hips.v.y -= 0.55 * k; this.tire = Math.min(1, this.tire + 0.12 * k); }
  /* the ground jumps */
  jolt(k = 1) { if (!this.on) return; this.hips.v.y -= 0.9 * k; this.bend.v.x += rnd(-1, 1) * 1.6 * k; this.bend.v.z += rnd(-1, 1) * 1.6 * k; }
  worldTurn(b, q) { b.parent.getWorldQuaternion(BQ[4]); BQ[5].copy(BQ[4]).invert().multiply(q).multiply(BQ[4]); b.quaternion.premultiply(BQ[5]); }
  update(dt, busy) {
    const a = this.a, r = a.root, by = this.by; if (!this.on) return; const sc = a.big, t = a.view.stage.time + this.seed; dt = Math.max(1e-4, dt); r.updateWorldMatrix(true, false); /* turns are followed from bone to bone; only where a place is asked for, the way down to it is worked out */
    // how the body is being moved about: it leans into a start and back against a stop
    const P = r.position; if (!this.was || this.was.distanceToSquared(P) > 0.8 || dt < 0.004) { if (dt >= 0.004 || !this.was) { this.was = P.clone(); this.vel.set(0, 0, 0); this.acc.set(0, 0, 0); } } else { const v = BV[0].copy(P).sub(this.was).divideScalar(dt).setY(0); this.was.copy(P); BV[1].copy(v).sub(this.vel).multiplyScalar(1 - Math.exp(-dt * 16)); this.vel.add(BV[1]); this.acc.lerp(BV[1].divideScalar(dt), 1 - Math.exp(-dt * 14)); }
    const L = BV[2].set(this.acc.z, 0, -this.acc.x).multiplyScalar(0.0105).clampLength(0, 0.26); this.lean.lerp(L, 1 - Math.exp(-dt * 13));
    if (this.lift > 0.06 && a.lift <= 0.03) { this.hips.v.y -= 1.15; this.bend.v.addScaledVector(BV[3].setFromMatrixColumn(r.matrixWorld, 0).normalize(), 1.7); } this.lift = a.lift; const run = this.vel.length(); this.tire = clamp(this.tire + (busy ? dt * 0.10 : -dt * 0.07)); /* out of breath, but never more than that */ this.calm += ((busy || run > 0.4 ? 0 : 1) - this.calm) * (1 - Math.exp(-dt * 3));
    const bend = this.bend.step(dt), whip = this.whip.step(dt), hips = this.hips.step(dt), rate = 1.5 + 2.6 * this.tire; this.breath += dt * rate * (1 - 0.6 * a.tense); const br = Math.sin(this.breath) + 0.22 * Math.sin(this.breath * 2 + 0.6), deep = (0.7 + 1.5 * this.tire) * (1 - 0.5 * a.tense), C = this.calm, sway = Math.sin(t * 0.61) * 0.7 + Math.sin(t * 0.37 + 2) * 0.5, nod = Math.sin(t * 0.47 + 1) * 0.6 + Math.sin(t * 0.83) * 0.4;
    // where the feet are now is where they stay
    const F = this.foot; { const on_ = a.lift < 0.05 && run < 2.2 ? 1 : 0; this.hold = this.hold === undefined ? on_ : this.hold + (on_ - this.hold) * (1 - Math.exp(-dt * 11)); if (Math.abs(on_ - this.hold) < 0.004) this.hold = on_; } const hold = this.hold, grounded = hold > 0; /* they take hold of the floor, and let go of it, little by little */ if (grounded) for (const f of F) { const b = by['foot' + f.z]; b.updateWorldMatrix(true, false); f.p.setFromMatrixPosition(b.matrixWorld); b.getWorldQuaternion(f.q); }
    const pel = by.pelvis || a.I.bones[0], right = BV[4].setFromMatrixColumn(r.matrixWorld, 0).normalize(), fwd = BV[5].setFromMatrixColumn(r.matrixWorld, 2).normalize(); BV[6].copy(hips).addScaledVector(right, 0.016 * sway * C).addScaledVector(fwd, 0.010 * nod * C); BV[6].y += (0.0022 * br * deep - 0.006 * Math.abs(sway) * C) - 0.35 * this.lean.length() * 0.2; BV[6].multiplyScalar(0.3 + 0.7 * hold); BV[6].clampLength(0, 0.16); if (this.brace) BV[6].y -= 0.085 * this.brace; // knees bent behind a guard
    r.getWorldQuaternion(BQ[6]).invert(); pel.position.add(BV[7].copy(BV[6]).applyQuaternion(BQ[6]).divideScalar(sc)); this.worldTurn(pel, byTurn(BV[7].copy(this.lean).multiplyScalar(0.9).addScaledVector(bend, 0.12).addScaledVector(fwd, -0.018 * sway * C).addScaledVector(right, 0.10 * this.brace), BQ[0]));
    // the back: breath, the bend of a blow, and a little against the hips
    for (const [n, w, b] of [['spine_01', 0.24, 0], ['spine_02', 0.34, 0.010], ['spine_03', 0.34, 0.016]]) { this.worldTurn(by[n], byTurn(BV[7].copy(bend).multiplyScalar(w).addScaledVector(this.lean, 0.10).addScaledVector(fwd, 0.012 * sway * C).addScaledVector(right, -b * br * deep), BQ[0])); }
    for (const [z, s] of [['_l', 1], ['_r', -1]]) if (by['clavicle' + z]) { this.worldTurn(by['clavicle' + z], byTurn(BV[7].copy(fwd).multiplyScalar(s * 0.016 * br * deep), BQ[0])); }
    if (by.neck_01) { this.worldTurn(by.neck_01, byTurn(BV[7].copy(whip).multiplyScalar(0.45).addScaledVector(right, 0.012 * br * deep), BQ[0])); } this.worldTurn(by.head, byTurn(BV[7].copy(whip).multiplyScalar(0.55).addScaledVector(right, 0.010 * br * deep), BQ[0]));
    // heavy parts arrive late and swing a little past
    for (const g of this.lag) {
      const b = by[g.n], Q = b.getWorldQuaternion(BQ[1]); if (!g.on) { g.q.copy(Q); g.v.set(0, 0, 0); g.on = true; } const n = Math.max(1, Math.ceil(dt * 110)), h = dt / n; for (let i = 0; i < n; i++) { turnOf(BQ[2].copy(Q).multiply(BQ[3].copy(g.q).invert()), BV[7]); if (BV[7].length() > 1.1) { g.q.copy(Q); g.v.set(0, 0, 0); break; } g.v.addScaledVector(BV[7], g.W * g.W * h).multiplyScalar(1 / (1 + 2 * g.k * g.W * h)); g.q.premultiply(byTurn(BV[8].copy(g.v).multiplyScalar(h), BQ[2])).normalize(); }
      turnOf(BQ[2].copy(g.q).multiply(BQ[3].copy(Q).invert()), BV[7]).multiplyScalar(g.w).clampLength(0, 0.34); this.worldTurn(b, byTurn(BV[7], BQ[0]));
    }
    if (grounded) for (const f of F) { const b = by['foot' + f.z]; b.updateWorldMatrix(true, false); if (hold < 1) { f.p.lerp(BV[7].setFromMatrixPosition(b.matrixWorld), 1 - hold); f.q.slerp(b.getWorldQuaternion(BQ[1]), 1 - hold); } this.leg(f); }
  }
  /* bend hip and knee so that the foot is back in its place */
  leg(f) {
    const by = this.by, th = by['thigh' + f.z], ca = by['calf' + f.z], fo = by['foot' + f.z], H = BV[0].setFromMatrixPosition(th.matrixWorld), K = BV[1].setFromMatrixPosition(ca.matrixWorld), A = BV[2].setFromMatrixPosition(fo.matrixWorld); if (A.distanceToSquared(f.p) < 1e-8) return; const l1 = H.distanceTo(K), l2 = K.distanceTo(A), D = BV[3].copy(f.p).sub(H), d = clamp(D.length(), Math.abs(l1 - l2) + 0.02, (l1 + l2) * 0.9995); D.normalize();
    const side = BV[8].copy(K).sub(H); side.addScaledVector(D, -side.dot(D)); if (side.lengthSq() < 1e-7) side.setFromMatrixColumn(this.a.root.matrixWorld, 2); side.normalize(); const c = clamp((l1 * l1 + d * d - l2 * l2) / (2 * l1 * d), -1, 1), k2 = BV[9].copy(H).addScaledVector(D, c * l1).addScaledVector(side, Math.sqrt(1 - c * c) * l1);
    BQ[0].setFromUnitVectors(BV[10].copy(K).sub(H).normalize(), BV[11].copy(k2).sub(H).normalize()); this.worldTurn(th, BQ[0]); fo.updateWorldMatrix(true, false); K.setFromMatrixPosition(ca.matrixWorld); A.setFromMatrixPosition(fo.matrixWorld); BQ[0].setFromUnitVectors(BV[10].copy(A).sub(K).normalize(), BV[11].copy(f.p).sub(K).normalize()); this.worldTurn(ca, BQ[0]); ca.getWorldQuaternion(BQ[4]); fo.quaternion.copy(BQ[4].invert().multiply(f.q));
  }
  /* eyes never rest: they jump a little, hold, and jump again */
  dart(dt) { this.eyeT -= dt; if (this.eyeT <= 0) { this.eyeT = Math.random() < 0.25 ? rnd(0.12, 0.3) : rnd(0.5, 2.1); this.eyeG = Math.random() < 0.45 ? V(0, 0, 0) : V(rnd(-0.085, 0.085), rnd(-0.05, 0.04), 0); } if (this.eyeG) this.eye.lerp(this.eyeG, 1 - Math.exp(-dt * 55)); return this.eye; }
}
