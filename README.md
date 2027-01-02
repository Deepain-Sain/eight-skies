# Eight Skies

A 3v3 battle game that runs in the browser: forty-two fighters from eight worlds, a story about the day the sun stood still, and a short film for everybody who arrives.

### [Play it now](https://deepain-sain.github.io/eight-skies/)

Nothing to install, and no account needed. It works on a computer and on a phone, in any browser with WebGL 2.

[![Eight fighters, one from each world, on the stone sundial above the clouds](docs/share.jpg)](https://deepain-sain.github.io/eight-skies/)

## How a fight works

1. **The rivals show their plan.** Labels at the top say who does what, and to whom.
2. **You pick one move for each of your three fighters.** They share 6 energy, and the damage is written on every card.
3. **The moves play one at a time,** yours first, each with the time it needs to be seen.

No two of the forty-two stand, arrive, strike, win or fall in the same way. One comes down on a crescent moon, one is let in by a giant key, one slides in on five lines of music. When three of them strike together at high noon, it is made of whatever those three can do.

Each world beats the next two on the wheel: Kiln, Dusk, Grove, Stone, Storm, Gale, Tide, Prism. The move somebody used last turn is only half as strong, so it pays to mix them. When the sun is full, one fighter can end things with a finisher.

| | |
|---|---|
| ![Picking a move](pictures/fight.jpg) | ![A finisher: hot glass closes round all three rivals](pictures/finisher.jpg) |
| ![The Agents section](pictures/agents.jpg) | ![The great dial of the story](pictures/story.jpg) |

## What there is to do

- **Play with friends:** up to three together against the computer, or up to six against each other. Add a friend once by their code, and from then on one tap invites them. Anybody else joins with a link or the code of the party. They can be anywhere in the world.
- **Story:** 68 fights in 17 chapters, by day, by night, and in a glasshouse in the snow. They bring what your fighters need to get stronger and to learn a second move.
- **Single fights:** 18 rounds, and an endless climb after them.
- **Agents:** where everybody comes from, what they are good and bad at, and every move to watch.
- **Tutorial:** one short fight with a coach. Start there.

Under Settings, bright flashes can be softened, the camera kept steady and the effects made lighter. Your progress is kept on your own device. The game sends nothing anywhere, unless you play with friends or sign in. [How your data is handled](https://deepain-sain.github.io/eight-skies/privacy.html)

## Playing with friends, and what travels

The game has no server of its own. A party meets at public relays that volunteers run for everybody ([Nostr](https://nostr.com), and as a second choice public MQTT brokers). Every message goes through several of them at once, so it does not matter if one of them is away.

What travels is small: the names you give yourselves, the fighters, and what was picked in every turn. It is locked with a key made from the code of the party (AES-GCM), so only those who have the code can read it. Every browser works out the same fight by itself from these picks. Nobody has to be reachable from outside, so it also works in schools, hotels and mobile networks, as long as the relays are not blocked there.

Whoever has started the party keeps the list. If a page is closed or the connection is gone, the computer plays on for that person until they are back with the same link.

Friends find each other at the same relays. Everybody has a key that is made on their device; the friend code comes out of its public half. Two friends leave each other one small locked note, which only the two of them can open: that they want to be friends, and, for a quarter of an hour, an invitation. So nobody has to be there at the same moment to add somebody, and the list comes back on a new device for whoever still has their key. While the game is open, a small locked sign goes out once a minute, so that friends see who is here.

Relays come and go. The list stands at the top of `src/wire.js`.

## Signing in

Nobody has to. Whoever signs in with Google keeps their progress and their friends on every device. It goes straight from the page to a Firebase project, without a library: `src/cloud.js` says how, and how the progress of two devices becomes one. Which project it is stands in `docs/online.json`. As long as nothing stands there, the game does not show any of it. How to set it up: [app/README.md](app/README.md#signing-in-with-google).

## The app

`app/` makes an app for Android and for the iPhone out of the same page. GitHub builds both. What it takes to bring them into the stores: [app/README.md](app/README.md).

## How it stays smooth

A picture has about twelve thousandths of a second. What takes longer than that is kept away from the pictures:

- Fighters are unpacked on a second thread (`src/unpack.js`), and while a fight is on nothing new is loaded at all.
- Everything the moves are drawn with is made before the fight, one piece with every picture that leaves the time for it. `src/brushes.js` says what each fighter needs.
- The graphics card gets its programs one at a time and is only asked about them when it is done. What is not ready yet is left out of the picture instead of being waited for.
- When a new turn begins, labels, cards and bars follow each other over a few pictures.
- On a fast display every second or third step is drawn, so that the steps are even.
- Nine fighters at a time keep their pictures on the graphics card: everybody who stands in the arena, and the last ones seen. Nobody is drawn before their pictures are there.
- The picture is as fine as the graphics card can manage, on a phone with up to 2.6 points for every point of the page. Only when the card's own clock shows that it is too slow, the picture gets a little less fine, one small step after the other, and it comes back by itself when there is room again. Smoke, shading and shadows go last.

## Run it on your own computer

You need [Node.js](https://nodejs.org) 18 or newer. There is nothing else to install.

```
npm start        # then open http://localhost:8080
```

To change something, edit the files in `src/`, then:

```
npm run build    # puts src/ together into docs/index.html
npm test         # checks the page and the rules
```

| Where | What |
|---|---|
| `src/` | The game: plain JavaScript, no framework. Every file says at the top what it is for |
| `src/data.js` | Fighters, moves and rounds. Everything about balance is here |
| `src/logic.js` | The battle itself, without drawing or sound, so it can also be run on its own |
| `src/tale.js` | The story: chapters, fights and what is said |
| `src/entrances.js`, `src/entrances_b.js` | How everybody arrives, one small scene each |
| `src/real.js` | What they arrive with: clay, brass, stone, wood, cloth, leaves and glass |
| `src/unpack.js` | Turns the files of a fighter into something the graphics card can draw, on a thread of its own |
| `src/joints.js` | The skeletons, with only what this game needs of them |
| `src/brushes.js` | How many brushes of each kind every fighter's moves need at once. Written by `tools/brushes.mjs` |
| `src/pals.js` | Friends: their keys, their notes, and who is here. No screens in it |
| `src/cloud.js` | Progress that comes along: signing in, and two states that become one. No screens in it |
| `src/door.js` | Signing in where a second window cannot answer, as on iPhones: the page itself goes to Google and comes back |
| `src/party.js` | A party: who is there, who plays whom, and the notes of a fight. No screens in it |
| `src/wire.js` | The lines to the relays, and the lock on every message |
| `docs/` | The website, exactly as it is online |
| `app/` | The app for Android and iPhone, made from the website |
| `test/iphone/` | Signs in on two made-up iPhones, in the browser and from the Home Screen. GitHub runs it |
| `docs/a/` | Models, motions and pictures, ready to use |
| `tools/` | Build, tests, and `skill.cjs` and `tale.cjs`, which play hundreds of fights to check the balance. After new or changed moves, `brushes.mjs` brings the list of brushes up to date. It is the only one that needs something installed: see its first lines |

## Credits

The 3D library is [three.js](https://threejs.org). Some base bodies and motions come from other people who share them freely. [CREDITS.md](CREDITS.md) has all names and licences.

The game itself has no licence for reuse yet. You are welcome to play it and to read the code. Please ask before you use parts of it somewhere else.
