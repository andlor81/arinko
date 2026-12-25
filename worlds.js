// Places to watch, and experiments with a goal.
(function (root) {
const { World, Colony, defaults, W } = root.Arinko;
const make = fn => () => { const w = new World(); fn(w); return w; };

const meadow = make(w => { w.nest = [62, 56]; w.paint(136, 22, 6, 'food'); w.paint(24, 20, 5, 'food'); w.paint(122, 84, 5, 'food'); w.paint(100, 40, 4, 'wall'); w.paint(94, 76, 5, 'wall'); w.paint(36, 40, 5, 'wall'); w.paint(74, 24, 4, 'wall'); });
const bridge = make(w => { // a block of rock with a short and a long tunnel
  w.nest = [18, 50]; w.box(50, 0, 60, 100);
  w.box(50, 44, 12, 12, 0); w.box(98, 44, 12, 12, 0);
  w.box(58, 38, 44, 6, 0); w.box(56, 38, 6, 14, 0); w.box(98, 38, 6, 14, 0);
  w.box(56, 48, 6, 46, 0); w.box(98, 48, 6, 46, 0); w.box(56, 88, 48, 6, 0); w.paint(142, 50, 9, 'food');
});
const door = make(w => { w.nest = [24, 50]; w.box(78, 0, 5, 100); w.box(78, 30, 5, 14, 0); w.paint(134, 50, 8, 'food'); });
const island = make(w => { w.nest = [22, 80]; w.paint(136, 18, 5, 'food'); });
const maze = make(w => { w.nest = [14, 14]; w.box(32, 0, 4, 76); w.box(64, 24, 4, 76); w.box(96, 0, 4, 76); w.box(128, 24, 4, 76); w.paint(148, 86, 7, 'food'); });

const scenes = [
  { id: 'meadow', name: 'Meadow', world: meadow, text: 'Three places with food and a few stones. Watch how wandering turns into roads.' },
  { id: 'tunnels', name: 'Two tunnels', world: bridge, text: 'Both tunnels lead to the food, but one is much longer. No ant can compare them.', set: { fade: 5, wander: 12 } },
  { id: 'empty', name: 'Empty field', world: make(w => { w.nest = [80, 50]; }), text: 'Only a nest. Paint food and stones yourself.' },
];

const tunnel = a => a.load && a.x > 66 && a.x < 94 ? (a.y < 60 ? 1 : 2) : 0;
// goal(c) gets a finished colony and returns [reached?, what happened].
const crumbs = (c, n, from = 0) => { const got = c.log.filter(e => e[0] >= from * 60).length; return [got >= n, `${got} of ${n} crumbs`]; };
const labs = [
  { id: 'e1', name: 'The forgotten rule', seconds: 60, world: meadow, set: { follow: false }, lock: ['ants', 'reach'],
    brief: 'These ants find food, but only by luck. Get 400 crumbs into the nest within 60 seconds.',
    hint: 'Compare the three rules at the top. What good is a scent that nobody smells?', goal: c => crumbs(c, 400) },
  { id: 'e2', name: 'Closing time', seconds: 120, world: door, set: { fade: 0 }, lock: ['ants'],
    brief: 'After 60 seconds, a stone closes the gap in the wall and a new gap opens further down. Get 600 more crumbs home in the minute after that.',
    hint: 'The old road still smells wonderful, but it ends at a stone. Never forgetting is bad, but forgetting too fast is bad as well.',
    event: c => { if (c.time === 3600) { c.world.box(78, 30, 5, 14); c.world.box(78, 56, 5, 16, 0); } }, goal: c => crumbs(c, 600, 60) },
  { id: 'e3', name: 'The short way', seconds: 120, world: bridge, set: { fade: 60, wander: 60 }, lock: ['ants', 'reach'], gate: tunnel,
    brief: 'Get 300 crumbs home in two minutes, with at least 85% of them through the short tunnel at the end.',
    hint: 'A road needs time to grow. What destroys it before it is finished?',
    goal: c => { const l = c.log.filter(e => e[0] > 3600 && e[1]), s = l.filter(e => e[1] === 1).length / (l.length || 1), [ok, t] = crumbs(c, 300); return [ok && s >= 0.85, `${t}, ${Math.round(s * 100)}% through the short tunnel`]; } },
  { id: 'e4', name: 'Small family', seconds: 120, world: meadow, set: { ants: 40 }, lock: ['ants'],
    brief: 'Only 40 ants live here. Get 1,200 crumbs home in two minutes.',
    hint: 'With so few ants, a road fades before the next one walks on it.', goal: c => crumbs(c, 1200) },
  { id: 'e5', name: 'Zigzag', seconds: 150, world: maze, set: {}, lock: ['ants'],
    brief: 'Four walls stand between the nest and the food. Get 700 crumbs home in two and a half minutes.',
    hint: 'A long nose is useful in a meadow, but it can\'t smell around corners.', goal: c => crumbs(c, 700) },
  { id: 'e6', name: 'Stonemason', seconds: 60, world: island, set: { ants: 120, wander: 45, fade: 45 }, lock: ['ants', 'fade', 'wander', 'reach', 'lay', 'follow', 'roam'], stones: true,
    brief: 'You can\'t change the ants this time, only their world. Place stones so that they bring 80 crumbs home within 60 seconds.',
    hint: 'Ants that search everywhere find nothing. What if there were less "everywhere"?', goal: c => crumbs(c, 80) },
];

// Three colonies try it with different luck. Two of them have to succeed.
function tryLab(lab, set, world, seeds = [11, 222, 3333]) {
  const runs = seeds.map(s => {
    const c = new Colony(world.clone(), { ...set }, s); c.gate = lab.gate;
    for (let t = 0; t < lab.seconds * 60; t++) { if (lab.event) lab.event(c); c.tick(); }
    return lab.goal(c);
  });
  return { ok: runs.filter(r => r[0]).length >= 2, runs };
}
const settings = x => ({ ...defaults(), ...(x.set || {}) });
root.ArinkoWorlds = { scenes, labs, tryLab, settings };
})(globalThis);
