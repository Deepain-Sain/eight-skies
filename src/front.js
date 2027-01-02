/* ------------------------------------------------------------------
   The way in: the arena comes up out of the clouds, the eight worlds
   light its pillars one after another, three fighters arrive, and
   Start opens the menu. While nobody touches anything, the whole cast
   takes turns on the stage.
------------------------------------------------------------------- */
const RISE = { beams: [0.45, 0.68, 0.91, 1.14, 1.37, 1.60, 1.83, 2.06], land: [1.90, 2.04, 2.18, 2.32, 2.46], word: 2.40, ready: 3.25 }, NEWEST = ['marisol', 'aeshna', 'ottilie', 'liana', 'ambrose']; /* the newest ones, all five at once: three in front, two behind */
const STAND = { 3: [[0, 1.05], [-1.34, -0.25], [1.34, -0.25]], 4: [[-0.74, 0.85], [0.66, 1.05], [-2.02, -0.35], [2.02, -0.25]], 5: [[0, 1.05], [-1.22, 0.70], [1.22, 0.62], [-2.36, -0.42], [2.40, -0.50]], tall5: [[0.02, 1.30], [-0.46, -1.65], [0.94, 0.72], [-0.92, 0.80], [0.66, -1.85]] }; /* where they stand: [x, z] */
Object.assign(Game.prototype, {
  /* ---- the start screen ---- */
  front(menu = false) {
    const was = this.screen, st = this.stage, v = this.view, calm = Save.d.cam === 'steady' || matchMedia('(prefers-reduced-motion: reduce)').matches; this.b = null; this.over = null; this.show = this.lesson = null; this.go('front'); st.still = true; Sound.heat = 0; Sound.sky = 'dawn'; $('names').innerHTML = $('pops').innerHTML = '';
    if (this.lead && this.lead.length > 3 && this.lead.some(i => !NEWEST.includes(i))) this.lead = this.lead.slice(0, 3); const ids = this.lead && this.lead.every(i => Cast.got[i]) ? this.lead : this.crew.every(i => Cast.got[i]) ? [...this.crew] : ROSTER.filter(i => Cast.got[i]).slice(0, 3); this.lead = ids.length > 2 ? ids : ROSTER.slice(0, 3);
    const F = this.F = { t: menu || calm ? 9 : 0, k: menu ? 1 : 0, menu, beam: menu || calm ? 9 : 0, landed: menu || calm ? 9 : 0, next: 9.5, at: 0, sway: 0, ready: false, fresh: true, planned: was !== 'load', n: this.lead.length }; v.show(this.lead); v.b = null; v.actors.forEach((a, i) => { if (a) { this.place(a, i, true); a.gone = false; } }); if (was === 'load') { const fx = v.fx; WORLD_IDS.forEach((w, i) => fx.tower(low(st.pillars[i].position), w, { r: 0.85, h: 22, life: 60 })); const c = low(st.pillars[0].position); fx.rings(c, 'kiln', { r: 5, n: 3, life: 60 }); fx.rise(c, 'kiln', { n: 20, r: 0.8, high: 5, over: 60 }); fx.dust(c, 2); v.actors.forEach(q => { if (q) v.entryReady(q.id, q); }); } /* behind the curtain everything the opening needs is on the stage already, so that it is built in time; the first step sends it off again */ st.setSky('dawn'); st.panelGoal = st.sideGoal = st.insetGoal = 0;
    $('front').className = menu ? 'menu open now' : calm ? 'ready lit' : ''; $('menu').hidden = !menu; $('startBtn').hidden = menu; $('front').querySelectorAll('.eight i').forEach(e => e.classList.toggle('lit', menu || calm)); if (menu) this.fillMenu(); this.fitFront(true); this.frontStep(0, true); if (was === 'load' || !menu) { st.panel = st.panelGoal; st.side = st.sideGoal; }
  },
  place(a, i, now) { const wide = this.stage.aspect() > 0.95, n = this.F ? this.F.n : 3, S = STAND[!wide && n > 4 ? 'tall5' : n > 4 ? 5 : n > 3 ? 4 : 3][i], x = S[0] * (wide || n > 4 ? 1 : 0.70), p = V(x, 0, n < 4 && !i && a.size > 2.1 ? 0.25 : S[1]); /* a giant stands a step further back */ a.home.copy(p); a.yaw = -x * 0.14; if (now) { a.root.position.copy(p); a.root.rotation.y = a.yaw; } a.mood = 'idle'; },
  fitFront(now) { const st = this.stage, M = $('menu'), F = this.F; if (!F) return; const wide = innerWidth / innerHeight > 1.02 && innerWidth >= 540; F.side = wide; $('front').classList.toggle('side', wide); const w = F.menu ? M.offsetWidth : 0; const E = this.brink(); st.sideGoal = F.menu && wide ? w + Math.max(26, E.right) : 0; st.panelGoal = F.menu && !wide ? innerHeight - M.offsetTop - 6 : 0; st.insetGoal = F.menu && !wide ? 50 + E.top : 0; if (now) { st.side = st.sideGoal; st.panel = st.panelGoal; st.inset = st.insetGoal; } this.view.actors.forEach((a, i) => a && this.place(a, i)); },
  /* every frame while the start screen or the menu is up */
  frontStep(real, still) {
    const F = this.F, st = this.stage, v = this.view, fx = v.fx, B = $('front'); if (!F) return; F.t += real; const L = B.querySelectorAll('.eight i');
    if (!still) {
      if (F.fresh) { F.fresh = false; if (!F.planned) fx.clear(); v.actors.forEach((a, i) => { if (a) a.gone = F.landed <= i; }); } if (!F.planned && F.t > 3.6) { F.planned = true; this.plan(); }
      while (F.beam < 8 && F.t >= RISE.beams[F.beam]) { const i = F.beam++, w = WORLD_IDS[i], p = low(st.pillars[i].position); fx.tower(p, w, { r: 0.85, h: 22, life: 1.5 }); fx.rings(p, w, { r: 5.5, n: 3, gap: 0.12, life: 1.1, wide: 0.3 }); fx.rise(p, w, { n: 16, r: 0.8, high: 6, speed: 7, over: 0.6 }); st.flare(V(p.x, 2.2, p.z), WORLDS[w].color, 60, 1.0); st.shake = Math.max(st.shake, 0.25); L[i].classList.add('lit'); if (Sound.ctx) Sound.fx(w, 0.8); }
      while (F.landed < F.n && F.t >= RISE.land[F.landed]) this.arrive(F.landed++, true); if (F.t >= RISE.word) B.classList.add('lit'); if (F.t >= RISE.ready && !F.ready) { F.ready = true; B.classList.add('ready'); if (!F.menu && matchMedia('(hover: hover)').matches) $('startBtn').focus({ preventScroll: true }); }
      if (F.landed >= F.n) { F.next -= real; if (F.next < 1.6 && !F.soon) this.choose_(); if (F.next <= 0) this.relay(); if (F.menu && !F.told && F.k > 0.9 && $('shade').hidden) { F.told = true; if (!window.__TEST__) this.news(); } }
    }
    F.k += ((F.menu ? 1 : 0) - F.k) * (1 - Math.exp(-real * 3.2)); F.sway += real; const calm = Save.d.cam === 'steady', asp = st.aspect(), up = clamp((F.t - 0.05) / 3.0), e = calm ? 1 : mix(mid(up), 1 - Math.pow(1 - up, 2.4), 0.35), m = F.k, big = Math.max(...v.actors.map(a => (a ? a.size : 1.8)), 1.8), hero = Math.max(mix(4.75, 3.3, m), big * mix(asp > 0.95 ? 2.2 : 2.02, 1.62, m), mix(3.5, 3.7, m) * (F.n > 4 ? (asp > 0.95 ? 1.62 : 1.02) : F.n > 3 ? 1.36 : 1) * (asp > 0.95 ? 1.12 : mix(0.80, 0.97, m)) / asp), tall = mix(15, hero, e), s = calm ? 0 : Math.sin(F.sway * 0.21);
    this.lookAt({ at: V(0, mix(2.6, mix(tall * (asp > 0.95 ? (big > 2.1 ? 0.30 : 0.27) : 0.25), Math.min(big * 0.52, tall * 0.42), m), e), mix(-1.5, 0.35, e)), yaw: mix(-1.15, mix(0.24, 0.12, m) * s, e), pitch: mix(0.40, mix(0.02, 0.05, m) + (F.n > 4 && asp < 0.95 ? 0.19 : 0) + (calm ? 0 : 0.02 * Math.sin(F.sway * 0.17)), e), dist: mix(38, 8.6, e), tall }); this.frontTags();
  },
  /* wait until their entrance can be drawn, but not for long */
  async entrance(id, most = 1.2, me) { const t0 = performance.now(); while (!this.view.entryReady(id, me, true) && performance.now() - t0 < most * 1000) await this.frame(); },
  /* one fighter steps on, in their own way (entry.js). Whoever stands to the side comes from that side */
  arrive(i, first) {
    const v = this.view, a = v.actors[i]; if (!a) return; a.gone = false; const x = a.home.x, F = this.F, side = Math.abs(x) > 0.3 ? -Math.sign(x) : (F && (F.turn = -(F.turn || -1))) || 1, bow = () => bow_(a);
    if (!a.enter({ far: 2.9, turn: side * (Math.abs(x) > 0.3 ? 0.95 : 1.36), wait: first ? 0.05 + 0.44 * i : 0.12, then: bow, loud: first ? 2 : 1 })) { v.fx.rise(low(a.home), a.id, { n: 30, r: 0.9, high: 3.6, over: 0.7 }); bow(); }
  },
  /* the next one takes a place on the stage: everybody who has arrived so far gets a turn */
  choose_() { // who comes next; their pictures go to the graphics card a few at a time, before they are needed
    const F = this.F, v = this.view, on = v.actors.map(a => a && a.id), L = ROSTER.filter(i => Cast.got[i] && !on.includes(i)); if (!L.length) { F.soon = null; return; } const i = F.at % F.n, seen = F.seen || (F.seen = [...on]), worlds = v.actors.filter((_, k) => k !== i).map(a => a && a.world); F.soon = L.filter(x => !seen.includes(x)).sort((p, q) => worlds.includes(FIGHTERS[p].world) - worlds.includes(FIGHTERS[q].world))[0] || (F.seen = [], L[Math.floor(Math.random() * L.length)]); Cast.touch(F.soon); Cast.ready(F.soon);
  },
  /* can this fighter be drawn yet? The first of a kind has their surfaces built before they step on stage, not while they stand there unseen */
  clad(id, ahead) {
    const a = Cast.got[id], st = this.stage, W = st.works; if (!a) return false; const k = 'look ' + id; if (W.open || st.lost || W.warmed.has(k)) return true;
    if (!this.trial || this.trial.k !== k) { const I = Rig3D.make(a); Rig3D.live.delete(I); this.trial = { k, L: [...Object.values(I.meshes), ...Object.values(I.lines || {})] }; } let all = true; for (const m of this.trial.L) if (!W.ready(m, st.scene, ahead)) all = false; /* the other clothes as well: they change right after they arrive */ if (all) { W.warmed.add(k); this.trial = null; } return all;
  },
  async dressed(id, most = 5) { const t0 = performance.now(); while (!this.clad(id, true) && performance.now() - t0 < most * 1000) await this.frame(); },
  relay() {
    const F = this.F, v = this.view, id = F.soon; if (id && Cast.got[id] && !(Cast.on(id) & this.clad(id) & (v.entryReady(id) || (F.held = (F.held || 0) + 1) > 12))) { F.next = 0.2; return; } F.held = 0; /* still being unpacked */ F.next = 5.6; F.soon = null; if (!id || document.hidden || !Cast.got[id] || v.actors.some(a => a && a.id === id)) return; const i = F.at++ % F.n; (F.seen || (F.seen = [])).push(id);
    const old = v.actors[i], a = Diag.time('on stage: ' + id, () => v.put(id, i), 0); if (old) old.drop(); v.actors[i] = a; this.place(a, i, true); this.lead = v.actors.map(q => q.id); this.arrive(i); if (!i) this.stage.setSky(FIGHTERS[id].world); if (!this.stage.works.open && a.I.drawn) v.warm();
  },
  /* who is who, under their feet. The names stand side by side, never one on top of another, and never behind the menu */
  frontTags() {
    const T = $('tags'), v = this.view, st = this.stage, on = this.F.menu && this.F.k > 0.7, L = []; if (T.childElementCount !== v.actors.length) T.innerHTML = '<span></span>'.repeat(v.actors.length);
    v.actors.forEach((a, i) => { const e = T.children[i]; if (!a) { e.hidden = true; return; } const id = a.id; if (e.dataset.id !== id) { e.dataset.id = id; e.className = 'w-' + a.world; e.innerHTML = icon(a.world) + FIGHTERS[id].name; e.wide = 0; } e.hidden = !on || a.gone; if (e.hidden) return; const p = st.screen(V(a.home.x, 0, a.home.z)); L.push({ e, x: p.x, y: Math.min(p.y + 6, this.F.side ? 1e4 : st.h - st.panel - 30), w: e.wide || (e.wide = e.offsetWidth) }); });
    for (let n = 0; n < 5; n++) for (const a of L) for (const b of L) if (a !== b && a.x < b.x && Math.abs(a.y - b.y) < 23) { const q = (a.w + b.w) / 2 + 4 - (b.x - a.x); if (q > 0) { a.x -= q / 2; b.x += q / 2; } }
    for (const { e, x, y } of L) e.style.transform = `translate(${x.toFixed(1)}px, ${y.toFixed(1)}px) translateX(-50%)`;
  },
  /* Start: the light goes through the arena and the menu comes in */
  begin() {
    const F = this.F, st = this.stage; if (!F || F.menu) return; Sound.start(); if (F.t < RISE.ready) { F.t = Math.max(F.t, RISE.ready); while (F.beam < 8) { $('front').querySelectorAll('.eight i')[F.beam].classList.add('lit'); F.beam++; } while (F.landed < F.n) this.arrive(F.landed++); $('front').classList.add('lit', 'ready'); }
    Sound.fx('bell', 0.9); Sound.fx('ready'); Sound.fx('panel', 1.2); const fx = this.view.fx; fx.rings(V(0, 0, 0.4), 'storm', { r: 9, n: 4, gap: 0.10, life: 1.1, wide: 0.5 }); st.pillars.forEach((g, i) => fx.tower(low(g.position), WORLD_IDS[i], { r: 0.6, h: 18, life: 0.8, wait: i * 0.05 })); this.view.actors.forEach(a => { if (a) bow_(a); }); st.shake = 0.5;
    F.menu = true; F.t = Math.max(F.t, 9); $('front').classList.add('menu'); $('menu').hidden = false; $('startBtn').hidden = true; this.fillMenu(); this.fitFront(); requestAnimationFrame(() => $('front').classList.add('open')); if (matchMedia('(hover: hover)').matches) $('mTale').focus({ preventScroll: true });
  },
  fillMenu() {
    const d = Save.d, n = d.round, r = n < PAGE ? ROUNDS[n] : null, R = this.run, face = ids => ids.map(id => `<i class="w-${FIGHTERS[id].world}" style="background-image:url(${this.faces[id]})"></i>`).join(''), fresh = !d.seen.lesson && !d.cleared;
    const T = d.tale, c = Math.min(Tale.frost - 1, Math.floor(T.at / 4)), C = TALE[c], begun = !!T.told.s0; $('mTale').innerHTML = `<b>Story</b><span>${begun ? `${T.day > 1 ? `Day ${T.day}, ` : ''}${T.day > 1 ? Tale.part(c).toLowerCase() : Tale.part(c)}: ${C.name}` : 'The day the sun stood still'}</span><em class="faces">${face([begun ? C.keeper : 'lumi'])}</em>`; $('mTale').className = `door play w-${C.world}`;
    $('mPlay').innerHTML = `<b>Single fights</b><span>${r ? `Round ${n + 1} of ${ROUNDS.length}: ${r.name}` : R ? `The climb, floor ${R.floor}` : 'The climb'}</span><em class="faces">${face(this.crew)}</em>`; $('mLearn').innerHTML = `<b>Tutorial</b><span>${d.seen.lesson ? 'A short fight with a coach. Done once' : 'A short fight with a coach'}</span>${fresh ? '<em class="hint">Start here</em>' : ''}`;
    $('mAgents').innerHTML = `<b>Agents</b><span>${this.ripe() ? 'Somebody can be made stronger' : `${ROSTER.length} fighters, five are new`}</span><em class="faces">${face(['liana', 'marisol', 'aeshna'])}</em>`; $('mAgents').classList.toggle('ripe', this.ripe()); $('mSound').innerHTML = `${icon(d.sound ? 'sound' : 'mute')}${d.sound ? 'Sound on' : 'Sound off'}`; $('mSound').setAttribute('aria-pressed', d.sound); $('front').classList.toggle('fresh', fresh);
  },
  /* the buttons that are always the same */
  wire() {
    const go = (id, f) => { $(id).onclick = e => { Sound.start(); f(e); }; };
    go('startBtn', () => this.begin()); $('front').addEventListener('click', e => { if (this.F && !this.F.menu && !e.target.closest('button')) this.begin(); });
    go('mPlay', () => { Sound.fx('pick'); this.taleAt = null; this.team(); }); go('mLearn', () => { Sound.fx('pick'); this.learn(); }); go('mAgents', () => { Sound.fx('pick'); this.agents(); }); go('mOpt', () => { Sound.fx('tap'); this.options(); }); go('mSound', () => { this.sound(); this.fillMenu(); });
    go('homeBtn', () => { Sound.fx('tap'); if (this.taleAt !== null && this.taleAt !== undefined) this.tale(Math.floor(this.taleAt / 4), this.td); else this.front(true); }); go('agBack', () => { Sound.fx('tap'); const f = this.agFrom, then = this.agThen; this.agFrom = this.agThen = null; if (then) then(); else if (f === 'team') this.team(); else if (f === 'tale') this.tale(); else this.front(true); }); go('demoBack', () => { Sound.fx('tap'); this.endShow(); });
    /* a finger on the fighter turns them round */
    const A = $('agents'); A.addEventListener('pointerdown', e => { if (e.target.closest('button, #agPanel, #agStrip')) return; const id = e.pointerId; let x = e.clientX, t = e.timeStamp; this.agDrag = true; this.agSpin = 0; const mv = q => { if (q.pointerId !== id) return; const d = (q.clientX - x) * 0.011, dt = Math.max(1, q.timeStamp - t) / 1000; this.agTurn += d; this.agSpin = clamp(d / dt, -9, 9); x = q.clientX; t = q.timeStamp; }, up = q => { if (q.pointerId !== id) return; this.agDrag = false; removeEventListener('pointermove', mv); removeEventListener('pointerup', up); removeEventListener('pointercancel', up); }; addEventListener('pointermove', mv); addEventListener('pointerup', up); addEventListener('pointercancel', up); });
  },
  /* names beside the fighters, for as long as the picture is the wide one */
  nameTags(real) {
    const N = $('names'), b = this.b, st = this.stage, D = this.view.dir, free = b && !this.over && !this.view.intro && !this.view.cine && !D.on && !this.show && Save.d.names !== false; this.set('nm', !!free, v => { N.classList.toggle('on', v); }); if (!free) return; const U = b.units; if (N.childElementCount !== U.length || N.dataset.b !== String(b.n0 || (b.n0 = Math.random()))) { N.dataset.b = b.n0; N.innerHTML = U.map(u => `<span class="w-${u.world} ${u.side ? 'foe' : 'own'}">${icon(u.world)}${u.f.name}</span>`).join(''); this.nameEls = [...N.children]; }
    U.forEach((u, i) => { const a = this.view.of(u), e = this.nameEls[i]; this.set('nk' + i, u.ko, v => { e.hidden = v; }); if (u.ko || !a) return; const p = st.screen(V(a.root.position.x, a.topAt() + 0.03, a.root.position.z)); e.style.transform = `translate(${p.x.toFixed(1)}px, ${p.y.toFixed(1)}px) translate(-50%, -100%)`; });
  },
});
