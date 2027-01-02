/* ------------------------------------------------------------------
   Signing in: the screens. What is kept online, and how two states of
   one player become one, is in cloud.js.
     accountCard()  sign in, or who is signed in, and how to go
     native         inside the app: signing in goes through the phone
                    itself, because Google does not allow it in a page
                    that an app shows (app.js)
   Nothing of this can be seen as long as online.json has no keys.
------------------------------------------------------------------- */
const ONLINE = { async read() { try { const r = await fetch('online.json', { cache: 'no-cache' }); return r.ok ? await r.json() : null; } catch (e) { return null; } } };
const sinceWord = t => { const s = (Date.now() - t) / 1000; return !t ? '' : s < 90 ? 'just now' : s < 3600 ? `${Math.round(s / 60)} minutes ago` : s < 86400 ? `${Math.round(s / 3600) || 1} ${s < 5400 ? 'hour' : 'hours'} ago` : `${Math.round(s / 86400)} ${s < 129600 ? 'day' : 'days'} ago`; };
Object.assign(Game.prototype, {
  /* is there anywhere to sign in? */
  async goOnline() {
    if (this.cloud || !this.canMeet() && !window.native || !/^https?:|^capacitor:/.test(location.protocol)) return; const c = await ONLINE.read(), f = c && c.firebase; const G = (c && c.google) || {}, may = G.web && (!window.native || (native.name === 'ios' ? G.ios : G.android)); /* an app has to be known to Google itself, or signing in there cannot work */ if (!f || !f.apiKey || !f.projectId || !may) return; this.keys = c;
    const C = this.cloud = new Cloud({ cfg: { key: f.apiKey, project: f.projectId }, get: () => Save.d, set: (d, pal) => this.takeIn(d, pal), on: () => this.cloudSays(), free: () => !(this.b && !this.over && this.screen === 'battle') && !this.pt, bring: () => this.bringAsk() }); const put = Save.put; Save.put = function () { put.call(this); C.soon(); };
    document.addEventListener('visibilitychange', () => { if (document.hidden) C.last(); else C.wake(); }); addEventListener('pagehide', () => C.last()); addEventListener('online', () => { if (C.in_ && C.state === 'fail') C.sync(); }); if (C.in_) { C.look = true; C.sync(); } if (this.screen === 'front' && this.F && this.F.menu) { this.fillMenu(); this.fitFront(); }
    /* back from Google, with the whole page or in the same one */ addEventListener('hashchange', () => { const c = Door.back(); if (c) this.cameBack(c); }); addEventListener('pagehide', () => { if (!this.leaving) return; const x = this.stage.r.getContext().getExtension('WEBGL_lose_context'); if (x) x.loseContext(); }); addEventListener('pageshow', e => { if (e.persisted && this.leaving) location.reload(); }); if (this.came) this.cameBack(this.came); this.came = null;
  },
  async cameBack(c) {
    if (c.no && !c.n) return; if (c.no) { this.accountCard(); if (!/denied|interaction|nothing/.test(c.no)) this.acSay(this.acWord('other')); return; } if (!await Door.mine(c, this.keys)) { this.accountCard(); return this.acSay('That took too long, or it belonged to another try. Sign in once more.'); }
    this.card('<h2>Signing you in</h2><div id="acBtns"></div><p class="wrong" id="acWrong" role="alert" hidden></p><div class="btns"><button class="go plain" id="cOk">Back</button></div>'); $('cOk').onclick = () => { Sound.fx('tap'); this.acBack(); }; await this.signedIn(c.token, { by: 'google.com', nonce: c.n }); const h = $('card').querySelector('h2'); if (!this.cloud.in_ && h && /^Signing/.test(h.textContent)) h.textContent = 'Not signed in yet';
  },
  /* progress from outside is put in place of what is here */
  takeIn(d, was) {
    const P = this.pals, own = Save.d.pal, N = d || { team: null, mates: null, round: 0, cleared: 0, stars: [], climb: null, grow: null, tale: null, seen: { ...Save.d.seen, mates: 0 }, name: '', pal: null }, L = own && N.pal && own.k === N.pal.k ? own.L : null; if (L) for (const id in N.pal.L) for (const k of PASSING) if (L[id] && L[id][k] !== undefined) N.pal.L[id][k] = L[id][k];
    const same = !!L; Save.load({ ...Save.d, ...JSON.parse(JSON.stringify(N)) }); for (const k of ['name', 'pal', 'mates']) if (!Save.d[k]) delete Save.d[k]; try { localStorage.setItem('four-skies', JSON.stringify(Save.d)); } catch (e) { /* only until the page is closed */ }
    if (P && same) { P.me = Save.d.pal; P.tune(); P.on('list'); for (const l of P.lines) if (l.up) { l.post_(); P.mend(l); } } else if (P || was) this.newSelf(was); if (this.screen === 'front' && this.F && this.F.menu) this.fillMenu(); else if (this.screen === 'team' && !this.pt) this.team();
  },
  /* I have another key now. was: the one from before; its friends are told */
  async newSelf(was) { const P = this.pals; this.pals = null; if (P) { if (was && Save.d.pal) { const n = await P.moveTo(Save.d.pal); Save.put(); if (n) await new Promise(r => setTimeout(r, 2500)); } P.close(); } if (Pals.good(Save.d.pal)) this.circle(); },
  /* whoever signs in with a second account on a device that has progress already */
  bringAsk() { return new Promise(done => { this.card(`<h2>A new account</h2><p>There is progress on this device already: ${starCount()} stars, and ${num(Save.d.grow.light)} light. It belongs to the account that was signed in here before. Shall it come along into this one?</p><div class="btns two"><button class="go" id="cYes">Take it along</button><button class="go plain" id="cNo">Begin anew</button></div>`); $('cYes').onclick = () => { Sound.fx('pick'); $('shade').hidden = true; done(true); }; $('cNo').onclick = () => { Sound.fx('tap'); $('shade').hidden = true; done(false); }; }); },

  /* ---- the card ---- */
  accountCard(from) {
    const C = this.cloud; if (!C) return; this.acFrom = from; Save.d.seen.account = 1; if (C.in_) return this.accountOwn();
    this.card(`<h2>Keep your progress</h2><p>Sign in, and everything you have won, learned and found is saved online, and so are your friends. On another phone or computer it is all there again.</p><div id="acBtns"><div class="looking" aria-hidden="true"><i></i><i></i><i></i></div></div><p class="wrong" id="acWrong" role="alert" hidden></p><p class="credit">Saved are your progress, your name in the game, your friends and the address of your account. You can delete it all at any time. <a href="${window.native ? AT_HOME : ''}privacy.html" target="_blank" rel="noopener">How your data is handled</a></p><div class="btns"><button class="go plain" id="cOk">Back</button></div>`); $('cOk').onclick = () => { Sound.fx('tap'); this.acBack(); }; this.acWays();
  },
  acBack() { if (this.acFrom === 'set') this.options(); else $('shade').hidden = true; },
  acSay(t) { const w = $('acWrong'); if (!w) return; w.textContent = t; w.hidden = !t; if (t) Sound.fx('no'); },
  async acWays() {
    const B = $('acBtns'), K = this.keys, N = window.native; if (N) { B.innerHTML = `<button class="go" id="acGoogle">Sign in with Google</button>${K.apple && N.apple ? '<button class="go" id="acApple">Sign in with Apple</button>' : ''}`; const go = (id, by, f) => { if ($(id)) $(id).onclick = async () => { Sound.start(); Sound.fx('tap'); this.acSay(''); let t = null; try { t = await f(); } catch (e) { return this.acSay(/cancel|dismiss|closed|1001|12501/i.test(String(e && e.message || e)) ? '' : `${by} did not answer. Is the connection all right?`); } if (t && t.token) this.signedIn(t.token, { by: t.by, nonce: t.nonce, name: t.name }); }; }; go('acGoogle', 'Google', () => N.google(K)); go('acApple', 'Apple', () => N.apple(K)); return; }
    if (Door.way()) return this.acLeave(B, K);
    /* Google draws its own button; the sign that it hands over is for this game only */
    try { await new Promise((ok, no) => { if (window.google && google.accounts && google.accounts.id) return ok(); const s = document.createElement('script'); s.src = 'https://accounts.google.com/gsi/client'; s.async = true; s.onload = ok; s.onerror = no; document.head.appendChild(s); setTimeout(no, 12000); }); } catch (e) { if (B.isConnected) { B.innerHTML = ''; this.acSay('Google cannot be reached right now. Is something blocking it, or is there no connection?'); } return; }
    if (!B.isConnected) return; B.innerHTML = '<div class="gbtn"></div>'; google.accounts.id.initialize({ client_id: K.google.web, callback: r => this.signedIn(r.credential, { by: 'google.com' }), auto_select: false, context: 'signin', ux_mode: 'popup' }); google.accounts.id.renderButton(B.firstChild, { type: 'standard', theme: 'outline', size: 'large', text: 'signin_with', shape: 'rectangular', logo_alignment: 'left', width: Math.min(340, B.clientWidth || 300), click_listener: () => this.acElse(B) });
  },
  /* some browsers do not let the small window answer. Whoever comes back without being signed in gets the other way as well */
  acElse(B) { removeEventListener('focus', this.acBackT); this.acBackT = () => { removeEventListener('focus', this.acBackT); setTimeout(async () => { const b = B.isConnected && B.querySelector('.gbtn'); if (!b || this.cloud.in_ || $('acElse')) return; const p = await Door.plan(this.keys); if (!b.isConnected || $('acElse')) return; b.insertAdjacentHTML('afterend', '<button class="go plain" id="acElse">Sign in without the small window</button>'); $('acElse').onclick = () => this.acGo(B, p); }, 3500); }; addEventListener('focus', this.acBackT); },
  /* the whole page goes to Google and comes back */
  async acLeave(B, K) { const p = await Door.plan(K); if (!B.isConnected) return; B.innerHTML = '<button class="go" id="acGoogle">Sign in with Google</button>'; $('acGoogle').onclick = () => { Sound.start(); this.acGo(B, p); }; },
  acGo(B, p) {
    if (this.pt) return this.acSay('You are in a party. Leave it first, and then sign in.'); if (navigator.onLine === false) return this.acSay(this.acWord('line')); Sound.fx('tap'); this.acSay(''); Save.put(); B.innerHTML = '<div class="looking" aria-hidden="true"><i></i><i></i><i></i></div>';
    /* the game holds still, so that nothing is in the way of the browser, and lets go of the graphics card when it is gone: a phone has to have room for the game that comes back. Still here after a while? Then it goes on, and the button is there again */
    this.leaving = true; setTimeout(() => { this.leaving = false; this.resize(); if (B.isConnected && B.querySelector('.looking') && !this.cloud.in_ && this.cloud.state !== 'busy') this.acWays(); }, 12000); Door.leave(p);
  },
  async signedIn(token, o) {
    const C = this.cloud, open = !!$('acBtns') && !$('shade').hidden, before = starCount() + Save.d.grow.light; if (open) { $('acBtns').innerHTML = '<div class="looking" aria-hidden="true"><i></i><i></i><i></i></div>'; this.acSay(''); } const ok = await C.enter(token, o); if (!ok) { if ($('acBtns')) { this.acWays(); this.acSay(this.acWord(C.why)); } return; } if (!Save.d.name && C.me.who) { const n = tidyName(C.me.who.split(' ')[0]); if (n) { Save.d.name = n; Save.put(); if (this.pals) this.pals.rename(n); await C.sync(); } }
    Sound.fx('join'); this.note(starCount() + Save.d.grow.light > before ? 'Your progress is here.' : 'Your progress is saved from now on.'); if ($('acBtns') || $('shade').hidden) { if (this.screen === 'front' || this.screen === 'team') this.accountOwn(); } if (this.screen === 'front' && this.F && this.F.menu) this.fillMenu();
  },
  acWord: w => ({ line: 'No connection right now. Try again in a moment.', again: 'You have been signed out. Sign in once more, and everything goes on.', shut: 'Signing in does not work at the moment. Your progress stays on this device.', other: 'That did not work. Your progress is safe on this device. Try again in a moment.' })[w] || '',
  accountOwn() {
    const C = this.cloud, m = C.me; this.card(`<h2>Your account</h2><p><b>${esc_(m.who || 'Signed in')}</b>${m.mail ? `<br>${esc_(m.mail)}` : ''}</p><p class="what" id="acState">${this.acState()}</p><div class="btns"><button class="go" id="cOk">Back</button><button class="go plain" id="acOut">Sign out</button><button class="go plain" id="acDel">Delete account and saved progress</button></div>`);
    $('cOk').onclick = () => { Sound.fx('tap'); this.acBack(); }; $('acOut').onclick = async () => { Sound.fx('tap'); $('acOut').disabled = true; await C.leave(); this.note('Signed out. Your progress is still on this device.'); this.acBack(); }; $('acDel').onclick = () => { Sound.fx('tap'); this.accountGone(); };
  },
  acState() { const C = this.cloud; return C.state === 'fail' ? this.acWord(C.why) : C.state === 'busy' ? 'Saving.' : C.dirty ? 'The latest changes are saved in a moment.' : C.me.at ? `Saved ${sinceWord(C.me.at)}.` : 'Saved.'; },
  accountGone() {
    const C = this.cloud; this.card(`<h2>Delete your account?</h2><p>Your account in this game, the progress saved in it and your friend code are deleted for good. Your friends no longer have you on their list. This cannot be undone.</p><p>The progress on this device stays. Your Google account itself is not touched.</p><p class="wrong" id="acWrong" role="alert" hidden></p><div class="btns two"><button class="go" id="cNo">Keep it</button><button class="go plain" id="cYes">Delete</button></div>`);
    $('cNo').onclick = () => { Sound.fx('tap'); this.accountOwn(); }; $('cYes').onclick = async () => { Sound.fx('tap'); $('cYes').disabled = $('cNo').disabled = true; $('cYes').textContent = 'One moment'; const w = await C.erase(); if (w !== 'done') { if (!$('cYes')) return; $('cYes').disabled = $('cNo').disabled = false; $('cYes').textContent = 'Delete'; return this.acSay(w === 'again' ? 'To be sure that it is you: sign out, sign in again, and then delete it.' : this.acWord(w)); } if (this.pals) { await this.pals.vanish(); this.pals = null; } delete Save.d.pal; Save.put(); this.note('Your account is gone, and everything that was saved in it.'); this.acBack(); if (this.screen === 'front' && this.F && this.F.menu) this.fillMenu(); };
  },
  cloudSays() { const C = this.cloud, e = $('acState'); if (e && !$('shade').hidden) e.textContent = this.acState(); if (this.screen === 'front' && this.F && this.F.menu) this.fillMenu(); if (C.state === 'fail' && C.why === 'again' && !$('acBtns')) this.note('You have been signed out. Sign in again to go on saving online.'); },
});
const esc_ = t => String(t || '').replace(/[<>&"']/g, c => `&#${c.charCodeAt(0)};`).slice(0, 80);
{ const G = Game.prototype, over = (name, f) => { const was = G[name]; G[name] = function (...a) { return f.call(this, was.bind(this), ...a); }; };
  over('comeBack', function (was) { was(); this.goOnline(); });
  over('fillMenu', function (was) { was(); const C = this.cloud, E = $('mWho'); E.hidden = !C; if (!C) return; E.parentNode.classList.add('three'); const on = C.in_; E.innerHTML = `${icon('cloud')}${on ? (C.state === 'fail' ? 'Not saved' : 'Saved') : 'Sign in'}`; E.classList.toggle('ripe', !on && !Save.d.seen.account); });
  over('wire', function (was) { was(); $('mWho').onclick = () => { Sound.start(); Sound.fx('tap'); this.accountCard(); }; });
  over('options', function (was, from) { was(from); const C = this.cloud, O = $('card').querySelector('.opts'); if (!C || !O || from === true) return; O.insertAdjacentHTML('afterbegin', `<button class="opt" id="oWho"><span>Your account<small>${C.in_ ? esc_(C.me.mail || C.me.who) : 'Your progress on every device'}</small></span><em>${C.in_ ? 'On' : 'Sign in'}</em></button>`); $('oWho').onclick = () => { Sound.start(); Sound.fx('tap'); this.accountCard('set'); }; });
}
