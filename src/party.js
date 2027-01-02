/* ------------------------------------------------------------------
   A party: two to six people who fight together against the computer,
   or against each other. No screens in here (those are in friends.js),
   so that it can be played through without a browser.

   One of them has started it and keeps the list: who is there, who
   plays whom, what is being fought. That list goes round whole, every
   time something changes and every few seconds anyway. The others send
   back what they want, always all of it. So no single message matters:
   if one gets lost, the next one says the same and more.

   In a fight nobody sends what happens, only what was picked. Every
   player works out the same fight for themselves (see seed in
   logic.js). When everybody has picked, whoever keeps the list writes
   the picks of this turn down and passes them on. From these notes the
   whole fight can be played again, and that is how somebody comes back
   whose page was closed.

     state     the list has changed
     beat      something was heard
     match     a fight begins, or I come back to one
     orders    the picks of a turn are in
     short     a pick of mine was turned down
     said      somebody has said something
     line      the connection is gone, or back
     ended     a fight ends because nobody is left on one side
     closed    the party is over: 'host', 'lost', 'full', 'version'
------------------------------------------------------------------- */
const PARTY = {
  v: 1, most: 6, trio: 3, name: 14,
  beat: 7, quiet: 20, gone: 45, lost: 240,      // seconds: how often somebody is heard of; silent for so long and the computer plays for them; off the list; and for whoever keeps it
  pick: 90, grace: 30,                          // to pick in, and how much longer the others wait
  keep: 3,                                      // so many turns of notes always travel along
};
const stamp = () => performance.now() / 1000, short = n => { const b = crypto.getRandomValues(new Uint8Array(n)); let s = ''; for (const x of b) s += 'abcdefghijkmnpqrstuvwxyz23456789'[x & 31]; return s; };
/* two players only come to the same end if their games have the same rules. Taken right at the start, before anything else has touched them */
const rulesMark = () => { if (!rulesMark.v) { const x = JSON.stringify([RULES, FIGHTERS, WORLDS, TWISTS, GROW, SPINS, RAM, SLOW, PARTY.v]) + Battle.toString() + better.toString() + Grow.kit.toString() + Together.round.toString(); let h = 0x811c9dc5; for (let i = 0; i < x.length; i++) h = Math.imul(h ^ x.charCodeAt(i), 16777619); rulesMark.v = (h >>> 0).toString(36); } return rulesMark.v; };
const tidyName = s => Array.from(String(s || '').normalize('NFC').replace(/[\u0000-\u001f\u007f-\u009f\u200b-\u200f\u2028-\u202e\u2060-\u206f\ufeff<>&"'`\\]/g, '').replace(/\s+/g, ' ').trim()).slice(0, PARTY.name).join('').trim();

/* the rivals of a party that fights together: about as strong as the three who come. how: 0 easy, 1 even, 2 hard */
const Together = {
  ways: ['Easy', 'Even', 'Hard'],
  draw(not = []) { const L = ROSTER.filter(x => !not.includes(x)), r = [], any = a => a.splice(Math.floor(Math.random() * a.length), 1)[0]; while (r.length < 3) r.push(any(L)); return { r, w: any(Object.keys(TWISTS)) }; },
  /* nobody meets themselves: a rival who is in the team as well makes room for somebody else */
  apart(d, own) { if (!d.r.some(x => own.includes(x))) return d; const L = ROSTER.filter(x => !own.includes(x) && !d.r.includes(x)); return { ...d, r: d.r.map(x => (own.includes(x) ? L.splice(Math.floor(Math.random() * L.length), 1)[0] : x)) }; },
  round(level, how, d) {
    const L = Math.max(1, level + [-1, 0, 1.5][how]), q = (L - 1) / 0.40, m = Math.min(47, Math.max(10, q)), k0 = Math.min(19, 7 + q * 0.4), up = (1 + 0.046 * (L - 1)) * [0.94, 1.10, 1.21][how];
    return { name: 'Side by side', home: null, rivals: d.r, party: how, level: Math.round(L), twist: d.w, hp: +((0.98 + 0.020 * k0) * up).toFixed(3), atk: +((1.00 + 0.019 * k0) * up).toFixed(3), energy: 6, sun: +(0.40 + 0.012 * m).toFixed(2), loose: [0.9, 0.5, 0.25][how], wary: +(1.7 + 0.015 * m).toFixed(3), ...(L > 14 ? { forms: [true, false, how > 1] } : {}) };
  },
  prize(r, win) { const L = Math.round((70 + 7 * r.level) * [0.8, 1, 1.4][r.party] * (win ? 1 : 0.25) / 5) * 5; return { light: L, bits: win ? Object.fromEntries([...new Set(r.rivals.map(id => FIGHTERS[id].world))].map(w => [w, 2 + r.party])) : {} }; },
};
/* friend against friend: nobody is stronger than anybody else, unless they want to be */
const Against = { round: { name: 'Friend against friend', home: null, rivals: [], hp: 1.3, atk: 1, energy: 6, sun: 1, loose: 0.5, wary: 1 }, prize: win => ({ light: win ? 60 : 40, bits: {} }) };

/* three places on a side, shared out among its people in the order they came. With two of them one plays two fighters */
const seatsOf = (S, side) => {
  const L = S.w.filter(m => S.o === 'coop' || m[2] === side).slice(0, 3); if (!L.length) return []; const used = new Set(), at = [0, 0, 0];
  return (L.length === 1 ? [0, 0, 0] : L.length === 2 ? (S.u[side] ? [0, 1, 1] : [0, 0, 1]) : [0, 1, 2]).map(i => { const m = L[i], id = m[3].find(x => !used.has(x)) || ROSTER.find(x => !used.has(x)); used.add(id); return { id, who: m[0], nth: at[i]++ }; });
};

class Party {
  /* was: what was kept when the page was closed (see keep) */
  constructor({ code, name, crew, kit, host = false, on = () => {}, wire = null, me = '', was = null, pal = '' }) {
    Object.assign(this, { code, host, on, kit, me: me || short(10), name: tidyName(name) || 'Player', pal, crew: [...crew], side: -1, sideAt: 0, set: -1, S: null, sn: 0, log: {}, mine: null, b: null, c: 0, m: null, shut: false, since: stamp(), heard: 0, hushed: false, people: new Map(), away: false });
    if (host) { this.H = { i: short(8), o: 'coop', f: true, e: 1, u: [0, 0], g: 0, d: Together.draw(crew), m: null, q: {}, z: {} }; this.people.set(this.me, this.self()); if (was && was.H) this.restore(was); this.S = this.list(); } else if (was && was.log) { this.log = was.log; this.logOf = was.of; }
    this.wire = (wire || ((c, me, h) => new Wire(c, me, h)))(code, this.me, { hear: (who, d, n) => this.hear(who, d, n), state: () => this.line() });
    this.clock = setInterval(() => this.tick(), 1000); if (this.back) setTimeout(() => { if (!this.shut) this.on('match', this.m); }, 0);
  }
  async open() { this.wire.calling = !this.host; await this.wire.open(); this.send(); }
  /* the one who keeps the list stands on it like everybody else */
  self() { const o = this.people.get(this.me) || { id: this.me, side: 0, st: 0, n: 0 }; return Object.assign(o, { name: this.name, pal: this.pal, crew: [...this.crew], kit: this.kit, set: this.set, at: stamp(), away: this.away }); }
  get on_() { return [...this.people.values()].filter(p => p.st < 2); }

  /* ---- talking ---- */
  send() { if (!this.dirty) { this.dirty = true; this.dueAt = stamp(); } if (this.going || this.shut) return; this.going = setTimeout(() => this.flush(), Math.max(20, 180 - 1000 * (stamp() - (this.beatAt || -9)))); }
  flush() { clearTimeout(this.going); this.going = 0; if (!this.dirty || this.shut) return; this.dirty = false; this.beatAt = stamp(); this.wire.say(this.host ? this.S : this.wish()); this.farewell(); }
  /* what I want, all of it */
  wish() { const m = this.mine; return { k: 'G', v: PARTY.v, x: rulesMark(), a: this.name, j: this.pal, w: this.crew, y: this.papers(), s: stamp() - this.sideAt < 5 ? this.side : -1, r: this.set, z: this.away ? 1 : 0, m: this.m ? this.m.i : '', t: m ? m.t : 0, c: this.c, p: m ? m.p : [], l: m && m.l ? 1 : 0, h: this.need() }; }
  /* how far my three have come */
  papers() { const o = {}; for (const id of this.crew) o[id] = this.kit ? this.kit(id) : [1, [1, 1, 1, 1], 0]; return o; }
  /* the first turn whose notes I am missing; 0 if there is none */
  need() { const M = this.S && this.S.m; if (this.host || !M || M.e !== undefined && !this.m || !this.plays(M)) return 0; for (let t = 1; t < M.t || (t === M.t && M.g && M.g[t]); t++) if (!this.log[t]) return t; return 0; }
  /* in the background the clocks of a page hardly run, but what comes in still wakes it. So that is the moment to speak up if it is high time */
  hear(who, d, n) { this.take(who, d, n); if (this.shut) return; const t = stamp(); if (t - (this.beatAt || 0) > PARTY.beat + 1) this.dirty = true; else if (!this.dirty || t - this.dueAt < 1) { this.on('beat'); return; } this.flush(); this.on('beat'); }
  take(who, d, n) {
    if (this.shut || !d || typeof d !== 'object') return;
    if (d.k === 'T') { const k = Math.floor(+d.i); if (this.face(who) && k >= 0 && k < 40) this.on('said', { who, i: k }); return; }
    if (this.host) { if (d.k === 'G') this.guest(who, d, n); else if (d.k === 'X') this.leaves(who, !!d.f, n); return; }
    if (d.k === 'X' && this.S && who === this.S.h) { if (!d.f) this.finish('host'); else { this.heard = Math.min(this.heard, stamp() - PARTY.quiet); this.tick(); } return; } /* f: the page was closed, perhaps only for a moment */
    if (d.k === 'L' && this.S && who === this.S.h && this.S.m && d.m === this.S.m.i && d.g && typeof d.g === 'object') { this.notes(d.g); return; }
    if (d.k === 'S') this.news(who, d, n);
  }
  /* a page that is closed says goodbye. There is no time to lock anything then, so it lies ready */
  async farewell() { if (!this.wire.put || this.farewellAt && stamp() - this.farewellAt < 5) return; this.farewellAt = stamp(); this.bye = await this.wire.put({ k: 'X', f: 1 }, true); }
  closing() { if (this.bye && !this.shut) this.wire.throw_(this.bye); }
  say(i) { this.wire.say({ k: 'T', i }); this.on('said', { who: this.me, i }); }
  line() { const ok = this.wire.up > 0; if (ok && !this.lineOk) this.send(); if (ok !== this.lineOk) { this.lineOk = ok; this.on('line', ok); } }
  wake() { if (this.shut) return; this.wire.wake(); this.heard = Math.max(this.heard, stamp() - 4); this.send(); }
  rest(on) { if (this.away === on) return; this.away = on; this.changed(); }

  /* ---- what everybody does ---- */
  get S() { return this.S_; }
  set S(v) { this.S_ = v; if (v) { const K = this.seen = this.seen || new Map(); v.w.forEach((m, i) => K.set(m[0], [m, i])); } } // whoever has been here keeps their name, even after they left
  face(id) { const S = this.S; if (!S) return null; const i = S.w.findIndex(x => x[0] === id), o = i < 0 ? this.seen.get(id) : null, m = o ? o[0] : S.w[i]; return m ? { id: m[0], name: m[1], side: m[2], crew: m[3], ready: !o && m[4] === S.g, st: o ? 2 : this.hushed && m[0] === S.h ? 1 : m[5], away: !!m[6], pal: m[7] || '', lead: m[0] === S.h, me: m[0] === this.me, no: o ? o[1] : i } : null; }
  get all() { return this.S ? this.S.w.map(m => this.face(m[0])) : []; }
  get ready() { return !!this.S && this.set === this.S.g; }
  call(name) { this.name = tidyName(name) || this.name; this.changed(); } dress(crew) { this.crew = [...crew]; const m = this.S && this.S.w.find(x => x[0] === this.me); if (m) m[3] = [...crew]; /* at once, for me */ this.changed(); } prepare(on) { this.set = on ? this.S.g : -1; const m = this.S.w.find(x => x[0] === this.me); if (m) m[4] = this.set; this.changed(); } cross(side) { this.side = side; this.sideAt = stamp(); if (this.host) { const me = this.people.get(this.me); if (this.room(side)) me.side = side; } this.changed(); }
  changed() { if (this.host) { this.self(); this.change(); } else this.send(); }
  plays(M) { return [...M.a, ...(M.b || [])].some(x => x[1] === this.me); }
  /* do I sit on the other side of the table? */
  flip(M = this.m) { return !!(M && M.b) && M.b.some(x => x[1] === this.me); }
  /* whose fighter is this? As I see it: side 0 is mine */
  owner(u, M = this.m) { const L = M && (u.side ^ (this.flip(M) ? 1 : 0) ? M.b : M.a); return L && L[u.slot] ? L[u.slot][1] : ''; }
  /* the fight as I see it */
  deal(M = this.m) {
    const F = this.flip(M), kit = x => { const r = {}; SLOTS.forEach((k, i) => { r[k] = x[3][i]; }); return Grow.kit({ ...Grow.fresh(), lv: { [x[0]]: x[2] }, rk: { [x[0]]: r }, two: x[4] ? { [x[0]]: 1 } : {}, use: x[4] ? { [x[0]]: 1 } : {} }, x[0]); }, a = M.a.map(kit), b = M.b && M.b.map(kit), ids = L => L.map(x => x[0]);
    return { allies: ids(F ? M.b : M.a), rivals: M.b ? ids(F ? M.a : M.b) : M.r.rivals, kits: F ? [b, a] : [a, b || null], round: M.b ? { ...Against.round, rivals: ids(F ? M.a : M.b) } : M.r, duel: !!M.b, seed: M.s, flip: F, lead: F ? 1 - M.l : M.l, shared: true };
  }
  /* this is the fight that all of it is about. Who comes late catches up first, in one go and unseen */
  field(b) { this.b = b; this.mine = null; this.marks = {}; }
  replay(make) {
    const b = make(), step = () => { let k = 0; while (!b.over && k++ < 40000) { b.update(0.05); if (b.phase === 'pick') return; } }; step(); let t = 1; while (!b.over && this.log[t] && b.turn === t) { this.right(b, this.log[t]); this.play(b, this.log[t]); step(); t++; } return b;
  }
  /* a new turn: pick away */
  turn() { const b = this.b, t = b.turn; this.marks = { [t]: b.atStart }; this.health = b.units.map(u => u.hp); this.mine = { t, p: [], l: 0 }; this.c++; this.turnAt = stamp(); if (this.host && this.H.m) { const M = this.H.m; M.t = t; M.p = [[], []]; M.k = []; M.c = {}; M.d = this.marks[t]; this.weigh(); this.change(); } else this.send(); if (this.log[t]) setTimeout(() => { if (this.b === b && b.turn === t && b.phase === 'pick') this.on('orders', t); }, 0); /* not before the computer has picked, too */ }
  wrote(b = this.b) { const F = this.flip(); return b.sides[0].picks.filter(o => this.owner(o.u) === this.me).map(o => [o.u.slot, o.key, o.target ? o.target.side ^ (F ? 1 : 0) : 0, o.target ? o.target.slot : -1]); }
  picked() { if (!this.mine) return; this.mine.p = this.wrote(); this.c++; if (this.host) { this.weigh(); this.change(); } else this.send(); }
  lock(on) { if (!this.mine || !!this.mine.l === on) return; this.mine.l = on ? 1 : 0; this.mine.p = this.wrote(); this.c++; if (this.host) { this.weigh(); this.change(); } else this.send(); }
  /* who is not done yet */
  waiting() { const S = this.S, M = S && S.m; if (!M || !this.b) return []; const k = new Set(M.t === this.b.turn ? M.k : []); if (this.mine && this.mine.l) k.add(this.me); return [...new Set([...M.a, ...(M.b || [])].map(x => x[1]))].map(id => this.face(id)).filter(f => f && f.st === 0 && !k.has(f.id)); }
  /* what my side has picked so far, whoever it was. Mine are only taken from there once they have arrived */
  team() {
    const M = this.S.m, b = this.b, F = this.flip(); if (!M || !this.m || M.i !== this.m.i || M.t !== b.turn || b.phase !== 'pick') return; const L = M.p[F ? 1 : 0], own = (M.c[this.me] || 0) >= this.c, at = (s, n) => b.units.find(u => u.side === (s ^ (F ? 1 : 0)) && u.slot === n);
    for (const u of b.live(0)) { const mine = this.owner(u) === this.me; if (mine && !own) continue; const e = L.find(x => x[0] === u.slot), o = u.pick; if (!e) { if (o) { b.drop(u); if (mine) { this.mine.p = this.wrote(); this.mine.l = 0; this.c++; this.on('short', { u, o }); this.send(); } } continue; } const t = e[3] < 0 ? null : at(e[2], e[3]); if (o && o.key === e[1] && o.target === t) continue; if (!mine) b.pick(u, e[1], t); } // if the energy is not there yet, a pick of mine is about to be turned down
    const order = s => { const i = L.findIndex(x => x[0] === s.u.slot); return i < 0 ? 9 : i; }; b.sides[0].picks.sort((p, q) => order(p) - order(q));
  }
  /* the picks of a turn become its moves */
  play(b, e) {
    const M = this.m || this.S.m, F = this.flip(M) ? 1 : 0, at = (s, n) => b.units.find(u => u.side === (s ^ F) && u.slot === n); for (const s of M.b ? [0, 1] : [0]) { const L = e[s], side = s ^ F; for (const u of b.live(side)) { const o = u.pick, w = L.find(x => x[0] === u.slot); if (o && (!w || w[1] !== o.key || o.target !== (w[3] < 0 ? null : at(w[2], w[3])))) b.drop(u); } for (const [n, k, ts, tn] of L) { const u = at(s, n); if (u && !u.pick) b.pick(u, k, tn < 0 ? null : at(ts, tn)); } b.sides[side].picks.sort((p, q) => L.findIndex(x => x[0] === p.u.slot) - L.findIndex(x => x[0] === q.u.slot)); } b.go();
  }
  /* do the notes of this turn belong to the same fight as mine? If not, the numbers of whoever keeps the list count */
  check(t) { const e = this.log[t]; return this.host || !e || !this.marks || !this.marks[t] || this.right(this.b, e); }
  right(b, e) { if (!e[2] || e[2] === b.atStart) return true; const F = this.flip() ? 1 : 0; if (Array.isArray(e[3])) b.units.forEach(u => { const v = e[3][(u.side ^ F) * 3 + u.slot]; if (Number.isFinite(v) && !u.ko && v > 0) u.hp = Math.min(u.maxHp, v); }); this.righted = (this.righted || 0) + 1; return false; }
  /* it is over, as I see it */
  done(how) { const M = this.host && this.H.m; this.skip = this.m && this.m.i; /* the others may still be watching it */ this.b = null; this.mine = null; this.m = null; if (M && M.e === undefined) { M.e = how === 'draw' ? 2 : how === 'win' ? 0 : 1; this.tally(M); this.change(); } else if (!this.host) this.send(); }
  notes(g) { let n = 0; for (const t in g) if (!this.log[t] && Array.isArray(g[t]) && +t > 0 && +t < 999) { this.log[t] = g[t]; n++; } if (n) { this.keep(); this.come(); if (this.b && this.log[this.b.turn] && this.b.phase === 'pick') this.on('orders', this.b.turn); } }
  /* what is needed to come back */
  keep() { this.on('keep', this.host ? { host: 1, code: this.code, me: this.me, H: this.H, people: [...this.people.values()].map(p => ({ id: p.id, name: p.name, side: p.side, crew: p.crew, y: p.y, st: p.st, pal: p.pal })), log: this.log } : { code: this.code, me: this.me, log: this.log, of: this.logOf }); }
  tick() {
    const t = stamp(); if (this.shut) return; if (t - (this.beatAt || -99) > PARTY.beat) this.send();
    if (this.host) { if (t - this.since > 6) this.wire.widen(); let ch = false; for (const p of this.people.values()) { if (p.id === this.me) continue; const q = t - p.at; if (p.st === 0 && q > PARTY.quiet) { p.st = 1; ch = true; } if (q > PARTY.gone && !(this.H.m && this.H.m.e === undefined && this.sits(p.id))) { this.people.delete(p.id); ch = true; } } if (ch) { this.weigh(); this.change(); } else if (this.H.m && this.b) this.weigh(); return; }
    if (!this.S) { if (t - (this.beatAt || 0) > 2.2) this.send(); if (t - this.since > 5) this.wire.widen(); return; }
    const q = t - this.heard, hush = q > PARTY.quiet; if (hush !== this.hushed) { this.hushed = hush; this.on('state'); } if (hush && t - (this.beatAt || 0) > 2.2) this.send(); if (q > PARTY.quiet / 2) this.wire.widen(); if (q > PARTY.lost) this.finish('lost'); else if (this.need() && t - (this.beatAt || 0) > 1.5) this.send();
  }
  finish(why) { if (this.shut) return; this.leave(true); this.on('closed', why); }
  leave(quiet) { if (this.shut) return; const w = this.wire; if (!quiet) for (const ms of [0, 250, 600]) setTimeout(() => w.say({ k: 'X' }), ms); /* this one has to arrive */ this.shut = true; clearInterval(this.clock); clearTimeout(this.going); if (quiet) w.close(); else setTimeout(() => w.close(), 900); this.on('keep', null); }

  /* ---- as a guest ---- */
  news(who, d, n) {
    if (this.S && who !== this.S.h && !this.hushed || this.S && who === this.S.h && n <= this.sn) return; if (d.h !== who || !Array.isArray(d.w) || !d.w.every(m => Array.isArray(m) && typeof m[0] === 'string' && Array.isArray(m[3]))) return;
    const why = d.x !== rulesMark() || d.v !== PARTY.v ? 'version' : d.q && d.q[this.me]; if (why) return this.finish(why); if (!d.w.some(m => m[0] === this.me)) { this.heard = stamp(); if (this.S && this.in) { this.in = false; this.send(); } return; } /* not on the list yet */
    d.w = d.w.map(m => [String(m[0]), tidyName(m[1]) || 'Player', m[2] === 1 ? 1 : 0, m[3].filter(x => FIGHTERS[x]).slice(0, 3), m[4], m[5] | 0, m[6] ? 1 : 0, /^[0-9a-f]{64}$/.test(m[7]) ? m[7] : '']); const first = !this.S; this.S = d; this.sn = n; this.heard = stamp(); this.hushed = false; this.in = true; this.wire.calling = false; if (this.side >= 0 && this.face(this.me).side === this.side) this.side = -1; const M = d.m;
    if (this.m && (!M || M.i !== this.m.i)) { this.skip = this.m.i; this.m = this.b = this.mine = null; this.on('ended', { why: 'missed' }); } // I was away for so long that the others have begun another one
    if (M && M.g) { if (this.logOf !== M.i) { this.log = {}; this.logOf = M.i; } this.notes(M.g); } if (first) this.keep(); this.come(); if (this.b && this.m) this.team(); this.on('state'); if (M && M.e !== undefined && M.q && this.m && this.m.i === M.i) this.on('ended', { win: M.e === (this.flip() ? 1 : 0), why: 'left' });
  }
  /* there is a fight, and I am in it: in with me, as soon as I know everything that has happened so far */
  come() { const M = this.S && this.S.m; if (this.host || !M || M.e !== undefined || this.m || !this.plays(M) || this.need() || this.skip === M.i) return; this.m = M; this.set = -1; this.on('match', M); }

  /* ---- keeping the list ---- */
  list() { const H = this.H, M = H.m; return { k: 'S', v: PARTY.v, x: rulesMark(), i: H.i, h: this.me, o: H.o, f: H.f ? 1 : 0, e: H.e, u: H.u, g: H.g, d: H.d, q: H.q, z: H.z, w: this.on_.map(p => [p.id, p.name, p.side, p.crew, p.set, p.st, p.away ? 1 : 0, p.pal || '']), m: M ? { ...M, g: Object.fromEntries(Object.entries(this.log).slice(-PARTY.keep)) } : null }; }
  /* nobody plays against nobody: if a side has run empty, whoever came last goes over */
  share() { const H = this.H, L = this.on_; if (H.o !== 'duel' || L.length < 2 || (H.m && H.m.e === undefined)) return; for (const s of [0, 1]) if (!L.some(p => p.side === s)) L[L.length - 1].side = s; }
  change() { if (!this.host || this.shut) return; this.share(); if (this.H.o === 'coop') this.H.d = Together.apart(this.H.d, seatsOf(this.list(), 0).map(s => s.id)); this.start(); this.S = this.list(); if (this.b && this.m) this.team(); this.send(); this.keep(); this.on('state'); }
  room(side) { return this.on_.filter(p => p.side === side).length < PARTY.trio; }
  sits(id) { const M = this.H.m; return !!M && [...M.a, ...(M.b || [])].some(x => x[1] === id); }
  get most() { return this.H.o === 'coop' ? PARTY.trio : PARTY.most; }
  guest(who, d, n) {
    const H = this.H, t = stamp(); let p = this.people.get(who), ch = false; if (p && n <= p.n) return; if (d.v !== PARTY.v || d.x !== rulesMark()) { if (!H.q[who]) { H.q[who] = 'version'; this.change(); } return; } const name = tidyName(d.a) || 'Player', crew = Array.isArray(d.w) ? [...new Set(d.w.filter(x => FIGHTERS[x]))].slice(0, 3) : []; if (crew.length !== 3) return;
    if (!p) { // somebody new, or somebody who was here before and comes back with another page
      const old = [...this.people.values()].find(q => q.id !== this.me && q.st > 0 && q.name === name); if (old) { this.people.delete(old.id); p = { ...old, id: who }; if (H.z[old.id]) { H.z[who] = H.z[old.id]; delete H.z[old.id]; } const M = H.m; if (M) for (const L of [M.a, M.b || []]) for (const x of L) if (x[1] === old.id) x[1] = who; }
      else { if (this.on_.length >= this.most) { if (!H.q[who]) { H.q[who] = 'full'; this.change(); } return; } p = { id: who, side: this.on_.filter(q => q.side === 0).length <= this.on_.filter(q => q.side === 1).length ? 0 : 1, st: 0, n: 0, set: -1 }; }
      delete H.q[who]; this.people.set(who, p); ch = true; this.fresh = who;
    }
    let nm = name, k = 2; while ([...this.people.values()].some(q => q.id !== who && q.name === nm)) nm = tidyName(name.slice(0, PARTY.name - 2)) + ' ' + k++; p.n = n; p.at = t; const set = d.r === H.g ? H.g : -1, away = !!d.z;
    if (p.name !== nm || p.crew && p.crew.join() !== crew.join() || !p.crew || p.set !== set || p.st !== 0 || p.away !== away) ch = true; Object.assign(p, { name: nm, pal: typeof d.j === 'string' && /^[0-9a-f]{64}$/.test(d.j) ? d.j : '', crew, y: d.y && typeof d.y === 'object' ? d.y : {}, set, st: 0, away }); if ((d.s === 0 || d.s === 1) && d.s !== p.side && this.room(d.s)) { p.side = d.s; ch = true; }
    const same = H.m && d.m === H.m.i; if (same && (p.c !== d.c || p.t !== d.t || p.m !== d.m)) { if (p.t !== d.t || p.m !== d.m) p.tAt = t; Object.assign(p, { m: d.m, t: d.t | 0, c: d.c, p: Array.isArray(d.p) ? d.p.filter(x => Array.isArray(x) && x.length === 4 && typeof x[1] === 'string').slice(0, 3) : [], l: !!d.l }); this.weigh(); ch = true; } else if (!same) { p.m = ''; p.t = 0; }
    const from = Math.floor(+d.h) || 0; if (from > 0 && H.m && from <= H.m.t && !(p.fedAt && t - p.fedAt < 1.2)) { p.fedAt = t; const g = {}; for (const q in this.log) if (+q >= from) g[q] = this.log[q]; if (Object.keys(g).length) this.wire.say({ k: 'L', m: H.m.i, g }); } if (ch) this.change(); else if (!this.S.w.some(m => m[0] === who)) this.change();
  }
  /* who has won how often, friend against friend */
  tally(M) { if (M.b && M.e < 2) for (const id of new Set((M.e ? M.b : M.a).map(x => x[1]))) this.H.z[id] = (this.H.z[id] || 0) + 1; }
  /* f: only the page was closed. Perhaps they are back in a moment */
  leaves(who, f, n) {
    const p = this.people.get(who), M = this.H.m; if (!p || p.st === 2 || f && n < p.n - 20000) return; const on = M && M.e === undefined && this.sits(who); if (f) { p.st = 1; p.at = Math.min(p.at, stamp() - PARTY.quiet); } else if (on) p.st = 2; else this.people.delete(who);
    if (on && !f) { const left = L => L.some(x => { const q = this.people.get(x[1]); return q && q.st < 2; }); if (M.b && !left(M.b) || M.b && !left(M.a)) { M.e = left(M.a) ? 0 : 1; M.q = 1; this.tally(M); this.change(); if (this.m) this.on('ended', { win: M.e === 0, why: 'left' }); return; } this.weigh(); } this.change();
  }
  mode(o) { if (this.H.o === o || o === 'coop' && this.on_.length > PARTY.trio) return; this.H.o = o; if (o === 'duel') [...this.on_].forEach((p, i) => { p.side = i % 2; }); this.change(); }
  option(k, v) { this.H[k] = v; this.change(); } redraw() { this.H.d = Together.draw(this.on_.flatMap(p => p.crew)); this.change(); }
  swap(side) { this.H.u[side] = this.H.u[side] ? 0 : 1; this.change(); }
  /* everybody is here and ready: off we go */
  start() {
    const H = this.H, L = this.on_, here = L.filter(p => p.st === 0); if (H.m && H.m.e === undefined) return; if (here.length < 2 || L.some(p => p.st === 0 && p.set !== H.g) || L.some(p => p.st === 1)) return; if (H.o === 'duel' && ![0, 1].every(s => L.some(p => p.side === s))) return;
    const S = this.list(), paper = x => { const p = this.people.get(x.who), y = (p.id === this.me ? this.papers() : p.y || {})[x.id] || [], n = (v, a, b) => Math.max(a, Math.min(b, Math.floor(+v) || a)), even = H.o === 'duel' && H.f; return [x.id, x.who, even ? 1 : n(y[0], 1, GROW.top), [0, 1, 2, 3].map(i => (even ? 1 : n(Array.isArray(y[1]) ? y[1][i] : 1, 1, GROW.ranks))), y[2] ? 1 : 0]; }, a = seatsOf(S, 0).map(paper), b = H.o === 'duel' ? seatsOf(S, 1).map(paper) : null;
    const worth = L => L.reduce((n, x) => n + x[2] + Math.round(x[3].reduce((q, r) => q + r - 1, 0) / 3), 0) / 3, seed = crypto.getRandomValues(new Int32Array(1))[0]; H.g++; this.log = {}; this.set = -1; for (const p of L) p.set = -1; H.q = {};
    H.m = { i: short(8), s: seed, l: seed & 1, a, b, r: b ? null : Together.round(worth(a), H.e, H.d), t: 0, p: [[], []], k: [], c: {} }; for (const p of L) Object.assign(p, { m: '', t: 0, p: [], l: false, c: 0, tAt: stamp() }); this.m = H.m; this.turnAt = stamp(); setTimeout(() => { if (!this.shut) this.on('match', this.m); }, 0);
  }
  /* what a team can do with what it has. Whoever came first goes first */
  sift(b, side, L) {
    const s = b.sides[side]; let left = s.full, sun = false; return L.filter(([n, k, ts, tn]) => { const u = b.units.find(x => x.side === side && x.slot === n); if (!u || u.ko || u.stun > 0 || b.charging(u)) return false; const mv = k === 'guard' ? GUARD : k === 'quick' || k === 'strong' || k === 'skill' || k === 'sky' ? u.f[k] : null; if (!mv) return false; if (mv.target === 'one' && !(ts === 1 - side && b.units.some(x => x.side === ts && x.slot === tn && !x.ko))) return false; if (k === 'sky') { if (sun || s.gauge < 100) return false; return sun = true; } if ((k === 'strong' || k === 'skill') && b.sum(u, 'bound') > 0) return false; if (k === 'skill' && u.uses.skill + (u.pick && u.pick.key === 'skill' ? 1 : 0) <= 0) return false; if (mv.cost > left) return false; left -= mv.cost; return true; });
  }
  /* everybody's picks are put together; and if nobody is missing any more, the turn begins */
  weigh() {
    const M = this.H && this.H.m, b = this.b; if (!M || M.e !== undefined || !b || b.phase !== 'pick' || b.over || b.turn !== M.t || this.log[M.t] || !this.mine) return; const t = stamp(), people = this.people, of = id => id === this.me ? { ...this.mine, m: M.i, c: this.c, l: !!this.mine.l, tAt: this.turnAt } : people.get(id), here = id => id === this.me || !!(people.get(id) && people.get(id).st === 0), need = new Set();
    for (const s of M.b ? [0, 1] : [0]) {
      let L = M.p[s]; for (const id of new Set((s ? M.b : M.a).map(x => x[1]))) { const g = of(id), want = g && here(id) && g.m === M.i && g.t === M.t ? g.p.filter(w => (s ? M.b : M.a)[w[0]] && (s ? M.b : M.a)[w[0]][1] === id) : []; L = L.filter(e => e[4] !== id || want.some(w => w[0] === e[0])); for (const w of want) { const i = L.findIndex(e => e[0] === w[0]); if (i >= 0) L[i] = [...w, id]; else L.push([...w, id]); } if (here(id)) { need.add(id); if (g.m === M.i && g.t === M.t) M.c[id] = g.c; } } M.p[s] = this.sift(b, s, L);
    }
    const late = id => { const g = of(id), at = g.m === M.i && g.t === M.t ? Math.max(g.tAt || 0, this.turnAt) : this.turnAt + PARTY.grace; return t - at > PARTY.pick + (id === this.me ? 0 : PARTY.grace / 2); }; M.k = [...need].filter(id => { const g = of(id); return g.m === M.i && g.t === M.t && g.l; }); const slow = [...need].filter(id => !M.k.includes(id) && late(id)); if (M.k.length + slow.length < need.size) return;
    const e = [[], [], M.d, this.health.map(h => Math.round(h * 10) / 10)]; for (const s of M.b ? [0, 1] : [0]) { const L = M.p[s].map(x => x.slice(0, 4)), who = s ? M.b : M.a, free = [0, 1, 2].filter(n => !here(who[n][1]) || slow.includes(who[n][1]) && of(who[n][1]).t !== M.t); e[s] = [...L, ...this.help(b, s, free, L)]; }
    this.log[M.t] = e; this.S = this.list(); this.send(); this.keep(); this.on('orders', M.t);
  }
  /* for whoever is not there the computer picks, with the energy that the others have left */
  help(b, side, slots, L) { if (!slots.length) return []; const c = b.copy(); for (const u of c.units) if (u.side === side && u.pick) c.drop(u); const at = (s, n) => c.units.find(u => u.side === s && u.slot === n); for (const [n, k, ts, tn] of L) c.pick(at(side, n), k, tn < 0 ? null : at(ts, tn)); const out = []; for (const p of c.advise(side, u => slots.includes(u.slot))) if (!p.u.pick && c.pick(p.u, p.key, p.target) === 'ok') { const o = p.u.pick; out.push([o.u.slot, o.key, o.target ? o.target.side : 0, o.target ? o.target.slot : -1]); } return out; }
  restore(was) { const H = was.H; this.H = H; H.z = H.z || {}; this.log = was.log || {}; const t = stamp(); for (const p of was.people || []) this.people.set(p.id, { ...p, kit: null, n: 0, at: p.id === this.me ? t : t - PARTY.quiet + 8, set: -1, m: '', t: 0, c: 0, p: [] }); this.self(); this.people.get(this.me).st = 0; if (H.m && H.m.e === undefined) { this.back = true; this.m = H.m; } }
}

rulesMark();

if (typeof module !== 'undefined') module.exports = { PARTY, Party, Together, Against, seatsOf, tidyName, rulesMark };
