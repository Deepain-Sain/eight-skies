/* ------------------------------------------------------------------
   How words travel between players who may be anywhere.

   This game has no server of its own, and two browsers cannot always
   reach each other directly. So a party meets at several public relays
   at once: what one of them drops, another one delivers, and when one
   is gone the others carry on. A relay passes on what it is given and
   keeps nothing. It cannot read it either: everything is locked with a
   key that is made from the code of the party.

     Code.make()          a new code, six signs that cannot be mixed up
     Code.read(text)      the code in whatever somebody has typed or pasted
     new Wire(code, me, { hear, state })
       say(what)          to everybody in the party
       hear(who, what, n) what somebody else has said. n grows with every word of theirs
       state()            a relay was reached, or the last one was lost
       widen()            nobody answers: try the other relays as well
       wake()             the page was asleep: look whether the lines still stand
------------------------------------------------------------------- */
const RELAYS = {
  near: ['wss://relay.primal.net', 'wss://nos.lol', 'wss://relay.snort.social', 'wss://nostr.mom', 'wss://offchain.pub'],
  far: ['wss://nostr.bitcoiner.social', 'wss://purplerelay.com', 'mqtt:broker.hivemq.com:8884/mqtt', 'mqtt:broker.emqx.io:8084/mqtt', 'mqtt:test.mosquitto.org:8081/mqtt'], // only when the near ones are not enough
};
/* no vowels, so that no code is a word; nothing that looks like something else */
const Code = {
  abc: 'BCDFGHJKMNPQRSTVWXZ23456789', n: 6,
  make() { let s = ''; while (s.length < this.n) { const b = crypto.getRandomValues(new Uint8Array(1))[0]; if (b < 243) s += this.abc[b % 27]; } return s; },
  read(t) { const s = String(t || ''), m = s.match(/[#?&]party=([^&#\s]+)/i), c = (m ? decodeURIComponent(m[1]) : s).toUpperCase().replace(/[^A-Z0-9]/g, ''); return c.length === this.n && [...c].every(x => this.abc.includes(x)) ? c : ''; },
  show: c => c.slice(0, 3) + ' ' + c.slice(3),
};
const Bits = {
  text: new TextEncoder(), back: new TextDecoder(), hex: b => Array.from(b, x => x.toString(16).padStart(2, '0')).join(''),
  to64(b) { let s = ''; for (let i = 0; i < b.length; i += 4096) s += String.fromCharCode(...b.subarray(i, i + 4096)); return btoa(s); }, from64(s) { const t = atob(s), b = new Uint8Array(t.length); for (let i = 0; i < t.length; i++) b[i] = t.charCodeAt(i); return b; },
};
/* one of the two languages relays speak: MQTT, just as much of it as is needed */
const Mqtt = {
  str: s => { const b = Bits.text.encode(s); return [b.length >> 8, b.length & 255, ...b]; },
  pack(head, L) { const o = [head]; let n = L.length; do { let x = n % 128; n = Math.floor(n / 128); if (n) x |= 128; o.push(x); } while (n); const b = new Uint8Array(o.length + L.length); b.set(o); b.set(L, o.length); return b; },
  hello() { return this.pack(0x10, [...this.str('MQTT'), 4, 2, 0, 90, ...this.str('es' + Bits.hex(crypto.getRandomValues(new Uint8Array(8))))]); },
  listen(topic) { return this.pack(0x82, [0, 1, ...this.str(topic), 0]); }, tell(topic, text) { const t = this.str(topic), b = Bits.text.encode(text), L = new Uint8Array(t.length + b.length); L.set(t); L.set(b, t.length); return this.pack(0x30, L); }, ping: () => new Uint8Array([0xC0, 0]),
  /* what has come in so far: every whole packet, and what is left over */
  read(buf) { const out = []; let i = 0; for (;;) { let j = i + 1, n = 0, k = 1, b; if (i + 2 > buf.length) break; do { if (j >= buf.length || j > i + 4) { b = -1; break; } b = buf[j++]; n += (b & 127) * k; k *= 128; } while (b & 128); if (b < 0 || j + n > buf.length) break; out.push([buf[i] >> 4, buf.subarray(j, j + n)]); i = j + n; } return [out, buf.subarray(i)]; },
};

/* the line to one relay. It looks after itself: lost lines are laid again, and one that has gone silent is given up */
class Line {
  constructor(url, wire, far) { Object.assign(this, { url, wire, far, mqtt: url.startsWith('mqtt:'), up: false, tries: 0, asked: 0, echo: 0, heard: 0, last: 0, no: 0 }); this.open(); }
  open() {
    if (this.wire.shut) return; clearTimeout(this.again); clearTimeout(this.slow); this.close(); let w; try { w = this.mqtt ? new WebSocket('wss://' + this.url.slice(5), 'mqtt') : new WebSocket(this.url); } catch (e) { return this.later(); }
    this.w = w; this.buf = new Uint8Array(0); w.binaryType = 'arraybuffer'; this.slow = setTimeout(() => { if (w === this.w && !this.up) this.drop(); }, 9000);
    w.onopen = () => { if (w !== this.w) return; if (this.mqtt) w.send(Mqtt.hello()); else { this.listen(); this.ready(); } };
    w.onmessage = m => { if (w === this.w) { this.last = performance.now(); try { if (this.mqtt) this.packets(new Uint8Array(m.data)); else this.words(JSON.parse(m.data)); } catch (e) { /* not for us */ } } }; w.onclose = w.onerror = () => { if (w === this.w) this.drop(); };
  }
  /* asked for a second time, the new request takes the place of the old one */
  listen() { this.send(JSON.stringify(['REQ', 'party', { kinds: [this.wire.kind], '#x': [this.wire.topic], since: this.wire.now() - 45 }])); }
  ready() { this.up = true; this.asked = 0; this.last = performance.now(); clearTimeout(this.slow); this.wire.changed(); }
  words(d) { if (!Array.isArray(d)) return; if (d[0] === 'EVENT' && d[2]) this.wire.got(d[2].content, this); else if (d[0] === 'OK' && d[2] === false) { if (++this.no >= 4) this.drop(60000); } else if (d[0] === 'OK') { this.no = 0; this.asked = 0; this.echo = performance.now(); } else if (d[0] === 'CLOSED') this.drop(20000); }
  packets(b) {
    const all = new Uint8Array(this.buf.length + b.length); all.set(this.buf); all.set(b, this.buf.length); const [L, rest] = Mqtt.read(all); this.buf = rest.slice();
    for (const [t, p] of L) { if (t === 2) { if (p[1]) return this.drop(60000); this.w.send(Mqtt.listen(this.wire.room)); } else if (t === 9) { this.ready(); clearInterval(this.beat); this.beat = setInterval(() => this.send(Mqtt.ping()), 40000); } else if (t === 3) { const n = (p[0] << 8) + p[1]; this.wire.got(Bits.back.decode(p.subarray(2 + n)), this); } }
  }
  send(x) { if (this.w && this.w.readyState === 1) { this.w.send(x); return true; } return false; }
  close() { clearInterval(this.beat); const w = this.w; this.w = null; if (w) { w.onopen = w.onmessage = w.onclose = w.onerror = null; try { w.close(); } catch (e) { /* gone already */ } } }
  drop(wait) { const was = this.up; this.up = false; this.close(); clearTimeout(this.slow); if (this.echo) this.tries = 0; this.echo = 0; this.later(wait); if (was) this.wire.changed(); }
  later(wait) { if (this.wire.shut) return; clearTimeout(this.again); this.again = setTimeout(() => this.open(), wait || Math.min(30000, 1200 * Math.pow(1.8, this.tries++)) * (0.8 + 0.4 * Math.random())); }
}

class Wire {
  constructor(code, me, { hear, state = () => {} }) { Object.assign(this, { code, me, hear, state, lines: [], known: new Map(), n: 0, off: 0, shut: false, wide: false, queue: Promise.resolve() }); }
  now() { return Math.floor((Date.now() + this.off) / 1000); }
  async open() {
    const raw = await crypto.subtle.importKey('raw', Bits.text.encode(this.code), 'PBKDF2', false, ['deriveBits']), b = new Uint8Array(await crypto.subtle.deriveBits({ name: 'PBKDF2', hash: 'SHA-256', salt: Bits.text.encode('eight skies, a party'), iterations: 100000 }, raw, 384)); // slow on purpose: a code is short, and trying them all should not be worth it
    this.key = await crypto.subtle.importKey('raw', b.slice(0, 32), 'AES-GCM', false, ['encrypt', 'decrypt']); this.topic = Bits.hex(b.slice(32, 48)); this.room = 'eightskies/' + this.topic; this.kind = 20000 + ((b[32] << 8) + b[33]) % 10000; /* 20000 to 29999: passed on and forgotten */ this.pair = Schnorr.keygen(); this.pub = Bits.hex(this.pair.publicKey);
    if (this.shut) return; this.clock(); this.born = performance.now(); this.lines = RELAYS.near.map(u => new Line(u, this, false)); this.look = setInterval(() => this.check(), 2500);
  }
  /* relays turn away what comes from the past or the future, and some clocks are wrong: the website knows the time */
  async clock() { try { if (!/^https?:/.test(location.protocol)) return; const t0 = Date.now(), r = await fetch(location.pathname + '?now=' + t0, { method: 'HEAD', cache: 'no-store' }), d = Date.parse(r.headers.get('date') || ''); if (d && !(+r.headers.get('age') > 5) && Math.abs(d - Date.now()) > 12000) { this.off = d + 500 - (t0 + Date.now()) / 2; for (const l of this.lines) if (l.up && !l.mqtt) l.listen(); } } catch (e) { /* then it is right, or nothing can be done about it */ } }
  get up() { return this.lines.filter(l => l.up).length; }
  changed() { clearTimeout(this.soon); this.soon = setTimeout(() => { if (!this.shut) this.state(); }, 30); }
  widen() { if (this.wide || this.shut || !this.key) return; this.wide = true; this.lines.push(...RELAYS.far.map(u => new Line(u, this, true))); }
  /* whom to tell: the near ones, and a far one only if somebody is there or the near ones are missing */
  worth(l) { return l.up && (!l.far || this.calling || performance.now() - l.heard < 120000 && l.heard > 0 || this.lines.filter(x => x.up && !x.far && x.echo).length < 2); }
  say(what) { this.queue = this.queue.then(() => this.put(what)).catch(() => {}); return this.queue; }
  async put(what, hold) {
    if (this.shut || !this.key) return null; const n = this.n = Math.max(this.n + 1, Date.now()), iv = crypto.getRandomValues(new Uint8Array(12)), c = new Uint8Array(await crypto.subtle.encrypt({ name: 'AES-GCM', iv }, this.key, Bits.text.encode(JSON.stringify([this.me, n, what])))), b = new Uint8Array(12 + c.length); b.set(iv); b.set(c, 12); const text = Bits.to64(b), e = { kind: this.kind, tags: [['x', this.topic]], created_at: this.now(), content: text, pubkey: this.pub }, id = new Uint8Array(await crypto.subtle.digest('SHA-256', Bits.text.encode(JSON.stringify([0, e.pubkey, e.created_at, e.kind, e.tags, e.content])))), ev = JSON.stringify(['EVENT', { ...e, id: Bits.hex(id), sig: Bits.hex(await Schnorr.sign(id, this.pair.secretKey)) }]); this.known.set(text.slice(0, 16), 1);
    const go = { text, ev }; if (!hold) this.throw_(go); return go;
  }
  throw_({ text, ev }) { const t = performance.now(); let n = 0; for (const l of this.lines) if (this.worth(l) && l.send(l.mqtt ? Mqtt.tell(this.room, text) : ev)) { n++; if (!l.asked) l.asked = t; } return n; }
  /* something came in. The same words arrive by every line that stands: the first one counts, and my own tell me that the line is good */
  async got(text, l) {
    if (typeof text !== 'string' || text.length < 40 || text.length > 60000) return; const k = text.slice(0, 16), own = this.known.get(k), t = performance.now(); if (own === 1) { l.echo = t; l.asked = 0; l.no = 0; if (l.tries) { l.tries = 0; } return; } l.heard = t; if (own) return; this.known.set(k, 2); if (this.known.size > 900) { let i = 0; for (const x of this.known.keys()) { if (i++ > 400) break; this.known.delete(x); } }
    let d; try { const b = Bits.from64(text); d = JSON.parse(Bits.back.decode(await crypto.subtle.decrypt({ name: 'AES-GCM', iv: b.subarray(0, 12) }, this.key, b.subarray(12)))); } catch (e) { return; } // not from this party
    if (this.shut || !Array.isArray(d) || typeof d[0] !== 'string' || d[0] === this.me || !Number.isFinite(d[1])) return; this.hear(d[0], d[2], d[1]);
  }
  /* a line that does not even bring back my own words is no good */
  check() { const t = performance.now(); for (const l of this.lines) if (l.up && l.asked && t - l.asked > 8000) l.drop(); if (!this.wide && t - this.born > 5000 && this.lines.filter(l => l.up && (l.echo || t - l.last < 5000)).length < 2) this.widen(); if (this.good !== this.up > 0) { this.good = this.up > 0; this.changed(); } }
  wake() { const t = performance.now(); for (const l of this.lines) if (!l.up) { l.tries = 0; l.open(); } else if (t - l.last > 15000) { l.up = false; l.open(); } }
  close() { this.shut = true; clearInterval(this.look); clearTimeout(this.soon); for (const l of this.lines) { clearTimeout(l.again); clearTimeout(l.slow); l.close(); l.up = false; } }
}

if (typeof module !== 'undefined') module.exports = { RELAYS, Code, Bits, Mqtt, Line, Wire };
