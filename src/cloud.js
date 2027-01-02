/* ------------------------------------------------------------------
   Progress that comes along: whoever signs in finds what they have
   won, learned and found, and their friends, on every device. No
   screens in here (those are in account.js).

   The place where it is kept belongs to the project of this game at
   Firebase. Every player has one page there that only they can open.
   Which project that is stands in online.json next to the page; if
   nothing stands there, nobody can sign in, and the game keeps
   everything on this device as it always has.

     Merge.join(mine, theirs, base)   two states of one player become
        one and nothing is lost. base: what both had the last time.
        Whatever can only grow takes the larger one; whatever is spent
        and earned is counted from base; whatever is chosen is taken
        from where it has been changed
     new Cloud({ cfg, get, set, on })
        enter(token, who)   somebody has signed in at Google or Apple
        soon()              something has changed here: save it shortly
        sync()              now
        leave()             sign out; what is here stays here
        erase()             the account and everything in it is gone
     on(what)   state       signed in or out, saving, saved, no luck
------------------------------------------------------------------- */
const KEPT = ['team', 'mates', 'round', 'pages', 'cleared', 'stars', 'climb', 'grow', 'tale', 'seen', 'name', 'pal']; // progress. Sound, camera and effects belong to the device
const PASSING = ['l', 'v', 'c', 'w'];
const Merge = {
  /* of a friend, what changes every few minutes stays here: when they were last seen, and invitations */
  pick(d) { const o = JSON.parse(JSON.stringify(Object.fromEntries(KEPT.filter(k => d[k] !== undefined).map(k => [k, d[k]])))); if (o.pal && o.pal.L) for (const id in o.pal.L) { const r = o.pal.L[id]; for (const k of PASSING) delete r[k]; } return o; },
  /* the same thing always reads the same, in whatever order it was put together */
  text(x) { return x && typeof x === 'object' ? Array.isArray(x) ? '[' + x.map(v => this.text(v === undefined ? null : v)).join() + ']' : '{' + Object.keys(x).filter(k => x[k] !== undefined).sort().map(k => JSON.stringify(k) + ':' + this.text(x[k])).join() + '}' : JSON.stringify(x === undefined ? null : x); },
  same(a, b) { return this.text(a) === this.text(b); },
  /* chosen: whoever has changed it since last time. Without a last time the account knows better than a device that may be new */
  choose(a, b, o, known) { if (b === undefined || b === null) return a; if (a === undefined || a === null) return b; return known && !this.same(a, o) ? a : b; },
  /* earned and spent */
  purse: (a, b, o, known) => known ? Math.max(0, (b || 0) + (a || 0) - (o || 0)) : Math.max(a || 0, b || 0),
  most(a, b) { const o = {}; for (const k of new Set([...Object.keys(a || {}), ...Object.keys(b || {})])) { const x = (a || {})[k], y = (b || {})[k]; o[k] = typeof x === 'number' && typeof y === 'number' ? Math.max(x, y) : x === undefined ? y : y === undefined ? x : typeof x === 'object' && x && typeof y === 'object' && y ? this.most(x, y) : x || y; } return o; },
  stars(a, b) { const o = {}; for (const k of new Set([...Object.keys(a || {}), ...Object.keys(b || {})])) o[k] = ((a || {})[k] | 0) | ((b || {})[k] | 0); return o; },
  grow(a, b, o, known) {
    a = a || Grow.fresh(); b = b || Grow.fresh(); o = o || Grow.fresh(); const g = { light: this.purse(a.light, b.light, o.light, known), bits: {}, lv: this.most(a.lv, b.lv), rk: this.most(a.rk, b.rk), two: this.most(a.two, b.two), use: {} }; for (const w of WORLD_IDS) g.bits[w] = this.purse((a.bits || {})[w], (b.bits || {})[w], (o.bits || {})[w], known);
    for (const id of Object.keys(g.two)) { const u = x => ((x.use || {})[id] ? 1 : 0), v = known && u(a) !== u(o) ? u(a) : (b.two || {})[id] ? u(b) : u(a); if (v) g.use[id] = 1; } if (a.given || b.given) g.given = 1; return g;
  },
  tale(a, b) { a = a || Tale.fresh(); b = b || Tale.fresh(); const far = t => (t.day || 1) * 1000 + (t.at || 0), T = far(a) >= far(b) ? a : b, o = { ...Tale.fresh(), ...T, stars: this.stars(a.stars, b.stars), told: this.most(a.told, b.told), snow: Math.max(a.snow || 0, b.snow || 0) }; if (!T.was) delete o.was; return o; },
  /* my friends. Each of them: what I want from my newest letter, what they want from theirs */
  pal(a, b) {
    if (!b || !Pals.good(b)) return a; if (!a || !Pals.good(a)) return b; if (a.k !== b.k) return b; const o = { ...b, L: {} }; if ((a.fa || 0) > (b.fa || 0)) { o.f = a.f; o.fa = a.fa; } if ((a.a || 0) > (b.a || 0)) { o.a = a.a; o.n = a.n; } o.q = this.most(a.q, b.q);
    for (const id of new Set([...Object.keys(a.L), ...Object.keys(b.L)])) { const x = a.L[id], y = b.L[id]; if (!x || !y) { o.L[id] = x || y; continue; } const mine = (x.t || 0) >= (y.t || 0) ? x : y, their = (x.r || 0) >= (y.r || 0) ? x : y, r = { ...their, ...mine, n: their.n, o: their.o, r: their.r || 0, f: their.f }; for (const k of ['x', 'k']) if (mine[k] === undefined) delete r[k]; o.L[id] = r; } return o;
  },
  join(a, b, base) {
    const known = !!base, o = base || {}; if (!b) return { ...a }; const out = { ...b, ...a }, ch = k => this.choose(a[k], b[k], o[k], known);
    for (const k of ['team', 'mates', 'round', 'pages']) out[k] = ch(k); out.name = ch('name') || a.name || b.name; out.cleared = Math.max(a.cleared | 0, b.cleared | 0); { const A = a.stars || [], B = b.stars || []; out.stars = Array.from({ length: Math.max(A.length, B.length) }, (_, i) => (A[i] | 0) | (B[i] | 0)); }
    { const A = a.climb || {}, B = b.climb || {}, O = o.climb || {}; out.climb = { ...B, ...A, best: Math.max(A.best | 0, B.best | 0), run: known && !this.same(A.run, O.run) ? A.run || null : B.run || null }; } out.grow = this.grow(a.grow, b.grow, o.grow, known); out.tale = this.tale(a.tale, b.tale); out.seen = this.most(a.seen, b.seen); out.pal = this.pal(a.pal, b.pal); for (const k of KEPT) if (out[k] === undefined) delete out[k]; return out;
  },
};

class Cloud {
  /* cfg: { key, project }, what the project at Firebase is called. get(): progress as it is now. set(d, pal): progress from outside; pal: who I was for my friends, if that has changed. free(): can something come from outside right now? bring(): what is on this device belongs to another account. Take it along into a new one? */
  constructor({ cfg, get, set, on = () => {}, free = () => true, bring = async () => true, box = 'four-skies-online', clock = { quiet: 9000, pace: 60000, again: 20000 } }) { Object.assign(this, { cfg, get, set, on, free, bring, box, clock, state: '', busy: null, why: '' }); let m = null; try { m = JSON.parse(localStorage.getItem(box) || 'null'); } catch (e) { /* nothing */ } this.me = m && typeof m === 'object' ? m : {}; }
  get in_() { return !!(this.me.uid && this.me.r); }
  note() { try { localStorage.setItem(this.box, JSON.stringify(this.me)); } catch (e) { /* then only until the page is closed */ } }
  tell(s, why = '') { this.state = s; this.why = why; this.on('state'); }
  async call(url, o = {}) { const r = await fetch(url, o); let d = null; try { d = await r.json(); } catch (e) { /* empty */ } if (r.ok) return d; const e = new Error((d && d.error && (d.error.message || d.error.status)) || 'HTTP ' + r.status); e.code = r.status; e.what = String((d && d.error && (d.error.status || '')) || ''); throw e; }
  post(url, b) { return this.call(url, { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify(b) }); }
  page() { return `https://firestore.googleapis.com/v1/projects/${this.cfg.project}/databases/(default)/documents/players/${this.me.uid}`; }

  /* ---- who it is ---- */
  async enter(token, { by = 'google.com', nonce = '', name = '' } = {}) {
    this.tell('busy'); try {
      const ask = n => this.post(`https://identitytoolkit.googleapis.com/v1/accounts:signInWithIdp?key=${this.cfg.key}`, { postBody: `id_token=${encodeURIComponent(token)}&providerId=${by}${n ? '&nonce=' + encodeURIComponent(n) : ''}`, requestUri: /^https?:/.test(location.protocol) ? location.origin : 'http://localhost', returnSecureToken: true, returnIdpCredential: false });
      let d; try { d = await ask(nonce); } catch (e) { if (!nonce || by !== 'google.com' || !/NONCE/.test(e.message)) throw e; d = await ask(''); }
      if (!d || !d.localId || !d.refreshToken) throw new Error('no answer'); const was = this.me, mine = !was.uid || was.uid === d.localId; if (this.busy) await this.busy; this.me = { uid: d.localId, r: d.refreshToken, by, mail: d.email || '', who: d.displayName || name || '', base: mine ? was.base : undefined, up: mine ? was.up : undefined }; this.tok = d.idToken; this.till = Date.now() + (+d.expiresIn || 3600) * 1000; this.note();
      this.other = !mine; await this.sync(); return true;
    } catch (e) { this.tell('fail', this.word(e)); return false; }
  }
  /* something to show that it is me. It is good for an hour */
  async token() {
    if (this.tok && this.till - Date.now() > 240000) return this.tok; const d = await this.call(`https://securetoken.googleapis.com/v1/token?key=${this.cfg.key}`, { method: 'POST', headers: { 'content-type': 'application/x-www-form-urlencoded' }, body: `grant_type=refresh_token&refresh_token=${encodeURIComponent(this.me.r)}` }); this.tok = d.id_token; this.till = Date.now() + (+d.expires_in || 3600) * 1000; if (d.refresh_token && d.refresh_token !== this.me.r) { this.me.r = d.refresh_token; this.note(); } return this.tok;
  }
  word(e) { const t = e && e.message || ''; return /fetch|network|load failed|abort/i.test(t) || e instanceof TypeError ? 'line' : /TOKEN_EXPIRED|USER_DISABLED|USER_NOT_FOUND|INVALID_REFRESH|INVALID_GRANT|INVALID_IDP/i.test(t) ? 'again' : e.code === 403 || /API_KEY|PERMISSION|OPERATION_NOT_ALLOWED|CONFIGURATION/i.test(t + e.what) ? 'shut' : 'other'; }

  /* ---- keeping it ---- */
  soon() { if (!this.in_) return; this.dirty = true; clearTimeout(this.t); this.t = setTimeout(() => this.sync(), Math.max(this.clock.quiet, this.clock.pace - (Date.now() - (this.at || 0)))); }
  /* one at a time; whoever asks in between gets another round */
  sync() { if (!this.in_) return Promise.resolve(false); if (this.busy) { this.more = true; return this.busy; } clearTimeout(this.t); return this.busy = this.round().finally(() => { this.busy = null; if (this.more) { this.more = false; this.soon(); } }); }
  async read() { try { const d = await this.call(this.page(), { headers: { authorization: 'Bearer ' + await this.token() } }); let p = null; try { p = JSON.parse(d.fields.d.stringValue); } catch (e) { /* not ours */ } return { d: p, up: d.updateTime }; } catch (e) { if (e.code === 404) return { d: null, up: '' }; throw e; } }
  async write(text, up, last) { const q = up ? 'currentDocument.updateTime=' + encodeURIComponent(up) : 'currentDocument.exists=false'; return this.call(`${this.page()}?${q}`, { method: 'PATCH', headers: { authorization: 'Bearer ' + await this.token(), 'content-type': 'application/json' }, body: JSON.stringify({ fields: { d: { stringValue: text }, v: { integerValue: '1' }, at: { timestampValue: new Date().toISOString() } } }), keepalive: !!last && text.length < 50000 }); }
  async round() {
    const uid = this.me.uid, still = () => this.me.uid === uid && this.in_; this.tell('busy'); this.dirty = false; try {
      for (let n = 0; n < 4; n++) {
        const base = this.me.base ? JSON.parse(this.me.base) : null; let d = Merge.pick(this.get()), got = null;
        if (!this.me.up || !base || this.look || this.other || n) {
          if (!this.free()) { this.look = true; this.dirty = true; this.t = setTimeout(() => this.sync(), this.clock.quiet); this.tell('done'); return false; } // in the middle of a fight nothing changes under the feet of the players
          got = await this.read(); if (!still()) return false; const mine = d = Merge.pick(this.get()); if (this.other) { d = got.d || (await this.bring() ? mine : null); if (!still()) return false; } else if (got.d) d = Merge.join(mine, got.d, base);
          if (!d || !Merge.same(d, mine)) { this.set(d, !this.other && d && d.pal && mine.pal && mine.pal.k !== d.pal.k ? mine.pal : null); d = Merge.pick(this.get()); } this.look = this.other = false; this.me.up = got.up; this.me.base = got.d ? Merge.text(got.d) : ''; this.note();
        }
        const text = Merge.text(d); if (text === this.me.base) break; /* nothing new */
        try { const r = await this.write(text, this.me.up); if (!still()) return false; this.me.up = r.updateTime; this.me.base = text; this.note(); break; } catch (e) { if (!still()) return false; if (n < 3 && (e.code === 409 || e.code === 404 || e.code === 412 || /FAILED_PRECONDITION|ALREADY_EXISTS|NOT_FOUND/.test(e.what))) continue; /* somebody was faster: another device of mine */ throw e; }
      } this.me.at = this.at = Date.now(); this.note(); this.miss = 0; this.tell('done'); return true;
    } catch (e) { if (!still()) return false; const w = this.word(e); if (w === 'again') { this.tok = null; delete this.me.r; this.note(); } else { clearTimeout(this.t); this.t = setTimeout(() => this.sync(), this.clock.again * Math.min(16, Math.pow(2, this.miss = (this.miss || 0) + 1))); } this.dirty = true; this.tell('fail', w); return false; }
  }
  /* the page is being closed, or the phone put away: what has not been saved yet goes now */
  last() { if (!this.in_ || !this.dirty || this.busy || !this.tok || !this.me.up || !this.me.base) return; const text = Merge.text(Merge.pick(this.get())); if (text === this.me.base) return; const was = this.me.base; this.write(text, this.me.up, true).then(r => { if (this.me.base === was) { this.me.up = r.updateTime; this.me.base = text; this.me.at = this.at = Date.now(); this.dirty = false; this.note(); this.tell('done'); } }).catch(() => { this.look = true; }); }
  /* back again after a while: perhaps I have played somewhere else */
  wake() { if (this.in_ && Date.now() - (this.at || 0) > 120000) { this.look = true; this.sync(); } }

  /* ---- going ---- */
  async leave() { if (this.in_ && this.dirty) await Promise.race([this.sync(), new Promise(r => setTimeout(r, 4000))]); const m = this.me; clearTimeout(this.t); this.tok = null; this.me = { uid: m.uid, base: m.base, up: m.up }; this.note(); this.tell('out'); }
  /* 'again': they have to sign in once more first, so that nobody else can do it */
  async erase() { this.tell('busy'); try { const t = await this.token(); try { await this.call(this.page(), { method: 'DELETE', headers: { authorization: 'Bearer ' + t } }); } catch (e) { if (e.code !== 404) throw e; } await this.post(`https://identitytoolkit.googleapis.com/v1/accounts:delete?key=${this.cfg.key}`, { idToken: t }); clearTimeout(this.t); this.tok = null; this.me = {}; try { localStorage.removeItem(this.box); } catch (e) { /* fine */ } this.tell('out'); return 'done'; } catch (e) { const w = /TOO_OLD/i.test(e.message || '') ? 'again' : this.word(e); this.tell('fail', w); return w; } }
}

if (typeof module !== 'undefined') module.exports = { KEPT, Merge, Cloud };
