/* ------------------------------------------------------------------
   The name of a finisher, written the way its owner would write it:
   stamped, popped, burned into smoke, called out by a signal, blown in
   letter by letter. Where it stands is part of the picture.
------------------------------------------------------------------- */
/* how a name is written: way, side, height, tilt in degrees */
const TITLES = {
  brannoch: ['stamp', 'mid', 'low', -2], pip: ['pop', 'left', 'low', 3], saffi: ['burst', 'mid', 'high', -4], jasper: ['smoke', 'right', 'low', 0], marisol: ['blow', 'left', 'high', -2], gaoler: ['chain', 'mid', 'high', 0], hesper: ['smoke', 'left', 'high', 0], orin: ['write', 'left', 'low', 0], samay: ['turn', 'left', 'high', 0], rook: ['cut', 'left', 'low', -5], ottilie: ['stamp', 'left', 'low', 0],
  yew: ['cut', 'mid', 'low', -8], reed: ['weave', 'left', 'low', 0], tatter: ['swing', 'right', 'high', 2], bryony: ['pop', 'right', 'low', -2], liana: ['grow', 'left', 'low', 0], odile: ['turn', 'right', 'low', 0], hasp: ['turn', 'left', 'high', 0], cairn: ['rise', 'mid', 'low', 0], hedda: ['rise', 'mid', 'high', 0], lode: ['fall', 'right', 'low', 0], ambrose: ['grow', 'left', 'high', 0],
  kit: ['run', 'left', 'low', -4], juno: ['signal', 'right', 'high', 0], dray: ['run', 'left', 'low', 0], tara: ['signal', 'left', 'low', 0], kiran: ['cut', 'left', 'low', 0], rafferty: ['wave', 'right', 'low', -3], ione: ['float', 'left', 'high', 0], tabor: ['beat', 'mid', 'low', 0], tavi: ['blow', 'left', 'high', -3], aeshna: ['write', 'right', 'low', -3],
  maren: ['wave', 'left', 'low', 0], osric: ['fall', 'right', 'low', 0], sionna: ['wave', 'mid', 'high', -3], isbrand: ['freeze', 'left', 'low', 0], tamsin: ['wave', 'right', 'low', -2], isaura: ['burst', 'left', 'low', 0], nerys: ['beam', 'right', 'high', 0], lumi: ['float', 'left', 'low', 0], caspar: ['freeze', 'right', 'low', 0], noor: ['write', 'right', 'low', 0],
};
/* long enough to be read: it may stay while the picture changes */
for (const id in FILMS) { const K = FILMS[id].card; if (K) K[1] = Math.max(K[1], K[0] + 2.2); }
{ const was = Game.prototype.cine; Game.prototype.cine = function (c) {
  was.call(this, c); if (!c || c.noon || this.show) return; const T = TITLES[c.u.id]; if (!T) return; const b = $('banner'); let n = 0; const word = w => `<em>${[...w].map(ch => `<i style="--i:${n++};--r:${(rnd_(n, 3) - 0.5).toFixed(2)};--q:${(rnd_(n, 7) - 0.5).toFixed(2)}">${ch}</i>`).join('')}</em>`, who = c.u.f.name + (c.u.side ? ', rival' : ''); b.className = `w-${c.u.world} film own t-${T[0]} s-${T[1]} h-${T[2]}`; b.style.setProperty('--tilt', T[3] + 'deg'); b.style.setProperty('--n', Math.max(8, c.mv.name.length)); b.innerHTML = `<b aria-label="${c.mv.name}">${c.mv.name.split(' ').map(word).join(' ')}</b><br><span>${who}</span>`; { const F = c.film || FILMS[c.u.id] || {}, K = F.card || [CUT.card, CUT.wide]; b.style.setProperty('--out', Math.max(0.6, (K[1] - K[0] - 0.32) / (RULES.pace.film || 1) - 0.30).toFixed(2) + 's'); }
}; }

