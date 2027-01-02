/* ------------------------------------------------------------------
   Screens, controls and the main loop.
------------------------------------------------------------------- */
const $ = id => document.getElementById(id);
const icon = n => `<svg class="i" aria-hidden="true"><use href="#i-${n}"/></svg>`;
/* small signs that are drawn in glyphs.js are put with the others */
{ const box = document.getElementById('i-moon').parentNode; for (const n of ['twin', 'parry', 'stopper', 'late', 'seed', 'root', 'due', 'clear', 'closes', 'ramp', 'snow']) if (!document.getElementById('i-' + n)) box.insertAdjacentHTML('beforeend', `<symbol id="i-${n}" viewBox="0 0 64 64"><g fill-rule="evenodd">${GLYPH.svg(GLYPH.G[n])}</g></symbol>`); }
const Save = {
  d: { team: ['sionna', 'kit', 'lumi'], round: 0, cleared: 0, sound: true, music: true, speed: 1, cam: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'steady' : 'cinematic', seen: {}, stars: [], climb: { best: 0, run: null } },
  load(from) { let s = {}; try { s = from || JSON.parse(localStorage.getItem('four-skies') || '{}') || {}; } catch (e) { /* no storage: play on */ } Object.assign(this.d, s, s.mend > 1 ? {} : { light: !!(s.mend && s.light && !s.fell), mend: 2 }); /* the game used to switch itself to lighter effects for good: back to full, unless the player has chosen it */ const ok = Array.isArray(this.d.team) && this.d.team.length === 3 && this.d.team.every(t => FIGHTERS[t]) && new Set(this.d.team).size === 3; if (!ok) this.d.team = ['sionna', 'kit', 'lumi']; const d = this.d, N = ROUNDS.length; d.cleared = Math.max(0, Math.min(N, d.cleared | 0)); d.seen = d.seen || {};
    delete d.have; delete d.fresh; // every fighter is open now
    if (!Array.isArray(d.stars) || !d.stars.length) d.stars = ROUNDS.map((_, i) => (i < d.cleared ? 1 : 0)); d.stars = ROUNDS.map((_, i) => (d.stars[i] | 0) || (i < d.cleared ? 1 : 0)); // there are more rounds than there used to be
    if (!d.climb || typeof d.climb !== 'object') d.climb = { best: 0, run: null }; const R = d.climb.run; if (R && !(Array.isArray(R.team) && R.team.length === 3 && [...R.team, ...(R.rivals || [])].every(id => FIGHTERS[id]) && R.floor > 0)) d.climb.run = null;
    { const was = s.pages || 10; if (s.round >= was && was !== N) d.round = N; } d.pages = N; /* the climb is the page after the last round, and there are more rounds now */ d.round = Math.max(0, d.round | 0); if (d.round >= N ? d.cleared < CLIMB.opens : d.round > d.cleared && !ROUNDS[d.round].open) d.round = Math.min(d.cleared, N - 1); if (d.round >= N && d.cleared >= CLIMB.opens) d.round = N; },
  put() { try { localStorage.setItem('four-skies', JSON.stringify(this.d)); } catch (e) { /* fine */ } },
};
const MODS = m => m.m === 'atk' ? (m.v > 0 ? ['atkup', 1] : ['atkdown', 0]) : m.m === 'def' ? (m.v < 0 ? ['crack', 0] : ['shield', 1]) : m.m === 'haste' ? (m.v > 0 ? ['haste', 1] : ['slow', 0]) : { regen: ['regen', 1], burn: ['burn', 0], poison: ['poison', 0], bomb: ['bomb', 0], taunt: ['taunt', 1], straw: ['straw', 1], leech: ['leech', 1], points: ['points', 1], lock: ['lock', 1], thorns: ['thorns', 1], counter: ['counter', 1], aloft: ['aloft', 1], lift: ['atkup', 1], ward: ['ward', 1], shell: ['shell', 1], bound: ['bound', 0], twin: ['twin', 1], parry: ['parry', 1], stop: ['stopper', 1], late: ['late', 0], seed: ['seed', 1], root: ['root', 1], due: ['due', 0], clear: ['clear', 0], closes: ['closes', 1], ramp: ['ramp', 1] }[m.m] || ['calm', m.v > 0 ? 1 : 0];

/* the sign of a move: a second move has its own */
const signOf = (u, k) => u.id + '.' + ((u.f[k] && u.f[k].form) || k);
class Game {
  constructor() {
    Save.load(); this.stage = new Stage($('stage'), Save.d.light); this.view = null; this.faces = {}; ROSTER.forEach(id => { this.faces[id] = `a/p/${id}.webp`; }); this.screen = 'load'; this.last = 0; this.paused = false; this.cache = {}; this.plates = []; this.popCount = new Map(); this.slot = 0; this.focus = null;
    const probe = document.createElement('i'); probe.style.cssText = 'position:absolute;visibility:hidden;pointer-events:none;top:0;left:env(safe-area-inset-left,0px);width:env(safe-area-inset-right,0px);height:env(safe-area-inset-top,0px)'; document.body.appendChild(probe); this.probe = probe;
    this.stage.onLost = () => this.lost(); this.stage.onBack = () => this.back(); this.nth = 1; this.more = this.slower = this.beatN = this.beatM = this.touchAt = this.lateK = 0; this.trust = 20; /* so many seconds have to run well before left-out detail comes back */ this.took = 6; this.due = 14; this.drawnAt = -9; for (const e of ['pointermove', 'pointerdown', 'keydown', 'wheel']) addEventListener(e, () => { this.touchAt = performance.now(); }, { passive: true, capture: true }); addEventListener('resize', () => this.resize()); this.resize();
    document.addEventListener('visibilitychange', () => { if (!document.hidden) this.hidAt = performance.now(); if (document.hidden) { if (this.screen === 'battle' && !this.paused && !this.over) this.pause(); if (Sound.ctx) Sound.ctx.suspend(); } else if (Sound.ctx) Sound.ctx.resume(); });
    addEventListener('keydown', e => this.key(e));
    this.wire(); $('helpBtn').onclick = () => { Sound.start(); Sound.fx('tap'); this.help(); }; $('soundBtn').onclick = () => { Sound.start(); this.sound(); }; $('optBtn').onclick = () => { Sound.start(); Sound.fx('tap'); this.options(); }; $('quit').onclick = () => { Sound.fx('tap'); this.giveUp(); };
    $('pauseBtn').onclick = () => { Sound.fx('tap'); this.pause(); };
    $('prevRound').onclick = () => this.pickRound(-1); $('nextRound').onclick = () => this.pickRound(1);
    $('fight').onclick = () => { Sound.start(); Sound.fx('pick'); this.fight(); };
    $('speedBtn').onclick = () => { Save.d.speed = { 1: 1.5, 1.5: 2 }[Save.d.speed] || 1; Save.put(); this.toggles(); Sound.fx('tap'); };
    $('autoBtn').onclick = () => { if (!this.b || (this.lesson && this.lesson.turn < 4)) return; const s = this.b.sides[0]; s.auto = !s.auto; this.b.todo = this.b.phase === 'pick' ? null : this.b.todo; this.b.wait = this.b.phase === 'pick' ? 0.3 : this.b.wait; if (this.b.phase === 'pick') { this.deck(s.auto); if (s.auto) ['n_plan', 'n_sun', 'n_seen', 'n_guard', 'n_grd', 'n_weak', 't_aim', 't_go', 't_guard'].forEach(k => this.hush(k)); } this.toggles(); Sound.fx('tap'); }; $('guardBtn').onclick = () => this.order('guard'); $('goBtn').onclick = () => this.start();
    $('sun').onclick = () => { if (performance.now() - (this.pulledAt || -999) > 90) this.order('sky'); }; $('sun').onpointerdown = e => this.grab(e, 'sky'); $('battle').addEventListener('pointerdown', e => { if (this.view && this.view.cine) { if (!e.target.closest('.tools, #pauseBtn')) this.skipFilm(); } else if (this.view && this.view.intro) this.view.endIntro(); });
  }
  /* the row of rivals at the top takes a little of the picture */
  get inset() { if (this.show || this.screen === 'front' || this.screen === 'agents') return 0; let more = 0; if (this.screen === 'battle' && !this.low && !$('hint').hidden) { const r = $('hint').getBoundingClientRect(); if (r.top < innerHeight * 0.3) more = r.height - 4; } return Math.max(0, this.brink().top - 6) + (this.screen === 'battle' ? 46 + more : 0); } // a hint at the top pushes the picture down, so that it covers nobody
  /* the edges that belong to the phone: its camera, its round corners */
  brink() { const p = this.probe; return this.brinks || (this.brinks = { top: p.offsetHeight, right: p.offsetWidth, left: p.offsetLeft }); }
  resize() { if (this.leaving) return; const w = innerWidth, h = innerHeight; this.box = null; this.brinks = null; this.stage.left = this.brink().left; this.stage.inset = this.stage.insetGoal = this.inset; this.stage.size(w, h); this.cache = {}; if (this.screen === 'front') this.fitFront(); else if (this.screen === 'agents') this.fitAgents(); else if (this.screen === 'team') { this.frameTeam(0); } else if (this.screen === 'battle' && !this.view.cine) { this.fit(); this.stage.battleShot(0); } this.pips(); }
  /* on wide screens the controls stand beside the picture instead of under it */
  beside() { if (this.show) return 0; return innerWidth >= 560 && innerWidth / innerHeight >= 1.3 ? Math.max(310, Math.min(500, innerWidth * 0.45)) + 14 + Math.max(14, this.brink().right) : 0; }
  fit() { const st = this.stage, t = this.screen === 'team', wide = this.beside(), side = !t && this.low ? 0 : wide; st.insetGoal = this.inset; st.sideGoal = side; let up; if (t) up = $('teamPanel').offsetHeight; else { const B = this.slab(); up = B.tall - (this.low ? B.sinks : 0); if (this.deckUp !== up) { this.deckUp = up; for (const id of ['phase', 'hint', 'call']) $(id).style.setProperty('--deck', up + 'px'); } } st.panelGoal = wide ? 0 : Math.max(0, up - 18); }
  /* how tall the control panel is, how far it sinks, how wide: that only changes with the window. To ask the page for it costs more than everything else on it, so it is asked once */
  slab() { if (this.box) return this.box; const d = $('deck'), c = getComputedStyle(d), B = { tall: d.offsetHeight, sinks: c.getPropertyValue('--tall') - c.getPropertyValue('--slim'), wide: d.offsetWidth }; if (B.tall) this.box = B; return B; }
  /* things that may wait for a picture or two: one of them at the start of every picture, so that a new turn does not come all at once */
  soon(f) { if (window.__TEST__ && !window.__GENTLE__) { f(); return; } (this.later_ = this.later_ || []).push(f); }
  /* a fresh copy of a label: it slides in from the start again */
  anew(id) { const e = $(id), n = e.cloneNode(false); e.replaceWith(n); return n; }

  /* ---- the browser can take the 3D picture away: say so, and carry on with lighter effects when it is back ---- */
  lost() {
    if (this.leaving) return; if (!this.gone) this.held = this.paused; this.gone = true; this.paused = true; const away = document.hidden || performance.now() - (this.hidAt || -9e9) < 4000; if (!away) { const again = Date.now() - (Save.d.fell || 0) < 9e5; Save.d.fell = Date.now(); if (again) this.eased = true; Save.put(); } /* twice in a quarter of an hour: come back with less to draw, until the game is opened the next time */ const say = (h, p, b) => { const G = $('gone'); G.querySelector('h2').textContent = h; G.querySelector('p').textContent = p; $('goneBtn').hidden = !b; G.hidden = false; };
    say('One moment', 'The 3D picture stopped. It is coming back.'); clearTimeout(this.goneT); this.goneT = setTimeout(() => { if (!this.stage.lost) return; say('The picture did not come back', 'Reload the game to carry on. Your progress is kept. If it stays empty after that, close the browser completely and open the game again.', true); $('goneBtn').onclick = () => location.reload(); }, 7000);
  }
  back() {
    clearTimeout(this.goneT); this.gone = false; const st = this.stage, less = (Save.d.light || this.eased) && !st.quality.light; if (less) st.light(true); else st.size(innerWidth, innerHeight); this.frames = this.since = this.slowT = 0; $('gone').hidden = true; this.paused = !!this.held; this.plan(); if (less && this.screen === 'battle' && !this.over) this.say('t_light', 'Effects are lighter now. You can change that in the pause menu.', 8, true);
  }
  /* a fight is on, or a film: whatever is not needed for it can wait until it is over */
  busy_() { return this.leaving || this.playing() || (this.screen === 'battle' && !this.over); }
  /* what the fighters on stage will need from the graphics card, asked for ahead of time */
  plan() { const v = this.view, st = this.stage; if (!v || st.works.open) return; Diag.say('planning ahead'); v.warmly().then(() => { if (st.lost) return; st.realm.warm([...new Set(v.actors.filter(a => a && REALMS[a.id]).map(a => a.id)), 'noon']); if (!this.busy_()) this.larder(); }); }
  /* is something going on that nobody wants to see stumble? */
  playing() { const v = this.view, b = this.b; return !!(v && (v.cine || v.intro)) || (this.screen === 'battle' && !!b && !this.over && b.phase === 'play'); }
  /* a moment for the graphics card before the curtain goes up */
  async settle(max, text) {
    const W = this.stage.works; if (W.open || W.left < 3) return; const t0 = performance.now(), was = this.paused; let n = W.left; this.busy = this.paused = true; $('load').hidden = false; while (W.left && performance.now() - t0 < max * 1000 && !this.stage.lost) { n = Math.max(n, W.left); this.load(1 - W.left / n, text); await this.frame(); } await Pics.settled(); $('load').hidden = true; this.busy = false; if (!this.gone) this.paused = was;
  }
  /* these figures and this place are built before anybody looks at them. The curtain only comes down if it takes a moment */
  async built(ids, place, most = 30, text = 'One moment') {
    const st = this.stage, W = st.works; if (W.open || st.lost) return; const t0 = performance.now(), left = () => most * 1000 - (performance.now() - t0); let shown = false; const was = this.busy; this.busy = true;
    const wait = async ok => { while (!ok() && left() > 0 && !st.lost) { if (!shown && performance.now() - t0 > 220) { shown = true; $('load').hidden = false; } if (shown) this.load(Math.min(0.96, 1 - left() / (most * 1000)), text); await this.frame(); } }; if (place) st.realm.has(place, true); for (const id of ids) await wait(() => this.clad(id, true)); if (place) await wait(() => st.realm.has(place)); if (shown) $('load').hidden = true; this.busy = was;
  }
  frame() { return new Promise(r => { const t = setTimeout(r, 250); requestAnimationFrame(() => { clearTimeout(t); r(); }); }); }
  /* the first picture, built piece by piece behind the curtain: the lens first, then whatever stands on the stage. One look at the stage shows what is still missing, and that is built before the next
     look: drawing in between would take a slow phone longer than the building itself. The curtain stays down until the arena and everybody on it are there: a slow phone takes its time, and nobody looks at a black picture */
  async wake() {
    const st = this.stage, W = st.works, P = st.post, t0 = performance.now(), past = () => performance.now() - t0, left = () => W.left + W.long.length + Pics.out + Pics.wait.length; let n = 1;
    const stands = () => { let ok = true; const see = o => { if (o.isMesh && o.material && !Array.isArray(o.material) && !W.may(st.scene, o.geometry, o.material, o)) ok = false; }; W.whole.clear(); st.own.forEach(o => o.traverseVisible(see)); this.view.actors.forEach(a => { if (a) a.root.traverseVisible(see); }); return ok; };
    const busy = () => left() > 0 && !st.lost && (past() < 20000 || (past() < 120000 && !stands())), build = async () => { while (busy()) { W.turn(); n = Math.max(n, left() + W.count); this.load(0.9 + 0.1 * W.count / n, 'Getting the light right'); await this.frame(); } };
    if (P && st.quality.post) { P.steps().forEach(m => W.want(new THREE.Mesh(P.quad.geometry, m), P.sc)); await build(); } for (let i = 0; i < 20; i++) { st.draw(); await this.frame(); if (!busy()) break; await build(); }
    Rig3D.live.forEach(I => { for (const k in I.meshes) I.meshes[k].castShadow = true; }); st.draw(); /* close shadows, once, while nobody is watching */
  }

  /* Still behind the curtain: the other screens are laid out once, and the sound's room is built. The first time takes several times as long as every later one, and it would fall into the game */
  rehearse() {
    if (this.stage.works.open || this.screen !== 'front') return; const open = (id, f) => { const e = $(id), was = e.hidden; e.hidden = false; try { f(); void e.offsetHeight; } catch (x) { Diag.say('rehearsal: ' + x.message); } e.hidden = was; };
    Sound.ready(); this.focus = this.crew[0]; open('team', () => this.drawTeam()); open('battle', () => { const b = this.newBattle(); this.b = b; this.me = b.units[0]; this.goal = b.units[4]; try { this.buildHud(); } finally { this.b = null; } });
    try { const b = new Battle({ ...this.deal(), on: () => {} }); b.sides.forEach(s => { s.auto = true; }); for (let i = 0; i < 1500 && !b.over; i++) b.update(1 / 30); } catch (x) { Diag.say('rehearsal: ' + x.message); } /* and one fight in thought */
  }

  /* ---- start ---- */
  load(k, text) { $('load').querySelector('.bar i').style.transform = `scaleX(${k})`; if (text) $('loadText').textContent = text; }
  async boot() {
    Save.load(); const st = this.stage, fresh = !Save.d.seen.meet18 && (!window.__TEST__ || window.__FRONT__), ids = fresh ? [...NEWEST] : [...Save.d.team], sky = this.round().home || 'dawn'; if (fresh) this.lead = [...ids]; /* until they have been introduced, the five newcomers open the show */ this.load(0, 'Raising the arena');
    try {
      Load.plan([...Cast.files(ids), 'stage.json', 'ground.webp', 'ground_n.webp', 'detail.webp', 'hair.webp', 'fx.webp', `sky_${sky}.webp`], k => this.load(k * 0.9, k > 0.6 ? 'Waking the fighters' : ''));
      const first = Cast.all(ids); first.catch(() => {}); await Rig3D.common('a/detail.webp', 'a/hair.webp'); Load.add((Load.sizes['detail.webp'] || 0) + (Load.sizes['hair.webp'] || 0)); const [sheet] = await Promise.all([Load.image('a/', 'fx.webp'), st.build('a/', sky)]); await first; this.view = new View(st, this, sheet); this.view.dir.cine = Save.d.cam !== 'steady';
    } catch (e) { console.error(e); Load.on = null; this.load(0, 'Something did not load. Check your connection.'); $('load').classList.add('stuck'); $('loadAgain').hidden = false; $('loadAgain').onclick = () => location.reload(); return; }
    if (Save.d.light) st.light(true); st.size(innerWidth, innerHeight); this.roster(); Sound.on = Save.d.sound; Sound.music = Save.d.music; this.toggles(); if (window.__TEST__ && !window.__FRONT__) this.team(); else this.front(); this.stage.update(0.016, 0.016); this.view.update(0.016, 0.016); if (st.works.open) { this.view.warm(); this.stage.draw(); } else { await this.wake(); if (this.screen !== 'front') this.plan(); }
    await Pics.settled(); this.rehearse(); this.stage.soft = !!Save.d.soft; Load.on = null; $('load').hidden = true; Bite.hold = () => this.busy_(); if (st.post) st.post.blink = true; const first_ = async () => { while (this.screen === 'front' && this.F && this.F.t < 3.7 && !window.__TEST__) await new Promise(r => setTimeout(r, 120)); }; /* nothing else is loaded or built while the arena comes up */ this.matter = first_().then(() => this.view.fx.matter('a/')).then(m => { if (!st.works.open) this.plan(); return m; }).catch(e => { console.warn(e); this.matter = null; });
    if (!window.__TEST__) requestAnimationFrame(t => { this.last = t; this.loop(t); });
    // bring the next rivals, then everyone else, while the player looks around
    if (window.__TEST__) { await Promise.all(Object.keys(SKIES).map(n => st.loadSky(n))); await this.matter; this.quiet = true; return; } const pause = () => new Promise(r => setTimeout(r, this.screen === 'front' ? 500 : 150)); await first_();
    for (const i of [...new Set([...this.crew, ...this.round().rivals])].filter(i => !Cast.on(i))) { try { if (this.crew.includes(i)) { await Cast.ready(i); this.clad(i); } else await Cast.load(i); } catch (e) { /* tried again when needed */ } await pause(); } // your own three first, ready to step on stage
    if (navigator.connection && navigator.connection.saveData) { this.quiet = true; return; } // the rest only when it is asked for
    for (const n of Object.keys(SKIES)) { while (this.busy_()) await pause(); try { await st.loadSky(n); } catch (e) { /* same */ } await pause(); }
    for (const i of [...ROSTER].filter(i => !Cast.got[i])) { while (this.busy_()) await pause(); try { await Cast.load(i); } catch (e) { /* same */ } await pause(); } this.quiet = true;
  }
  loop(t) {
    requestAnimationFrame(this.again || (this.again = q => this.loop(q))); if (this.leaving || this.rest(t)) return; const t0 = performance.now(), raw = Math.max(0, (t - this.last) / 1000), real = Math.min(0.05, raw); this.last = t; if (raw > 0.3) Diag.say('no picture for', raw * 1000); if (this.stage.lost) return; this.gauge(raw); this.step(real); if (!this.blind) { if (this.clock) this.timed(); else this.stage.draw(); } Diag.card(this.stage.r.getContext());
    /* what is left of this picture's time goes to whoever is being unpacked: pictures first, then sums */
    const took = performance.now() - t0; this.took += (took - this.took) * 0.06; const left = this.due - took - 2.4; Pics.step(left); Bite.turn(left - (performance.now() - t0 - took)); this.lay(left);
  }
  /* The brushes for these fighters' moves, one with every picture that leaves the time for it. So no move has to wait until they are made */
  larder(ids = ['all', ...this.crew, ...this.round().rivals]) { const v = this.view, L = [...new Set(ids)]; if (!this.stage.works.open) this.store = (function* () { const all = function* (g) { try { yield* g; } catch (e) { console.warn('preparing', e); } }; /* one that fails does not stop the others */ yield* all(Inked.stock(v.fx, L, true)); for (const id of L) if (FIGHTERS[id] && Cast.got[id]) yield* all(v.entering(id)); /* and what they come in with */ })(); }
  lay(left) { if (!this.store || (left < 1.6 && ++this.dry < 9)) return; this.dry = 0; if (this.store.next().done) this.store = null; }
  /* A fast display asks for up to 240 pictures a second. Drawing all of them keeps the computer at its limit, and then every effect makes it stumble.
     So of a fast display every second, third or fourth picture is used: 60 to 90 a second, evenly spaced, with room to spare. Even steps matter more than many:
     if too many come late, one step more is left between them (never below 48 a second). Left alone on a quiet screen for a while, half of that */
  rest(t) {
    const d = t - (this.beatAt || t); this.beatAt = t; if (d > 2 && d < 60) this.feel(d);
    const quiet = !document.hasFocus() && performance.now() - this.touchAt > 25000 && this.screen !== 'battle' && this.screen !== 'reel' && !(this.F && this.F.t < 20); if (quiet !== this.quietly) { this.quietly = quiet; this.frames = this.since = this.slowT = this.slowS = 0; }
    const n = this.nth + this.more, gap = t - this.drawnAt, due = gap > (n * (quiet ? 2 : 1) - 0.35) * this.beatM; if (!due) return true; if (!quiet && gap < 400) this.even(gap, n); this.drawnAt = t; this.due = n * (this.beatM || 14); return false;
  }
  /* the pace of the display itself. Its shortest steps show it: work only ever makes them longer. So a shorter step is believed at once, and a longer one when nothing else has come for seconds */
  feel(d) {
    const L = this.beats || (this.beats = new Float32Array(60)); L[this.beatN++ % 60] = d; if (this.beatN % 60 !== 24 || this.beatN < 60) return; const m = Float32Array.from(L).sort()[9]; if (m < this.beatM * 1.12 || !this.felt) this.slower = 0; else if (++this.slower < 6) return; this.slower = 0; this.felt = true; this.beatM = m; const n = Math.max(1, Math.round(13.9 / m)); if (n !== this.nth) { this.nth = n; this.more = 0; this.lateK = 0; Diag.say(`display: ${Math.round(1000 / m)} a second, drawn: ${Math.round(1000 / m / n)}`); }
  }
  /* how many come later than they should? */
  even(gap, n) {
    if (this.stage.works.jobs.length || !this.beatM) return; const late = gap > (n + 0.5) * this.beatM ? 1 : 0, now = performance.now(); this.lateK += (late - this.lateK) * 0.004; /* over some three seconds: one short hold-up is no reason */
    if (!this.more && this.lateK > 0.17) { if (this.coarser(now) || ((n + 1) * this.beatM >= 21 && !(this.lateK > 0.30 && this.bare_))) return; this.more = 1; this.lateK = 0; this.moreAt = now; this.moreFor = Math.min(120000, (this.moreFor || 7500) * 2); Diag.say(`too many pictures were late: ${Math.round(1000 / (n + 1) / this.beatM)} a second from here`); }
    else if (this.more && now - this.moreAt > this.moreFor && this.took < this.nth * this.beatM * 0.55) { this.more = 0; this.lateK = 0; Diag.say(`and back to ${Math.round(1000 / this.nth / this.beatM)}`); }
  }
  /* ---- how fine the picture is: as fine as the graphics card can manage, and no finer ----
     Where the card has a clock of its own, nothing is taken away before that clock has shown that it is the card that is late. A browser that saves power or another program that
     keeps the computer busy are no better off with a coarser picture. What has been taken away comes back by itself */
  watchX() { const gl = this.stage.r.getContext(); return gl.getExtension('EXT_disjoint_timer_query_webgl2') || (gl.fenceSync && !window.__TEST__ ? true : null); } /* true: no clock of its own (iPhones, Firefox), but it says when a picture is done */
  /* how long does the card take just now? An answer is good for a second and a half; until there is one: nothing */
  ask(now, every) {
    const C = this.cardTook; if (C && now - C.at < 1500) { this.cardTook = null; return C.ms; } if (!this.clock && now > (this.askAt || 0)) { this.askAt = now + every; this.watch_(this.watchX(), 24, () => true, T => { this.cardTook = { ms: T[Math.floor((T.length - 1) * 0.6)] || 0, at: performance.now() }; }); } return 0;
  }
  /* Too many pictures come late. true: it is being looked into, or the card has less to do from now on; false: it is not the card, or nothing is left to take away */
  coarser(now) {
    const q = this.stage.quality, hard = this.slowT > 0.030; if (!this.stage.post || !q.post || !this.watchX()) return false; const ms = this.ask(now, 12000); if (!ms) return !!this.clock || !!this.cardTook;
    const k = ms / (this.due * 0.7); Diag.say(`late: the card takes ${ms.toFixed(1)} of ${this.due.toFixed(1)}`); this.bare_ = k >= 1 && !this.down(k, hard); /* too slow, and nothing is left to take away */ if (k < 1 || this.bare_) return false; this.lateK = 0; this.askAt = 0; return true;
  }
  /* not just late now and then, but slow for seconds (and: is there room again?) */
  gauge(raw) {
    const st = this.stage, q = st.quality, now = performance.now(); if (raw > 0.7) { this.frames = this.since = this.slowT = this.slowS = this.wellT = 0; return; } /* no picture for that long is no slow picture: another window lay over this one, or the computer was asleep */
    if (st.works.jobs.length || document.hidden || this.quietly) return; const real = Math.min(0.25, raw), X = this.watchX();
    this.slowT = (this.slowT || 0) * 0.96 + real * 0.04; this.slowS = (this.slowS || 0) * 0.97 + (real > 0.025 ? 0.03 : 0); /* a hitch while somebody new is being loaded says nothing about the device: most frames have to be slow */ this.frames = (this.frames || 0) + 1; this.since = (this.since || 0) + real;
    this.wellT = this.slowT < 0.0215 && this.slowS < 0.12 ? (this.wellT || 0) + real : 0;
    if (st.spared.length && this.wellT > this.trust && !this.playing() && this.screen !== 'reel') { /* all has gone well for a while: one step up, if the clock says that it will fit */
      const w = st.spared[st.spared.length - 1], more = Math.max(1.1, Math.pow(w[0] / Math.min(q.dpr, st.dens), 2)), up = () => { this.regain(q, st); this.raisedAt = performance.now(); }; this.wellT = this.trust - 5;
      if (!X) { if (this.quick !== false) up(); } else if (!this.clock) this.watch_(X, 24, () => true, T => { const ms = T[Math.floor((T.length - 1) * 0.6)] || 99; if (ms * more < this.due * 0.6) up(); else this.wellT = 0; }); return;
    }
    if ((this.frames < 130 && this.since < 5) || this.slowT < 0.027 || this.slowS < 0.55) return;
    if (X) { const ms = this.ask(now, 20000); if (!ms) return; Diag.say(`slow: the card takes ${ms.toFixed(1)} of ${(this.slowT * 1000).toFixed(1)}`); if (ms < this.slowT * 550 && ms < this.due * 0.8) return; this.askAt = 0; this.down(ms / (this.due * 0.7), this.slowT > 0.030); }
    else this.down(this.slowT > 0.09 ? 2.4 : this.slowT > 0.05 ? 1.7 : 1.3, this.slowT > 0.030);
  }
  /* On the start screen: how long does one picture really take here? A graphics card that is quick gets a finer picture, and one that is too slow is asked
     for less from the start. Sixty ordinary pictures are timed on the way */
  measure() {
    const st = this.stage, q = st.quality, gl = st.r.getContext(); if (window.__TEST__ && !window.__PROBE__ || st.lost || !st.post || !q.post || q.light || document.hidden) { this.measured = true; return; } if (st.works.jobs.length || Pics.q.length || this.store || performance.now() < (this.nextLook || 0)) return; /* not while something is still being made */
    const X = this.watchX(); if (!X) this.measured = true; else if (!this.clock) this.watch_(X, 64, () => this.screen === 'front', T => { if (T.length > 20) this.judge(T); else this.measured = true; });
  }
  /* so many pictures with a stopwatch beside them, as long as it makes sense; then their times, the shortest first */
  watch_(X, most, here, end) { this.clock = { X: X === true ? null : X, gl: this.stage.r.getContext(), most, here, end, wait: [], T: [], n: 0, late: 0, busy: 0 }; }
  timed() {
    const C = this.clock, { gl, X } = C, done = () => { this.clock = null; for (const w of C.wait) gl.deleteQuery(w); C.end(C.T.sort((a, b) => a - b)); }; if (!C.here() || this.stage.lost) { for (const q of C.wait) gl.deleteQuery(q); this.clock = null; this.stage.draw(); return; }
    if (!X) { /* from the moment everything is handed over until the card says that it is done. One picture at a time */
      this.stage.draw(); if (C.n < C.most && !C.busy) { C.n++; C.busy = 1; const f = gl.fenceSync(gl.SYNC_GPU_COMMANDS_COMPLETE, 0), t0 = performance.now(), ch = this.bell || (this.bell = new MessageChannel()); gl.flush(); ch.port1.onmessage = () => { const t = performance.now() - t0; if (gl.isContextLost()) C.busy = 0; else if (t > 300 || gl.getSyncParameter(f, gl.SYNC_STATUS) === gl.SIGNALED) { gl.deleteSync(f); C.T.push(t); C.busy = 0; } else ch.port2.postMessage(0); }; ch.port2.postMessage(0); }
      if (C.n >= C.most && (!C.busy || ++C.late > 30)) done(); return;
    }
    const q = C.n < C.most ? gl.createQuery() : null; if (q) { C.n++; gl.beginQuery(X.TIME_ELAPSED_EXT, q); } this.stage.draw(); if (q) { gl.endQuery(X.TIME_ELAPSED_EXT); C.wait.push(q); }
    while (C.wait.length && gl.getQueryParameter(C.wait[0], gl.QUERY_RESULT_AVAILABLE)) { const w = C.wait.shift(); if (!gl.getParameter(X.GPU_DISJOINT_EXT)) C.T.push(gl.getQueryParameter(w, gl.QUERY_RESULT) / 1e6); gl.deleteQuery(w); }
    if (C.n >= C.most && (!C.wait.length || ++C.late > 90)) done();
  }
  /* T: what single pictures took, the shortest first. Whatever else the card is doing just then can only make them longer. So the short ones show what it can do, and before anything is taken away
     it gets three looks, some seconds apart. In a fight a picture takes about half as long again, and that has to fit between two pictures */
  judge(T) {
    const st = this.stage, q = st.quality, at = k => T[Math.floor((T.length - 1) * k)], ms = this.drawMs = Math.min(this.drawMs || 999, at(0.2)), k = ms / (this.due * 0.62); this.looks = (this.looks || 0) + 1; this.quick = k < 1.1; Diag.say(`one picture takes ${at(0.2).toFixed(1)}, mostly ${at(0.6).toFixed(1)}, of ${this.due.toFixed(1)}`);
    if (!this.quick && this.looks < 3 && k < 3) { this.nextLook = performance.now() + 4000; return; } this.measured = true;
    const room = Math.min(16.7, this.due), top = st.top(), to = Math.min(top, q.dpr * Math.min(1.3, Math.sqrt(0.40 * room / at(0.6)))); if (to > q.dpr * 1.03) { q.dpr = to; st.size(innerWidth, innerHeight); } else if (!this.quick) this.down(k, k > 2); this.frames = this.since = this.slowT = this.slowS = this.wellT = 0;
  }
  /* k: how many times too much the card has to do. Steps are taken until it fits */
  down(k, hard) {
    const st = this.stage, q = st.quality; let n = 0, f = 0; while (k > 1.04 && (f = this.lower(q, st, hard))) { k *= f; n++; } if (!n) return 0; st.size(innerWidth, innerHeight); this.frames = this.since = this.slowT = this.slowS = this.wellT = 0;
    if (this.raisedAt && performance.now() - this.raisedAt < 60000) this.trust = Math.min(1200, this.trust * 4); this.raisedAt = 0; /* too early: it is left alone for longer */ Diag.say(`a little less from here: ${q.dpr.toFixed(2)}, ${n} steps`); return n;
  }
  /* One step; what comes back is how much of the work is left. Fewer points help the card more than anything else, and a step of it hardly shows: so they go first, down to where it would.
     Smoke at half its fineness, the shade in the corners, shadows and edges hardly help, and everybody would see it: they stay as long as possible. None of it makes the card build anything again */
  lower(q, st, hard) {
    const S = st.sun.shadow, was = this.now_(q, st), own = devicePixelRatio || 1, least = Math.min(own > 2.4 ? 1.6 : Math.max(1, Math.min(own, 2) * 0.72), (st.finest || 1.25) * 0.8), last = Math.min(least, own > 2.4 ? (hard ? 1.1 : 1.3) : hard ? 0.85 : 1), /* a phone with three points to one shows every step twice as plainly */ to = d => { const f = Math.pow(d / q.dpr, 2); q.dpr = d; return f; }; let f = 0; q.dpr = Math.min(q.dpr, st.dens || 9);
    if (q.dpr > least + 0.01) f = to(Math.max(least, q.dpr * 0.93)); else if (q.mist === undefined || q.mist > 0.5) { q.mist = 0.5; f = 0.94; } else if (q.ao !== false) { q.ao = false; f = 0.93; } else if (st.post && st.post.main.samples > 2) { st.post.soften(2); f = 0.87; } else if (S.mapSize.x > 1024) { st.shade(1024); f = 0.97; } else if (q.dpr > last + 0.01) f = to(Math.max(last, q.dpr * 0.93)); else if (hard && S.mapSize.x > 512) { st.shade(512); f = 0.97; }
    if (f) st.spared.push(was); return f;
  }
  now_(q, st) { return [q.dpr, st.sun.shadow.mapSize.x, q.ao, q.mist, st.post ? st.post.main.samples : 0]; }
  /* and one step up again: everything as it was before the last step down */
  regain(q, st) { const w = st.spared.pop(); q.dpr = w[0]; if (st.sun.shadow.mapSize.x !== w[1]) st.shade(w[1]); q.ao = w[2]; q.mist = w[3]; if (st.post && w[4]) st.post.soften(w[4]); st.size(innerWidth, innerHeight); Diag.say(st.spared.length ? `one step up: ${q.dpr.toFixed(2)}` : 'all detail is back'); }
  /* how fast the story runs. While moves play it takes its time, so that each one can be followed from beginning to end */
  flowing() { const b = this.b; return this.screen !== 'battle' || !b || this.over || this.view.intro ? 1 : this.view.cine ? (this.view.cine.noon ? RULES.pace.noon : RULES.pace.film) : b.phase === 'pick' || b.phase === 'new' ? 1 : RULES.pace.move; }
  step(real) {
    if (!this.view) return; this.turned = (this.turned || 0) + 1; /* pictures so far */ if (this.later_ && this.later_.length) { try { this.later_.shift()(); } catch (e) { setTimeout(() => { throw e; }); /* told, but the picture goes on */ } } if (!this.measured && this.screen === 'front' && this.F && this.F.t > 4.2 && this.F.landed >= 3) this.measure(); if (this.paused) { this.stage.update(0, real); return; } if (this.ahead) this.runAhead();
    this.flow = (this.flow || 1) + (this.flowing() - (this.flow || 1)) * (1 - Math.exp(-real * 7)); let dt = real * (this.screen === 'battle' && !this.over ? Save.d.speed : 1) * this.flow;
    if (this.view.slow > 0) { const k = this.view.slow / 0.4; dt *= 1 - 0.45 * k * k * (3 - 2 * k); this.view.slow -= real; } // a heavy blow holds its breath: time slows, and picks up again, without ever standing still
    if (this.b && this.screen === 'battle' && !this.view.intro) this.b.update(dt);
    if (this.screen === 'front') this.frontStep(real); else if (this.screen === 'agents') this.agentsStep(real); else if (this.screen === 'reel') this.reelStep(real);
    this.view.update(dt, real); this.stage.update(dt, real);
    if (this.screen === 'battle') this.tick(real); if (this.screen === 'team') this.placeSlots();
    if (this.over && this.screen === 'battle' && this.endT < 9) { // last blow, then the winners, then the score
      const was = this.endT; this.endT += real; const win = this.over === 'win';
      if (was < 1.65 && this.endT >= 1.65) { $('deck').classList.add('away'); $('plates').hidden = true; $('bodies').hidden = true; $('call').hidden = true; $('banner').hidden = $('phase').hidden = true; $('pops').innerHTML = ''; document.querySelector('#battle .top').hidden = true; this.view.finale(win); Sound.fx(win ? 'win' : 'lose'); }
      if (this.endT >= 3.2) { this.endT = 9; this.finish(); }
    }
  }

  /* ---- team screen ---- */
  go(name) { this.screen = name; $('quicker').hidden = true; if (this.cache) this.cache.quicker = false; this.later = null; for (const s of ['front', 'agents', 'team', 'battle']) $(s).hidden = name !== s; $('demo').hidden = $('coach').hidden = $('spot').hidden = true; $('banner').hidden = true; if (name !== 'front') this.F = null; if (name !== 'battle') this.stage.free = false; $('battle').classList.toggle('showing', !!this.show); $('shade').hidden = true; this.paused = false; }
  roster() {
    const face = id => `<button class="w-${FIGHTERS[id].world}" data-id="${id}" aria-label="${FIGHTERS[id].name}, ${WORLDS[FIGHTERS[id].world].name} ${FIGHTERS[id].role}"><i style="background-image:url(${this.faces[id]})"></i>${icon(FIGHTERS[id].world)}<em class="lean"></em><b class="lv"></b><span${(FIGHTERS[id].short || FIGHTERS[id].name).length > 6 ? ' class="long"' : ''}>${FIGHTERS[id].short || FIGHTERS[id].name}</span></button>`; $('roster').innerHTML = [0, 2, 4, 6].map(k => `<div>${WORLD_IDS.slice(k, k + 2).map(w => { const L = ROSTER.filter(id => FIGHTERS[id].world === w); return `<div class="kin w-${w}" style="flex: ${L.length} 1 0">${L.map(face).join('')}</div>`; }).join('')}</div>`).join('');
    $('roster').onclick = e => { const b = e.target.closest('button'); if (b) { Sound.start(); this.choose(b.dataset.id); } };
  }
  team() {
    this.b = null; this.over = null; this.show = this.lesson = null; const from = this.screen; this.go('team'); this.stage.still = true; Sound.heat = 0; Sound.sky = 'dawn'; this.view.show(this.crew); this.crew.forEach((id, i) => { if (!Cast.on(id) || !this.clad(id)) this.seat(i, id); }); this.focus = this.crew[this.slot]; $('names').innerHTML = ''; this.drawTeam(); this.fit(); this.frameTeam(0); this.stage.setSky(this.round().home || 'dawn');
    clearTimeout(this.skyT); if (!window.__TEST__) this.skyT = setTimeout(() => { if (this.screen !== 'team') return; this.larder(); this.stage.ahead(this.worlds_([...this.crew, ...this.round().rivals]), () => this.screen === 'team'); }, 1200);
  }
  async seat(i, id) { // someone new takes a place, as soon as they have arrived
    const el = $('slots').children[i * 2 + 1]; if (!Cast.on(id) || !this.clad(id)) { if (el && !Cast.got[id]) el.classList.add('wait'); try { await Cast.ready(id, true); await this.dressed(id); } catch (e) { return; } } if (this.screen !== 'team' || this.crew[i] !== id) return; let me = this.view.actors.find(a => a), own; if (!me) { me = own = this.view.put(id, i); own.root.visible = own.blob.visible = false; } /* nobody here yet: what they come in with is tried out on themselves */ if (!this.view.entryReady(id, me)) { await this.entrance(id, 1.6, me); if (this.screen !== 'team' || this.crew[i] !== id) { if (own) own.drop(); return; } } this.view.swap(i, id, own); this.larder(); const e2 = $('slots').children[i * 2 + 1]; if (e2) e2.classList.remove('wait');
  }
  frameTeam(speed) {
    this.fit(); const st = this.stage, tall = (st.w - st.sideGoal) / Math.max(200, st.h - st.panelGoal) < 1.25; st.goal = { pos: V(0, 1.55, 7.4), at: V(0, 0.98, 0), fit: [tall ? 3.95 : 5.4, tall ? 7.0 : 6.6], speed };
    if (!speed) { st.panel = st.panelGoal; st.side = st.sideGoal; st.inset = st.insetGoal; st.view.roll = 0; st.view.pos.copy(st.goal.pos); st.view.at.copy(st.goal.at); st.view.fov = st.frame(...st.goal.fit); }
  }
  weakTo(ids) { const n = {}; ids.forEach(id => { for (const w of WORLDS[FIGHTERS[id].world].loses) n[w] = (n[w] || 0) + 1; }); return Object.entries(n).sort((a, b) => b[1] - a[1]); }
  placeSlots() { const bs = $('slots').children; this.view.actors.forEach((a, i) => { const s_ = this.view.spot(i); if (!a) a = { home: s_.p, size: 1.7 }; const lo = this.stage.screen(V(a.home.x, 0, a.home.z)), hi = this.stage.screen(V(a.home.x, a.size, a.home.z)); if (!bs[i * 2]) return; const y = Math.min(lo.y + 8, this.stage.h - this.stage.panelGoal - 58 - (i === 1 ? 0 : 6)); bs[i * 2 + 1].style.left = lo.x + 'px'; bs[i * 2 + 1].style.top = y + 'px'; Object.assign(bs[i * 2].style, { left: lo.x + 'px', top: hi.y + 'px', width: '100px', height: Math.max(40, y - hi.y - 4) + 'px' }); }); }

  /* everybody who is about to appear: their files, and their pictures on the graphics card. The curtain only comes down if it takes a moment */
  async bring(ids, text, sorry, also) {
    if (ids.every(i => Cast.on(i))) return true; this.busy = true; const all = Promise.all([Cast.all(ids), also]).then(() => 1), files = Cast.files(ids);
    try {
      if (!files.length && await Promise.race([all, new Promise(r => setTimeout(r, 160))])) { await Pics.settled(0.8); this.busy = false; return true; }
      this.load(0.03, text); $('load').hidden = false; if (files.length) Load.plan(files, k => this.load(k)); else { const P = ids.flatMap(i => Cast.pics(Cast.got[i])), T = setInterval(() => this.load(P.filter(t => t.userData.pic.on).length / Math.max(1, P.length)), 80); all.finally(() => clearInterval(T)).catch(() => {}); } await all;
    } catch (e) { this.busy = false; Load.on = null; this.load(0, sorry); $('load').onclick = () => { $('load').hidden = true; $('load').onclick = null; }; return false; }
    await Pics.settled(); Load.on = null; this.busy = false; $('load').hidden = true; return true;
  }

  /* ---- battle: pick for your three, watch the rivals pick, then see the moves play one by one ---- */
  newBattle() { return new Battle({ ...this.deal(), on: (e, d) => this.view.on(e, d) }); }
  /* who of your team still needs a move from you. With friends some of them are theirs (see friends.js) */
  dueMine() { return this.b.due(); }
  /* whose skies may be opened in this fight */
  worlds_(ids) { return [...new Set([this.round().home || 'dawn', ...ids.map(i => FIGHTERS[i] && FIGHTERS[i].world)])].filter(n => SKIES[n]); }
  async fight() {
    if (this.busy || !this.ready()) return; const r = this.round(), need = [...this.crew, ...r.rivals];
    const skies = this.worlds_(need), there = Promise.all(skies.map(n => this.stage.loadSky(n).catch(() => null))); /* the sky of everybody who may open one is there before they do */
    if (!await this.bring(need, 'Calling the rivals', 'Could not reach a fighter. Tap to go back.', this.matter)) return; if (!skies.every(n => this.stage.skyTex[n])) { const from = this.screen; this.busy = true; await Promise.race([there, new Promise(r => setTimeout(r, 2500))]); this.busy = false; if (this.screen !== from) return; }
    this.over = null; this.go('battle'); $('deck').classList.remove('away'); $('plates').hidden = false; $('bodies').hidden = false; document.querySelector('#battle .top').hidden = false; $('banner').hidden = $('phase').hidden = true; this.stage.still = false; Sound.heat = 1; Sound.sky = r.home || 'dawn';
    this.b = this.newBattle(); this.films = new Set(); this.ahead = 0; this.blind = false; this.foreKey = ''; $('veil').hidden = true; this.view.bind(this.b); this.me = this.b.units[0]; this.goal = this.b.units[4]; this.larder([...need, 'all']); this.hintT = 0; this.callT = 0; this.ribT = 0; $('call').hidden = true; $('hint').hidden = true; $('pops').innerHTML = '';
    for (const n of skies) if (this.stage.skyTex[n]) this.stage.env(n); this.stage.setSky(r.home || 'dawn'); this.sky(r.home); this.low = true; $('deck').classList.add('low'); $('battle').classList.remove('picking'); this.buildHud(); this.fit(); this.toggles();
    if (!this.stage.works.open) { this.view.warm(); this.view.actors.forEach(a => { if (a) this.view.entryReady(a.id, a); }); /* what they come in with is needed first */ await this.settle(14, 'Getting the effects ready'); if (!this.b || this.screen !== 'battle') return; this.stage.realm.warm([...this.b.units.map(u => u.id), 'noon']); }
    if (this.show || (window.__TEST__ && !this.wantIntro) || !this.view.dir.cine || this.b.turn) { this.stage.battleShot(4); this.stage.view.pos.set(3.5, 2.4, 9.5); this.stage.view.at.set(0, 1.2, -2); return; }
    this.away(true); const st = this.stage, n = Save.d.round, b = $('banner'); st.panel = st.panelGoal = st.inset = st.insetGoal = 0; b.className = 'intro w-' + (r.home || 'dawn'); b.innerHTML = `<b>${r.name}</b><br><span>${this.where()}</span>`; b.hidden = false; this.view.openIntro(); Sound.fx('bell', 0.7); Sound.fx('panel');
  }
  /* which fight this is, in a few words */
  where() { const r = this.round(); if (this.lesson) return 'With a coach'; if (r.twist) return `Level ${r.level}. ${TWISTS[r.twist].text}`; return Save.d.round < ROUNDS.length ? 'Round ' + (Save.d.round + 1) : 'The climb'; }
  /* the controls step aside for the opening */
  away(on) { $('deck').classList.toggle('away', on); $('plates').hidden = $('bodies').hidden = on; document.querySelector('#battle .top').hidden = on; }
  introEnd() { $('banner').hidden = true; this.away(false); this.fit(); }
  /* the slab stands tall while you pick and sinks while the moves play */
  deck(low) { if (this.low === low) return; this.low = low; $('deck').classList.toggle('low', low); $('battle').classList.toggle('picking', !low); const go = () => { if (this.screen !== 'battle') return; this.fit(); if (!this.view.dir.on && !this.view.cine && !this.view.intro) this.stage.battleShot(4.5); }; if (this.box) go(); else this.soon(go); }
  buildHud() {
    this.cache = {}; this.hands = new Map(); this.pipKey = ''; const foes = this.b.units.filter(u => u.side), mine = this.b.units.filter(u => !u.side), bar = '<span class="bar"><i class="lag"></i><i class="ghost" style="transform:scaleX(0)"></i><i class="hp"></i><i class="guard" style="transform:scaleX(0)"></i><span class="n"></span></span>';
    $('plates').innerHTML = foes.map((u, i) => `<button class="plate" data-i="${i}" aria-label="Target ${u.f.name}, ${WORLDS[u.world].name}, weak to ${WORLDS[u.world].loses.map(w => WORLDS[w].name).join(' and ')}"><span class="weaks" title="Weak to ${WORLDS[u.world].loses.map(w => WORLDS[w].name).join(' and ')}">${WORLDS[u.world].loses.map(w => `<span class="weak w-${w}">${icon(w)}</span>`).join('')}</span><span class="nm">${u.f.short || u.f.name}</span>${bar}<span class="said" hidden></span><span class="marks"></span></button>`).join('');
    this.plates = [...$('plates').children]; $('bodies').innerHTML = foes.map(() => '<button tabindex="-1"></button>').join(''); this.bodies = [...$('bodies').children]; this.plates.forEach((p, i) => { p.onclick = () => this.aim(foes[i]); this.bodies[i].onclick = () => this.aim(foes[i]); });
    $('chips').innerHTML = mine.map((u, i) => `<button class="chip w-${u.world}" data-i="${i}"><span class="face" style="background-image:url(${this.faces[u.id]})"></span><span class="who"><span class="name">${u.f.short || u.f.name}</span>${bar}</span><span class="said"></span><span class="marks"></span><b class="num" hidden></b><span class="abs"></span></button>`).join('');
    this.chips = [...$('chips').children]; this.chips.forEach((c, i) => { c.onclick = () => this.pick(i); }); $('order').innerHTML = '<li></li>'.repeat(6); this.orderEls = [...$('order').children]; this.buildMoves(); this.pips();
  }
  /* another rival: for the fighter whose turn it is to pick, and for the ones after */
  aim(u) { if (!this.b || u.ko || this.over || this.b.phase !== 'pick' || !this.may('aim', u.slot)) return; this.goal = u; this.did('aim'); Sound.fx('tap'); if (this.me.pick) this.b.point(this.me, u); }
  buildMoves() {
    const u = this.me, d = $('deck'); WORLD_IDS.forEach(w => d.classList.toggle('w-' + w, w === u.world)); for (const k in this.cache) if (/^[vgp]\d$/.test(k)) delete this.cache[k];
    const H = this.hands || (this.hands = new Map()), key = u.id + ['quick', 'strong', 'skill'].map(k => u.f[k].name).join('|'); let T = H.get(key); if (!T) { const t = document.createElement('div'); t.innerHTML = ['quick', 'strong', 'skill'].map(k => { const m = u.f[k]; return `<button class="move ${k} w-${u.world}${m.name.length + m.say.length > 44 ? ' much' : ''}" data-k="${k}" aria-label="${m.name}. ${m.cost ? 'Costs ' + m.cost : 'Free'}. ${m.text}"><span class="cloth"><span class="veil"></span><span class="txt"><b>${m.name}</b><span>${m.say}</span></span></span><span class="cost">${m.cost ? '<u></u>'.repeat(m.cost) : 'Free'}</span><span class="medal">${GLYPH.icon(signOf(u, k))}<span class="left" hidden></span></span><em class="tag" hidden></em></button>`; }).join(''); H.set(key, T = [...t.children]); T.forEach(b => this.handle(b)); }
    $('moves').replaceChildren(...T); this.peek = null; this.moveEls = T;
  }
  /* what a card does when it is touched */
  handle(b) {
    b.onclick = () => { if (performance.now() - (this.pulledAt || -999) > 90) this.order(b.dataset.k); }; b.onpointerdown = e => this.grab(e, b.dataset.k); b.onpointermove = e => { if (e.pointerType === 'mouse' && this.peek !== b.dataset.k && Math.abs(e.movementX) + Math.abs(e.movementY) > 0 && this.stage.time - (this.pickAt || -9) > 0.7 && this.b && this.b.can(this.me, b.dataset.k) === 'ok') this.peek = b.dataset.k; }; b.onpointerleave = () => { this.peek = null; };
  }
  /* an ability is tapped, or pulled out of its card and dropped on whoever it is meant for */
  grab(e, k) {
    const b = this.b; if (this.pull || !b || b.phase !== 'pick' || b.sides[0].auto || this.over || this.view.intro || this.view.cine || e.button > 0) return;
    const x0 = e.clientX, y0 = e.clientY, id = e.pointerId, u = this.me, mv = u.f[k], was = this.goal, el = $('pulled'), card = e.currentTarget, P = this.pull = { k, on: false, out: false };
    const off = () => { removeEventListener('pointermove', move); removeEventListener('pointerup', up); removeEventListener('pointercancel', stop); el.hidden = true; card.classList.remove('empty'); this.pull = null; this.peek = null; };
    const stop = q => { if (q.pointerId === id) { if (P.on) this.goal = was; off(); } };
    const move = q => {
      if (q.pointerId !== id) return; if (this.me !== u || b.phase !== 'pick' || this.paused) { this.goal = was.ko ? this.goal : was; off(); return; }
      if (!P.on) { if (Math.hypot(q.clientX - x0, q.clientY - y0) < 14 || b.can(u, k) !== 'ok') return; P.on = true; this.review = true; this.view.linger = 0; this.view.lingerU = null; el.className = `medal w-${u.world}`; el.innerHTML = GLYPH.icon(signOf(u, k)); el.hidden = false; card.classList.add('empty'); this.hush('n_plan'); Sound.start(); Sound.fx('tap'); }
      P.out = !$('deck').contains(document.elementFromPoint(q.clientX, q.clientY)); el.style.transform = `translate(${q.clientX.toFixed(0)}px, ${q.clientY.toFixed(0)}px)`; el.classList.toggle('out', P.out); P.went = P.went || P.out; if (mv.target !== 'one') return; const t = P.out ? this.nearest(q.clientX, q.clientY) : was; if (t && t !== this.goal) { this.goal = t; if (P.out) Sound.fx('peg', 0.7); }
    };
    const up = q => { if (q.pointerId !== id) return; const on = P.on, go = on && (P.out || (!P.went && Math.hypot(q.clientX - x0, q.clientY - y0) < 44)); if (on) this.pulledAt = performance.now(); if (on && !P.out) this.goal = was; if (on && !go) this.review = !!this.dueMine().length; off(); if (go) this.order(k); }; // a tap with an unsteady finger is still a tap
    addEventListener('pointermove', move); addEventListener('pointerup', up); addEventListener('pointercancel', stop);
  }
  nearest(x, y) { let best = null, far = 1e9; for (const u of this.b.live(1)) { const a = this.view.of(u), p = this.stage.screen(V(a.home.x, a.size * 0.5, a.home.z)), d = Math.hypot(p.x - x, (p.y - y) * 0.5); if (d < far) { far = d; best = u; } } return best; }
  /* places along the curved edge of the slab, k on each side of the sun */
  rim(k, i) { const n = k * 2, side = i < k ? 0 : 1, w = (30.4 - 1.4 * (k - 1)) / k, x = (side ? 65.6 : 4) + (i % k) * (w + 1.4) + w / 2, u = (x - 50) / 50, W = this.slab().wide || Math.min(innerWidth, 540); return { x, w, y: 34 * (1 - Math.sqrt(1 - u * u)), a: Math.atan((34 * u / Math.sqrt(1 - u * u)) / (W / 2)), n }; }
  pips() {
    const full = this.b ? Math.max(6, this.b.sides[0].full) : 6, k = Math.ceil(full / 2), key = full + '/' + this.slab().wide; if (key === this.pipKey) return; this.pipKey = key; $('pips').innerHTML = Array.from({ length: full }, (_, i) => { const p = this.rim(k, i >= k ? i - k + k : i); return `<i class="${i >= 6 ? 'more' : ''}" style="left:${(p.x - p.w / 2).toFixed(2)}%;width:${p.w.toFixed(2)}%;top:${(p.y + 11).toFixed(1)}px;rotate:${p.a.toFixed(3)}rad"></i>`; }).join(''); this.cache.en = null;
    if (this.orderEls) this.orderEls.forEach((e, i) => { const p = this.rim(3, i); e.style.left = p.x + '%'; e.style.top = (p.y + 13).toFixed(1) + 'px'; });
  }
  /* whose move are we choosing */
  pick(i) { const u = this.b.units[i]; if (!u || u.ko || this.b.phase !== 'pick' || (this.me !== u && !this.may('who', i))) return; this.review = true; this.view.lingerU = null; if (this.me === u) return; this.me = u; if (u.pick && u.pick.target && !u.pick.target.ko) this.goal = u.pick.target; Sound.fx('tap'); this.buildMoves(); }
  order(k) {
    const b = this.b, u = this.me; if (!b || this.over || this.view.intro) return; if (this.view.cine) return; Sound.start(); if (b.phase !== 'pick' || b.sides[0].auto || this.stage.time - (this.pickAt || -9) < 0.16 || !this.may('move', k)) return;
    const r = b.pick(u, k, this.goal);
    if (r === 'ok') { if (k === 'guard') Sound.fx('deploy'); else Sound.equip(u.world, k); this.pickAt = this.stage.time; this.review = false; this.view.lingerU = u; this.view.linger = 0.62; this.hush('n_plan'); this.hush('t_aim'); this.follow(u); this.did('move'); return; }
    Sound.fx('no'); const has = b.sides[0].sun;
    if (r === 'energy') this.say('t_low', 'Not enough energy left for that. Guard is free, or change another pick.', 5, true);
    if (r === 'gauge') this.say('t_sun', 'Land hits to fill the sun. When it is full, one fighter can use a Skybreak.', 5, true);
    if (r === 'sun') this.say('t_one', `${has.f.name} already has the Skybreak this turn.`, 4, true);
    if (r === 'bound') this.say('t_bound', `${u.f.name} is in shackles: only ${u.f.quick.name} or Guard this turn.`, 5, true);
    if (r === 'spent') this.say('t_spent', `${u.f.skill.name} is used up for this fight.`, 4, true);
    if (r === 'stunned') this.say('t_stun', `${u.f.name} misses this turn.`, 4, true);
  }
  /* on to the next fighter without a move; one who can afford nothing guards */
  follow(u) {
    const b = this.b; let next = null; for (const x of this.dueMine()) { if (['quick', 'strong', 'skill', 'sky'].some(k => b.can(x, k) === 'ok')) { if (!next || (next.slot < u.slot && x.slot > u.slot)) next = x; } else { b.pick(x, 'guard'); this.say('t_guard', `No energy left, so ${midName(x.f)} guards. Tap a fighter to change a pick.`, 7); } }
    if (next) { this.me = next; this.buildMoves(); if (!this.danger(next)) this.say('t_aim', 'Drag a move onto a rival to aim it, or tap the rival first.', 9); } else if (!this.dueMine().length) this.say('t_go', 'Tap Fight when you are ready. Your moves play in the order you picked them.', 9);
  }
  ready_() { return this.b.phase === 'pick' && !this.dueMine().length; }
  /* everything is picked: on with it */
  commit() { this.b.go(); }
  /* what the big button says, and whether it is still waiting for something */
  goText(n, s) { return [!n ? 'Fight' : s.picks.length ? `${n} more to pick` : n === 1 ? 'Pick a move' : 'Pick a move for each', !!n]; }
  start() {
    const b = this.b; if (!b || this.over || this.view.cine || b.phase !== 'pick' || !this.may('go')) return; Sound.start();
    if (!this.ready_()) { Sound.fx('no'); const c = this.chips[this.dueMine()[0].slot]; c.classList.remove('shake'); void c.offsetWidth; c.classList.add('shake'); return; }
    this.hush('t_go'); this.hush('t_guard'); this.hush('n_plan'); Sound.fx('panel', 1.1); this.did('go'); this.commit();
  }
  toggles() { $('speedBtn').textContent = Save.d.speed + 'x'; $('speedBtn').setAttribute('aria-pressed', Save.d.speed !== 1); $('speedBtn').setAttribute('aria-label', Save.d.speed === 1 ? 'Normal speed' : `${Save.d.speed} times normal speed`); const a = !!(this.b && this.b.sides[0].auto); $('autoBtn').setAttribute('aria-pressed', a); $('soundBtn').innerHTML = icon(Save.d.sound ? 'sound' : 'mute'); $('soundBtn').setAttribute('aria-label', Save.d.sound ? 'Turn sound off' : 'Turn sound on'); }
  sound() { Save.d.sound = !Save.d.sound; Sound.on = Save.d.sound; Sound.mix(); Save.put(); this.toggles(); Sound.fx('tap'); }

  /* called by the view as things happen */
  on(e, d) {
    const b = this.b; if (this.show) { if (e === 'turn' && this.show.on) setTimeout(() => this.endShow(), 0); return; } if (this.lesson && e === 'plan') this.lessonTurn(b.turn);
    if (e === 'turn') { this.review = false; this.view.linger = 0;
      if (this.goal.ko) this.goal = b.live(1)[0] || this.goal; this.me = b.due()[0] || b.live(0)[0] || this.me; const here = f => () => { if (this.b === b && !this.over) f(); }; this.soon(here(() => { this.buildMoves(); this.pips(); })); this.soon(here(() => { if (b.phase === 'pick') this.deck(b.sides[0].auto); })); if (!this.lesson) this.soon(here(() => { if (b.phase === 'pick') this.ribbon('mine', `Turn ${d.n}`, b.sides[0].auto ? 'Your team picks' : 'Pick your moves', 1.25); })); Sound.fx('bell', 0.35);
    }
    if (e === 'phase') { if (d.phase === 'play') { this.deck(true); this.hintT = 0; $('hint').hidden = true; if (b.queue.some(o => o.u.side === d.side && o.state === 'wait')) this.now(d.side); else this.ribT = Math.min(this.ribT, 0.01); } if (d.phase === 'theirs') this.now(d.side); }
    if (e === 'plan' && !b.sides[0].auto && !this.lesson) this.teach(b.turn);
    if (e === 'ko' && d.u === this.goal) this.goal = b.live(1)[0] || this.goal;
    if (e === 'charge') { const w = WORLDS[d.u.world].loses.map(x => WORLDS[x].name).join(' or '); this.later = () => this.say('t_tele', `${d.u.f.name} is gathering power for a Skybreak next turn. A ${w} hit stops it.`, 9); }
    if (e === 'react' && d.u.side === 0) this.say('t_react', `${MARKS[d.world].react[d.u.world]}! ${WORLDS[d.u.world].name} set off the ${MARKS[d.world].name} mark: ${MARKS[d.world].text}.`, 7);
    if (e === 'mod' && d.m === 'points' && d.u.side) this.say('t_points', 'The rivals have set the points. Your next attack on one rival will hit your own team, so send a light one.', 8);
    if (e === 'ram' && d.u.side) this.say('t_ram', 'A willow ram guards the rivals. It takes your next two attacks on one rival, then falls apart.', 8);
    if (e === 'turn' && this.later) { this.later(); this.later = null; }
    if (e === 'over') { this.over = d.result; this.endT = 0; $('hint').hidden = $('phase').hidden = true; this.later = null; Sound.heat = 0; }
  }
  /* whose moves play now */
  now(side) { if (side) this.ribbon('foes', '', 'Rivals move', 1.05); else this.ribbon('mine', '', 'Your team moves', 1.05); }
  sky(w) { this.skyW = w; const t = $('skyTag'); t.className = 'w-' + (w || 'dawn'); t.innerHTML = `<span class="dial">${icon(w || 'dawn')}</span>${w ? WORLDS[w].name + ' sky, +30%' : 'Open sky'}`; this.cache.skyL = null; if (w && this.view.cine && !this.view.cine.u.side) this.later = () => this.say('t_sky', `You hold the sky. ${WORLDS[w].name} fighters hit 30% harder for 3 turns.`, 7); }
  cine(c) {
    if (this.show) { this.stage.insetGoal = 0; return; }
    $('deck').classList.toggle('away', !!c); $('plates').hidden = $('bodies').hidden = !!c; $('hint').hidden = $('call').hidden = true; this.callT = 0; document.querySelector('#battle .top').hidden = !!c; const b = $('banner'); this.cache.ban = null; if (c) { const k = c.noon ? 'noon' : c.u.key; this.shortly = this.films.has(k) || Save.d.films === 'short'; this.films.add(k); } b.hidden = true; if (c) this.stage.insetGoal = 0;
    if (c) { b.className = 'w-' + (c.noon ? 'dawn' : c.u.world) + ' film'; b.innerHTML = `<b>${c.mv.name}</b><br><span>${c.noon ? c.us.map(u => u.f.name).join(', ') : c.u.f.name + (c.u.side ? ', rival' : '')}</span>`; }
  }
  /* a ribbon across the arena says what happens now */
  ribbon(kind, small, big, sec) { const r = $('phase'); r.className = kind + ((this.flip = !this.flip) ? ' anew' : ''); r.innerHTML = `${small ? `<span>${small}</span>` : ''}<b>${big}</b>`; r.hidden = false; this.ribT = sec; }
  /* the fighter calls the move: portrait and name slide in from their side */
  call(u, a) { if (this.show) return; let c; if (!$('phase').hidden) { $('phase').hidden = true; this.ribT = 0; } /* one label at a time */ c = this.anew('call'); c.className = `w-${u.world} ${u.side ? 'foe' : 'ally'} ${a.key}${(a.gather ? 'Gathering power' : a.mv.name).length > 11 ? ' long' : ''}`; c.innerHTML = `<i style="background-image:url(${this.faces[u.id]})"></i><b>${a.gather ? 'Gathering power' : a.mv.name}</b><span>${u.f.name}${a.target && a.target !== u && a.mv.target === 'one' ? `<svg class="i"><use href="#i-right"/></svg>${a.target.f.name}` : ''}</span>${GLYPH.icon(signOf(u, a.gather ? 'sky' : a.key))}`; c.hidden = false; this.callT = a.gather ? RULES.gather - 0.3 : a.wind + (a.mv.hits || [0.2]).slice(-1)[0] + 0.15; }
  /* what luck brought, shown where the move was called */
  result(u, r) { if (this.show) return; const c = this.anew('call'); c.className = `w-${u.world} ${u.side ? 'foe' : 'ally'} skill result`; c.innerHTML = `<i style="background-image:url(${this.faces[u.id]})"></i><b>${r.name}</b><span>${u.side ? r.foe : r.say}</span>`; c.hidden = false; this.callT = 1.7; }
  say(id, text, sec = 6, again = false) { if (this.show || this.lesson) return; if (!again && Save.d.seen[id]) return; if (!again) { Save.d.seen[id] = 1; Save.put(); } this.hintId = id; this.hintT = sec; $('hint').textContent = text; }
  hush(id) { if (this.hintId === id) { this.hintT = 0; $('hint').hidden = true; } }
  wipe() { $('pops').replaceChildren(); } // the picture has changed: numbers from the last one would sit on the wrong person
  pop(a, text, cls, world) {
    if (!a.root.visible) return;
    if (this.view.cine === null && $('pops').childElementCount > 26) return; const now = this.stage.time, s = this.popCount.get(a) || { t: -9, n: 0 }; if (now - s.t > 0.55) s.n = 0; s.n++; s.t = now; this.popCount.set(a, s);
    const p = this.stage.screen(a.at(0.86)), e = document.createElement('div'); e.className = 'pop ' + cls + (world && /react/.test(cls) ? ' w-' + world.id : ''); e.textContent = text;
    const side = /react|stop|ko|up|down/.test(cls) ? 0 : (s.n % 2 ? 1 : -1) * (6 + (s.n % 3) * 9); e.style.left = Math.max(54, Math.min(this.stage.w - 54, p.x + side)) + 'px'; e.style.top = Math.max(84, p.y - (s.n - 1) * 21) + 'px'; $('pops').appendChild(e); if (!window.__TEST__) setTimeout(() => e.remove(), 2200);
  }

  /* ---- every frame ---- */
  set(key, v, fn) { if (this.cache[key] !== v) { this.cache[key] = v; fn(v); } }
  bars(root, u, key, fore) {
    const F = fore && !u.ko ? fore.get(u) : null, cur = Math.ceil(u.hp), then = F ? F.ko ? 0 : Math.abs(F.hp - u.hp) < 3 ? cur : Math.ceil(F.hp) : cur, gone = cur - then; // what this turn will do to them, as things stand
    this.set(key + 'gh', gone > 0 ? Math.round((u.hp / u.maxHp) * 200) / 200 : 0, v => { root.querySelector('.ghost').style.transform = `scaleX(${v})`; });
    this.set(key + 'n', u.ko ? '' : cur + '|' + (F && F.ko ? 'ko' : gone), v => { const n = root.querySelector('.n'); if (!v) { n.innerHTML = ''; return; } const [a, d] = v.split('|'); n.innerHTML = `<b>${a}</b>` + (d === 'ko' ? '<em class="ko">falls</em>' : +d > 0 ? `<em>\u2212${d}</em>` : +d < 0 ? `<em class="up">+${-d}</em>` : ''); });
    const hp = Math.round((Math.min(u.hp, Math.max(then, 0)) / u.maxHp) * 200) / 200; this.set(key + 'hp', hp, v => { const i = root.querySelector('.hp'); i.style.transform = `scaleX(${v})`; i.classList.toggle('low', v < 0.3); root.querySelector('.lag').style.transform = `scaleX(${v})`; });
    this.set(key + 'g', Math.round(Math.min(1, u.shield / u.maxHp / 0.26) * 50) / 50, v => { root.querySelector('.guard').style.transform = `scaleX(${v})`; });
    const list = [...(u.guard ? ['s:shield:1'] : []), ...Object.keys(u.marks).map(w => 'm:' + w), ...(u.stun > 0 ? ['s:stun:0'] : []), ...(this.b.sides[u.side].pet && this.b.sides[u.side].pet.u === u ? ['s:ram:1'] : []), ...new Set(u.mods.map(m => { const [n, g] = MODS(m); return `s:${n}:${g}`; }))].slice(0, u.side ? 5 : 4).join(' ');
    this.set(key + 'm', list, v => { root.querySelector('.marks').innerHTML = v ? v.split(' ').map(x => { const [k, n, g] = x.split(':'); return k === 'm' ? `<span class="badge w-${n}" title="${MARKS[n].name}">${icon(n)}</span>` : `<span class="badge ${g === '1' ? 'good' : 'bad'}">${icon(n)}</span>`; }).join('') : ''; });
  }
  /* what a fighter is about to do: the words, how they look, and at whom */
  said(u) {
    const b = this.b, o = u.pick, up = b.charging(u); if (u.ko) return [u.side ? '' : 'Out', 'none', null];
    if (up && !(o && o.state !== 'done')) return [`${u.f.sky.name} next`, 'up', null];
    if (o && o.state === 'lost' || !o && u.stun > 0 && b.phase !== 'close') return ['Misses its move', 'lost', null];
    if (!o) return u.side || b.phase !== 'pick' ? ['', '', null] : u === this.me ? ['Pick a move', 'ask', null] : ['No move yet', 'none', null];
    if (u.side && o.key === 'guard') return ['Guards', 'grd' + (o.state === 'wait' || b.phase === 'pick' ? '' : ' done'), null]; const kind = u.side && !o.gather && !o.mv.power ? ' sup' : '';
    const at = o.mv.target !== 'one' || o.gather ? null : o.state === 'wait' && b.phase !== 'pick' ? b.aim(u, o.mv, o.target) : o.target, t = at && !at.ko ? at : null; return [o.gather ? 'Gathers power' : o.mv.name, (o.state === 'wait' ? '' : o.state) + (o.key === 'sky' ? ' sky' : '') + kind, t];
  }
  tick(real) {
    if (this.show) { this.showStep(real); return; } this.nameTags(real); if (this.lesson) this.lessonStep(real);
    const b = this.b, st = this.stage, D = this.view.dir, foes = b.units.filter(u => u.side), mine = b.units.filter(u => !u.side), s = b.sides[0], me = this.me, cine = this.view.cine, picking = b.phase === 'pick' && !this.over && !this.view.intro, hand = picking && !s.auto, fore = hand ? this.foresee() : null;
    if (this.hintT > 0) { const free = !cine && !this.over && !this.view.intro && $('call').hidden | $('call').classList.contains('out') && !(D.on && D.act && D.act.key !== 'quick') && !(this.ribT > 0); if (free) this.hintT -= real; $('hint').hidden = !free || this.hintT <= 0; }
    this.set('hinted', !this.low && !$('hint').hidden ? $('hint').textContent : '', () => { if (!cine) this.soon(() => { if (this.screen === 'battle' && !this.view.cine) this.fit(); }); }); // hints wait until the stage is quiet
    if (this.ribT > 0 && (this.ribT -= real) <= 0) $('phase').classList.add('out');
    if (this.callT > 0 && (this.callT -= real * Save.d.speed * this.flow) <= 0) $('call').classList.add('out');
    if (cine) this.set('ban', cine.noon ? cine.t > NOONCUT.team + 0.12 && cine.t < NOONCUT.world - 0.14 : cine.t > (cine.film && cine.film.card ? cine.film.card[0] : CUT.card) + 0.10 && cine.t < (cine.film && cine.film.card ? cine.film.card[1] : CUT.wide) - 0.22, v => { $('banner').hidden = !v; }); this.set('quicker', !!cine && !this.ahead && !(Save.d.seen.quicker > 5) && cine.t > 0.8 && cine.t < (cine.noon ? 5.4 : 7.7), v => { $('quicker').hidden = !v; if (v) Save.d.seen.quicker = (Save.d.seen.quicker || 0) + 1; });
    if (cine && this.shortly && cine.t > (cine.noon ? 1.8 : 4.1)) { this.shortly = false; this.skipFilm(); }
    const cur = b.cur || (b.now && b.now.pet ? { u: b.now.u } : null), who = cur && cur.u, at = b.now && b.now.mv.target === 'one' ? b.now.target : null;
    const tell = (el, u, key, hide) => { const [t, c, f] = this.said(u); this.set('s' + key, t + '|' + c + '|' + (f ? f.key : ''), () => { const q = el.querySelector('.said'); q.className = 'said ' + c + (f && t.length > 12 ? ' long' : ''); q.innerHTML = t ? `<span>${t}</span>${f ? `<i class="w-${f.world}" style="background-image:url(${this.faces[f.id]})"></i>` : ''}` : ''; if (hide) { q.hidden = !t; el.classList.toggle('told', !!t); el.classList.toggle('rising', c === 'up'); } }); };
    this.set('tele', picking && foes.some(u => b.charging(u)), v => $('battle').classList.toggle('tele', v));
    foes.forEach((u, i) => {
      const a = this.view.of(u), el = this.plates[i], body = this.bodies[i]; this.set('k' + i, u.ko, v => { el.classList.toggle('gone', v); el.disabled = v; body.hidden = v; }); this.bars(el, u, 'f' + i); /* a rival's bar moves when it is hit, never before: what a pick would do stands on its card */ tell(el, u, 'f' + i, true); this.set('aim' + i, picking && u === this.goal && !u.ko, v => { el.classList.toggle('aim', v); el.setAttribute('aria-pressed', v); }); this.set('nf' + i, who === u, v => el.classList.toggle('now', v));
      if (!D.on && !u.ko) { const p = st.screen(V(a.home.x, a.size * 0.5, a.home.z)); body.style.transform = `translate(${p.x.toFixed(0)}px, ${p.y.toFixed(0)}px)`; }
    });
    mine.forEach((u, i) => {
      const c = this.chips[i], n = b.phase === 'pick' && u.pick ? s.picks.indexOf(u.pick) + 1 : 0; this.bars(c, u, 'a' + i, fore); tell(c, u, 'a' + i); this.set('na' + i, n, v => { const q = c.querySelector('.num'); q.hidden = !v; q.textContent = v || ''; }); this.set('ab' + i, u.pick && u.pick.state !== 'done' && !u.ko ? u.pick.key : '', v => { c.querySelector('.abs').innerHTML = v ? GLYPH.icon(v === 'guard' ? 'guard' : signOf(u, v), 'ab') : ''; });
      this.set('me' + i, hand && u === me, v => { c.classList.toggle('me', v); c.setAttribute('aria-pressed', v); }); this.set('o' + i, u.ko, v => { c.classList.toggle('out', v); c.disabled = v; }); this.set('nw' + i, who === u, v => c.classList.toggle('now', v)); this.set('t' + i, !!at && at === u, v => c.classList.toggle('threat', v));
    });
    /* the order of play: yours on the left of the sun, theirs on the right */
    if (this.low) { const left = s.picks, right = b.duel ? b.sides[1].picks : [...b.sides[1].picks].sort((p, q) => p.u.slot - q.u.slot); this.orderEls.forEach((e, i) => { const o = i < 3 ? left[i] : right[i - 3], v = o ? `${o.u.key}|${o.u.ko && o.state !== 'done' ? 'lost' : o === b.cur || (o.u === who && o.state === 'done' && b.cur && b.cur.extra) ? 'now' : o.state}|${o.key}` : ''; this.set('or' + i, v, () => { e.hidden = !o; if (!o) return; e.className = `w-${o.u.world} ${v.split('|')[1]}`; e.style.backgroundImage = `url(${this.faces[o.u.id]})`; e.innerHTML = GLYPH.icon(o.key === 'guard' ? 'guard' : signOf(o.u, o.key)); e.setAttribute('aria-label', `${o.u.f.name}: ${o.mv.name}`); }); }); }
    this.set('en', s.energy + '/' + s.full, () => { [...$('pips').children].forEach((p, i) => p.style.setProperty('--p', i < s.energy ? 1 : 0)); });
    const g = s.gauge, sun = $('sun'), owner = s.sun; this.set('gz', Math.floor(g) + (hand ? me.id : '') + (owner ? owner.id : ''), () => { const full = g >= 100; sun.style.setProperty('--p', (g / 100).toFixed(2)); sun.classList.toggle('full', full && !(owner && owner !== me)); sun.classList.toggle('taken', !!owner); const face = full && (hand || owner) ? GLYPH.icon((owner || me).id + '.sky') : icon('dawn'), was = sun.querySelector('.disc svg'); if (was) was.outerHTML = face; const t = !full ? Math.floor(g) + '%' : owner ? (owner === me ? owner.f.sky.name : `With ${owner.f.name}`) : hand ? me.f.sky.name : 'Skybreak'; sun.querySelector('b').textContent = t; sun.setAttribute('aria-label', full ? `Skybreak: ${me.f.sky.name}. ${me.f.sky.text}` : `Skybreak ${Math.floor(g)}% full`); });
    const left = b.sky.t === Infinity ? 100 : Math.round(b.sky.t / RULES.skyTurns * 100); this.set('skyL', left, v => { const d = $('skyTag').querySelector('.dial'); if (d) d.style.setProperty('--left', v + '%'); });
    if (hand) {
      const o = me.pick; this.moveEls.forEach((el, i) => {
        const k = el.dataset.k, mv = me.f[k], why = b.can(me, k), on = !!o && o.key === k; this.set('v' + i, on || why === 'ok' ? 0 : 1, v => el.style.setProperty('--v', v)); this.set('p' + i, on, v => { el.classList.toggle('on', v); el.setAttribute('aria-pressed', v); });
        let tag = '', hot = false, tone = ''; const L = mv.target === 'all' ? b.live(1) : [b.aim(me, { target: 'one' }, this.goal)].filter(x => x), old = b.stale(me, k) && !!mv.power, S = this.sees(me, k, L[0] || null);
        if ((mv.power || S.total > 0) && L.length) { // the number says it all: strength, weakness, their guard, marks and whether they have seen it before
          const good = L.some(t => b.kind(me.world, t) > 1), all = [...S.hit.values()], down = all.filter(x => x.ko).length; tone = down || good || L.some(t => b.setsOff(me.world, t)) ? 'good' : old || L.every(t => b.kind(me.world, t) < 1 || (t.pick && t.pick.key === 'guard')) ? 'bad' : '';
          if (L.some(t => b.charging(t) && (b.kind(me.world, t) > 1 || b.setsOff(me.world, t)))) { tag = 'Stops it'; hot = true; } else if (down && mv.target === 'one') { tag = 'Knocks out'; hot = true; } else tag = all.length > 1 && mv.target === 'all' ? `${all.length} \u00d7 ${Math.round(S.total / all.length)}` : S.late ? `${S.total} + ${S.late}` : String(S.total); }
        else if (S.heal > 40) { tag = '+' + S.heal; tone = 'good'; }
        if ((mv.do || []).some(x => x.k === 'stun') && L.some(t => b.charging(t))) { tag = 'Stops it'; hot = true; }
        const has = k === 'skill' && mv.uses ? me.uses.skill + (on ? 1 : 0) : -1; if (!has && !on) { tag = 'Used up'; hot = false; tone = 'bad'; } this.set('g' + i, tag + hot + has + tone + old, () => { const t = el.querySelector('.tag'); t.textContent = tag; t.hidden = !tag; t.classList.toggle('hot', hot); t.classList.toggle('bad', !hot && tone === 'bad'); t.classList.toggle('good', !hot && tone === 'good'); el.classList.toggle('old', old); el.querySelector('.txt > span').textContent = old ? 'Used last turn: half as strong' : mv.say; const l = el.querySelector('.left'); l.hidden = has < 0; if (has >= 0) l.innerHTML = Array.from({ length: Math.max(mv.uses, has) }, (_, n) => `<u class="${n < has ? 'on' : ''}"></u>`).join(''); el.setAttribute('aria-label', `${mv.name}. ${mv.cost ? 'Costs ' + mv.cost : 'Free'}. ${mv.text}${has >= 0 ? ` ${has} left.` : ''}`); });
      });
      const [say, wait] = this.goText(this.dueMine().length, s); this.set('due', say + wait, () => { const q = $('goBtn'); q.textContent = say; q.classList.toggle('wait', wait); }); this.set('gd', !!o && o.key === 'guard', v => { $('guardBtn').classList.toggle('on', v); $('guardBtn').setAttribute('aria-pressed', v); });
    } else if (this.cache.due !== undefined) { delete this.cache.due; delete this.cache.gd; }
    if (picking) this.view.marks(hand && !me.ko ? me : null, this.goal, null, st.time); else this.view.marks(this.over ? null : who, null, this.over ? null : at, st.time);
  }

  /* ---- cards ---- */
  card(html, low = false) { $('card').innerHTML = html; $('shade').hidden = false; $('shade').classList.toggle('low', low); $('card').scrollTop = 0; const f = $('card').querySelector('button'); if (f && matchMedia('(hover: hover)').matches) f.focus({ preventScroll: true }); }
  resume() { Sound.fx('tap'); $('shade').hidden = true; this.paused = false; }
  key(e) {
    if (e.metaKey || e.ctrlKey || e.altKey || !e.key || (e.target.closest && e.target.closest('input'))) return; const k = e.key.toLowerCase(); if (this.screen === 'front' && this.F && !this.F.menu && (k === 'enter' || k === ' ')) { e.preventDefault(); this.begin(); return; } if ((k === 'escape' || k === 'backspace') && $('shade').hidden) { if (this.show) { e.preventDefault(); this.endShow(); return; } if (this.screen === 'agents') { e.preventDefault(); $('agBack').click(); return; } if (this.screen === 'team') { e.preventDefault(); $('homeBtn').click(); return; } } if (this.screen === 'agents' && (k === 'arrowleft' || k === 'arrowright') && !(e.target.closest && e.target.closest('#agTabs'))) { const i = ROSTER.indexOf(this.agent), n = ROSTER.length; this.meet(ROSTER[(i + (k === 'arrowleft' ? n - 1 : 1)) % n]); return; } if (this.screen !== 'battle' || this.show) return;
    if (k === 'escape' || k === 'p') { e.preventDefault(); if (this.paused) this.resume(); else this.pause(); return; } if (this.paused || this.over || !$('shade').hidden) return;
    if ((k === ' ' || k === 'enter') && this.b && this.b.phase === 'play') { e.preventDefault(); if (this.view.cine) this.skipFilm(); return; }
    if ('123'.includes(k) && k.length === 1) this.pick(+k - 1); else if ('qwe'.includes(k) && k.length === 1) this.order(['quick', 'strong', 'skill']['qwe'.indexOf(k)]); else if (k === 'r') this.order('sky'); else if (k === 'g') this.order('guard'); else if (k === 'enter' && !(e.target.closest && e.target.closest('button'))) this.start(); else if (k === 'a') $('autoBtn').click(); else if (k === 'f') $('speedBtn').click();
    else if (k === 'arrowleft' || k === 'arrowright') { const l = this.b.live(1), i = l.indexOf(this.goal); this.aim(l[(i + (k === 'arrowleft' ? l.length - 1 : 1)) % l.length]); }
  }
}

