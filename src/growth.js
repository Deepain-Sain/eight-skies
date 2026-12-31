/* ------------------------------------------------------------------
   What the fights are for. Every fighter has a level (health and
   strength), four moves with a rank each, and a second move that can
   be learned and then taken along in place of the first.
     light    from every fight; it raises levels
     finds    one kind for each world; they raise ranks and teach
              second moves to the fighters of that world
   Everybody can be played from the start. All of this only makes them
   better. Nothing here can be bought.
------------------------------------------------------------------- */
const GROW = {
  top: 30, per: 0.04, light: L => 60 + 25 * L,        // from one level to the next
  near: 2,                                            // up to this far below your best, a level costs half: the others show how it is done
  ranks: 5, rank: 0.07, bits: [0, 4, 8, 14, 22],      // to rank II, III, IV and V
  glow: 3,                                            // a rank of a move that has no number to grow: so much sun
  learn: { bits: 10, light: 200, level: 3 },          // the second move
};
const FINDS = { kiln: ['cinder', 'cinders'], dusk: ['hour', 'hours'], grove: ['seed', 'seeds'], stone: ['chip', 'chips'], storm: ['spark', 'sparks'], gale: ['feather', 'feathers'], tide: ['pearl', 'pearls'], prism: ['shard', 'shards'] };
/* the weather of a place: one rule that holds for both sides */
const TWISTS = {
  heat:    { name: 'Heat',           icon: 'burn',   text: 'Everybody loses 3% of their health at the end of every turn.' },
  ripe:    { name: 'Ripe',           icon: 'regen',  text: 'All healing is half as strong again.' },
  charged: { name: 'Charged air',    icon: 'haste',  text: 'Suns fill 40% faster, yours and theirs.' },
  slack:   { name: 'Slack water',    icon: 'crack',  text: 'Marks last 2 turns longer.' },
  wind:    { name: 'Tailwind',       icon: 'points', text: 'Both teams have 1 more energy every turn.' },
  walls:   { name: 'Old walls',      icon: 'shield', text: 'Everybody starts behind a shield.' },
  glass:   { name: 'Glass',          icon: 'atkup',  text: 'Every hit does 20% more, yours and theirs.' },
  still:   { name: 'Standing still', icon: 'calm',   text: 'A move used twice in a row loses nothing.' },
  /* and those of the night */
  moon:    { name: 'Moonlight',      icon: 'sun',    text: 'After a Skybreak, a sun begins again at a third. Yours and theirs.' },
  page:    { name: 'A clean page',   icon: 'calm',   text: 'Whatever is put on somebody stays 1 turn longer, good or bad.' },
  echo:    { name: 'Echo',           icon: 'crack',  text: 'Marks do half as much again when they go off.' },
  /* and those of the glasshouse */
  small:   { name: 'Small steps',    icon: 'haste',  text: 'Light moves hit 30% harder, yours and theirs.' },
  copies:  { name: 'In two copies',  icon: 'due',    text: 'From the second attack on the same fighter in a turn, every hit does 25% more.' },
  breath:  { name: 'One long breath', icon: 'ramp',  text: 'Whoever guards hits 40% harder with their next attack.' },
  closing: { name: 'It closes again', icon: 'closes', text: 'At the end of every turn, everybody gets back a quarter of what they lost in it.' },
  bloom:   { name: 'In bloom',       icon: 'sun',    text: 'Both suns fill by another 7% at the end of every turn.' },
  heavy:   { name: 'Heavy ground',   icon: 'atkup',  text: 'Whoever has more than half of their health left takes 20% more.' },
};
const ROMAN = ['', 'I', 'II', 'III', 'IV', 'V'], SLOTS = ['quick', 'strong', 'skill', 'sky'];
/* the same move, k times as good: what it does in numbers grows, what it does by the piece (energy, turns) stays */
const better = (m, k, r) => {
  const o = { ...m, rank: r }; for (const n of ['power', 'cross', 'solo']) if (m[n]) o[n] = m[n] * k; if (m.copy) o.copy = Object.fromEntries(Object.entries(m.copy).map(([a, v]) => [a, typeof v === 'number' ? v * k : v]));
  if (m.do) o.do = m.do.map(e => { const v = e.v; if (typeof v !== 'number') return e; if (e.k === 'heal' || e.k === 'shield' || e.k === 'leech' || e.k === 'revive') return { ...e, v: Math.min(1, v * k), ...(e.or ? { or: e.or * k } : {}) }; if (e.k === 'rewind') return { ...e, least: e.least ? e.least * k : e.least }; if (e.k === 'sun' || e.k === 'steal' || e.k === 'dim') return { ...e, v: Math.round(v * k) }; if (e.k === 'crush') return { ...e, v: Math.min(0.4, v * k) }; if (e.k === 'mod' && (SLOW[e.m] || e.m === 'parry')) return { ...e, v: v * k }; if (e.k === 'mod' && v < 1 && !(e.m === 'atk' && v < 0 && e.to === 'self') && !(e.m === 'def' && v < 0 && e.to === 'self')) return { ...e, v: Math.max(-0.9, Math.min(e.m === 'ward' ? 1 : 0.9, v * k)) }; return e; });
  if (flat(m)) o.glow = GROW.glow * (r - 1); return o;
};
/* some moves have no number that could grow (nobody can be more out of reach than out of reach). Their ranks fill the sun instead */
const flat = m => !m.power && !m.copy && !(m.do || []).some(e => typeof e.v === 'number' && (['heal', 'shield', 'leech', 'revive', 'sun', 'steal', 'dim', 'crush'].includes(e.k) || (e.k === 'rewind' && e.least) || (e.k === 'mod' && (SLOW[e.m] === 1 || e.m === 'due' || e.m === 'parry' || e.v < 1))));
const Grow = {
  fresh: () => ({ light: 0, bits: Object.fromEntries(WORLD_IDS.map(w => [w, 0])), lv: {}, rk: {}, two: {}, use: {} }),
  level: (g, id) => g.lv[id] || 1, rank: (g, id, k) => (g.rk[id] && g.rk[id][k]) || 1, knows: (g, id) => !!g.two[id], uses: (g, id) => !!(g.two[id] && g.use[id]),
  /* one number for how far somebody has come: the levels, and a level for every three ranks */
  worth(g, id) { let r = 0; for (const k of SLOTS) r += this.rank(g, id, k) - 1; return this.level(g, id) + Math.round(r / 3); },
  /* the fighter as they are now */
  kit(g, id) {
    const f = FIGHTERS[id], L = this.level(g, id), up = 1 + GROW.per * (L - 1), o = { ...f, hp: Math.round(f.hp * up), atk: f.atk * up, level: L }; if (this.uses(g, id)) o[f.slot] = f[f.second];
    for (const k of SLOTS) { const r = this.rank(g, id, k); if (r > 1) o[k] = better(o[k], 1 + GROW.rank * (r - 1), r); } return o;
  },
  best: g => Math.max(1, ...Object.values(g.lv)), price(g, id) { const L = this.level(g, id), v = GROW.light(L); return L <= this.best(g) - GROW.near ? Math.round(v / 10) * 5 : v; },
  /* why something cannot be had yet: '' if it can */
  canLevel(g, id) { const L = this.level(g, id); return L >= GROW.top ? 'top' : g.light < this.price(g, id) ? 'light' : ''; },
  levelUp(g, id) { if (this.canLevel(g, id)) return false; const L = this.level(g, id); g.light -= this.price(g, id); g.lv[id] = L + 1; return true; },
  canRank(g, id, k) { const r = this.rank(g, id, k); return r >= GROW.ranks ? 'top' : g.bits[FIGHTERS[id].world] < GROW.bits[r] ? 'bits' : ''; },
  rankUp(g, id, k) { if (this.canRank(g, id, k)) return false; const r = this.rank(g, id, k); g.bits[FIGHTERS[id].world] -= GROW.bits[r]; (g.rk[id] || (g.rk[id] = {}))[k] = r + 1; return true; },
  canLearn(g, id) { return g.two[id] ? 'top' : this.level(g, id) < GROW.learn.level ? 'level' : g.bits[FIGHTERS[id].world] < GROW.learn.bits ? 'bits' : g.light < GROW.learn.light ? 'light' : ''; },
  learn(g, id) { if (this.canLearn(g, id)) return false; g.bits[FIGHTERS[id].world] -= GROW.learn.bits; g.light -= GROW.learn.light; g.two[id] = 1; g.use[id] = 1; return true; },
  /* is there anything to do for this fighter right now? */
  any(g, id) { return !this.canLevel(g, id) || !this.canLearn(g, id) || SLOTS.some(k => !this.canRank(g, id, k)); },
  /* an old or damaged save is put right */
  mend(g) { const o = this.fresh(); if (!g || typeof g !== 'object') return o; const n = (v, a, b) => Math.max(a, Math.min(b, Math.floor(+v) || 0)); o.light = n(g.light, 0, 1e9); for (const w of WORLD_IDS) o.bits[w] = n(g.bits && g.bits[w], 0, 1e9); for (const id of ROSTER) { const L = n(g.lv && g.lv[id], 0, GROW.top); if (L > 1) o.lv[id] = L; const R = g.rk && g.rk[id]; if (R) for (const k of SLOTS) { const r = n(R[k], 0, GROW.ranks); if (r > 1) (o.rk[id] || (o.rk[id] = {}))[k] = r; } if (g.two && g.two[id]) o.two[id] = 1; if (g.use && g.use[id]) o.use[id] = 1; } if (g.given) o.given = 1; return o; },
};
