/* ------------------------------------------------------------------
   Some of them need a thing only now and then: a moth in the hand,
   a second pair of wings, other clothes, a paper boat. Whatever is
   first asked for in the middle of a move is missing from the picture
   until the graphics card has it. So all of it is asked for while the
   fight is being set up.
------------------------------------------------------------------- */
{
  const T = THREE, KEEP = {}, sheet = () => KEEP.g || (KEEP.g = new T.PlaneGeometry(1, 1)), white = () => { if (!KEEP.w) { KEEP.w = new T.DataTexture(new Uint8Array([255, 255, 255, 255]), 1, 1); KEEP.w.needsUpdate = true; } return KEEP.w; };
  const one = m => new T.Mesh(sheet(), m), many = (m, tint) => { const q = new T.InstancedMesh(sheet(), m, 1); if (tint) q.setColorAt(0, C('#fff')); return q; }, std = o => new T.MeshStandardMaterial(o), coated = () => Rig3D.surface('#fff'), D = T.DoubleSide;
  const mend = () => [many(std({ side: D }), true), many(std({}))], bare = () => ({ uFlash: { value: C('#000') }, uGlow: { value: 1 } });
  const STOCK = {
    hesper: fx => [fx.moth(), fx.moonMoth()], jasper: () => [many(coated(), true)], tatter: () => [many(std({ side: D }))], dray: fx => [one(fx.volt())],
    rafferty: fx => [fx.wave(0, () => -90, 1), one(std({ map: white(), emissiveMap: white() })), one(std({ side: D, flatShading: true }))], ione: () => [one(std({ map: white() }))], tabor: () => [one(std({ map: white() }))],
    sionna: fx => [fx.wave(0, () => -90, 1)], nerys: fx => [fx.lampBeam()], tara: fx => { fx.rails([0, 1, 2].map(i => V(i, -90, 0)), { life: 0.01 }); return []; },
    maren: mend, lumi: mend, osric: () => [many(coated())], reed: () => { const q = new T.SkinnedMesh(sheet(), Rig3D.gearMaterial(bare())); q.receiveShadow = true; return [q]; },
  };
  const was = View.prototype.warming;
  View.prototype.warming = function* () {
    yield* was.call(this); const st = this.stage, W = st.works, fx = this.fx; if (W.open || st.lost) return;
    const ask = (o, scene) => o.traverse(q => { if ((q.isMesh || q.isLine || q.isPoints) && q.material && !Array.isArray(q.material)) W.want(q, scene || (q.material.userData.fine ? st.fine : st.scene)); });
    for (const a of [...this.actors]) {
      if (!a) continue; yield; const id = a.id, I = a.I; if (id === 'kiran' && !I.hush && I.drawn && this.b) I.hush = new Hush(I); /* he will need him soon enough */ if (W.warmed.has('all of ' + id) && !(id === 'kiran' && this.b)) continue; W.warmed.add('all of ' + id);
      ask(a.root); /* everything he has on him, also what nobody sees yet */ if (!I.drawn && a.asset.geo.gear) { const s = a.asset; ask(one(s.solid || (s.solid = Pics.need(Rig3D.gearMaterial(bare(), s.maps), [s.maps && s.maps.c, s.maps && s.maps.n])))); }
      if (!STOCK[id]) continue; const S = [st.scene, st.fine, st.mist, st.bent], had = S.map(s => new Set(s.children)), jobs = fx.jobs.length;
      try { for (const o of STOCK[id](fx)) { if (!o.parent) ask(o); } S.forEach((s, i) => [...s.children].forEach(o => { if (had[i].has(o)) return; ask(o, s); fx.gone(o); })); } catch (e) { /* it is built when it is needed, then */ } fx.jobs.splice(jobs).forEach(j => { if (j.end) j.end(); });
    }
  };
}
