/* ---- and off we go ---- */
(async () => {
  if (window.native) await native.ready; // inside the app: what the phone has kept for us is put back first (app/native.js)
  const came = window.native ? null : Door.back(); // back from signing in? Then the answer is in the address, and leaves it at once
  if (typeof THREE === 'undefined') { $('loadText').textContent = 'The 3D library did not load. Check your connection, then reload.'; return; }
  let game; try { game = window.game = new Game(); game.came = came; } catch (e) { $('load').classList.add('stuck'); $('loadText').textContent = '3D is switched off in this browser right now. That can happen after a crash. Close the browser completely, then open the game again.'; $('loadAgain').hidden = false; $('loadAgain').onclick = () => location.reload(); throw e; }
  const hot = window.claude && window.claude.hot, start = d => { if (d && d.save) Save.load(d.save); game.boot(); };
  if (hot && hot.snapshot) hot.snapshot(() => ({ save: Save.d }));
  if (hot && hot.ready) hot.ready(start); else start(hot && hot.data);
})();
