// @ts-check
// Pictures for a vector scope: lists of lines, and a beam that draws them. The letter A and
// the cube are the simulator's own (github.com/wixette/agt30-simulator, programs/), after
// the figures of Adage's 1968 paper.

/** @typedef {[number, number, number]} P3 x to the right, y up, z toward the viewer, from -1 to 1 */
/** A line, from where the beam was. @typedef {{ to: P3; draw: boolean }} Item draw false moves it unseen */

/** @param {[number, number][]} points @returns {Item[]} a line through points in the plane, moved to first */
const outline = (points) => points.map(([x, y], i) => ({ to: /** @type {P3} */ ([x, y, 0]), draw: i > 0 }));

/** The block letter A: 13 vectors, 11 drawn and 2 moves. */
export const LETTER_A = [
  ...outline([[-0.5, -0.6], [-0.15, 0.6], [0.15, 0.6], [0.5, -0.6], [0.25, -0.6], [0.17, -0.3], [-0.17, -0.3], [-0.25, -0.6], [-0.5, -0.6]]),
  ...outline([[-0.1, -0.08], [0, 0.28], [0.1, -0.08], [-0.1, -0.08]]),
];

/** The cube: 12 edges and 4 moves, the back face, then the front, then the edges between. */
export const CUBE = (() => {
  /** @type {Item[]} */
  const out = [];
  const go = (/** @type {number} */ z, /** @type {number} */ x, /** @type {number} */ y, draw = true) => out.push({ to: [x, y, z], draw });
  go(-1, -1, -1, false);
  for (const [x, y] of [[1, -1], [1, 1], [-1, 1], [-1, -1]]) go(-1, x, y);
  go(1, -1, -1);
  for (const [x, y] of [[1, -1], [1, 1], [-1, 1], [-1, -1]]) go(1, x, y);
  for (const [x, y] of [[1, -1], [1, 1], [-1, 1]]) {
    go(-1, x, y, false);
    go(1, x, y);
  }
  return out;
})();

/** The board of QUBIC, 4 × 4 × 4 tic-tac-toe: four levels of 4 × 4 squares, with an X and an O. */
export const QUBIC = (() => {
  /** @type {Item[]} */
  const out = [];
  const line = (/** @type {P3} */ a, /** @type {P3} */ b) => out.push({ to: a, draw: false }, { to: b, draw: true });
  for (let level = 0; level < 4; level++) {
    const y = (level - 1.5) * 0.52;
    for (let i = 0; i <= 4; i++) {
      const s = (i - 2) * 0.36;
      line([s, y, -0.72], [s, y, 0.72]);
      line([-0.72, y, s], [0.72, y, s]);
    }
  }
  const mark = (/** @type {number} */ level, /** @type {number} */ i, /** @type {number} */ j, /** @type {'X' | 'O'} */ what) => {
    const [y, x, z] = [(level - 1.5) * 0.52, (i - 1.5) * 0.36, (j - 1.5) * 0.36];
    if (what === 'X') {
      line([x - 0.12, y, z - 0.12], [x + 0.12, y, z + 0.12]);
      line([x - 0.12, y, z + 0.12], [x + 0.12, y, z - 0.12]);
    } else for (let a = 0; a <= 8; a++) out.push({ to: [x + 0.12 * Math.cos((a * Math.PI) / 4), y, z + 0.12 * Math.sin((a * Math.PI) / 4)], draw: a > 0 });
  };
  mark(0, 0, 0, 'X');
  mark(1, 1, 1, 'X');
  mark(2, 2, 2, 'X');
  mark(3, 3, 0, 'O');
  mark(0, 3, 2, 'O');
  return out;
})();

/** Turns a point about the y, then the x, then the z axis, as the array's 3 × 3 numbers do. @param {P3} p @param {{ x?: number; y?: number; z?: number }} by radians @returns {P3} */
export function turn([x, y, z], { x: ax = 0, y: ay = 0, z: az = 0 }) {
  [x, z] = [x * Math.cos(ay) + z * Math.sin(ay), z * Math.cos(ay) - x * Math.sin(ay)];
  [y, z] = [y * Math.cos(ax) - z * Math.sin(ax), y * Math.sin(ax) + z * Math.cos(ax)];
  [x, y] = [x * Math.cos(az) - y * Math.sin(az), x * Math.sin(az) + y * Math.cos(az)];
  return [x, y, z];
}

/** The scope's light: white, with a green afterglow. */
export const GLOW = '#eafff2';

/**
 * Draws a picture as the beam does.
 * @param {CanvasRenderingContext2D} ctx
 * @param {Item[]} items
 * @param {{ x: number; y: number; scale: number; by?: { x?: number; y?: number; z?: number }; width?: number; upTo?: number; fade?: number }} o
 *   (x, y) the centre and `scale` a unit, in pixels; upTo: how far along the picture the beam
 *   has come, 0 to 1; fade: how much what it drew first has dimmed by the end
 */
export function beam(ctx, items, { x, y, scale, by = {}, width = 4, upTo = 1, fade = 0 }) {
  const points = items.map((i) => turn(i.to, by)).map((p) => ({ x: x + p[0] * scale, y: y - p[1] * scale }));
  const lengths = items.map((it, i) => (i && it.draw ? Math.hypot(points[i].x - points[i - 1].x, points[i].y - points[i - 1].y) : 0));
  const total = lengths.reduce((a, b) => a + b, 0);
  ctx.lineCap = ctx.lineJoin = 'round';
  ctx.shadowColor = 'rgb(140 255 190 / 0.9)';
  ctx.shadowBlur = width * 3;
  ctx.strokeStyle = GLOW;
  ctx.lineWidth = width;
  if (fade === 0 && upTo >= 1) {
    ctx.beginPath();
    items.forEach((it, i) => (it.draw ? ctx.lineTo(points[i].x, points[i].y) : ctx.moveTo(points[i].x, points[i].y)));
    ctx.stroke();
    return;
  }
  let at = 0;
  items.forEach((it, i) => {
    if (!it.draw || lengths[i] === 0) return;
    const from = at / total;
    at += lengths[i];
    if (from >= upTo) return;
    const part = Math.min(1, (upTo - from) / (lengths[i] / total));
    ctx.globalAlpha = Math.max(0.2, 1 - fade * Math.max(0, upTo - at / total));
    ctx.beginPath();
    ctx.moveTo(points[i - 1].x, points[i - 1].y);
    ctx.lineTo(points[i - 1].x + (points[i].x - points[i - 1].x) * part, points[i - 1].y + (points[i].y - points[i - 1].y) * part);
    ctx.stroke();
  });
  ctx.globalAlpha = 1;
}

/**
 * Conway's LIFE, generation by generation, from a pattern in the middle of an empty board.
 * @param {string[]} rows the pattern, # for a live cell @param {number} cols @param {number} lines @param {number} generations
 * @returns {Set<number>[]} the live cells of each generation, each row × cols + column
 */
export function life(rows, cols, lines, generations) {
  const [ox, oy] = [Math.floor((cols - rows[0].length) / 2), Math.floor((lines - rows.length) / 2)];
  const all = [new Set(rows.flatMap((r, y) => [...r].flatMap((c, x) => (c === '#' ? [(y + oy) * cols + x + ox] : []))))];
  while (all.length < generations) {
    const now = all[all.length - 1];
    /** @type {Map<number, number>} */
    const near = new Map();
    for (const c of now) {
      const [cx, cy] = [c % cols, Math.floor(c / cols)];
      for (let y = cy - 1; y <= cy + 1; y++) for (let x = cx - 1; x <= cx + 1; x++) {
        if ((x === cx && y === cy) || x < 0 || y < 0 || x >= cols || y >= lines) continue;
        near.set(y * cols + x, (near.get(y * cols + x) ?? 0) + 1);
      }
    }
    all.push(new Set([...near].filter(([c, n]) => n === 3 || (n === 2 && now.has(c))).map(([c]) => c)));
  }
  return all;
}
