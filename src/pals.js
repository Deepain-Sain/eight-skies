/* ------------------------------------------------------------------
   Friends: who they are, and how they find each other again without a
   link. No screens in here (those are in palbook.js).

   Everybody has a key of their own, made on their device the first
   time they look at their friends. The friend code comes out of its
   public half, so a code cannot be taken over by somebody else. At the
   relays (see wire.js) lie small notes, all of them locked:

     the card   whose code this is: a name. It opens with the code
     a letter   from me to one other player, and only the two of us can
                open it: do I want us to be friends, what am I called,
                where does my light shine, do I invite you to my party.
                There is one for each friend; a new one takes the place
                of the old one
     a light    "I am here", once a minute, for friends only. Nobody
                keeps it

   Two players are friends when each has written to the other that they
   want to be. Letters lie there until they are fetched, so nobody has
   to be there at the same moment. And because they do, a list that was
   lost comes back by itself for whoever still has their key.

     new Pals({ me, name, doing, keep, on })
       find(code)           who has this code? { id, name }, null for nobody, 'line' without a connection
       ask(id, name)        I would like us to be friends. Also says yes to somebody who has asked
       refuse(id)           no, and do not ask me again
       remove(id)           no longer friends
       invite(id, code)     come to my party. uninvite(): too late
       answer(id, yes)      to their invitation
       list()               everybody, in the order they should be shown
     on(what, d)   list  something has changed
                   ask   somebody would like to be friends
                   bond  two have become friends
                   call  an invitation. hush: it has been taken back
                   no    somebody cannot come right now
------------------------------------------------------------------- */
const PAL = { most: 60, beat: 55, gone: 135, call: 900, asks: 30, wait: 1500, link: 14 * 86400, keep: 400 * 86400, old: 40 * 86400, note: 30078, light: 25078 }; // seconds (wait: thousandths). note: a kind that relays keep, the newest of each only. light: one that they only pass on
const PalCode = {
  n: 8,
  read(t) { const s = String(t || ''), m = s.match(/[#?&]friend=([^&#\s]+)/i), c = (m ? decodeURIComponent(m[1]) : s).toUpperCase().replace(/[^A-Z0-9]/g, ''); return c.length === this.n && [...c].every(x => Code.abc.includes(x)) ? c : ''; },
  show: c => c.slice(0, 4) + ' ' + c.slice(4),
  async of(id) { const h = await Lock.hash('eight skies, the code of ' + id); let n = 0n, s = ''; for (const b of h.slice(0, 12)) n = n * 256n + BigInt(b); while (s.length < this.n) { s += Code.abc[Number(n % 27n)]; n /= 27n; } return s; },
};
const Lock = {
  async hash(...L) { const P = L.map(x => (typeof x === 'string' ? Bits.text.encode(x) : x)), b = new Uint8Array(P.reduce((n, x) => n + x.length, 0)); let i = 0; for (const x of P) { b.set(x, i); i += x.length; } return new Uint8Array(await crypto.subtle.digest('SHA-256', b)); },
  key: b => crypto.subtle.importKey('raw', b, 'AES-GCM', false, ['encrypt', 'decrypt']),
  /* who: whoever has written it. It does not open under another name */
  async shut(key, what, who = '') { const iv = crypto.getRandomValues(new Uint8Array(12)), c = new Uint8Array(await crypto.subtle.encrypt({ name: 'AES-GCM', iv, additionalData: Bits.text.encode(who) }, key, Bits.text.encode(JSON.stringify(what)))), b = new Uint8Array(12 + c.length); b.set(iv); b.set(c, 12); return Bits.to64(b); },
  async open(key, text, who = '') { try { if (typeof text !== 'string' || text.length > 4000) return null; const b = Bits.from64(text); return JSON.parse(Bits.back.decode(await crypto.subtle.decrypt({ name: 'AES-GCM', iv: b.subarray(0, 12), additionalData: Bits.text.encode(who) }, key, b.subarray(12)))); } catch (e) { return null; } },
  async slow(code) { const raw = await crypto.subtle.importKey('raw', Bits.text.encode(code), 'PBKDF2', false, ['deriveBits']), b = new Uint8Array(await crypto.subtle.deriveBits({ name: 'PBKDF2', hash: 'SHA-256', salt: Bits.text.encode('eight skies, a friend'), iterations: 200000 }, raw, 384)); return { key: await this.key(b.slice(0, 32)), at: Bits.hex(b.slice(32, 48)) }; },
};
const hexBytes = s => Uint8Array.from(s.match(/../g) || [], x => parseInt(x, 16)), isKey = (s, n = 64) => typeof s === 'string' && s.length === n && /^[0-9a-f]+$/.test(s);

/* the line to one relay that keeps notes */
class Desk extends Line {
  constructor(url, pals) { super(url, pals, false); this.mine = new Map(); this.sent = new Map(); this.out = []; }
  ask(name, f) { this.send(JSON.stringify(['REQ', name, f])); }
  listen() { const P = this.wire; this.mine = new Map(); this.post_(); this.ask('me', { kinds: [PAL.note], authors: [P.id], limit: 300 }); this.lights(); for (const q of P.looks) q.ask(this); }
  post_() { this.ask('in', { kinds: [PAL.note], '#x': [this.wire.inbox], limit: 300 }); } // the letters to me
  /* the lights of all my friends, in one request. Asked again, it takes the place of the old one */
  lights() { const L = [...this.wire.feeds.keys()]; if (L.length) this.ask('on', { kinds: [PAL.light], '#x': L, since: this.wire.now() - PAL.gone }); }
  words(d) {
    if (!Array.isArray(d)) return; const P = this.wire, [k, a, e] = d;
    if (k === 'EVENT' && e && typeof e === 'object') P.event(e, a, this); else if (k === 'EOSE') P.end(a, this);
    else if (k === 'OK') { const ev = this.sent.get(a); this.sent.delete(a); this.echo = performance.now(); if (e === false && ev && /rate|slow|limit/i.test(String(d[3])) && (ev.again = (ev.again || 0) + 1) < 4) setTimeout(() => this.post(ev), 9000 * ev.again); else if (e === false && !/duplicate|have|newer|replaced/i.test(String(d[3])) && ++this.no > 12) this.drop(600000); else if (e !== false) { this.no = 0; if (ev) ev.safe = (ev.safe || 0) + 1; } }
    else if (k === 'CLOSED') { P.end(a, this); if (a === 'in' || a === 'on') this.drop(120000); }
  }
  /* not all at once: relays do not like that */
  post(ev) { if (!this.out.includes(ev)) this.out.push(ev); if (!this.pace) this.pace = setTimeout(() => this.next(), 0); }
  next() { this.pace = 0; const ev = this.out.shift(); if (!ev) return; if (this.up) { this.sent.set(ev.id, ev); if (this.sent.size > 200) this.sent.delete(this.sent.keys().next().value); this.send(ev.text); } if (this.out.length) this.pace = setTimeout(() => this.next(), 140); }
  close() { clearTimeout(this.pace); this.pace = 0; this.out = []; super.close(); }
}

class Pals {
  /* me: { k: my secret, f: my light, L: { id: player } }, kept with the rest of the progress. Of each player: n name, s do I want it (1 yes, 0 no, -1 never again), o do they, t and r when my last letter and theirs were written, f their light, x when I left them, l last seen, v my invitation, c the last of theirs I know of, w my answer */
  constructor({ me, name = '', doing = () => 1, keep = () => {}, on = () => {}, relays = null }) { Object.assign(this, { me, name, doing, keep, on, relays: relays || RELAYS.near, lines: [], pairs: new Map(), feeds: new Map(), notes: new Map(), have: new Map(), seen: new Map(), looks: new Set(), off: 0, shut: false, code: '', id: '' }); }
  static fresh() { const k = Schnorr.keygen(); return { k: Bits.hex(k.secretKey), f: Pals.spark(), L: {} }; }
  static spark() { return Bits.hex(crypto.getRandomValues(new Uint8Array(16))); }
  static good(m) { return !!m && typeof m === 'object' && isKey(m.k) && isKey(m.f, 32) && !!m.L && typeof m.L === 'object'; }
  now() { return Math.floor((Date.now() + this.off) / 1000); }
  async open() {
    const t = performance.now(); this.key = hexBytes(this.me.k); this.id = Bits.hex(Schnorr.pub(this.key)); this.pair = Schnorr.keygen(); this.code = await PalCode.of(this.id); this.on('list'); const [inbox, door] = await Promise.all([Lock.hash('eight skies, letters for ' + this.id), Lock.slow(this.code), Promise.race([Wire.prototype.clock.call(this), new Promise(r => setTimeout(r, 2500))])]); this.inbox = Bits.hex(inbox).slice(0, 32); this.door = door; this.prune(); await this.tune(); if (this.shut) return; for (const [i, r] of Object.entries(this.me.L)) if (r.s === 1 && !r.t) await this.put(i);
    this.born = t; this.lines = this.relays.map(u => new Desk(u, this)); this.tick = setInterval(() => this.check(), 5000);
  }
  /* those I left long ago need not be remembered for ever */
  prune() { const L = this.me.L, T = Object.keys(L).filter(i => !isKey(i) || !L[i] || L[i].s < 1 && !(L[i].o > 0)).sort((a, b) => ((L[b] || 0).x || 0) - ((L[a] || 0).x || 0)); T.forEach((i, n) => { if (!isKey(i) || !L[i] || n > 90) delete L[i]; }); delete L[this.id]; }
  get up() { return this.lines.filter(l => l.up).length; }
  changed() { clearTimeout(this.soon); this.soon = setTimeout(() => { if (this.shut) return; if (this.up && !this.hello) { this.hello = true; setTimeout(() => this.shine(1), 250); } this.on('list'); }, 40); }

  /* ---- keys ---- */
  with(id) { let q = this.pairs.get(id); if (!q) this.pairs.set(id, q = (async () => { const h = await Lock.hash('eight skies, two friends', Schnorr.both(this.key, hexBytes(id))); return { key: await Lock.key(h), d: 'eight-skies-' + Bits.hex(await Lock.hash('the letter', h)).slice(0, 24) }; })()); return q; }
  async feed(f) { const h = await Lock.hash('eight skies, a light', hexBytes(f)); return { key: await Lock.key(h), at: Bits.hex(await Lock.hash('where it shines', h)).slice(0, 32) }; }
  /* whose lights do I look for? */
  async tune() { const F = new Map(), was = [...this.feeds.keys()].join(); for (const [id, r] of Object.entries(this.me.L)) if (r.s === 1 && r.o === 1 && isKey(r.f, 32)) { const q = await this.feed(r.f); F.set(q.at, { id, key: q.key }); } this.feeds = F; this.own = await this.feed(this.me.f); if ([...F.keys()].join() !== was) for (const l of this.lines) if (l.up) l.lights(); }

  /* ---- notes that stay ---- */
  async sign(kind, tags, content, at, k = this.key, pub = this.id) { const e = { kind, tags, created_at: at, content, pubkey: pub }, id = await Lock.hash(JSON.stringify([0, pub, at, kind, tags, content])), h = Bits.hex(id); return { id: h, at, text: JSON.stringify(['EVENT', { ...e, id: h, sig: Bits.hex(await Schnorr.sign(id, k)) }]) }; }
  async note(d, x, key, what, at) { const ev = await this.sign(PAL.note, [['d', d], ['x', x], ['expiration', String(at + PAL.keep)]], await Lock.shut(key, what, this.id), at); this.notes.set(d, ev); return ev; }
  async card() { const m = this.me, d = 'eight-skies-card'; if (!m.a || m.n !== this.name || this.now() - m.a > PAL.old) { m.a = Math.max(this.now(), (m.a || 0) + 1); m.n = this.name; this.keep(); } const c = this.notes.get(d); return c && c.at === m.a ? c : this.note(d, this.door.at, this.door.key, { n: m.n }, m.a); }
  async letter(id) { const r = this.me.L[id], q = await this.with(id), x = Bits.hex(await Lock.hash('eight skies, letters for ' + id)).slice(0, 32), yes = r.s === 1, T = this.now(), w = { v: 1, s: yes ? 1 : 0, y: r.r || 0 }; if (yes) { w.n = this.name; w.f = this.me.f; } if (yes && r.v && T - r.v[1] < PAL.call) w.i = r.v; if (r.w && T - r.w[0] < PAL.call) w.w = r.w; if (r.m) w.m = r.m; if (yes && r.k && r.o !== 1) w.k = r.k; return this.note(q.d, x, q.key, w, r.t); }
  /* a new letter takes the place of the old one everywhere */
  async put(id) { const r = this.me.L[id]; if (!r) return; r.t = Math.max(this.now(), (r.t || 0) + 1); this.keep(); const ev = await this.letter(id); if (!this.shut) for (const l of this.lines) if (l.up) l.post(ev); return ev; }
  /* everybody hears of it: another name, another light */
  async all() { if (this.door) { const c = await this.card(); for (const l of this.lines) if (l.up) l.post(c); } for (const [id, r] of Object.entries(this.me.L)) if (r.s === 1) await this.put(id); }
  /* this relay has shown me what it has of mine: whatever is missing or old goes there again */
  async mend(l) {
    if (!this.door || l.mending) return; l.mending = true; try { const T = this.now(), has = d => l.mine.get(d) || 0, had = this.have.get('eight-skies-card'); if (had && had.at > (this.me.a || 0)) { this.me.a = had.at; this.me.n = ''; } const c = await this.card(); if (has('eight-skies-card') < c.at) l.post(c);
      for (const [id, r] of Object.entries(this.me.L)) { if (!r.t || this.shut) continue; if (T - r.t > PAL.old && r.s === 1) { await this.put(id); continue; } const q = await this.with(id); if (has(q.d) >= r.t) continue; const ev = this.notes.get(q.d); l.post(ev && ev.at === r.t ? ev : await this.letter(id)); } this.keep(); } finally { l.mending = false; }
  }

  /* ---- what comes in ---- */
  event(e, name, l) {
    if (!isKey(e.pubkey) || typeof e.content !== 'string' || !Array.isArray(e.tags) || !Number.isFinite(e.created_at)) return; const tag = k => (e.tags.find(t => Array.isArray(t) && t[0] === k) || [])[1];
    if (name === 'on') return this.glow(e, tag('x')); if (name === 'in') return this.read(e); if (name === 'me' && e.pubkey === this.id) { const d = String(tag('d')); l.mine.set(d, Math.max(l.mine.get(d) || 0, e.created_at)); const h = this.have.get(d); if (!h || h.at < e.created_at) { this.have.set(d, { at: e.created_at, content: e.content }); this.again(d); } return; }
    for (const q of this.looks) if (q.name === name) q.got(e);
  }
  end(name, l) { if (name === 'me') this.mend(l); for (const q of this.looks) if (q.name === name) q.end(l); }
  /* one of my own letters, newer than anything I know of: written on another device of mine */
  async again(d) { for (const [id, r] of Object.entries(this.me.L)) { const q = await this.with(id); if (q.d === d) { const h = this.have.get(d); if (h && h.at > (r.t || 0)) await this.mineSays(id, r, h, q); return; } } }
  async mineSays(id, r, h, q) { const w = await Lock.open(q.key, h.content, this.id); if (!w || h.at <= (r.t || 0)) return false; r.t = h.at; const was = r.s === 1 && r.o === 1; if (r.s !== -1 || w.s === 1) r.s = w.s === 1 ? 1 : 0; if (w.s === 1 && isKey(w.f, 32) && w.f !== this.me.f && h.at > (this.me.fa || 0)) { this.me.f = w.f; this.me.fa = h.at; } this.keep(); if ((r.s === 1 && r.o === 1) !== was) await this.tune(); this.on('list'); return r.s === 1; }
  /* a letter */
  async read(e) {
    const id = e.pubkey, at = e.created_at, L = this.me.L; if (id === this.id || L[id] && at <= (L[id].r || 0)) return; if (!L[id]) { const n = this.strange = this.strange || new Set(); if (!n.has(id) && n.size > 80) return; n.add(id); } const q = await this.with(id), d = await Lock.open(q.key, e.content, id); if (!d || typeof d !== 'object' || this.shut) return;
    let r = L[id]; if (r && at <= (r.r || 0)) return; if (!r) { if (d.s !== 1 || d.m || Object.values(L).filter(x => x.s === 0 && x.o === 1).length >= PAL.asks) return; r = L[id] = { n: '', s: 0, o: 0, t: 0, r: 0, f: '' }; }
    const was = r.s === 1 && r.o === 1, asked = r.o === 1, T = this.now(); let quiet = false; r.r = at; r.n = tidyName(d.n) || r.n || 'Player'; r.f = isKey(d.f, 32) ? d.f : ''; r.o = d.s === 1 && !(r.x && (d.y || 0) < r.x) ? 1 : 0; /* written before they knew that I had gone: that is not asking again */
    if (isKey(d.m) && d.m !== this.id) { if (!was) return; const n = L[d.m] || (L[d.m] = { n: r.n, s: 0, o: 0, t: 0, r: 0, f: '' }); delete L[id]; this.keep(); if (n.s !== 1) { n.s = 1; await this.put(d.m); } await this.tune(); this.on('list'); return; } // they go by another key now
    if (r.s === -1) { this.keep(); return; }
    if (was && !r.o) { r.s = 0; r.f = ''; delete r.v; delete r.w; this.seen.delete(id); await this.put(id); await this.tune(); this.on('hush', { id }); this.on('list'); return; } // they have left
    if (r.s === 0 && r.o === 1) { const h = this.have.get(q.d); if (h && h.at > (r.t || 0) && await this.mineSays(id, r, h, q)) quiet = true; /* an old friend, and I am on a new device */ else if (d.k && (this.me.q || {})[d.k] > T - PAL.link) { await this.ask(id); return; } else if (!asked) setTimeout(() => { if (!this.shut && this.how(id) === 'asks') this.on('ask', { id }); }, PAL.wait); }
    if (r.s === 1 && r.o === 1) {
      if (!was) { await this.tune(); this.shine(1); if (!quiet) this.on('bond', { id }); } else if (isKey(r.f, 32)) await this.tune();
      const i = d.i; if (Array.isArray(i) && Code.read(i[0]) && Number.isFinite(i[1]) && i[1] > ((r.c || 0)[1] || 0) && T - i[1] < PAL.call) { r.c = [Code.read(i[0]), i[1]]; this.keep(); this.on('call', { id, code: r.c[0] }); } else if (!i && r.c && T - r.c[1] < PAL.call) this.on('hush', { id });
      if (Array.isArray(d.w) && r.v && d.w[0] === r.v[1]) { delete r.v; if (!d.w[1]) this.on('no', { id }); }
    } this.keep(); this.on('list');
  }

  /* ---- lights ---- */
  async glow(e, x) { const F = this.feeds.get(x); if (!F) return; const d = await Lock.open(F.key, e.content); if (!Array.isArray(d) || !Number.isFinite(d[2])) return; const r = this.me.L[F.id], o = this.seen.get(F.id), T = this.now(); if (!r || o && d[2] <= o.n) return; if (T - e.created_at > PAL.gone) return; const was = this.is(F.id); this.seen.set(F.id, { s: d[0] | 0, at: performance.now() - Math.max(0, T - e.created_at) * 1000, n: d[2] }); if (d[0] && T - (r.l || 0) > 240 || !d[0]) { r.l = T; this.keep(); } if (d[1]) { clearTimeout(this.reply); this.reply = setTimeout(() => this.shine(), 150 + Math.random() * 900); } if (was !== this.is(F.id)) this.on('list'); }
  /* how is this friend? 0 not here, 1 here, 2 in a party, 3 in a fight with others, 4 in a fight */
  is(id) { const o = this.seen.get(id); return o && performance.now() - o.at < PAL.gone * 1000 ? o.s : 0; }
  async lamp(s, hi) { const T = this.now(); return this.sign(PAL.light, [['x', this.own.at]], await Lock.shut(this.own.key, [s, hi ? 1 : 0, Date.now()]), T, this.pair.secretKey, Bits.hex(this.pair.publicKey)); }
  /* hi: I have just come, so tell me that you are here */
  async shine(hi = 0) { if (this.shut || !this.own || !this.feeds.size) return; this.lit = performance.now(); const s = this.was = this.doing(), ev = await this.lamp(s, hi); this.bye = await this.lamp(0, 0); if (this.shut) return; for (const l of this.lines) if (l.up) l.send(ev.text); }
  /* there is no time to lock anything when a page is closed, so the last light lies ready */
  closing() { if (this.bye && !this.shut) for (const l of this.lines) if (l.up) l.send(this.bye.text); }
  check() { const t = performance.now(), s = this.doing(); if (t - (this.lit || 0) > PAL.beat * 1000 || s !== this.was) this.shine(); for (const l of this.lines) if (l.up && t - l.last > 150000) l.drop(); const k = Object.keys(this.me.L).map(i => this.is(i)).join(''); if (k !== this.mood) { this.mood = k; this.on('list'); } }
  wake() { const t = performance.now(); for (const l of this.lines) if (!l.up) { l.tries = 0; l.open(); } else if (t - l.last > 20000) { l.up = false; l.open(); } this.shine(1); }

  /* ---- what I can do ---- */
  async find(code) {
    if (code === this.code) return 'me'; const q = await Lock.slow(code), P = this, t0 = performance.now(); while (!this.up && performance.now() - t0 < 6000 && !this.shut) await new Promise(r => setTimeout(r, 120)); if (!this.up) return 'line';
    return new Promise(done => {
      const S = { name: 'who' + Math.random().toString(36).slice(2, 8), left: new Set(), ask(l) { S.left.add(l); l.ask(S.name, { kinds: [PAL.note], '#x': [q.at], limit: 6 }); }, async got(e) { if (await PalCode.of(e.pubkey) !== code) return; const d = await Lock.open(q.key, e.content, e.pubkey); if (d) fin({ id: e.pubkey, name: tidyName(d.n) || 'Player' }); }, end(l) { S.left.delete(l); if (!S.left.size) setTimeout(() => { if (!S.left.size) fin(null); }, 700); } }, fin = v => { if (!P.looks.has(S)) return; P.looks.delete(S); clearTimeout(S.t); for (const l of P.lines) if (l.up) l.send(JSON.stringify(['CLOSE', S.name])); done(v); };
      P.looks.add(S); S.t = setTimeout(() => fin(null), 9000); for (const l of P.lines) if (l.up) S.ask(l);
    });
  }
  /* k: a sign from a link that they have sent me. Then they need not say yes once more */
  async ask(id, name, k) { const L = this.me.L; if (!isKey(id) || id === this.id) return false; if (Object.values(L).filter(x => x.s === 1).length >= PAL.most) return false; const r = L[id] || (L[id] = { n: tidyName(name) || 'Player', s: 0, o: 0, t: 0, r: 0, f: '' }), yes = r.o === 1, back = r.x; r.s = 1; delete r.x; if (k) r.k = k; this.on('list'); await this.put(id); if (back && !yes) { r.r = 0; for (const l of this.lines) if (l.up) l.post_(); } if (yes) { await this.tune(); this.shine(1); this.on('bond', { id }); } this.on('list'); return true; }
  async refuse(id) { const r = this.me.L[id]; if (!r) return; r.s = -1; r.x = this.now(); this.keep(); this.on('list'); if (r.t) await this.put(id); }
  /* whoever is no longer a friend does not see my light any more, so all the others get a new one */
  async remove(id) { const r = this.me.L[id]; if (!r) return; const was = r.s === 1 && r.o === 1; r.s = r.o = 0; r.x = Math.max(this.now(), (r.t || 0) + 1); delete r.v; delete r.w; r.f = ''; this.seen.delete(id); this.on('list'); await this.put(id); if (was) { this.me.f = Pals.spark(); this.me.fa = this.now(); await this.tune(); await this.all(); this.shine(); } this.on('list'); }
  async rename(name) { if (!name || name === this.name) return; this.name = name; await this.all(); }
  async invite(id, code) { const r = this.me.L[id]; if (!r || r.s !== 1) return; r.v = [code, Math.max(this.now(), ((r.v || 0)[1] || 0) + 1)]; this.on('list'); await this.put(id); }
  /* a sign that goes along with the link to my code. Good for two weeks */
  spare() { const q = this.me.q = this.me.q || {}, T = this.now(); for (const k in q) if (q[k] < T - PAL.link) delete q[k]; let k = Object.keys(q).find(x => T - q[x] < 43200); if (!k) { k = short(6); q[k] = T; this.keep(); } return k; }
  /* they are here: the invitation has done its work */
  came(id) { const r = this.me.L[id]; if (r && r.v) { delete r.v; this.on('list'); } }
  /* asked, and not answered yet? */
  asked(id) { const r = this.me.L[id]; return !!(r && r.v && this.now() - r.v[1] < PAL.call); }
  async uninvite(id) { for (const [i, r] of Object.entries(this.me.L)) if (r.v && (!id || i === id)) { const on = this.now() - r.v[1] < PAL.call; delete r.v; if (on) await this.put(i); } this.on('list'); }
  async answer(id, yes) { const r = this.me.L[id]; if (!r || !r.c) return; r.w = [r.c[1], yes ? 1 : 0]; if (!yes) await this.put(id); }
  /* I have signed in, and there I go by another key: whoever was my friend here is told, and is my friend there as well */
  async moveTo(me, name) { const N = Bits.hex(Schnorr.pub(hexBytes(me.k))), L = Object.entries(this.me.L).filter(([, r]) => r.s === 1 && r.o === 1); for (const [id, r] of L) { r.m = N; await this.put(id); if (id !== N && !me.L[id]) me.L[id] = { n: r.n, s: 1, o: 0, t: 0, r: 0, f: '' }; } return L.length; }
  /* friends first, whoever is here before whoever is not; then those who ask me; then those I have asked */
  list() { const T = this.now(), L = Object.entries(this.me.L).map(([id, r]) => ({ id, name: r.n, how: r.s === 1 ? (r.o === 1 ? 'friend' : 'asked') : r.s === 0 && r.o === 1 ? 'asks' : '', on: r.s === 1 && r.o === 1 ? this.is(id) : 0, last: r.l || 0, called: this.asked(id), call: r.c && T - r.c[1] < PAL.call ? r.c[0] : '' })).filter(x => x.how), R = { asks: 0, friend: 1, asked: 2 }; return L.sort((a, b) => R[a.how] - R[b.how] || (b.on > 0) - (a.on > 0) || (b.last || 0) - (a.last || 0) || a.name.localeCompare(b.name)); }
  how(id) { const r = this.me.L[id]; return !r ? '' : r.s === 1 ? (r.o === 1 ? 'friend' : 'asked') : r.s === 0 && r.o === 1 ? 'asks' : ''; }
  /* nothing of me stays: my friends are told, and the relays are asked to forget my notes */
  async vanish() { for (const [id, r] of Object.entries(this.me.L)) if (r.t || r.s === 1) { r.s = r.o = 0; await this.put(id); } const at = this.now() + 1, D = [...new Set([...this.notes.keys(), ...this.have.keys()])]; await new Promise(r => setTimeout(r, Math.min(6000, 600 + 150 * D.length))); if (D.length && this.up) { const ev = await this.sign(5, [...D.map(d => ['a', `${PAL.note}:${this.id}:${d}`]), ['k', String(PAL.note)]], '', at); for (const l of this.lines) if (l.up) l.send(ev.text); await new Promise(r => setTimeout(r, 500)); } this.close(); }
  close() { this.closing(); this.shut = true; clearInterval(this.tick); clearTimeout(this.soon); clearTimeout(this.reply); for (const l of this.lines) { clearTimeout(l.again); clearTimeout(l.slow); l.close(); l.up = false; } }
}

if (typeof module !== 'undefined') module.exports = { PAL, PalCode, Lock, Desk, Pals };
