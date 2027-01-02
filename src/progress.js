/* ------------------------------------------------------------------
   What there is to win: three stars for every round, and the climb.
   And the cards that go with it. Every fighter is yours from the start.
------------------------------------------------------------------- */
const PAGE = ROUNDS.length; // the page after the last round is the climb
const starCount = () => Save.d.stars.reduce((n, s) => n + (s & 1) + (s >> 1 & 1) + (s >> 2 & 1), 0), names = L => L.length < 2 ? L.join('') : L.slice(0, -1).join(', ') + ' and ' + L[L.length - 1];
const starRow = (s, now = 0) => [0, 1, 2].map(i => `<svg class="i star${s >> i & 1 ? ' on' : ''}${now >> i & 1 ? ' new' : ''}" aria-hidden="true"><use href="#i-stun"/></svg>`).join('');

Object.defineProperties(Game.prototype, { run: { configurable: true, get() { return Save.d.climb.run; } }, crew: { configurable: true, get() { if (this.show) return this.show.crew; if (this.lesson) return LESSON.crew; return Save.d.round === PAGE && this.run ? this.run.team : Save.d.team; } } }); // the climb that is going on, and who stands on the stage
/* the wheel of the eight worlds: every one beats the two after it. A tap shows which, and why */
const wheelOf = () => `<div class="ring8"><svg viewBox="0 0 200 200" aria-hidden="true"><circle cx="100" cy="100" r="78"/>${WORLD_IDS.map((w, i) => { const a = (i * 45 + 22.5 - 90) * Math.PI / 180, x = 100 + 78 * Math.cos(a), y = 100 + 78 * Math.sin(a); return `<path transform="translate(${x.toFixed(1)} ${y.toFixed(1)}) rotate(${i * 45 + 22.5})" d="M-3.4 -4.6 4.6 0-3.4 4.6z"/>`; }).join('')}</svg>${WORLD_IDS.map((w, i) => `<button class="w-${w}" data-w="${w}" style="--a:${i * 45}deg" aria-label="${WORLDS[w].name} beats ${WORLDS[w].beats.map(x => WORLDS[x].name).join(' and ')}">${icon(w)}<b>${WORLDS[w].name}</b></button>`).join('')}<p role="status">Every world beats the <b>next two</b></p></div>`;
const wheelLive = el => { const R = el.querySelector('.ring8'); if (!R) return; const all = [...R.querySelectorAll('button')], P = R.querySelector('p'); all.forEach(b => { b.onclick = () => { const w = b.dataset.w, on = b.classList.contains('me'); Sound.start(); Sound.fx(on ? 'tap' : w, 0.7); R.classList.toggle('on', !on); all.forEach(q => { const x = q.dataset.w; q.className = 'w-' + x + (on ? '' : x === w ? ' me' : WORLDS[w].beats.includes(x) ? ' win' : WORLDS[w].loses.includes(x) ? ' lose' : ''); }); P.innerHTML = on ? 'Every world beats the <b>next two</b>' : WORLDS[w].beats.map(x => `<b>${WORLDS[x].name}:</b> ${WHY[w][x]}`).join('<br>'); }; }); };
Object.assign(Game.prototype, {
  /* ---- which fight ---- */
  pages() { const L = ROUNDS.map((_, i) => i).filter(i => i <= Save.d.cleared || ROUNDS[i].open); if (Save.d.cleared >= CLIMB.opens) L.push(PAGE); return L; },
  round() { if (this.show) return this.show.round; if (this.lesson) return LESSON.round; if (Save.d.round < PAGE) return ROUNDS[Save.d.round]; const R = this.run; return CLIMB.floor(R ? R.floor : 1, R ? R.rivals : (this.free || (this.free = this.draft()))); },
  draft() { const a = [...ROSTER], o = []; while (o.length < 3) o.push(a.splice(Math.floor(Math.random() * a.length), 1)[0]); return o; },
  pickRound(d) { Sound.fx('tap'); const L = this.pages(), i = L.indexOf(Save.d.round) + d; if (i < 0 || i >= L.length) return; const was = this.crew.join(); Save.d.round = L[i]; Save.put(); if (this.crew.join() !== was) { this.slot = 0; this.focus = this.crew[0]; this.crew.forEach((id, k) => this.seat(k, id)); } this.drawTeam(); this.stage.setSky(this.round().home || 'dawn'); Sound.sky = this.round().home || 'dawn'; },

  /* ---- team screen ---- */
  choose(id) {
    const t = this.crew, at = t.indexOf(id), set = Save.d.round === PAGE && this.run;
    if (at >= 0) { this.slot = at; Sound.fx('tap'); } else if (set) Sound.fx('no'); else { t[this.slot] = id; Sound.fx('pick'); Save.put(); }
    this.focus = id; this.drawTeam(); if (at < 0 && t[this.slot] === id) this.seat(this.slot, id);
  },
  /* how a fighter's world stands against these rivals: above 0 it beats more of them than beat it */
  lean(id, rivals) { const w = WORLDS[FIGHTERS[id].world]; return Math.sign(rivals.reduce((n, x) => n + (w.beats.includes(FIGHTERS[x].world) ? 1 : 0) - (w.loses.includes(FIGHTERS[x].world) ? 1 : 0), 0)); },
  drawTeam() {
    const T = r => r.tale !== undefined, t = this.crew, r = this.round(), story = T(r), n = story ? -1 : Save.d.round, climb = n === PAGE, R = story ? null : this.run, L = story ? [] : this.pages(), G = Save.d.grow, weak = this.weakTo(r.rivals), set = climb && !!R, lean = id => (climb && !R ? 0 : this.lean(id, r.rivals)), LEAN = { '1': ['up', 'Strong here'], '-1': ['dn', 'Weak here'] };
    $('roster').querySelectorAll('button').forEach(b => { const id = b.dataset.id, i = t.indexOf(id), f = FIGHTERS[id], own = true; b.classList.toggle('on', i >= 0); b.classList.toggle('off', set && i < 0); b.classList.toggle('up', own && lean(id) > 0); b.classList.toggle('dn', own && lean(id) < 0); b.dataset.n = i + 1; { const w = Grow.level(G, id); b.querySelector('.lv').textContent = w > 1 ? w : ''; } b.setAttribute('aria-pressed', id === this.focus); b.setAttribute('aria-label', `${f.name}, ${WORLDS[f.world].name} ${f.role}${LEAN[lean(id)] ? '. ' + LEAN[lean(id)][1] : ''}`); });
    $('roundName').textContent = climb ? 'The climb' : r.name; const top_ = weak.length > 4 ? weak.filter(w => w[1] > 1).slice(0, 3) : weak, em = weak.length > 4 && !top_.length ? `${weak.length} worlds` : top_.map(w => `<em class="w-${w[0]}" role="img" aria-label="${WORLDS[w[0]].name}" title="${WORLDS[w[0]].name}">${icon(w[0])}</em>`).join('') + (top_.length < weak.length ? `+${weak.length - top_.length}` : ''); /* six little signs would not fit, and the marks on the faces say it better */
    $('roundTip').innerHTML = story ? `<span class="stars" role="img" aria-label="${[0, 1, 2].filter(i => (Save.d.tale.stars[r.day + '.' + r.tale] || 0) >> i & 1).length} of 3 stars">${starRow(Save.d.tale.stars[r.day + '.' + r.tale] || 0)}</span>Level ${r.level}, weak to ${em}` : climb ? (R ? `Weak to ${em}` : Save.d.climb.best ? `Best: floor ${Save.d.climb.best}` : 'As high as you can get') : `<span class="stars" role="img" aria-label="${[0, 1, 2].filter(i => (Save.d.stars[n] || 0) >> i & 1).length} of 3 stars">${starRow(Save.d.stars[n] || 0)}</span>Weak to ${em}`;
    $('roundFoes').hidden = climb && !R; $('roundFoes').innerHTML = r.rivals.map(id => `<i class="w-${FIGHTERS[id].world}" style="background-image:url(${this.faces[id]})" title="${FIGHTERS[id].name}"></i>`).join('');
    $('prevRound').hidden = $('nextRound').hidden = story; $('prevRound').disabled = L.indexOf(n) <= 0; $('nextRound').disabled = L.indexOf(n) >= L.length - 1; $('team').classList.toggle('story', story);
    const f = Grow.kit(G, this.focus), row = (k, m) => `<li>${GLYPH.icon(f.id + '.' + (m.form || k))}<span><b>${m.name}${m.rank ? `<s>${ROMAN[m.rank]}</s>` : ''}</b><i>${k === 'sky' ? icon('dawn') : m.cost ? '<u></u>'.repeat(m.cost) : 'free'}</i></span><small>${k === 'sky' ? m.text.split('. ')[0].replace(/\.$/, '') : m.say}</small></li>`;
    const tw = r.twist && TWISTS[r.twist], note = story ? `<p class="join">${icon(tw.icon)}<b>${tw.name}.</b> ${tw.text}</p>` : climb && !R ? `<p class="join">Three fighters, floor after floor. Health carries over, and every floor brings a boon.${starCount() >= 6 ? ` Your ${starCount()} stars bring ${Math.floor(starCount() / 6)} to start with.` : ''}</p>` : set ? `<p class="join">${t.map(id => `${FIGHTERS[id].name} ${Math.round((R.health[id] === undefined ? 1 : R.health[id]) * 100)}%`).join(', ')}${Object.keys(R.boons).length ? `. ${Object.entries(R.boons).map(([k, v]) => BOONS[k].name + (v > 1 ? ' \u00d7' + v : '')).join(', ')}` : ''}</p>` : '';
    $('sheet').className = 'w-' + f.world; $('sheet').innerHTML = `<header><h2>${f.name}</h2><span>${WORLDS[f.world].name} ${f.role.toLowerCase()}, level ${f.level}</span>${LEAN[lean(f.id)] ? `<span class="here ${LEAN[lean(f.id)][0]}">${LEAN[lean(f.id)][1]}</span>` : ''}<button id="more">More<span> about ${midName(f)}</span>${icon('right')}</button></header>${note}<ul>${['quick', 'strong', 'skill', 'sky'].map(k => row(k, f[k])).join('')}</ul>`;
    $('more').onclick = () => { Sound.start(); Sound.fx('tap'); this.agFrom = 'team'; this.agents(this.focus, 0); }; $('fight').textContent = story ? 'Start' : !climb ? `Start round ${n + 1}` : R ? `Climb on: floor ${R.floor}` : 'Start the climb'; $('quit').hidden = !set;
    $('slots').innerHTML = t.map((id, i) => `<button class="hit" data-i="${i}" tabindex="-1" aria-hidden="true"></button><button class="w-${FIGHTERS[id].world}" data-i="${i}" aria-pressed="${i === this.slot}" aria-label="Spot ${i + 1}: ${FIGHTERS[id].name}${LEAN[lean(id)] ? '. ' + LEAN[lean(id)][1] : ''}">${icon(FIGHTERS[id].world)}${FIGHTERS[id].short || FIGHTERS[id].name}${LEAN[lean(id)] ? `<em class="lean ${LEAN[lean(id)][0]}"></em>` : ''}</button>`).join('');
    $('slots').onclick = e => { const b = e.target.closest('button'); if (!b) return; Sound.start(); Sound.fx('tap'); this.slot = +b.dataset.i; this.focus = this.crew[this.slot]; this.drawTeam(); }; this.placeSlots();
  },
  /* the first time somebody who is about to pick would not survive the turn */
  danger(u) { if (Save.d.seen.n_guard) return false; const F = this.b.peek().get(u); if (!F || !F.ko) return false; this.say('n_guard', `${u.f.name} is about to fall. Guard lets only a third of the damage through, and keeps 1 energy for next turn.`, 12); return true; },
  /* what is explained, one thing a turn, the first time it matters */
  teach(n) {
    const b = this.b, s = b.sides[0], S = Save.d.seen, foes = b.live(1), grd = foes.find(u => u.pick && u.pick.key === 'guard');
    if (!S.n_plan) return this.say('n_plan', 'The labels at the top show what each rival is about to do. Pick one move for each of your fighters.', 40);
    const weak = b.due()[0]; if (weak && this.danger(weak)) return;
    if (s.gauge >= 100 && !S.n_sun) return this.say('n_sun', 'The sun is full. Tap it for one fighter\u2019s Skybreak, or send all three at one rival to share it at High noon.', 10);
    if (!S.n_seen) return this.say('n_seen', 'A move you used last turn is only half as strong. The number on each card shows what it will do.', 10);
    if (!S.n_guard && n > 2) return this.say('n_guard', 'Red numbers show who is about to lose health. Guard lets only a third through, and keeps 1 energy for next turn.', 10);
    if (grd && !S.n_grd) return this.say('n_grd', `${grd.f.name} guards this turn, so hits on ${midName(grd.f)} do little. Pick someone else.`, 9);
    if (!S.n_weak) return this.say('n_weak', 'The icon by a rival\u2019s name is its weakness. Those hits do 50% more.', 9);
  },

  /* ---- into the fight ---- */
  ready() { // a climb begins with a team, and with the boons its stars have earned
    if (this.show || this.lesson || Save.d.round !== PAGE || this.run) return true; const C = Save.d.climb; C.run = { team: [...Save.d.team], floor: 1, health: {}, boons: {}, rivals: this.free || this.draft(), gifts: Math.floor(starCount() / 6) }; this.free = null; Save.put();
    if (C.run.gifts > 0) { this.boonCard('Before you start', () => this.fight()); return false; } return true;
  },
  deal() { const r = this.round(); if (this.show) return { allies: this.crew, rivals: r.rivals, round: r, script: () => [] }; if (this.lesson) return { allies: this.crew, rivals: r.rivals, round: r, script: LESSON.plan }; const R = Save.d.round === PAGE ? this.run : null; return { allies: this.crew, rivals: r.rivals, round: r, boons: R ? R.boons : {}, health: R ? Object.fromEntries(R.team.map(id => [id, R.health[id] === undefined ? 1 : R.health[id]])) : null }; },
  giveUp() { this.card(`<h2>End this climb?</h2><p>You are on floor ${this.run.floor}. The boons you collected are lost, your best floor stays.</p><div class="btns two"><button class="go" id="cNo">Climb on</button><button class="go plain" id="cYes">End it</button></div>`); $('cNo').onclick = () => { Sound.fx('tap'); $('shade').hidden = true; }; $('cYes').onclick = () => { Sound.fx('tap'); Save.d.climb.run = null; Save.put(); $('shade').hidden = true; this.team(); }; },

  /* ---- after the fight ---- */
  finish() {
    if (!this.b || this.screen !== 'battle') return; const b = this.b, win = this.over === 'win', mine = b.units.filter(u => !u.side), r = b.round; if (this.lesson) return this.lessonEnd(win); if (r.climb) return this.floorDone(win, mine);
    const n = Save.d.round, was = Save.d.stars[n] || 0, got = win ? earned(n, r, b).reduce((a, g, i) => a | (g ? 1 << i : 0), 0) : 0, now = was | got, fresh = now & ~was, step = win && n <= Save.d.cleared, opens = step && Save.d.cleared < CLIMB.opens && n + 1 >= CLIMB.opens; /* a round that is open to everybody does not open the ones before it */
    if (win) { if (step) Save.d.cleared = Math.max(Save.d.cleared, n + 1); Save.d.stars[n] = now; } Save.put(); const P = this.pages(), to = P[P.indexOf(n) + 1]; const goal = ['Win the round', 'Nobody on your team falls', r.star.text];
    const gain = win ? this.earn(prizeFor(r, n, !(was & 1), [0, 1, 2].filter(i => fresh >> i & 1).length)) : '';
    this.card(`<h2>${win ? 'You win' : 'Beaten'}</h2>${win ? '' : `<p>${this.advice(b)}</p>`}<ul class="goals">${goal.map((g, i) => `<li class="${now >> i & 1 ? 'on' : ''}">${`<svg class="i star${now >> i & 1 ? ' on' : ''}${fresh >> i & 1 ? ' new' : ''}" aria-hidden="true"><use href="#i-stun"/></svg>`}<span>${g}</span>${fresh >> i & 1 ? '<em>New</em>' : ''}</li>`).join('')}</ul>
      ${gain}${opens ? '<p class="more"><b>The climb is open.</b> You find it after the rounds.</p>' : ''}${this.score(mine)}
      <div class="btns two">${win ? `<button class="go" id="cNext">${to === undefined ? 'Choose a round' : to < PAGE ? 'Next round' : 'To the climb'}</button>` : '<button class="go" id="cAgain">Try again</button>'}<button class="go plain" id="cTeam">Change team</button></div>`, true); this.stand(); if (fresh) setTimeout(() => Sound.fx('ready'), 400);
    const next = () => { if (to !== undefined) Save.d.round = to; Save.put(); }; if ($('cNext')) $('cNext').onclick = () => { Sound.fx('pick'); next(); if (to === undefined || to === PAGE) this.team(); else this.fight(); }; if ($('cAgain')) $('cAgain').onclick = () => { Sound.fx('pick'); this.fight(); }; $('cTeam').onclick = () => { Sound.fx('tap'); if (win && to !== undefined && to < PAGE) next(); this.team(); };
  },
  stand() { const st = this.stage, side = this.beside(); st.sideGoal = side; st.panelGoal = side ? 0 : Math.min($('card').offsetHeight + 24, innerHeight * 0.66); }, // the winners stand above the card
  score(mine) { const top = Math.max(1, ...mine.map(u => u.dealt + u.healed)); return `<div class="score">${mine.map(u => `<div class="w-${u.world}"><i style="background-image:url(${this.faces[u.id]})"></i><span><span class="n"><span>${u.f.name}${u.ko ? ', out' : ''}</span></span><span class="t"><u style="width:${((u.dealt + u.healed) / top * 100).toFixed(0)}%"></u></span></span><span>${Math.round(u.dealt)}${u.healed > 40 ? ` / +${Math.round(u.healed)}` : ''}</span></div>`).join('')}</div>`; },
  /* one thing to try next time, taken from how it went */
  advice(b) {
    const s = b.stats, weak = this.weakTo(b.units.filter(u => u.side).map(u => u.id)), has = b.units.some(u => !u.side && u.world === weak[0][0]), who = ROSTER.find(id => FIGHTERS[id].world === weak[0][0]);
    if (!has && who) return `These rivals are weak to ${WORLDS[weak[0][0]].name}. ${FIGHTERS[who].name} would hit them 50% harder.`; if (s.stale >= b.turn) return 'Mix your moves. The one a fighter used last turn hits only half as hard.'; if (!s.guards) return 'Guard with whoever has a big red number. Only a third gets through, and you save 1 energy.'; if (!s.interrupts) return 'When a rival gathers power, a hit from its weakness stops its Skybreak.'; return 'Take one rival down at a time, but leave a rival alone while it guards.';
  },

  /* ---- the climb ---- */
  floorDone(win, mine) {
    const C = Save.d.climb, R = C.run; if (!R) return this.team();
    if (!win) { const f = R.floor, best = f - 1 > C.best; if (best) C.best = f - 1; C.run = null; Save.put(); this.card(`<h2>The climb ends on floor ${f}</h2><p>${best ? `${f - 1 > 1 ? f - 1 + ' floors' : 'One floor'} won. That is your best so far.` : C.best ? `Your best is ${C.best} ${C.best > 1 ? 'floors' : 'floor'}.` : 'Every climb starts with one floor.'}</p>${this.score(mine)}<div class="btns two"><button class="go" id="cAgain">Climb again</button><button class="go plain" id="cTeam">Change team</button></div>`, true); this.stand(); $('cAgain').onclick = () => { Sound.fx('pick'); this.fight(); }; $('cTeam').onclick = () => { Sound.fx('tap'); this.team(); }; return; }
    const med = 0.12 * (R.boons.medic || 0); mine.forEach(u => { R.health[u.id] = u.ko ? CLIMB.up : Math.min(1, u.hp / u.maxHp + CLIMB.rest + med); }); C.best = Math.max(C.best, R.floor); R.floor++; R.rivals = this.draft(); R.gifts = (R.gifts || 0) + 1; R.offer = null; Save.put(); const gain = this.earn(prizeFor(this.b.round)); this.boonCard(`Floor ${R.floor - 1} won`, () => this.nextFloor(), gain);
  },
  boonCard(title, then, gain = '') {
    const R = this.run; if (!R.offer) { R.offer = offer(R.team, R.boons); Save.put(); } const h = id => R.health[id] === undefined ? 1 : R.health[id];
    this.card(`<h2>${title}</h2>${gain}<p>Choose one boon. It lasts for the whole climb.</p>${this.crewBars(h)}<div class="boons">${R.offer.map(k => `<button data-k="${k}" class="${BOONS[k].world ? 'w-' + BOONS[k].world : 'w-dawn'}">${icon(BOONS[k].world || (BOONS[k].icon === 'sun' ? 'dawn' : BOONS[k].icon))}<span><b>${BOONS[k].name}${R.boons[k] ? ' \u00d7' + (R.boons[k] + 1) : ''}</b>${BOONS[k].text}</span></button>`).join('')}</div>`, true); if (this.b) this.stand();
    $('card').querySelectorAll('.boons button').forEach(b => { b.onclick = () => { const k = b.dataset.k; Sound.fx('join'); if (k === 'nap') R.team.forEach(id => { R.health[id] = Math.min(1, h(id) + 0.45); }); else R.boons[k] = (R.boons[k] || 0) + 1; R.offer = null; R.gifts--; Save.put(); if (R.gifts > 0 && R.floor === 1) this.boonCard(title, then); else { R.gifts = 0; Save.put(); then(); } }; });
  },
  crewBars(h) { return `<div class="crew">${this.run.team.map(id => `<span class="w-${FIGHTERS[id].world}"><i style="background-image:url(${this.faces[id]})"></i><span class="bar"><i class="hp${h(id) < 0.3 ? ' low' : ''}" style="transform:scaleX(${h(id).toFixed(3)})"></i><span class="n"><b>${Math.round(h(id) * 100)}%</b></span></span></span>`).join('')}</div>`; },
  nextFloor() {
    const R = this.run, r = this.round(), weak = this.weakTo(r.rivals), h = id => R.health[id] === undefined ? 1 : R.health[id];
    this.card(`<h2>Floor ${R.floor}</h2>${this.crewBars(h)}<div class="joins">${r.rivals.map(id => `<i class="w-${FIGHTERS[id].world}" style="background-image:url(${this.faces[id]})"></i>`).join('')}<p><b>${names(r.rivals.map((id, i) => (i ? midName(FIGHTERS[id]) : FIGHTERS[id].name)))}</b> wait there, weak to ${names(weak.map(w => WORLDS[w[0]].name))}.</p></div><div class="btns two"><button class="go" id="cNext">Climb on</button><button class="go plain" id="cTeam">Rest here</button></div>`, true); if (this.b) this.stand();
    $('cNext').onclick = () => { Sound.fx('pick'); this.fight(); }; $('cTeam').onclick = () => { Sound.fx('tap'); this.team(); };
  },

  /* ---- pause, settings, help ---- */
  pause() {
    if (this.over || !this.b) return; this.paused = true; this.card('<h2>Paused</h2><div class="btns"><button class="go" id="cGo">Keep fighting</button><button class="go plain" id="cOpt">Settings</button><button class="go plain" id="cHelp">How to play</button><button class="go plain" id="cQuit">' + (this.lesson ? 'Leave the tutorial' : 'Leave this fight') + '</button></div>');
    $('cGo').onclick = () => this.resume(); $('cHelp').onclick = () => this.help(true); $('cOpt').onclick = () => { Sound.fx('tap'); this.options(true); }; $('cQuit').onclick = () => { Sound.fx('tap'); if (this.lesson) { this.lesson = null; $('shade').hidden = true; this.front(true); } else this.team(); };
  },
  options(from) {
    const d = Save.d, on = v => v ? 'On' : 'Off', row = (id, name, val, sub = '') => `<button class="opt" id="${id}"><span>${name}${sub ? `<small>${sub}</small>` : ''}</span><em>${val}</em></button>`;
    this.card(`<h2>Settings</h2><div class="opts">${row('oSound', 'Sound', on(d.sound))}${row('oMusic', 'Music', on(d.music))}${row('oNames', 'Names in the fight', on(d.names !== false))}${row('oFilms', 'Finisher films', d.films === 'short' ? 'Short' : 'Full', 'A tap always skips them')}${row('oFlash', 'Flashes', d.soft ? 'Soft' : 'Normal', 'Soft: bright light comes up slowly')}${row('oCam', 'Camera', d.cam === 'steady' ? 'Steady' : 'Cinematic')}${row('oLight', 'Effects', this.stage.quality.light ? 'Light' : 'Full', 'Light runs faster')}${document.fullscreenEnabled && !window.native ? row('oFull', 'Full screen', on(!!document.fullscreenElement)) : this.onIphone() ? row('oHome', 'Full screen', 'How', 'Without the browser around the game') : ''}</div><p class="credit">Tamsin, Orin, the Gaoler, Tavi, Caspar, Hedda, Samay, Kiran, Noor, Rook, Lode, Liana, Ottilie, Aeshna, Ambrose and Marisol: base body, face and skeleton \u00a9 2022 pixiv Inc., VRM Public License 1.0. The other fighters: base body by the MakeHuman community, motions from Mesh2Motion, both CC0. Everything else about them was made for this game. 3D library: three.js, MIT. Friends and parties meet at free public relays, and everything they send is locked; the signatures for it: noble-secp256k1 © 2019 Paul Miller, MIT.${window.native ? ' The app around the game: Capacitor, MIT, and capacitor-social-login by Cap-go, MPL 2.0, github.com/Cap-go/capacitor-social-login.' : ''} Typefaces: Marcellus and Alegreya Sans, OFL.</p><div class="btns"><button class="go" id="cOk">Done</button></div>`);
    const flip = (id, f) => { $(id).onclick = () => { f(); Save.put(); this.toggles(); Sound.fx('tap'); const y = $('card').scrollTop; this.options(from); $('card').scrollTop = y; $(id).focus({ preventScroll: true }); }; };
    flip('oSound', () => { d.sound = !d.sound; Sound.on = d.sound; Sound.start(); Sound.mix(); }); flip('oMusic', () => { d.music = !d.music; Sound.music = d.music; Sound.mix(); }); flip('oNames', () => { d.names = d.names === false; if (this.cache) this.cache.nm = undefined; $('names').innerHTML = ''; }); flip('oFilms', () => { d.films = d.films === 'short' ? 'full' : 'short'; }); flip('oFlash', () => { d.soft = !d.soft; this.stage.soft = d.soft; });
    flip('oCam', () => { d.cam = d.cam === 'steady' ? 'cinematic' : 'steady'; this.view.dir.cine = d.cam !== 'steady'; this.view.dir.drop(0); }); flip('oLight', () => { d.light = !this.stage.quality.light; this.eased = false; this.stage.light(d.light); this.frames = this.since = this.slowT = 0; if (!d.light && this.b && !this.stage.works.open) this.stage.realm.warm([...this.b.units.map(u => u.id), 'noon']); });
    if ($('oHome')) $('oHome').onclick = () => { Sound.fx('tap'); this.homeCard(() => this.options(from)); };
    if ($('oFull')) $('oFull').onclick = () => { Sound.fx('tap'); const p = document.fullscreenElement ? document.exitFullscreen() : document.documentElement.requestFullscreen({ navigationUI: 'hide' }); if (p && p.catch) p.catch(() => {}); };
    $('cOk').onclick = () => { Sound.fx('tap'); if (from === true) this.pause(); else $('shade').hidden = true; };
  },
  /* iPhones have no button for the whole screen. But a page that lies on the Home Screen opens without the browser around it */
  onIphone() { return !window.native && !(window.claude && window.claude.use) && (/iPhone|iPad|iPod/.test(navigator.userAgent) || navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1) && !(navigator.standalone || matchMedia('(display-mode: standalone), (display-mode: fullscreen)').matches); },
  homeCard(back) {
    const C = this.cloud; this.card(`<h2>Full screen on an iPhone</h2><div class="how"><ol><li>Tap the <b>share sign</b> of your browser: a square with an arrow.</li><li>Choose <b>Add to Home Screen</b>.</li><li>Open <b>Eight Skies</b> from your Home Screen. The game now has the whole screen.</li></ol><p>${C && C.in_ ? 'Sign in there once more, and your progress is there as well.' : C ? 'From there it keeps its own progress. Sign in here first, and there as well: then yours comes along.' : 'From there it keeps its own progress, so you begin anew.'}</p></div><div class="btns"><button class="go" id="cOk">Got it</button></div>`); $('cOk').onclick = () => { Sound.fx('tap'); back(); };
  },
  help(from) {
    this.card(`<h2>How to play</h2>${wheelOf()}
      <div class="how"><ol><li><b>Rivals show their plan.</b> The labels at the top say who does what, and to whom.</li><li><b>You pick</b> a move for each fighter. They share 6 energy.</li><li><b>The moves play,</b> one at a time, yours first.</li></ol><p><b>Mix your moves.</b> The one you used last turn is half as strong.</p><p><b>Guard is free.</b> A third of the damage gets through, and you keep 1 energy. Leave rivals alone while they guard.</p><p><b>Each world beats the next two on the wheel:</b> 50% more damage. Tap a world to see why.</p><p><b>A rival gathers power?</b> A hit from its weakness stops it.</p><p><b>The sun is full?</b> Give it to one fighter, or send all three at one rival for High noon.</p></div>
      <div class="btns"><button class="go" id="cOk">Got it</button></div>`); $('cOk').onclick = () => { Sound.fx('tap'); if (from === true) this.pause(); else $('shade').hidden = true; }; wheelLive($('card'));
  },
  /* once, when the menu opens: who is new. Somebody who has never played is welcomed first, and hears about the newcomers after a fight or two */
  news() {
    const d = Save.d; if (!d.seen.lesson && !d.seen.meet17 && !d.cleared && !(d.tale && d.tale.at > 0)) { if (!d.seen.hello) this.welcome(); return; }
    if (d.seen.meet18) return; Save.d.seen.meet18 = Save.d.seen.meet17 = Save.d.seen.meet16 = Save.d.seen.meet15 = 1; Save.put();
    this.card(`<h2>Five newcomers</h2>${this.faceRow(QUINTET)}<p>Liana has sown something. Ottilie has put her seal on it. Aeshna keeps the windows clean, so that one can see it. Marisol has blown a glass round it. And Ambrose is sitting in front of the door.</p><div class="btns"><button class="go" id="cGo">Meet them</button><button class="go plain" id="cOk">Later</button></div>`);
    $('cGo').onclick = () => { Sound.start(); Sound.fx('pick'); $('shade').hidden = true; this.reel(QUINTET, () => { this.front(true); this.reelCard(); }); }; $('cOk').onclick = () => { Sound.start(); Sound.fx('tap'); $('shade').hidden = true; };
  },
  welcome() {
    Save.d.seen.hello = 1; Save.put(); this.card(`<h2>Welcome</h2><p><b>Three against three.</b> The rivals show you what they are going to do. You pick one move for each of your fighters. Then the moves play, one at a time.</p><p>One short fight with a coach shows you the rest.</p><div class="btns"><button class="go" id="cGo">Start with the tutorial</button><button class="go plain" id="cOk">Look around first</button></div>`);
    $('cGo').onclick = () => { Sound.start(); Sound.fx('pick'); $('shade').hidden = true; this.learn(); }; $('cOk').onclick = () => { Sound.start(); Sound.fx('tap'); $('shade').hidden = true; };
  },
  faceRow(ids) { return `<div class="trio${ids.length > 4 ? ' four five' : ids.length > 3 ? ' four' : ''}">${ids.map(id => `<span class="w-${FIGHTERS[id].world}"><i style="background-image:url(${this.faces[id]})"></i>${FIGHTERS[id].short || FIGHTERS[id].name}</span>`).join('')}</div>`; },
});
/* leaving the full screen is up to the browser as well: the switch says how it is */
document.addEventListener('fullscreenchange', () => { const e = $('oFull'); if (e) e.querySelector('em').textContent = document.fullscreenElement ? 'On' : 'Off'; });
