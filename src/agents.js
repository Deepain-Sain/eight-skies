/* ------------------------------------------------------------------
   The Agents section: every fighter on a stage of their own, with
   where they come from, their power, what they are good and bad at,
   and for every move what it does to the rivals and to your team.
   The numbers are worked out from data.js, so they are always right.
   Any move can be watched: it is played for real, in a short scene.
------------------------------------------------------------------- */
const pct = v => Math.round(Math.abs(v) * 100) + '%', turns = n => (n === 1 ? 'this turn' : `for ${n} turns`), five = v => Math.round(v / 5) * 5;
const LEAVES = Object.fromEntries(WORLD_IDS.map(w => [w, `Leaves it ${MARKS[w].name}: a hit from ${WORLDS[w].loses.map(x => WORLDS[x].name).join(' or ')} then sets the mark off, and ${MARKS[w].text}.`]));
const SHE = ['isaura', 'odile', 'saffi', 'maren', 'sionna', 'nerys', 'lumi', 'hesper', 'bryony', 'cairn', 'juno', 'tara', 'ione', 'tamsin', 'hedda', 'tavi', 'noor', 'liana', 'ottilie', 'aeshna', 'marisol'], him = id => (id === 'dray' ? ['it', 'its'] : id === 'pip' ? ['them', 'their'] : SHE.includes(id) ? ['her', 'her'] : ['him', 'his']);
const Impact = {
  dmg: (F, p) => five(F.atk * RULES.force * p),
  /* what one move does, in two lists of short sentences: to the rivals, and to your own side */
  of(id, key, f = FIGHTERS[id]) {
    const m = f[key], N = f.name, d = p => this.dmg(f, p), foes = [], team = [], n = (m.hits || [0]).length, all = m.target === 'all', who = all ? 'every rival' : 'one rival';
    if (m.luck === 'bounce') foes.push(`${d(m.power)} damage a hit, one to five hits on one rival.`);
    else if (m.luck === 'waves') foes.push(`${d(m.power * 3.1)} damage to every rival, in three waves.`);
    else if (m.copy) foes.push(`Its own strongest move is turned on it: about ${d(m.copy.one)} damage.`);
    else if (m.cross) foes.push(`Two rivals crash into each other: ${d(m.power)} and ${d(m.cross)} damage.`, `If only one is left, it takes ${d(m.solo)}.`);
    else if (m.encore) foes.push(`Takes the last attack of a teammate again, at ${pct(m.encore)} of its strength.`);
    else if (m.rise) foes.push(`${d(m.power * m.rise[0])} damage to the first rival, ${d(m.power * m.rise[1])} to the second and ${d(m.power * m.rise[2])} to the third.`, 'If fewer are left, the light ones fall away: the last rival always takes the heaviest.');
    else if (m.power) { foes.push(`${d(m.power * n)} damage to ${who}${n > 1 ? `, in ${n} hits` : ''}.`); if (m.splash) foes.push(`${d(m.power * m.splash)} damage to each of the others.`); if (m.through) foes.push(`Then it runs on: ${d(m.power * m.through[0])} damage to the next rival and ${d(m.power * m.through[1])} to the third.`); }
    if (m.rage) foes.push(`The less health ${N} has, the harder it hits: up to ${d(m.power * (1 + m.rage * 0.72))}.`);
    if (m.grudge) foes.push(`${pct(m.grudge)} harder for every hit ${N} has taken since the last one: up to ${d(m.power * (1 + m.grudge * 5))}.`);
    if (m.carve) foes.push(`${pct(m.carve)} harder for every earlier hit on the same rival: up to ${d(m.power * (1 + m.carve * 4))}.`);
    if (m.ram) foes.push(`${d(m.power * m.ram)} if the ram is already out.`);
    if (m.patience) foes.push(`${pct(m.patience)} harder for every turn ${N} has not used it, up to three: up to ${d(m.power * (1 + m.patience * 3))}.`);
    if (m.pierce) foes.push('Guard, shields and wards do not help against it.');
    if (m.braced) foes.push(`${pct(m.braced)} harder while ${N} has a shield: ${d(m.power * (1 + m.braced))}.`);
    if (m.spare) foes.push(`${pct(m.spare)} harder for every energy your team has left over, up to four: up to ${d(m.power * (1 + m.spare * 4))}.`);
    if (m.weigh) foes.push(`The more health the rival has left, the harder it lands: up to ${d(m.power * (1 + m.weigh))} on somebody unhurt.`);
    if (m.fresh) foes.push(`${pct(m.fresh)} harder on a rival ${N} did not hit in the last turn: ${d(m.power * (1 + m.fresh))}.`);
    if (m.prey) foes.push(`${pct(m.prey)} harder on a rival below half health: ${d(m.power * (1 + m.prey))}.`);
    for (const e of m.do || []) {
      const s = e.to === 'target' || !foes.length, T = foes.length ? (s ? 'It' : 'They') : e.to === 'target' ? 'One rival' : 'Every rival', own = e.to === 'self' || !e.to ? N : e.to === 'weak' ? 'Your weakest fighter' : 'Everybody', one = own !== 'Everybody';
      if (e.k === 'stun') foes.push(e.if ? (s ? 'If it is already Soaked, it freezes and misses its next move.' : 'Those already Soaked freeze and miss their next move.') : `${T} misses its next move. That also stops a Skybreak it is gathering power for.`);
      if (e.k === 'dispel' && e.first) foes.push('Before it lands, the rival loses its shields and everything that makes it stronger.'); else if (e.k === 'dispel') foes.push(`${T} ${s ? 'loses its' : 'lose their'} shields and everything that makes ${s ? 'it' : 'them'} stronger.`);
      if (e.k === 'crush') foes.push(`Every rival loses ${pct(e.v)} of the health it has left. Guard and shields do not help against it. A boss loses half as much.`, LEAVES[f.world].replace('Leaves it', 'Leaves them').replace('makes it take', 'makes one take').replace('sets it on', 'sets one on').replace('makes its', 'makes the'));
      if (e.k === 'steal') { foes.push('Before it lands, it takes away the rival\u2019s shield and everything that makes it stronger.', `Takes up to ${e.v}% of the rivals\u2019 sun.`); team.push(`${N} keeps what was taken: the shield, the boosts and the sun.`); }
      if (e.k === 'setoff') foes.push('One mark on every rival goes off, whoever left it there. That also stops a rival that is gathering power for a Skybreak.', `A rival without a mark is left ${MARKS[f.world].name} instead.`);
      if (e.k === 'void') foes.push('Every support move the rivals have ready this turn is cancelled.', 'If there is none, they all lose their shields and everything that makes them stronger instead.');
      if (e.k === 'dim') foes.push(`They lose ${e.v}% of their sun.`);
      if (e.k === 'amber') foes.push('It is shut in amber and misses its next move. That also stops a Skybreak it is gathering power for.', 'Until it comes out nobody can hurt it, your own team included.', 'A boss breaks out at once, but its next move can only be its light one, or Guard.');
      if (e.k === 'drain') foes.push(`They have ${e.v} less energy next turn.`);
      if (e.k === 'mod' && (e.to === 'target' || e.to === 'foes')) {
        if (e.m === 'atk') foes.push(`${T} ${s ? 'hits' : 'hit'} ${pct(e.v)} softer ${turns(e.t)}.`); if (e.m === 'def') foes.push(`${T} ${s ? 'takes' : 'take'} ${pct(e.v)} more damage ${turns(e.t)}.`);
        if (e.m === 'burn') foes.push(`${T} ${s ? 'burns' : 'burn'}: ${d(e.v)} damage at the end of each turn, for ${e.t} turns.`); if (e.m === 'poison') foes.push(`Poison: ${d(e.v)} damage at the end of each turn, for ${e.t} turns.`); if (e.m === 'bound') foes.push(s ? 'Its next move can only be its light one, or Guard. If it has a bigger one waiting this turn, that turns into the light one.' : 'Next turn they can only use their light moves, or Guard.'); if (e.m === 'due') foes.push(`Everything that hits it from now on is written down. When the next turn ends, ${pct(e.v)} of that is due once more. Guard does not help against that part.`); if (e.m === 'clear') foes.push('This turn and the next, every hit on it counts as a hit on a weakness, whatever world it comes from.'); if (e.m === 'late') foes.push(`When the turn ends, the rest of the cut arrives: ${d(e.v)} more. Guard does not help against that part.`); if (e.m === 'bomb') foes.push(`At the end of the next turn the bomb goes off: ${d(e.v)} damage, and ${d(e.v * 0.35)} to the others.`);
      } else if (e.k === 'mod') {
        if (e.m === 'atk') team.push(`${own} hits ${pct(e.v)} harder ${turns(e.t)}.`); if (e.m === 'def') team.push(`${own} takes ${pct(e.v)} ${e.v < 0 ? 'more' : 'less'} damage ${turns(e.t)}.`);
        if (e.m === 'regen') team.push(`${own} gets ${pct(e.v)} of their health back at the end of each turn, for ${e.t} turns.`); if (e.m === 'leech') team.push(`${N} heals for ${pct(e.v)} of the damage done, ${turns(e.t)}.`);
        if (e.m === 'taunt') team.push(`Single attacks go to ${N} ${turns(e.t)}, so the others are safer.`); if (e.m === 'haste') team.push(`A free ${f.quick.name} follows each of ${him(id)[1]} moves, ${turns(e.t)}.`);
        if (e.m === 'points') team.push('The next single attack on your team hits another rival instead. Skybreaks get through.'); if (e.m === 'lock') team.push(`${own} cannot be hurt by anything this turn.`);
        if (e.m === 'thorns') { foes.push(`Whoever hits your team takes ${pct(e.v)} of that damage back.`); } if (e.m === 'counter') { team.push(`${N} answers every single attack ${turns(e.t)}.`); foes.push(`Whoever attacks ${N} takes about ${d(e.v)} damage.`); }
        if (e.m === 'ward') { team.push(e.v >= 1 ? 'The first hit on each of you this turn does nothing.' : `The next attack on each of you does ${pct(e.v)} less damage. Then the ward is gone, or after ${e.t} turns.`); } if (e.m === 'shell') { team.push('The shield bursts when the turn ends.'); foes.push(`${pct(e.v)} of the damage it held back hits every rival when it bursts.`); }
        if (e.m === 'seed') team.push(`When the next turn ends, everybody gets ${pct(e.v)} of their full health back.`); if (e.m === 'root') team.push(`Your weakest fighter cannot fall below ${pct(e.v)} of full health, this turn and the next. Nothing gets through that.`); if (e.m === 'closes') team.push(`When the turn ends, ${N} gets ${pct(e.v)} of the health back that ${him(id)[0] === 'him' ? 'he' : 'she'} has lost in it.`);
        if (e.m === 'ramp') team.push(`${N} hits ${pct(e.v)} harder in the next turn, ${pct(e.v * 2)} in the one after, and ${pct(e.v * 3)} in the third.`);
        if (e.m === 'twin') team.push(`Hush is awake ${turns(e.t)}: each light and strong move of ${him(id)[0] === 'him' ? 'his' : 'theirs'} lands a second time, at ${pct(e.v)} of the first.`);
        if (e.m === 'parry') { team.push(`The first attack on ${N} this turn does nothing. Moves that go through Guard still get through.`); foes.push(`Whoever made it takes about ${d(e.v)} damage and is left ${MARKS[f.world].name}.`); }
        if (e.m === 'stop') { team.push(`The first attack on ${N} this turn does nothing, not even a Skybreak. Moves that go through Guard still get through.`); foes.push('Whoever made it loses its shields and everything that makes it stronger, and its next move can only be its light one, or Guard.'); }
        if (e.m === 'straw') team.push(`Nothing can knock ${N} out ${turns(e.t)}.`); if (e.m === 'aloft') team.push(e.to === 'weak' ? 'Your weakest fighter is out of reach: nothing can hit them this turn.' : `${N} is out of reach: nothing can hit ${him(id)[0]} this turn.`); if (e.m === 'lift') team.push(`${him(id)[1][0].toUpperCase() + him(id)[1].slice(1)} next attack hits ${pct(e.v)} harder.`);
      }
      if (e.k === 'rewind') team.push(`${own} gets back all the health ${one ? 'it' : 'they'} lost this turn and the last${e.least ? `, and never less than ${pct(e.least)}` : ''}.`); if (e.k === 'sun' && !m.power) team.push(`Fills your sun by ${e.v}%.`);
      if (e.k === 'heal') team.push(`${own} gets ${pct(e.v)} of ${one ? 'its' : 'their'} health back.`); if (e.k === 'shield') team.push(`${own} gets a shield worth ${pct(e.v)} of ${one ? 'full' : 'their'} health, ${turns(e.t)}.`);
      if (e.k === 'leech') team.push(e.to === 'team' ? `${pct(e.v)} of the damage comes back as healing, shared by the team.` : e.to === 'weak' ? `${pct(e.v)} of the damage heals your weakest fighter.` : `${N} heals for ${pct(e.v)} of the damage.`); if (e.k === 'energy') team.push(`${e.v} more energy for the team next turn.`);
      if (e.k === 'price') team.push(`Costs ${N} ${pct(e.v)} of ${him(id)[1]} health.`); if (e.k === 'cleanse') team.push('Everybody loses all marks, burns, poison, bombs and weaknesses.');
      if (e.k === 'revive') team.push(`A fallen teammate stands up again with ${pct(e.v)} health. If nobody has fallen, everybody gets ${pct(e.or)} back.`); if (e.k === 'ram') { team.push(`A willow ram stands with you for ${e.t} turns and catches the next two single attacks.`); foes.push('The ram butts a rival after every attack of your team.'); }
    }
    if (m.glow) team.push(`Fills your sun by ${m.glow}%.`);
    if (m.echo) team.unshift('Repeats the last support move of a teammate, at full strength. If there was none:'); if (m.luck === 'spin') { team.push('Luck picks one: 35% harder hits, healing, 3 more energy, shields, or nothing at all.'); foes.push('One of the six results makes every rival hit softer.'); }
    if (m.power && !m.encore) foes.push(all ? LEAVES[f.world].replace('Leaves it', 'Leaves them').replace('makes it take', 'makes one take').replace('sets it on', 'sets one on').replace('makes its', 'makes the') : LEAVES[f.world]);
    if (m.power && key !== 'sky') team.push(`Fills your sun by ${(key === 'quick' ? 11 : all ? 21 : 14) + (m.do || []).reduce((n, e) => n + (e.k === 'sun' ? e.v : 0), 0)}%.`); if (key === 'sky' && (m.do || []).some(e => e.k === 'sun')) team.push(`Leaves your sun ${(m.do || []).find(e => e.k === 'sun').v}% full for the next one.`); if (key === 'sky') team.push(`Turns the sky to ${WORLDS[f.world].name}: for 3 turns all ${WORLDS[f.world].name} fighters hit 30% harder.`);
    return { foes: foes.length ? foes : ['Nothing: this move is for your own side.'], team: team.length ? team : ['Nothing direct.'] };
  },
};

Object.assign(Game.prototype, {
  /* ---- the page ---- */
  agents(id, tab) {
    this.b = null; this.over = null; const from = this.screen; this.go('agents'); this.stage.still = true; Sound.heat = 0; $('names').innerHTML = $('pops').innerHTML = '';
    this.agent = id || this.agent || this.crew[0]; this.agTab = tab !== undefined ? tab : this.agTab || 0; if (!$('agStrip').childElementCount) this.agStrip(); this.fitAgents(); this.agTurn = 0; this.agSpin = 0; if (from !== 'agents') this.agT = 0; this.meet(this.agent, true);
  },
  agStrip() {
    const kin = w => `<div class="w-${w}">${ROSTER.filter(id => FIGHTERS[id].world === w).map(id => `<button data-id="${id}" aria-label="${FIGHTERS[id].name}, ${WORLDS[w].name} ${FIGHTERS[id].role}"><i style="background-image:url(${this.faces[id]})"></i><span>${FIGHTERS[id].short || FIGHTERS[id].name}</span></button>`).join('')}</div>`; $('agStrip').innerHTML = [0, 2, 4, 6].map(k => `<div class="pair">${WORLD_IDS.slice(k, k + 2).map(kin).join('')}</div>`).join('');
    $('agStrip').onclick = e => { const b = e.target.closest('button'); if (b && b.dataset.id !== this.agent) { Sound.start(); Sound.fx('tap'); this.meet(b.dataset.id); } };
  },
  agWide() { return innerWidth >= 700 || innerWidth / innerHeight > 1.25; },
  fitAgents() { const st = this.stage, wide = this.agWide(), P = $('agPanel'), S = $('agStrip'); $('agents').classList.toggle('wide', wide); $('agents').classList.toggle('grid', wide && innerHeight >= 600); st.insetGoal = 50; st.sideGoal = wide ? P.offsetWidth : 0; st.panelGoal = wide ? S.offsetHeight + 6 : P.offsetHeight + S.offsetHeight - 6; },
  /* someone steps onto the stage */
  async meet(id, now) {
    this.agent = id; const f = FIGHTERS[id]; this.drawAgent(); const v = this.view, st = this.stage; $('agents').classList.toggle('wait', !Cast.got[id]);
    if (!Cast.on(id) || !this.clad(id)) { try { await Cast.ready(id, true); await this.dressed(id); } catch (e) { $('agents').classList.remove('wait'); $('agNote').textContent = 'This fighter could not be loaded. Check your connection, then tap the face again.'; $('agNote').hidden = false; return; } if (this.screen !== 'agents' || this.agent !== id) return; $('agents').classList.remove('wait'); }
    if (!v.entryReady(id)) { await this.entrance(id); if (this.screen !== 'agents' || this.agent !== id) return; } $('agNote').hidden = true; const was = v.actors.length === 1 && v.actors[0] && v.actors[0].id === id && !v.b; if (!was) { v.show([id]); v.b = null; } const a = v.actors[0]; a.home.set(0, 0, 0); a.root.position.copy(a.home); a.yaw = a.root.rotation.y = 0; a.mood = 'idle'; const bow = () => { a.pose = { name: a.anim.has('win') ? 'win' : 'skill', t: 0 }; }; this.agTurn = 0; this.agSpin = 0; if (was && !now) bow();
    st.setSky(f.world, false); Sound.sky = f.world; if (!was || now) { if (!a.enter({ far: 2.6, turn: (this.agSide = -(this.agSide || -1)) * 0.85, then: bow, loud: 2 })) bow(); if (!was && st.post) st.post.blink = true; } if (!st.works.open) v.warm();
  },
  drawAgent() {
    const id = this.agent, f = FIGHTERS[id], G = Save.d.grow, K = Grow.kit(G, id), L = LORE[id], w = WORLDS[f.world], most = (k, v) => Math.min(1, v / Math.max(...ROSTER.map(i => Grow.kit(G, i)[k]))), bar = (k, name, v) => `<div class="stat"><span>${name}</span><u><i style="transform:scaleX(${most(k, v).toFixed(3)})"></i></u><b>${v}</b></div>`;
    $('agStrip').querySelectorAll('button').forEach(b => { const on = b.dataset.id === id; b.setAttribute('aria-pressed', on); if (on) { const S = $('agStrip'), r = b.offsetLeft - S.clientWidth / 2 + b.offsetWidth / 2; if (S.scrollWidth > S.clientWidth + 4) S.scrollTo({ left: r, behavior: 'smooth' }); } });
    $('agPanel').className = 'w-' + f.world; $('agHead').innerHTML = `<h2>${f.name}</h2><p>${icon(f.world)}<b>${w.name}</b> ${f.role.toLowerCase()}, level ${K.level}</p>`;
    $('agTabs').innerHTML = ['Profile', 'Moves', 'Upgrade'].map((t, i) => `<button role="tab" id="agTab${i}" aria-controls="agBody" aria-selected="${i === this.agTab}"${i === 2 && Grow.any(G, id) ? ' class="ripe"' : ''}>${t}</button>`).join(''); [0, 1, 2].forEach(i => { $('agTab' + i).onclick = () => { if (this.agTab === i) return; Sound.fx('tap'); this.agTab = i; this.drawAgent(); $('agTab' + i).focus({ preventScroll: true }); }; });
    const list = (A, c) => `<ul class="${c}">${A.map(t => `<li>${t}</li>`).join('')}</ul>`, B = $('agBody'); B.setAttribute('aria-labelledby', 'agTab' + this.agTab);
    if (!this.agTab) B.innerHTML = `<p class="quote">${f.line}</p>
      <div class="stats">${bar('hp', 'Health', K.hp)}${bar('atk', 'Strength', Math.round(K.atk))}</div>
      <div class="versus"><div><h3>Strong against</h3>${w.beats.map(x => `<span class="w-${x}">${icon(x)}<span><b>${WORLDS[x].name}</b><small>${WHY[f.world][x]}</small></span></span>`).join('')}<p>Hits them 50% harder.</p></div><div><h3>Weak to</h3>${w.loses.map(x => `<span class="w-${x}">${icon(x)}<span><b>${WORLDS[x].name}</b><small>${WHY[x][f.world]}</small></span></span>`).join('')}<p>Takes 50% more from them.</p></div></div>
      <h3>Power: ${L.power[0].toLowerCase()}</h3><p>${L.power[1]}</p>
      <h3>Origin</h3><p>${L.origin}</p><p class="place"><b>${w.name}.</b> ${PLACES[f.world]}</p>
      <div class="two"><div><h3>Strengths</h3>${list(L.good, 'plus')}</div><div><h3>Weaknesses</h3>${list(L.bad, 'minus')}</div></div>
      <h3>Best used with</h3><p>${L.pair}</p><h3>How to spot ${midName(f)}</h3><p>${L.know}</p>`;
    else if (this.agTab === 2) this.raise(B, id);
    else B.innerHTML = '<p class="note">Damage is given for a rival without a weakness, a shield or Guard.</p>' + ['quick', 'strong', 'skill', 'sky', f.second].map(k => { const slot = f[k].key, r = Grow.rank(G, id, slot), F = { ...K, [k]: r > 1 ? better(f[k], 1 + GROW.rank * (r - 1), r) : f[k] }, m = F[k], two = k === f.second, on = Grow.uses(G, id), I = Impact.of(id, k, F), cost = k === 'sky' ? `${icon('dawn')}Full sun` : m.cost ? `<u></u>`.repeat(m.cost) + `<span>${m.cost} energy</span>` : '<span>Free</span>'; return `<article class="mv ${k}">${two ? `<p class="second">${Grow.knows(G, id) ? (on ? `Taken along in place of ${f[slot].name}.` : `Can be taken along in place of ${f[slot].name}.`) : `Second ${slot === 'strong' ? 'heavy' : 'support'} move. It can be learned under Upgrade.`}</p>` : ''}<header><span class="medal">${GLYPH.icon(id + '.' + k)}</span><div><b>${m.name}${r > 1 ? `<s>${ROMAN[r]}</s>` : ''}</b><p class="price">${cost}${m.uses ? `<span class="uses">${m.uses} times a fight</span>` : ''}</p></div><button class="watch" data-k="${k}" aria-label="Watch ${m.name}">Watch</button></header><p>${m.text}</p><dl><div class="foe"><dt>On rivals</dt>${I.foes.map(t => `<dd>${t}</dd>`).join('')}</div><div class="own"><dt>On your team</dt>${I.team.map(t => `<dd>${t}</dd>`).join('')}</div></dl></article>`; }).join('');
    B.scrollTop = 0; B.querySelectorAll('.watch').forEach(b => { b.onclick = () => { Sound.start(); Sound.fx('pick'); this.watch(id, b.dataset.k); }; });
  },
  /* every frame: the fighter turns with your finger, and otherwise sways a little */
  agentsStep(real) {
    const st = this.stage, a = this.view.actors[0]; this.agT = (this.agT || 0) + real; if (!a) return; if (!this.agDrag) { this.agTurn += this.agSpin * real; this.agSpin *= Math.exp(-real * 3); if (Math.abs(this.agSpin) < 0.05) { const n = Math.round(this.agTurn / (2 * Math.PI)) * 2 * Math.PI; this.agTurn += (n - this.agTurn) * (1 - Math.exp(-real * 0.7)); } }
    a.yaw = this.agTurn + 0.22 * Math.sin(this.agT * 0.45); const asp = st.aspect(), big = Math.max(a.size, 1.85), tall = Math.max(big * 1.34, 1.9 * a.wideHead / asp), k = easeOut(clamp(this.agT / 1.1)), S = Save.d.cam === 'steady' ? 1 : k; this.lookAt({ at: V(0, big * 0.5, 0), yaw: 0.30 * Math.sin(this.agT * 0.13) + (1 - S) * 0.9, pitch: mix(0.30, 0.045, S), dist: 6.2, tall: tall * mix(1.7, 1, S) });
  },
  /* the camera on a point: from which side, how high up, how far away, and how many metres to show */
  lookAt(c, k = 1) { const st = this.stage, y = Math.cos(c.pitch) * c.dist, p = V(c.at.x + Math.sin(c.yaw) * y, Math.max(0.2, c.at.y + Math.sin(c.pitch) * c.dist), c.at.z + Math.cos(c.yaw) * y); st.free = true; st.goal = null; st.view.at.lerp(c.at, k); st.view.pos.lerp(p, k); st.view.fov += (st.see(c.tall, c.dist) - st.view.fov) * k; st.view.roll = c.roll || 0; st.lens.soft = 0; },

  /* ---- a move, played for real ---- */
  async watch(id, was) {
    if (this.busy) return; const f = FIGHTERS[id], mv = f[was], key = mv.key, S = SCENES[id + '.' + was] || SCENES[(mv.do || []).map(e => 'do.' + (e.m || e.k)).find(k => SCENES[k])] || {}, ok = i => i !== id && !!Cast.got[i], near = (L, n) => [...L.filter(ok), ...ROSTER.filter(i => ok(i) && !L.includes(i))].filter((x, i, a) => a.indexOf(x) === i).slice(0, n);
    const mates = near(S.with || ['lumi', 'kit', 'sionna'], 2), foes = near(['osric', 'isaura', 'yew', 'juno', 'brannoch', 'maren'].filter(i => !mates.includes(i)), 9).filter(i => !mates.includes(i)).slice(0, 3); let crew = [mates[0], id, mates[1]], rivals = foes;
    if (crew.some(x => !x) || rivals.length < 3) { crew = ['lumi', id, 'kit'].map(x => x); if (crew[0] === id) crew[0] = 'maren'; if (crew[2] === id) crew[2] = 'sionna'; rivals = ['osric', 'isaura', 'yew'].map((x, i) => (x === id ? ['brannoch', 'juno', 'dray'][i] : x)); } // not everybody is here yet: these are fetched
    this.show = { id, key, was, second: was !== key, crew, S, round: { name: 'Practice', home: null, rivals, hp: 4, atk: 0.5, energy: 6, sun: 0, loose: 1, wary: 0 } }; await this.fight(); const b = this.b; if (!b || !this.show) { if (this.screen !== 'battle') this.show = null; return; }
    $('demoName').innerHTML = `<b>${mv.name}</b><span>${f.name}</span>`; $('demoText').textContent = mv.text; $('demo').className = 'w-' + f.world; $('demo').hidden = false; this.showT = 0;
  },
  /* set the scene so that the move has something to do, then play it as a turn of its own */
  playShow() {
    const b = this.b, { id, key, S } = this.show, u = b.units[1], T = b.units[4], mv = u.f[key]; this.show.on = true; for (const x of b.units) { x.pick = null; x.safe = 0; } b.sides.forEach(s => { s.picks = []; }); const hurt = S.hurt || (mv.style === 'support' && !mv.power ? 0.45 : 0); if (hurt) b.units.forEach(x => { if (!x.side) x.hp = Math.round(x.maxHp * hurt); });
    if (S.set) S.set(b, u, T); if (key === 'sky') b.sides[0].gauge = 100; const Q = (x, k, t, m) => ({ u: x, key: k, mv: m || x.f[k], target: t, cost: 0, state: 'wait' }); b.phase = 'play'; b.half = 0; b.cur = null; b.queue = [Q(u, key, mv.target === 'one' ? T : null, S.mv ? { ...mv, ...S.mv } : null), ...(S.then ? S.then(b, u, T, Q) : [])]; b.rest = 0.45; b.ring = null; this.deck(true);
  },
  /* called every frame while a scene plays */
  showStep(real) { this.showT += real; if (!this.show.on && this.showT > 0.75) this.playShow(); },
  endShow() { const s = this.show; if (!s) return; this.show = null; this.view.cine = null; $('demo').hidden = true; $('battle').classList.remove('showing'); this.agents(s.id, 1); requestAnimationFrame(() => { const b = $('agBody').querySelector(`[data-k="${s.was}"]`); if (b) { const m = b.closest('.mv'); $('agBody').scrollTop = Math.max(0, m.offsetTop - $('agBody').offsetTop - 8); } }); },
});
/* what has to be true for a move to show what it can do, and what the others do about it */
const strikeBack = t => (b, u, T, Q) => [Q(T, 'quick', t ? t(b, u) : u)], SCENES = {
  'do.ward': { hurt: 0.7, then: strikeBack(b => b.units[0]) }, 'tamsin.skill': { hurt: 0.8, then: (b, u, T, Q) => [Q(T, 'quick', u), Q(b.units[3], 'quick', u)] }, 'gaoler.skill': { hurt: 0.8, then: (b, u, T, Q) => { const o = Q(T, 'strong', u); T.pick = o; return [o]; } }, 'orin.strong': { set: (b, u) => { b.turn = Math.max(b.turn, 1) + 3; u.loosed = 0; } },
  'do.taunt': { hurt: 0.7, then: (b, u, T, Q) => [Q(T, 'quick', b.units[0])] }, 'do.points': { hurt: 0.7, then: strikeBack(b => b.units[0]) }, 'do.lock': { set: b => { b.units[0].hp = b.units[0].maxHp * 0.12; }, then: strikeBack(b => b.units[0]) }, 'do.thorns': { hurt: 0.7, then: strikeBack() }, 'do.counter': { hurt: 0.7, then: strikeBack() }, 'do.ram': { hurt: 0.7, then: (b, u, T, Q) => [Q(b.units[0], 'quick', T), Q(T, 'quick', b.units[0])] },
  'tatter.skill': { hurt: 0.6, set: (b, u) => { u.hp = 60; }, then: strikeBack() }, 'do.aloft': { hurt: 0.8, then: (b, u, T, Q) => [Q(T, 'quick', u), Q(u, 'quick', T)] }, 'do.leech': { then: (b, u, T, Q) => [Q(u, 'quick', T)] }, 'do.haste': { hurt: 0.8, then: (b, u, T, Q) => [Q(u, 'quick', T)] }, 'do.bomb': { mv: { do: [{ k: 'mod', m: 'bomb', v: 1.75, t: 1, to: 'target' }] } },
  'dray.strong': { set: (b, u) => { u.hp = u.maxHp * 0.18; } }, 'tatter.strong': { set: (b, u) => { u.grudge = 5; u.hp = u.maxHp * 0.5; } }, 'cairn.strong': { set: (b, u, T) => { u.carved[T.key] = 3; } }, 'reed.strong': { set: (b, u) => { b.callRam(u, 3); } }, 'isbrand.strong': { set: (b, u, T) => { b.mark(T, 'tide'); } }, 'isbrand.sky': { set: b => { b.live(1).forEach(x => b.mark(x, 'tide')); } },
  'tabor.skill': { with: ['brannoch', 'lumi'], set: b => { const x = b.units[0]; b.sides[0].hit = { id: x.id, key: 'strong', mv: x.f.strong }; } }, 'odile.skill': { with: ['maren', 'lumi'], set: b => { const x = b.units[0]; if ((x.f.skill.do || []).length && !x.f.skill.echo) b.sides[0].last = { id: x.id, mv: x.f.skill }; } }, 'nerys.sky': { hurt: 0.5, set: b => { Object.assign(b.units[0], { hp: 0, ko: true }); } }, 'nerys.skill': { hurt: 0.5, set: b => { for (const x of b.live(0)) { b.mod(x, { m: 'burn', v: 20, t: 2, src: b.units[4], by: 'jasper' }); b.mark(x, 'kiln'); } } },
  'maren.sky': { hurt: 0.5 }, 'pip.sky': { hurt: 0.5 }, 'yew.sky': { hurt: 0.4 }, 'lumi.sky': { hurt: 0.5 }, 'tatter.sky': { hurt: 0.4 }, 'bryony.sky': { hurt: 0.4 }, 'isaura.skill': { set: (b, u, T) => { T.shield = T.maxHp * 0.12; T.shieldT = T.shieldN = 2; b.mod(T, { m: 'atk', v: 0.3, t: 3, src: T }); b.on('shield', { u: T }); } }, 'nerys.strong': { set: b => { b.live(1).forEach(x => { x.shield = x.maxHp * 0.08; x.shieldT = x.shieldN = 2; b.on('shield', { u: x }); }); } },
};
