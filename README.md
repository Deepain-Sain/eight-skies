# Eight Skies

A 3v3 battle game that runs in the browser: forty-two fighters from eight worlds, a story about the day the sun stood still, and a short film for everybody who arrives.

### [Play it now](https://deepain-sain.github.io/eight-skies/)

Nothing to install, no account. It works on a computer and on a phone, in any browser with WebGL 2.

[![Eight fighters, one from each world, on the stone sundial above the clouds](docs/share.jpg)](https://deepain-sain.github.io/eight-skies/)

## How a fight works

1. **The rivals show their plan.** Labels at the top say who does what, and to whom.
2. **You pick one move for each of your three fighters.** They share 6 energy, and the damage is written on every card.
3. **The moves play one at a time,** yours first. Tap as the ring closes, and your hits get stronger and theirs softer.

No two of the forty-two stand, arrive, strike, win or fall in the same way. One comes down on a crescent moon, one has a door for everything, one marches in on his own drums. When three of them strike together at high noon, it is made of whatever those three can do.

Each world beats the next two on the wheel: Kiln, Dusk, Grove, Stone, Storm, Gale, Tide, Prism. The move somebody used last turn is only half as strong, so it pays to mix them. When the sun is full, one fighter can end things with a finisher.

| | |
|---|---|
| ![Picking a move](pictures/fight.jpg) | ![A finisher: hot glass closes round all three rivals](pictures/finisher.jpg) |
| ![The Agents section](pictures/agents.jpg) | ![The great dial of the story](pictures/story.jpg) |

## What there is to do

- **Story:** 68 fights in 17 chapters, by day, by night, and in a glasshouse in the snow. They bring what your fighters need to get stronger and to learn a second move.
- **Single fights:** 18 rounds, and an endless climb after them.
- **Agents:** where everybody comes from, what they are good and bad at, and every move to watch.
- **Tutorial:** one short fight with a coach. Start there.

Under Settings, bright flashes can be softened, the camera kept steady and the effects made lighter. Your progress is kept in your own browser, and the game sends nothing anywhere.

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
| `docs/` | The website, exactly as it is online |
| `docs/a/` | Models, motions and pictures, ready to use |
| `tools/` | Build, tests, and `skill.cjs` and `tale.cjs`, which play hundreds of fights to check the balance |

## Credits

The 3D library is [three.js](https://threejs.org). Some base bodies and motions come from other people who share them freely. [CREDITS.md](CREDITS.md) has all names and licences.

The game itself has no licence for reuse yet. You are welcome to play it and to read the code. Please ask before you use parts of it somewhere else.
