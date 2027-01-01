/* ------------------------------------------------------------------
   The tutorial: one short fight, step by step, with Nerys beside you.
   The rivals follow a script for three turns; after that the fight is
   yours. A step waits for one thing: a tap on Next, a pick, a target,
   or Fight. Whatever it is about is lit, and the rest has to wait.
------------------------------------------------------------------- */
const LESSON = {
  coach: 'nerys', crew: ['sionna', 'kit', 'lumi'], round: { name: 'Practice', home: null, rivals: ['brannoch', 'osric', 'dray'], hp: 0.6, atk: 0.72, energy: 8, sun: 0, loose: 1, wary: 0, star: { k: 'fast', n: 9, text: '' } },
  /* what the rivals do, turn by turn */
  plan(b) { const [s, k, l, x, o, d] = b.units, up = L => L.filter(p => !p.u.ko && !(p.target && p.target.ko)); if (b.turn === 1) return up([{ u: x, key: 'quick', target: s }, { u: o, key: 'quick', target: k }, { u: d, key: 'strong', target: l }]); if (b.turn === 2) return up([{ u: x, key: 'strong', target: k }, { u: o, key: 'guard' }, { u: d, key: 'quick', target: s }]); if (b.turn === 3) b.sides[0].gauge = 100; if (b.turn === 3) return up([{ u: x, key: 'skill' }, { u: o, key: 'strong', target: s }, { u: d, key: 'quick', target: l }]); return null; },
  steps: {
    1: [
      { say: 'I\u2019m Nerys, and I will stay with you for this one. It is three against three, and the two sides take turns.', next: 1 },
      { at: '#plates', say: 'The rivals show their plan first. Brannoch goes for Sionna, Osric for Kit, and Dray is about to hit Lumi hard.', next: 1 },
      { at: '.plate .weak', say: 'This sign is a weakness. Brannoch is weak to Tide, and Sionna is from Tide: her hits do 50% more to him.', next: 1 },
      { at: '.move.quick', say: 'Choose for Sionna. Tap Reel cut. The dot on the card is its price: 1 energy.', want: { move: 'quick' } },
      { at: '.plate:nth-child(2)', say: 'Now Kit. Tap Osric to aim at him. He is weak to Storm, and that is where Kit comes from.', want: { aim: 1 } },
      { at: '.move.strong', say: 'Tap Overtake, his big move. It costs 3. Your team shares 6 energy each turn: the lights along the edge.', want: { move: 'strong' } },
      { at: '#guardBtn', say: 'The red number shows what Lumi is about to lose. Tap Guard: only a third gets through, and you keep 1 energy for the next turn.', want: { move: 'guard' } },
      { at: '#goBtn', say: 'That is all three. Now tap Fight and watch: your moves come first, one at a time, in the order you picked them. Then it is their turn.', want: { go: 1 } },
    ],
    2: [
      { at: '.plate:nth-child(2)', say: 'Osric guards this turn, so hits on him do little. Leave him alone for now.', next: 1 },
      { at: '#moves', say: 'A move you used last turn is only half as strong, so mix them. Choose for all three, then tap Fight.', free: 1 },
    ],
    3: [
      { at: '#sun', say: 'The sun is full. Now one fighter can use a Skybreak, the strongest move there is. Tap the sun.', want: { move: 'sky' } },
      { at: '#moves', say: 'Choose for the other two and tap Fight. A tap skips the film if you are in a hurry.', free: 1 },
    ],
    4: [{ say: 'You know everything you need. Finish it your way.', free: 1 }],
  },
};
Object.assign(Game.prototype, {
  async learn() { this.lesson = { turn: 0, i: 0, step: null }; await this.fight(); if (!this.b || this.screen !== 'battle') { this.lesson = null; this.coachOff(); } },
  /* a new turn begins: the first step of its list */
  lessonTurn(n) { const L = this.lesson; L.turn = n; L.i = 0; if (n === 1) this.goal = this.b.units[3]; const S = LESSON.steps[n]; if (S) this.coachSay(S[0]); else this.coachOff(); },
  coachSay(s) { const L = this.lesson, C = $('coach'); L.step = s; L.since = 0; C.className = 'w-tide'; C.innerHTML = `<i style="background-image:url(${this.faces[LESSON.coach]})"></i><div><b>${FIGHTERS[LESSON.coach].name}</b><p>${s.say}</p></div>${s.next ? '<button class="go" id="coachNext">Next</button>' : ''}`; C.hidden = false; void C.offsetWidth; C.classList.add('in'); if (s.next) { $('coachNext').onclick = () => { Sound.start(); Sound.fx('tap'); this.lessonNext(); }; if (matchMedia('(hover: hover)').matches) $('coachNext').focus({ preventScroll: true }); } this.coachPlace(); if (Sound.ctx) Sound.fx('peg', 0.7); },
  coachOff() { const L = this.lesson; if (L) L.step = null; $('coach').hidden = $('spot').hidden = true; },
  lessonNext() { const L = this.lesson; if (!L) return; const S = LESSON.steps[L.turn] || []; L.i++; if (S[L.i]) this.coachSay(S[L.i]); else this.coachOff(); },
  /* is this what the step is waiting for? Anything else gets a friendly shake */
  may(kind, v) { const L = this.lesson; if (!L) return true; const s = L.step; if (!s || s.free) return true; const w = s.want || {}; if (w[kind] !== undefined && (kind === 'go' || w[kind] === v)) return true; const C = $('coach'); C.classList.remove('no'); void C.offsetWidth; C.classList.add('no'); Sound.fx('no', 0.6); return false; },
  /* it has been done: on to the next step */
  did(kind) { const L = this.lesson; if (!L || !L.step) return; if (L.step.free) { if (kind === 'go') this.coachOff(); return; } if ((L.step.want || {})[kind] !== undefined) this.lessonNext(); },
  /* the light around what is meant, and the words next to it */
  coachPlace() {
    const L = this.lesson, s = L && L.step, C = $('coach'), O = $('spot'); if (!s) return; const E = s.at ? document.querySelector(s.at) : null, r = E && E.getBoundingClientRect(), ok = r && r.width > 4 && r.top < innerHeight - 8, W = innerWidth, H = innerHeight, side = this.beside();
    O.hidden = !ok || !!s.free; if (ok) { const m = s.at.includes('weak') || s.at === '#sun' ? 7 : 5; Object.assign(O.style, { left: r.left - m + 'px', top: r.top - m + 'px', width: r.width + 2 * m + 'px', height: r.height + 2 * m + 'px', borderRadius: s.at.includes('weak') || s.at === '#sun' ? '50%' : '10px' }); }
    const deck = $('deck').getBoundingClientRect(), top = ok && r.bottom < H * 0.45, P = $('plates').getBoundingClientRect(), w = side ? Math.min(440, W - side - 26) : Math.min(500, W - 20); C.classList.toggle('slim', w < 420); C.classList.toggle('tiny', w < 330 && H < 460); C.style.width = w + 'px'; C.style.left = side ? 12 + Math.max(0, (W - side - 12 - w) / 2) + 'px' : (W - w) / 2 + 'px';
    if (top || side) { C.style.top = Math.max(6, Math.min(Math.max(top ? r.bottom : 0, P.bottom + 34) + 12, H - C.offsetHeight - 8)) + 'px'; C.style.bottom = 'auto'; } else { C.style.top = 'auto'; C.style.bottom = Math.max(12, H - deck.top + 52) + 'px'; }
  },
  lessonStep(real) { const L = this.lesson; if (!L.step) return; L.since += real; this.coachPlace(); },
  lessonEnd(win) {
    this.coachOff(); const S = Save.d.seen, gift = win && !S.lesson ? this.earn({ light: 150, bits: {} }, 'to start with') : '', begun = Save.d.tale.told.s0; if (win) { for (const k of ['lesson', 'n_plan', 'n_seen', 'n_guard', 'n_grd', 'n_weak', 'n_sun', 't_aim', 't_go', 't_guard']) S[k] = 1; Save.put(); }
    this.card(win ? `<h2>You are ready</h2><div class="how"><p><b>A rival gathers power?</b> A hit from its weakness stops its Skybreak.</p><p><b>Small lamps under a move</b> show how often you can still use it.</p><p><b>What does that move do?</b> Look it up under Agents, and watch it there. Light makes them stronger, on the same page.</p></div>${gift}<div class="btns two"><button class="go" id="cNext">${begun ? 'Go on with the story' : 'Begin the story'}</button><button class="go plain" id="cTeam">Main menu</button></div>` : '<h2>Beaten, in practice</h2><p>That can happen. Guard with whoever has a big red number, and hit what is weak to you.</p><div class="btns two"><button class="go" id="cNext">Try again</button><button class="go plain" id="cTeam">Main menu</button></div>', true); this.stand();
    $('cNext').onclick = () => { Sound.fx('pick'); $('shade').hidden = true; if (win) { this.lesson = null; this.openTale(); } else this.learn(); }; $('cTeam').onclick = () => { Sound.fx('tap'); this.lesson = null; this.front(true); };
  },
});
