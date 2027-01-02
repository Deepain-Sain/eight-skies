/* ------------------------------------------------------------------
   Meeting the three who came from elsewhere.
   Two of them have two sets of clothes, and the armour goes on in front
   of you: when a fight opens, on the start screen and under Agents.
     Dress.go(a, { to: 'arm' | 'day', wait, T })
   And the arrival: a short film for each of them, one after another,
   with a line or two about who that is. It is made of the first half
   of their finishers (homes.js), so it needs nothing of its own but
   the words.
------------------------------------------------------------------- */
const VISITORS = ['tamsin', 'orin', 'gaoler'], QUINTET = ['liana', 'ottilie', 'aeshna', 'ambrose', 'marisol'], CLOTHES = ['tamsin', 'orin', 'tavi', 'caspar', 'hedda', 'samay', 'kiran', 'noor', 'rook', ...QUINTET], BASED = [...CLOTHES, 'gaoler', 'lode']; /* the last five; who has everyday clothes; who stands on somebody else\u2019s base body */
const Dress = {
  can: a => !!(a && a.I.drawn && a.asset.wear && a.asset.wear.day && a.asset.wear.day.length),
  /* at once, without a show */
  set(a, day) { if (!this.can(a)) return; this.drop(a); a.casual = !!day; a.I.wearing(day ? 1 : 0); a.I.weapon(day ? 0 : 1); a.I.u.uForm.value = 9; a.I.u.uHotB.value = a.I.u.uHotW.value = 0; },
  go(a, { to = 'arm', wait = 0, T = 1.5, most = 7 } = {}) { if (!this.can(a)) return; this.set(a, to === 'arm'); a.dress = { t: -wait, T, to, most, did: {} }; },
  /* are the water and the stars it is done with ready to be drawn? Nobody undresses before that; but nobody waits for ever */
  ready(a, d) { const W = a.view.stage.works, S = a.view.stage.scene; if (W.open) return true; if (!d.k || !d.k.used) d.k = keepsake(a.view.fx); const k = d.k; k.begin(0); this[a.id](k, a, 0.34, 0, 0.34, d); this[a.id](k, a, 1, 0, 1, { end: 0.2, did: {} }); k.end(); k.o.visible = false; let all = true; k.o.traverse(m => { if (m.isMesh && !W.ready(m, S)) all = false; }); return all; },
  drop(a) { const d = a.dress; if (!d) return; if (d.k) letGo(a.view.fx, d.k); a.dress = null; },
  step(a, dt) {
    const d = a.dress; if (!d) return; d.t += dt; if (d.t < 0) return; if (!d.did.on && d.most > 0 && !this.ready(a, d)) { d.most -= dt; d.t = 0; return; } const u = Math.min(1, d.t / d.T), arm = d.to === 'arm', p = arm ? u : 1 - u, I = a.I, U = I.u, { q, on } = Inked, fx = a.view.fx, t = fx.time.value;
    if (!d.did.on) { d.did.on = 1; if (Sound.ctx) { Sound.fx(a.world, 0.9); Sound.power(a.world, d.T, 0.6); } fx.shine(low(a.home), a.id, { k: 7, life: d.T + 0.5 }); }
    /* the coat goes, the plates come, and at last whatever belongs into the hand */
    I.wearing(1 - q(p, 0.10, 0.44)); U.uForm.value = p < 0.42 ? 0 : p >= 1 ? 9 : 1.25 * q(p, 0.42, 0.97, 'lin'); I.weapon(q(p, 0.84, 0.98)); a.casual = p < 0.62; U.uHotW.value = arm ? 1 - q(p, 0.90, 1) : 0; U.uHotB.value = a.id === 'orin' ? 0.8 * on(p, 0.30, 0.62, 0.12, 0.14) : a.id === 'tamsin' ? 0.30 * on(p, 0.30, 0.62, 0.12, 0.14) : 0.96 * on(p, 0.20, 0.72, 0.10, 0.20); /* between the two sets of clothes there is a figure of light */
    if (!d.k || !d.k.used) d.k = keepsake(fx); const k = d.k, pos = a.root.position; k.place(V(pos.x, a.lift || 0, pos.z), a.root.rotation.y, a.big); k.begin(t); if (a.root.visible) this[a.id](k, a, p, t, arm ? u : -1, d); else k.o.visible = false; k.end();
    if (u >= 1) { if (arm) { d.end = (d.end || 0) + dt; if (Sound.ctx && !d.did.end) { Sound.fx('ready', 0.9); Sound.fx('deploy', 1.2); } d.did.end = 1; if (d.end > 0.8) { this.drop(a); a.casual = false; I.weapon(1); U.uForm.value = 9; U.uHotW.value = U.uHotB.value = 0; I.wearing(0); } } else { this.drop(a); a.casual = true; } }
  },
  tamsin(k, a, p, t, u, d) {
    const { q, helix, outward, swell } = Inked, cy = INKY.cy, up = q(p, 0, 0.55), out = q(p, 0.72, 1), e = d.end || 0; for (let i = 0; i < 4; i++) { const h = helix({ a0: i * 1.571 + t * 3.4, turns: 1.0, r0: mix(1.25, 0.66, up), r1: mix(0.60, 0.46, up), y0: 0, y1: mix(0.5, 2.0, up), wob: 0.09 }); k.rib(i).set(h, swell(0.085 * q(p, 0, 0.16), 0.6), { flat: 0.42, ref: outward(h) }); k.rib(i).time(t * 1.5 + i * 3.1, 0.02 + 0.98 * out); }
    k.splash(0).set(q(p, 0.02, 0.5, 'lin') * 1.04, [0, 0, 0], { rad: 1.1, hgt: 0.7, r0: 0.45, wd: 0.075, gr: 0.9, cone: 0.6 }); k.drops(0).set(t, [0, 0.2, 0], { dir: [0, 1, 0], spr: 0.55, spd: 2.2, grav: -0.6, r0: 0.75, life: 1.5, loop: 1, size: 0.016, drag: 0.8, al: 1 - q(p, 0.9, 1) * (e ? 1 : 0) });
    [[0.52, 'foot_l'], [0.66, 'hand_l'], [0.80, 'spine_03']].forEach(([n, b], i) => { const g = p - n; if (u >= 0 && g >= 0 && g < 0.10) k.star(i).set(k.pt(a, b, [0, 0, 0.10]), 0.24 * (1 - g / 0.10), 0.8 * (1 - g / 0.10), { seed: i * 3 + 2, col: cy, push: 0.25 }); });
    if (e > 0) { k.ring(0).set([0, 1.0, 0], mix(0.6, 2.4, q(e, 0, 0.5, 'out')), 0.7 * (1 - q(e, 0.06, 0.5)), { seed: 5, col: cy, k: 0.45 }); k.splash(1).set(e / 0.8, [0, 0, 0], { rad: 1.7, hgt: 0.9, r0: 0.3, wd: 0.09, gr: 1.2, cone: 0.5 }); }
  },
  orin(k, a, p, t, u, d) {
    const { q, on } = Inked, { figure, windUp, motes } = SCORES, e = d.end || 0; figure(k, a, q(p, 0.02, 0.42, 'lin'), 1 - q(p, 0.44, 0.66), t); windUp(k, t * 1.25, 0.8 * q(p, 0, 0.18) * (1 - q(p, 0.72, 1)), { n: 3, y0: -0.05, y1: 1.6, r0: 1.05, r1: 0.75, w: 0.07, cut: 0.06 }); motes(k, t * 1.4, 0.9 * (1 - q(e, 0, 0.6)), { n: 24, R: 1.6 }); k.glow(0).set(k.pt(a, 'spine_02'), 1.5, 0.5 * on(p, 0.26, 0.70, 0.16, 0.22), { col: [1, 0.82, 0.56] });
    if (e > 0) { const c = k.pt(a, 'spine_03'); k.ring(0).set(c, mix(0.5, 2.3, q(e, 0, 0.5, 'out')), 0.7 * (1 - q(e, 0.06, 0.5)), { col: [1, 0.80, 0.46], k: 0.45 }); k.star(0).set(c.add(V(0, 0, -0.25)), 0.9 * (1 - q(e, 0.02, 0.35)), 0.8 * (1 - q(e, 0.05, 0.35)), { seed: 4, col: [1, 0.80, 0.46] }); }
  },
};
{ const was = Visitors.tick; Visitors.tick = function (a, dt) { was.call(this, a, dt); if (a.dress) Dress.step(a, dt); }; }
/* in everyday clothes nobody stands as if they were holding a lance */
{ const was = Actor.prototype.loop; Actor.prototype.loop = function (n, s, f) { return was.call(this, this.casual && n === 'idle' && this.anim.has('day') ? 'day' : n, s, f); }; }
{ const was = Actor.prototype.drop; Actor.prototype.drop = function () { if (this.dress) Dress.drop(this); was.call(this); }; }
/* a fight opens: the rivals first, then your own */
{ const was = View.prototype.openIntro; View.prototype.openIntro = function () { was.call(this); this.actors.forEach(a => { if (a) Dress.go(a, { wait: a.entry ? a.entry.T - a.entry.t - 0.12 : a.side ? 0.28 : INTRO.cut + 0.2, T: 0.95, most: 0.3 }); }); }; }
{ const was = View.prototype.endIntro; View.prototype.endIntro = function (done) { if (this.intro && !done) this.actors.forEach(a => { if (a && a.dress && a.dress.t < a.dress.T) Dress.set(a, false); }); was.call(this, done); }; }

/* ---- the arrival ---- */
const REEL = { // seconds of their film: where it is joined, when the name is shown and when it ends; and what is said meanwhile
  tamsin: { name: 4.72, to: 6.04, say: [[1.62, 'Tamsin kept the tide tables on a reef.'], [3.05, 'One night the tide was late, and she went to ask it why.']] },
  orin: { name: 4.66, to: 6.04, say: [[1.00, 'Orin steered a train by a star that is on no map.'], [2.75, 'It went out. He climbed onto the roof and waited for it.']] },
  gaoler: { name: 3.52, to: 5.96, say: [[1.00, 'Below the observatory is a prison nobody remembers building.'], [5.02, 'He has a key for everybody.']] },
};
Object.assign(Game.prototype, {
  /* one film for each of them. then: what happens after the last one */
  async reel(ids = VISITORS, then) {
    if (this.busy || this.rl) return; const v = this.view, st = this.stage; Sound.start();
    if (!await this.bring(ids, 'On their way', 'Could not reach them. Tap to go back.')) return;
    this.b = null; this.over = null; this.show = this.lesson = null; const from = this.screen; this.go('reel'); st.still = true; Sound.heat = 0; st.panelGoal = st.sideGoal = st.insetGoal = st.panel = st.side = st.inset = 0; $('names').innerHTML = $('pops').innerHTML = '';
    v.show(ids); v.b = null; v.actors.forEach(a => { a.home.set(0, 0, 0); a.root.position.copy(a.home); a.yaw = a.root.rotation.y = 0; a.mood = null; a.off = true; }); $('reelText').className = ''; this.rl = { ids, i: 0, from, then: then || (() => this.front(true)), text: '' };
    if (!st.works.open) { v.warm(); st.realm.warm(ids); Inked.warm(v.fx, ['all', ...ids]); st.realm.has(ids[0]); await this.settle(16, 'On their way'); const t = performance.now(), late = () => (performance.now() - t) / 25000; if (!st.realm.has(ids[0])) { this.busy = true; $('load').hidden = false; while (!st.realm.has(ids[0]) && late() < 1 && !st.lost) { this.load(Math.min(0.95, late()), 'On their way'); await this.frame(); } this.busy = false; $('load').hidden = true; } await this.built([ids[0]], ids[0], 30, 'On their way'); if (!this.rl) return; } if (st.post) st.post.blink = true; this.reelPart(0, 0);
  },
  reelPart(i, t0) {
    const R = this.rl, v = this.view, st = this.stage, fx = v.fx; if (!R) return; const id = R.ids[i], me = v.actors.find(a => a.id === id), film = FILMS[id]; R.i = i; R.wiped = false; document.querySelector('#reel .more').textContent = i < R.ids.length - 1 ? 'Tap for the next one' : 'Tap to go on'; v.actors.forEach(a => { a.off = a !== me; }); if (R.S) R.S.end = 1; me.D0 = 5; me.fy = 0; me.dim = undefined; Dress.set(me, true);
    const c = v.cine = { me, film, id, t: t0, reel: 1, u: undefined, mv: FIGHTERS[id].sky }, S = R.S = { id, k: Inked.kit(fx), fx, st, view: v, me, foe: null, foes: [], T: t0, m: {}, did: {}, yaw: 0, s: 1, soft: st.calm, W: 0 }; (fx.kept || (fx.kept = [])).push(S.k); S.k.place(me.home, 0, 1); c.S = S; S.E = V(0, 0, 5); S.C = V(0, 0, 5); S.D = 5; S.pt = (along, side, y) => [side, y, 5 - along];
    const X = { me, foe: null, foes: [], team: [me], F: 1, act: { mv: c.mv }, view: v, sky: y => { if (st.realm.id) st.realm.u.turn.value = y; } }; S.X = X; for (const e in film.events) if (+e < t0) S.did[e] = 1;
    S.job = fx.run(1e6, () => { if (v.cine !== c || S.end) { S.job.dur = 1e-9; S.k.o.visible = false; return; } S.T = c.t; S.k.begin(S.T + 1); film.draw(S, S.k); S.k.end(); if (film.tick) film.tick(S); for (const e in film.events) if (c.t >= +e && !S.did[e]) { S.did[e] = 1; film.events[e](S); } }, () => letGo(fx, S.k));
    st.setSky(me.world); Sound.sky = me.world; if (t0 > 0.4 || i > 0) { st.realm.enter(id, 0); st.night.to(0, id, 0.01); } else { st.night.to(1, id, 0.22); fx.after(0.24 / 0.9, () => { if (v.cine === c) fx.wipe(id, () => { if (v.cine === c) st.realm.enter(id, 0); }, { kind: film.kind, life: 0.52, tone: 0.3, dir: film.dir + 0.5 }); Sound.fx('sweep'); }); }
    v.dir.play(film.shots(X, S), RULES.cine.end, [me]);
  },
  reelStep(real) {
    const R = this.rl, c = this.view.cine; if (!R || !c || !c.reel) return; { const nx = R.ids[R.i + 1]; if (nx && c.t > 1.5) { this.clad(nx); this.stage.realm.has(nx); } } /* the next one is built while this one is on */ const Q = REEL[c.id]; c.t = Math.min(Q.to, c.t + real * (c.t > Q.name + 0.1 ? 0.62 : 0.88));
    const f = FIGHTERS[c.id], say = c.t >= Q.name && c.t < Q.name + 1.44 ? 'name' : Q.say.filter(s => c.t >= s[0] && c.t < s[0] + (s[2] || 1.62)).pop(), key = c.id + (say === 'name' ? 'name' : say ? say[0] : ''); if (R.text !== key && !R.wiped) { R.text = key; const E = $('reelText'); if (!say) E.className = ''; else { E.className = `w-${f.world}`; E.innerHTML = say === 'name' ? `<b>${f.name}</b><span>${icon(f.world)}${WORLDS[f.world].name} ${f.role.toLowerCase()}</span>` : `<p>${say[1]}</p>`; void E.offsetWidth; E.className = `w-${f.world} on${say === 'name' ? ' big' : ''}`; } }
    if (c.t >= Q.to - 0.18 && !R.wiped) this.reelNext();
  },
  /* on to the next one, or out */
  reelNext() {
    const R = this.rl; if (!R || R.wiped) return; R.wiped = true; $('reelText').className = ''; R.text = '-'; const n = R.i + 1, id = R.ids[n] || R.ids[R.i], film = ARRIVE[id] || FILMS[id]; Sound.fx('sweep'); this.view.fx.wipe(id, () => { if (this.rl !== R) return; if (n < R.ids.length) this.reelPart(n, ARRIVE[id] ? 0.08 : 0.80); else this.reelEnd(); }, { kind: film.kind, life: 0.60, tone: n < R.ids.length ? 0.3 : 0.05, dir: film.dir });
  },
  reelEnd() { const R = this.rl, q = $('veil'); if (!R || R.out) return; R.out = R.wiped = true; $('reelText').className = ''; q.className = 'w-dawn'; q.hidden = false; void q.offsetWidth; q.classList.add('on'); setTimeout(() => { if (this.rl !== R) return; this.rl = null; this.view.cine = null; if (R.ids.length > 1) this.lead = R.ids.length > 3 ? [...NEWEST] : R.ids.slice(0, 3); this.view.show([]); /* the place of the film goes with it */ R.then(); q.classList.remove('on'); setTimeout(() => { if (!this.ahead) q.hidden = true; }, 260); }, 170); },
  /* they stand there, and you decide what to do with them */
  reelCard() {
    const T = Save.d.tale, begun = T.told.s0, open = begun && Tale.found(T); this.card(`<h2>They are here to stay</h2>${this.faceRow(QUINTET)}<p>All five can join your team. They live in a glasshouse in the snow, and it has a story of its own. ${open ? 'The way there is open.' : 'You find it on the great dial, as soon as the first hour is won back.'}</p><div class="btns"><button class="go" id="cTale">${open ? 'Go to the glasshouse' : begun ? 'Go on with the story' : 'Begin the story'}</button><button class="go plain" id="cPlay">Play as them</button><button class="go plain" id="cOk">Main menu</button></div>`);
    const to = f => () => { Sound.start(); Sound.fx('pick'); $('shade').hidden = true; f(); }; $('cTale').onclick = to(() => (open ? this.tale(this.hours(Tale.frost)) : this.openTale())); $('cPlay').onclick = to(() => { if (Save.d.round >= PAGE) Save.d.round = Math.min(Save.d.cleared, PAGE - 1); Save.d.team = ['liana', 'ambrose', 'aeshna']; Save.put(); this.slot = 1; this.taleAt = null; this.team(); }); $('cOk').onclick = to(() => {});
  },
});
/* its place among the screens */
{ const was = Game.prototype.go; Game.prototype.go = function (n) { was.call(this, n); $('reel').hidden = n !== 'reel'; if (n !== 'reel') { this.rl = null; if (this.view && this.view.cine && this.view.cine.reel) this.view.cine = null; } }; }
{ const was = Game.prototype.key; Game.prototype.key = function (e) { if (this.screen !== 'reel') return was.call(this, e); const k = e.key.toLowerCase(); if (k === 'escape') { e.preventDefault(); this.reelEnd(); } else if (k === ' ' || k === 'enter' || k === 'arrowright') { if (e.target.closest && e.target.closest('button')) return; e.preventDefault(); this.reelNext(); } }; }
{ const was = View.prototype.playFilm; View.prototype.playFilm = function (c) { if (!c.reel) was.call(this, c); }; }
/* on the start screen their armour goes on once they have arrived */
{ const was = Game.prototype.arrive; Game.prototype.arrive = function (i, first) { const a = this.view.actors[i]; was.call(this, i, first); if (a && Dress.can(a)) { const E = a.entry; a.pose = null; if (E) E.then = null; /* first they arrive, then they change */ Dress.go(a, { wait: E ? E.T - E.t + 0.35 : first ? 1.4 : 0.9, T: 1.7 }); } }; }
/* under Agents: change clothes, and see the arrival again */
{ const was = Game.prototype.drawAgent; Game.prototype.drawAgent = function () {
  was.call(this); const id = this.agent, a = this.view.actors[0], here = !!(a && a.id === id), two = CLOTHES.includes(id), day = !!(here && (a.dress ? a.dress.to === 'day' : a.casual)), E = document.createElement('div'); E.className = 'own'; E.innerHTML = `<button id="agReel">Watch the arrival</button>${two ? `<button id="agWear" aria-pressed="${day}">${day ? 'Put the armour on' : 'Everyday clothes'}</button>` : ''}`; $('agHead').appendChild(E);
  if (two) $('agWear').onclick = () => { const b = this.view.actors[0]; if (!b || b.id !== id || !Dress.can(b) || (b.dress && b.dress.t < b.dress.T)) return; Sound.start(); Sound.fx('tap'); b.pose = null; Dress.go(b, { to: b.casual ? 'arm' : 'day', T: b.casual ? 1.8 : 1.1 }); this.drawAgent(); $('agWear').focus({ preventScroll: true }); };
  if (!this.agTab && BASED.includes(id)) { const C = document.createElement('p'); C.className = 'credit'; C.textContent = 'Base body, face and skeleton \u00a9 2022 pixiv Inc., VRM Public License 1.0. Everything else was made for this game.'; $('agBody').appendChild(C); }
  $('agReel').onclick = () => { Sound.start(); Sound.fx('pick'); this.reel([id], () => this.agents(id, this.agTab)); };
}; }
{ const was = Game.prototype.wire; Game.prototype.wire = function () { was.call(this); $('reel').addEventListener('click', e => { if (e.target.closest('button')) return; Sound.start(); this.reelNext(); }); $('reelSkip').onclick = () => { Sound.start(); Sound.fx('tap'); this.reelEnd(); }; }; }
