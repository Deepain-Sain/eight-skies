/* ------------------------------------------------------------------
   Joints. Six fighters have some five hundred bones between them, and
   where each of them is has to be worked out several times for every
   picture. three.js does that as for any other object: it keeps every
   turn a second time as three angles, weighs sizes that never change,
   and walks from hand to hand through the tree. A bone here knows a
   place and a turn, and a figure goes through all of them in one sweep.
     new Joint()            a bone
     new Figure()           the one who has them: figure.stand(bones)
     new Frame(bones)       what the graphics card gets to know of them
     figure.wear(mesh)      skin and clothes: always exactly where the figure is
------------------------------------------------------------------- */
const { Joint, Figure, Frame } = (() => {
  const T = THREE, quiet = () => {};
  /* where a bone is in the world, when the one it hangs on is there already */
  const put = o => {
    const q = o.quaternion, p = o.position, s = o.scale, A = o.parent.matrixWorld.elements, M = o.matrixWorld.elements, x = q._x, y = q._y, z = q._z, w = q._w, x2 = x + x, y2 = y + y, z2 = z + z, xx = x * x2, xy = x * y2, xz = x * z2, yy = y * y2, yz = y * z2, zz = z * z2, wx = w * x2, wy = w * y2, wz = w * z2, px = p.x, py = p.y, pz = p.z;
    let a = 1 - (yy + zz), b = xy + wz, c = xz - wy, d = xy - wz, e = 1 - (xx + zz), f = yz + wx, g = xz + wy, h = yz - wx, i = 1 - (xx + yy); if (s.x !== 1 || s.y !== 1 || s.z !== 1) { a *= s.x; b *= s.x; c *= s.x; d *= s.y; e *= s.y; f *= s.y; g *= s.z; h *= s.z; i *= s.z; }
    const A0 = A[0], A1 = A[1], A2 = A[2], A4 = A[4], A5 = A[5], A6 = A[6], A8 = A[8], A9 = A[9], A10 = A[10];
    M[0] = A0 * a + A4 * b + A8 * c; M[1] = A1 * a + A5 * b + A9 * c; M[2] = A2 * a + A6 * b + A10 * c;
    M[4] = A0 * d + A4 * e + A8 * f; M[5] = A1 * d + A5 * e + A9 * f; M[6] = A2 * d + A6 * e + A10 * f;
    M[8] = A0 * g + A4 * h + A8 * i; M[9] = A1 * g + A5 * h + A9 * i; M[10] = A2 * g + A6 * h + A10 * i;
    M[12] = A0 * px + A4 * py + A8 * pz + A[12]; M[13] = A1 * px + A5 * py + A9 * pz + A[13]; M[14] = A2 * px + A6 * py + A10 * pz + A[14];
  };
  class Joint extends T.Bone {
    constructor(name = '') { super(); this.name = name; this.quaternion._onChange(quiet); } /* nobody asks a bone for its three angles */
    updateMatrixWorld() { put(this); const C = this.children; for (let i = 0; i < C.length; i++) C[i].updateMatrixWorld(true); }
    updateWorldMatrix(up, down) { if (up && this.parent) this.parent.updateWorldMatrix(true, false); put(this); if (down) { const C = this.children; for (let i = 0; i < C.length; i++) C[i].updateWorldMatrix(false, true); } }
    /* turns simply follow one another; sizes here are the same in every direction, or belong to the last in the line */
    getWorldQuaternion(out) { out.copy(this.quaternion); for (let p = this.parent; p; p = p.parent) out.premultiply(p.quaternion); return out; }
  }
  class Figure extends T.Group {
    constructor() { super(); this.bones = null; this.frame = null; this.back = new T.Matrix4(); }
    /* bones come in order: nobody before the one they hang on. They are not in the list of children, so that whoever draws does not have to look through them */
    stand(bones, frame = null) { this.bones = bones; this.frame = frame; for (const b of bones) if (!b.parent) b.parent = this; return this; }
    wear(m) { m.matrixAutoUpdate = false; m.matrixWorld = this.matrixWorld; m.bindMatrixInverse = this.back; m.frustumCulled = false; if (!m.boundingSphere) m.boundingSphere = m.geometry.boundingSphere || new T.Sphere(new T.Vector3(0, 1, 0), 3); /* three.js would look for the middle of it, point by point, in the picture it is first seen in */ this.add(m); return m; }
    updateMatrixWorld(force) {
      if (!this.bones) { super.updateMatrixWorld(force); return; } const W = this.matrixWorld; if (this.matrixAutoUpdate) this.updateMatrix(); if (this.parent === null) W.copy(this.matrix); else W.multiplyMatrices(this.parent.matrixWorld, this.matrix); this.matrixWorldNeedsUpdate = false; this.back.copy(W).invert();
      const B = this.bones, C = this.children; for (let i = 0; i < B.length; i++) put(B[i]); for (let i = 0; i < C.length; i++) { const c = C[i]; if (c.matrixWorld !== W && (c.visible || !c.bones)) c.updateMatrixWorld(true); } if (this.frame) this.frame.stale = true;
    }
  }
  class Frame extends T.Skeleton {
    constructor(bones) { super(bones); this.stale = true; const V = this.boneInverses, plain = V.every(m => { const e = m.elements; return Math.abs(e[0] - 1) + Math.abs(e[5] - 1) + Math.abs(e[10] - 1) + Math.abs(e[1]) + Math.abs(e[2]) + Math.abs(e[4]) + Math.abs(e[6]) + Math.abs(e[8]) + Math.abs(e[9]) < 1e-9; }); this.from = plain ? new Float64Array(V.flatMap(m => [m.elements[12], m.elements[13], m.elements[14]])) : null; }
    /* at rest no bone is turned: what is left to do is to go back to where it hangs */
    update() {
      if (!this.stale) return; this.stale = false; const B = this.bones, F = this.from, O = this.boneMatrices; if (!F) { super.update(); return; }
      for (let i = 0, k = 0, n = 0; i < B.length; i++, k += 16, n += 3) { const M = B[i].matrixWorld.elements, x = F[n], y = F[n + 1], z = F[n + 2]; O[k] = M[0]; O[k + 1] = M[1]; O[k + 2] = M[2]; O[k + 4] = M[4]; O[k + 5] = M[5]; O[k + 6] = M[6]; O[k + 8] = M[8]; O[k + 9] = M[9]; O[k + 10] = M[10]; O[k + 12] = M[0] * x + M[4] * y + M[8] * z + M[12]; O[k + 13] = M[1] * x + M[5] * y + M[9] * z + M[13]; O[k + 14] = M[2] * x + M[6] * y + M[10] * z + M[14]; O[k + 15] = 1; }
      if (this.boneTexture !== null) this.boneTexture.needsUpdate = true;
    }
  }
  return { Joint, Figure, Frame };
})();
