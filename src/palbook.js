/* ------------------------------------------------------------------
   Friends: the screens. Who they are and how they find each other is
   in pals.js, the party itself in party.js and friends.js.
     circle()       my friends. They exist from the first time somebody
                    wants to play with others
     friendsCard()  the way in, from the main menu: who is here, one
                    tap invites them; start a party, or join one
     addCard()      somebody becomes a friend, once, by code or link
     bondCard()     somebody has followed such a link
     knocks()       an invitation or a question, wherever I am
------------------------------------------------------------------- */
const DOING = ['', 'Here now', 'In a party', 'In a fight with friends', 'In a fight'];
const lastHere = t => { if (!t) return 'Not here right now'; const day = x => Math.floor((x - new Date().getTimezoneOffset() * 60000) / 864e5), d = day(Date.now()) - day(t * 1000); return d < 1 ? 'Was here today' : d < 2 ? 'Was here yesterday' : d < 31 ? `Was here ${d} days ago` : 'Was here some time ago'; };
Object.assign(Game.prototype, {
  /* what my friends may know of me: that I am here, and whether I have time */
  doing() { return this.shared ? 3 : this.pt && this.pt.S ? 2 : this.b && !this.over && this.screen === 'battle' && !this.show ? 4 : 1; },
  circle() {
    if (this.pals || !this.canMeet()) return this.pals || null; const d = Save.d; if (!Pals.good(d.pal)) d.pal = Pals.fresh(); Save.put();
    const P = this.pals = new Pals({ me: d.pal, name: d.name || 'Player', doing: () => this.doing(), keep: () => Save.put(), on: (e, x) => { if (this.pals === P) this.palSays(e, x || {}); } }); P.open().catch(() => { if (this.pals === P) { P.close(); this.pals = null; } }); return P;
  },
  /* ---- the way in ---- */
  friendsCard() {
    const P = this.circle(), on = !!(this.pt && this.pt.S); if (!P) return; if (!Save.d.seen.pals) { Save.d.seen.pals = 1; Save.put(); }
    this.card(`<h2>${on ? 'Friends' : 'Play with friends'}</h2><div class="circle${on ? '' : ' whole'}"><div class="idline">${this.nameField()}<button id="plCode" aria-label="Copy my friend code"><small>Your friend code</small><b>${P.code ? PalCode.show(P.code) : ''}</b></button></div>
      <div class="palSide"><div class="palTop"><h3>Friends</h3><button class="go" id="plAdd">Add friend</button></div><ul class="folk" id="palBox"></ul></div>
      ${on ? '' : `<div class="begin"><button class="go" id="pmStart">Start a party</button><div class="orjoin"><label class="field"><span>Or join one</span><input id="pmCode" type="text" maxlength="200" placeholder="Code or link" autocapitalize="characters" autocomplete="off" spellcheck="false"></label><button class="go plain" id="pmJoin">Join</button></div><p class="wrong" id="pmWrong" role="alert" hidden></p></div>`}</div><div class="btns"><button class="go plain" id="cOk">Back</button></div>`);
    $('cOk').onclick = () => { Sound.fx('tap'); this.callMe(); $('shade').hidden = true; }; $('plAdd').onclick = () => { Sound.start(); Sound.fx('pick'); this.callMe(); this.addCard(); }; $('plCode').onclick = () => { Sound.start(); Sound.fx('tap'); this.sendCode($('plCode').querySelector('small')); }; $('pmName').onchange = () => this.callMe(); this.drawPals();
    if (on) { $('pmName').onkeydown = e => { if (e.key === 'Enter') { e.preventDefault(); $('pmName').blur(); } }; return; }
    $('pmStart').onclick = () => { Sound.start(); Sound.fx('ready'); this.callMe(); $('shade').hidden = true; this.openParty({ code: Code.make(), host: true }); };
    const wrong = t => { Sound.fx('no'); const w = $('pmWrong'); w.textContent = t; w.hidden = false; $('pmCode').focus(); }, join = () => { Sound.start(); const t = $('pmCode').value, c = Code.read(t), f = PalCode.read(t); this.callMe(); if (f) { Sound.fx('pick'); return this.addCard(f); } if (!c) return wrong(t.trim() ? 'That is not a code. It has six signs, for example K7M 4QX.' : 'Type the code your friend sees, or paste the link.'); Sound.fx('pick'); this.openParty({ code: c }); };
    $('pmJoin').onclick = join; $('pmCode').onkeydown = e => { if (e.key === 'Enter') { e.preventDefault(); join(); } }; $('pmName').onkeydown = e => { if (e.key === 'Enter') { e.preventDefault(); $('pmCode').value ? join() : $('pmStart').focus(); } }; if (matchMedia('(hover: hover)').matches) (Save.d.name ? $('pmStart') : $('pmName')).focus({ preventScroll: true });
  },
  /* the name has been written: my friends hear of it as well */
  callMe() { const v = this.takeName(); if (v && this.pals) this.pals.rename(v); return v; },
  palRow(x) {
    const P = this.pals, here = this.pt && this.pt.S && this.pt.all.some(f => f.pal === x.id && f.st < 2), st = here ? 'In your party' : x.call ? 'Invites you to their party' : x.called ? 'Invited' : x.on ? DOING[x.on] : lastHere(x.last);
    if (x.how === 'asks') return `<li class="asks" data-id="${x.id}"><u></u><span><b>${x.name}</b><small>Would like to be friends</small></span><button class="go" data-do="yes">Yes</button><button class="go plain" data-do="no">No</button></li>`;
    if (x.how === 'asked') return `<li class="off" data-id="${x.id}"><u></u><span><b>${x.name}</b><small>Asked. No answer yet</small></span><button class="text" data-do="drop">Take back</button></li>`;
    return `<li class="${x.on ? 'awake' : ''}" data-id="${x.id}"><u></u><span><b>${x.name}</b><small>${st}</small></span>${here ? '' : x.call ? '<button class="go" data-do="join">Join</button>' : `<button class="go${x.on ? '' : ' plain'}" data-do="call"${x.called && P.now() - P.me.L[x.id].v[1] < 20 ? ' disabled' : ''}>${x.called ? 'Again' : 'Invite'}</button>`}<button class="dots" data-do="more" aria-label="More about ${x.name}"><i></i><i></i><i></i></button></li>`;
  },
  drawPals() {
    const B = $('palBox'), P = this.pals; if (!B || !P) return; const c = $('plCode'); if (c && P.code) { const b = c.querySelector('b'), t = PalCode.show(P.code); if (b.textContent !== t) b.textContent = t; }
    const L = P.list(), h = L.length ? L.map(x => this.palRow(x)).join('') : '<li class="free"><u></u><span><b>Nobody yet</b><small>Add a friend once. After that, one tap invites them.</small></span></li>'; if (this.palHtml === h && B.childElementCount) return; this.palHtml = h; const a = document.activeElement, k = a && B.contains(a) && a.dataset.do ? [a.closest('li').dataset.id, a.dataset.do] : null; B.innerHTML = h; if (k) { const q = B.querySelector(`[data-id="${k[0]}"] [data-do="${k[1]}"]`); if (q) q.focus({ preventScroll: true }); } B.onclick = e => this.palTap(e);
  },
  /* any button that belongs to a friend, wherever it stands */
  palTap(e) {
    const b = e.target.closest('[data-do]'), P = this.pals; if (!b || !P) return false; const id = (b.closest('[data-id]') || b).dataset.id, k = b.dataset.do, n = b.closest('[data-name]'), name = (P.me.L[id] || {}).n || (n && n.dataset.name) || 'Player'; Sound.start();
    if (k === 'yes' || k === 'add') { Sound.fx('join'); const was = P.how(id); P.ask(id, name).then(ok => { if (!ok) this.note(`That is ${PAL.most} friends, and there is no room for more.`); else if (was !== 'asks') this.note(`${name} has been asked.`); }); } else if (k === 'no') { Sound.fx('tap'); P.refuse(id); } else if (k === 'drop') { Sound.fx('tap'); P.remove(id); } else if (k === 'more') { Sound.fx('tap'); this.palCard(id); } else if (k === 'call') { Sound.fx('ready'); this.callIn(id); } else if (k === 'join') { Sound.fx('pick'); this.answerCall(id, true); } else return false; return true;
  },
  /* one tap: the party is there, and my friend knows */
  callIn(id) {
    const P = this.pals, r = P.me.L[id]; if (!r) return; if ($('pmName')) this.callMe(); if (!this.pt) { $('shade').hidden = true; this.openParty({ code: Code.make(), host: true }); } else if ($('palBox')) $('shade').hidden = true;
    if (!this.pt) return; P.invite(id, this.pt.code); if (!P.is(id)) this.note(`${r.n} is not here right now. They see it if they open the game in the next quarter of an hour.`); else this.note(`${r.n} has been invited.`); if (this.mate === 'lobby' && this.screen === 'team') this.drawMates();
  },
  palCard(id) {
    const P = this.pals, r = P.me.L[id]; if (!r) return; this.card(`<h2>${r.n}</h2><p>${P.is(id) ? DOING[P.is(id)] : lastHere(r.l)}.</p><div class="btns"><button class="go" id="cOk">Back</button><button class="go plain" id="plGone">Remove from my friends</button></div>`);
    $('cOk').onclick = () => { Sound.fx('tap'); this.friendsCard(); }; $('plGone').onclick = () => { Sound.fx('tap'); this.card(`<h2>Remove ${r.n}?</h2><p>You will not be on each other's list any more. You can add each other again at any time.</p><div class="btns two"><button class="go" id="cNo">Keep</button><button class="go plain" id="cYes">Remove</button></div>`); $('cNo').onclick = () => { Sound.fx('tap'); this.friendsCard(); }; $('cYes').onclick = () => { Sound.fx('tap'); P.remove(id); this.friendsCard(); }; };
  },

  /* ---- somebody new ---- */
  palLink() { return `${this.ownPlace()}#friend=${this.pals.code}&k=${this.pals.spare()}`; },
  /* the code goes wherever you like; where nothing can be sent from here it is copied */
  async sendCode(e) {
    const P = this.pals; if (!P || !P.code) return; const url = this.palLink(), text = `Be my friend in Eight Skies. My friend code is ${PalCode.show(P.code)}.`, was = e.textContent, say = t => { e.textContent = t; clearTimeout(this.codeT); this.codeT = setTimeout(() => { if (e.isConnected) e.textContent = e.dataset.was || was; }, 2400); }; if (!e.dataset.was) e.dataset.was = was;
    if (await this.sendOn({ title: 'Eight Skies', text, url }) === 'sent') return; try { await navigator.clipboard.writeText(`${text} ${url}`); say('Copied'); } catch (x) { say('Tell them this code'); }
  },
  addCard(code = '') {
    const P = this.circle(); if (!P) return; this.card(`<h2>Add a friend</h2><p>You only do this once. After that you see each other in your lists, and one tap invites them.</p>${Save.d.name ? '' : this.nameField()}<label class="field"><span>Their friend code</span><input id="plFind" type="text" maxlength="200" placeholder="Code or link" value="${code ? PalCode.show(code) : ''}" autocapitalize="characters" autocomplete="off" spellcheck="false"></label><p class="wrong" id="plWrong" role="alert" hidden></p><button class="go" id="plAsk">Add friend</button>
      <div class="yours"><p><small>Or give them yours</small><b>${PalCode.show(P.code || '')}</b></p><button class="go plain" id="plSend">Send my code</button></div><div class="btns"><button class="go plain" id="cOk">Back</button></div>`);
    const I = $('plFind'), A = $('plAsk'), wrong = t => { if (!I.isConnected) return; Sound.fx('no'); $('plWrong').textContent = t; $('plWrong').hidden = false; A.disabled = false; A.textContent = 'Add friend'; };
    const go = async () => {
      Sound.start(); if (A.disabled) return; $('plWrong').hidden = true; const t = I.value, c = PalCode.read(t); if ($('pmName') && !this.callMe()) { $('pmName').focus(); return wrong('What do your friends call you?'); } if (!c) return wrong(Code.read(t) ? 'That is the code of a party. A friend code has eight signs. It stands under Play with friends.' : t.trim() ? 'That is not a friend code. It has eight signs, for example K7MQ 4XRD.' : 'Type the friend code your friend sees under Play with friends.');
      Sound.fx('pick'); A.disabled = true; A.textContent = 'Looking'; const f = await P.find(c); if (!I.isConnected) return; if (f === 'me') return wrong('That is your own code.'); if (f === 'line') return wrong('No connection right now. Try again in a moment.'); if (!f) return wrong('Nobody has this code. Check it with your friend: it stands under Play with friends, on the website or in the app.'); const how = P.how(f.id); if (how === 'friend') return wrong(`${f.name} is your friend already.`);
      const k = (t.match(/[&?#]k=([a-z0-9]{6})/) || [])[1]; await P.ask(f.id, f.name, k); if (!I.isConnected) return; if (how !== 'asks') { Sound.fx('join'); this.note(k ? `${f.name} will be on your list as soon as they have the game open.` : `${f.name} has been asked.`); } this.friendsCard();
    };
    A.onclick = go; I.onkeydown = e => { if (e.key === 'Enter') { e.preventDefault(); go(); } }; $('cOk').onclick = () => { Sound.fx('tap'); this.friendsCard(); }; $('plSend').onclick = () => { Sound.start(); Sound.fx('tap'); this.callMe(); this.sendCode($('plSend')); }; if (code) go(); else if (matchMedia('(hover: hover)').matches) ($('pmName') || I).focus({ preventScroll: true });
  },
  /* somebody has sent me the link to their code */
  async bondCard() {
    const q = this.befriend; this.befriend = null; if (!q) return; const P = this.circle(); if (!P) return; this.forget(); this.card(`<h2>A new friend</h2><p id="plWho">One moment: whose link is this?</p>${this.nameField()}<p class="wrong" id="plWrong" role="alert" hidden></p><div class="btns two"><button class="go" id="plAsk" disabled>Add friend</button><button class="go plain" id="cOk">Not now</button></div>`); const A = $('plAsk'), W = $('plWho'); $('cOk').onclick = () => { Sound.start(); Sound.fx('tap'); $('shade').hidden = true; };
    const f = await P.find(q.c); if (!A.isConnected) return; if (!f || typeof f === 'string') { W.textContent = f === 'me' ? 'This is your own link. Send it to a friend.' : f === 'line' ? 'There is no connection right now. Open the link again in a moment.' : 'Nobody has this code any more. Ask your friend for a new link.'; A.hidden = true; return; } if (P.how(f.id) === 'friend') { W.innerHTML = `You and <b>${f.name}</b> are friends already.`; A.hidden = true; return; }
    W.innerHTML = `<b>${f.name}</b> would like to be your friend. You see each other in your lists then, and one tap is enough to play together.`; A.disabled = false; A.onclick = async () => { Sound.start(); if (!this.callMe()) { Sound.fx('no'); $('plWrong').textContent = 'What do your friends call you?'; $('plWrong').hidden = false; $('pmName').focus(); return; } Sound.fx('join'); A.disabled = true; await P.ask(f.id, f.name, q.k); if (A.isConnected) { $('shade').hidden = true; this.friendsCard(); } };
  },

  /* ---- what comes in ---- */
  palSays(e, d) {
    const P = this.pals, n = d.id && P.me.L[d.id] ? P.me.L[d.id].n : ''; if (e === 'list') { if (this.rung && this.rung.k === 'ask' && P.how(this.rung.id) !== 'asks') this.knockOff(); /* answered already, on another device of mine */ if ($('palBox') && !$('shade').hidden) this.drawPals(); if (this.screen === 'front' && this.F && this.F.menu) this.fillMenu(); else if (this.mate === 'lobby' && this.screen === 'team' && this.mtState() !== this.mtKey) this.drawMates(); return; }
    if (e === 'bond') { Sound.fx('join'); this.note('and you are friends now', { no: 1, name: n }); this.knockOff(d.id); } else if (e === 'no') this.note('cannot come right now', { no: 5, name: n }); else if (e === 'hush') this.knockOff(d.id); else if (e === 'call') this.knocks({ id: d.id, k: 'call' }); else if (e === 'ask') { if (this.b && this.screen === 'battle' || this.mate === 'fight') this.note('would like to be your friend. You can answer in the main menu.', { no: 1, name: n }); else this.knocks({ id: d.id, k: 'ask' }); }
  },
  knocks(q) {
    const P = this.pals, r = P && P.me.L[q.id], C = $('knock'); if (!r) return; if (this.screen === 'load' || this.busy || this.screen === 'front' && !(this.F && this.F.menu)) { clearTimeout(this.laterT); this.laterT = setTimeout(() => this.knocks(q), 900); return; } if (q.k === 'call' ? !P.list().some(x => x.id === q.id && x.call) : P.how(q.id) !== 'asks') return; if (q.k === 'call' && this.pt && this.pt.code === r.c[0]) return; if (q.k === 'ask' && $('palBox') && !$('shade').hidden) return;
    const call = q.k === 'call', far = call && this.pt && this.pt.S && this.pt.all.length > 1; this.rung = q; C.innerHTML = `<p><b>${r.n}</b> ${call ? `invites you to ${far ? 'another' : 'their'} party${far ? '. You would leave this one.' : '.'}` : 'would like to be your friend.'}</p><button class="go" id="knYes">${call ? 'Join' : 'Yes'}</button><button class="go plain" id="knNo">${call ? 'Not now' : 'No'}</button>`; C.hidden = false; Sound.fx('join'); if (call && navigator.vibrate) try { navigator.vibrate(60); } catch (e) { /* not here */ } if (document.hidden) { this.titled = this.titled || document.title; document.title = `${r.n} ${call ? 'invites you' : 'would like to be your friend'}`; }
    clearTimeout(this.knockT); this.knockT = setTimeout(() => this.knockOff(q.id), call ? 60000 : 30000); $('knYes').onclick = () => { Sound.start(); this.knockOff(); if (call) { Sound.fx('pick'); this.answerCall(q.id, true); } else { Sound.fx('join'); P.ask(q.id, r.n); } }; $('knNo').onclick = () => { Sound.start(); Sound.fx('tap'); this.knockOff(); if (call) this.answerCall(q.id, false); else P.refuse(q.id); };
  },
  knockOff(id) { if (!this.rung || id && this.rung.id !== id) return; this.rung = null; clearTimeout(this.knockT); $('knock').hidden = true; $('knock').innerHTML = ''; },
  /* from wherever I am into their party */
  async answerCall(id, yes) {
    const P = this.pals, x = P.list().find(q => q.id === id); P.answer(id, yes); if (!yes) { const r = P.me.L[id]; if (r && r.c) r.c = ['', r.c[1]]; P.on('list'); return; } if (!x || !x.call) { this.note('That invitation is over.'); return; } const code = x.call; if (this.pt && this.pt.code === code) return; if ($('pmName')) this.callMe(); await this.toMenu(); this.openParty({ code });
  },
  async toMenu() { for (let i = 0; this.busy && i < 80; i++) await new Promise(r => setTimeout(r, 100)); if (this.pt) this.leaveParty(); this.knockOff(); this.paused = false; this.lesson = this.show = null; this.b = null; this.over = null; this.taleAt = null; $('shade').hidden = true; if (!(this.screen === 'front' && this.F && this.F.menu)) this.front(true); },

  /* ---- in the party: who of my friends is here ---- */
  nearRow() {
    const P = this.pals; if (!P) return ''; const S = this.pt.S, full = this.pt.all.length >= (S.o === 'duel' ? PARTY.most : PARTY.trio), L = P.list().filter(x => x.how === 'friend'), here = new Set(this.pt.all.map(f => f.pal)), N = L.filter(x => !here.has(x.id) && (x.on || x.called)).slice(0, 8); if (!L.length) return `<div class="near"><button class="text" id="mtPals">Friends</button><span>Add them once, and one tap invites them</span></div>`;
    return `<div class="near"><button class="text" id="mtPals">Friends</button>${N.length ? N.map(x => `<button class="pal${x.called ? ' called' : ''}" data-id="${x.id}" data-do="call"${full || x.called && P.now() - P.me.L[x.id].v[1] < 20 ? ' disabled' : ''}><u class="${x.on ? 'on' : ''}"></u>${x.name}<em>${x.called ? 'Invited' : 'Invite'}</em></button>`).join('') : `<span>${L.some(x => here.has(x.id)) && !L.some(x => !here.has(x.id)) ? 'All of them are in this party' : 'None of them is here right now'}</span>`}</div>`;
  },
  /* somebody in my party who is not a friend yet */
  palOf(f) { const P = this.pals; if (!P || f.me || !f.pal || f.pal === P.id) return ''; const h = P.how(f.pal); return h === 'friend' ? '' : h === 'asked' ? '<small>Asked to be friends</small>' : `<button class="text" data-id="${f.pal}" data-name="${f.name}" data-do="${h === 'asks' ? 'yes' : 'add'}">${h === 'asks' ? 'Wants to be friends. Yes' : 'Add friend'}</button>`; },
  /* after a fight: whoever was in it and is not on my list */
  strangers() { const L = this.pals && this.pt ? this.pt.all.filter(f => this.palOf(f) && !['asked', 'friend'].includes(this.pals.how(f.pal))) : []; return L.length ? `<div class="again">${L.slice(0, 3).map(f => `<button class="text" data-id="${f.pal}" data-name="${f.name}" data-do="add">Add ${f.name} as a friend</button>`).join('')}</div>` : ''; },
});
{ const G = Game.prototype, over = (name, f) => { const was = G[name]; G[name] = function (...a) { return f.call(this, was.bind(this), ...a); }; };
  over('partyDone', function (was) { was(); const A = $('card').querySelector('.again'); if (A) A.onclick = e => { const b = e.target.closest('[data-do]'); if (b && this.palTap(e)) { b.disabled = true; b.textContent = 'Asked'; } }; });
  over('leaveParty', function (was) { if (this.pals && this.pt) this.pals.uninvite(); was(); });
  over('comeBack', function (was) { was(); if (!this.canMeet()) return; const c = location.hash.startsWith('#friend=') ? PalCode.read(location.hash) : ''; if (c) this.befriend = { c, k: (location.hash.match(/&k=([a-z0-9]{6})/) || [])[1] }; if (Pals.good(Save.d.pal)) setTimeout(() => this.circle(), 1200); });
  over('news', function (was) { if (this.befriend && !this.invite && !this.pt) return this.bondCard(); was(); });
  over('party', function (was, e, d) { if (e === 'closed' && this.pals) this.pals.uninvite(); was(e, d); if (e === 'state' && this.pals && this.pt && this.pt.S) for (const f of this.pt.all) if (f.pal) this.pals.came(f.pal); });
  over('fillMenu', function (was) { was(); const P = this.pals; if (!P || this.pt) return; const L = P.list(), N = L.filter(x => x.how === 'friend' && x.on).map(x => x.name), A = L.filter(x => x.how === 'asks' || x.call), E = $('mMates'); if (N.length) E.querySelector('span').textContent = N.length > 3 ? `${N.length} friends are here` : `${names(N)} ${N.length > 1 ? 'are' : 'is'} here`; if (A.length) { const h = E.querySelector('.hint') || E.appendChild(document.createElement('em')); h.className = 'hint'; h.textContent = A.some(x => x.call) ? 'Invited' : A.length > 1 ? `${A.length} questions` : 'A question'; } });
  over('wire', function (was) {
    was(); document.addEventListener('visibilitychange', () => { if (!this.pals) return; if (!document.hidden) { if (this.titled) { document.title = this.titled; this.titled = ''; } this.pals.wake(); } }); addEventListener('online', () => { if (this.pals) this.pals.wake(); }); addEventListener('pagehide', () => { if (this.pals) this.pals.closing(); }); addEventListener('pageshow', e => { if (e.persisted && this.pals) this.pals.wake(); });
    addEventListener('hashchange', () => { const c = location.hash.startsWith('#friend=') ? PalCode.read(location.hash) : ''; if (!c || !this.canMeet()) return; this.befriend = { c, k: (location.hash.match(/&k=([a-z0-9]{6})/) || [])[1] }; if (this.screen === 'front' && this.F && this.F.menu && $('shade').hidden) this.bondCard(); });
  });
}
