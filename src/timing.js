/* ------------------------------------------------------------------
   Seeing ahead, and one tap for every blow.
     foresee  how the turn ends as it stands: the numbers in the bars
     sees     what one card would do: the number on the card
     ring     closes on whoever is about to be hit; a tap as it closes
              makes your blow stronger, or softens theirs
     films    a tap goes straight to the blow; the second time in a
              fight that happens by itself
------------------------------------------------------------------- */
Object.assign(Game.prototype, {
  foresee() {
    const b = this.b, k = b.turn + b.units.map(u => (u.pick ? u.pick.key + (u.pick.target ? u.pick.target.key : '') : '-')).join('|') + b.sides[0].picks.map(o => o.u.slot).join('');
    if (k !== this.foreKey) { this.foreKey = k; this.fore = b.peek(); } return this.fore;
  },
  sees(u, k, goal) {
    const b = this.b, id = [b.turn, b.sides[1].picks.map(o => o.key).join(), u.id, u.slot, k, goal ? goal.key : ''].join('|'); if (this.seenOf !== b) { this.seenOf = b; this.seenK = new Map(); }
    if (!this.seenK.has(id)) this.seenK.set(id, b.probe(u, k, goal)); return this.seenK.get(id);
  },

  /* ---- the ring ---- */
  tapRing(when) {
    const b = this.b; if (!b || this.over || this.paused || b.phase !== 'play') return; Sound.start();
    b.tap(Math.max(-0.05, Math.min(0.06, ((when || performance.now()) - (this.stepAt || when)) / 1000)) * Save.d.speed * (this.flow || 1));
  },
  ringAt(a) { // over the one who will be hit, or over the middle of the team
    const st = this.stage, L = a.mv.target === 'one' && a.target ? [a.target] : this.b.live(1 - a.u.side), p = V(0, 0, 0); if (!L.length) return null; L.forEach(u => p.add(this.view.of(u).at(0.55))); p.multiplyScalar(1 / L.length); const s = st.screen(p), low = $('deck').getBoundingClientRect().top;
    return { x: clamp(s.x, 70, st.w - (this.beside() && this.low ? 70 : 70)), y: clamp(s.y, 190, Math.max(200, (this.beside() ? st.h : low) - 84)) };
  },
  ringTick() {
    const b = this.b, el = $('ring'), T = RULES.tap, r = b.ring, live = r && b.phase === 'play' && !this.over && !this.view.cine && !this.view.intro, d = live ? b.time - r.due : -9, open = live && !r.done && d > -T.ahead && d < T.late, D = this.rgDone, done = D && this.stage.time < D.until && !this.view.cine;
    this.set('rg', open ? `open ${r.act.u.side ? 'block' : 'hit'} w-${r.act.u.world}` : done ? D.cls : '', v => { el.hidden = !v; el.className = v; if (/^open/.test(v)) { el.querySelector('b').textContent = Save.d.seen.ring > 5 ? '' : r.act.u.side ? 'Tap to block' : 'Tap'; } });
    if (open) { const p = this.ringAt(r.act); if (p) el.style.transform = `translate(${p.x.toFixed(1)}px, ${p.y.toFixed(1)}px)`; el.style.setProperty('--s', (1 + 2.3 * Math.max(0, -d) / T.ahead).toFixed(3)); this.set('rgn', d > -T.good, v => el.classList.toggle('near', v)); } else this.cache.rgn = null;
  },
  ringDone(d) {
    const w = d.g === 2 ? 'best' : d.g ? 'good' : 'miss'; this.rgDone = { until: this.stage.time + 0.5 * Save.d.speed, cls: `done ${w} ${d.mine ? 'hit' : 'block'} w-${d.u.world}` }; Save.d.seen.ring = (Save.d.seen.ring || 0) + 1;
    $('ring').querySelector('b').textContent = d.g ? (d.mine ? ['', 'Good', 'Exact'] : ['', 'Softened', 'Blocked'])[d.g] : d.d < 0 ? 'Too early' : 'Too late';
  },

  /* ---- films ---- */
  skipFilm() {
    const c = this.view.cine, q = $('veil'); if (!c || this.ahead) return; const to = c.noon ? 5.9 : 8.3; if (c.t < 0.35 || c.t > to - 0.35) return; /* a tap that was meant for the ring does not skip the film */
    Save.d.seen.quicker = 9; $('quicker').hidden = true; this.ahead = to; this.veilT = 0; q.className = 'w-' + (c.noon ? 'dawn' : c.u.world); q.hidden = false; void q.offsetWidth; q.classList.add('on');
  },
  runAhead() { // behind the veil the film runs on without being drawn
    const c = this.view.cine, q = $('veil'); this.veilT += 1 / 60; if (c && this.veilT < 0.12 && c.t < this.ahead) return; this.blind = true;
    const heard = Sound.on; Sound.on = false; for (let i = 0; i < 16 && this.view.cine === c && c && c.t < this.ahead; i++) { this.b.update(0.05); this.view.update(0.05, 0.05); this.stage.update(0.05, 0.05); } Sound.on = heard; // nor heard
    if (!c || this.view.cine !== c || c.t >= this.ahead) { this.ahead = 0; this.blind = false; Sound.duck(2.6); q.classList.remove('on'); setTimeout(() => { if (!this.ahead) q.hidden = true; }, 260); }
  },
});
/* a tap is heard, and an exact one is seen on whoever it was for */
Object.assign(View.prototype, {
  tapped(d) {
    const fx = this.fx, a = d.act, on = a.mv.target === 'one' ? (a.target ? [a.target] : []) : this.b.live(1 - a.u.side); Sound.fx(d.g === 2 ? (d.mine ? 'exact' : 'parry') : d.g ? 'good' : 'miss');
    if (d.g === 2) on.forEach(u => { const x = this.of(u); if (d.mine) fx.star(x.at(0.55), d.u.id, { r: 0.5, n: 8, life: 0.2, fat: 0.6 }); else fx.star(x.at(0.6), 'guard', { r: 0.5, n: 6, life: 0.22, fat: 0.8 }); });
  },
});
