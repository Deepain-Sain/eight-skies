/* ------------------------------------------------------------------
   The battle itself: no drawing, no sound. It runs on its own clock and
   reports what happens through on(event, data), so it can also be run
   thousands of times in a row to check balance.

   A fight goes turn by turn, and every turn has the same steps:
     plan    the rivals decide first, and everybody can see it
     pick    you choose one move for each of your fighters
     play    the moves happen one at a time: yours in the order you
             picked them, then the rivals' from left to right
     close   burns and healing tick, and old effects run out

   duel      both sides are played by people. Then everything that holds
             for one side holds for the other: nobody shows a plan, a
             Skybreak comes at once, and who moves first changes from
             turn to turn.
   seed      everybody who plays the same fight has the same luck. All
             of them work it out for themselves and come to the same
             end, so only what was picked has to travel (see party.js).
   flip      every player sees their own team as side 0. For this one
             that is the other way round than for whoever started the
             party, so wherever the order matters, all goes by theirs.
------------------------------------------------------------------- */
const RULES = {
  energy: 6,                                   // what your team shares each turn
  force: 1.95,                                 // every blow counts: a fight is decided in about six turns
  strongHit: 1.5, weakHit: 0.75, skyBonus: 1.3, skyTurns: 3, markTurns: 3,
  guard: 0.3,                                  // how much of a hit gets through a guard
  save: 1,                                     // energy that every guard keeps for the next turn
  most: 0.6,                                   // one move of a rival never takes more than this much of somebody's full health. Only a Skybreak can, and that one is announced
  second: 1,                                   // between two players, whoever moves second has this much more energy in the first turn
  slow: [1],                                   // the rivals have this much less energy in the first turns,
  crowd: [1, 2],                               // and no more than this many of them go for the same fighter.
  first: 0.25,                                 // Nobody falls in the first turn: this much of the health they came with is safe
  seen: 0.5,                                   // the same move as last turn: the other side has seen it coming
  fallen: 30, stand: 100,                      // how far the sun rises for a team that loses a fighter, and for the last one standing
  given: [1.07, 0.86],                         // against the computer your own blows land a little better than on paper, and theirs a little worse. Between players nobody is given anything
  reactGauge: 11, recover: 0.34, home: 0.80, /* home: whoever ran up to a rival takes this long to jump back */
  pace: { move: 0.66, film: 0.94, noon: 0.90 }, // how fast the story runs while moves play. All times here are story time; the player's own speed button comes on top
  again: 0.82,                                 // the second time a fighter uses the same big move, it starts a little faster
  after: { quick: 0.44, skill: 0.52, strong: 0.66 }, // the effect clears and the number can be read while the picture stays on whoever was hit
  beat: { quick: 0.60, skill: 0.60, strong: 0.66, sky: 0.8 }, // then the whole field, before the next move takes the stage
  show: { auto: 0.3, side: 0.95 },             // Auto picks one after another; a pause when the side changes
  fell: 1.10,                                  // and a moment more when somebody goes down
  gather: 1.9,                                 // a rival gathering power for a Skybreak in the next turn
  cine: { flip: 3.10, impact: 9.94, end: 12.2 },  // a finisher is a short film: see film.js
  ram: { guard: 2, hit: 0.56, end: 0.98 },
  twin: 0.62,                                  // how long after a blow the second soul strikes the same place
  noon: { power: 1.7, hits: [4.20, 5.10, 7.42], end: 9.3 },
};
const NOON = { key: 'noon', name: 'High noon', target: 'one', power: RULES.noon.power, hits: [0], text: 'All three strike together.' };
/* a row of chances that only depends on where it starts */
const dice = seed => { let a = seed | 0; return () => { a = (a + 0x6D2B79F5) | 0; let t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; }, square = x => x * x;
const GUARD = { key: 'guard', name: 'Guard', cost: 0, target: 'self', text: 'Takes a third of the damage, and keeps 1 energy for next turn.' };

/* of several marks the loudest goes off; and what only its owner can use is lost when it is taken */
const LOUD = ['tide', 'grove', 'kiln', 'stone', 'storm', 'dusk', 'gale', 'prism'], OWNED = { taunt: 1, shell: 1, parry: 1, stop: 1, twin: 1, points: 1 };

class Battle {
  constructor({ allies, rivals, round, auto = false, rng = Math.random, on = () => {}, boons = {}, health = null, script = null, kit = null, kits = null, duel = false, seed = null, flip = false, lead = 0, shared = false }) {
    Object.assign(this, { round, rng, on, boons, script, duel, flip, lead, shared, time: 0, turn: 0, phase: 'new', wait: 0, half: 0, queue: [], cur: null, now: null, rest: 0, todo: null, cine: null, over: null, struck: new Map() });
    if (seed !== null) { this.seed = seed | 0; this.luck = dice(this.seed); this.rng = () => this.luck(); }
    this.sky = { world: round.home, t: Infinity };
    const side = (i, energy, auto) => ({ i, base: energy, energy, full: energy, extra: 0, gauge: 0, auto, sun: null, last: null, pet: null, picks: [] });
    this.sides = [side(0, RULES.energy + this.boon('breath'), auto), side(1, round.energy, !duel)]; this.sides[0].gauge = Math.min(90, 35 * this.boon('early'));
    const make = (id, side, slot) => {
      const f = kits && kits[side] ? kits[side][slot] : side ? (round.forms && round.forms[slot] ? { ...FIGHTERS[id], [FIGHTERS[id].slot]: FIGHTERS[id][FIGHTERS[id].second] } : FIGHTERS[id]) : (kit && kit(id)) || FIGHTERS[id], r = side || duel ? round : { hp: 1, atk: 1 }; // kit: what a fighter has become since the story began; kits: the same, for both sides
      const boss = side && !duel && r.boss && r.boss.at === slot ? r.boss : null, maxHp = Math.round(f.hp * r.hp * (boss ? boss.hp : 1) * (side ? 1 : 1 + 0.12 * this.boon('stout')));
      return {
        key: side + '-' + slot, id, f, side, slot, world: f.world, maxHp, hp: side || !health ? maxHp : Math.max(1, Math.round(maxHp * health[id])), safe: 0, atk: f.atk * r.atk * (boss ? boss.atk : 1), boss: !!boss, last: '', hurtNow: 0, hurtLast: 0, lostNow: 0, lostLast: 0,
        shield: 0, shieldT: 0, shieldNew: false, guard: false, mods: [], marks: {}, uses: { skill: f.skill.uses || Infinity }, did: {},
        pick: null, moved: false, act: null, stun: 0, late: false, steady: 0, ko: false, dealt: 0, healed: 0, taken: 0, grudge: 0, carved: {}, held: 0, loosed: 0,
      };
    };
    if (round.twist === 'wind') for (const s of this.sides) { s.base++; s.energy++; s.full++; } // the weather of a place holds for both sides (see TWISTS in growth.js)
    this.units = [...allies.map((id, i) => make(id, 0, i)), ...rivals.map((id, i) => make(id, 1, i))]; for (const u of this.units) u.safe = u.side && !duel ? 0 : u.hp * RULES.first;
    this.all = flip ? [...this.live(1), ...this.live(0)] : this.units; // the order in which everybody is asked, the same for all who play
    this.stats = { reacts: 0, interrupts: 0, skybreaks: 0, noons: 0, weak: 0, fallen: 0, guards: 0, skills: 0, together: 0, stale: 0, down: 0 };
  }

  /* ---- questions ---- */
  boon(k) { return this.boons[k] || 0; } // what the team has collected on a climb
  /* is this the move it made last turn? */
  stale(u, key) { return u.last === key && key !== 'guard' && key !== 'sky' && this.round.twist !== 'still'; }
  live(side) { return this.units.filter(u => u.side === side && !u.ko); }
  foes(u) { return this.live(1 - u.side); }
  sum(u, m) { let v = 0; for (const x of u.mods) if (x.m === m) v += x.v; else if (m === 'atk' && x.m === 'ramp') v += x.v * (x.n - x.t + 1); return v; } // ramp: heat that grows from turn to turn
  type(a, b) { return WORLDS[a].beats.includes(b) ? RULES.strongHit : WORLDS[b].beats.includes(a) ? RULES.weakHit : 1; }
  /* a rival whose glass has been wiped clean shows everybody where it is thin */
  kind(world, t) { return this.sum(t, 'clear') > 0 ? RULES.strongHit : this.type(world, t.world); }
  /* somebody it has not hit since the turn before last */
  unmet(u, t) { return !(u.met && u.met[t.key] >= this.turn - 1); }
  setsOff(world, u) { return WORLDS[world].beats.find(w => u.marks[w]) || null; }
  /* who can be singled out: everyone but a fighter who has risen out of reach */
  reach(side) { const L = this.live(side), G = L.filter(u => !this.away(u)); return G.length ? G : L; }
  /* up in the air, or shut in amber: nothing gets there */
  away(u) { return u.sealed || this.sum(u, 'aloft') > 0; }
  /* the fighter of a side with the least health left, for its size */
  weakest(side) { return this.live(side).sort((a, b) => a.hp / a.maxHp - b.hp / b.maxHp)[0] || null; }
  taunter(side) { return this.live(side).find(u => this.sum(u, 'taunt') > 0) || null; }
  charging(u) { return u.act && u.act.phase === 'charge' ? u.act : null; }
  /* who still needs a move */
  due(side = 0) { return this.live(side).filter(u => u.stun <= 0 && !u.pick && !this.charging(u)); }

  can(u, key) {
    const mv = key === 'guard' ? GUARD : u.f[key], s = this.sides[u.side], o = u.pick;
    if (this.over || u.ko) return 'out';
    if (u.stun > 0) return 'stunned';
    if (this.phase !== 'pick') return 'wait';
    if (key === 'sky') return s.gauge < 100 ? 'gauge' : s.sun && s.sun !== u ? 'sun' : 'ok';
    if ((key === 'strong' || key === 'skill') && this.sum(u, 'bound') > 0) return 'bound'; // in shackles: only the light move, a guard, or the sun
    if (key === 'skill' && u.uses.skill <= 0 && !(o && o.key === 'skill')) return 'spent';
    return s.energy + (o ? o.cost : 0) < mv.cost ? 'energy' : 'ok';
  }

  /* whoever draws attacks comes first, then the one that was asked for, then whoever it hurts most */
  aim(u, mv, target) {
    if (mv.target !== 'one') return null;
    const guard = this.taunter(1 - u.side);
    if (guard) return guard;
    const open = this.reach(1 - u.side); if (target && !target.ko && target.side !== u.side && open.includes(target)) return target;
    return open.sort((a, b) => this.kind(u.world, b) - this.kind(u.world, a) || a.hp - b.hp)[0] || null;
  }

  /* ---- step 1 and 2: picking ---- */
  pick(u, key, target) {
    const why = this.can(u, key);
    if (why !== 'ok') return why;
    const mv = key === 'guard' ? GUARD : u.f[key], s = this.sides[u.side], t = this.aim(u, mv, target), old = u.pick;
    if (mv.target === 'one' && !t) return 'out';
    if (old) this.back(old); // changed their mind: the first pick is paid back and the new one keeps its place
    const o = { u, key, mv, target: t, cost: key === 'sky' ? 0 : mv.cost, state: 'wait', gather: !!u.side && !this.duel && key === 'sky' };
    if (key === 'sky') s.sun = u; else { s.energy -= o.cost; if (key === 'skill') u.uses.skill--; }
    if (old) s.picks[s.picks.indexOf(old)] = o; else s.picks.push(o);
    u.pick = o;
    this.on('pick', { o, old });
    return 'ok';
  }
  back(o) { const s = this.sides[o.u.side]; s.energy += o.cost; if (o.key === 'skill') o.u.uses.skill++; if (s.sun === o.u) s.sun = null; }
  /* a pick is taken back, and nothing takes its place */
  drop(u) { const o = u.pick, s = this.sides[u.side]; if (!o || this.phase !== 'pick') return; this.back(o); s.picks.splice(s.picks.indexOf(o), 1); u.pick = null; this.on('unpick', { u, o }); }
  /* the same move, another rival */
  point(u, target) { const o = u.pick; if (this.phase !== 'pick' || !o || o.mv.target !== 'one') return false; o.target = this.aim(u, o.mv, target); this.on('pick', { o, old: o }); return true; }
  /* your team is ready; anyone without a move guards */
  go() {
    if (this.phase !== 'pick' || this.over) return false;
    for (const s of this.duel ? [0, 1] : [0]) for (const u of this.due(s)) this.pick(u, 'guard');
    this.begin(); return true;
  }
  /* the rivals decide at the start of the turn, before you do, and stick to it */
  plan() {
    for (const p of (this.script && this.script(this)) || this.choose(1)) {
      if (p.release) { const u = p.u, o = { u, key: 'sky', mv: u.f.sky, target: this.aim(u, u.f.sky, p.target), cost: 0, state: 'wait' }; u.pick = o; this.sides[1].picks.push(o); this.on('pick', { o }); }
      else this.pick(p.u, p.key, p.target);
    }
    this.on('plan', { picks: this.sides[1].picks });
  }

  /* ---- step 3: one move after another ---- */
  /* whose moves come first: yours, against the computer. Two players take turns at it */
  opener(turn = this.turn) { return this.duel ? (turn + this.lead + 1) % 2 : 0; }
  begin() {
    this.phase = 'play'; this.half = 0; this.cur = null; const a = this.opener(); if (!this.duel) this.sides[1].picks.sort((p, q) => p.u.slot - q.u.slot);
    this.queue = [...this.sides[a].picks, ...this.sides[1 - a].picks];
    for (const o of this.queue) if (o.key === 'guard') { if (!o.u.side) this.stats.guards++; o.u.guard = o.u.moved = true; o.state = 'done'; this.on('guard', { u: o.u }); if (this.round.twist === 'breath') this.mod(o.u, { m: 'lift', v: 0.4, t: 1, src: o.u, by: '' }); } // guards go up before anyone moves
    this.rest = this.queue.some(o => o.u.side === a && o.state === 'wait') ? RULES.show.side : 0.3;
    this.on('phase', { phase: 'play', side: a });
  }
  next() {
    const was = this.cur, a = this.opener(); this.cur = null;
    if (was) {
      if (was.state === 'now') was.state = 'done';
      if (was.fast && !was.u.ko && !was.u.stun && this.foes(was.u).length) this.queue.unshift({ u: was.u, key: 'quick', mv: { ...was.u.f.quick, power: was.u.f.quick.power * 0.8, free: true }, target: was.target, cost: 0, state: 'wait', extra: true });
    }
    for (;;) {
      const o = this.queue[0];
      if (!this.half && (!o || o.u.side !== a)) { this.half = 1; const t = this.noonReady(a); if (t) return this.openNoon(t, a); }
      if (this.half === 1 && this.queue.some(q => !q.u.ko && q.state === 'wait')) { this.half = 2; this.rest = RULES.show.side; this.on('phase', { phase: 'theirs', side: 1 - a }); return; } // one team is done, now the other
      if (!o) { if (this.duel && this.half < 3) { this.half = 3; const t = this.noonReady(1 - a); if (t) return this.openNoon(t, 1 - a); } return this.close(); }
      this.queue.shift(); const u = o.u;
      if (u.ko || o.state === 'done') continue;
      u.moved = true;
      if (o.state === 'lost' || u.stun > 0) { o.state = 'lost'; this.rest = 0.7; this.on('skip', { u, o }); return; }
      this.cur = o; o.state = 'now'; o.fast = !o.extra && this.sum(u, 'haste') > 0;
      if (o.gather) return this.gather(o);
      return this.stage(u, o.mv, o.key, o.target);
    }
  }
  /* where a sun begins again once it has been used */
  moon() { return this.round.twist === 'moon' ? 34 : 0; }
  /* a rival spends this turn's move on gathering power; the Skybreak comes with its next one, unless someone stops it */
  gather(o) {
    const u = o.u, s = this.sides[u.side]; s.gauge = this.moon(); s.sun = null; this.rest = RULES.gather;
    u.act = { u, mv: o.mv, key: 'sky', target: o.target, phase: 'charge', t: 0, wait: RULES.gather, hit: 0 };
    this.on('charge', { u, act: u.act });
  }
  stage(u, mv0, key, target) {
    let t = this.aim(u, mv0, target); if (mv0.target === 'one' && !t) { u.act = null; return; } if (target && t !== target && !target.ko && target.side !== u.side && this.away(target)) this.on('reach', { u, from: target, to: t });
    const mv = key === 'sky' ? mv0 : this.settle(u, mv0, t); if (mv.target === 'one' && !t) t = this.aim(u, mv, target); if (this.cur && this.cur.u === u) this.cur.target = t;
    if (key === 'skill' && !mv0.echo && !mv0.encore) this.sides[u.side].last = { id: u.id, mv: mv0 }; if ((key === 'quick' || key === 'strong') && !u.f.skill.encore && !(this.cur && this.cur.extra)) this.sides[u.side].hit = { id: u.id, key, mv: mv0 };
    if (mv0.patience && key === 'strong') u.loosed = this.turn;
    const hits = mv.hits || [0.05];
    if (key === 'sky') { const s = this.sides[u.side]; if (!u.side || this.duel) s.gauge = this.moon(); s.sun = null; u.act = null; this.openCine(u, mv, t); return; }
    const first = !u.did[key] || key === 'quick'; u.did[key] = (u.did[key] || 0) + 1; const extra = !!(this.cur && this.cur.extra), twin = mv.power && (key === 'quick' || key === 'strong') ? this.sum(u, 'twin') : 0;
    u.act = this.now = { u, mv, key, form: mv.as ? key : mv.form || key, target: t, phase: 'wind', t: 0, first, wind: mv.wind * (first ? 1 : RULES.again), hit: 0, felt: 0, strike: hits[hits.length - 1] + (mv.hold || 0) + (RULES.after[key] || 0.5) + (twin ? RULES.twin + 0.1 : 0), twin, did: twin ? new Map() : null, recover: Math.max(mv.rec || RULES.recover, mv.style === 'melee' ? RULES.home : 0), other: mv.cross && t ? this.partner(u, t) : null, stale: !extra && this.stale(u, key) };
    if (!u.side) { if (key === 'skill') this.stats.skills++; if (u.act.stale && mv.power) this.stats.stale++; } this.on('act', { u, act: u.act });
  }
  /* some moves are only decided as they are played: what is copied, and what luck brings */
  settle(u, mv, t) {
    if (mv.copy && t) { // the rival's own big move, at a strength that is fair for the price
      const same = !!t.f.strong.copy, c = this.settle(u, same ? t.f.quick : t.f.strong, t), n = c.hits.length;
      return { ...c, key: 'strong', name: mv.name, cost: mv.cost, wind: mv.wind, rec: mv.rec, style: 'cast', leap: false, rage: 0, ram: 0, as: t.id, asKey: same ? 'quick' : c.form || 'strong', form: undefined, cross: c.cross ? mv.copy.one * 0.38 : 0, power: (c.target === 'all' ? mv.copy.all : c.cross ? mv.copy.one * 0.62 : mv.copy.one) / n, solo: mv.copy.one };
    }
    if (mv.encore) { // the last attack of a teammate once more, in his own hands
      const L = this.sides[u.side].hit, k = L ? mv.encore : 1, c = this.settle(u, L ? L.mv : u.f.quick, t); return { ...c, key: 'skill', form: undefined, name: mv.name, cost: mv.cost, wind: mv.wind, rec: mv.rec, style: 'cast', leap: false, rage: 0, ram: 0, grudge: 0, carve: 0, encore: 0, hold: c.hold || 0.4, power: c.power * k, cross: c.cross ? c.cross * k : 0, solo: c.solo ? c.solo * k : 0, as: c.as || (L ? L.id : undefined), asKey: c.asKey || (L ? L.mv.form || L.key : undefined) };
    }
    if (mv.encore) { const L = this.sides[u.side].hit; return L ? this.worth(u, { ...L.mv, key: 'skill', encore: 0, power: (L.mv.power || 0) * mv.encore }, L.mv.target === 'one' ? t || this.aim(u, L.mv, null) : null) : this.worth(u, u.f.quick, t); }
    if (mv.echo) { const L = this.sides[u.side].last; if (!L) return mv; const c = this.settle(u, L.mv, t); return { ...c, key: 'skill', name: mv.name, cost: mv.cost, wind: mv.wind, rec: mv.rec, glow: mv.glow, echo: true, as: L.id, asKey: L.mv.form || 'skill', form: undefined }; }
    if (mv.luck === 'spin') { const k = Math.floor(this.rng() * SPINS.length); return { ...mv, spin: k, do: SPINS[k].do }; }
    if (mv.luck === 'bounce') { let r = this.rng(), n = 0; while (n < mv.odds.length - 1 && (r -= mv.odds[n]) > 0) n++; return { ...mv, hits: Array.from({ length: n + 1 }, (_, i) => mv.hits[0] + i * mv.gap) }; }
    if (mv.ram && this.sides[u.side].pet) return { ...mv, power: mv.power * mv.ram };
    if (mv.patience && u.f.strong === mv) { const w = mv.patience * this.waited(u); return { ...mv, waited: w, power: mv.power * (1 + w) }; } // it grows for every turn it has not been used
    return mv;
  }
  /* how many turns somebody has kept a patient move back, three at most */
  waited(u) { return Math.max(0, Math.min(3, this.turn - 1 - (u.loosed || 0))); }
  /* the rival who takes the other half of a swap: whoever it hurts most */
  partner(u, t) { return this.foes(u).filter(x => x !== t).sort((a, b) => this.type(u.world, b.world) - this.type(u.world, a.world) || b.hp - a.hp)[0] || null; }
  openCine(u, mv, target) {
    if (!u.side) this.stats.skybreaks++;
    this.cine = { u, mv, target, t: 0, flipped: false, hit: 0, size: mv.luck === 'waves' ? [0.5, 1, 1.6].sort(() => this.rng() - 0.5) : null }; this.now = null;
    this.on('cine', this.cine);
  }
  /* the sun is full, nobody has taken it, and all three fighters of a side hit the same rival this turn: they share it */
  noonReady(s) { const us = this.live(s); return this.sides[s].gauge >= 100 && !this.sides[s].picks.some(o => o.key === 'sky') && us.length === 3 && us.every(u => u.stun <= 0) ? this.live(1 - s).filter(t => (this.struck.get(t) || { size: 0 }).size === 3).sort((a, b) => b.hp - a.hp)[0] || null : null; }
  openNoon(t, s = 0) {
    const us = this.sides[s].picks.map(o => o.u); if (!s) this.stats.noons++; this.sides[s].gauge = this.moon(); for (const u of us) u.act = null; this.now = null;
    this.cine = { noon: true, us, u: us[2], mv: NOON, target: t, t: 0, hit: 0 }; this.on('cine', this.cine);
  }

  /* ---- the turn ends, the next one begins ---- */
  close() {
    this.phase = 'close'; this.now = null; let busy = 0.15;
    for (const u of this.all) for (const m of [...u.mods]) { // healing and burns
      if (u.ko) break;
      if (m.m === 'regen' && u.hp < u.maxHp) { this.heal(u, u.maxHp * m.v, m.src); busy = Math.max(busy, 0.95); }
      if (m.m === 'burn' || m.m === 'poison') { this.hurt(u, m.v, m.src, { burn: true, by: m.m }); busy = Math.max(busy, 0.95); }
      if (m.m === 'seed' && m.t <= 1 && !m.fresh) { this.on('bloom', { u, m }); this.heal(u, u.maxHp * m.v, m.src); busy = Math.max(busy, 1.9); } // what was sown opens
      if (m.m === 'closes' && m.t <= 1 && !m.fresh && u.lostNow > 1) { this.on('closes', { u, m, v: u.lostNow * m.v }); this.heal(u, u.lostNow * m.v, u); busy = Math.max(busy, 1.7); } // the cuts close
      if (m.m === 'due' && m.t <= 1 && !m.fresh && (m.sum || 0) > 1) { const v = m.sum * m.v; this.on('due', { u, m, v }); this.hurt(u, v, m.src, { burn: true, by: 'due' }); busy = Math.max(busy, 1.9); } // what was written down is due
      if (m.m === 'late' && m.t <= 1 && !m.fresh) { this.on('late', { u, m }); this.hurt(u, m.v, m.src, { burn: true, by: 'late' }); busy = Math.max(busy, 1.9); } // the rest of the cut arrives
      if (m.m === 'shell' && m.t <= 1 && !m.fresh) { const v = (u.held || 0) * m.v; u.held = 0; if (v > 1) { this.on('shell', { u, v }); for (const x of this.foes(u)) this.hurt(x, v * this.type(u.world, x.world), u, { burn: true, by: 'shell' }); u.shield = 0; busy = Math.max(busy, 1.7); } } // what the water has held back goes over the rivals
      if (m.m === 'bomb' && m.t <= 1 && !m.fresh) { this.on('bomb', { u, m }); this.hurt(u, m.v, m.src, { burn: true, by: 'bomb' }); for (const x of this.live(u.side)) if (x !== u) this.hurt(x, m.v * 0.35, m.src, { burn: true, by: 'bomb', far: true }); busy = Math.max(busy, 1.5); }
    }
    if (this.round.twist === 'heat') { for (const u of this.all) if (!u.ko && u.hp > 1) this.hurt(u, Math.min(u.hp - 1, u.maxHp * 0.03), null, { burn: true, by: 'burn', heat: true }); busy = Math.max(busy, 0.95); }
    if (this.round.twist === 'closing') for (const u of this.all) if (!u.ko && u.lostNow > 1) { this.heal(u, u.lostNow * 0.25, u); busy = Math.max(busy, 0.95); }
    this.check(); if (this.over) return; if (this.round.twist === 'bloom') { this.gain(0, 7); this.gain(1, 7); }
    for (const u of this.all) {
      if (u.ko) continue; if (u.guard) { this.sides[u.side].extra += RULES.save; if (!u.side && this.boon('second')) this.heal(u, u.maxHp * 0.07 * this.boon('second'), u); } u.guard = false; u.lostLast = u.lostNow; u.lostNow = 0; u.last = u.pick && u.pick.state === 'done' ? u.pick.key : ''; u.hurtLast = u.hurtNow; u.hurtNow = 0;
      for (const m of u.mods) if (m.fresh) m.fresh = false; else m.t--;
      u.mods = u.mods.filter(m => m.t > 0);
      for (const k in u.marks) if (--u.marks[k] <= 0) delete u.marks[k];
      if (u.shield > 0) { if (u.shieldNew) u.shieldNew = false; else if (--u.shieldT <= 0) u.shield = 0; }
      if (u.stun > 0) { if (u.late) u.late = false; else { u.stun = 0; u.sealed = false; u.steady = this.turn + 1; this.on('wake', { u }); } }
    }
    for (const s of this.sides) if (s.pet && --s.pet.t <= 0) this.ramEnd(s.pet, 'time');
    if (this.sky.t !== Infinity) { if (this.sky.fresh) this.sky.fresh = false; else if (--this.sky.t <= 0) this.setSky(this.round.home, Infinity); }
    this.wait = busy;
    this.on('phase', { phase: 'close' });
  }
  open() {
    this.turn++; if (this.seed !== undefined) this.luck = dice(Math.imul(this.turn, 0x9E3779B1) ^ this.seed); this.phase = 'pick'; this.half = 0; this.queue = []; this.cur = null; this.todo = null; this.struck.clear(); this.wait = 0.4;
    for (const s of this.sides) { s.energy = s.full = Math.max(2, s.base + s.extra - ((s.i && !this.duel && RULES.slow[this.turn - 1]) || 0) + (this.duel && this.turn === 1 && s.i !== this.opener() ? RULES.second : 0)); s.extra = 0; s.picks = []; s.sun = null; }
    for (const u of this.all) { u.pick = null; u.moved = false; }
    if (this.turn === 1 && this.round.twist === 'walls') for (const u of this.all) { u.shield = u.maxHp * 0.15; u.shieldT = u.shieldN = 3; u.shieldBy = u.id; u.shieldNew = false; this.on('shield', { u }); }
    if (this.shared) this.atStart = this.digest(); // how the turn begins, for everybody who plays it
    this.on('turn', { n: this.turn }); if (!this.duel) this.plan();
  }

  /* ---- clock ---- */
  update(dt) {
    if (this.over) return this.wane(dt);
    if (this.cine) return this.runCine(dt);
    this.time += dt;
    for (const u of this.all) { if (!u.ko && u.act) this.tick(u, dt); if (this.cine || this.over) return; }
    if (this.phase === 'new') return this.open();
    if (this.phase === 'pick') { if (this.shared) return; /* party.js says when everybody is ready */ if (this.sides[0].auto || !this.live(0).some(u => u.stun <= 0)) this.alone(dt); return; }
    if (this.phase === 'close') { if ((this.wait -= dt) <= 0) this.open(); return; }
    if (this.now && this.now.pet) { this.butting(dt); if (this.over) return; } else if (this.now && this.now.u.act !== this.now) { this.now = null; this.rest = Math.max(this.rest, 0.3); }
    if (!this.now && (this.rest -= dt) <= 0) this.next();
  }
  /* It is decided. Whoever is in the middle of a move brings it to its end, and a film runs on, without any further effect: nobody stands frozen in the last blow */
  wane(dt) {
    const c = this.cine; if (c) c.t = Math.min(c.t + dt, (c.noon ? RULES.noon.end : RULES.cine.end) - 0.02);
    for (const u of this.all) { const a = u.act; if (!a || u.ko || a.phase === 'charge') continue; a.t += dt; if (a.phase === 'wind') u.act = null; else if (a.phase === 'strike' && a.t >= a.strike) { a.phase = 'recover'; a.t -= a.strike; } else if (a.phase === 'recover' && a.t >= a.recover) u.act = null; }
  }
  /* Auto, or nobody who could move: the game picks for your team */
  alone(dt) {
    if ((this.wait -= dt) > 0) return;
    if (!this.todo) this.todo = this.choose(0);
    const p = this.todo.shift();
    if (p) { if (!p.u.pick) this.pick(p.u, p.key, p.target); this.wait = RULES.show.auto; } else this.go();
  }

  runCine(dt) {
    const c = this.cine, R = RULES.cine, N = RULES.noon;
    c.t += dt;
    if (c.noon) {
      while (c.hit < 3 && c.t >= N.hits[c.hit]) { const u = c.us[c.hit]; if (c.target.ko) c.target = this.foes(u)[0] || c.target; c.hit++; if (!c.target.ko) this.hit(u, c.target, c.mv, 0); this.check(); if (this.over) return; }
      if (c.t >= N.end) { this.cine = null; this.rest = RULES.beat.sky; this.on('cineEnd', c); }
      return;
    }
    if (!c.flipped && c.t >= R.flip) { c.flipped = true; this.setSky(c.u.world, RULES.skyTurns); }
    const hits = c.mv.hits;
    while (c.hit < hits.length && c.t >= R.impact + hits[c.hit]) { const i = c.hit++; this.land(c.u, c.size ? { ...c.mv, power: c.mv.power * c.size[i] } : c.mv, c.target, i); if (this.over) return; }
    if (c.t >= R.end) { this.cine = null; this.rest = RULES.beat.sky; this.on('cineEnd', c); this.check(); }
  }

  setSky(world, t) {
    this.sky = { world, t, fresh: true };
    this.on('sky', { world });
  }

  tick(u, dt) {
    const a = u.act;
    a.t += dt;
    if (a.phase === 'charge') return; // it holds on to its power until its next move
    if (a.phase === 'wind' && a.t >= a.wind) { a.phase = 'strike'; a.t -= a.wind; this.swerve(u, a); this.on('strike', { u, act: a }); }
    if (a.phase === 'strike') {
      const hits = a.mv.hits || [0.05], hold = a.mv.hold || 0, last = hits.length - 1;
      while (a.felt < hits.length && a.t >= hits[a.felt]) { const n = a.felt++; if (hold && n === last) this.on('touch', { u, act: a, n, hold }); } // a big blow holds on to whoever it caught, and then does its damage
      while (a.hit < hits.length && a.t >= hits[a.hit] + (a.hit === last ? hold : 0)) { this.land(u, a.mv, a.target, a.hit++); if (this.over || u.act !== a) return; }
      if (a.twin && !a.twinned && a.hit >= hits.length && a.t >= hits[last] + hold + RULES.twin) { a.twinned = true; this.twice(u, a); if (this.over || u.act !== a) return; }
      if (a.t >= a.strike) { // the stage is free again while this fighter walks back
        a.phase = 'recover'; a.t -= a.strike; if (this.now === a) { this.now = null; this.rest = Math.max(RULES.beat[a.key] || 0.6, a.recover * 0.8) + (this.fell ? RULES.fell : 0); this.fell = false; } /* nobody starts before the last one is back in place */
        if (a.caught && a.caught.guard <= 0) this.ramEnd(a.caught, 'broken');
        this.on('done', { u, act: a }); if (a.mv.power && !a.mv.ram && !u.ko) this.butt(u.side, a.target);
      }
    }
    if (a.phase === 'recover' && a.t >= a.recover) { u.act = null; this.on('idle', { u }); }
  }

  /* the second soul strikes the same place: a share of what the blow did, once more */
  twice(u, a) { const L = [...a.did].filter(([t, v]) => !t.ko && v > 1); if (!L.length) return; this.on('twin', { u, act: a, targets: L.map(x => x[0]) }); for (const [t, v] of L) this.hurt(t, v * a.twin, u, { type: this.kind(u.world, t), mv: a.mv, twin: true }); this.check(); }
  /* somebody who will not let the next blow land: an open hand that answers, or a place where it simply ends */
  bars(u, t, mv) { return !mv.pierce && !mv.far && mv.key !== 'ram' && mv.key !== 'noon' && u.side !== t.side && (this.sum(t, 'parry') > 0 || this.sum(t, 'stop') > 0); }
  barred(u, t, mv, n) {
    const p = this.sum(t, 'parry'), how = p > 0 ? 'parry' : 'stop', last = n >= (mv.hits || [0]).length - 1; if (n === 0) this.on('parry', { u: t, by: u, how, mv }); if (!last) return 0; t.mods = t.mods.filter(m => m.m !== how); this.on('parried', { u: t, by: u, how, mv });
    if (how === 'stop') { this.apply(t, { k: 'dispel', to: 'target' }, u, 0, null); if (!u.ko) this.mod(u, { m: 'bound', v: 1, t: 1, src: t, by: 'kiran.skill2' }); return 0; }
    const type = this.type(t.world, u.world); if (!u.ko) this.hurt(u, t.atk * RULES.force * p * type * Math.max(0.4, 1 + this.sum(t, 'atk')) * (t.side && !this.duel ? 0.8 : 1), t, { back: 'parry', type }); if (!u.ko) this.mark(u, t.world); return 0;
  }

  /* at the last moment a single blow can be sent down another track, or be caught by the ram */
  swerve(u, a) {
    const t = a.target; if (a.mv.target !== 'one' || !t || t.ko || t.side === u.side) return;
    if (this.sum(t, 'points') > 0) {
      for (const x of this.live(t.side)) x.mods = x.mods.filter(m => m.m !== 'points');
      const to = this.live(u.side).filter(x => x !== u).sort((p, q) => this.type(u.world, q.world) - this.type(u.world, p.world) || p.hp - q.hp)[0] || null;
      a.missed = t; a.target = to; a.other = null; if (!t.side) this.stats.turned = (this.stats.turned || 0) + 1; this.on('divert', { u, act: a, from: t, to }); return;
    }
    const p = this.sides[t.side].pet; if (p) { p.guard--; a.caught = p; a.other = null; this.on('catch', { u, act: a, pet: p, t }); }
  }
  /* ---- the willow ram ---- */
  callRam(u, t) { const s = this.sides[u.side]; t += this.counts(u, 'pet') ? 0 : 1; if (s.pet) Object.assign(s.pet, { u, t, guard: RULES.ram.guard }); else s.pet = { on: true, u, t, guard: RULES.ram.guard, side: u.side }; this.on('ram', { pet: s.pet, u }); }
  ramEnd(p, why) { const s = this.sides[p.side]; if (s.pet !== p) return; p.on = false; s.pet = null; if (this.now && this.now.pet === p) { this.now = null; this.rest = 0.3; } this.on('ramEnd', { pet: p, why }); }
  butt(side, target) { const p = this.sides[side].pet; if (!p || this.now || p.u.ko) return; const t = target && !target.ko && target.side !== side ? target : this.foes(p.u)[0]; if (!t) return; this.now = { pet: p, u: p.u, mv: RAM, key: 'ram', target: t, phase: 'strike', t: 0, hit: 0 }; this.on('butt', this.now); }
  butting(dt) {
    const n = this.now; n.t += dt;
    if (!n.hit && n.t >= RULES.ram.hit) { n.hit = 1; if (n.target.ko) n.target = this.foes(n.u)[0] || n.target; if (!n.target.ko) this.hit(n.u, n.target, RAM, 0); this.check(); if (this.over) return; }
    if (this.now === n && n.t >= RULES.ram.end) { this.now = null; this.rest = 0.35; }
  }

  /* ---- effects ---- */
  land(u, mv, target, n) {
    let dealt = 0; const act = u.act && u.act.mv === mv ? u.act : null; this.blow = act;
    if (act && act.caught) { this.on('caught', { u, mv, pet: act.caught, n }); if (n === 0) for (const e of mv.do || []) if ((e.to || 'self') !== 'target') this.apply(u, e, null, 0, mv); this.check(); return; }
    if (mv.target === 'one' && target && target.ko) target = act && act.missed ? null : this.aim(u, mv, null);
    if (act && act.missed && !target) { this.on('land', { u, mv, targets: [], n }); return; }
    if (mv.cross && act && n === 0) { const o = act.other && !act.other.ko ? act.other : null; if (o) dealt += this.hit(u, o, { ...mv, power: mv.cross }, 0); else mv = { ...mv, power: mv.solo || mv.power }; }
    if (mv.target === 'one' && target && target.side !== u.side && this.away(target)) { this.on(target.sealed ? 'locked' : 'miss', { u: target, by: u, amber: target.sealed }); this.on('land', { u, mv, targets: [], n }); return; }
    const on = mv.target === 'all' ? this.foes(u).filter(t => { const up = this.away(t); if (up && n === 0) this.on(t.sealed ? 'locked' : 'miss', { u: t, by: u, amber: t.sealed }); return !up; }) : target ? [target] : [], wet = new Set(on.filter(t => t.marks.tide)), shut = mv.power ? on.filter(t => this.bars(u, t, mv)) : [];
    if (n === 0) for (const e of mv.do || []) if (e.k === 'steal' || e.first) this.apply(u, e, target, 0, mv, wet, shut); // first the hand, then the claws
    if (mv.power) on.forEach((t, i) => { dealt += this.hit(u, t, mv.rise ? { ...mv, power: mv.power * mv.rise[Math.max(0, i + mv.rise.length - on.length)] } : mv, n); });
    if (mv.power && mv.through && target) this.foes(u).filter(t => t !== target && !this.away(t)).forEach((t, i) => { dealt += this.hit(u, t, { ...mv, power: mv.power * (mv.through[i] || 0), far: true }, n); }); // it runs on
    if (mv.power && mv.splash && target) for (const t of this.foes(u)) if (t !== target && !this.away(t)) dealt += this.hit(u, t, { ...mv, power: mv.power * mv.splash, far: true }, n);
    else if (mv.target === 'one' && target && n === 0 && !shut.length) this.mark(target, u.world);
    this.on('land', { u, mv, targets: on, n });
    if (n === 0) { if (mv.glow) this.apply(u, { k: 'sun', v: mv.glow }, null, 0, mv, wet, shut); for (const e of mv.do || []) if (e.k !== 'steal' && !e.first) this.apply(u, e, target, dealt, mv, wet, shut); if (mv.spin !== undefined) { if (SPINS[mv.spin].back && !mv.echo) u.uses.skill++; this.on('spin', { u, k: mv.spin }); } }
    if (mv.power && n >= (mv.hits || [0]).length - 1 && this.sum(u, 'lift') > 0) u.mods = u.mods.filter(m => m.m !== 'lift'); // spent on this attack
    this.check();
  }

  /* what the place does to a blow (see TWISTS in growth.js) */
  bite(t, mv, n) {
    const w = this.round.twist; if (w === 'copies' && n === 0) { t.blows = (t.blowT === this.turn ? t.blows : 0) + 1; t.blowT = this.turn; }
    return w === 'glass' || (w === 'heavy' && t.hp > t.maxHp * 0.5) ? 1.2 : w === 'small' && mv.key === 'quick' ? 1.3 : w === 'copies' && t.blows > 1 ? 1.25 : 1;
  }
  hit(u, t, mv, n) {
    if (this.bars(u, t, mv)) return this.barred(u, t, mv, n);
    const type = this.kind(u.world, t);
    const off = this.setsOff(u.world, t), unmet = mv.fresh && this.unmet(u, t); if (mv.key !== 'ram' && mv.key !== 'noon') { if (n === 0) u.meet = unmet; (u.met || (u.met = {}))[t.key] = this.turn; }
    const own = Math.max(0.4, 1 + this.sum(u, 'atk') + this.sum(u, 'lift')), last = n >= (mv.hits || [0]).length - 1;
    const guard = Math.max(0.35, 1 - this.sum(t, 'def'));
    const ward = mv.pierce ? 0 : this.sum(t, 'ward'); if (ward > 0) { if (n === 0) this.on('warded', { u: t, by: u }); if (last) t.mods = t.mods.filter(m => m.m !== 'ward'); } // a disc of glass takes one attack
    const rage = (mv.rage ? 1 + mv.rage * (1 - u.hp / u.maxHp) * 0.72 : 1) * (mv.grudge ? 1 + mv.grudge * Math.min(5, u.grudge) : 1) * (mv.carve ? 1 + mv.carve * Math.min(4, u.carved[t.key] || 0) : 1) * (mv.braced && u.shield > 0 ? 1 + mv.braced : 1) * (mv.spare ? 1 + mv.spare * Math.min(4, Math.max(0, this.sides[u.side].energy)) : 1) * (mv.fresh && (n === 0 ? unmet : u.meet) ? 1 + mv.fresh : 1) * this.scent(t, mv);
    const sky = this.sky.world === u.world ? RULES.skyBonus : 1, act = mv.key !== 'ram' && this.blow && this.blow.u === u ? this.blow : null;
    let dmg = u.atk * RULES.force * mv.power * type * sky * own * guard * (1 - ward) * rage * (act && act.stale ? this.dull(u.side) : 1) * this.gift(u, t, mv) * this.bite(t, mv, n) * (0.96 + this.rng() * 0.08);
    if ((u.side || this.duel) && act && act.key !== 'sky') dmg = Math.min(dmg, t.maxHp * RULES.most / mv.hits.length);
    if (act && !this.duel) dmg *= RULES.given[u.side];
    if (u.side !== t.side && (this.duel || !u.side) && mv.key !== 'ram' && mv.key !== 'noon') { if (!this.struck.has(t)) this.struck.set(t, new Set()); const S = this.struck.get(t); if (!u.side && S.size === 2 && !S.has(u)) this.stats.together++; S.add(u); }
    const was = t.hp, did = this.hurt(t, dmg, u, { type, mv, stale: !!(act && act.stale), pierce: mv.pierce }); if (act && act.did) act.did.set(t, (act.did.get(t) || 0) + did); if (mv.grudge && last) u.grudge = 0; if (n === 0 && t.f.strong.grudge && !t.ko) t.grudge = Math.min(5, t.grudge + 1); if (u.f.strong.carve && last && mv.key !== 'ram' && mv.key !== 'noon') u.carved[t.key] = (u.carved[t.key] || 0) + 1; if (type > 1 && !u.side) this.stats.weak++;
    this.gain(u.side, mv.key === 'sky' ? 0 : (mv.key === 'quick' ? 11 : mv.key === 'noon' || mv.key === 'ram' ? 2 : 14) / (mv.hits.length * (mv.target === 'all' ? 2 : 1)) + (type > 1 ? 4 : 0));
    if (!t.ko) this.gain(t.side, 4.4);
    if (off && !t.ko) this.react(u, t, off);
    if (!t.ko) {
      this.mark(t, u.world);
      if (type > 1 || off) this.interrupt(u, t);
    }
    if (did > 0 && !u.ko && mv.key !== 'ram' && mv.key !== 'noon') this.answer(u, t, mv, was - t.hp + (did - (was - t.hp)) * 0.5, last);
    return did;
  }

  /* whoever is hit may give some of it back: an ice wall returns a share, and a fighter set in stone strikes back */
  answer(u, t, mv, felt, last) {
    const th = this.sum(t, 'thorns'), c = this.sum(t, 'counter'); if (th > 0 && felt > 1) this.hurt(u, felt * th, t, { back: 'thorns' });
    if (c > 0 && last && mv.target === 'one' && !mv.far && !t.ko && t.stun <= 0 && !u.ko) { this.on('counter', { u: t, t: u }); this.hurt(u, t.atk * RULES.force * c * this.type(t.world, u.world) * Math.max(0.4, 1 + this.sum(t, 'atk')) * (t.side && !this.duel ? 0.8 : 1), t, { back: 'counter', type: this.type(t.world, u.world) }); }
  }
  /* some blows go by how the other one is doing: heavier on whoever stands tall, or sharper on whoever is already hurt */
  scent(t, mv) { return (mv.weigh ? 1 + mv.weigh * t.hp / t.maxHp : 1) * (mv.prey && t.hp < t.maxHp * 0.5 ? 1 + mv.prey : 1); }
  dull(side) { return side ? RULES.seen : 1 - (1 - RULES.seen) / (1 + this.boon('tricks')); }
  /* what boons from a climb add to a blow */
  gift(u, t, mv) {
    if (u.side) return Math.max(0.5, 1 - 0.09 * this.boon('skin'));
    return (1 + 0.16 * (mv.key === 'strong' ? this.boon('edge') : 0)) * (1 + 0.32 * (mv.key === 'quick' ? this.boon('hands') : 0)) * (1 + 0.14 * this.boon(u.world)) * (1 + 0.12 * (this.type(u.world, t.world) > 1 ? this.boon('nerve') : 0)) * (1 + 0.20 * (t.hp < t.maxHp * 0.5 ? this.boon('eye') : 0)) * (1 + 0.2 * (mv.key === 'sky' || mv.key === 'noon' ? this.boon('blaze') : 0));
  }

  mark(t, world) { t.marks[world] = RULES.markTurns + (t.side ? this.boon('memory') : 0) + (this.round.twist === 'slack' ? 2 : 0); this.on('mark', { u: t, world }); }

  react(u, t, world) {
    delete t.marks[world];
    this.stats.reacts += u.side === 0 ? 1 : 0;
    this.on('react', { u, t, world });
    this.gain(u.side, RULES.reactGauge);
    const own = u.atk * RULES.force * (this.round.twist === 'echo' ? 1.5 : 1) * Math.max(0.4, 1 + this.sum(u, 'atk')) * (u.side ? 1 : 1 + 0.35 * this.boon('memory'));
    if (world === 'kiln') { this.mod(t, { m: 'def', v: -0.25, t: 2, src: u, by: 'kiln' }); this.hurt(t, own * 0.7, u, { react: true }); }
    if (world === 'tide') for (const x of this.live(t.side)) this.hurt(x, own * (x === t ? 0.6 : 0.5), u, { react: true });
    if (world === 'grove') { this.hurt(t, own * 0.35, u, { react: true }); if (!t.ko) this.mod(t, { m: 'burn', v: own * 0.45, t: 2, src: u, by: 'grove' }); }
    if (world === 'storm') { this.hurt(t, own * 0.6, u, { react: true }); if (!t.ko) this.mod(t, { m: 'atk', v: -0.5, t: 1, src: u, by: 'storm' }); }
    if (world === 'dusk') { this.hurt(t, own * 0.6, u, { react: true }); this.apply(u, { k: 'drain', v: 1 }, t); }
    if (world === 'stone') { this.apply(u, { k: 'dispel', to: 'target' }, t); this.hurt(t, own * 0.75, u, { react: true }); }
    if (world === 'gale') { this.hurt(t, own * 0.7, u, { react: true }); this.gain(t.side, -10); }
    if (world === 'prism') { this.hurt(t, own * 0.5, u, { react: true }); for (const x of this.live(u.side)) this.heal(x, x.maxHp * 0.06, u); }
  }

  /* a rival that is gathering power loses it, and its move with it */
  interrupt(u, t) {
    if (!this.charging(t)) return false;
    this.sides[t.side].gauge = 40; t.act = null; // stopped, not robbed
    this.stats.interrupts += u.side === 0 ? 1 : 0;
    this.gain(u.side, 8);
    this.on('interrupt', { u, t });
    this.stun(t, true);
    return true;
  }
  /* a stunned fighter misses its next move: this turn's if it is still to come, otherwise the one after. Never twice in a row. */
  stun(t, sure = false) {
    if (t.ko || t.stun > 0 || (!sure && t.steady >= this.turn)) return false;
    if (this.charging(t)) { this.sides[t.side].gauge = 40; t.act = null; }
    t.stun = 1; t.stunBy = ''; t.late = t.moved; if (!(this.now && this.now.u === t)) t.act = null;
    const o = t.pick; if (o && o.state === 'wait') { o.state = 'lost'; if (o.key === 'skill') t.uses.skill++; }
    this.on('stun', { u: t, o });
    return true;
  }

  /* an effect only uses up a turn in which it can still do something */
  counts(u, m) {
    if (m === 'atk' || m === 'ramp' || m === 'leech' || m === 'haste' || m === 'lift' || m === 'bound' || m === 'twin') return !u.moved;
    if (SLOW[m] || m === 'regen' || m === 'seed') return true;
    return this.queue.some(o => o.u.side !== u.side && o.state === 'wait');
  }
  mod(t, m) {
    if (this.round.twist === 'page' && m.t > 1 && !SLOW[m.m]) m = { ...m, t: m.t + 1 };
    const old = t.mods.find(x => x.m === m.m && Math.sign(x.v) === Math.sign(m.v)), fresh = !this.counts(t, m.m);
    if (old && SLOW[m.m] !== 1) { if (m.t >= old.t) Object.assign(old, { t: m.t, n: m.t, by: m.by, fresh }); old.v = m.v > 0 ? Math.max(old.v, m.v) : Math.min(old.v, m.v); }
    else t.mods.push({ ...m, n: m.t, fresh });
    this.on('mod', { u: t, m: m.m, v: m.v });
    if (m.m === 'bound') { const o = t.pick; if (o && o.state === 'wait' && (o.key === 'strong' || o.key === 'skill')) { if (o.key === 'skill') t.uses.skill++; Object.assign(o, { key: 'quick', mv: t.f.quick, target: this.aim(t, t.f.quick, o.target), cut: true }); this.on('held', { u: t, o }); } } // the big move it had planned becomes its light one
  }

  /* by: the ability it came from, so that it can be shown as what it is */
  apply(u, e, target, dealt, mv, wet, shut) {
    const by = mv ? (mv.as ? `${mv.as}.${mv.asKey}` : `${u.id}.${mv.form || mv.key}`) : '';
    const to = { self: [u], team: this.live(u.side), target: target && !target.ko ? [target] : [], foes: this.foes(u), weak: [this.weakest(u.side)].filter(Boolean) }[e.to || 'self'].filter(t => (!e.if || (wet && wet.has(t))) && !(shut && shut.includes(t)));
    if (e.k === 'price') this.hurt(u, u.hp * e.v, u, { price: true });
    if (e.k === 'leech') for (const t of to) this.heal(t, dealt * e.v / to.length, u);
    if (e.k === 'sun') { this.gain(u.side, e.v); this.on('sun', { u, v: e.v }); }
    if (e.k === 'drain') { this.sides[1 - u.side].extra -= e.v; this.on('drain', { u, side: 1 - u.side, v: e.v }); }
    if (e.k === 'revive') this.revive(u, e);
    if (e.k === 'dim') { const S = this.sides[1 - u.side], v = Math.min(e.v, S.gauge); S.gauge -= v; this.on('dim', { u, side: 1 - u.side, v }); }
    if (e.k === 'void') this.strike(u, to);
    if (e.k === 'energy') { this.sides[u.side].extra += e.v; this.on('energy', { side: u.side, v: e.v }); }
    if (e.k === 'ram') this.callRam(u, e.t);
    for (const t of to) {
      if (e.k === 'heal') this.heal(t, t.maxHp * e.v, u);
      if (e.k === 'rewind') this.heal(t, Math.max(t.maxHp * (e.least || 0), (t.lostNow + t.lostLast) * e.v), u); // as if it had not happened
      if (e.k === 'shield') { t.shield = Math.max(t.shield, t.maxHp * e.v); t.shieldT = t.shieldN = e.t; t.shieldBy = by; t.shieldNew = !this.counts(t, 'shield'); this.on('shield', { u: t }); }
      if (e.k === 'mod') this.mod(t, { m: e.m, v: SLOW[e.m] === 1 ? u.atk * RULES.force * e.v * Math.max(0.4, 1 + this.sum(u, 'atk')) * this.kind(u.world, t) * this.gift(u, t, mv) : e.v, t: e.t, src: u, by });
      if (e.k === 'cleanse') { const n = t.mods.length + Object.keys(t.marks).length; t.mods = t.mods.filter(m => m.v > 0 && !SLOW[m.m]); t.marks = {}; if (n > t.mods.length) this.on('cleanse', { u: t }); }
      if (e.k === 'stun' && (this.interrupt(u, t) || this.stun(t))) t.stunBy = by;
      if (e.k === 'crush') { const v = t.hp * e.v * (t.boss ? 0.5 : 1); this.on('crush', { u: t, by: u, v }); this.hurt(t, v, u, { pierce: true, crush: true }); if (!t.ko) this.mark(t, u.world); } // nobody can hold that up
      if (e.k === 'steal') this.steal(u, t, e, by);
      if (e.k === 'amber') { if (t.boss) { this.on('amber', { u: t, by: u, out: true }); this.mod(t, { m: 'bound', v: 1, t: 1, src: u, by }); } else if (this.interrupt(u, t) || this.stun(t)) { t.stunBy = by; t.sealed = true; this.on('amber', { u: t, by: u }); } else this.on('steady', { u: t }); } // nobody gets in or out
      if (e.k === 'setoff') { const w = LOUD.find(x => t.marks[x]); if (w) { this.react(u, t, w); if (!t.ko) this.interrupt(u, t); } else this.mark(t, u.world); }
      if (e.k === 'dispel') { const had = t.shield > 0 || t.mods.some(m => m.v > 0 && !SLOW[m.m]); t.mods = t.mods.filter(m => m.v < 0 || SLOW[m.m]); t.shield = 0; if (had || e.to === 'target') this.on('dispel', { u: t }); }
    }
  }

  /* what the other side has planned is struck out; and where nothing was planned, what they have put round themselves */
  strike(u, to) {
    const L = to.filter(t => t.pick && t.pick.state === 'wait' && t.pick.key === 'skill' && !t.pick.mv.power && !t.pick.mv.echo && !t.pick.mv.encore);
    for (const t of L) { t.pick.state = 'lost'; t.uses.skill++; this.on('void', { u: t, by: u, o: t.pick }); } if (L.length) return;
    for (const t of to) this.apply(u, { k: 'dispel', to: 'target' }, t, 0, null); this.on('struck', { u, n: to.length });
  }
  /* what somebody has put round themselves changes hands */
  steal(u, t, e, by) {
    const S = this.sides[t.side], v = Math.min(e.v, S.gauge), good = t.mods.filter(m => m.v > 0 && !SLOW[m.m]), got = { sh: t.shield > 0, n: 0, v }; if (t.shield > 0) { u.shield = Math.max(u.shield, Math.min(t.shield, u.maxHp * 0.4)); u.shieldT = u.shieldN = Math.max(1, t.shieldT); u.shieldBy = by; u.shieldNew = !this.counts(u, 'shield'); t.shield = 0; this.on('shield', { u }); }
    t.mods = t.mods.filter(m => !good.includes(m)); for (const m of good) if (!OWNED[m.m]) { got.n++; this.mod(u, { m: m.m, v: m.v, t: Math.max(1, m.t), src: u, by }); } S.gauge -= v; if (v > 0.5) this.gain(u.side, v); this.on('steal', { u, from: t, ...got, any: got.sh || good.length > 0 });
  }

  /* the light finds someone who has fallen; if nobody has, it does the others good */
  revive(u, e) {
    const t = this.units.filter(x => x.side === u.side && x.ko).sort((a, b) => b.maxHp - a.maxHp)[0]; if (!t) { for (const x of this.live(u.side)) this.heal(x, x.maxHp * e.or, u); return; }
    Object.assign(t, { ko: false, hp: Math.max(1, Math.round(t.maxHp * e.v)), mods: [], marks: {}, shield: 0, stun: 0, sealed: false, steady: 0, guard: false, act: null, pick: null, moved: true, last: '', hurtNow: 0, hurtLast: 0, lostNow: 0, lostLast: 0 }); this.on('revive', { u: t, by: u });
  }

  hurt(t, dmg, u, info = {}) {
    if (t.ko) return 0;
    if (info.price) dmg = Math.min(dmg, t.hp - 1); else if (this.sum(t, 'lock') > 0 || t.sealed) { this.on('locked', { u: t, by: u, amber: t.sealed }); return 0; }
    const open = info.price || info.burn || info.pierce || info.back || info.twin; if (t.guard && !open) dmg *= RULES.guard;
    let left = dmg;
    if (t.shield > 0 && !info.price && !info.pierce) { const s = Math.min(t.shield, left); t.shield -= s; left -= s; if (this.sum(t, 'shell') > 0) t.held = (t.held || 0) + s; }
    const was = t.hp; if (this.turn === 1 && t.safe) { const over = left - Math.max(0, t.hp - t.safe); if (over > 0) { left -= over; dmg -= over; } }
    if (left >= t.hp && !info.price && this.sum(t, 'straw') > 0) { const keep = Math.max(0, t.hp - 1); dmg -= left - keep; left = keep; this.on('straw', { u: t }); }
    if (!info.price && this.sum(t, 'root') > 0) { const keep = Math.max(0, t.hp - Math.min(t.hp, t.maxHp * this.sum(t, 'root'))); if (left > keep) { dmg -= left - keep; left = keep; this.on('rooted', { u: t }); } } // roots hold on
    t.hp = Math.max(0, t.hp - left);
    if (u && u.side !== t.side && !info.burn) for (const m of t.mods) if (m.m === 'due') m.sum = (m.sum || 0) + was - t.hp;
    t.taken += was - t.hp;
    if (u && u.side !== t.side) {
      t.hurtNow += was - t.hp; t.lostNow += was - t.hp;
      u.dealt += was - t.hp;
      const leech = this.sum(u, 'leech');
      if (leech > 0 && !info.burn) this.heal(u, (was - t.hp) * leech, u, true);
    }
    this.on('hurt', { u: t, by: u, dmg, blocked: left < dmg, guarded: t.guard && !open, ...info });
    if (t.hp <= 0) {
      if (this.sides[t.side].sun === t) this.sides[t.side].sun = null;
      t.ko = true; t.act = null; t.mods = []; t.marks = {}; t.shield = 0; t.stun = 0; t.sealed = false; t.guard = false;
      this.fell = true; this.on('ko', { u: t, by: u }); const p = this.sides[t.side].pet; if (p && p.u === t) this.ramEnd(p, 'gone'); if (!t.side) this.stats.fallen++; else if (!this.stats.down) this.stats.down = this.turn;
      const S = this.sides[t.side], left = this.live(t.side), full = S.gauge >= 100; // the others fight on under a higher sun, and the last one has all of it
      if (left.length) { S.gauge = Math.min(100, S.gauge + RULES.fallen); if (left.length === 1 && !S.stood) { S.stood = true; S.gauge = Math.max(S.gauge, RULES.stand); this.on('stand', { u: left[0] }); } if (!full && S.gauge >= 100) this.on('ready', { side: t.side }); if (!t.side && this.boon('comeback')) for (const x of left) this.heal(x, x.maxHp * 0.15 * this.boon('comeback'), x); }
    }
    return dmg;
  }

  heal(t, v, u, quiet = false) {
    if (t.ko) return;
    if (this.round.twist === 'ripe') v *= 1.5;
    const was = t.hp;
    t.hp = Math.min(t.maxHp, t.hp + v);
    if (u) u.healed += t.hp - was;
    this.on('heal', { u: t, v, quiet });
  }

  gain(side, v) {
    const s = this.sides[side], was = s.gauge;
    s.gauge = Math.min(100, s.gauge + v * (side ? this.round.sun : 1) * (this.round.twist === 'charged' ? 1.4 : 1));
    if (was < 100 && s.gauge >= 100) this.on('ready', { side });
  }

  check() {
    if (this.over) return;
    const a = this.live(0).length, b = this.live(1).length;
    if (a && b) return;
    this.end(a ? 'win' : b || !this.duel ? 'lose' : 'draw'); // two players can go down together
  }
  end(how) { if (this.over) return; this.over = how; this.queue = []; this.now = null; this.on('over', { result: how }); }

  /* ---- played by several people ---- */
  /* what the computer would do for these fighters, with the energy that is left */
  advise(side, who) { const was = this.rng; this.rng = Math.random; const L = this.choose(side, who); this.rng = was; return L; }
  /* a short word for how the fight stands. Everybody who plays it has to come to the same one */
  digest() {
    const r = v => Math.round((v || 0) * 100), T = [this.turn, this.over ? 1 : 0], S = this.flip ? [1, 0] : [0, 1]; for (const i of S) { const s = this.sides[i]; T.push(r(s.gauge), s.energy, s.extra, s.pet ? s.pet.t + '.' + s.pet.guard : ''); for (const u of this.units) if (u.side === i) T.push(u.id, r(u.hp), r(u.shield), u.shieldT, u.stun, u.ko ? 1 : 0, u.uses.skill === Infinity ? 'x' : u.uses.skill, u.last, r(u.held), u.grudge, u.mods.map(m => m.m + r(m.v) + '.' + m.t + '.' + r(m.sum)).join(), Object.keys(u.marks).sort().map(w => w + u.marks[w]).join()); }
    const x = T.join('|'); let h = 0x811c9dc5; for (let i = 0; i < x.length; i++) h = Math.imul(h ^ x.charCodeAt(i), 16777619); return (h >>> 0).toString(36);
  }

  /* ---- looking ahead ---- */
  /* the same moment once more, on its own, with average luck */
  copy() {
    const c = Object.create(Battle.prototype), U = new Map(), O = new Map(); Object.assign(c, this, { on: () => {}, rng: () => 0.5, ghost: true, blow: null, struck: new Map(), stats: { ...this.stats }, sky: { ...this.sky } });
    for (const u of this.units) U.set(u, { ...u, mods: u.mods.map(m => ({ ...m })), marks: { ...u.marks }, uses: { ...u.uses }, did: { ...u.did }, carved: { ...u.carved }, met: { ...u.met } });
    const to = u => (u && U.get(u)) || null, od = o => { if (!o) return null; if (!O.has(o)) O.set(o, { ...o, u: to(o.u), target: to(o.target) }); return O.get(o); };
    c.units = this.units.map(to); for (const u of c.units) { u.pick = od(u.pick); u.mods.forEach(m => { m.src = to(m.src) || m.src; }); if (u.act) u.act = { ...u.act, u: to(u.act.u), target: to(u.act.target), other: to(u.act.other) }; } c.all = this.all.map(to);
    c.sides = this.sides.map(s => ({ ...s, sun: to(s.sun), picks: s.picks.map(od), pet: s.pet ? { ...s.pet, u: to(s.pet.u) } : null })); c.queue = this.queue.map(od); if (this.duel) { c.sides[1].picks = []; for (const u of c.units) if (u.side) u.pick = null; } /* what the other player has picked is none of your business */ return c;
  }
  /* how this turn ends if all goes as it stands: health and falls, fighter by fighter */
  peek() {
    if (this.phase !== 'pick' || this.over) return null; const c = this.copy(); c.sides[0].auto = false; c.begin(); let k = 0; while (!c.over && c.phase === 'play' && k++ < 900) c.update(0.1); // whoever has no move yet just stands there
    return new Map(this.units.map((u, i) => [u, { hp: Math.round(c.units[i].hp), ko: c.units[i].ko, noon: c.stats.noons > this.stats.noons }]));
  }
  /* what one move does on its own: what each rival loses, and what the team gains */
  probe(u, key, target) {
    const c = this.copy(), v = c.units[this.units.indexOf(u)], mv = key === 'guard' ? GUARD : u.f[key], t = target ? c.units[this.units.indexOf(target)] : null; c.sides[0].auto = false;
    for (const x of c.units) if (!x.side) x.pick = null; const o = { u: v, key, mv, target: c.aim(v, mv, t), cost: 0, state: 'wait' }; v.pick = o; c.sides[0].picks = [o]; c.sides[1].picks = c.sides[1].picks.filter(p => p.key === 'guard'); c.close = function () { this.phase = 'end'; }; const was = c.units.map(x => x.hp); c.begin(); let k = 0; while (!c.over && c.phase === 'play' && k++ < 400) c.update(0.1);
    const out = { hit: new Map(), total: 0, heal: 0, late: 0 }, owed = x => x.mods.reduce((a, m) => a + (m.m === 'late' ? m.v : 0), 0); this.units.forEach((x, i) => { const d = was[i] - c.units[i].hp; if (x.side) out.late += Math.max(0, Math.round(owed(c.units[i]) - owed(x))); if (x.side) { if (d > 0.5) { out.hit.set(x, { v: Math.round(d), ko: c.units[i].ko }); out.total += d; } } else if (d < -0.5) out.heal -= d; }); out.total = Math.round(out.total); out.heal = Math.round(out.heal); return out;
  }

  /* ---- choosing: the rivals, and your team when Auto is on ---- */
  choose(side, who = () => true) {
    const s = this.sides[side], ready = this.live(side).find(u => this.charging(u) && u.stun <= 0), us = this.due(side).filter(who), list = us.map(u => this.options(u, s)), crowd = side && !this.duel && this.live(0).length > 1 ? RULES.crowd[this.turn - 1] || 9 : 9; let best = { v: -1, got: [] };
    const walk = (k, left, v, got, sun) => { // every combination the energy allows; the best total wins
      if (k === us.length) { if (v > best.v) best = { v, got: [...got] }; return; }
      for (const o of list[k]) if (o.cost <= left && !(o.key === 'sky' && sun) && !(crowd < 9 && o.target && got.filter(g => g.target === o.target).length >= crowd)) { got.push(o); walk(k + 1, left - o.cost, v + o.v, got, sun || o.key === 'sky'); got.pop(); }
    };
    walk(0, s.energy, 0, [], !!ready || !!s.sun);
    return [...(ready ? [{ u: ready, key: 'sky', target: ready.act.target, release: true }] : []), ...best.got].sort((a, b) => a.u.slot - b.u.slot);
  }
  options(u, s) {
    const loose = u.side && !this.duel ? this.round.loose : 0.5, L = [{ u, key: 'guard', cost: 0, v: ((u.hp / u.maxHp < 0.35 ? 90 : 25) + u.hurtLast * (0.35 + this.rng() * 0.5) * (this.round.wary === undefined ? 1 : this.round.wary)) * (u.last === 'guard' ? 0.35 : 1) }]; // loose: how far from the best move a side may stray. Whoever was hit hard likes to guard next
    for (const key of ['quick', 'strong', 'skill', 'sky']) {
      if (key === 'sky' ? s.gauge < 100 : (key === 'skill' && u.uses.skill <= 0) || (key !== 'quick' && this.sum(u, 'bound') > 0)) continue;
      const mv = u.f[key], guard = this.taunter(1 - u.side);
      for (const t of mv.target === 'one' ? guard ? [guard] : this.reach(1 - u.side) : [null]) L.push({ u, key, target: t, cost: key === 'sky' ? 0 : mv.cost, v: Math.max(1, this.worth(u, mv, t)) * (1 + (this.rng() - 0.5) * loose) });
    }
    return L;
  }

  /* roughly how much damage, done or saved, a move is good for */
  worth(u, mv, t) {
    if (mv.echo) { const L = this.sides[u.side].last; if (L) return this.worth(u, L.mv, L.mv.target === 'one' ? t || this.aim(u, L.mv, null) : null) * 0.9; }
    let v = mv.luck === 'spin' ? 140 * RULES.force : 0; if (mv.cross && t) { const o = this.partner(u, t); if (o) v += u.atk * RULES.force * mv.cross * this.type(u.world, o.world) + (this.charging(o) && this.type(u.world, o.world) > 1 ? 400 : 0) + (this.setsOff(u.world, o) ? 90 : 0); }
    const own = Math.max(0.4, 1 + this.sum(u, 'atk')), team = this.live(u.side), A = RULES.force, blow = x => x.atk * A * 1.6;
    if (mv.power) for (const x of mv.target === 'all' ? this.foes(u) : [t]) {
      if (x.sealed) continue; const type = this.kind(u.world, x), off = this.setsOff(u.world, x), up = this.charging(x); if (this.bars(u, x, mv)) { v += 60 - 14 * (mv.cost || 0); continue; } // it would not land: something small will do
      let d = u.atk * RULES.force * mv.power * mv.hits.length * type * own * (this.stale(u, mv.key) ? RULES.seen : 1) * (this.sky.world === u.world ? RULES.skyBonus : 1) * (this.round.twist === 'small' && mv.key === 'quick' ? 1.3 : 1) * Math.max(0.35, 1 - this.sum(x, 'def'));
      d *= (mv.patience ? 1 + mv.patience * this.waited(u) : 1) * (1 + this.sum(u, 'lift')) * (mv.grudge ? 1 + mv.grudge * Math.min(5, u.grudge) : 1) * (mv.carve ? 1 + mv.carve * Math.min(4, u.carved[x.key] || 0) : 1) * (mv.braced && u.shield > 0 ? 1 + mv.braced : 1) * (mv.spare ? 1 + mv.spare * Math.min(4, Math.max(0, this.sides[u.side].energy - (u.pick ? 0 : mv.cost || 0))) : 1); if (mv.fresh && this.unmet(u, x)) d *= 1 + mv.fresh; if (mv.through) this.foes(u).filter(y => y !== x).forEach((y, i) => { v += Math.min(y.hp, d * (mv.through[i] || 0)) * 0.85; }); if (mv.splash) v += d * mv.splash * (this.foes(u).length - 1) * 0.8; if (mv.pierce && (x.shield > 0 || (x.pick && x.pick.key === 'guard'))) v += d * 0.4;
      if (mv.rage) d *= 1 + mv.rage * (1 - u.hp / u.maxHp) * 0.72; d *= this.scent(x, mv) * (mv.key === 'quick' || mv.key === 'strong' ? 1 + this.sum(u, 'twin') : 1); if (u.side && mv.key !== 'sky') d = Math.min(d, x.maxHp * RULES.most);
      v += Math.min(d, x.hp + x.shield) + (d >= x.hp + x.shield ? 150 : 0) + (off ? 60 * A : 0) + (1 - x.hp / x.maxHp) * 45;
      if (up && (type > 1 || off)) v += 500;
    }
    for (const e of mv.do || []) {
      const missing = team.reduce((a, x) => a + (x.maxHp - x.hp), 0), pool = team.reduce((a, x) => a + x.maxHp, 0);
      if (e.k === 'rewind') { const L = e.to === 'weak' ? [this.weakest(u.side)].filter(Boolean) : this.live(u.side); for (const w of L) v += Math.min(w.maxHp - w.hp, Math.max(w.maxHp * (e.least || 0), w.lostNow + w.lostLast)) * 0.9; }
      if (e.k === 'heal') { const w = e.to === 'weak' && this.weakest(u.side); v += w ? Math.min(w.maxHp - w.hp, w.maxHp * e.v) * 0.95 : Math.min(missing, pool * e.v) * 0.95; }
      if (e.k === 'leech' && e.to === 'team') v += Math.min(missing, u.atk * A * mv.power * e.v * 2);
      if (e.k === 'cleanse') v += team.reduce((a, x) => a + x.mods.filter(m => m.v < 0 || SLOW[m.m]).length * 170 + Object.keys(x.marks).length * 45, 0);
      if (e.k === 'revive') v += this.units.some(x => x.side === u.side && x.ko) ? 1100 : Math.min(missing, pool * e.or) * 0.9;
      if (e.k === 'dim') v += 6.2 * Math.min(e.v, this.sides[1 - u.side].gauge);
      if (e.k === 'void') { const L = this.foes(u).filter(x => x.pick && x.pick.state === 'wait' && x.pick.key === 'skill' && !x.pick.mv.power && !x.pick.mv.echo && !x.pick.mv.encore); v += L.length ? L.reduce((a, x) => a + 190 * A, 0) : this.foes(u).reduce((a, x) => a + Math.min(x.shield, 400) + x.mods.filter(m => m.v > 0 && !SLOW[m.m]).length * 75 * A, 0); }
      if (e.k === 'amber' && t) v += t.boss ? blow(t) * 0.35 : t.stun <= 0 && t.steady < this.turn ? blow(t) + (this.charging(t) ? 500 : 0) : 0;
      if (e.k === 'sun') v += 7 * e.v; if (e.k === 'drain') v += 45 * A * e.v;
      if (e.k === 'energy') v += 42 * A * e.v;
      if (e.k === 'shield') v += u.shield > 0 ? 0 : (e.to === 'team' ? pool : u.maxHp) * e.v * 0.55;
      if (e.k === 'stun' && e.if) { for (const x of e.to === 'foes' ? this.foes(u) : [t]) if (x && x.marks[e.if] && x.stun <= 0 && x.steady < this.turn) v += blow(x) + (this.charging(x) ? 500 : 0); } else if (e.k === 'stun') v += t && t.stun <= 0 && t.steady < this.turn ? blow(t) + (this.charging(t) ? 500 : 0) : 0;
      if (e.k === 'dispel') v += t && (t.shield > 0 || t.mods.some(m => m.v > 0 && m.m !== 'burn')) ? 150 : 0;
      if (e.k === 'ram') v += this.sides[u.side].pet ? 0 : 280 * A;
      if (e.k === 'crush') for (const x of this.foes(u)) v += x.hp * e.v * (x.boss ? 0.5 : 1) + (x.hp > 1 ? 14 * A : 0);
      if (e.k === 'steal' && t) v += Math.min(t.shield, u.maxHp * 0.4) * 1.3 + t.mods.filter(m => m.v > 0 && !SLOW[m.m]).length * 110 * A + 8 * Math.min(e.v, this.sides[t.side].gauge);
      if (e.k === 'setoff') for (const x of this.foes(u)) v += LOUD.some(w => x.marks[w]) ? u.atk * A * 0.85 * own + (this.charging(x) ? 500 : 0) : 18 * A;
      if (e.k === 'price') v -= u.hp / u.maxHp < 0.45 ? 400 : 60;
      if (e.k === 'mod') {
        const who = { self: [u], team, target: t ? [t] : [], foes: this.foes(u), weak: [this.weakest(u.side)].filter(Boolean) }[e.to];
        const fresh = who.filter(x => !x.mods.some(m => m.m === e.m && Math.sign(m.v) === Math.sign(e.v) && m.t > 1));
        for (const x of fresh) v += { seed: Math.min(x.maxHp - x.hp + 130, x.maxHp * e.v) * 0.88, root: 40 + 420 * A * square(1 - x.hp / x.maxHp), due: team.length * 74 * A * e.v * 2, clear: team.reduce((a, y) => a + (this.type(y.world, x.world) < 1.5 ? y.atk * A * 0.62 : 0), 0) * 0.62, closes: 58 * A + u.maxHp * 0.10 * e.v * (u.side ? 1 : 1.2), ramp: blow(x) * 0.95, atk: blow(x) * Math.abs(e.v) * e.t * 0.75, haste: x.atk * A * 0.8 * e.t * 0.8, def: 200 * A * Math.abs(e.v) * e.t, leech: Math.min(x.maxHp - x.hp + 150, blow(x) * e.v * e.t) * 0.9, taunt: 45, points: 160 * A / who.length, twin: blow(x) * e.v * e.t * 0.8, parry: 45 * A + x.atk * A * e.v * 0.7, stop: 150 * A, late: u.atk * A * e.v * 0.92 * this.type(u.world, x.world), lock: 60 + 190 * A * (1.2 - x.hp / x.maxHp), burn: u.atk * A * e.v * e.t * 0.9, poison: u.atk * A * e.v * e.t * 0.9, bomb: u.atk * A * e.v * (0.85 + 0.25 * (this.foes(u).length - 1)), thorns: 34 * A, counter: 130 * A, straw: 60 + 330 * A * square(1 - x.hp / x.maxHp), aloft: 110 * A, lift: blow(x) * e.v * 0.8, ward: 95 * A * e.v, shell: 70 * A * e.v, bound: blow(x) * (x.pick && x.pick.state === 'wait' && (x.pick.key === 'strong' || x.pick.key === 'skill') ? 0.6 : 0.34), regen: Math.min(x.maxHp - x.hp + 60, x.maxHp * e.v * e.t) * 0.85 }[e.m];
      }
    }
    return v;
  }
}

if (typeof module !== 'undefined') module.exports = { Battle, RULES, GUARD, dice };
