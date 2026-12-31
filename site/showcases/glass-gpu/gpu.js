// @ts-check
// What the simulated GPU computes, in plain JavaScript and after its own kernels
// (github.com/wixette/glass-gpu, js/workloads/): the turning cube, triangle by triangle and
// pixel by pixel, and the neural network, really trained. So every picture in the animation
// is the one the simulator draws.

/** The laptop's screen, in pixels: one thread for each. */
export const W = 48;
export const H = 30;

/** @typedef {[number, number, number]} RGB */

// ---------- the turning cube ----------

/** @type {RGB} */
const BACKGROUND = [16, 24, 32];
const CORNERS = Array.from({ length: 8 }, (_, i) => [i & 1 ? 1 : -1, i & 2 ? 1 : -1, i & 4 ? 1 : -1]);
const FACES = [[0, 2, 3, 1], [4, 5, 7, 6], [0, 1, 5, 4], [2, 6, 7, 3], [0, 4, 6, 2], [1, 3, 7, 5]];
const COLORS = [[230, 80, 60], [240, 180, 50], [80, 180, 90], [60, 140, 220], [150, 90, 200], [240, 240, 240]];
const LIGHT = [-0.4, 0.6, -0.693];
const TILT = 0.5;
const DISTANCE = 4.75;

/**
 * The cube turned by an angle: its corners on the screen, and every pixel's colour.
 * @param {number} angle radians
 * @returns {{ corners: { x: number; y: number }[]; pixels: RGB[] }}
 */
export function cube(angle) {
  const [sy, cy, sx, cx] = [Math.sin(angle), Math.cos(angle), Math.sin(TILT), Math.cos(TILT)];
  const corners = CORNERS.map(([x, y, z]) => {
    const x1 = z * sy + x * cy;
    const z1 = z * cy - x * sy;
    const y1 = y * cx - z1 * sx;
    const z2 = z1 * cx + y * sx + DISTANCE;
    return { x: (x1 / z2) * H * 1.2 + W / 2, y: H / 2 - (y1 / z2) * H * 1.2, p: [x1, y1, z2] };
  });
  // A cube is convex, so the faces turned to the viewer never hide each other.
  const faces = FACES.flatMap(([a, b, c, d], f) => {
    const [p, q, r] = [a, b, c].map((i) => corners[i].p);
    const u = q.map((v, i) => v - p[i]);
    const v = r.map((w, i) => w - p[i]);
    const n = [0, 1, 2].map((i) => u[(i + 1) % 3] * v[(i + 2) % 3] - u[(i + 2) % 3] * v[(i + 1) % 3]);
    if (n[0] * p[0] + n[1] * p[1] + n[2] * p[2] >= 0) return [];
    const facing = Math.max(0, (n[0] * LIGHT[0] + n[1] * LIGHT[1] + n[2] * LIGHT[2]) / Math.hypot(...n));
    const color = /** @type {RGB} */ (COLORS[f].map((c0) => Math.trunc(c0 * (facing * 0.8 + 0.2))));
    return [{ color, around: [a, b, c, d].map((i) => corners[i]) }];
  });
  const pixels = Array.from({ length: W * H }, (_, i) => {
    const x = (i % W) + 0.5;
    const y = Math.floor(i / W) + 0.5;
    const hit = faces.find(({ around }) => {
      const sides = around.map((a, k) => {
        const b = around[(k + 1) % 4];
        return (b.x - a.x) * (y - a.y) - (b.y - a.y) * (x - a.x);
      });
      return sides.every((s) => s >= 0) || sides.every((s) => s <= 0);
    });
    return hit ? hit.color : BACKGROUND;
  });
  return { corners, pixels };
}

/**
 * The order the pixels are done in: threads start in warps of eight, a block at a time, and
 * finish a little out of order. Entry i is pixel i's turn, 0 to W × H - 1.
 * @param {() => number} random
 */
export function finishingOrder(random) {
  const when = Array.from({ length: W * H }, (_, i) => ({ i, at: Math.floor(i / 8) + random() * 26 }));
  // the threads of a warp finish together
  when.forEach((w) => (w.at = when[w.i - (w.i % 8)].at));
  when.sort((a, b) => a.at - b.at || a.i - b.i);
  const turn = new Array(W * H).fill(0);
  when.forEach((w, n) => (turn[w.i] = n));
  return turn;
}

// ---------- the neural network ----------

/** Neurons in each layer; the first are the inputs. */
export const SIZES = [2, 8, 8, 2];
const START = [0, 24, 96];
const POINTS = 64;
const RATE = 0.1;
/** The two kinds of points, pink and green. */
const HUES = [[245, 123, 236], [133, 200, 20]];
const EDGE = 1.2;
const STEP = (2 * EDGE) / (H - 1);
const LEFT = (-STEP * (W - 1)) / 2;

/** Where a point of the plane is on the screen, in pixels. @param {number} x @param {number} y */
export const onScreen = (x, y) => ({ x: (x - LEFT) / STEP + 0.5, y: (y + EDGE) / STEP + 0.5 });

/** The points (x, y, and the two answers wanted) and the first weights: the simulator's own. */
function data() {
  let seed = 7;
  const random = () => {
    seed = (Math.imul(seed, 1103515245) + 12345) >>> 0;
    return (seed >>> 8) / 2 ** 24;
  };
  const noise = () => (random() - 0.5) * 0.15;
  const samples = Array.from({ length: POINTS }, (_, i) => {
    const angle = Math.PI * random();
    const second = i % 2 === 1;
    const x = second ? 0.3 - Math.cos(angle) * 0.6 : Math.cos(angle) * 0.6 - 0.3;
    const y = second ? 0.2 - Math.sin(angle) * 0.6 : Math.sin(angle) * 0.6 - 0.2;
    return [x + noise(), y + noise(), second ? -1 : 1, second ? 1 : -1];
  });
  /** @type {number[]} */
  const weights = [];
  for (let l = 0; l < 3; l++) {
    for (let j = 0; j < SIZES[l + 1]; j++) {
      weights.push(0);
      for (let i = 0; i < SIZES[l]; i++) weights.push((random() * 2 - 1) * Math.sqrt(3 / SIZES[l]));
    }
  }
  return { samples, weights };
}

/** The values of all layers for one point. @param {number[]} w @param {number} x @param {number} y */
function forward(w, x, y) {
  const values = [[x, y]];
  for (let l = 0; l < 3; l++) {
    const next = [];
    for (let j = 0, at = START[l]; j < SIZES[l + 1]; j++) {
      let sum = w[at++];
      for (const v of values[l]) sum += w[at++] * v;
      next.push(l < 2 ? Math.max(sum, 0) : sum);
    }
    values.push(next);
  }
  return values;
}

/** One step of training, on all the points. @param {number[]} w @param {number[][]} samples */
function train(w, samples) {
  const change = new Array(w.length).fill(0);
  for (const [x, y, ...wanted] of samples) {
    const values = forward(w, x, y);
    let errors = values[3].map((v, j) => v - wanted[j]);
    for (let l = 2; l >= 0; l--) {
      const before = new Array(SIZES[l]).fill(0);
      errors.forEach((e, j) => {
        const at = START[l] + j * (SIZES[l] + 1);
        change[at] += e;
        values[l].forEach((v, i) => {
          change[at + 1 + i] += v * e;
          before[i] += w[at + 1 + i] * e;
        });
      });
      errors = before.map((e, i) => (values[l][i] > 0 ? e : 0));
    }
  }
  return w.map((v, i) => v - (change[i] * RATE) / samples.length);
}

/** Half the squared error, averaged over the points. @param {number[]} w @param {number[][]} samples */
const loss = (w, samples) =>
  samples.reduce((sum, [x, y, a, b]) => {
    const [p, q] = forward(w, x, y)[3];
    return sum + ((p - a) ** 2 + (q - b) ** 2) / 2;
  }, 0) / samples.length;

/**
 * Trains the network from its first weights.
 * @param {number} steps
 * @returns {{ samples: number[][]; weights: number[][]; errors: number[] }} the weights and the error after 0, 1, … steps
 */
export function training(steps) {
  const { samples, weights } = data();
  const all = [weights];
  while (all.length <= steps) all.push(train(all[all.length - 1], samples));
  return { samples, weights: all, errors: all.map((w) => loss(w, samples)) };
}

/** What the network says of every pixel, as colours. @param {number[]} w @returns {RGB[]} */
export const answers = (w) =>
  Array.from({ length: W * H }, (_, i) => {
    const [a, b] = forward(w, LEFT + (i % W) * STEP, -EDGE + Math.floor(i / W) * STEP)[3];
    const shade = Math.min(Math.abs(b - a) / 2, 1) * 0.8 + 0.2;
    return /** @type {RGB} */ (HUES[b > a ? 1 : 0].map((c) => Math.trunc(c * shade)));
  });

// ---------- the chip ----------

export const CORES = 4;
export const WARPS = 4;
export const LANES = 8;
/** What a warp, eight threads that share each instruction, does in a cycle. @typedef {'run' | 'result' | 'memory' | 'ready'} State */

/**
 * The cores at work, cycle by cycle: each cycle a core runs one instruction for one warp,
 * the next in turn that can go on; the warp then waits for its result (4 cycles, or 16) or
 * for memory (24 or more).
 * @param {number} cycles @param {() => number} random
 * @returns {State[][][]} by cycle, core and warp
 */
export function schedule(cycles, random) {
  const warps = Array.from({ length: CORES }, () => Array.from({ length: WARPS }, () => ({ until: Math.floor(random() * 12), memory: true })));
  const turn = new Array(CORES).fill(0);
  return Array.from({ length: cycles }, (_, now) =>
    warps.map((core, c) => {
      const next = [0, 1, 2, 3].map((k) => (turn[c] + k) % WARPS).find((k) => core[k].until <= now);
      const states = core.map((w, k) => /** @type {State} */ (k === next ? 'run' : w.until <= now ? 'ready' : w.memory ? 'memory' : 'result'));
      if (next != null) {
        const r = random();
        core[next] = r < 0.1 ? { until: now + 24 + Math.floor(random() * 8), memory: true } : { until: now + (r < 0.18 ? 16 : 4), memory: false };
        turn[c] = next + 1;
      }
      return states;
    }),
  );
}
