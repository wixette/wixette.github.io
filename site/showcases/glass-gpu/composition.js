// @ts-check
// Glass GPU, 27 seconds: a look inside a GPU, down to every thread and every clock cycle.
//
// 0.0   What goes on inside a GPU? A laptop turns a cube on its screen; an explorer with a
//       magnifying glass finds the little window in its palm rest, and in we go.
// 5.4   A race: the same program and the same clock. One simple processor paints pixel by
//       pixel, all alone; the GPU's crew of threads paints the whole cube. 10 pixels to
//       1,440, in the same time.
// 11.4  Freeze! The cube stops. Pick any pixel and ask who made it: thread 598, on core 4.
//       The chip goes on one cycle at a time, some threads running, some waiting for memory.
// 17.4  The same GPU, another program: a neural network learns to tell pink from green. The
//       picture, the network and its falling error are really trained, step by step.
// 22.4  Today, in your browser. Come and look inside!
//
// The cube, the network and the chip's cycles are computed (gpu.js), after the simulator's
// own programs; the cutouts only watch.

import { C, FONT } from '../../js/anim/kit.js';
import assets from './assets.js';
import { CORES, H, LANES, SIZES, W, WARPS, answers, cube, finishingOrder, onScreen, schedule, training } from './gpu.js';

/** @typedef {import('./gpu.js').RGB} RGB */
/** @typedef {import('../../js/anim/kit.js').Scene} Scene */

/** The laptop sprite's screen and its window onto the chip, as fractions of its width and height. */
const SCREEN = { left: 0.17, top: 0.07, width: 0.662, height: 0.418 };
const WINDOW = { x: 0.764, y: 0.812, size: 0.19 };
/** Columns the sprite's screen has room for, beyond the picture's own. */
const MARGIN = 3;
/** The GPU's colours, as the simulator shows them. */
const MINT = '#7df5d2';
const WAIT = '#2b8f7b';
const MEMORY = '#2f74d8';
const DARK = '#0e1a20';
/** The pixel asked about: row 12, column 22, made by thread 598 (the simulator's own example). */
const PIXEL = { x: 22, y: 12 };
const START_ANGLE = 0.6;
/** The angle of the cube frozen in the simulator's pictures: frame 33 of 60. */
const FROZEN = START_ANGLE + (33 / 60) * 2 * Math.PI;
const STEPS = 321;

/** @param {RGB} c */
const rgb = ([r, g, b]) => `rgb(${r} ${g} ${b})`;

/**
 * Paints a picture of W × H pixels, with thin lines between them when there is room.
 * @param {CanvasRenderingContext2D} ctx @param {RGB[]} pixels @param {number} w @param {number} h
 * @param {(i: number) => boolean} [done] pixels not done yet show the bare paper
 */
function paint(ctx, pixels, w, h, done = () => true) {
  const cw = w / W;
  const ch = h / H;
  const gap = cw >= 12 ? 1 : 0;
  ctx.fillStyle = gap ? '#22323b' : DARK;
  ctx.fillRect(0, 0, w, h);
  pixels.forEach((p, i) => {
    ctx.fillStyle = done(i) ? rgb(p) : i % 2 === Math.floor(i / W) % 2 ? '#efe6d4' : '#f7f0e2';
    ctx.fillRect((i % W) * cw, Math.floor(i / W) * ch, cw - gap, ch - gap);
  });
}

/** @type {ReturnType<typeof training> | null} trained once, when first needed */
let trained = null;

/** @type {import('../../js/anim/kit.js').Composition} */
export default {
  duration: 27,
  poster: 16.9,
  base: import.meta.url,
  assets,
  strings: {
    en: {
      inside: 'What goes on\ninside a GPU?',
      freeze: 'Freeze!',
      look: 'Come and\nlook inside!',
      same: 'same program, same clock',
      cpu: 'one simple processor',
      gpu: 'a small GPU',
      times: '10 pixels against 1,440!',
      who: 'who made this pixel?',
      thread: 'thread 598',
      cycle: 'cycle {n}',
      running: 'running',
      waiting: 'waiting for memory',
      learns: 'same GPU, new program: a neural network',
      step: 'training step {n}',
      error: 'error',
      web: 'every thread, every cycle · in your browser',
    },
    zh: {
      inside: 'GPU 里面\n在忙什么？',
      freeze: '定格！',
      look: '快进来看看！',
      same: '同一个程序，同样的时钟',
      cpu: '一个简单处理器',
      gpu: '一个小小的 GPU',
      times: '10 个像素，对 1440 个！',
      who: '这个像素是谁画的？',
      thread: '598 号线程',
      cycle: '第 {n} 周期',
      running: '正在干活',
      waiting: '在等内存',
      learns: '还是这个 GPU，换个程序：训练神经网络',
      step: '训练第 {n} 步',
      error: '误差',
      web: '每个线程、每个周期 · 打开浏览器就能看',
    },
  },

  build(k) {
    const tl = k.tl;

    /**
     * The laptop with the cube turning on its screen.
     * @param {Scene} scene @param {number} x @param {number} y feet @param {number} w @param {number} z
     */
    const laptop = (scene, x, y, w, z) => {
      const a = assets.laptop;
      const h = (w * a.h) / a.w;
      const sprite = k.sprite(scene, 'laptop', { x, y, w, z });
      const screen = k.canvas(
        scene,
        { on: sprite, x: (SCREEN.left - 0.5) * w, y: (SCREEN.top - 1) * h, w: SCREEN.width * w, h: SCREEN.height * h, pw: W + 2 * MARGIN, ph: H, props: { angle: START_ANGLE } },
        (ctx, s, all, h) => {
          ctx.fillStyle = 'rgb(16 24 32)'; // the picture's own background
          ctx.fillRect(0, 0, all, h);
          ctx.translate(MARGIN, 0);
          paint(ctx, cube(s.angle).pixels, W, H);
        },
      );
      k.show(screen, 0);
      return { sprite, screen, window: { x: x + (WINDOW.x - 0.5) * w, y: y + (WINDOW.y - 1) * h } };
    };
    /** Turns a cube, `turns` whole turns every 10 seconds. @param {import('../../js/anim/kit.js').El} e @param {number} at @param {number} dur @param {number} [from] */
    const spin = (e, at, dur, from = START_ANGLE) => tl.fromTo(e, { angle: from }, { angle: from + dur * 0.9 }, at, { dur, ease: 'linear' });
    /** A sprite of the crew. @param {Scene} scene @param {string} name @param {number} x @param {number} y @param {number} h */
    const thread = (scene, name, x, y, h) => k.sprite(scene, name, { x, y, h, z: 6 });

    // ---- 1. what goes on inside a GPU? ----
    const s1 = k.scene('bg_desk');
    k.pushIn(s1, 0, 4.4, 1.03);
    const pc = laptop(s1, 1110, 975, 760, 3);
    k.slideIn(pc.sprite, 0.05, { dx: 0, dy: 600, dur: 0.5 });
    spin(pc.screen, 0, 5.4);
    const inside = k.textArt(s1, 'inside', { x: 1000, y: 190, w: 900, h: 310, z: 10 });
    k.pop(inside, 0.45, { dur: 0.5 });
    k.sway(inside, 1.0, 4.4, { deg: 1.3, period: 2.4 });
    const explorer = k.sprite(s1, 'explorer_look', { x: 690, y: 990, h: 530, z: 5 });
    k.slideIn(explorer, 0.9, { dx: -600 });
    k.sway(explorer, 1.6, 1.6, { deg: 1.8 });
    k.moveTo(explorer, 2.6, { x: 60, dur: 0.5 });
    const found = k.ring(s1, { x: pc.window.x, y: pc.window.y, rx: 78, ry: 70, color: C.mustard });
    k.draw(found, 3.0, 0.35);
    const ticks = k.doodle(s1, 'ticks', { x: pc.window.x, y: pc.window.y - 20, size: 90, color: C.mustard, width: 7 });
    k.pop(ticks, 3.3);
    k.hop(explorer, 3.3, { h: 40 });
    // In we go, through the little window: a large drawing of the chip takes its place.
    const chipIn = k.sprite(s1, 'chip', { x: pc.window.x, y: pc.window.y, w: 760 * WINDOW.size, anchor: 'center', z: 4 });
    k.fadeIn(chipIn, 4.35, 0.2);
    const zoom = 9;
    tl.to(s1.cam, { scale: zoom, x: -zoom * (pc.window.x - 1000), y: -zoom * (pc.window.y - 500) }, 4.4, { dur: 1.0, ease: 'power3.in' });

    // ---- 2. the race: one processor against a crew of threads ----
    const s2 = k.scene('bg_paper');
    k.show(s2.sheet, 5.4);
    k.flash(5.36, 0.4);
    k.pushIn(s2, 5.4, 6.0, 1.03);
    const same = k.tag(s2, k.t('same'), { x: 1000, y: 105, rot: -2, tape: C.teal, size: 54 });
    k.pop(same, 5.6);
    const picture = cube(FROZEN).pixels;
    const turn = finishingOrder(k.rng(598));
    /** An easel's picture, with `n` pixels done. @param {number} x @param {(i: number, n: number) => boolean} done */
    const easel = (x, done) => {
      const e = k.canvas(s2, { x: x - 222, y: 270, w: 444, h: 278, pw: 480, ph: 300, props: { n: 0 }, radius: 6 }, (ctx, s, w, h) => paint(ctx, picture, w, h, (i) => done(i, s.n)));
      e.el.style.boxShadow = '0 0 0 12px #c79a62, 0 14px 16px 8px rgb(74 48 22 / 0.3)';
      return e;
    };
    const alone = easel(746, (i, n) => i < n);
    const crew = easel(1254, (i, n) => turn[i] < n);
    k.pop(alone, 5.7, { tilt: 5 });
    k.pop(crew, 5.85, { tilt: 5 });
    const cpuTag = k.tag(s2, k.t('cpu'), { x: 746, y: 215, rot: -2, tape: null, size: 42, bg: '#f2c56a' });
    k.pop(cpuTag, 6.0);
    const gpuTag = k.tag(s2, k.t('gpu'), { x: 1254, y: 215, rot: 2, tape: null, size: 42, bg: '#a9ecd6' });
    k.pop(gpuTag, 6.15);
    const painter = k.sprite(s2, 'painter', { x: 700, y: 985, h: 310, z: 5 });
    k.slideIn(painter, 6.0, { dx: -500 });
    const gang = [
      ['thread_paint', 1070, 850], ['thread_paint', 1215, 845], ['thread_paint', 1360, 850],
      ['thread_paint', 1120, 985], ['thread_wait', 1270, 985], ['thread_paint', 1415, 985],
    ].map(([name, x, y], i) => {
      const t = thread(s2, /** @type {string} */ (name), Number(x), Number(y), 158);
      k.pop(t, 6.2 + i * 0.07);
      return t;
    });
    // They work at the same clock; in the time of ten pixels the crew does them all.
    k.boil(painter, 7.0, 2.9, { amp: 6, rot: 3, fps: 12 });
    gang.forEach((t, i) => (i === 4 ? k.sway(t, 7.0, 2.9, { deg: 3 }) : k.boil(t, 7.0, 2.9, { amp: 4, rot: 3, fps: 10 })));
    tl.fromTo(alone, { n: 0 }, { n: 10 }, 7.0, { dur: 2.9, ease: (p) => Math.floor(p * 10) / 10 });
    tl.fromTo(crew, { n: 0 }, { n: W * H }, 7.0, { dur: 2.9, ease: 'linear' });
    const total = (W * H).toLocaleString('en-US');
    const count = (/** @type {number} */ x) => {
      const n = k.number(s2, { x, y: 572, size: 50, format: (v) => `${Number(v).toLocaleString('en-US')} / ${total}` });
      k.show(n, 6.6);
      return n;
    };
    const few = count(746);
    const many = count(1254);
    tl.fromTo(few, { value: 0 }, { value: 10 }, 7.0, { dur: 2.9, ease: (p) => Math.floor(p * 10) / 10 });
    tl.fromTo(many, { value: 0 }, { value: W * H }, 7.0, { dur: 2.9, ease: 'linear' });
    const times = k.tag(s2, k.t('times'), { x: 1000, y: 735, rot: -4, tape: C.red, size: 74, bg: C.mustard });
    times.el.style.zIndex = '9';
    k.pop(times, 10.0, { dur: 0.5 });
    k.shake(s2, 10.05, 0.35, 8);
    k.confetti(s2, 10.05, { x: 1254, y: 420, n: 20, spread: 280 });
    gang.forEach((t, i) => i % 2 === 0 && k.hop(t, 10.1 + i * 0.05, { h: 34 }));

    // ---- 3. freeze: who made this pixel? ----
    const s3 = k.sheetIn(k.scene('bg_glass'), 11.4, { from: 'right' });
    k.pushIn(s3, 11.4, 6.0, 1.02);
    const big = { w: 860, h: 537.5 };
    const small = { x: 730, y: 385, w: 424 };
    const s = small.w / big.w;
    const frozen = k.canvas(
      s3,
      { x: 1000 - big.w / 2, y: 520 - big.h / 2, w: big.w, h: big.h, pw: big.w, ph: big.h, props: { angle: FROZEN - 0.75 } },
      (ctx, st, w, h) => paint(ctx, cube(st.angle).pixels, w, h),
    );
    k.show(frozen, 11.4);
    tl.fromTo(frozen, { angle: FROZEN - 0.75 }, { angle: FROZEN }, 11.4, { dur: 0.75, ease: 'linear' });
    const freeze = k.textArt(s3, 'freeze', { x: 1000, y: 470, w: 900, h: 420, z: 60, color: '#bfe6ff' });
    k.pop(freeze, 12.1, { dur: 0.4 });
    k.shake(s3, 12.15, 0.4, 12);
    k.fadeOut(freeze, 13.15, 0.2);
    tl.to(frozen, { scale: s, x: small.x - 1000, y: small.y - 520 }, 13.2, { dur: 0.5, ease: 'power3.inOut' });
    const explorer3 = k.sprite(s3, 'explorer_look', { x: 650, y: 995, h: 400, z: 5 });
    k.slideIn(explorer3, 13.3, { dx: -500 });

    // The chip: four cores, four warps of eight threads each.
    const plan = schedule(80, k.rng(4));
    const [ours, warp, lane] = [3, 2, 6]; // core 4, warp 3, the seventh thread: number 598
    const first = plan.findIndex((c, i) => i > 30 && c[ours][warp] === 'run');
    const chip = { x: 975, y: 210, size: 496 };
    const core = 234;
    const cellAt = (/** @type {number} */ c, /** @type {number} */ wp, /** @type {number} */ l) => ({
      x: (c % 2) * (chip.size - core) + 18 + l * 25.4,
      y: Math.floor(c / 2) * (chip.size - core) + 26 + wp * 49,
    });
    const cores = k.canvas(s3, { ...chip, w: chip.size, h: chip.size, props: { cycle: 0 }, z: 3 }, (ctx, st) => {
      const now = plan[Math.min(plan.length - 1, first + Math.floor(st.cycle))];
      for (let c = 0; c < CORES; c++) {
        ctx.beginPath();
        ctx.roundRect((c % 2) * (chip.size - core) + 2, Math.floor(c / 2) * (chip.size - core) + 2, core - 4, core - 4, 18);
        ctx.fillStyle = '#16282f';
        ctx.fill();
        ctx.lineWidth = 4;
        ctx.strokeStyle = c === ours ? '#ffffff' : '#c9a24e';
        ctx.stroke();
        for (let wp = 0; wp < WARPS; wp++) {
          const state = now[c][wp];
          for (let l = 0; l < LANES; l++) {
            const p = cellAt(c, wp, l);
            ctx.beginPath();
            ctx.roundRect(p.x, p.y, 21, 36, 6);
            ctx.fillStyle = { run: MINT, result: WAIT, memory: MEMORY, ready: '#16282f' }[state];
            ctx.fill();
            ctx.lineWidth = 2;
            ctx.strokeStyle = state === 'ready' ? '#8fa3a8' : 'transparent';
            ctx.stroke();
          }
        }
      }
      const p = cellAt(ours, warp, lane);
      ctx.beginPath();
      ctx.roundRect(p.x - 4, p.y - 4, 29, 44, 9);
      ctx.lineWidth = 5;
      ctx.strokeStyle = '#ffffff';
      ctx.stroke();
    });
    k.pop(cores, 13.45, { tilt: 3 });
    const at = { x: small.x + ((PIXEL.x + 0.5) / W - 0.5) * small.w, y: small.y + ((PIXEL.y + 0.5) / H - 0.5) * (small.w * H) / W };
    const ring = k.ring(s3, { x: at.x, y: at.y, rx: 24, ry: 22, color: '#ffffff' });
    k.draw(ring, 13.9, 0.25);
    const who = k.tag(s3, k.t('who'), { x: 740, y: 175, rot: -3, tape: C.mustard, size: 42 });
    k.pop(who, 14.0);
    const cell = cellAt(ours, warp, lane);
    const to = { x: chip.x + cell.x + 10, y: chip.y + cell.y + 18 };
    const link = k.stroke(s3, `M${at.x + 24} ${at.y} C ${at.x + 210} ${at.y + 10} ${to.x - 330} ${to.y + 40} ${to.x - 18} ${to.y}`, { color: '#ffffff', width: 5, dash: '14 12' });
    k.draw(link, 14.4, 0.5);
    const made = k.tag(s3, k.t('thread'), { x: 1290, y: 768, rot: 3, tape: null, size: 48, bg: '#ffffff', font: FONT.mono });
    made.el.style.zIndex = '7';
    k.pop(made, 14.9);
    // One cycle at a time.
    const cycle = k.number(s3, { x: 1235, y: 135, size: 46, color: '#ffffff', value: 6583, format: (n) => k.t('cycle').replace('{n}', Number(n).toLocaleString('en-US')) });
    k.show(cycle, 13.7);
    for (let i = 1; i <= 9; i++) {
      tl.set(cores, { cycle: i }, 15.0 + i * 0.24);
      tl.set(cycle, { value: 6583 + i }, 15.0 + i * 0.24);
    }
    /** What the colours mean, told by the crew. @param {string} name @param {string} label @param {number} x @param {string} bg @param {number} t */
    const legend = (name, label, x, bg, t) => {
      const who1 = thread(s3, name, x, 930, 128);
      k.pop(who1, t);
      if (name === 'thread_paint') k.boil(who1, t + 0.5, 17.4 - t, { amp: 4, rot: 3, fps: 10 });
      else k.sway(who1, t + 0.5, 17.4 - t, { deg: 3 });
      const tag = k.tag(s3, k.t(label), { x, y: 957, rot: -2, tape: null, size: 34, bg });
      tag.el.style.zIndex = '7';
      k.pop(tag, t + 0.1);
    };
    legend('thread_paint', 'running', 1040, '#a9ecd6', 15.2);
    legend('thread_wait', 'waiting', 1320, '#b9d5f7', 15.5);
    k.sway(explorer3, 14.0, 3.4, { deg: 1.6 });

    // ---- 4. another program: a neural network learns ----
    trained ??= training(STEPS);
    const { samples, weights, errors } = trained;
    const s4 = k.sheetIn(k.scene('bg_paper'), 17.4, { from: 'bottom' });
    k.pushIn(s4, 17.4, 5.0, 1.03);
    const learns = k.tag(s4, k.t('learns'), { x: 1000, y: 105, rot: -1.5, tape: C.pink, size: 46 });
    k.pop(learns, 17.6);
    const field = k.canvas(s4, { x: 535, y: 208, w: 456, h: 285, pw: 480, ph: 300, props: { step: 0 }, radius: 6 }, (ctx, st, w, h) => {
      paint(ctx, answers(weights[Math.round(st.step)]), w, h);
      for (const [x, y, , green] of samples) {
        const p = onScreen(x, y);
        ctx.beginPath();
        ctx.arc((p.x * w) / W, (p.y * h) / H, 6, 0, Math.PI * 2);
        ctx.fillStyle = green > 0 ? '#5c9410' : '#e03fd2';
        ctx.fill();
        ctx.lineWidth = 2.5;
        ctx.strokeStyle = '#ffffff';
        ctx.stroke();
      }
    });
    field.el.style.boxShadow = '0 0 0 10px #fffaf0, 0 14px 16px 6px rgb(74 48 22 / 0.3)';
    k.pop(field, 17.8, { tilt: 4 });
    // The network itself: a line for each weight, as wide as the weight is large.
    const nodes = SIZES.map((n, l) => Array.from({ length: n }, (_, j) => ({ x: 24 + l * 134, y: 152 + (j - (n - 1) / 2) * (n > 2 ? 37 : 120) })));
    const net = k.canvas(s4, { x: 1016, y: 200, w: 450, h: 304, props: { step: 0 } }, (ctx, st) => {
      const w = weights[Math.round(st.step)];
      let i = 0;
      ctx.lineCap = 'round';
      for (let l = 0; l < 3; l++) {
        for (const b of nodes[l + 1]) {
          i++; // the bias
          for (const a of nodes[l]) {
            const v = w[i++];
            ctx.beginPath();
            ctx.moveTo(a.x, a.y);
            ctx.lineTo(b.x, b.y);
            ctx.lineWidth = Math.min(9, Math.abs(v) * 5.5);
            ctx.strokeStyle = v > 0 ? 'rgb(92 148 16 / 0.62)' : 'rgb(214 62 200 / 0.55)';
            ctx.stroke();
          }
        }
      }
      nodes.forEach((layer, l) =>
        layer.forEach((n, j) => {
          ctx.beginPath();
          ctx.arc(n.x, n.y, l === 0 || l === 3 ? 21 : 14, 0, Math.PI * 2);
          ctx.fillStyle = l === 3 ? ['#f57bec', '#85c814'][j] : l === 0 ? C.mustard : '#fffaf0';
          ctx.fill();
          ctx.lineWidth = 4;
          ctx.strokeStyle = C.pencil;
          ctx.stroke();
        }),
      );
    });
    k.pop(net, 18.0, { tilt: 3 });
    // Its error, falling.
    const curve = k.canvas(s4, { x: 530, y: 610, w: 940, h: 190, props: { step: 0 } }, (ctx, st, w, h) => {
      ctx.lineCap = ctx.lineJoin = 'round';
      ctx.strokeStyle = C.pencil;
      ctx.lineWidth = 5;
      ctx.beginPath();
      ctx.moveTo(8, 8);
      ctx.lineTo(8, h - 8);
      ctx.lineTo(w - 8, h - 8);
      ctx.stroke();
      const p = (/** @type {number} */ n) => /** @type {const} */ ([10 + (n / STEPS) * (w - 40), h - 14 - (errors[n] / errors[0]) * (h - 34)]);
      const last = Math.round(st.step);
      ctx.strokeStyle = C.red;
      ctx.lineWidth = 8;
      ctx.beginPath();
      for (let n = 0; n <= last; n++) ctx.lineTo(...p(n));
      ctx.stroke();
      ctx.beginPath();
      ctx.arc(...p(last), 13, 0, Math.PI * 2);
      ctx.fillStyle = C.red;
      ctx.fill();
    });
    k.fadeIn(curve, 18.1, 0.25);
    const error = k.tag(s4, k.t('error'), { x: 620, y: 585, rot: -4, tape: null, size: 38, bg: '#f6c9c2' });
    k.pop(error, 18.3);
    const step = k.number(s4, { x: 1130, y: 640, size: 54, format: (n) => k.t('step').replace('{n}', n) });
    k.show(step, 18.2);
    for (const e of [field, net, curve]) tl.fromTo(e, { step: 0 }, { step: STEPS }, 18.5, { dur: 2.7, ease: 'power2.in' });
    tl.fromTo(step, { value: 0 }, { value: STEPS }, 18.5, { dur: 2.7, ease: 'power2.in' });
    [600, 740, 880, 1120, 1260, 1400].forEach((x, i) => {
      const t = thread(s4, i % 2 ? 'thread_cheer' : 'thread_paint', x, 990, 160);
      k.pop(t, 18.4 + i * 0.07);
      if (i % 2 === 0) k.boil(t, 18.9, 2.3, { amp: 4, rot: 3, fps: 10 });
      k.hop(t, 21.2 + (i % 3) * 0.08, { h: 44, n: 2 });
    });
    k.confetti(s4, 21.2, { x: 1000, y: 460, n: 18, spread: 300 });

    // ---- 5. come and look inside ----
    const s5 = k.sheetIn(k.scene('bg_desk'), 22.4, { from: 'right' });
    k.pushIn(s5, 22.4, 4.6, 1.03);
    const pc5 = laptop(s5, 1140, 975, 640, 3);
    k.slideIn(pc5.sprite, 22.55, { dx: 700 });
    spin(pc5.screen, 22.4, 4.6, FROZEN - 1);
    const explorer5 = k.sprite(s5, ['explorer_look', 'explorer_cheer'], { x: 680, y: 990, h: 520, z: 5 });
    k.slideIn(explorer5, 22.6, { dx: -600 });
    const crew5 = [thread(s5, 'thread_cheer', 925, 992, 150), thread(s5, 'thread_cheer', 1090, 994, 130)];
    crew5.forEach((t, i) => k.pop(t, 23.0 + i * 0.1));
    const look = k.textArt(s5, 'look', { x: 1000, y: 170, w: 900, h: 290, z: 10 });
    k.pop(look, 23.8, { dur: 0.5 });
    k.sway(look, 24.3, 2.7, { deg: 1.3, period: 2.4 });
    k.flipTo(explorer5, 'explorer_cheer', 23.7);
    k.hop(explorer5, 24.05, { h: 50, n: 2 });
    crew5.forEach((t, i) => k.hop(t, 24.1 + i * 0.1, { h: 44, n: 3 }));
    k.confetti(s5, 23.9, { x: 1000, y: 380, n: 22, spread: 320 });
    const web = k.tag(s5, k.t('web'), { x: 1000, y: 378, rot: -1.5, tape: C.teal, size: 44 });
    web.el.style.zIndex = '9';
    k.pop(web, 24.6);
  },
};
