/* ------------------------------------------------------------------
   Playing with friends: the screens. Who is in the party and how a
   fight stays the same for everybody is in party.js, and how words
   travel is in wire.js.
     mates()      the way in, from the main menu: start a party or join one
     lobby()      the team page with the party on it: who is there, what
                  is played, who brings whom, and "I'm ready"
     partyFight() everybody is ready: in with them
     partyDone()  how it ended, and once more
   this.pt is the party. this.mate says whether what is on the screen
   belongs to it: 'lobby' or 'fight'. Everything else can be looked at
   in the meantime; the party waits.
------------------------------------------------------------------- */
const AT_HOME = 'https://deepain-sain.github.io/eight-skies/'; // where friends can meet. Inside Claude a page may not talk to anybody else
const SAYINGS = ['Nice one!', 'All on one rival', 'Guard this turn', 'I need the energy', 'You take the sun', 'One moment', 'Good luck!', 'Well played'];
const PARTY_KEY = 'eight-skies-party', aWord = n => ['nobody', 'one', 'two', 'three', 'four', 'five', 'six'][n] || String(n);

/* a shared fight is on the screen */
Object.defineProperty(Game.prototype, 'shared', { get() { return !!(this.b && this.b.shared); } });
Object.assign(Game.prototype, {
  canMeet() { return typeof WebSocket === 'function' && !!(window.crypto && crypto.subtle) && !(window.claude && window.claude.use); },
  owns(u) { const P = this.pt; return !this.shared || !P || P.owner(u) === P.me; },

  /* ---- the way in ---- */
  mates() {
    if (!this.canMeet()) { this.card(`<h2>Play with friends</h2><p>Side by side against the computer, or against each other, with a link or a code. Your friends can be anywhere.</p><p>Friends meet on the game's own website. What you have found and learned here stays here, over there you begin anew.</p><div class="btns"><a class="go" id="cHome" href="${AT_HOME}" target="_blank" rel="noopener">Open the website</a><button class="go plain" id="cOk">Back</button></div>`); $('cOk').onclick = () => { Sound.fx('tap'); $('shade').hidden = true; }; return; }
    Save.d.seen.mates = 1; Save.put(); if (this.pt) { Sound.fx('pick'); this.lobby(); return; } this.matesCard();
  },
  nameField() { return `<label class="field"><span>Your name</span><input id="pmName" type="text" maxlength="${PARTY.name}" value="${Save.d.name || ''}" placeholder="What your friends call you" autocomplete="nickname" spellcheck="false"></label>`; },
  takeName() { const v = tidyName($('pmName') && $('pmName').value); if (v) { Save.d.name = v; Save.put(); } return v; },
  matesCard() {
    this.card(`<h2>Play with friends</h2><p>Side by side against the computer, or against each other. Your friends need nothing but a link or a code, and they can be anywhere.</p><div class="ways"><div>${this.nameField()}
      <button class="go" id="pmStart">Start a party</button></div>
      <div class="orjoin"><label class="field"><span>Or join one</span><input id="pmCode" type="text" maxlength="200" placeholder="Code or link" autocapitalize="characters" autocomplete="off" spellcheck="false"></label><button class="go plain" id="pmJoin">Join</button></div></div><p class="wrong" id="pmWrong" role="alert" hidden></p>
      <button class="go plain" id="cOk">Back</button>`);
    $('cOk').onclick = () => { Sound.fx('tap'); $('shade').hidden = true; }; $('pmStart').onclick = () => { Sound.start(); Sound.fx('ready'); this.takeName(); $('shade').hidden = true; this.openParty({ code: Code.make(), host: true }); };
    const join = () => { Sound.start(); const c = Code.read($('pmCode').value); if (!c) { Sound.fx('no'); const w = $('pmWrong'); w.textContent = $('pmCode').value.trim() ? 'That is not a code. It has six signs, for example K7M 4QX.' : 'Type the code your friend sees, or paste the link.'; w.hidden = false; $('pmCode').focus(); return; } Sound.fx('pick'); this.takeName(); this.openParty({ code: c }); };
    $('pmJoin').onclick = join; $('pmCode').onkeydown = e => { if (e.key === 'Enter') { e.preventDefault(); join(); } }; $('pmName').onkeydown = e => { if (e.key === 'Enter') { e.preventDefault(); $('pmCode').value ? join() : $('pmStart').focus(); } }; if (matchMedia('(hover: hover)').matches) (Save.d.name ? $('pmStart') : $('pmName')).focus({ preventScroll: true });
  },
  /* somebody has followed a link */
  inviteCard() {
    const c = this.invite, fresh = !Save.d.seen.lesson && !Save.d.cleared && !(Save.d.tale && Save.d.tale.at > 0); this.invite = ''; if (!c || this.pt) return;
    this.card(`<h2>You are invited</h2><p>A friend is waiting for you in the party <b class="nb">${Code.show(c)}</b>.</p>${fresh ? '<p><b>New here?</b> Every turn you pick one move for each of your fighters, and the card says what it will do. Then all moves play, one at a time. That is all you need for now.</p>' : ''}${this.nameField()}<div class="btns two"><button class="go" id="pmJoin">Join</button><button class="go plain" id="cOk">Not now</button></div>`);
    $('pmJoin').onclick = () => { Sound.start(); Sound.fx('pick'); this.takeName(); this.openParty({ code: c }); }; $('cOk').onclick = () => { Sound.start(); Sound.fx('tap'); $('shade').hidden = true; this.forget(); }; $('pmName').onkeydown = e => { if (e.key === 'Enter') { e.preventDefault(); $('pmJoin').click(); } }; if (matchMedia('(hover: hover)').matches) (Save.d.name ? $('pmJoin') : $('pmName')).focus({ preventScroll: true });
  },
  forget() { try { history.replaceState(null, '', location.pathname + location.search); } catch (e) { /* not here */ } },
  link() { return `${/^https?:/.test(location.protocol) ? location.origin + location.pathname : AT_HOME}#party=${this.pt.code}`; },

  /* ---- a party begins, for me ---- */
  openParty({ code, host = false, was = null }) {
    if (this.pt) this.pt.leave(); const own = Save.d.mates, crew = Array.isArray(own) && own.length === 3 && own.every(x => FIGHTERS[x]) && new Set(own).size === 3 ? own : [...Save.d.team]; this.folk = null; this.mtTab = 'party'; this.lineOff = 0;
    const P = this.pt = new Party({ code, host, was, me: was ? was.me : '', name: Save.d.name || '', crew, kit: id => { const g = Save.d.grow; return [Grow.level(g, id), SLOTS.map(k => Grow.rank(g, id, k)), Grow.uses(g, id) ? 1 : 0]; }, on: (e, d) => { if (this.pt === P) this.party(e, d); } });
    P.open().catch(() => { if (this.pt === P) this.party('closed', 'lost'); }); try { history.replaceState(null, '', '#party=' + code); } catch (e) { /* not here */ } if (host && !was) this.lobby(); else if (!host) this.joining(!!was);
  },
  joining(back) {
    this.card(`<h2>${back ? 'Back to your party' : 'On the way'}</h2><p id="pmLook">${back ? 'One moment.' : `Looking for the party <b class="nb">${Code.show(this.pt.code)}</b>.`}</p><div class="looking" aria-hidden="true"><i></i><i></i><i></i></div><div class="btns"><button class="go plain" id="cOk">Stop</button></div>`); $('cOk').onclick = () => { Sound.fx('tap'); $('shade').hidden = true; this.leaveParty(); }; this.looking = true; clearTimeout(this.lookT);
    this.lookT = setTimeout(() => { const p = $('pmLook'); if (this.looking && p && this.pt && !this.pt.S) p.innerHTML = this.pt.wire.up ? 'Nobody has answered yet. Is the code right, and does your friend have the game open in front of them? A phone sends it to sleep as soon as they look at something else.' : 'This device has no connection right now. The game keeps trying.'; }, 12000);
  },
  leaveParty() { const P = this.pt, on = this.shared; this.pt = null; this.looking = false; if (P) P.leave(); this.forget(); this.keepParty(null); this.mate = null; this.strip(); if (on) { this.b = null; this.over = null; } },
  keepParty(d) { try { if (d) sessionStorage.setItem(PARTY_KEY, JSON.stringify({ ...d, at: Date.now() })); else sessionStorage.removeItem(PARTY_KEY); } catch (e) { /* then a closed page stays closed */ } },
  /* the page has just been opened: was there a party, or an invitation? */
  comeBack() {
    if (!this.canMeet()) return; let was = null; try { was = JSON.parse(sessionStorage.getItem(PARTY_KEY) || 'null'); } catch (e) { /* nothing */ } const c = Code.read(location.hash.startsWith('#party=') ? location.hash : ''); if (was && (Date.now() - was.at > 15 * 60000 || !Code.read(was.code) || (c && c !== was.code))) was = null;
    if (c && !was) this.invite = c; this.cameFrom = was;
  },
  /* straight back into a party whose page was closed or sent to sleep */
  takeUp() { const was = this.cameFrom; this.cameFrom = null; if (!was || this.pt) return; if (this.F && !this.F.menu) this.begin(); this.openParty({ code: was.code, host: !!was.host, was }); if (was.host && !this.pt.back) this.lobby(); },

  /* ---- what the party has to say ---- */
  party(e, d) {
    const P = this.pt; if (e === 'keep') return this.keepParty(d); if (e === 'beat') { if (document.hidden) this.unseen(); return; }
    if (e === 'state') { this.gossip(); if (this.looking && P.S && P.face(P.me)) { this.looking = false; clearTimeout(this.lookT); $('shade').hidden = true; Sound.fx('join'); if (!P.m) this.lobby(); } else if (this.mate === 'lobby' && this.screen === 'team') { const k = this.mtState(); if (k !== this.mtKey) this.drawMates(); } else if (this.screen === 'front' && this.F && this.F.menu) this.fillMenu(); return; }
    if (e === 'match') return this.partyFight(d); if (e === 'orders') return this.partyGo(d);
    if (e === 'short') { Sound.fx('no'); this.note(`Not enough energy left for ${d.o.mv.name}: somebody was faster.`); return; }
    if (e === 'said') { const f = P.face(d.who); if (f && SAYINGS[d.i]) { this.note(SAYINGS[d.i], f, true); Sound.fx('peg', 0.9); } return; }
    if (e === 'line') { this.lineOff = d ? 0 : performance.now(); if (d && this.lineTold) { this.lineTold = false; this.note('The connection is back.'); } return; }
    if (e === 'ended') { if (d.why === 'missed') { this.b = null; this.over = null; this.lobby(); this.note('You were away for so long that the others have moved on.'); return; } this.wasLeft = true; if (this.shared && !this.over) this.b.end(d.win ? 'win' : 'lose'); return; }
    if (e === 'closed') { const f = this.hostName || 'Your friend', was = this.mate; this.pt = null; this.looking = false; this.forget(); this.keepParty(null); this.mate = null; this.strip(); if (was) { this.b = null; this.over = null; this.front(true); } const [h, t] = { host: ['The party is over', `${f} has closed it.`], lost: ['The party is over', `The connection to ${this.hostName ? f : 'it'} could not be made again.`], full: ['This party is full', 'There is no place left right now. Ask your friend to play against each other: then there is room for six.'], version: ['Two different versions', 'Your friend has another version of the game than you. Reload the page, both of you, and try again.'] }[d] || ['The party is over', '']; this.card(`<h2>${h}</h2><p>${t}</p><div class="btns">${d === 'version' ? '<button class="go" id="cNew">Reload the page</button>' : ''}<button class="go${d === 'version' ? ' plain' : ''}" id="cOk">All right</button></div>`); if ($('cNew')) $('cNew').onclick = () => location.reload(); $('cOk').onclick = () => { Sound.fx('tap'); $('shade').hidden = true; }; }
  },
  /* who has come, who is gone: said once, wherever you are in the game */
  gossip() {
    const P = this.pt, now = new Map(P.all.map(f => [f.id, f])), was = this.folk; this.folk = now; const host = P.S && P.face(P.S.h); if (host && !host.me) this.hostName = host.name; if (!was) return; const on = P.S.m && P.S.m.e === undefined;
    for (const [id, f] of now) { if (f.me) continue; const o = was.get(id); if (!o) { this.note('is here', f); Sound.fx('join'); } else if (o.st === 0 && f.st === 1) this.note(f.lead ? 'has lost the connection. It goes on as soon as they are back' : on ? 'has lost the connection. The computer plays for them until they are back' : 'has lost the connection', f); else if (o.st === 1 && f.st === 0) { this.note('is back', f); Sound.fx('join', 0.7); } } for (const [id, f] of was) if (!now.has(id) && !f.me) { this.note(on ? 'has left. The computer plays for them' : 'has left', f); Sound.fx('tap'); }
    if (this.mate !== 'lobby' && this.mate !== 'fight' && !this.looking && now.size > 1 && P.all.every(f => f.me || f.ready) && !P.ready && !this.asked) { this.asked = true; this.note('Everybody else is ready. Your party is in the main menu.'); } else if (P.ready || this.mate) this.asked = false;
  },
  /* see wire() below */
  unseen() {
    const t = performance.now(), d = Math.min(20, (t - (this.seenAt || t)) / 1000); this.seenAt = t; if (!document.hidden || d < 0.05 || this.stepping || !this.shared || this.mate !== 'fight' || this.screen !== 'battle' || this.busy || (this.over && !$('shade').hidden)) return;
    const on = Sound.on; Sound.on = false; this.stepping = true; try { for (let s = 0; s < d && this.shared; s += 0.05) this.step(0.05); } finally { Sound.on = on; this.stepping = false; }
  },
  /* a line that comes and goes. said: in their own words */
  note(text, f, said) { const N = $('notes'), e = document.createElement('p'); e.className = f ? `p${f.no % 6}${said ? ' said' : ''}` : ''; e.innerHTML = `${f ? `<b>${f.me ? 'You' : f.name}</b> ` : ''}${text}${said || /[.!?]$/.test(text) ? '' : '.'}`; N.appendChild(e); while (N.childElementCount > 3) N.firstChild.remove(); setTimeout(() => { e.classList.add('out'); setTimeout(() => e.remove(), 400); }, said ? 4200 : 5200); },

  /* ---- the party, on the team page ---- */
  lobby(tab) { if (!this.pt || !this.pt.S) return this.front(true); if (tab) this.mtTab = tab; this.mate = 'lobby'; this.keepMate = true; this.team(); this.keepMate = false; },
  mySide() { const f = this.pt.face(this.pt.me); return f && this.pt.S.o === 'duel' ? f.side : 0; },
  mySeats() { return seatsOf(this.pt.S, this.mySide()); },
  mtState() { const P = this.pt, S = P.S; return JSON.stringify([S.w, S.o, S.f, S.e, S.u, S.d, S.g, S.z, S.m && [S.m.i, S.m.e], P.hushed, P.set, this.mtTab, this.slot, this.focus]); },
  /* about how strong my side is */
  worthOf() { const P = this.pt, g = Save.d.grow, L = this.mySeats(); return L.reduce((n, x) => n + (x.who === P.me ? Grow.worth(g, x.id) : 1), 0) / 3; },
  drawMates() {
    const P = this.pt, S = P.S, me = P.face(P.me), duel = S.o === 'duel', host = P.host, seats = this.mySeats(), tab = this.mtTab, n = P.all.length, foes = duel ? [] : S.d.r, on = S.m && S.m.e === undefined; if (!me) return; const mine = seats.map((s, i) => (s.who === P.me ? i : -1)).filter(i => i >= 0); if (!mine.includes(this.slot) && mine.length) this.slot = mine[0]; if (!ROSTER.includes(this.focus)) this.focus = seats[this.slot].id; this.mtKey = this.mtState();
    $('team').className = `net tab-${tab}`; $('team').querySelector('.top h1').textContent = 'Your party'; $('mateTabs').innerHTML = [['party', 'Party'], ['team', 'Fighters']].map(([k, t]) => `<button role="tab" data-t="${k}" aria-selected="${tab === k}">${t}</button>`).join(''); $('mateTabs').querySelectorAll('button').forEach(b => { b.onclick = () => { Sound.start(); Sound.fx('tap'); this.mtTab = b.dataset.t; this.drawMates(); this.fit(); this.frameTeam(3); }; });
    /* who is there */
    const face = id => `<i class="w-${FIGHTERS[id].world}" style="background-image:url(${this.faces[id]})" title="${FIGHTERS[id].name}"></i>`, row = f => { const own = duel && f.side !== me.side ? [] : seatsOf(S, duel ? f.side : 0).filter(s => s.who === f.id), wins = S.z && S.z[f.id]; return `<li class="p${f.no % 6}${f.me ? ' me' : ''}${f.st ? ' off' : ''}"><u></u><span><b>${f.name}</b><small>${[f.lead ? (f.me ? 'You started it' : 'Started the party') : f.me ? 'You' : '', wins ? `${wins} won` : ''].filter(Boolean).join(', ')}</small></span><span class="fc">${own.map(s => face(s.id)).join('')}</span><em class="${f.st ? 'no' : f.ready ? 'yes' : ''}">${f.st ? 'No connection' : on && !f.ready ? 'In the fight' : f.ready ? 'Ready' : f.away ? 'Looking elsewhere' : 'Choosing'}</em></li>`; };
    const free = '<li class="free"><u></u><span><b>A free place</b><small>Send the link, or tell them the code</small></span></li>', L = P.all, side = k => L.filter(f => f.side === k), swap = (k, M) => { const t = M.length === 2 && M[S.u[k] ? 1 : 0]; return t && host ? `<button class="text" data-swap="${k}">${t.me ? 'You play' : t.name + ' plays'} two of the three. Swap</button>` : ''; }, folk = duel ? [me.side, 1 - me.side].map((k, i) => `<div><h3>${i ? 'Against you' : 'Your side'}${!i && side(1 - k).length < 3 && side(k).length > 1 ? '<button class="text" id="mtCross">Change sides</button>' : ''}</h3><ul class="folk">${side(k).map(row).join('')}${side(k).length ? '' : free}</ul>${swap(k, side(k))}</div>`).join('') : `<ul class="folk">${L.map(row).join('')}${n < 2 ? free : ''}</ul>${swap(0, L)}`;
    const seg = (id, L, at, lab) => `<div class="seg" role="radiogroup" aria-label="${lab}" data-g="${id}">${L.map((t, i) => `<button role="radio" aria-checked="${i === at}" data-v="${i}" ${host ? '' : 'disabled'}>${t}</button>`).join('')}</div>`, tw = !duel && TWISTS[S.d.w];
    const invite = `<div class="invite"><p><small>Code of the party</small><b>${Code.show(P.code)}</b></p><button class="go" id="mtSend">Invite</button></div>`, rules = 'Nobody shows a plan, and who moves first changes every turn.', twist = tw ? `<p class="what"><b>${tw.name}.</b> ${tw.text}</p>` : '', boss = P.face(S.h);
    /* whoever has started it decides what is played; the others read it */
    const play = host ? `${seg('o', ['Together', 'Against each other'], duel ? 1 : 0, 'What you play')}${duel ? `<p class="what">${rules}</p>${seg('f', ['Everybody equally strong', 'With your own levels'], S.f ? 0 : 1, 'How strong')}` : `<div class="foes">${seg('e', Together.ways, S.e, 'How hard')}<span class="fc">${foes.map(face).join('')}</span><button class="round-btn" id="mtDice" aria-label="Other rivals">${icon('dice')}</button></div>${twist}`}` : duel ? `<p class="what told"><b>Against each other,</b> ${S.f ? 'everybody equally strong' : 'with your own levels'}. ${rules}</p>` : `<div class="foes told"><p class="what"><b>Together</b> against ${['easy', 'even', 'hard'][S.e]} rivals</p><span class="fc">${foes.map(face).join('')}</span></div>${twist}`;
    const html = `${invite}${play}${folk}${host || !boss ? '' : `<p class="what tiny">${boss.name} decides what you play.</p>`}`;
    const B = $('mateBox'); if (this.mtHtml !== html || !B.childElementCount) { const y = B.scrollTop, a = document.activeElement, k = a && B.contains(a) ? (a.id ? '#' + a.id : a.dataset.v !== undefined ? `[data-g="${a.parentNode.dataset.g}"] [data-v="${a.dataset.v}"]` : '') : ''; this.mtHtml = html; B.innerHTML = html; B.scrollTop = y; if (k && B.querySelector(k)) B.querySelector(k).focus({ preventScroll: true }); this.wireMates(B); }
    /* who can be picked, and who is taken */
    const g = Save.d.grow, lean = id => (duel ? 0 : this.lean(id, foes)); $('roster').querySelectorAll('button').forEach(b => { const id = b.dataset.id, i = seats.findIndex(s => s.id === id), own = i >= 0 && seats[i].who === P.me, w = duel && S.f ? 1 : Grow.level(g, id); b.classList.toggle('on', i >= 0); b.classList.toggle('off', i >= 0 && !own); b.classList.toggle('up', lean(id) > 0); b.classList.toggle('dn', lean(id) < 0); b.dataset.n = i + 1; b.querySelector('.lv').textContent = w > 1 ? w : ''; b.setAttribute('aria-pressed', id === this.focus); });
    const even = duel && S.f, f = even ? { ...Grow.kit({ ...Grow.fresh(), two: g.two, use: g.use }, this.focus) } : Grow.kit(g, this.focus), line = (k, m) => `<li>${GLYPH.icon(f.id + '.' + (m.form || k))}<span><b>${m.name}${m.rank ? `<s>${ROMAN[m.rank]}</s>` : ''}</b><i>${k === 'sky' ? icon('dawn') : m.cost ? '<u></u>'.repeat(m.cost) : 'free'}</i></span><small>${k === 'sky' ? m.text.split('. ')[0].replace(/\.$/, '') : m.say}</small></li>`;
    $('sheet').className = 'w-' + f.world; $('sheet').innerHTML = `<header><h2>${f.name}</h2><span>${WORLDS[f.world].name} ${f.role.toLowerCase()}${even ? '' : `, level ${f.level}`}</span><button id="more">More<span> about ${midName(f)}</span>${icon('right')}</button></header><ul>${SLOTS.map(k => line(k, f[k])).join('')}</ul>`; $('more').onclick = () => { Sound.start(); Sound.fx('tap'); this.agFrom = 'team'; this.agThen = () => this.lobby('team'); this.agents(this.focus, 0); };
    /* the three on the stage, and whose they are */
    $('slots').innerHTML = seats.map((s, i) => { const o = P.face(s.who), q = FIGHTERS[s.id]; return `<button class="hit" data-i="${i}" tabindex="-1" aria-hidden="true"></button><button class="w-${q.world} whose p${o ? o.no % 6 : 0}" data-i="${i}" aria-pressed="${i === this.slot && tab === 'team'}" aria-label="${q.name}, played by ${o && o.me ? 'you' : o ? o.name : 'nobody yet'}"><small>${o ? (o.me ? 'You' : o.name) : ''}</small><span>${q.short || q.name}</span></button>`; }).join(''); $('slots').onclick = e => { const b = e.target.closest('button'); if (b) this.seatTap(+b.dataset.i); }; this.placeSlots();
    const F = $('fight'), wait = P.all.filter(q => !q.me && q.st === 0 && !q.ready); F.disabled = false; F.classList.toggle('plain', P.ready); F.textContent = on && !P.m ? 'They are fighting. You are in the next one' : n < 2 ? 'Waiting for a friend' : duel && !side(1 - me.side).length ? 'Somebody has to change sides' : !P.ready ? 'I\u2019m ready' : wait.length ? `Waiting for ${wait.length > 1 ? aWord(wait.length) + ' more' : wait[0].name}` : 'Here we go'; F.disabled = n < 2 || (on && !P.m) || (duel && !side(1 - me.side).length); $('quit').hidden = false; $('quit').textContent = 'Leave';
    const ids = seats.map(s => s.id).join(); if (this.mtIds !== ids) { this.mtIds = ids; seats.forEach((s, i) => { const a = this.view.actors[i]; if (!a || a.id !== s.id) this.seat(i, s.id); }); if (P.ready && this.mtOwn !== seats.filter(s => s.who === P.me).map(s => s.id).join()) P.prepare(false); } this.mtOwn = seats.filter(s => s.who === P.me).map(s => s.id).join(); if (this.mtTall !== $('teamPanel').offsetHeight) { this.mtTall = $('teamPanel').offsetHeight; this.fit(); this.frameTeam(3); }
  },
  wireMates(B) {
    const P = this.pt, tap = (id, f) => { const e = B.querySelector(id); if (e) e.onclick = () => { Sound.start(); Sound.fx('tap'); f(e); }; }; tap('#mtSend', e => this.invitation(e)); tap('#mtDice', () => P.redraw()); tap('#mtCross', () => { const f = P.face(P.me); P.cross(1 - f.side); }); B.querySelectorAll('[data-swap]').forEach(b => { b.onclick = () => { Sound.start(); Sound.fx('tap'); P.swap(+b.dataset.swap); }; });
    B.querySelectorAll('.seg button').forEach(b => { b.onclick = () => { const k = b.parentNode.dataset.g, v = +b.dataset.v; Sound.start(); if (k === 'o') { if (!v && P.all.length > 3) { Sound.fx('no'); this.note('Together there is room for three.'); return; } Sound.fx('pick'); P.mode(v ? 'duel' : 'coop'); } else { Sound.fx('tap'); P.option(k, k === 'f' ? !v : v); } }; });
  },
  seatTap(i) { const P = this.pt, s = this.mySeats()[i]; Sound.start(); if (!s) return; this.focus = s.id; if (s.who !== P.me) { const f = P.face(s.who); Sound.fx('tap'); if (f) this.note(`${f.name} picks this one.`); } else { Sound.fx('tap'); this.slot = i; this.mtTab = 'team'; } this.drawMates(); this.fit(); this.frameTeam(3); },
  /* another fighter for the place that is marked */
  matesChoose(id) {
    const P = this.pt, L = this.mySeats(), at = L.findIndex(s => s.id === id); this.focus = id; if (at >= 0) { if (L[at].who === P.me) { this.slot = at; Sound.fx('tap'); } else { Sound.fx('no'); const f = P.face(L[at].who); if (f) this.note(`${f.name} has ${FIGHTERS[id].name} already.`); } return this.drawMates(); }
    const s = L[this.slot] && L[this.slot].who === P.me ? L[this.slot] : L.find(x => x.who === P.me); if (!s) return; const crew = [...P.crew], k = crew.indexOf(s.id) >= 0 ? crew.indexOf(s.id) : s.nth, j = crew.indexOf(id); if (j >= 0) crew[j] = crew[k]; crew[k] = id; Save.d.mates = crew; Save.put(); Sound.fx('pick'); if (P.ready) P.prepare(false); P.dress(crew); this.drawMates();
  },
  /* the link goes wherever you like; where nothing can be sent from here it is copied */
  async invitation(e) {
    const P = this.pt, url = this.link(), text = `Play Eight Skies with me. The code of my party is ${Code.show(P.code)}.`, say = t => { const was = 'Invite'; e.textContent = t; clearTimeout(this.sentT); this.sentT = setTimeout(() => { const q = $('mtSend'); if (q) q.textContent = was; }, 2400); };
    if (navigator.share && matchMedia('(pointer: coarse)').matches) { try { await navigator.share({ title: 'Eight Skies', text, url }); return; } catch (x) { if (x && x.name === 'AbortError') return; } }
    try { await navigator.clipboard.writeText(url); say('Link copied'); } catch (x) { this.card(`<h2>Invite a friend</h2><p>Send them this link, or tell them the code <b class="nb">${Code.show(P.code)}</b>.</p><label class="field"><span>The link</span><input id="pmLink" type="text" readonly value="${url}"></label><div class="btns"><button class="go" id="cOk">Done</button></div>`); const i = $('pmLink'); i.onfocus = () => i.select(); i.focus(); $('cOk').onclick = () => { Sound.fx('tap'); $('shade').hidden = true; }; }
  },
  toggleReady() { const P = this.pt; if (!P || P.all.length < 2) return; Sound.start(); Sound.fx(P.ready ? 'tap' : 'ready'); P.prepare(!P.ready); if (this.mate === 'lobby' && this.screen === 'team') this.drawMates(); },
  askLeave() { const P = this.pt, many = P.all.length > 1; this.card(`<h2>Leave the party?</h2><p>${P.host ? (many ? 'You have started it, so it is over for everybody when you go.' : 'The code will no longer work.') : 'You can come back with the same code for as long as it is open.'}</p><div class="btns two"><button class="go" id="cNo">Stay</button><button class="go plain" id="cYes">Leave</button></div>`); $('cNo').onclick = () => { Sound.fx('tap'); $('shade').hidden = true; }; $('cYes').onclick = () => { Sound.fx('tap'); $('shade').hidden = true; this.leaveParty(); this.b = null; this.over = null; this.front(true); }; },

  /* ---- into the fight ---- */
  async partyFight(m) {
    const P = this.pt, here = () => this.pt === P && P.m === m; while (this.busy && here()) await new Promise(r => setTimeout(r, 120)); if (!here()) return; this.looking = false; clearTimeout(this.lookT); this.mate = 'fight'; this.pd = P.deal(m); this.lesson = this.show = null; this.taleAt = null; this.wasLeft = false; this.b = null; $('shade').hidden = true; if (this.screen === 'load' || !this.view) return; Sound.fx('ready'); await this.fight();
    if (!here()) return; if (!this.shared) { if (this.screen !== 'battle' || !this.b) { this.card('<h2>Somebody did not arrive</h2><p>One of the fighters could not be loaded. Is the connection all right?</p><div class="btns"><button class="go" id="cAgain">Try again</button></div>'); $('cAgain').onclick = () => { $('shade').hidden = true; this.partyFight(m); }; } return; }
    this.strip(); if (this.b.turn) { this.view.actors.forEach(a => { if (a && a.u && a.u.ko) { a.fall = 9; a.gone = true; } }); { const w = this.b.sky.world; if (w !== this.b.round.home) { this.stage.setSky(w || 'dawn'); this.sky(w); } } if (this.b.over) { this.on('over', { result: this.b.over }); return; } if (this.view.intro) this.view.endIntro(); this.on('turn', { n: this.b.turn }); this.note('The fight goes on from here.'); }
  },
  /* a turn begins: whom do I pick for? */
  partyTurn() {
    const P = this.pt, b = this.b, M = P.S.m; if (M && P.m && M.i === P.m.i && M.t - b.turn > 1 && P.log[b.turn] && P.log[b.turn + 1]) { setTimeout(() => this.partyFight(P.m), 0); return; } /* far behind: straight to where the others are */ P.turn(); if (b.phase !== 'pick') return;
    const due = this.dueMine(), own = b.live(0).filter(u => this.owns(u)); this.me = due[0] || own[0] || b.live(0)[0] || this.me; this.buildMoves(); this.lowTold = false; if (b.duel) this.ribbon('mine', `Turn ${b.turn}. ${b.opener() ? 'They move' : 'You move'} first`, due.length ? 'Pick your moves' : 'Nothing to pick for you', 1.5); if (!due.length) P.lock(true);
  },
  /* the picks of everybody are in */
  partyGo(t) { const P = this.pt, b = this.b; if (!this.shared || b.over || b.phase !== 'pick' || b.turn !== t || !P.log[t] || P.b !== b) return; if (this.pull) this.pull = null; P.check(t); P.play(b, P.log[t]); },
  /* every picture, while a shared fight is on */
  partyStep(real) {
    const P = this.pt, b = this.b; if (!P || !this.shared) return; const pick = b.phase === 'pick' && !this.over && !this.view.intro, left = pick && P.mine && P.turnAt ? PARTY.pick - (stamp() - P.turnAt) : 99;
    if (pick && P.mine && !P.mine.l && left <= 0) { P.lock(true); this.note('Time is up. Whoever has no move guards.'); } const show = pick && P.mine && !P.mine.l && left < 30 ? Math.ceil(left) : 0; this.set('clock', show, v => { const c = $('clockTag'); c.hidden = !v; c.textContent = v + ' s'; c.classList.toggle('hot', v > 0 && v <= 10); if (v && v <= 5) Sound.fx('tap', 0.5); });
    if (b.duel) { const g = Math.floor(b.sides[1].gauge); this.set('foeSun', g, v => { const e = $('foeSun'); e.hidden = false; e.style.setProperty('--left', v + '%'); e.classList.toggle('full', v >= 100); e.title = `Their sun is ${v}% full`; e.querySelector('b').textContent = v >= 100 ? 'Full' : v + '%'; }); }
    if (this.lineOff && performance.now() - this.lineOff > 4000 && !this.lineTold) { this.lineTold = true; this.note('No connection right now. The game keeps trying.'); }
  },
  /* does a side belong to more than one of us? */
  crowd(s) { return new Set(this.b.units.filter(u => u.side === s).map(u => this.pt.owner(u))).size > 1; },
  /* who plays whom, on the cards and over their heads */
  tagHud() {
    const P = this.pt, b = this.b, M = P.m; if (!M) return; const many = s => this.crowd(s); b.units.filter(u => !u.side).forEach((u, i) => { const f = P.face(P.owner(u)), c = this.chips[i]; c.classList.toggle('theirs', !this.owns(u)); if (many(0) && f) c.insertAdjacentHTML('beforeend', `<em class="by p${f.no % 6}">${f.me ? 'You' : f.name}</em>`); }); if (b.duel) b.units.filter(u => u.side).forEach((u, i) => { const f = P.face(P.owner(u)); if (many(1) && f) this.plates[i].insertAdjacentHTML('beforeend', `<em class="by p${f.no % 6}">${f.name}</em>`); });
  },
  /* the small things that only a shared fight has */
  strip() { const on = this.shared && this.mate === 'fight'; $('battle').classList.toggle('net', on); $('battle').classList.toggle('crowd', on && this.b.duel && this.crowd(1)); $('autoBtn').hidden = on; $('sayBtn').hidden = !on; $('clockTag').hidden = true; $('says').hidden = true; if (!on || !this.b.duel) $('foeSun').hidden = true; if (this.cache) { delete this.cache.foeSun; delete this.cache.clock; } },
  sayings() { const S = $('says'); if (!S.hidden) { S.hidden = true; return; } S.innerHTML = SAYINGS.map((t, i) => `<button data-i="${i}">${t}</button>`).join(''); S.hidden = false; S.querySelectorAll('button').forEach(b => { b.onclick = () => { const t = performance.now(); S.hidden = true; if (t - (this.saidAt || -9999) < 1200) return; this.saidAt = t; Sound.fx('tap'); this.pt.say(+b.dataset.i); }; }); },

  /* ---- how it ended ---- */
  partyDone() {
    const P = this.pt, b = this.b, how = this.over, win = how === 'win', duel = b.duel, team = s => b.units.filter(u => u.side === s), names_ = s => { const L = [...new Set(team(s).map(u => P.owner(u)))].map(id => P.face(id)).filter(f => f && !f.me).map(f => f.name); return L.length ? names(s ? L : ['You', ...L]) : duel && s ? 'The others' : ''; }, them = duel ? names_(1) : '', with_ = names_(0), gain = this.earn(duel ? Against.prize(win) : Together.prize(b.round, win), win ? '' : 'for playing'), left = this.wasLeft;
    const many = [0, 1].map(s => this.crowd(s)), own = u => { const f = many[u.side] && P.face(P.owner(u)); return f ? (f.me ? 'You' : f.name) : ''; }, rows = L => { const top = Math.max(1, ...b.units.map(u => u.dealt + u.healed)); return `<div class="score">${L.map(u => `<div class="w-${u.world}"><i style="background-image:url(${this.faces[u.id]})"></i><span><span class="n"><span>${u.f.name}${u.ko ? ', out' : ''}</span>${own(u) ? `<small>${own(u)}</small>` : ''}</span><span class="t"><u style="width:${((u.dealt + u.healed) / top * 100).toFixed(0)}%"></u></span></span><span>${Math.round(u.dealt)}${u.healed > 40 ? ` / +${Math.round(u.healed)}` : ''}</span></div>`).join('')}</div>`; };
    this.card(`<h2>${duel ? (win ? 'You win' : how === 'draw' ? 'Nobody is left standing' : `${them} ${/ and /.test(them) || them === 'The others' ? 'win' : 'wins'}`) : win ? 'You win together' : 'Beaten, together'}</h2><p>${left ? (win ? `${them} left before it was over, so this one is yours.` : 'It ended early.') : duel ? (win ? `Well played against ${them}.` : how === 'draw' ? 'Both sides fell in the same moment. That does not happen often.' : with_ ? `${with_} put up a good fight.` : 'Look at what hit you hardest, and bring somebody who beats it.') : win ? `${with_ || 'You'} beat rivals of level ${b.round.level}.` : this.advice(b)}</p>${gain}${rows(team(0))}${duel ? `<h3 class="vs">${them}</h3>${rows(team(1))}` : ''}<div class="btns two"><button class="go" id="cAgain">Once more</button><button class="go plain" id="cTeam">To the party</button></div>`, true); P.done(how); this.stand();
    $('cAgain').onclick = () => { Sound.start(); this.mtTab = 'party'; this.lobby(); this.toggleReady(); }; $('cTeam').onclick = () => { Sound.start(); Sound.fx('tap'); this.mtTab = 'party'; this.lobby(); };
  },
});

/* the rest of the game learns that there can be others */
{ const G = Game.prototype, over = (name, f) => { const was = G[name]; G[name] = function (...a) { return f.call(this, was.bind(this), ...a); }; };
  over('round', function (was) { if (this.mate === 'fight' && this.pd && !this.show && !this.lesson) return this.pd.round; if (this.mate === 'lobby' && this.pt && this.pt.S && !this.show && !this.lesson) { const S = this.pt.S; return S.o === 'duel' ? Against.round : Together.round(this.worthOf(), S.e, S.d); } return was(); });
  { const crew = Object.getOwnPropertyDescriptor(G, 'crew').get; Object.defineProperty(G, 'crew', { configurable: true, get() { if (!this.show && !this.lesson) { if (this.mate === 'fight' && this.pd) return this.pd.allies; if (this.mate === 'lobby' && this.pt && this.pt.S) return this.mySeats().map(s => s.id); } return crew.call(this); } }); }
  over('ready', function (was) { return this.mate === 'fight' ? true : was(); });
  over('deal', function (was) { return this.mate === 'fight' && !this.show && !this.lesson ? this.pd : was(); });
  over('newBattle', function (was) { if (this.mate !== 'fight' || this.show || this.lesson) return was(); const P = this.pt, make = () => new Battle({ ...this.pd, on: () => {} }), b = P.log[1] ? P.replay(make) : make(); b.on = (e, d) => this.view.on(e, d); P.field(b); return b; });
  over('fight', function (was) { if (this.mate === 'lobby') return this.toggleReady(); return was(); });
  over('giveUp', function (was) { if (this.mate === 'lobby') return this.askLeave(); return was(); });
  over('team', function (was) { if (!this.keepMate) this.mate = null; $('team').classList.remove('net', 'tab-party', 'tab-team'); $('team').querySelector('.top h1').textContent = 'Your team'; $('fight').disabled = false; $('fight').classList.remove('plain'); $('quit').textContent = 'End climb'; this.mtIds = this.mtHtml = this.mtTall = null; if (this.mate !== 'lobby') { was(); return; } const L = this.mySeats(); this.mtIds = L.map(s => s.id).join(); this.mtOwn = L.filter(s => s.who === this.pt.me).map(s => s.id).join(); { const i = L.findIndex(s => s.who === this.pt.me); if (i >= 0 && !(L[this.slot] && L[this.slot].who === this.pt.me)) this.slot = i; } was(); });
  over('drawTeam', function (was) { return this.mate === 'lobby' ? this.drawMates() : was(); });
  over('choose', function (was, id) { return this.mate === 'lobby' ? this.matesChoose(id) : was(id); });
  over('go', function (was, n) { was(n); if (n !== 'team' && n !== 'battle') this.mate = null; if (n !== 'battle') { this.strip(); } });
  over('dueMine', function (was) { const L = was(); return this.shared ? L.filter(u => this.owns(u)) : L; });
  over('commit', function (was) { if (!this.shared) return was(); this.pt.lock(true); });
  over('buildHud', function (was) { was(); if (this.shared) { this.tagHud(); this.strip(); } });
  over('goText', function (was, n, s) { if (!this.shared || !this.pt.mine || !this.pt.mine.l) return was(n, s); const W = this.pt.waiting(), H = this.pt.hushed && this.pt.face(this.pt.S.h); return [H ? `No connection to ${H.name}` : W.length ? `Waiting for ${W.length > 1 ? aWord(W.length) + ' more' : W[0].name}` : 'Here we go', true]; });
  over('now', function (was, side) { if (!this.shared || !this.b.duel) return was(side); this.ribbon(side ? 'foes' : 'mine', '', side ? 'They move' : 'You move', 1.05); });
  over('said', function (was, u) { const b = this.b; return b.duel && u.side && b.phase === 'pick' ? [u.ko ? '' : '', 'none', null] : was(u); });
  over('where', function (was) { if (!this.shared) return was(); const P = this.pt, L = s => [...new Set(this.b.units.filter(u => u.side === s).map(u => P.owner(u)))].map(id => P.face(id)).filter(Boolean).map(f => (f.me ? 'you' : f.name)), cap = t => t[0].toUpperCase() + t.slice(1); return this.b.duel ? `${cap(names(L(0)) || 'you')} against ${names(L(1)) || 'the others'}` : `${cap(names(L(0)))}. Level ${this.b.round.level}, ${TWISTS[this.b.round.twist].name.toLowerCase()}: ${TWISTS[this.b.round.twist].text}`; });
  /* picking: only for your own, and everybody else gets to know */
  over('pick', function (was, i) { if (!this.shared) return was(i); const u = this.b.units[i]; if (u && !this.owns(u)) { const f = this.pt.face(this.pt.owner(u)); Sound.fx('tap'); this.note(f && f.st === 0 ? `${f.name} picks for ${midName(u.f)}.` : `The computer picks for ${midName(u.f)}.`); return; } was(i); });
  const tell = function (was, a) { const P = this.pt; if (!this.shared) return was(...a); if (!this.owns(this.me) || this.b.phase !== 'pick' || !P.mine || P.b !== this.b) return; const before = JSON.stringify(P.wrote()); was(...a); if (!P.mine || this.b.phase !== 'pick') return; if (JSON.stringify(P.wrote()) !== before) { if (P.mine.l) P.mine.l = 0; P.picked(); } };
  over('order', function (was, ...a) { return tell.call(this, was, a); }); over('aim', function (was, ...a) { return tell.call(this, was, a); });
  over('on', function (was, e, d) { was(e, d); if (this.shared && !this.show && e === 'turn') this.partyTurn(); });
  over('step', function (was, real) { was(real); if (this.shared && this.screen === 'battle' && this.view) this.partyStep(real); });
  over('frontStep', function (was, ...a) { if (!this.asked_) { this.asked_ = true; this.comeBack(); } was(...a); if (this.cameFrom && this.F && (this.F.ready || this.F.menu) && $('load').hidden) this.takeUp(); });
  over('news', function (was) { if (this.invite) return this.inviteCard(); if (this.pt || this.looking) return; was(); });
  over('finish', function (was) { if (this.mate === 'fight' && this.shared && this.pt && this.screen === 'battle' && !this.lesson) return this.partyDone(); was(); });
  /* nobody can stop the time for the others */
  over('pause', function (was) { if (!this.shared) return was(); if (this.over || document.hidden) return; if (!$('shade').hidden) return this.resume(); this.card('<h2>The fight goes on</h2><p>Your friends are in it, so it does not stop while this is open.</p><div class="btns"><button class="go" id="cGo">Keep fighting</button><button class="go plain" id="cOpt">Settings</button><button class="go plain" id="cHelp">How to play</button><button class="go plain" id="cQuit">Leave the party</button></div>'); $('cGo').onclick = () => this.resume(); $('cHelp').onclick = () => this.help(true); $('cOpt').onclick = () => { Sound.fx('tap'); this.options(true); }; $('cQuit').onclick = () => { Sound.fx('tap'); this.askLeave(); $('cNo').onclick = () => { Sound.fx('tap'); this.pause(); }; }; });
  /* with others some things are different */
  over('help', function (was, from) {
    was(from); const S = this.mate && this.pt && this.pt.S, L = S && $('card').querySelector('.how ol'); if (!L) return; const duel = S.o === 'duel', li = L.children;
    if (duel) { li[0].innerHTML = '<b>Nobody shows a plan.</b> You see what the others do when it happens.'; li[2].innerHTML = '<b>The moves play,</b> one side after the other. Who goes first changes every turn.'; }
    li[1].innerHTML = `<b>You pick</b> a move for each of your own fighters. ${duel ? 'Each side has 6 energy and one sun' : 'All of you share 6 energy and one sun'}: whoever takes some first has it.`; L.insertAdjacentHTML('afterend', `<p><b>Done?</b> Tap Fight. It begins when everybody is. After a minute and a half, whoever has no move guards.</p>${duel ? '<p><b>The small sun at the top is theirs.</b> When it is full, look out for a Skybreak.</p>' : ''}`);
  });
  over('nameTags', function (was, real) { was(real); if (!this.shared || !this.nameEls || this.taggedNames === this.b) return; if (this.nameEls.length !== this.b.units.length || !$('names').contains(this.nameEls[0])) return; this.taggedNames = this.b; const P = this.pt; this.b.units.forEach((u, i) => { const f = P.face(P.owner(u)); if (f) this.nameEls[i].insertAdjacentHTML('beforeend', `<small class="p${f.no % 6}">${f.me ? 'You' : f.name}</small>`); }); });
  over('fillMenu', function (was) { was(); const P = this.pt, L = P && P.S ? P.all : [], E = $('mMates'); E.classList.toggle('on', !!L.length); E.innerHTML = `<b>${L.length ? 'Your party' : 'Play with friends'}</b><span>${L.length > 1 ? names(L.map(f => (f.me ? 'You' : f.name))) : L.length ? `Waiting for a friend. The code is ${Code.show(P.code)}` : 'Together or against each other, wherever they are'}</span>${L.length ? `<em class="hint">${aWord(L.length)[0].toUpperCase() + aWord(L.length).slice(1)}</em>` : Save.d.seen.mates ? '' : '<em class="hint">New</em>'}`; });
  over('wire', function (was) {
    was(); const go = (id, f) => { $(id).onclick = e => { Sound.start(); f(e); }; }; go('mMates', () => { Sound.fx('pick'); this.mates(); }); go('sayBtn', () => { Sound.fx('tap'); this.sayings(); }); $('battle').addEventListener('pointerdown', e => { if (!$('says').hidden && !e.target.closest('#says, #sayBtn')) $('says').hidden = true; });
    const home = $('homeBtn').onclick; $('homeBtn').onclick = e => { if (this.mate !== 'lobby') return home.call($('homeBtn'), e); Sound.start(); Sound.fx('tap'); if (this.mtTab === 'team' && !(this.beside())) { this.mtTab = 'party'; this.drawMates(); this.fit(); this.frameTeam(3); return; } this.front(true); };
    /* a page that nobody looks at gets no pictures. For the others the fight has to go on all the same, so it is moved on by hand, and without a sound */
    setInterval(() => this.unseen(), 500);
    document.addEventListener('visibilitychange', () => { if (!this.pt) return; this.pt.rest(document.hidden); if (!document.hidden) this.pt.wake(); }); addEventListener('online', () => { if (this.pt) this.pt.wake(); }); addEventListener('pagehide', () => { if (this.pt) this.pt.closing(); }); addEventListener('pageshow', e => { if (e.persisted && this.pt) this.pt.wake(); });
    addEventListener('hashchange', () => { const c = Code.read(location.hash.startsWith('#party=') ? location.hash : ''); if (!c || (this.pt && this.pt.code === c) || !this.canMeet()) return; this.invite = c; if (this.screen === 'front' && this.F && this.F.menu && $('shade').hidden) this.inviteCard(); else if (this.screen !== 'front') this.note('You have been invited. Go to the main menu to join.'); });
  });
}
