/* ---- and off we go ---- */
(() => {
  if (typeof THREE === 'undefined') { $('loadText').textContent = 'The 3D library did not load. Check your connection, then reload.'; return; }
  let game; try { game = window.game = new Game(); } catch (e) { $('load').classList.add('stuck'); $('loadText').textContent = '3D is switched off in this browser right now. That can happen after a crash. Close the browser completely, then open the game again.'; $('loadAgain').hidden = false; $('loadAgain').onclick = () => location.reload(); throw e; }
  const hot = window.claude && window.claude.hot, start = d => { if (d && d.save) Save.load(d.save); game.boot(); };
  if (hot && hot.snapshot) hot.snapshot(() => ({ save: Save.d }));
  if (hot && hot.ready) hot.ready(start); else start(hot && hot.data);
})();
