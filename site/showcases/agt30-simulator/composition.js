// @ts-check
// AGT-30 Simulator, 27 seconds: the 1968 graphics computer that turned 3D pictures in real
// time, before pixels.
//
// 0.0   1968. In a university graphics lab a student turns a dial, and a cube of light turns
//       with it on the scope, at once. Real-time 3D!
// 5.6   How it draws: no pixels, just lines. A beam, here a firefly, traces the letter A
//       line by line like a pen; the glow fades, so it draws the whole picture again, forty
//       times a second.
// 11.4  What turns it: an analog calculating machine, the hybrid array. Every point goes in
//       upright and comes out turned, in under 4 microseconds. Today a GPU does this job.
// 17.0  The lab's own games, read back from its tapes: Space War, LIFE, and QUBIC, tic-tac-toe
//       on a 4 × 4 × 4 board.
// 22.2  Today, the whole machine in 3D in your browser. Give it a spin!

import { C, El, FONT } from '../../js/anim/kit.js';
import assets from './assets.js';
import { CUBE, GLOW, LETTER_A, QUBIC, beam, life, turn } from './vectors.js';

/** @typedef {import('../../js/anim/kit.js').Scene} Scene */
/** @typedef {import('../../js/anim/kit.js').Composition} Composition */

/** The screens of the scope and the laptop, as fractions of the sprites' width and height. */
const SCOPE = { left: 0.205, top: 0.185, width: 0.592, height: 0.382 };
const LAPTOP = { left: 0.165, top: 0.08, width: 0.668, height: 0.506 };
/** The firefly's light, from the sprite's centre, as fractions of its size. */
const LIGHT = { x: 0.07, y: 0.32 };
const TUBE = '#0a1210';

/** @type {Composition} */
export default {
  duration: 27,
  poster: 8.45,
  base: import.meta.url,
  assets,
  strings: {
    en: {
      real: 'Real-time 3D!',
      lines: 'No pixels.\nJust lines!',
      spin: 'Give it\na spin!',
      year: '1968',
      dial: 'turn the dial, turn the cube',
      again: 'the whole picture, 40 times a second',
      array: 'an analog machine turns every point',
      fast: 'under 4 µs a point',
      gpu: 'today, that’s a GPU’s job',
      tapes: 'the lab’s own games, off its 1970s tapes',
      war: 'Space War',
      life: 'LIFE',
      qubic: 'QUBIC · 4 × 4 × 4',
      web: 'the whole machine, in 3D, in your browser',
    },
    zh: {
      real: '实时三维！',
      lines: '没有像素，\n只有线条！',
      spin: '来，转一转！',
      year: '1968',
      dial: '拧一下旋钮，立方体跟着转',
      again: '整幅画面，每秒重画 40 遍',
      array: '每一个点，都由模拟电路来转',
      fast: '一个点不到 4 微秒',
      gpu: '如今，这归 GPU 来算',
      tapes: '实验室当年的游戏，从老磁带里读了出来',
      war: '太空大战',
      life: '生命游戏',
      qubic: '4 × 4 × 4 立体井字棋',
      web: '整台机器，3D 复原，浏览器里就能玩',
    },
  },

  build(k) {
    const tl = k.tl;

    /**
     * A cutout with a live screen, drawn on by `draw`.
     * @param {Scene} scene @param {'scope' | 'laptop'} name @param {{ left: number; top: number; width: number; height: number }} box
     * @param {{ x: number; y: number; h: number; z?: number }} at
     * @param {import('../../js/anim/timeline.js').Props} props
     * @param {(ctx: CanvasRenderingContext2D, s: import('../../js/anim/timeline.js').Props, w: number, h: number) => void} draw
     */
    const withScreen = (scene, name, box, { x, y, h, z = 3 }, props, draw) => {
      const a = assets[name];
      const w = (h * a.w) / a.h;
      const sprite = k.sprite(scene, name, { x, y, h, z });
      const screen = k.canvas(scene, { on: sprite, x: (box.left - 0.5) * w, y: (box.top - 1) * h, w: box.width * w, h: box.height * h, props }, draw);
      k.show(screen, 0);
      return { sprite, screen };
    };
    /** The cube, turned. @param {CanvasRenderingContext2D} ctx @param {import('../../js/anim/timeline.js').Props} s @param {number} w @param {number} h */
    const drawCube = (ctx, s, w, h) => beam(ctx, CUBE, { x: w / 2, y: h / 2, scale: h * 0.26, by: { x: s.ax, y: s.ay }, width: Math.max(3, h / 62) });
    /** A dark glass panel to draw on, framed like the scope. @param {Scene} scene @param {number} x left @param {number} y top @param {number} size @param {import('../../js/anim/timeline.js').Props} props @param {(ctx: CanvasRenderingContext2D, s: import('../../js/anim/timeline.js').Props, w: number, h: number) => void} draw */
    const glass = (scene, x, y, size, props, draw) => {
      const c = k.canvas(scene, { x, y, w: size, h: size, props, radius: size / 12, z: 3 }, draw);
      Object.assign(c.el.style, { background: TUBE, boxShadow: `0 0 0 ${size / 28}px #cfd3d1, 0 0 0 ${size / 20}px #fbf7ee, 0 16px 16px ${size / 28}px rgb(20 20 30 / 0.35)` });
      return c;
    };

    // ---- 1. 1968: turn the dial, turn the cube ----
    const s1 = k.scene('bg_lab');
    k.pushIn(s1, 0, 5.6, 1.04);
    const tilt = -0.45;
    const scope = withScreen(s1, 'scope', SCOPE, { x: 1215, y: 960, h: 660 }, { ax: tilt, ay: 0.4 }, drawCube);
    k.pop(scope.sprite, 0.05, { tilt: 3 });
    const year = k.tiles(s1, k.t('year'), { x: 760, y: 140, size: 130, seed: 12 });
    k.slap(year, 0.15, 0.08);
    const student = k.sprite(s1, ['student_dial', 'student_cheer'], { x: 695, y: 990, h: 540, z: 5 });
    k.slideIn(student, 0.35, { dx: -600 });
    const dials = k.sprite(s1, 'dials', { x: 900, y: 910, w: 245, z: 6 });
    k.pop(dials, 0.5);
    const dialTag = k.tag(s1, k.t('dial'), { x: 1000, y: 255, rot: -2, tape: C.mustard, size: 48 });
    k.pop(dialTag, 1.0);
    // Each twist of the dial turns the cube at the same moment.
    const twist = [k.stroke(s1, 'M850 690 C 862 640 948 632 976 684', { color: C.red, width: 10 }), k.stroke(s1, 'M938 680 L978 690 L992 648', { color: C.red, width: 10 })];
    [[1.2, 1.0], [2.0, 2.5], [2.8, 1.5]].forEach(([at, to], i) => {
      tl.to(scope.screen, { ay: to, ax: tilt + (i - 1) * 0.25 }, at, { dur: 0.6, ease: 'power2.inOut' });
      k.draw(twist, at, 0.3, { stagger: 0.25 });
      k.undraw(twist, at + 0.6, 0.15);
      k.boil(student, at, 0.6, { amp: 4, rot: 2, fps: 12 });
    });
    k.fadeOut(dialTag, 3.35, 0.2);
    year.forEach((t) => k.fadeOut(t, 3.35, 0.2));
    const real = k.textArt(s1, 'real', { x: 1000, y: 175, w: 940, h: 270, z: 10 });
    k.pop(real, 3.65, { dur: 0.5 });
    k.sway(real, 4.15, 1.45, { deg: 1.3, period: 2.2 });
    tl.to(scope.screen, { ay: 7.4, ax: -0.55 }, 3.5, { dur: 2.1, ease: 'power1.inOut' });
    k.flipTo(student, 'student_cheer', 3.75);
    k.hop(student, 4.1, { h: 50, n: 2 });
    k.confetti(s1, 3.75, { x: 1000, y: 380, n: 18, spread: 300 });

    // ---- 2. no pixels, just lines ----
    const s2 = k.sheetIn(k.scene('bg_dark'), 5.6, { from: 'right' });
    k.pushIn(s2, 5.6, 5.8, 1.03);
    const size = 590;
    const face = { x: 538, y: 180 };
    const scale = size * 0.64;
    const letter = glass(s2, face.x, face.y, size, { p: 0, fade: 1.2 }, (ctx, s, w, h) => {
      beam(ctx, LETTER_A, { x: w / 2, y: h / 2, scale, width: 11, upTo: s.p, fade: s.fade });
    });
    k.pop(letter, 5.8, { tilt: 3 });
    /** Where a point of the A is on the stage. @param {import('./vectors.js').P3} p */
    const place = ([x, y]) => ({ x: face.x + size / 2 + x * scale, y: face.y + size / 2 - y * scale });
    const flySize = 170;
    const start = place(LETTER_A[0].to);
    const fly = k.sprite(s2, 'firefly', { x: start.x - LIGHT.x * flySize, y: start.y - LIGHT.y * flySize, w: flySize, anchor: 'center', z: 8 });
    k.slideIn(fly, 6.0, { dx: -500, dy: -200, dur: 0.5 });
    k.boil(fly, 6.0, 5.4, { amp: 2, rot: 4, fps: 14 });
    /** The beam's round: the picture's lines in turn, the firefly at their end. @param {number} at @param {number} dur */
    const trace = (at, dur) => {
      const points = LETTER_A.map((i) => place(i.to));
      const lengths = LETTER_A.map((it, i) => (it.draw ? Math.hypot(points[i].x - points[i - 1].x, points[i].y - points[i - 1].y) : 0));
      const total = lengths.reduce((a, b) => a + b, 0);
      let t = at;
      LETTER_A.forEach((it, i) => {
        const d = (dur * lengths[i]) / total;
        const to = { x: points[i].x - start.x, y: points[i].y - start.y };
        if (it.draw) tl.to(fly, to, t, { dur: d, ease: 'linear' });
        else tl.set(fly, to, t);
        t += d;
      });
      tl.fromTo(letter, { p: 0 }, { p: 1 }, at, { dur, ease: 'linear' });
    };
    trace(6.6, 2.1);
    // Again and again, faster and faster, until the picture stands still.
    let at = 8.75;
    for (const dur of [0.5, 0.32, 0.2, 0.14]) {
      trace(at, dur);
      at += dur + 0.01;
    }
    tl.to(letter, { fade: 0 }, 8.75, { dur: 1.0, ease: 'linear' });
    k.moveTo(fly, at + 0.05, { x: 330, y: -470, dur: 0.45 });
    const lines = k.textArt(s2, 'lines', { x: 1240, y: 290, w: 470, h: 320, z: 10 });
    k.pop(lines, 9.3, { dur: 0.5 });
    k.sway(lines, 9.8, 1.6, { deg: 1.4, period: 2.2 });
    const wow = k.sprite(s2, 'student_wow', { x: 1312, y: 995, h: 490, z: 5 });
    k.slideIn(wow, 6.3, { dx: 600 });
    k.sway(wow, 6.9, 4.5, { deg: 1.6 });
    k.hop(wow, 9.5, { h: 44 });
    const again = k.tag(s2, k.t('again'), { x: 850, y: 865, rot: -2, tape: C.teal, size: 46 });
    again.el.style.zIndex = '7';
    k.pop(again, 8.9);

    // ---- 3. the analog array turns every point ----
    const s3 = k.sheetIn(k.scene('bg_paper'), 11.4, { from: 'bottom' });
    k.pushIn(s3, 11.4, 5.6, 1.03);
    const title = k.tag(s3, k.t('array'), { x: 1000, y: 105, rot: -1.5, tape: C.red, size: 54 });
    k.pop(title, 11.6);
    const pane = { size: 264, y: 330, in: 534, out: 1202 };
    const angle = -27 * (Math.PI / 180);
    const unit = pane.size * 0.62;
    const [first, second] = [glass(s3, pane.in, pane.y, pane.size, {}, (ctx, _s, w, h) => beam(ctx, LETTER_A, { x: w / 2, y: h / 2, scale: unit, width: 6 })),
      glass(s3, pane.out, pane.y, pane.size, { n: 0, az: angle, ay: 0 }, (ctx, s, w, h) => beam(ctx, LETTER_A.slice(0, Math.round(s.n)), { x: w / 2, y: h / 2, scale: unit, by: { y: s.ay, z: s.az }, width: 6 }))];
    k.pop(first, 11.75, { tilt: 5 });
    k.pop(second, 11.9, { tilt: 5 });
    const array = k.sprite(s3, 'array', { x: 1000, y: 920, h: 700, z: 5 });
    k.dropIn(array, 11.8, { from: -900 });
    k.boil(array, 12.7, 4.3, { amp: 2, rot: 0.5, fps: 10 });
    // Points fly in upright and come out turned.
    LETTER_A.forEach((item, i) => {
      const go = 12.6 + i * 0.13;
      const [ix, iy] = item.to;
      const [ox, oy] = turn(item.to, { z: angle });
      const from = { x: pane.in + pane.size / 2 + ix * unit, y: pane.y + pane.size / 2 - iy * unit };
      const to = { x: pane.out + pane.size / 2 + ox * unit, y: pane.y + pane.size / 2 - oy * unit };
      const dot = k.el(s3.cam.el, 'div', '', { position: 'absolute', left: '-11px', top: '-11px', width: '22px', height: '22px', borderRadius: '50%', background: C.mustard, border: '4px solid #fbf7ee', boxShadow: '0 4px 5px rgb(74 48 22 / 0.4)', zIndex: '4' });
      const e = k.actor(new El(dot, { opacity: 0 }));
      tl.set(e, { opacity: 1 }, go);
      tl.fromTo(e, from, { x: 1000, y: 470 }, go, { dur: 0.35, ease: 'power1.in' });
      tl.to(e, to, go + 0.4, { dur: 0.35, ease: 'power1.out' });
      tl.set(e, { opacity: 0 }, go + 0.78);
      tl.set(second, { n: i + 1 }, go + 0.75);
    });
    const amazed = k.sprite(s3, 'student_wow', { x: 670, y: 995, h: 350, z: 6 });
    amazed.poses?.student_wow.el.style.setProperty('scale', '-1 1');
    k.slideIn(amazed, 12.9, { dx: -500 });
    k.sway(amazed, 13.5, 3.5, { deg: 2 });
    k.hop(amazed, 15.3, { h: 40, n: 2 });
    const fast = k.tag(s3, k.t('fast'), { x: 1000, y: 890, rot: 2, tape: null, size: 48, bg: C.mustard });
    fast.el.style.zIndex = '7';
    k.pop(fast, 13.6);
    // Then the whole letter turns, as long as the dial does.
    const degrees = k.number(s3, { x: pane.out + pane.size / 2, y: 650, size: 58, value: 0, format: (n) => `${Number(n) % 360}°` });
    k.show(degrees, 12.6);
    tl.to(degrees, { value: 27 }, 12.6, { dur: 0.3, ease: 'power2.out' });
    tl.to(second, { az: angle - 2 * Math.PI }, 15.1, { dur: 1.7, ease: 'power1.inOut' });
    tl.to(degrees, { value: 387 }, 15.1, { dur: 1.7, ease: 'power1.inOut' });
    const gpu = k.tag(s3, k.t('gpu'), { x: 1255, y: 800, rot: 3, tape: C.ultra, size: 40, bg: '#a9ecd6' });
    gpu.el.style.zIndex = '8';
    k.pop(gpu, 15.2);

    // ---- 4. the lab's games, off its tapes ----
    const s4 = k.sheetIn(k.scene('bg_lab'), 17.0, { from: 'right' });
    k.pushIn(s4, 17.0, 5.2, 1.03);
    const cells = { cols: 40, rows: 32 };
    const generations = life(['.##', '##.', '.#.'], cells.cols, cells.rows, 60);
    const r = k.rng(1975);
    const stars = Array.from({ length: 26 }, () => [r(), r()]);
    /** Space War: a needle and a wedge round a star. @param {CanvasRenderingContext2D} ctx @param {number} t seconds @param {number} w @param {number} h */
    const war = (ctx, t, w, h) => {
      ctx.fillStyle = GLOW;
      for (const [x, y] of stars) ctx.fillRect(x * w, y * h, 3, 3);
      ctx.shadowColor = 'rgb(140 255 190 / 0.9)';
      ctx.shadowBlur = 10;
      ctx.strokeStyle = GLOW;
      ctx.lineWidth = 4;
      ctx.lineCap = 'round';
      const ray = (/** @type {number} */ x0, /** @type {number} */ y0, /** @type {number} */ x1, /** @type {number} */ y1) => {
        ctx.beginPath();
        ctx.moveTo(x0, y0);
        ctx.lineTo(x1, y1);
        ctx.stroke();
      };
      for (let i = 0; i < 4; i++) {
        const a = t * 5 + (i * Math.PI) / 4;
        ray(w / 2 - Math.cos(a) * 15, h / 2 - Math.sin(a) * 15, w / 2 + Math.cos(a) * 15, h / 2 + Math.sin(a) * 15);
      }
      /** @type {[number, number][][]} */
      const ships = [[[26, 0], [-20, 6], [-20, -6], [26, 0]], [[24, 0], [-16, 15], [-7, 0], [-16, -15], [24, 0]]];
      ships.forEach((shape, i) => {
        const a = t * 1.7 + i * Math.PI + 0.6;
        const [x, y, face0] = [w / 2 + Math.cos(a) * w * 0.33, h / 2 + Math.sin(a) * h * 0.33, a + Math.PI / 2 + 0.25];
        ctx.beginPath();
        for (const [px, py] of shape) ctx.lineTo(x + px * Math.cos(face0) - py * Math.sin(face0), y + px * Math.sin(face0) + py * Math.cos(face0));
        ctx.stroke();
        if (i === 0) for (let b = 1; b <= 4; b++) {
          const d = 40 + b * 24 + ((t * 140) % 24);
          ctx.fillRect(x + Math.cos(face0 + 0.5) * d, y + Math.sin(face0 + 0.5) * d, 5, 5);
        }
      });
    };
    const machine = withScreen(s4, 'scope', SCOPE, { x: 1135, y: 985, h: 720 }, { game: 0, t: 0 }, (ctx, s, w, h) => {
      if (s.game === 0) war(ctx, s.t, w, h);
      else if (s.game === 1) {
        const cw = Math.min(w / cells.cols, h / cells.rows);
        ctx.shadowColor = 'rgb(140 255 190 / 0.9)';
        ctx.shadowBlur = 6;
        ctx.strokeStyle = GLOW;
        ctx.lineWidth = 2.5;
        for (const c of generations[Math.min(generations.length - 1, Math.floor(s.t * 26) + 10)]) {
          ctx.strokeRect(w / 2 + ((c % cells.cols) - cells.cols / 2) * cw + 1.5, h / 2 + (Math.floor(c / cells.cols) - cells.rows / 2) * cw + 1.5, cw - 3, cw - 3);
        }
      } else beam(ctx, QUBIC, { x: w / 2, y: h / 2, scale: h * 0.4, by: { x: 0.5, y: 0.5 + s.t * 0.7 }, width: 3.5 });
    });
    k.slideIn(machine.sprite, 17.15, { dx: 600 });
    const tape = k.sprite(s4, 'tapes', { x: 685, y: 985, h: 620, z: 3 });
    k.slideIn(tape, 17.25, { dx: -500 });
    k.boil(tape, 17.9, 4.3, { amp: 2, rot: 0.6, fps: 12 });
    const tapes = k.tag(s4, k.t('tapes'), { x: 1000, y: 105, rot: -1.5, tape: C.mustard, size: 46 });
    k.pop(tapes, 17.6);
    const player = k.sprite(s4, 'student_cheer', { x: 1370, y: 992, h: 370, z: 5 });
    k.pop(player, 17.8);
    [17.0, 18.9, 20.6].forEach((from, i) => {
      const until = [18.9, 20.6, 22.8][i];
      tl.set(machine.screen, { game: i }, from);
      tl.fromTo(machine.screen, { t: 0 }, { t: until - from }, from, { dur: until - from, ease: 'linear' });
      const name = k.tag(s4, k.t(['war', 'life', 'qubic'][i]), { x: 1130, y: 215, rot: 3 - i * 3, tape: null, size: 52, bg: [C.mustard, '#a9ecd6', '#f6c9c2'][i], font: FONT.hand });
      name.el.style.zIndex = '7';
      k.pop(name, i ? from : 17.7);
      if (i < 2) k.fadeOut(name, until - 0.1, 0.1);
      k.hop(player, i ? from + 0.1 : 18.2, { h: 40 });
    });

    // ---- 5. today: give it a spin ----
    const s5 = k.sheetIn(k.scene('bg_paper'), 22.2, { from: 'bottom' });
    k.pushIn(s5, 22.2, 4.8, 1.03);
    const now = withScreen(s5, 'laptop', LAPTOP, { x: 1145, y: 965, h: 460 }, { ax: tilt, ay: 0 }, drawCube);
    k.dropIn(now.sprite, 22.4, { from: -800 });
    tl.fromTo(now.screen, { ay: 0 }, { ay: 6.5 }, 22.4, { dur: 4.6, ease: 'linear' });
    const student5 = k.sprite(s5, ['student_dial', 'student_cheer'], { x: 685, y: 992, h: 510, z: 5 });
    k.slideIn(student5, 22.5, { dx: -600 });
    const spin = k.textArt(s5, 'spin', { x: 1000, y: 185, w: 900, h: 300, z: 10 });
    k.pop(spin, 23.1, { dur: 0.5 });
    k.sway(spin, 23.6, 3.4, { deg: 1.3, period: 2.4 });
    k.flipTo(student5, 'student_cheer', 23.4);
    k.hop(student5, 23.75, { h: 50, n: 2 });
    k.confetti(s5, 23.2, { x: 1000, y: 380, n: 22, spread: 320 });
    const web = k.tag(s5, k.t('web'), { x: 1060, y: 415, rot: -1.5, tape: C.teal, size: 44 });
    web.el.style.zIndex = '9';
    k.pop(web, 23.9);
  },
};
