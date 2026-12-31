// @ts-check
// What the CEC-I puts on its TV, computed: characters' dots as its two font chips hold them,
// and a game of the simulator's Snake, played by itself.

/**
 * 中华学习机, sixteen rows of sixteen dots a character, the leftmost dot the high bit: read
 * from the machine's font ROMs (github.com/wixette/cec-i-simulator, js/sim/glyphs.js).
 */
export const GLYPHS = [
  [0x0100, 0x0100, 0x0104, 0x7ffe, 0x4104, 0x4104, 0x4104, 0x4104, 0x7ffc, 0x4104, 0x0100, 0x0100, 0x0100, 0x0100, 0x0100, 0x0100],
  [0x0440, 0x0448, 0x0858, 0x0860, 0x18c0, 0x2940, 0x4a44, 0x0844, 0x093c, 0x0100, 0xfffe, 0x0100, 0x0100, 0x0100, 0x0100, 0x0100],
  [0x2208, 0x1108, 0x1110, 0x0020, 0x7ffe, 0x4002, 0x8004, 0x1fe0, 0x0040, 0x0184, 0xfffe, 0x0100, 0x0100, 0x0100, 0x0500, 0x0200],
  [0x0000, 0x0004, 0xfffe, 0x0004, 0x0804, 0x0404, 0x0204, 0x0224, 0x00c4, 0x0304, 0x0c04, 0x3004, 0x1004, 0x0044, 0x0028, 0x0010],
  [0x1000, 0x1010, 0x11f8, 0x1110, 0xfd10, 0x1110, 0x3110, 0x3910, 0x5510, 0x5110, 0x9110, 0x1110, 0x1112, 0x1212, 0x140e, 0x1800],
];

/** The TV's white. */
export const WHITE = '#f1fff8';

/**
 * Draws the first `rows` rows of a glyph's dots.
 * @param {CanvasRenderingContext2D} ctx @param {number[]} glyph @param {number} rows
 * @param {{ x: number; y: number; dot: number; color?: string; off?: string }} o off: the colour of dots not lit
 */
export function dots(ctx, glyph, rows, { x, y, dot, color = WHITE, off }) {
  const gap = dot > 14 ? 3 : 0;
  glyph.forEach((row, r) => {
    for (let i = 0; i < 16; i++) {
      const lit = r < rows && (row >> (15 - i)) & 1;
      if (!lit && !off) continue;
      ctx.fillStyle = lit ? color : /** @type {string} */ (off);
      ctx.fillRect(x + i * dot, y + r * dot, dot - gap, dot - gap);
    }
  });
}

/**
 * Lines of the machine's text.
 * @param {CanvasRenderingContext2D} ctx @param {string[]} lines @param {number} w @param {number} h @param {{ columns: number; cursor?: boolean }} o
 */
export function text(ctx, lines, w, h, { columns, cursor = false }) {
  const step = w / (columns + 1);
  ctx.font = `600 ${step / 0.6}px "JetBrains Mono Variable", ui-monospace, monospace`;
  ctx.textBaseline = 'top';
  ctx.fillStyle = WHITE;
  ctx.shadowColor = 'rgb(200 255 230 / 0.8)';
  ctx.shadowBlur = step / 2;
  const line = Math.min((step / 0.6) * 1.25, h / (lines.length + 0.6));
  lines.forEach((l, i) => ctx.fillText(l + (cursor && i === lines.length - 1 ? '▋' : ''), step / 2, step * 0.6 + i * line));
}

/** Snake's board. The machine's has 40 × 40 blocks; fewer and larger ones read on a small tile. */
export const BOARD = 22;
/** The coins' colours, and what they are worth: yellow 1, orange 2, pink 5. */
const COINS = [{ color: '#f4e04d', worth: 1 }, { color: '#ff7a3d', worth: 2 }, { color: '#ff9ed2', worth: 5 }];

/**
 * @typedef {object} Frame
 * @property {[number, number][]} snake its head first
 * @property {[number, number]} coin
 * @property {string} color the coin's
 * @property {number} coins
 */

/**
 * A game of Snake, move by move: it goes for the coin, round itself and the walls.
 * @param {number} moves @param {() => number} random
 */
export function snake(moves, random) {
  /** @type {[number, number][]} */
  let body = [8, 7, 6, 5].map((x) => [x, 11]);
  let [dx, dy] = [1, 0];
  let [coins, grow] = [0, 0];
  const place = () => {
    // Not far off, so that there is always a bite soon.
    for (;;) {
      const x = Math.min(BOARD - 4, Math.max(3, body[0][0] + Math.floor(random() * 17) - 8));
      const y = Math.min(BOARD - 4, Math.max(3, body[0][1] + Math.floor(random() * 15) - 7));
      if (!body.some(([a, b]) => a === x && b === y)) return { at: /** @type {[number, number]} */ ([x, y]), ...COINS[Math.floor(random() * 3)] };
    }
  };
  let coin = place();
  /** @type {Frame[]} */
  const frames = [];
  for (let i = 0; i < moves; i++) {
    frames.push({ snake: body, coin: coin.at, color: coin.color, coins });
    const [hx, hy] = body[0];
    const free = (/** @type {number} */ x, /** @type {number} */ y) => x > 0 && y > 0 && x < BOARD - 1 && y < BOARD - 1 && !body.some(([a, b]) => a === x && b === y);
    const best = [[dx, dy], [dy, dx], [-dy, -dx]]
      .filter(([a, b]) => free(hx + a, hy + b))
      .map(([a, b], n) => ({ a, b, far: Math.abs(hx + a - coin.at[0]) + Math.abs(hy + b - coin.at[1]) + n * 0.1 }))
      .sort((p, q) => p.far - q.far)[0];
    if (!best) break;
    [dx, dy] = [best.a, best.b];
    body = [[hx + dx, hy + dy], ...body];
    if (hx + dx === coin.at[0] && hy + dy === coin.at[1]) {
      coins += coin.worth;
      grow += 2;
      coin = place();
    }
    if (grow > 0) grow--;
    else body = body.slice(0, -1);
  }
  return frames;
}

/** Draws a move of the game, its grey walls and the count under it. @param {CanvasRenderingContext2D} ctx @param {Frame} f @param {number} w @param {number} h */
export function drawSnake(ctx, f, w, h) {
  const [bw, bh] = [w / BOARD, (h * 0.86) / BOARD];
  const block = (/** @type {number} */ x, /** @type {number} */ y, /** @type {string} */ color) => {
    ctx.fillStyle = color;
    ctx.fillRect(x * bw, y * bh, bw + 0.5, bh + 0.5);
  };
  ctx.fillStyle = '#0b1613';
  ctx.fillRect(0, 0, w, bh * BOARD);
  for (let i = 0; i < BOARD; i++) for (const [x, y] of [[i, 0], [i, BOARD - 1], [0, i], [BOARD - 1, i]]) block(x, y, '#8d938f');
  block(f.coin[0], f.coin[1], f.color);
  f.snake.forEach(([x, y], i) => block(x, y, i ? '#3fe05a' : '#ffffff'));
  ctx.font = `600 ${h * 0.085}px "JetBrains Mono Variable", ui-monospace, monospace`;
  ctx.fillStyle = WHITE;
  ctx.textBaseline = 'bottom';
  ctx.fillText(`COINS ${f.coins}  LENGTH ${f.snake.length}`, bw * 2, h * 0.985);
}
