/* ------------------------------------------------------------------
   Seeing ahead, and films that can be skipped.
     foresee  how the turn ends as it stands: the numbers in the bars
     sees     what one card would do: the number on the card
     films    a tap goes straight to the blow; the second time in a
              fight that happens by itself
------------------------------------------------------------------- */
Object.assign(Game.prototype, {
  foresee() {
    const b = this.b, k = b.turn + b.units.map(u => (u.pick ? u.pick.key + (u.pick.target ? u.pick.target.key : '') : '-')).join('|') + b.sides[0].picks.map(o => o.u.slot).join('');
    if (k !== this.foreKey) { this.foreKey = k; this.fore = b.peek(); } return this.fore;
  },
  sees(u, k, goal) {
    const b = this.b, id = [b.turn, b.sides[1].picks.map(o => o.key).join(), u.id, u.slot, k, goal ? goal.key : '', u.f[k] && u.f[k].spare ? b.sides[0].energy : ''].join('|'); if (this.seenOf !== b) { this.seenOf = b; this.seenK = new Map(); }
    if (!this.seenK.has(id)) this.seenK.set(id, b.probe(u, k, goal)); return this.seenK.get(id);
  },

  /* ---- films ---- */
  skipFilm() {
    const c = this.view.cine, q = $('veil'); if (!c || this.ahead) return; const to = c.noon ? 5.9 : 8.3; if (c.t < 0.35 || c.t > to - 0.35) return; /* a tap from the moment before does not skip the film */
    Save.d.seen.quicker = 9; $('quicker').hidden = true; this.ahead = to; this.veilT = 0; q.className = 'w-' + (c.noon ? 'dawn' : c.u.world); q.hidden = false; void q.offsetWidth; q.classList.add('on');
  },
  runAhead() { // behind the veil the film runs on without being drawn
    const c = this.view.cine, q = $('veil'); this.veilT += 1 / 60; if (c && this.veilT < 0.12 && c.t < this.ahead) return; this.blind = true;
    const heard = Sound.on; Sound.on = false; for (let i = 0; i < 16 && this.view.cine === c && c && c.t < this.ahead; i++) { this.b.update(0.05); this.view.update(0.05, 0.05); this.stage.update(0.05, 0.05); } Sound.on = heard; // nor heard
    if (!c || this.view.cine !== c || c.t >= this.ahead) { this.ahead = 0; this.blind = false; Sound.duck(2.6); q.classList.remove('on'); setTimeout(() => { if (!this.ahead) q.hidden = true; }, 260); }
  },
});
