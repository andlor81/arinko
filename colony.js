// Arinko: the ants and their world. No DOM in here, so it also runs in Node.
//
// Every ant follows three rules, and nothing else:
//   1. Leave a scent. On the way out it marks the way home, on the way back the way to the food.
//      The longer ago it left the nest (or the food), the weaker the mark.
//   2. Follow a scent. Smell ahead, left and right, and turn to where it is strongest.
//   3. Wander a little.
// No ant knows where the food is, how long a path is, or what the others are doing.
(function (root) {
const W = 160, H = 100, NEST = 5;

const KNOBS = [ // key, label, min, max, start, what it does
  ['ants', 'Ants', 10, 600, 250, 'How many ants live in the nest'],
  ['fade', 'Scent fades', 0, 100, 20, 'How fast old scent disappears. 0 means never'],
  ['wander', 'Wandering', 0, 100, 25, 'How much an ant strays from its course'],
  ['reach', 'Nose', 1, 15, 5, 'How far ahead an ant can smell, in cells'],
];
const RULES = [['lay', 'Leave a scent'], ['follow', 'Follow a scent'], ['roam', 'Wander a little']];
const defaults = () => ({ ...Object.fromEntries(KNOBS.map(k => [k[0], k[4]])), lay: true, follow: true, roam: true });

class World {
  constructor() { this.wall = new Uint8Array(W * H); this.food = new Uint8Array(W * H); this.nest = [80, 50]; }
  // Paints a round spot. what: 'wall', 'food' or 'clear'.
  paint(x, y, r, what) {
    for (let j = Math.max(0, Math.floor(y - r)); j <= Math.min(H - 1, y + r); j++) for (let i = Math.max(0, Math.floor(x - r)); i <= Math.min(W - 1, x + r); i++) {
      if (Math.hypot(i - x, j - y) > r || Math.hypot(i - this.nest[0], j - this.nest[1]) <= NEST + 1) continue;
      const c = j * W + i; this.wall[c] = what === 'wall' ? 1 : 0; this.food[c] = what === 'food' ? 40 : 0;
    }
  }
  box(x, y, w, h, on = 1) { for (let j = y; j < y + h; j++) for (let i = x; i < x + w; i++) if (i >= 0 && j >= 0 && i < W && j < H) this.wall[j * W + i] = on; }
  clone() { const w = new World(); w.wall = this.wall.slice(); w.food = this.food.slice(); w.nest = [...this.nest]; return w; }
}

class Colony {
  constructor(world, set, seed = 1) {
    this.world = world; this.set = set; this.seed = seed | 1;
    this.home = new Float32Array(W * H); this.trail = new Float32Array(W * H); this.tmp = new Float32Array(W * H);
    this.ants = []; this.time = 0; this.brought = 0; this.log = [];
  }
  rnd() { let s = this.seed; s ^= s << 13; s ^= s >>> 17; s ^= s << 5; this.seed = s; return (s >>> 0) / 4294967296; }
  blocked(x, y) { return x < 0 || y < 0 || x >= W || y >= H || this.world.wall[(y | 0) * W + (x | 0)] === 1; }
  smell(f, x, y) { // the strongest of nine cells, nothing through a wall
    if (this.blocked(x, y)) return -1;
    let m = 0; x |= 0; y |= 0;
    for (let j = y - 1; j <= y + 1; j++) for (let i = x - 1; i <= x + 1; i++) if (i >= 0 && j >= 0 && i < W && j < H) m = Math.max(m, f[j * W + i]);
    return m;
  }

  // One tick is a 60th of a second.
  tick() {
    const { set, world, ants } = this, [nx, ny] = world.nest;
    while (ants.length > set.ants) ants.pop();
    if (ants.length < set.ants) ants.push({ x: nx, y: ny, dir: this.rnd() * Math.PI * 2, load: false, age: 0, via: 0 }); // they leave the nest one by one
    for (const a of ants) {
      if (set.follow) {
        const f = a.load ? this.home : this.trail, r = set.reach;
        const at = d => this.smell(f, a.x + Math.cos(a.dir + d) * r, a.y + Math.sin(a.dir + d) * r);
        const m = at(0), l = at(-0.6), q = at(0.6);
        if (Math.max(m, l, q) > 0.002 && (l > m || q > m)) a.dir += (l > q ? -1 : 1) * 0.22;
      }
      if (set.roam) a.dir += (this.rnd() - 0.5) * set.wander / 50;
      const x = a.x + Math.cos(a.dir) * 0.6, y = a.y + Math.sin(a.dir) * 0.6;
      if (this.blocked(x, y)) a.dir += (this.rnd() < 0.5 ? -1 : 1) * (0.6 + this.rnd() * 1.6); else { a.x = x; a.y = y; }
      const c = (a.y | 0) * W + (a.x | 0), nest = Math.hypot(a.x - nx, a.y - ny) <= NEST;
      a.age++;
      if (nest) {
        if (a.load) { a.load = false; this.brought++; this.log.push([this.time, a.via]); a.dir += Math.PI; }
        a.age = 0;
      } else if (!a.load && world.food[c]) { world.food[c]--; a.load = true; a.age = 0; a.via = 0; a.dir += Math.PI; }
      if (this.gate) a.via = this.gate(a) || a.via;
      if (set.lay) { const f = a.load ? this.trail : this.home; f[c] = Math.max(f[c], Math.exp(-a.age / 500)); }
    }
    if (this.time % 4 === 0) { this.fade(this.home); this.fade(this.trail); }
    this.time++;
  }
  fade(f) {
    const keep = 1 - Math.pow(this.set.fade / 100, 2) * 0.12;
    for (let c = 0; c < f.length; c++) { const v = f[c] * keep; f[c] = v < 0.0005 ? 0 : v; }
  }
  run(seconds) { for (let t = 0; t < seconds * 60; t++) this.tick(); return this; }
}
root.Arinko = { W, H, NEST, KNOBS, RULES, defaults, World, Colony };
})(globalThis);
