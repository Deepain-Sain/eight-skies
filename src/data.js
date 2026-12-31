/* ------------------------------------------------------------------
   EIGHT SKIES: worlds, fighters, moves and rounds.
   Everything about balance lives here. Change a number, reload, play.

   One wheel runs the whole game. The eight worlds stand round it in
   this order, and every world beats the two that come after it:
     Kiln, Dusk, Grove, Stone, Storm, Gale, Tide, Prism, and round again.
   A world hits 50% harder on the worlds it beats, and it also sets off
   the marks those worlds leave behind.
------------------------------------------------------------------- */
const WORLDS = {
  kiln:  { name: 'Kiln',  color: '#f0532d', dark: '#8f2412', soft: '#ffe1d4', on: '#ffffff', about: 'Glassblowers, sweeps and rocket makers. They fight with fire.' },
  dusk:  { name: 'Dusk',  color: '#7b58d8', dark: '#3a2480', soft: '#e8dfff', on: '#ffffff', about: 'Keepers of the evening: hours, stars, sleep and locked doors.' },
  grove: { name: 'Grove', color: '#2b9655', dark: '#14552f', soft: '#ddf3dc', on: '#ffffff', about: 'Gardeners of an orchard that is older than its walls.' },
  stone: { name: 'Stone', color: '#9c7552', dark: '#523a27', soft: '#f1e4d5', on: '#ffffff', about: 'Masons, potters and locksmiths from a town cut into one rock.' },
  storm: { name: 'Storm', color: '#ffc71c', dark: '#8a5d00', soft: '#fff2bf', on: '#2a1c3d', about: 'Couriers who run the lightning rails.' },
  gale:  { name: 'Gale',  color: '#58b2f2', dark: '#1d5288', soft: '#dcf0ff', on: '#0f2440', about: 'Kite runners, pilots and drummers. They live where the wind begins.' },
  tide:  { name: 'Tide',  color: '#0b93a6', dark: '#07566a', soft: '#d3f2f1', on: '#ffffff', about: 'Divers and bell ringers from a drowned harbour.' },
  prism: { name: 'Prism', color: '#e8589f', dark: '#8b235f', soft: '#ffe1ef', on: '#ffffff', about: 'Lamp keepers and glass cutters. They work with light itself.' },
};
const WORLD_IDS = Object.keys(WORLDS); // in the order of the wheel
WORLD_IDS.forEach((w, i) => { const at = n => WORLD_IDS[(i + n + 8) % 8]; Object.assign(WORLDS[w], { id: w, beats: [at(1), at(2)], loses: [at(-1), at(-2)] }); });
/* why it is so, in a few words: the first world beats the second */
const WHY = {
  kiln:  { dusk: 'A fire lights up the evening.', grove: 'Wood burns.' },
  dusk:  { grove: 'Every leaf falls when its time is up.', stone: 'Time turns rock to sand.' },
  grove: { stone: 'Roots split rock.', storm: 'Roots lead lightning into the ground.' },
  stone: { storm: 'Rock does not care about lightning.', gale: 'Wind breaks on rock.' },
  storm: { gale: 'Lightning finds the kite.', tide: 'Lightning runs through water.' },
  gale:  { tide: 'Wind drives the sea where it likes.', prism: 'Wind blows the lamps out.' },
  tide:  { prism: 'Water bends light.', kiln: 'Water puts out fire.' },
  prism: { kiln: 'Daylight makes a flame look pale.', dusk: 'Light ends the evening.' },
};

/* The mark each world leaves on whoever it hits, and what happens when
   a world that beats it lands the next blow. The same thing has two names,
   one for each of the two worlds that can set it off. */
const MARKS = {
  kiln:  { name: 'Cracked',   react: { tide: 'Cold snap', prism: 'Glare' },        text: 'the target takes 25% more damage for 2 turns' },
  dusk:  { name: 'Drowsy',    react: { kiln: 'Wake-up call', prism: 'Daybreak' },  text: 'the rivals have 1 less energy next turn' },
  grove: { name: 'Seeded',    react: { kiln: 'Wildfire', dusk: 'Wither' },         text: 'the target loses health for 2 turns' },
  stone: { name: 'Dusty',     react: { grove: 'Split', dusk: 'Crumble' },          text: 'the target loses its shield and its boosts' },
  storm: { name: 'Static',    react: { grove: 'Grounded', stone: 'Short circuit' }, text: 'its next move is half as strong' },
  gale:  { name: 'Windblown', react: { storm: 'Struck down', stone: 'Hard landing' }, text: 'the rivals lose a tenth of their sun' },
  tide:  { name: 'Soaked',    react: { storm: 'Conduction', gale: 'Spray' },       text: 'the shock jumps to every rival' },
  prism: { name: 'Dazzled',   react: { gale: 'Lights out', tide: 'Rainbow' },      text: 'your team heals a little' },
};

/* Move fields
   cost    energy (the team shares 6 each turn)
   power   times the fighter's attack
   wind    seconds to gather power and call the move, before it is let go
   rec     seconds to walk back   leap  jumps in instead of running
   hits    moments the blow lands, in seconds after the wind-up
   hold    how long it holds on before the damage lands (see GRIP)
   target  one | all | self | team
   style   melee (runs in) | shot | cast | support
   uses    how many times per fight, if limited
   copy    plays the target's own strong move   echo  plays a teammate's last skill
   cross   the share a second rival takes when two are swapped   luck  settled as it is played
   ram     the willow ram strikes the blow
   pierce  goes through Guard and shields   splash  the share the other rivals take
   grudge  harder for every hit taken since the last one, up to 5
   carve   harder for every earlier hit on the same rival, up to 4
   encore  repeats a teammate's last attack, at this share of its strength
   fresh   harder on a rival this fighter did not hit last turn
   through runs on into the other rivals, at these shares
   rise    the shares of the first, second and third rival it passes
   say     the few words on the card in a fight
   do      extra effects, applied when the first blow lands; t is how many
           turns they last                                               */
const FIGHTERS = {
  /* ---------------- Kiln ---------------- */
  brannoch: {
    name: 'Brannoch', world: 'kiln', role: 'Striker', hp: 1680, atk: 116, line: 'Swings a hammer of glass that never cools.',
    quick:  { name: 'Ember jab', cost: 1, power: 1.22, target: 'one', style: 'melee', wind: 0.48, rec: 0.62, hits: [0.5], say: 'Fast hit', text: 'A short swing that bursts into flame.' },
    strong: { name: 'Slag hammer', cost: 3, power: 2.5, target: 'one', style: 'melee', wind: 1.45, rec: 0.8, hits: [0.66], say: 'Heavy hit', text: 'Heavy hit on one rival.' },
    skill:  { name: 'Stoke', cost: 0, uses: 2, target: 'self', style: 'support', wind: 0.95, rec: 0.7, do: [{ k: 'price', v: 0.1 }, { k: 'mod', m: 'atk', v: 0.45, t: 3, to: 'self' }], say: 'Hits 45% harder for 3 turns', text: 'Lose 10% health, then hit 45% harder for 3 turns.' },
    sky:    { name: 'Meltdown', power: 5.6, target: 'one', hits: [0], text: 'A sun of molten glass lands on one rival.' },
    strong2: { name: 'Open the furnace', cost: 3, power: 0.82, target: 'all', style: 'cast', wind: 1.45, rec: 0.8, hits: [0.5], do: [{ k: 'mod', m: 'burn', v: 0.13, t: 2, to: 'foes' }], say: 'Hits every rival, burns for 2 turns', text: 'He pulls the furnace door open and steps aside. Hits every rival and burns them for 2 turns.' },
  },
  pip: {
    name: 'Pip', world: 'kiln', role: 'Support', hp: 1590, atk: 101, line: 'Carries the furnace so nobody else has to.',
    quick:  { name: 'Hot marble', cost: 1, power: 1.06, target: 'one', style: 'shot', wind: 0.54, rec: 0.5, hits: [0.42], say: 'Fast hit', text: 'A marble of molten glass, straight from the furnace.' },
    strong: { name: 'Furnace burp', cost: 2, power: 1.7, target: 'one', style: 'shot', wind: 1.2, rec: 0.6, hits: [0.32], say: 'Solid hit', text: 'A cheap, solid hit.' },
    skill:  { name: 'Warm hands', cost: 1, uses: 3, target: 'team', style: 'support', wind: 0.9, rec: 0.7, do: [{ k: 'heal', v: 0.08, to: 'team' }, { k: 'mod', m: 'atk', v: 0.22, t: 3, to: 'team' }], say: 'Small heal, team hits harder', text: 'Heals the team a little and raises its damage by 22% for 3 turns.' },
    sky:    { name: 'Big batch', power: 2.1, target: 'all', hits: [0], do: [{ k: 'heal', v: 0.18, to: 'team' }], text: 'Hits every rival and heals your team.' },
    strong2: { name: 'Marble run', cost: 3, power: 0.58, target: 'one', style: 'shot', wind: 1.3, rec: 0.6, hits: [0.30, 0.52, 0.74, 0.96], say: 'Four hits', text: 'Four hot marbles down the same track. Four hits on one rival.' },
  },
  saffi: {
    name: 'Saffi', world: 'kiln', role: 'Striker', hp: 1420, atk: 113, line: 'Light it, run, and look up.',
    quick:  { name: 'Squib', cost: 1, power: 1.2, target: 'one', style: 'shot', wind: 0.54, rec: 0.5, hits: [0.32], say: 'Fast hit', text: 'A small rocket with a large opinion of itself.' },
    strong: { name: 'Big shell', cost: 3, power: 2.05, splash: 0.4, target: 'one', style: 'shot', wind: 1.35, rec: 0.7, hits: [0.5], say: 'Heavy hit, sparks reach the others', text: 'A festival shell bursts on one rival. The others take 40% of it.' },
    skill:  { name: 'Long fuse', cost: 1, uses: 2, target: 'one', style: 'shot', wind: 0.9, rec: 0.7, hits: [0.45], do: [{ k: 'mod', m: 'bomb', v: 1.75, t: 2, to: 'target' }], say: 'Goes off at the end of next turn', text: 'Hangs a bomb on one rival. It goes off at the end of the next turn and catches the others too.' },
    sky:    { name: 'Festival night', power: 0.77, target: 'all', hits: [0, 0.34, 0.74], text: 'The whole sky goes off, three times, over every rival.' },
    skill2: { name: 'Light the crowd', cost: 1, uses: 2, target: 'team', style: 'support', wind: 0.9, rec: 0.8, do: [{ k: 'sun', v: 14 }, { k: 'mod', m: 'atk', v: 0.15, t: 2, to: 'team' }], say: 'Fills the sun, team +15%', text: 'Sparklers for everybody. Fills your sun by 14%, and the team hits 15% harder for 2 turns.' },
  },
  jasper: {
    name: 'Jasper', world: 'kiln', role: 'Control', hp: 1490, atk: 105, line: 'Lucky to meet, harder to catch.',
    quick:  { name: 'Brush-off', cost: 1, power: 1.14, target: 'one', style: 'melee', wind: 0.48, rec: 0.6, hits: [0.46], say: 'Fast hit', text: 'The big round brush, embers and all, straight in the face.' },
    strong: { name: 'Chimney fire', cost: 3, power: 1.75, target: 'one', style: 'cast', wind: 1.35, rec: 0.7, hits: [0.55], do: [{ k: 'mod', m: 'burn', v: 0.42, t: 2, to: 'target' }], say: 'Heavy hit, burns for 2 turns', text: 'A chimney roars up under one rival. It burns for 2 more turns.' },
    skill:  { name: 'Blackout', cost: 2, uses: 2, target: 'all', style: 'cast', wind: 0.95, rec: 0.7, hits: [0.4], do: [{ k: 'mod', m: 'atk', v: -0.45, t: 1, to: 'foes' }], say: 'Every rival hits 45% softer', text: 'Soot over everything. Every rival hits 45% softer this turn.' },
    sky:    { name: 'A hundred chimneys', power: 1.95, target: 'all', hits: [0], do: [{ k: 'mod', m: 'burn', v: 0.25, t: 2, to: 'foes' }], text: 'Every chimney in the city answers at once. Hits every rival and burns them for 2 turns.' },
    skill2: { name: 'Touch for luck', cost: 1, uses: 2, target: 'team', style: 'support', wind: 0.9, rec: 0.8, do: [{ k: 'cleanse', to: 'team' }, { k: 'shield', v: 0.11, t: 2, to: 'team' }], say: 'Clears everything bad, small shields', text: 'One touch of the sleeve for each. Clears everything bad and puts a small shield on the team.' },
  },
  marisol: {
    name: 'Marisol', world: 'kiln', role: 'Wild card', hp: 1520, atk: 108, line: 'Glass is only slow fire.',
    quick:  { name: 'Hot end', cost: 1, power: 1.16, target: 'one', style: 'melee', wind: 0.50, rec: 0.62, hits: [0.48], say: 'Fast hit', text: 'The glowing end of the pipe, swung from the hip.' },
    strong: { name: 'The glass bull', cost: 3, power: 1.5, through: [0.65, 0.35], target: 'one', style: 'cast', wind: 1.5, rec: 0.85, hits: [0.62], say: 'Runs on through the others', text: 'One breath, and a bull of blue glass stands on the field. It runs through the rival you choose and then through the others: 65% for the second, 35% for the third.' },
    skill:  { name: 'White heat', cost: 1, uses: 2, target: 'self', style: 'support', wind: 1.0, rec: 0.8, do: [{ k: 'mod', m: 'ramp', v: 0.2, t: 3, to: 'self' }], say: 'Hits 20%, then 40%, then 60% harder', text: 'She holds her breath until the glass in her arms turns white. Her next turn hits 20% harder, the one after 40%, and the third 60%.' },
    sky:    { name: 'Break the mould', power: 2.25, target: 'all', hits: [0], do: [{ k: 'mod', m: 'burn', v: 0.18, t: 2, to: 'foes' }], text: 'She blows the whole field into one great vessel, and then she breaks the mould. What is left of it keeps burning for 2 turns.' },
    skill2: { name: 'Floats', cost: 1, uses: 2, target: 'team', style: 'support', wind: 1.0, rec: 0.8, do: [{ k: 'shield', v: 0.14, t: 2, to: 'team' }, { k: 'mod', m: 'thorns', v: 0.25, t: 2, to: 'team' }], say: 'Shields of 14%, a quarter comes back', text: 'A glass float for everybody. It takes the next knocks, up to 14% of full health, and whoever hits it gets a quarter of the blow back.' },
  },

  /* ---------------- Dusk ---------------- */
  gaoler: {
    name: 'The Gaoler', short: 'Gaoler', world: 'dusk', role: 'Control', hp: 1780, atk: 103, line: 'He has a key for everybody.',
    quick:  { name: 'Hook', cost: 1, power: 1.06, pierce: true, target: 'one', style: 'shot', wind: 0.54, rec: 0.5, hits: [0.36], say: 'Fast hit, goes through Guard', text: 'One chain out of his sleeve. It goes straight through Guard, shields and wards.' },
    strong: { name: 'Ten chains', cost: 3, power: 0.98, target: 'all', style: 'cast', wind: 1.5, rec: 0.7, hits: [0.42], say: 'Hits every rival', text: 'Ten chains rise behind him and find every rival.' },
    skill:  { name: 'Shackles', cost: 2, uses: 3, power: 0.35, target: 'one', style: 'cast', wind: 1.0, rec: 0.7, hits: [0.42], do: [{ k: 'mod', m: 'bound', v: 1, t: 1, to: 'target' }], say: 'Rival can only use its light move', text: 'Four chains hold one rival down. Its next move can only be its light one, or Guard.' },
    sky:    { name: 'Lights out', power: 1.95, target: 'all', hits: [0], do: [{ k: 'mod', m: 'bound', v: 1, t: 1, to: 'foes' }], text: 'The flame in his lantern goes out, and everything else with it. Hits every rival and shackles them all.' },
    skill2: { name: 'Lights down', cost: 2, uses: 2, target: 'all', style: 'cast', wind: 1.0, rec: 0.8, hits: [0.42], do: [{ k: 'drain', v: 2 }, { k: 'mod', m: 'atk', v: -0.15, t: 1, to: 'foes' }], say: 'Rivals lose 2 energy, hit softer', text: 'Curfew. The rivals have 2 less energy next turn, and hit 15% softer this turn.' },
  },
  hesper: {
    name: 'Hesper', world: 'dusk', role: 'Control', hp: 1480, atk: 102, line: 'Older than the orchard. Kinder than she looks.',
    quick:  { name: 'Moth dust', cost: 1, power: 1.08, target: 'one', style: 'shot', wind: 0.54, rec: 0.5, hits: [0.42], say: 'Fast hit', text: 'A handful of moth dust that burns pale green.' },
    strong: { name: 'Wither', cost: 2, power: 1.45, target: 'one', style: 'cast', wind: 1.35, rec: 0.7, hits: [0.5], do: [{ k: 'mod', m: 'def', v: -0.25, t: 2, to: 'target' }], say: 'Hit, rival takes 25% more', text: 'Medium hit. The rival takes 25% more damage for 2 turns.' },
    skill:  { name: 'Lullaby', cost: 2, uses: 2, target: 'one', style: 'cast', wind: 0.95, rec: 0.9, hits: [0.45], do: [{ k: 'stun', to: 'target' }, { k: 'mod', m: 'def', v: -0.3, t: 1, to: 'target' }], say: 'Rival sleeps, misses its move', text: 'Puts one rival to sleep. It misses its next move and takes 30% more damage for a turn.' },
    sky:    { name: 'Moon moth', power: 2.2, target: 'all', hits: [0], do: [{ k: 'mod', m: 'atk', v: -0.25, t: 2, to: 'foes' }], text: 'Hits every rival and cuts their damage by 25% for 2 turns.' },
    strong2: { name: 'Moth storm', cost: 3, power: 0.80, target: 'all', style: 'cast', wind: 1.35, rec: 0.7, hits: [0.5], do: [{ k: 'mod', m: 'def', v: -0.15, t: 2, to: 'foes' }], say: 'Hits every rival, they take 15% more', text: 'Every moth in her antlers wakes up at once. Hits every rival, and they take 15% more damage for 2 turns.' },
  },
  orin: {
    name: 'Orin', world: 'dusk', role: 'Striker', hp: 1500, atk: 110, line: 'He waits. Then he is already there.',
    quick:  { name: 'Star step', cost: 1, power: 1.22, target: 'one', style: 'melee', wind: 0.50, rec: 0.62, hits: [0.5], say: 'Fast hit', text: 'He folds up into a star and steps out through the rival.' },
    strong: { name: 'Zenith shot', cost: 3, power: 1.85, patience: 0.2, target: 'one', style: 'shot', wind: 1.5, rec: 0.7, hits: [0.24], say: 'Heavy hit, 20% more per turn waited', text: 'One shot from a bow of light. It hits 20% harder for every turn he has not used it, up to three.' },
    skill:  { name: 'Astrolabe ward', cost: 2, uses: 3, target: 'team', style: 'support', wind: 0.95, rec: 0.8, do: [{ k: 'mod', m: 'ward', v: 0.6, t: 2, to: 'team' }], say: 'Next hit on each of you: 60% softer', text: 'A disc of glass for everybody on the team. It takes 60% of the next attack and is gone.' },
    sky:    { name: 'Meridian drive', power: 5.2, target: 'one', hits: [0], text: 'He puts on the stars, ties one rival down with them, and drives the lance through.' },
    strong2: { name: 'Falling stars', cost: 3, power: 0.34, target: 'all', style: 'cast', wind: 1.4, rec: 0.7, hits: [0.36, 0.62, 0.88], say: 'Three hits on every rival', text: 'He lets go of a whole constellation. Three hits on every rival.' },
  },
  samay: {
    name: 'Samay', world: 'dusk', role: 'Support', hp: 1560, atk: 100, line: 'Never late. Never early either.',
    quick:  { name: 'Gone and back', cost: 1, power: 1.14, target: 'one', style: 'melee', wind: 0.50, rec: 0.62, hits: [0.5], say: 'Fast hit', text: 'He is gone before anybody notices, and stands behind the rival with the blade already there.' },
    strong: { name: 'Open hand', cost: 3, power: 1.95, target: 'one', style: 'cast', wind: 1.5, rec: 0.7, hits: [0.34], do: [{ k: 'drain', v: 1 }], say: 'Heavy hit, rivals lose 1 energy', text: 'Five strokes of light draw a hand. What comes out of it takes the moment with it: the rivals have 1 less energy next turn.' },
    skill:  { name: 'Every pane stopped', cost: 2, uses: 2, target: 'team', style: 'support', wind: 0.95, rec: 0.8, do: [{ k: 'mod', m: 'ward', v: 1, t: 1, to: 'team' }], say: 'First hit on each of you does nothing', text: 'Time stands still for whatever comes flying. This turn, the first hit on each of your fighters does nothing.' },
    sky:    { name: 'The day runs backwards', power: 1.8, target: 'all', hits: [0], do: [{ k: 'rewind', v: 1, to: 'team' }], text: 'He turns the shadow of the great dial the wrong way. Hits every rival, and gives your team back all the health it lost this turn and the last.' },
    skill2: { name: 'The crack runs back', cost: 1, uses: 3, target: 'team', style: 'support', wind: 1.0, rec: 0.8, do: [{ k: 'rewind', v: 1, to: 'weak', least: 0.2 }], say: 'Gives back what it just lost', text: 'He turns one wound backwards. Your weakest gets back all the health it lost this turn and the last, and never less than 20%.' },
  },
  rook: {
    name: 'Rook', world: 'dusk', role: 'Wild card', hp: 1540, atk: 109, line: 'Runs the night post on all fours. Everything arrives.',
    quick:  { name: 'Talons', cost: 1, power: 0.6, target: 'one', style: 'melee', wind: 0.50, rec: 0.62, hits: [0.40, 0.66], say: 'Two fast hits', text: 'Left hand, right hand. He never seems to stand up for it.' },
    strong: { name: 'Low shadow', cost: 3, power: 1.75, prey: 0.5, target: 'one', style: 'melee', wind: 1.45, rec: 0.9, hits: [0.66], say: '50% harder below half health', text: 'He goes flat, crosses the field as a shadow and comes up underneath. Half as hard again on a rival below half health.' },
    skill:  { name: 'The long arm', cost: 1, uses: 3, power: 0.4, target: 'one', style: 'cast', wind: 0.95, rec: 0.7, hits: [0.40], do: [{ k: 'steal', v: 10, to: 'target' }], say: 'Small hit, steals shield, boosts and sun', text: 'An arm made of feathers reaches across the field and comes back with something: the shield, the boosts and a tenth of the sun.' },
    sky:    { name: 'Falling feathers', power: 2.15, target: 'all', hits: [0], do: [{ k: 'sun', v: 20 }], text: 'A black bird as wide as the sky goes over, and what falls out of it cuts. Hits every rival and fills your sun by a fifth.' },
    strong2: { name: 'A hundred wings', cost: 3, power: 0.88, target: 'all', style: 'cast', wind: 1.4, rec: 0.8, hits: [0.62], do: [{ k: 'leech', v: 0.35, to: 'weak' }], say: 'Hits every rival, heals your weakest', text: 'He comes apart into a hundred black wings and goes through everybody. Hits every rival, and 35% of the damage heals your weakest.' },
  },
  ottilie: {
    name: 'Ottilie', world: 'dusk', role: 'Control', hp: 1620, atk: 106, line: 'It is not over until it is sealed.',
    quick:  { name: 'Stamp', cost: 1, power: 1.14, target: 'one', style: 'melee', wind: 0.52, rec: 0.64, hits: [0.48], say: 'Fast hit', text: 'One stamp with the press, exactly in the middle.' },
    strong: { name: 'Signed and sealed', cost: 3, power: 1.48, target: 'one', style: 'cast', wind: 1.5, rec: 0.85, hits: [0.60], do: [{ k: 'mod', m: 'due', v: 0.4, t: 2, to: 'target' }], say: '40% of what follows is due again', text: 'A seal as wide as a door comes down on one rival. From then on everything that hits it is written down, and when the next turn ends 40% of that is due once more.' },
    skill:  { name: 'Null and void', cost: 1, uses: 3, target: 'all', style: 'cast', wind: 0.95, rec: 0.8, hits: [0.42], do: [{ k: 'void', to: 'foes' }], say: 'Cancels their support moves', text: 'She strikes out what the other side has planned. Every support move the rivals have ready this turn is cancelled. If there is none, their shields and boosts are struck out instead.' },
    sky:    { name: 'The last word', power: 2.3, target: 'all', hits: [0], text: 'She lifts the press over the whole field. Where it comes down there is wax, and her name in it, and nothing to add.' },
    skill2: { name: 'Candle out', cost: 1, uses: 3, target: 'all', style: 'cast', wind: 0.95, rec: 0.8, hits: [0.40], do: [{ k: 'dim', v: 25 }, { k: 'drain', v: 1 }], say: 'Rivals lose 25% sun and 1 energy', text: 'She snuffs one of her six candles, and it gets dark on the other side as well: a quarter of the sun is gone, and 1 energy next turn.' },
  },

  /* ---------------- Grove ---------------- */
  yew: {
    name: 'Yew', world: 'grove', role: 'Striker', hp: 1580, atk: 114, line: 'Prunes what grows too proud.',
    quick:  { name: 'Snip', cost: 1, power: 1.26, target: 'one', style: 'melee', wind: 0.48, rec: 0.6, hits: [0.46], say: 'Fast hit', text: 'One clean snip of the shears.' },
    strong: { name: 'Long shears', cost: 3, power: 1.27, target: 'one', style: 'melee', wind: 1.3, rec: 0.75, hits: [0.6, 1.12], say: 'Two heavy cuts', text: 'Two heavy cuts on one rival.' },
    skill:  { name: 'Deep roots', cost: 1, uses: 2, target: 'self', style: 'support', wind: 0.95, rec: 0.8, do: [{ k: 'mod', m: 'leech', v: 0.45, t: 3, to: 'self' }], say: 'Heals from hits for 3 turns', text: 'Heals from 45% of the damage dealt for 3 turns.' },
    sky:    { name: 'Last harvest', power: 4.9, target: 'one', hits: [0], do: [{ k: 'leech', v: 0.5 }], text: 'Reaps one rival and heals Yew.' },
    strong2: { name: 'Reap', cost: 3, power: 1.85, target: 'one', style: 'melee', wind: 1.35, rec: 0.8, hits: [0.6], do: [{ k: 'leech', v: 0.55 }], say: 'Heavy hit, heals him', text: 'One long cut, close to the ground. Yew gets 55% of the damage back as health.' },
  },
  reed: {
    name: 'Reed', world: 'grove', role: 'Guard', hp: 1520, atk: 94, line: 'Give him a ditch full of willow and one minute.',
    quick:  { name: 'Willow switch', cost: 1, power: 1.14, target: 'one', style: 'melee', wind: 0.48, rec: 0.6, hits: [0.48], say: 'Fast hit', text: 'A whip of green willow.' },
    strong: { name: 'Battering ram', cost: 3, power: 2.15, ram: 1.2, target: 'one', style: 'cast', wind: 1.3, rec: 0.7, hits: [0.72], say: 'The ram charges', text: 'The willow ram charges one rival. It hits 20% harder if it is already out.' },
    skill:  { name: 'Weave the ram', cost: 3, uses: 2, target: 'team', style: 'support', wind: 1.0, rec: 0.8, do: [{ k: 'ram', t: 3 }], say: 'A ram guards and joins in', text: 'A ram of willow joins for 3 turns. It catches two single attacks and butts a rival after each hit your team lands.' },
    sky:    { name: 'Bellwether', power: 2.1, target: 'all', hits: [0], do: [{ k: 'ram', t: 3 }], text: 'A ram as tall as a house runs down every rival, then the small one joins you.' },
    skill2: { name: 'Quick hedge', cost: 2, uses: 2, target: 'team', style: 'support', wind: 0.95, rec: 0.8, do: [{ k: 'shield', v: 0.08, t: 2, to: 'team' }, { k: 'mod', m: 'thorns', v: 0.35, t: 2, to: 'team' }], say: 'Small shields that hit back', text: 'Willow and thorn, woven in a breath. Small shields, and 35% of every hit goes back for 2 turns.' },
  },
  tatter: {
    name: 'Tatter', world: 'grove', role: 'Wild card', hp: 1500, atk: 107, line: 'Hung up for forty summers. Got down on his own.',
    quick:  { name: 'Pitchfork', cost: 1, power: 1.2, target: 'one', style: 'melee', wind: 0.48, rec: 0.6, hits: [0.46], say: 'Fast hit', text: 'Three points and a very long arm.' },
    strong: { name: 'Haymaker', cost: 3, power: 1.65, grudge: 0.2, target: 'one', style: 'shot', wind: 1.35, rec: 0.7, hits: [0.6], say: 'Harder for every hit he took', text: 'Heaves a whole haystack at one rival. 20% harder for every hit he has taken since the last one, up to 5.' },
    skill:  { name: 'Only straw', cost: 1, uses: 2, target: 'self', style: 'support', wind: 0.95, rec: 0.7, do: [{ k: 'mod', m: 'taunt', v: 1, t: 2, to: 'self' }, { k: 'mod', m: 'straw', v: 1, t: 2, to: 'self' }], say: 'Draws attacks, cannot fall', text: 'For 2 turns he draws single attacks, and nothing can knock him out.' },
    sky:    { name: 'Harvest home', power: 2.0, target: 'all', hits: [0], do: [{ k: 'leech', v: 0.4, to: 'team' }], text: 'Mows down every rival and shares 40% of the damage out as healing.' },
    strong2: { name: 'Old friends', cost: 3, power: 0.44, target: 'one', style: 'cast', wind: 1.35, rec: 0.7, hits: [0.34, 0.52, 0.70, 0.88, 1.06], do: [{ k: 'mod', m: 'atk', v: -0.2, t: 2, to: 'target' }], say: 'Five hits, rival hits softer', text: 'The crows owe him a favour. Five hits on one rival, and it hits 20% softer for 2 turns.' },
  },
  bryony: {
    name: 'Bryony', world: 'grove', role: 'Support', hp: 1680, atk: 98, line: 'It tastes awful because it works.',
    quick:  { name: 'Pestle', cost: 1, power: 1.08, target: 'one', style: 'melee', wind: 0.50, rec: 0.62, hits: [0.48], say: 'Fast hit', text: 'A river stone on a stick, applied to the head.' },
    strong: { name: 'Bitter medicine', cost: 2, power: 1.0, target: 'one', style: 'shot', wind: 1.2, rec: 0.6, hits: [0.45], do: [{ k: 'mod', m: 'poison', v: 0.4, t: 3, to: 'target' }], say: 'Hit, poison for 3 turns', text: 'A flask breaks on one rival. The poison bites at the end of each turn, for 3 turns.' },
    skill:  { name: 'House call', cost: 1, uses: 3, target: 'team', style: 'support', wind: 0.9, rec: 0.7, do: [{ k: 'heal', v: 0.42, to: 'weak' }], say: 'Big heal for your weakest', text: 'Your weakest fighter gets 42% of its health back.' },
    sky:    { name: 'The whole pharmacy', power: 1.8, target: 'all', hits: [0], do: [{ k: 'heal', v: 0.16, to: 'team' }, { k: 'mod', m: 'poison', v: 0.2, t: 2, to: 'foes' }], text: 'Every bottle on every shelf. Hits and poisons every rival, and heals your team.' },
    strong2: { name: 'Stinging rain', cost: 3, power: 0.50, target: 'all', style: 'cast', wind: 1.3, rec: 0.7, hits: [0.5], do: [{ k: 'mod', m: 'poison', v: 0.2, t: 3, to: 'foes' }], say: 'Poisons every rival for 3 turns', text: 'She shakes out the whole nettle jar. A light hit on every rival, and poison for 3 turns.' },
  },
  liana: {
    name: 'Liana', world: 'grove', role: 'Support', hp: 1560, atk: 98, line: 'Give it a moment. It is about to open.',
    quick:  { name: 'Loose thorn', cost: 1, power: 1.05, target: 'one', style: 'shot', wind: 0.56, rec: 0.5, hits: [0.36], say: 'Fast hit', text: 'She draws the living bow, and the arrow has taken root before it arrives.' },
    strong: { name: 'Red lilies', cost: 3, power: 0.85, target: 'all', style: 'cast', wind: 1.5, rec: 0.8, hits: [0.55], do: [{ k: 'mod', m: 'burn', v: 0.16, t: 2, to: 'foes' }], say: 'Hits every rival, burns for 2 turns', text: 'Red flowers open under every rival at the same time. Her white ones hold. The red ones burn, for 2 turns.' },
    skill:  { name: 'Sow', cost: 1, uses: 3, target: 'team', style: 'support', wind: 1.0, rec: 0.8, do: [{ k: 'mod', m: 'seed', v: 0.22, t: 2, to: 'team' }], say: 'Team heals 22% when the next turn ends', text: 'She presses three seeds into the ground and waits. When the next turn ends they open, and everybody gets back 22% of their full health.' },
    sky:    { name: 'One seed', power: 2.0, target: 'all', hits: [0], do: [{ k: 'heal', v: 0.15, to: 'team' }], text: 'One arrow, one seed, and a garden as wide as the field. It holds every rival, and the whole team heals 15%.' },
    skill2: { name: 'Deep roots', cost: 1, uses: 2, target: 'team', style: 'support', wind: 0.95, rec: 0.8, do: [{ k: 'mod', m: 'root', v: 0.15, t: 2, to: 'weak' }], say: 'Weakest friend cannot fall for 2 turns', text: 'Roots come up round the friend who has the least left. This turn and the next nothing can take that friend below 15% of full health.' },
  },

  /* ---------------- Stone ---------------- */
  odile: {
    name: 'Odile', world: 'stone', role: 'Control', hp: 1700, atk: 107, line: 'One good look at you and a lump of clay is all she needs.',
    quick:  { name: 'Paddle', cost: 1, power: 1.18, target: 'one', style: 'melee', wind: 0.48, rec: 0.62, hits: [0.5], say: 'Fast hit', text: 'A slap with the clay paddle that cracks like a kiln door.' },
    strong: { name: 'Body double', cost: 3, power: 2.3, copy: { one: 2.3, all: 0.92 }, target: 'one', style: 'cast', wind: 1.45, rec: 0.6, hits: [0.6], say: 'Uses the rival\u2019s own big move', text: 'A clay double of one rival turns on them with their own big move.' },
    skill:  { name: 'Second pressing', cost: 1, uses: 2, target: 'team', style: 'support', echo: true, wind: 0.95, rec: 0.8, do: [{ k: 'shield', v: 0.13, t: 2, to: 'team' }], say: 'Repeats a teammate\u2019s support move', text: 'Repeats the last support move a teammate used. If there was none, it shields the team.' },
    sky:    { name: 'House of doubles', power: 2.25, target: 'all', hits: [0], text: 'Clay doubles of every rival march out of the kiln and strike together.' },
    skill2: { name: 'Slip coat', cost: 2, uses: 2, target: 'team', style: 'support', wind: 0.95, rec: 0.8, do: [{ k: 'mod', m: 'def', v: 0.25, t: 2, to: 'team' }], say: 'Team takes 25% less for 2 turns', text: 'A thin coat of clay on everybody, fired in place. The team takes 25% less damage for 2 turns.' },
  },
  hasp: {
    name: 'Hasp', world: 'stone', role: 'Guard', hp: 1940, atk: 99, line: 'Never lost a key. Never lent one either.',
    quick:  { name: 'Dead bolt', cost: 1, power: 1.08, target: 'one', style: 'melee', wind: 0.48, rec: 0.62, hits: [0.5], say: 'Fast hit', text: 'The vault door swings forward and a steel bolt shoots out of it.' },
    strong: { name: 'Drop the safe', cost: 3, power: 2.05, pierce: true, target: 'one', style: 'cast', wind: 1.4, rec: 0.8, hits: [0.6], say: 'Goes through Guard and shields', text: 'A safe the size of a shed lands on one rival. Guard and shields do not help.' },
    skill:  { name: 'Under lock and key', cost: 1, uses: 2, target: 'team', style: 'support', wind: 0.95, rec: 0.8, do: [{ k: 'mod', m: 'lock', v: 1, t: 1, to: 'weak' }], say: 'Your weakest cannot be hurt', text: 'Locks your weakest fighter in a cage of light. Nothing can hurt it this turn.' },
    sky:    { name: 'The vault', power: 4.3, target: 'one', hits: [0], do: [{ k: 'stun', to: 'target' }], text: 'Shuts one rival in a vault and spins the wheel. It misses its next move.' },
    strong2: { name: 'Door first', cost: 3, power: 1.75, target: 'one', style: 'melee', wind: 1.35, rec: 0.8, hits: [0.62], do: [{ k: 'shield', v: 0.16, t: 2, to: 'self' }], say: 'Heavy hit, shields himself', text: 'He runs somebody down with the vault door and stays behind it. Hasp gets a shield for 2 turns.' },
  },
  cairn: {
    name: 'Cairn', world: 'stone', role: 'Striker', hp: 1620, atk: 114, line: 'Asks the stone first. Hits it second.',
    quick:  { name: 'Chisel', cost: 1, power: 1.22, target: 'one', style: 'melee', wind: 0.48, rec: 0.6, hits: [0.48], say: 'Fast hit', text: 'One clean blow, exactly where the crack will be.' },
    strong: { name: 'Split the stone', cost: 3, power: 2.15, carve: 0.17, target: 'one', style: 'melee', leap: true, wind: 1.3, rec: 0.85, hits: [0.74], say: 'Harder on a rival she has hit', text: 'Heavy hit. 17% harder for every time she has already hit this rival, up to 4.' },
    skill:  { name: 'Set in stone', cost: 1, uses: 2, target: 'self', style: 'support', wind: 0.95, rec: 0.7, do: [{ k: 'mod', m: 'def', v: 0.35, t: 2, to: 'self' }, { k: 'mod', m: 'counter', v: 1, t: 2, to: 'self' }], say: 'Takes less, hits back', text: 'For 2 turns she takes 35% less damage and answers every single attack with a blow of her own.' },
    sky:    { name: 'Ring of giants', power: 5.1, target: 'one', hits: [0], do: [{ k: 'mod', m: 'def', v: 0.15, t: 2, to: 'team' }], text: 'Standing stones close in on one rival. They stay for 2 turns, and your team takes 15% less.' },
    strong2: { name: 'Landslide', cost: 3, power: 0.92, target: 'all', style: 'cast', wind: 1.4, rec: 0.8, hits: [0.56], do: [{ k: 'dispel', to: 'foes' }], say: 'Hits every rival, strips boosts', text: 'She knocks once, in the right place. Hits every rival and buries their boosts and shields.' },
  },
  hedda: {
    name: 'Hedda', world: 'stone', role: 'Guard', hp: 1960, atk: 97, line: 'Two halves. One of them is always between you and it.',
    quick:  { name: 'Rim', cost: 1, power: 1.08, target: 'one', style: 'melee', wind: 0.50, rec: 0.66, hits: [0.52], say: 'Fast hit', text: 'The edge of one shield, with all of her behind it.' },
    strong: { name: 'Into the weight', cost: 3, power: 1.7, braced: 0.45, target: 'one', style: 'melee', wind: 1.45, rec: 0.9, hits: [0.66], say: '45% harder behind a shield', text: 'She walks straight in and hits once. 45% harder while she has a shield.' },
    skill:  { name: 'Shut', cost: 1, uses: 3, target: 'self', style: 'support', wind: 0.95, rec: 0.8, do: [{ k: 'shield', v: 0.28, t: 2, to: 'self' }, { k: 'mod', m: 'taunt', v: 1, t: 1, to: 'self' }, { k: 'mod', m: 'thorns', v: 0.4, t: 1, to: 'self' }], say: 'Shield, draws attacks, throws back', text: 'Both halves close round her. She draws single attacks this turn, and 40% of every hit goes back to whoever dealt it.' },
    sky:    { name: 'One shell, two walls', power: 4.4, target: 'one', hits: [0], do: [{ k: 'shield', v: 0.14, t: 2, to: 'team' }], text: 'Two walls as high as houses close on one rival. What is left of them shields your team.' },
    skill2: { name: 'Shoulder to shoulder', cost: 2, uses: 2, target: 'team', style: 'support', wind: 0.95, rec: 0.8, do: [{ k: 'mod', m: 'def', v: 0.22, t: 2, to: 'team' }, { k: 'heal', v: 0.07, to: 'team' }], say: 'Team takes 22% less, small heal', text: 'She plants both halves in the ground, and everybody steps in behind them. The team takes 22% less damage for 2 turns and heals a little.' },
  },
  lode: {
    name: 'Lode', world: 'stone', role: 'Control', hp: 1840, atk: 101, line: 'Things weigh what he says they weigh.',
    quick:  { name: 'Plumb bob', cost: 1, power: 1.08, target: 'one', style: 'shot', wind: 0.54, rec: 0.5, hits: [0.36], say: 'Fast hit', text: 'He looks at one rival, and one of his fourteen weights decides that down is over there.' },
    strong: { name: 'The long fist', cost: 3, power: 1.5, weigh: 0.9, target: 'one', style: 'cast', wind: 1.5, rec: 0.8, hits: [0.56], say: 'Harder on a healthy rival', text: 'A fist as long as the field. It hits up to 90% harder, the more health the rival has left.' },
    skill:  { name: 'The world gets heavy', cost: 2, uses: 2, target: 'all', style: 'cast', wind: 1.0, rec: 0.8, hits: [0.46], do: [{ k: 'crush', v: 0.10, to: 'foes' }], say: 'Every rival loses 10% of its health', text: 'He lowers one hand, and so does everything else. Every rival loses a tenth of the health it has left. Guard and shields do not help; a boss loses half of that.' },
    sky:    { name: 'Plumb rain', power: 2.35, target: 'all', hits: [0], text: 'He turns down into up, and every rival falls into the sky. Then he turns it back, and fourteen weights come down with them.' },
    strong2: { name: 'Drop weight', cost: 3, power: 1.65, splash: 0.35, target: 'one', style: 'melee', leap: true, wind: 1.45, rec: 0.95, hits: [0.80], say: 'Heavy hit, the others take 35%', text: 'He rises, stands on nothing for a moment and lets himself be heavy again. Heavy hit on one rival, and the others take 35% of it.' },
  },
  ambrose: {
    name: 'Ambrose', world: 'stone', role: 'Guard', hp: 2020, atk: 92, line: 'There is no hurry. There never was.',
    quick:  { name: 'Knock on wood', cost: 1, power: 1.04, target: 'one', style: 'melee', wind: 0.54, rec: 0.68, hits: [0.50], say: 'Fast hit', text: 'A friendly knock, with a fist of bark and amber.' },
    strong: { name: 'Into the collection', cost: 3, power: 1.1, target: 'one', style: 'cast', wind: 1.5, rec: 0.9, hits: [0.60], do: [{ k: 'amber', to: 'target' }], say: 'Seals a rival in amber', text: 'He closes his hand, and the rival is inside. It misses its next move, and until then nobody can hurt it either. A boss breaks out at once, but has only its light move left.' },
    skill:  { name: 'Cut me all you like', cost: 1, uses: 3, target: 'self', style: 'support', wind: 0.95, rec: 0.8, do: [{ k: 'mod', m: 'taunt', v: 1, t: 1, to: 'self' }, { k: 'mod', m: 'closes', v: 0.6, t: 1, to: 'self' }], say: 'Draws attacks, gets 60% of it back', text: 'He opens his arms. Single attacks go to him this turn, and when it ends the amber closes again: he gets back 60% of what he has lost in it.' },
    sky:    { name: 'Forty million years', power: 2.0, target: 'all', hits: [0], do: [{ k: 'mod', m: 'atk', v: -0.35, t: 1, to: 'foes' }], text: 'One drop falls, and for the rivals forty million years go by. They come out slow: their attacks are 35% weaker for a turn.' },
    strong2: { name: 'Both fists', cost: 3, power: 0.85, target: 'all', style: 'cast', wind: 1.5, rec: 0.95, hits: [0.60], do: [{ k: 'shield', v: 0.18, t: 2, to: 'self' }], say: 'Hits all, and a shield of 18%', text: 'Two fists come down on the field. Every rival is hit, and what splashes up sets round him as a shield of 18% of his health.' },
  },

  /* ---------------- Storm ---------------- */
  kit: {
    name: 'Kit', world: 'storm', role: 'Striker', hp: 1410, atk: 114, line: 'Delivered yesterday, before you asked.',
    quick:  { name: 'Spark step', cost: 1, power: 1.24, target: 'one', style: 'melee', wind: 0.48, rec: 0.55, hits: [0.36], say: 'Fast hit', text: 'One step, one kick, one crack of lightning.' },
    strong: { name: 'Overtake', cost: 3, power: 0.85, target: 'one', style: 'melee', wind: 1.15, rec: 0.7, hits: [0.46, 0.86, 1.32], say: 'Three fast kicks', text: 'Three fast kicks on one rival.' },
    skill:  { name: 'Second wind', cost: 0, uses: 2, target: 'self', style: 'support', wind: 0.8, rec: 0.8, do: [{ k: 'mod', m: 'haste', v: 1, t: 3, to: 'self' }], say: 'Moves twice for 3 turns', text: 'For 3 turns, a free Spark step follows each of his moves.' },
    sky:    { name: 'Dead sprint', power: 1.08, target: 'one', hits: [0, 0.14, 0.28, 0.42, 0.62], text: 'Five hits on one rival, faster than the thunder.' },
    strong2: { name: 'Round trip', cost: 3, power: 0.98, target: 'all', style: 'melee', wind: 1.2, rec: 0.7, hits: [0.56], say: 'Hits every rival', text: 'There and back, and past everybody on the way. Hits every rival.' },
  },
  juno: {
    name: 'Juno', world: 'storm', role: 'Support', hp: 1600, atk: 107, line: 'Every train on time, every punch on cue.',
    quick:  { name: 'Flag snap', cost: 1, power: 1.14, target: 'one', style: 'shot', wind: 0.54, rec: 0.45, hits: [0.3], say: 'Fast hit', text: 'A snap of the flag, and a short bolt follows it.' },
    strong: { name: 'Crossed signals', cost: 3, power: 1.05, target: 'all', style: 'cast', wind: 1.3, rec: 0.6, hits: [0.5], say: 'Hits every rival', text: 'Lightning strikes every rival.' },
    skill:  { name: 'Green light', cost: 0, uses: 2, target: 'team', style: 'support', wind: 0.85, rec: 0.8, do: [{ k: 'energy', v: 3 }], say: '3 more energy next turn', text: 'The team has 3 more energy next turn.' },
    sky:    { name: 'All lines open', power: 2.0, target: 'all', hits: [0], do: [{ k: 'energy', v: 4 }], text: 'Hits every rival. The team has 4 more energy next turn.' },
    skill2: { name: 'Red light', cost: 2, uses: 2, target: 'all', style: 'cast', wind: 0.95, rec: 0.8, hits: [0.4], do: [{ k: 'drain', v: 3 }], say: 'Rivals have 3 less energy', text: 'Everything stops. The rivals have 3 less energy next turn.' },
  },
  dray: {
    name: 'Dray', world: 'storm', role: 'Guard', hp: 1980, atk: 100, line: 'Built to haul freight. Learned to hold a line.',
    quick:  { name: 'Freight knuckle', cost: 2, power: 1.85, target: 'one', style: 'melee', wind: 0.48, rec: 0.68, hits: [0.54], say: 'Strong hit', text: 'One punch with the weight of a goods train.' },
    strong: { name: 'Discharge', cost: 3, power: 1.5, rage: 1.5, target: 'one', style: 'melee', wind: 1.4, rec: 0.8, hits: [0.66], say: 'Harder the more he is hurt', text: 'Hits up to twice as hard the more health he has lost.' },
    skill:  { name: 'Lightning rod', cost: 1, uses: 2, target: 'team', style: 'support', wind: 0.95, rec: 0.7, do: [{ k: 'shield', v: 0.1, t: 2, to: 'team' }, { k: 'mod', m: 'taunt', v: 1, t: 2, to: 'self' }], say: 'Team shield, draws attacks', text: 'Shields the team and draws single attacks for 2 turns.' },
    sky:    { name: 'Runaway freight', power: 2.5, target: 'all', hits: [0], text: 'A train of pure lightning runs down every rival.' },
    strong2: { name: 'Full brake', cost: 3, power: 1.6, target: 'one', style: 'melee', wind: 1.4, rec: 0.8, hits: [0.62], do: [{ k: 'shield', v: 0.12, t: 2, to: 'self' }, { k: 'mod', m: 'taunt', v: 1, t: 2, to: 'self' }], say: 'Heavy hit, shield, draws attacks', text: 'It stops in front of somebody, and they do too. Heavy hit; Dray shields itself and draws single attacks for 2 turns.' },
  },
  tara: {
    name: 'Tara', world: 'storm', role: 'Control', hp: 1390, atk: 104, line: 'Sets the points. Trouble takes the other track.',
    quick:  { name: 'Shunt', cost: 1, power: 1.18, target: 'one', style: 'melee', wind: 0.48, rec: 0.6, hits: [0.5], say: 'Fast hit', text: 'A shove with the signal staff that throws sparks.' },
    strong: { name: 'Crossover', cost: 3, power: 1.42, cross: 0.9, solo: 2.1, target: 'one', style: 'cast', wind: 1.35, rec: 0.7, hits: [0.62], say: 'Two rivals crash', text: 'Swaps one rival with another at full speed. They crash, and both are hit.' },
    skill:  { name: 'Set the points', cost: 1, uses: 3, target: 'team', style: 'support', wind: 0.9, rec: 0.7, do: [{ k: 'mod', m: 'points', v: 1, t: 3, to: 'team' }], say: 'Next attack hits them instead', text: 'The next single attack on your team hits another rival instead. Skybreaks get through.' },
    sky:    { name: 'Grand junction', power: 2.25, target: 'all', hits: [0], text: 'Rails of light throw every rival into the same crossing.' },
    strong2: { name: 'Third rail', cost: 3, power: 1.75, target: 'one', style: 'cast', wind: 1.35, rec: 0.7, hits: [0.56], do: [{ k: 'mod', m: 'atk', v: -0.35, t: 2, to: 'target' }], say: 'Heavy hit, rival 35% softer', text: 'The one you must not touch. Heavy hit, and the rival hits 35% softer for 2 turns.' },
  },
  kiran: {
    name: 'Kiran', world: 'storm', role: 'Striker', hp: 1460, atk: 113, line: 'Lets you go first. It has not helped anybody yet.',
    quick:  { name: 'Close quarters', cost: 1, power: 1.22, target: 'one', style: 'melee', wind: 0.48, rec: 0.62, hits: [0.46], say: 'Fast hit', text: 'One step in, one low note, one cut. The blade is still humming when he is back.' },
    strong: { name: 'Already behind you', cost: 3, power: 2.3, target: 'one', style: 'melee', wind: 1.45, rec: 0.95, hits: [0.62], say: 'Heavy hit', text: 'He is not in a hurry. The cut is finished before the rival has turned round to look for him.' },
    skill:  { name: 'Second waking', cost: 1, uses: 2, target: 'self', style: 'support', wind: 1.0, rec: 0.8, do: [{ k: 'mod', m: 'twin', v: 0.4, t: 3, to: 'self' }], say: 'Attacks land twice for 3 turns', text: 'Hush wakes up behind him. For 3 turns, each of his light and strong moves lands a second time, at 40%.' },
    sky:    { name: 'The line that never stops', power: 5.2, target: 'one', hits: [0], text: 'One cut through one rival. The line goes on after it, across the field and out past the end of the world.' },
    skill2: { name: 'Dead stop', cost: 1, uses: 2, target: 'self', style: 'support', wind: 0.95, rec: 0.8, do: [{ k: 'mod', m: 'stop', v: 1, t: 1, to: 'self' }, { k: 'mod', m: 'taunt', v: 1, t: 1, to: 'self' }], say: 'The first attack on him just ends', text: 'He draws single attacks this turn, and the first one ends at his fingertips. Whoever made it loses its boosts and shields, and can only use its light move next.' },
  },
  /* ---------------- Gale ---------------- */
  rafferty: {
    name: 'Rafferty', world: 'gale', role: 'Wild card', hp: 1430, atk: 111, line: 'Lost the ship, kept the wheel, calls that luck.',
    quick:  { name: 'Hard spoke', cost: 1, power: 1.22, target: 'one', style: 'melee', wind: 0.48, rec: 0.6, hits: [0.48], say: 'Fast hit', text: 'The hard edge of the ship\u2019s wheel.' },
    strong: { name: 'Loose wheel', cost: 3, power: 0.76, luck: 'bounce', odds: [0.08, 0.17, 0.25, 0.27, 0.23], gap: 0.30, target: 'one', style: 'shot', wind: 1.3, rec: 0.7, hits: [0.46, 0.76, 1.06], say: 'One to five hits', text: 'Throws the wheel at one rival. Luck decides if it hits once or up to five times.' },
    skill:  { name: 'Spin the wheel', cost: 1, uses: 3, luck: 'spin', target: 'team', style: 'support', wind: 0.9, rec: 0.8, hits: [1.15], do: [], say: 'Luck: one of six results', text: 'Six results: harder hits, healing, 3 more energy, shields, weaker rivals, or nothing.' },
    sky:    { name: 'Seventh wave', power: 0.74, luck: 'waves', target: 'all', hits: [0, 0.26, 0.60], text: 'Three waves on every rival, one small, one big and one enormous.' },
    strong2: { name: 'Change of wind', cost: 3, power: 0.34, target: 'all', style: 'cast', wind: 1.35, rec: 0.7, hits: [0.36, 0.64, 0.92], say: 'Three gusts on every rival', text: 'He puts the wheel hard over. Three gusts on every rival, and this time luck has nothing to do with it.' },
  },
  ione: {
    name: 'Ione', world: 'gale', role: 'Striker', hp: 1430, atk: 114, line: 'Came down once. Did not care for it.',
    quick:  { name: 'Sandbag', cost: 1, power: 1.22, target: 'one', style: 'shot', wind: 0.54, rec: 0.5, hits: [0.4], say: 'Fast hit', text: 'Ballast, thrown from a height, charged by the clouds.' },
    strong: { name: 'Long drop', cost: 3, power: 2.4, target: 'one', style: 'melee', leap: true, wind: 1.3, rec: 0.85, hits: [0.74], say: 'Heavy hit', text: 'Lets go of the balloon and comes down like a lightning rod.' },
    skill:  { name: 'Cast off', cost: 1, uses: 2, target: 'self', style: 'support', wind: 0.85, rec: 0.7, do: [{ k: 'mod', m: 'aloft', v: 1, t: 1, to: 'self' }, { k: 'mod', m: 'lift', v: 0.6, t: 3, to: 'self' }], say: 'Out of reach, next hit +60%', text: 'Rises out of reach: nothing hits her this turn. Her next attack hits 60% harder.' },
    sky:    { name: 'Air raid', power: 1.32, target: 'one', hits: [0, 0.2, 0.42, 0.72], text: 'An airship opens its bay over one rival. Four hits.' },
    skill2: { name: 'Throw a line', cost: 1, uses: 2, target: 'team', style: 'support', wind: 0.9, rec: 0.8, do: [{ k: 'mod', m: 'aloft', v: 1, t: 1, to: 'weak' }, { k: 'heal', v: 0.12, to: 'weak' }], say: 'Lifts your weakest out of reach', text: 'She pulls your weakest fighter up beside her. Nothing hits it this turn, and it heals a little.' },
  },
  tabor: {
    name: 'Tabor', world: 'gale', role: 'Support', hp: 1590, atk: 102, line: 'If you can hear him, he is already here.',
    quick:  { name: 'Paradiddle', cost: 1, power: 0.58, target: 'one', style: 'shot', wind: 0.46, rec: 0.5, hits: [0.22, 0.46], say: 'Two fast hits', text: 'Left, right. Two beats that hit like doors.' },
    strong: { name: 'Bass drop', cost: 3, power: 1.0, target: 'all', style: 'cast', wind: 1.35, rec: 0.7, hits: [0.5], do: [{ k: 'sun', v: 10 }], say: 'Hits every rival, fills the sun', text: 'One blow on the big drum. It hits every rival and fills your sun by a tenth.' },
    skill:  { name: 'Encore', cost: 2, uses: 3, target: 'one', style: 'cast', encore: 0.7, wind: 0.95, rec: 0.7, say: 'Repeats a teammate\u2019s last attack', text: 'Plays the last attack of a teammate once more, at 70% of its strength.' },
    sky:    { name: 'Thunder parade', power: 2.05, target: 'all', hits: [0], do: [{ k: 'drain', v: 2 }], text: 'A parade of thunder marches over every rival. They have 2 less energy next turn.' },
    skill2: { name: 'Drum roll', cost: 1, uses: 3, target: 'team', style: 'support', wind: 0.9, rec: 0.8, do: [{ k: 'mod', m: 'atk', v: 0.24, t: 2, to: 'team' }, { k: 'sun', v: 5 }], say: 'Team hits 24% harder', text: 'Everybody walks in step. The team hits 24% harder for 2 turns, and the sun fills a little.' },
  },
  tavi: {
    name: 'Tavi', world: 'gale', role: 'Striker', hp: 1450, atk: 112, line: 'If it flies, she has run after it.',
    quick:  { name: 'Quick vane', cost: 1, power: 1.24, target: 'one', style: 'melee', wind: 0.48, rec: 0.6, hits: [0.44], say: 'Fast hit', text: 'Four frames from standing still to all the way there.' },
    strong: { name: 'Straight through', cost: 3, power: 2.2, target: 'one', style: 'melee', wind: 1.45, rec: 0.9, hits: [0.56], do: [{ k: 'dispel', to: 'target' }], say: 'Heavy hit, blows boosts and shields away', text: 'The pinwheel pulls the air in, and the wind drills a hole through one rival. Its boosts and shields go with it.' },
    skill:  { name: 'Up with the wind', cost: 1, uses: 2, target: 'team', style: 'support', wind: 0.95, rec: 0.8, do: [{ k: 'energy', v: 2 }, { k: 'mod', m: 'atk', v: 0.15, t: 2, to: 'team' }], say: '2 more energy next turn, team +15%', text: 'The wind stands behind everybody. 2 more energy next turn, and the team hits 15% harder for 2 turns.' },
    sky:    { name: 'Riding the morning', power: 2.25, target: 'all', hits: [0], text: 'Off the edge, down with the wind and back through the middle of every rival.' },
    strong2: { name: 'Kite dive', cost: 3, power: 1.7, spare: 0.15, target: 'one', style: 'melee', leap: true, wind: 1.3, rec: 0.85, hits: [0.72], say: '15% harder per energy left', text: 'Up, over, and down on one rival. 15% harder for every energy your team has left over, up to 4.' },
  },
  aeshna: {
    name: 'Aeshna', world: 'gale', role: 'Striker', hp: 1410, atk: 118, line: 'You were looking at where I was.',
    quick:  { name: 'Dart', cost: 1, power: 0.40, target: 'one', style: 'melee', wind: 0.44, rec: 0.60, hits: [0.38, 0.52, 0.66], say: 'Three fast hits', text: 'Three cuts on the way past. Most people only notice the wind.' },
    strong: { name: 'Nine cuts', cost: 3, power: 1.95, fresh: 0.45, target: 'one', style: 'melee', leap: true, wind: 1.45, rec: 0.95, hits: [0.62], say: '45% harder on a new target', text: 'She hangs in the air, and then she is on the other side. The cuts arrive after her. 45% harder on a rival she did not hit last turn.' },
    skill:  { name: 'Clean glass', cost: 1, uses: 3, target: 'one', style: 'cast', wind: 0.9, rec: 0.8, hits: [0.42], do: [{ k: 'mod', m: 'clear', v: 1, t: 2, to: 'target' }], say: 'Every hit on it finds a weakness', text: 'One wipe, and everybody can see where it is thin. This turn and the next, every hit on that rival counts as a hit on a weakness.' },
    sky:    { name: 'Small things', power: 5.1, target: 'one', hits: [0], do: [{ k: 'dispel', to: 'target', first: true }], text: 'She becomes so small that nobody can find her, and then she is back at full size and full speed. Shields and boosts are gone before she lands.' },
    strong2: { name: 'Three windows', cost: 3, power: 0.92, rise: [0.75, 1, 1.25], target: 'all', style: 'cast', wind: 1.4, rec: 0.9, hits: [0.60], say: 'Hits all, each harder than the last', text: 'Three rivals, three panes, one pass. She gets faster on the way: the first one takes 75%, the last one 125%.' },
  },

  /* ---------------- Tide ---------------- */
  maren: {
    name: 'Maren', world: 'tide', role: 'Support', hp: 1540, atk: 95, line: 'Rings a bell that the sea answers.',
    quick:  { name: 'Ripple', cost: 1, power: 1.02, target: 'one', style: 'shot', wind: 0.54, rec: 0.4, hits: [0.36], say: 'Fast hit', text: 'A note that runs through the water and breaks over a rival.' },
    strong: { name: 'Low bell', cost: 3, power: 0.92, target: 'all', style: 'cast', wind: 1.35, rec: 0.7, hits: [0.45], say: 'Hits every rival', text: 'One deep note soaks every rival.' },
    skill:  { name: 'Still water', cost: 2, uses: 3, target: 'team', style: 'support', wind: 1.0, rec: 0.9, do: [{ k: 'heal', v: 0.24, to: 'team' }], say: 'Heals the whole team', text: 'Heals the whole team.' },
    sky:    { name: 'Drowned bell', power: 2.1, target: 'all', hits: [0], do: [{ k: 'heal', v: 0.2, to: 'team' }], text: 'Hits every rival and heals your team.' },
    skill2: { name: 'Undertone', cost: 1, uses: 3, target: 'team', style: 'support', wind: 0.95, rec: 0.8, do: [{ k: 'heal', v: 0.26, to: 'weak' }, { k: 'mod', m: 'regen', v: 0.05, t: 3, to: 'team' }], say: 'Heals your weakest, team a little', text: 'The note under the note. Your weakest gets 26% of its health back, and the team heals 5% a turn for 3 turns.' },
  },
  osric: {
    name: 'Osric', world: 'tide', role: 'Guard', hp: 1860, atk: 98, line: 'Walked out of the harbour and kept the anchor.',
    quick:  { name: 'Anchor swing', cost: 2, power: 1.85, target: 'one', style: 'melee', wind: 0.48, rec: 0.7, hits: [0.58], say: 'Strong hit', text: 'The whole anchor, swung once.' },
    strong: { name: 'Crushing depth', cost: 3, power: 1.75, target: 'one', style: 'melee', leap: true, wind: 1.4, rec: 0.9, hits: [0.78], do: [{ k: 'mod', m: 'atk', v: -0.3, t: 2, to: 'target' }], say: 'Heavy hit, rival hits softer', text: 'Heavy hit. The rival hits 30% softer for 2 turns.' },
    skill:  { name: 'Hold fast', cost: 1, uses: 2, target: 'self', style: 'support', wind: 0.9, rec: 0.8, do: [{ k: 'shield', v: 0.26, t: 2, to: 'self' }, { k: 'mod', m: 'taunt', v: 1, t: 2, to: 'self' }], say: 'Shield, draws attacks', text: 'Shields himself and draws single attacks for 2 turns.' },
    sky:    { name: 'Trench fall', power: 4.5, target: 'one', hits: [0], do: [{ k: 'shield', v: 0.12, t: 2, to: 'team' }], text: 'Drops the deep on one rival and shields your team.' },
    strong2: { name: 'Drop anchor', cost: 3, power: 1.55, target: 'one', style: 'cast', wind: 1.4, rec: 0.8, hits: [0.62], do: [{ k: 'mod', m: 'bound', v: 1, t: 1, to: 'target' }], say: 'Heavy hit, only light moves next', text: 'The anchor falls and the chain holds. The rival can only use its light move next.' },
  },
  sionna: {
    name: 'Sionna', world: 'tide', role: 'Striker', hp: 1410, atk: 111, line: 'Never lost a line, never let one go.',
    quick:  { name: 'Reel cut', cost: 1, power: 1.24, target: 'one', style: 'melee', wind: 0.48, rec: 0.6, hits: [0.46], say: 'Fast hit', text: 'A cut with the reel line, wet and fast.' },
    strong: { name: 'Harpoon drive', cost: 3, power: 2.3, target: 'one', style: 'melee', wind: 1.25, rec: 0.75, hits: [0.6], say: 'Heavy hit', text: 'Heavy hit on one rival.' },
    skill:  { name: 'Riptide', cost: 2, uses: 2, power: 0.6, target: 'one', style: 'shot', wind: 0.85, rec: 0.6, hits: [0.34], do: [{ k: 'stun', to: 'target' }], say: 'Hit, rival misses its move', text: 'Yanks a rival off its feet. It misses its next move.' },
    sky:    { name: 'Whale road', power: 5.4, target: 'one', hits: [0], text: 'A wave the size of a ship lands on one rival.' },
    strong2: { name: 'Cast net', cost: 3, power: 0.80, target: 'all', style: 'shot', wind: 1.3, rec: 0.7, hits: [0.5], do: [{ k: 'mod', m: 'atk', v: -0.2, t: 1, to: 'foes' }], say: 'Hits every rival, they hit softer', text: 'A net of live water over all of them. Hits every rival, and they hit 20% softer this turn.' },
  },
  isbrand: {
    name: 'Isbrand', world: 'tide', role: 'Guard', hp: 1900, atk: 96, line: 'Sells winter by the block.',
    quick:  { name: 'Chip', cost: 1, power: 1.06, target: 'one', style: 'melee', wind: 0.50, rec: 0.66, hits: [0.54], say: 'Fast hit', text: 'One pull of the ice saw. The splinters do the rest.' },
    strong: { name: 'Cut a block', cost: 3, power: 1.95, target: 'one', style: 'melee', wind: 1.35, rec: 0.8, hits: [0.66], do: [{ k: 'stun', to: 'target', if: 'tide' }], say: 'Heavy hit, freezes a Soaked rival', text: 'Heavy hit. A rival that is already Soaked freezes solid and misses its next move.' },
    skill:  { name: 'Ice wall', cost: 2, uses: 2, target: 'team', style: 'support', wind: 0.95, rec: 0.8, do: [{ k: 'shield', v: 0.09, t: 2, to: 'team' }, { k: 'mod', m: 'thorns', v: 0.3, t: 2, to: 'team' }], say: 'Team shield that hits back', text: 'Shields the team for 2 turns. Whoever hits your team takes 30% of it back.' },
    sky:    { name: 'The long winter', power: 1.95, target: 'all', hits: [0], do: [{ k: 'stun', to: 'foes', if: 'tide' }], text: 'Hits every rival. Those already Soaked freeze and miss their next move.' },
    strong2: { name: 'Icefall', cost: 3, power: 0.86, target: 'all', style: 'cast', wind: 1.4, rec: 0.8, hits: [0.6], do: [{ k: 'mod', m: 'def', v: -0.12, t: 2, to: 'foes' }], say: 'Hits every rival, they take 12% more', text: 'The whole face of the glacier comes down. Hits every rival, and they take 12% more damage for 2 turns.' },
  },
  tamsin: {
    name: 'Tamsin', world: 'tide', role: 'Striker', hp: 1520, atk: 112, line: 'Stands very still. Then the tide arrives.',
    quick:  { name: 'Breaker', cost: 1, power: 1.24, target: 'one', style: 'melee', wind: 0.50, rec: 0.62, hits: [0.5], say: 'Fast hit', text: 'The glaive goes white, turns once over her head and comes down like a wave.' },
    strong: { name: 'Riptide rush', cost: 3, power: 2.35, target: 'one', style: 'melee', wind: 1.45, rec: 1.0, hits: [0.58], say: 'Heavy hit, eight cuts', text: 'She hangs in the air for a breath, then goes through one rival eight times.' },
    skill:  { name: 'Tide shell', cost: 1, uses: 3, target: 'self', style: 'support', wind: 0.95, rec: 0.8, do: [{ k: 'shield', v: 0.26, t: 1, to: 'self' }, { k: 'mod', m: 'taunt', v: 1, t: 1, to: 'self' }, { k: 'mod', m: 'shell', v: 0.5, t: 1, to: 'self' }], say: 'Shield that draws attacks, then bursts', text: 'Water closes round her and draws single attacks. When the turn ends it bursts: half of what it held back hits every rival.' },
    sky:    { name: 'Moon tide', power: 5.3, target: 'one', hits: [0], text: 'She puts on the moon\u2019s armour and brings the whole tide down on one rival.' },
    strong2: { name: 'Undertow', cost: 3, power: 1.85, target: 'one', style: 'cast', wind: 1.45, rec: 0.8, hits: [0.6], do: [{ k: 'energy', v: 2 }], say: 'Heavy hit, 2 more energy next turn', text: 'The water goes out before it comes in. Heavy hit, and your team has 2 more energy next turn.' },
  },
  /* ---------------- Prism ---------------- */
  isaura: {
    name: 'Isaura', world: 'prism', role: 'Control', hp: 1420, atk: 104, line: 'Her stained-glass wings are also her knives.',
    quick:  { name: 'Splinter', cost: 1, power: 1.1, target: 'one', style: 'shot', wind: 0.54, rec: 0.42, hits: [0.3], say: 'Fast hit', text: 'One pane of glass, thrown flat.' },
    strong: { name: 'Stained rain', cost: 3, power: 1.08, target: 'all', style: 'cast', wind: 1.45, rec: 0.6, hits: [0.55], say: 'Hits every rival', text: 'Glass rains on every rival.' },
    skill:  { name: 'Prism lock', cost: 1, uses: 2, target: 'one', style: 'cast', wind: 0.9, rec: 0.6, hits: [0.42], do: [{ k: 'dispel', to: 'target' }, { k: 'mod', m: 'atk', v: -0.35, t: 2, to: 'target' }], say: 'Strips boosts, rival hits softer', text: 'Strips a rival of boosts and shields, and cuts its damage by 35% for 2 turns.' },
    sky:    { name: 'Falling cathedral', power: 2.75, target: 'all', hits: [0], text: 'A glass spire shatters over every rival.' },
    skill2: { name: 'Rose window', cost: 2, uses: 2, target: 'team', style: 'support', wind: 0.95, rec: 0.8, do: [{ k: 'shield', v: 0.12, t: 2, to: 'team' }, { k: 'mod', m: 'atk', v: 0.12, t: 2, to: 'team' }], say: 'Shields, team hits 12% harder', text: 'A round window opens in front of the team. Shields for 2 turns, and everybody hits 12% harder through it.' },
  },
  nerys: {
    name: 'Nerys', world: 'prism', role: 'Support', hp: 1560, atk: 97, line: 'Forty years of lamps, not one ship lost.',
    quick:  { name: 'Flash', cost: 1, power: 1.04, target: 'one', style: 'shot', wind: 0.54, rec: 0.5, hits: [0.24], say: 'Fast hit', text: 'One turn of the lamp, straight into a rival\u2019s eyes.' },
    strong: { name: 'Sweep the dark', cost: 3, power: 0.94, target: 'all', style: 'cast', wind: 1.3, rec: 0.7, hits: [0.5], do: [{ k: 'dispel', to: 'foes' }], say: 'Hits every rival, strips boosts', text: 'The beam goes round once. It hits every rival and strips their boosts and shields.' },
    skill:  { name: 'All clear', cost: 1, uses: 3, target: 'team', style: 'support', wind: 0.9, rec: 0.8, do: [{ k: 'cleanse', to: 'team' }, { k: 'heal', v: 0.1, to: 'team' }], say: 'Small heal, clears everything bad', text: 'Heals the team a little and clears marks, burns, poison, bombs and weaknesses.' },
    sky:    { name: 'First light', power: 1.85, target: 'all', hits: [0], do: [{ k: 'revive', v: 0.35, or: 0.14 }], text: 'Hits every rival. A fallen teammate stands up again with 35% health; if nobody has fallen, the team heals.' },
    strong2: { name: 'Burning glass', cost: 3, power: 1.15, target: 'one', style: 'shot', wind: 1.35, rec: 0.7, hits: [0.46], do: [{ k: 'mod', m: 'burn', v: 0.55, t: 2, to: 'target' }], say: 'Hit, strong burn for 2 turns', text: 'She turns the lamp until it is only a point. The rival burns hard for 2 turns.' },
  },
  lumi: {
    name: 'Lumi', world: 'prism', role: 'Support', hp: 1640, atk: 106, line: 'Lights the way home, then guards it.',
    quick:  { name: 'Glow seed', cost: 1, power: 1.18, target: 'one', style: 'shot', wind: 0.54, rec: 0.5, hits: [0.42], say: 'Fast hit', text: 'A glowing seed that bursts open on a rival.' },
    strong: { name: 'Lantern drop', cost: 3, power: 2.35, target: 'one', style: 'cast', wind: 1.3, rec: 0.6, hits: [0.55], say: 'Heavy hit', text: 'A heavy lantern lands on one rival.' },
    skill:  { name: 'Night garden', cost: 2, uses: 3, target: 'team', style: 'support', wind: 0.9, rec: 0.9, do: [{ k: 'mod', m: 'regen', v: 0.1, t: 3, to: 'team' }], say: 'Team heals for 3 turns', text: 'The team heals 10% at the end of each turn, for 3 turns.' },
    sky:    { name: 'Thousand lanterns', power: 2.2, target: 'all', hits: [0], do: [{ k: 'mod', m: 'regen', v: 0.07, t: 3, to: 'team' }], text: 'Hits every rival. Your team heals for 3 turns.' },
    skill2: { name: 'Spare oil', cost: 1, uses: 3, target: 'team', style: 'support', wind: 0.9, rec: 0.8, do: [{ k: 'heal', v: 0.09, to: 'team' }, { k: 'sun', v: 9 }], say: 'Small heal, fills the sun', text: 'A drop of oil in every lantern. The team heals a little, and the sun fills by 9%.' },
  },
  caspar: {
    name: 'Caspar', world: 'prism', role: 'Striker', hp: 1430, atk: 113, line: 'The sky is a window. Nobody said it was shut.',
    quick:  { name: 'One pane', cost: 1, power: 1.22, target: 'one', style: 'shot', wind: 0.54, rec: 0.5, hits: [0.30], say: 'Fast hit', text: 'One pane of white light, thrown level.' },
    strong: { name: 'Pane after pane', cost: 3, power: 0.80, target: 'one', style: 'shot', wind: 1.45, rec: 0.7, hits: [0.42, 0.72, 1.02], say: 'Three heavy hits', text: 'Panes of light line up behind him, turn level, and go. Three hits on one rival.' },
    skill:  { name: 'Turned to glass', cost: 1, uses: 2, target: 'self', style: 'support', wind: 0.95, rec: 0.8, do: [{ k: 'mod', m: 'atk', v: 0.55, t: 3, to: 'self' }, { k: 'mod', m: 'def', v: -0.15, t: 3, to: 'self' }], say: '55% harder for 3 turns, but fragile', text: 'Nine panes open behind him. For 3 turns he hits 55% harder, and takes 15% more damage.' },
    sky:    { name: 'The sky becomes a window', power: 2.1, target: 'all', hits: [0], do: [{ k: 'mod', m: 'atk', v: -0.25, t: 1, to: 'foes' }], text: 'A round window opens over the whole country, and then the light comes through it. Hits every rival and dazzles them: 25% softer this turn.' },
    strong2: { name: 'One line of light', cost: 3, power: 0.92, pierce: true, target: 'all', style: 'cast', wind: 1.4, rec: 0.7, hits: [0.5], say: 'Every rival, through Guard', text: 'One line that never stops. It crosses the field until there is no free space, and goes through Guard and shields.' },
  },
  noor: {
    name: 'Noor', world: 'prism', role: 'Control', hp: 1500, atk: 107, line: 'One line. She does not cross things out.',
    quick:  { name: 'Ink on iron', cost: 1, power: 1.18, target: 'one', style: 'melee', wind: 0.50, rec: 0.64, hits: [0.48], say: 'Fast hit', text: 'A single stroke of the Nib, still wet.' },
    strong: { name: 'Between the lines', cost: 3, power: 0.6, target: 'one', style: 'melee', wind: 1.45, rec: 0.95, hits: [0.62], do: [{ k: 'mod', m: 'late', v: 1.8, t: 1, to: 'target' }], say: 'Small hit now, big one when the turn ends', text: 'She walks past, and there is only a thin line. The rest of the cut arrives when the turn ends. Guard does not help against that part.' },
    skill:  { name: 'Bare hand', cost: 1, uses: 3, target: 'self', style: 'support', wind: 0.95, rec: 0.8, do: [{ k: 'mod', m: 'parry', v: 1.2, t: 1, to: 'self' }, { k: 'mod', m: 'taunt', v: 1, t: 1, to: 'self' }], say: 'Catches the first attack, strikes back', text: 'She draws single attacks this turn, stops the first one with her open hand and answers it with a stroke of her own.' },
    sky:    { name: 'One stroke', power: 4.9, pierce: true, target: 'one', hits: [0], text: 'The whole field turns to paper, and she draws one line on it. Guard and shields do not help.' },
    skill2: { name: 'Underlined', cost: 1, uses: 3, target: 'all', style: 'cast', wind: 0.95, rec: 0.8, hits: [0.40], do: [{ k: 'setoff', to: 'foes' }], say: 'Sets off a mark on every rival', text: 'She draws a line under everybody. One mark on each rival goes off, whoever left it there. A rival without a mark is left Dazzled.' },
  },
};
/* Rafferty's wheel: six results, each as likely as the next */
const SPINS = [
  { name: 'Fair wind',    icon: 'atkup',   say: 'The team hits 30% harder', foe: 'The rivals hit 30% harder', do: [{ k: 'mod', m: 'atk', v: 0.3, t: 3, to: 'team' }] },
  { name: 'Safe harbour', icon: 'regen',   say: 'The team is healed', foe: 'The rivals are healed', do: [{ k: 'heal', v: 0.2, to: 'team' }] },
  { name: 'High tide',    icon: 'haste',   say: '3 more energy next turn', foe: '3 more energy for the rivals', do: [{ k: 'energy', v: 3 }] },
  { name: 'Breakwater',   icon: 'shield',  say: 'Shields for the team', foe: 'Shields for the rivals', do: [{ k: 'shield', v: 0.16, t: 2, to: 'team' }] },
  { name: 'Thick fog',    icon: 'atkdown', say: 'Rivals hit 30% softer', foe: 'Your team hits 30% softer', do: [{ k: 'mod', m: 'atk', v: -0.3, t: 2, to: 'foes' }] },
  { name: 'Becalmed',     icon: 'calm',    say: 'Nothing, but the spin is not used up', foe: 'Nothing at all', do: [], back: true },
];
/* harm that comes at the end of a turn; its size is worked out when it is laid */
const SLOW = { burn: 1, poison: 1, bomb: 1, late: 1, due: 2, clear: 2 }; // 2: harmful as well, but the number is a share and not a size
/* the ram's own blow, after a teammate's */
const RAM = { key: 'ram', name: 'Butt', target: 'one', power: 0.22, hits: [0], text: 'The willow ram joins in.' };

/* how long a big ability holds on to its target before the damage lands, in seconds */
const GRIP = {
  strong: { brannoch: 1.0, isaura: 0.95, pip: 0.8, maren: 0.95, osric: 1.05, sionna: 0.8, rafferty: 0.6, yew: 0.85, lumi: 1.0, hesper: 1.0, reed: 0.75, kit: 0.7, juno: 0.95, dray: 1.05, tara: 0.8, hasp: 1.05, saffi: 0.9, jasper: 1.05, nerys: 0.95, isbrand: 0.95, tatter: 0.9, bryony: 0.95, cairn: 0.95, ione: 0.85, tabor: 1.0, tamsin: 1.25, orin: 0.95, gaoler: 1.05, samay: 1.05, hedda: 1.0, tavi: 1.0, caspar: 0.8, kiran: 1.0, lode: 1.1, noor: 1.0, rook: 0.95, liana: 1.0, ottilie: 1.1, aeshna: 1.05, ambrose: 1.1, marisol: 1.05 },
  skill: { brannoch: 0.75, isaura: 0.7, pip: 0.8, odile: 0.8, maren: 0.95, osric: 0.8, sionna: 0.65, yew: 0.8, lumi: 0.95, hesper: 0.8, reed: 0.7, kit: 0.75, juno: 0.8, dray: 0.85, tara: 0.75, hasp: 0.9, saffi: 0.7, jasper: 0.9, nerys: 0.9, isbrand: 0.95, tatter: 0.85, bryony: 0.85, cairn: 0.85, ione: 0.85, tamsin: 0.8, orin: 1.0, gaoler: 0.95, samay: 1.0, hedda: 1.0, tavi: 0.95, caspar: 0.9, kiran: 0.95, lode: 1.1, noor: 0.95, rook: 0.95, liana: 1.0, ottilie: 0.95, aeshna: 0.95, ambrose: 1.0, marisol: 1.0 },
};
const ROSTER = Object.keys(FIGHTERS);
for (const id of ROSTER) {
  FIGHTERS[id].id = id;
  const f = FIGHTERS[id]; f.second = f.strong2 ? 'strong2' : 'skill2'; f.slot = f.second.slice(0, -1); for (const k of ['quick', 'strong', 'skill', 'sky']) f[k].key = k; Object.assign(f[f.second], { key: f.slot, form: f.second });
  for (const k in GRIP) if (GRIP[k][id]) FIGHTERS[id][k].hold = +(GRIP[k][id] * 0.78).toFixed(2); { const m = f[f.second]; m.hold = m.hits && m.hits.length > 2 ? 0.55 : f.slot === 'strong' ? 0.78 : 0.72; }
  FIGHTERS[id].quick.hold = 0.36; // the small ones hold on as well, for a moment
  for (const k of ['quick', 'strong', 'skill', f.second]) FIGHTERS[id][k].wind = +(FIGHTERS[id][k].wind * (k === 'quick' ? 1.36 : 0.84)).toFixed(2); // time to see who moves, and what is coming
  for (const k of ['quick', 'strong', 'skill', f.second]) if (FIGHTERS[id][k].hits) FIGHTERS[id][k].hits = FIGHTERS[id][k].hits.map(h => +(h * (k === 'quick' && FIGHTERS[id].quick.style === 'shot' ? 1.4 : 1.2) + (FIGHTERS[id][k].style === 'melee' && !FIGHTERS[id][k].leap ? 0.10 : 0)).toFixed(2)); // and what runs or flies can be followed on its way
}

/* Rounds. A round with a home sky starts under that sky and returns to
   it whenever a Skybreak wears off. */
const midName = f => f.name.replace(/^The /, 'the '); // a name in the middle of a sentence
const NEWCOMERS = ['liana', 'ottilie', 'aeshna', 'ambrose', 'marisol']; // marked as new until they have been picked once

const ROUNDS = [ // energy: what the rivals share each turn; sun: how fast it fills for them; loose: how often they miss their best move; wary: how readily they guard once they have been hit hard; star: the third star
  { name: 'The glassworks',  home: 'kiln',  rivals: ['pip', 'brannoch', 'isaura'],  hp: 1.4,  atk: 1.4,  energy: 4, sun: 0.5,  loose: 1.2,  wary: 2, star: { k: 'weak', n: 3, text: 'Hit a weakness 3 times' } },
  { name: 'Low harbour',     home: 'tide',  rivals: ['maren', 'osric', 'sionna'],   hp: 1.52, atk: 1.6, energy: 6, sun: 0.55, loose: 0.7,  wary: 2, star: { k: 'taps', n: 4, text: 'Make 4 exact taps' } },
  { name: 'Lantern orchard', home: 'grove', rivals: ['hesper', 'lumi', 'yew'],      hp: 1.3, atk: 1.44,  energy: 6, sun: 0.6,  loose: 0.5,  wary: 2, star: { k: 'interrupts', n: 1, text: 'Stop a Skybreak' } },
  { name: 'Signal yard',     home: 'storm', rivals: ['juno', 'dray', 'kit'],        hp: 1.36,  atk: 1.54, energy: 6, sun: 0.65, loose: 0.6,  wary: 2, star: { k: 'noons', n: 1, text: 'Strike together at High noon' } },
  { name: 'Crosswinds',      home: null,    rivals: ['tara', 'rafferty', 'yew'],    hp: 1.6,  atk: 1.48, energy: 6, sun: 0.65, loose: 0.45, wary: 2, star: { k: 'reacts', n: 4, text: 'Set off 4 marks' } },
  { name: 'The open sky',    home: null,    rivals: ['odile', 'reed', 'juno'],      hp: 1.34, atk: 1.44, energy: 6, sun: 0.75, loose: 0.35, wary: 2, star: { k: 'fast', n: 7, text: 'Win in 7 turns' } },
  { name: 'Festival row',    home: 'kiln',  rivals: ['saffi', 'hasp', 'jasper'],    hp: 1.72,  atk: 1.72,  energy: 6, sun: 0.7,  loose: 0.4,  wary: 2, star: { k: 'blocks', n: 4, text: 'Soften 4 of their hits exactly' } },
  { name: 'The frozen quay', home: 'tide',  rivals: ['nerys', 'isbrand', 'maren'],  hp: 1.7, atk: 1.8, energy: 6, sun: 0.7,  loose: 0.35, wary: 2, star: { k: 'weak', n: 5, text: 'Hit a weakness 5 times' } },
  { name: 'Harvest fair',    home: 'grove', rivals: ['bryony', 'tatter', 'cairn'],  hp: 1.44,  atk: 1.44,  energy: 6, sun: 0.75, loose: 0.3,  wary: 2, star: { k: 'interrupts', n: 1, text: 'Stop a Skybreak' } },
  { name: 'Marching weather', home: 'storm', rivals: ['tabor', 'dray', 'ione'],     hp: 1.8, atk: 1.8, energy: 6, sun: 0.8,  loose: 0.25, wary: 2, star: { k: 'fast', n: 7, text: 'Win in 7 turns' } },
  /* open to everybody from the start. boss: the one in that place has more of everything than the round gives */
  { name: 'Two strangers',   home: null,    rivals: ['orin', 'tamsin', 'nerys'],    hp: 1.77, atk: 1.77, energy: 6, sun: 0.75, loose: 0.35, wary: 2, open: true, star: { k: 'blocks', n: 4, text: 'Soften 4 of their hits exactly' } },
  { name: 'The gaol',        home: 'dusk',  rivals: ['hasp', 'gaoler', 'jasper'],   hp: 1.5, atk: 1.7, energy: 6, sun: 0.8,  loose: 0.25, wary: 2, open: true, boss: { at: 1, hp: 1.5, atk: 1.1 }, star: { k: 'interrupts', n: 1, text: 'Stop a Skybreak' } },
  { name: 'Off the map',     home: 'gale',  rivals: ['tavi', 'hedda', 'caspar'],    hp: 1.62, atk: 1.70, energy: 6, sun: 0.8,  loose: 0.25, wary: 2, open: true, star: { k: 'weak', n: 5, text: 'Hit a weakness 5 times' } },
  { name: 'A quarter to night', home: 'dusk', rivals: ['hesper', 'samay', 'orin'], hp: 1.8, atk: 1.95, energy: 6, sun: 0.8,  loose: 0.25, wary: 2, open: true, boss: { at: 1, hp: 1.45, atk: 1.1 }, star: { k: 'taps', n: 5, text: 'Make 5 exact taps' } },
  { name: 'The night shift', home: null,    rivals: ['kiran', 'noor', 'rook'],      hp: 1.62, atk: 1.72, energy: 6, sun: 0.8,  loose: 0.25, wary: 2, open: true, star: { k: 'reacts', n: 5, text: 'Set off 5 marks' } },
  { name: 'Fourteen weights', home: 'stone', rivals: ['odile', 'lode', 'hasp'],     hp: 1.36, atk: 1.42, energy: 6, sun: 0.8,  loose: 0.25, wary: 2, open: true, boss: { at: 1, hp: 1.38, atk: 1.08 }, star: { k: 'interrupts', n: 1, text: 'Stop a Skybreak' } },
  { name: 'Under one roof',  home: null,    rivals: ['ottilie', 'ambrose', 'liana'], hp: 1.31, atk: 1.86, energy: 6, sun: 0.8,  loose: 0.25, wary: 2, open: true, boss: { at: 1, hp: 1.30, atk: 1.06 }, star: { k: 'reacts', n: 5, text: 'Set off 5 marks' } },
  { name: 'Hot glass',       home: 'kiln',  rivals: ['aeshna', 'marisol', 'caspar'], hp: 1.82, atk: 1.94, energy: 6, sun: 0.8,  loose: 0.25, wary: 2, open: true, star: { k: 'weak', n: 5, text: 'Hit a weakness 5 times' } },
];
const FREE = { name: 'Even match', home: null, rivals: null, hp: 1.3, atk: 1.3, energy: 6, sun: 0.75, loose: 0.45, wary: 2 };

/* Every fighter is open from the start. */
const START = ROSTER;
const earned = (n, r, b) => { const s = b.stats, k = r.star.k, v = k === 'taps' || k === 'blocks' ? (b.tapping ? (k === 'taps' ? s.best : 0) + s.blocks : r.star.n) /* with timed taps switched off, winning is enough */ : k === 'fast' ? (b.turn <= r.star.n ? r.star.n : 0) : s[k]; return [true, s.fallen === 0, v >= r.star.n]; }; // the three stars of a round that has been won

/* The climb: floor after floor with the same three fighters. Their health carries over, and every floor won brings one boon. */
const CLIMB = {
  opens: 3, rest: 0.22, up: 0.4, // rounds to win before it opens; health back after a floor; health of a fighter who fell
  floor(f, rivals) { const q = f - 1; return { name: 'Floor ' + f, home: null, rivals, climb: f, hp: +(0.86 + 0.085 * q + 0.0045 * q * q).toFixed(3), atk: +(0.9 + 0.08 * q + 0.004 * q * q).toFixed(3), energy: f < 3 ? 4 : f < 6 ? 5 : f < 14 ? 6 : 7, sun: Math.min(1.1, 0.45 + 0.035 * q), loose: Math.max(0.2, 1.1 - 0.08 * q), wary: 1.4 + 0.08 * q }; },
};
const BOONS = {
  edge:     { name: 'Sharp edge',    icon: 'atkup',  text: 'Strong moves hit 16% harder.' },
  hands:    { name: 'Quick hands',   icon: 'haste',  text: 'Light moves hit 32% harder.' },
  skin:     { name: 'Thick skin',    icon: 'shield', text: 'Your team takes 9% less damage.' },
  stout:    { name: 'Big lungs',     icon: 'regen',  text: 'Your team has 12% more health.' },
  breath:   { name: 'Deep breath',   icon: 'haste',  text: '1 more energy every turn.', max: 2 },
  early:    { name: 'Early sun',     icon: 'sun',    text: 'Every floor starts with a third of the sun.', max: 2 },
  second:   { name: 'Safe hands',    icon: 'shield', text: 'Guarding also heals 7%.' },
  memory:   { name: 'Long memory',   icon: 'crack',  text: 'Marks last a turn longer and hit 35% harder when set off.' },
  tricks:   { name: 'New tricks',    icon: 'atkup',  text: 'Repeating a move costs it only half as much.', max: 2 },
  eye:      { name: 'Keen eye',      icon: 'atkup',  text: 'Exact taps are easier and hit 12% harder.', max: 2 },
  nerve:    { name: 'Weak spot',     icon: 'crack',  text: 'Hits on a weakness do 12% more.' },
  blaze:    { name: 'Bright sun',    icon: 'sun',    text: 'Skybreaks and High noon hit 20% harder.' },
  comeback: { name: 'For the fallen', icon: 'regen', text: 'When a fighter falls, the others heal 15%.' },
  medic:    { name: 'Field medic',   icon: 'regen',  text: 'Your team heals 12% more after every floor.' },
  kiln:     { name: 'Kiln heart',  icon: 'atkup',  text: 'Your Kiln fighters hit 14% harder.', world: 'kiln' },
  dusk:     { name: 'Dusk heart',  icon: 'atkup',  text: 'Your Dusk fighters hit 14% harder.', world: 'dusk' },
  grove:    { name: 'Grove heart', icon: 'atkup',  text: 'Your Grove fighters hit 14% harder.', world: 'grove' },
  stone:    { name: 'Stone heart', icon: 'atkup',  text: 'Your Stone fighters hit 14% harder.', world: 'stone' },
  storm:    { name: 'Storm heart', icon: 'atkup',  text: 'Your Storm fighters hit 14% harder.', world: 'storm' },
  gale:     { name: 'Gale heart',  icon: 'atkup',  text: 'Your Gale fighters hit 14% harder.', world: 'gale' },
  tide:     { name: 'Tide heart',  icon: 'atkup',  text: 'Your Tide fighters hit 14% harder.', world: 'tide' },
  prism:    { name: 'Prism heart', icon: 'atkup',  text: 'Your Prism fighters hit 14% harder.', world: 'prism' },
  nap:      { name: 'Long rest',     icon: 'regen',  text: 'Everyone heals 45% right now.', now: true, max: 99 },
};
/* three different boons that make sense for this team */
const offer = (team, boons, rng = Math.random) => { const L = Object.keys(BOONS).filter(k => { const b = BOONS[k]; return (boons[k] || 0) < (b.max || 3) && (!b.world || team.some(id => FIGHTERS[id].world === b.world)); }), out = []; while (out.length < 3 && L.length) out.push(L.splice(Math.floor(rng() * L.length), 1)[0]); return out; };

if (typeof module !== 'undefined') module.exports = { WORLDS, WORLD_IDS, WHY, MARKS, FIGHTERS, ROSTER, ROUNDS, FREE, SPINS, RAM, SLOW, START, CLIMB, BOONS };
