/* ------------------------------------------------------------------
   The four who came last: who they are, and what they hold while a
   move is being chosen.
------------------------------------------------------------------- */
SHE.push('tavi', 'hedda');
Object.assign(LORE, {
  samay: {
    know: 'Silver hair combed back, a short white beard, a long dark blue coat with golden marks on it, and a sundial on his left arm. Off duty: an orange waistcoat.',
    origin: 'On the roof of the observatory stands the dial that every clock in the eight skies is set by, and Samay looks after it. It has never been a second early or late. People say he once turned it back by a minute to catch a falling cup, and that he has been sorry ever since, because of how easy it was.',
    power: ['The shadow goes where he points', 'Time does not obey him. It asks him first. He can hold a moment still, step out of it on one side and come back in on the other, and for a short while he can make it run the wrong way.'],
    good: ['Every pane stopped takes the first hit off all three of you', 'The day runs backwards hits every rival and gives back all the health your team has just lost', 'Open hand takes 1 energy from the rivals'],
    bad: ['Cannot heal old wounds, only new ones', 'His protection works twice a fight', 'Wasted if the rivals have not hit anybody yet'],
    pair: 'Bring two fighters who like to stand in front. The harder your team has just been hit, the more his Skybreak gives back.',
  },
  caspar: {
    know: 'Black hair cut straight above the eyes, armour of coloured glass, and nine long panes that open behind him like a fan. Off duty: a brown leather apron.',
    origin: 'Caspar cuts windows. He lays the glass down, draws one line, lifts one hand, and the piece falls out. He has never needed a second line. One year the glass works ran out of glass. He went outside, looked up for a while, and took the pencil from behind his ear.',
    power: ['One line', 'He sees where light would break if it were glass, and draws the line there. What falls out is a pane: flat, weightless and very sharp. Nine of them stand behind him, because he could not decide which was the best.'],
    good: ['Turned to glass makes him 55% stronger for 3 turns', 'Three heavy hits on one rival', 'His second heavy move goes through Guard and shields'],
    bad: ['Low health, and Turned to glass makes him take 15% more', 'Cannot protect or heal anybody', 'Needs a turn to get ready'],
    pair: 'Put a Guard in front of him on the turn he opens his panes. Tabor or Lumi make the next three turns even better.',
  },
  tavi: {
    know: 'Orange hair with a turquoise band, a white jacket, an orange and white kite on her back, and a long vane with a pinwheel on it. Off duty: a white shirt and turquoise trousers.',
    origin: 'There is no road between the masts of Gale, so somebody has to fly the letters across. Tavi took the job when she was twelve, because her kite was bigger than she was. In all that time she has let go of two letters. She jumped after both of them, and both were delivered.',
    power: ['The wind is early', 'She does not make the wind. She knows where it is going to be, and gets there first. The vane, the pinwheel and the kite do the rest.'],
    good: ['Straight through hits very hard and blows boosts and shields away', 'Up with the wind gives 2 more energy and makes the whole team 15% stronger', 'Hits every rival hard with her Skybreak'],
    bad: ['Low health', 'Her strong moves hit only one rival', 'No protection at all'],
    pair: 'Bring somebody whose best move costs a lot, such as Brannoch or Cairn, and give them her wind.',
  },
  hedda: {
    know: 'A helmet like the head of a tortoise, dark plates with amber between them, and one half of a great shell on each arm. Off duty: a green waistcoat and a tool belt.',
    origin: 'In the hills above the stone town there was a gate made from the shell of something very old. One winter the hinges broke. Hedda, who had only come to oil them, held it shut until morning. In the morning she could not say where the gate ended and where she began, so she took it along.',
    power: ['Two halves', 'A half shell on each arm, older than the hills. Apart, they are shields. Shut, they are a wall. She has never lost an argument with either of them.'],
    good: ['Among the most health of all', 'Shut pulls single attacks to her and throws 40% of them back', 'Into the weight hits 45% harder while she has a shield'],
    bad: ['Weak hits unless she has a shield up', 'Only one rival at a time', 'Slow to turn a fight on her own'],
    pair: 'Bring two fragile Strikers, such as Kit and Caspar. Whoever wants to reach them has to come past her.',
  },
});
/* what they hold while a move is chosen: a dial, panes, a breeze, two halves that want to shut */
{ const holding = draw => (fx, a, key) => { const k = keepsake(fx), P = new Say({ k, fx, st: a.view.stage, me: a, team: [a], foe: null, foes: [], m: {}, T: 0, ts: -1, th: -1, tb: -1, tw: 0 }), I = a.I; let g = 0; return { tick: dt => { if (!k.used) return; g = settle(g, 1, dt, 5); const p = a.root.position, t = fx.time.value; k.place(V(p.x, a.lift || 0, p.z), a.root.rotation.y, a.big); k.begin(t); P.S.T = t; P.start(); if (a.root.visible) draw(P, k, a, key, t, g); else k.o.visible = false; k.end(); }, end: () => { if (k.used) letGo(fx, k); I.dialW = I.pinW = I.fan = undefined; } }; };
  Object.assign(HANDFUL, {
    samay: holding((P, k, a, key, t, g) => { a.I.dialW = -4; const h = P.hand(1); P.sign('gold', 'dusk', [h.x, h.y + 0.02, h.z + 0.10], (key === 'quick' ? 0.20 : 0.30) * g, 1, { q: P.cam(), hand: -t * 3, spin: -t * 0.4, al: 0.95 }); P.sign('amber', 'dusk', [0, 0.03, 0], (key === 'quick' ? 0.75 : 1.05) * g, 1, { hand: -t * 1.5, spin: -t * 0.2, al: 0.8 }); P.drift('gold', [0, 0, 0], g, { how: 'swirl', n: key === 'quick' ? 14 : 26, size: 0.03, r0: 0.8, r1: 0.5, y0: 0.1, y1: 1.9, turns: -0.7, spd: 0.6, life: 1.6, wob: 0.3, face: 1 }); }),
    caspar: holding((P, k, a, key, t, g) => { a.I.fan = key === 'quick' ? 0.75 : 1; const n = key === 'quick' ? 1 : 3, L = P.plates(0, 'caspar', 'pane'); for (let i = 0; i < n; i++) { const an = (i - (n - 1) / 2) * 0.62 + 0.75, R = 0.95, y = 1.35 + 0.07 * Math.sin(t * 1.7 + i * 2), r = 0.18 * Math.sin(t * 0.9 + i); L.put([Math.sin(an) * R, y, Math.cos(an) * R], V(Math.cos(an), 0, -Math.sin(an)).multiplyScalar(0.13 * g), V(r, 1, 0).normalize().multiplyScalar(0.21 * g), 1, 0.4 + 0.2 * i, 0.12 + 0.10 * Math.sin(t * 2 + i)); } P.stream('light', s => [Math.sin(-0.5 + s * 2.3) * 0.98, 1.02 + 0.03 * Math.sin(t * 2 + s * 5), Math.cos(-0.5 + s * 2.3) * 0.98], key === 'quick' ? 0 : 0.008 * g, { even: 1, heat: 0.4 }); P.drift('light', [0, 0, 0], g, { n: 14, size: 0.028, r0: 0.9, y0: 0.2, y1: 2.0, life: 1.8, wob: 0.2, face: 1 }); }),
    tavi: holding((P, k, a, key, t, g) => { a.I.pinW = key === 'quick' ? 9 : 14; P.spiral('teal', g, { n: key === 'quick' ? 1 : 3, r0: 0.85, r1: 0.55, y0: 0.05, y1: 1.2, w: 0.034, sp: 2.6, turns: 0.8, gap: 0.20, airy: 0.4 }); P.drift('wind', [0, 0, 0], g, { how: 'swirl', shape: 'feather', n: key === 'quick' ? 6 : 12, size: 0.055, r0: 0.95, r1: 0.65, y0: 0, y1: 2.1, turns: 0.9, spd: 0.8, life: 1.6, wob: 0.4, spin: 3 }); if (key === 'strong' || key === 'sky') { const p = P.tip(0), h = P.hilt(0); P.stream('wind', Inked.coil(h, p, { r0: 0.05, r1: 0.14, turns: 2.2, a0: t * 5 }), 0.020 * g, { airy: 0.3, rate: 2 }); } }),
    hedda: holding((P, k, a, key, t, g) => { P.sign('gold', 'stone', [0, 0.03, 0], (key === 'quick' ? 0.75 : 1.05) * g, 1, { spin: t * 0.12, al: 0.8 }); if (key === 'skill') P.sign('gold', 'stone', [0, 1.05, 0.72], 0.58 * g, 1, { q: P.to([0, 0, 1]), spin: -t * 0.15, al: 0.6 }); P.drift('gold', [0, 0, 0], g, { n: key === 'quick' ? 12 : 22, size: 0.028, r0: 0.8, y0: 0, y1: 1.8, life: 1.8, wob: 0.12, face: 1 }); }),
  });
}
