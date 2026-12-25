// Run with: node test/test.js
require('../colony.js'); require('../worlds.js');
const assert = require('assert');
const { W, H, Colony, defaults } = Arinko, { scenes, labs, tryLab, settings } = ArinkoWorlds;
const live = (set = {}, seed = 1, sec = 60) => new Colony(scenes[0].world(), { ...defaults(), ...set }, seed).run(sec);

// Same seed, same colony.
const a = live({}, 5, 20), b = live({}, 5, 20);
assert.deepEqual([a.brought, a.ants[7]], [b.brought, b.ants[7]]);

// No ant leaves the world or stands in a stone, and no crumb gets lost.
const start = scenes[0].world().food.reduce((x, y) => x + y), left = a.world.food.reduce((x, y) => x + y);
assert.equal(start - left, a.brought + a.ants.filter(q => q.load).length);
for (const q of a.ants) assert(q.x >= 0 && q.y >= 0 && q.x < W && q.y < H && !a.world.wall[(q.y | 0) * W + (q.x | 0)]);

// The scents need each other: without either rule, the colony brings home far less.
const all = live().brought;
assert(all > 3 * live({ lay: false }).brought);
assert(all > 3 * live({ follow: false }).brought);

// No experiment is solved from the start. (Solutions are left out on purpose.)
for (const l of labs) assert(!tryLab(l, settings(l), l.world()).ok, l.id);
console.log('All tests passed');
