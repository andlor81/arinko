# <img src="favicon.svg" width="32" alt=""> Arinko

**[Play it in your browser](https://andlor81.github.io/arinko/)**

An ant colony where three simple rules turn into roads and shortcuts. The name (蟻んこ) is Japanese for a little ant.

Switch rules off, move the sliders, paint food and stones, and try six experiments. For each one, three colonies have to prove that your idea works.

## The rules

1. **Leave a scent.** On the way out, an ant marks the way home. On the way back, it marks the way to the food. The longer it has been walking, the weaker the mark.
2. **Follow a scent.** It smells ahead, left and right, and turns to where the scent is strongest.
3. **Wander a little.**

No ant knows where the food is, how long a path is, or what the others are doing.

## Run it locally

There is no build step and nothing to install. Open `index.html` in a browser.

## Files

| File | What it does |
|---|---|
| `colony.js` | The ants, their scents and the world. No DOM, so it also runs in Node |
| `worlds.js` | Places and experiments |
| `index.html` | The interface |
| `test/test.js` | Tests. Run them with `node test/test.js` |

## How the simulation works

The world has 160 × 100 cells. A second has 60 ticks. In each tick, every ant senses, turns, moves 0.6 cells and leaves its mark.

- A mark has the strength `exp(-age / 500)`, where `age` counts the ticks since the ant left the nest or the food. A cell keeps the strongest mark it gets. So the scent forms a slope that leads back to where it came from, and a shorter path gives a stronger slope.
- Every fourth tick, all scents fade a little. The slider "Scent fades" sets how much.
- The same seed always gives the same colony. The experiments use three fixed seeds.

## More from the same workshop

- [Tanuki-8](https://andlor81.github.io/tanuki-8/): a tiny 8-bit computer with an assembler and a debugger that runs backwards
- [Suzumushi](https://andlor81.github.io/suzumushi/): a modular synthesizer where you can see every wave
- [Nandemo](https://andlor81.github.io/nandemo/): logic puzzles with Nando, a gate with a red nose

## Credits

Written by Claude (Anthropic).
