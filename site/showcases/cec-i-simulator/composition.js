// @ts-check
// CEC-I Simulator, 27 seconds: China's school computer of 1987, and the Chinese in its chips.
//
// 0.0   1987, a school in China. Slippers on, then into the computer room: Computer class!
//       The machine is a keyboard and a computer in one box, 960 yuan, a home TV its screen.
// 5.6   It beeps, says ZHONG HUA XUE XI JI, and waits at BASIC's prompt. PRINT "HELLO", and
//       it answers: many a first program.
// 10.8  Its own idea: press the 中文 key, and two font chips on the main board send
//       out a character, 16 × 16 dots, row by row. 7,445 of them. Chinese, built in!
// 17.0  And, before the bell goes, a game: a listing typed in line by line, RUN, and Snake.
// 22.2  Today, in 3D in your browser. Back to 1987!
//
// The characters' dots are the machine's own, from its font ROMs, and the game is the
// simulator's Snake (screens.js).

import { C } from '../../js/anim/kit.js';
import assets from './assets.js';
import { GLYPHS, dots, drawSnake, snake, text } from './screens.js';

/** @typedef {import('../../js/anim/kit.js').Scene} Scene */
/** @typedef {import('../../js/anim/timeline.js').Props} Props */

/** The TV sprite's screen, as fractions of its width and height. */
const SCREEN = { left: 0.135, top: 0.2, width: 0.545, height: 0.575 };
const HELLO = ']PRINT "HELLO"';
/** Moves of Snake shown, in 3.8 s. */
const MOVES = 60;
/** Lines of the simulator's Snake (js/programs/games.js). */
const LISTING = ['100 GR:POKE 34,20:HOME', '140 GOSUB 500:GOSUB 600', '440 RETURN', ']RUN'];

/** @type {import('../../js/anim/kit.js').Composition} */
export default {
  duration: 27,
  poster: 13.3,
  base: import.meta.url,
  assets,
  strings: {
    en: {
      class: 'Computer\nclass!',
      chinese: 'Chinese,\nbuilt in!',
      back: 'Back to\n1987!',
      year: '1987',
      slippers: 'a school in China: slippers on first',
      price: '960 yuan · your TV is the screen',
      beep: 'beep!',
      name: 'it says its own name',
      first: 'many a first program',
      press: 'press the “Chinese” key',
      dots: '16 × 16 dots, from two font chips',
      count: '7,445 characters and signs',
      gloss: '= China Educational Computer',
      game: 'before the bell: type in a game!',
      web: 'in 3D, in your browser, in ten languages',
    },
    zh: {
      class: '上机课！',
      chinese: '汉字，\n装在芯片里！',
      back: '再上一节\n机房课！',
      year: '1987',
      slippers: '先换拖鞋，再进机房',
      price: '960 元一台，接上电视就能用',
      beep: '嘀——',
      name: '开机先报上名字',
      first: '多少人的第一个程序',
      press: '按下“中文”键',
      dots: '两片字库芯片，16 × 16 点阵',
      count: '7445 个汉字和符号',
      gloss: '按一下“中文”键，不用磁盘',
      game: '下课前，照着书敲一个游戏',
      web: '3D 复原 · 打开浏览器就能玩',
    },
  },

  build(k) {
    const tl = k.tl;

    /**
     * The TV, its screen drawn by `draw`.
     * @param {Scene} scene @param {{ x: number; y: number; w: number }} at @param {Props} props
     * @param {(ctx: CanvasRenderingContext2D, s: Props, w: number, h: number) => void} draw
     */
    const tv = (scene, { x, y, w }, props, draw) => {
      const a = assets.tv;
      const h = (w * a.h) / a.w;
      const sprite = k.sprite(scene, 'tv', { x, y, w, z: 2 });
      const screen = k.canvas(scene, { on: sprite, x: (SCREEN.left - 0.5) * w, y: (SCREEN.top - 1) * h, w: SCREEN.width * w, h: SCREEN.height * h, props }, draw);
      k.show(screen, 0);
      return { sprite, screen };
    };
    /** @param {Scene} scene @param {string} name @param {number} x @param {number} y @param {number} h @param {number} [z] */
    const kid = (scene, name, x, y, h, z = 5) => k.sprite(scene, name, { x, y, h, z });

    // ---- 1. 1987: computer class! ----
    const s1 = k.scene('bg_class');
    k.pushIn(s1, 0, 5.6, 1.04);
    const year = k.tiles(s1, k.t('year'), { x: 1000, y: 145, size: 140, seed: 87 });
    k.slap(year, 0.1, 0.08);
    const slippers = k.sprite(s1, 'slippers', { x: 1000, y: 900, w: 330, z: 6 });
    k.dropIn(slippers, 0.45, { from: -800 });
    const shoes = k.tag(s1, k.t('slippers'), { x: 1000, y: 320, rot: -2, tape: C.red, size: 50 });
    k.pop(shoes, 0.9);
    const girl = kid(s1, 'girl_run', 715, 985, 470);
    k.slideIn(girl, 1.0, { dx: -800 });
    const boy = kid(s1, 'boy_point', 1335, 985, 470);
    k.slideIn(boy, 1.2, { dx: 700 });
    k.hop(girl, 1.7, { h: 46 });
    k.fadeOut(shoes, 2.35, 0.15);
    year.forEach((t) => k.fadeOut(t, 2.35, 0.15));
    k.moveTo(slippers, 2.3, { y: 500, dur: 0.3, ease: 'power2.in' });
    const title = k.textArt(s1, 'class', { x: 1000, y: 195, w: 860, h: 320, z: 10 });
    k.pop(title, 2.45, { dur: 0.5 });
    k.sway(title, 2.95, 2.65, { deg: 1.4, period: 2.2 });
    const tv1 = tv(s1, { x: 1045, y: 775, w: 390 }, {}, () => {});
    k.pop(tv1.sprite, 2.7, { tilt: 5 });
    const cec1 = k.sprite(s1, 'cec', { x: 1045, y: 965, w: 410, z: 3 });
    k.pop(cec1, 2.85, { tilt: 5 });
    const price = k.tag(s1, k.t('price'), { x: 1000, y: 410, rot: 2, tape: C.mustard, size: 46 });
    price.el.style.zIndex = '9';
    k.pop(price, 3.5);
    k.hop(girl, 2.7, { h: 50, n: 2 });
    k.hop(boy, 2.85, { h: 50, n: 2 });
    k.sway(girl, 3.9, 1.7, { deg: 2 });
    k.sway(boy, 4.0, 1.6, { deg: 2 });
    k.confetti(s1, 2.6, { x: 1000, y: 380, n: 18, spread: 300 });

    // ---- 2. switched on: it says its name, and answers ----
    const s2 = k.sheetIn(k.scene('bg_class'), 5.6, { from: 'right' });
    k.pushIn(s2, 5.6, 5.2, 1.03);
    const tv2 = tv(s2, { x: 1108, y: 760, w: 745 }, { boot: 0, chars: 0, out: 0, blink: 0 }, (ctx, s, w, h) => {
      if (s.boot < 1) return;
      const lines = [' ZHONG HUA XUE XI JI', ...(s.boot > 1 ? ['     VERSION 1.1', ''] : [])];
      if (s.boot > 2) lines.push(HELLO.slice(0, Math.max(1, Math.round(s.chars))));
      if (s.out > 0) lines.push('HELLO', ']');
      while (lines.length < 6 && s.boot <= 2) lines.push('');
      text(ctx, lines, w, h, { columns: 21, cursor: s.boot > 2 && s.blink < 1 });
    });
    k.slideIn(tv2.sprite, 5.75, { dx: 0, dy: 700, dur: 0.5 });
    const cec2 = k.sprite(s2, 'cec', { x: 1118, y: 994, w: 500, z: 3 });
    k.slideIn(cec2, 5.85, { dx: 0, dy: 500, dur: 0.5 });
    const typing = kid(s2, 'girl_type', 645, 992, 480);
    k.slideIn(typing, 5.95, { dx: -500 });
    const beep = k.doodle(s2, 'text', { x: 640, y: 420, size: 34, text: k.t('beep'), color: C.red });
    k.pop(beep, 6.5);
    k.fadeOut(beep, 7.4, 0.2);
    k.boil(cec2, 6.5, 0.4, { amp: 4, rot: 1, fps: 14 });
    tl.set(tv2.screen, { boot: 1 }, 6.6);
    tl.set(tv2.screen, { boot: 2 }, 7.0);
    const name = k.tag(s2, k.t('name'), { x: 1000, y: 105, rot: -2, tape: C.teal, size: 54 });
    k.pop(name, 6.9);
    k.fadeOut(name, 8.9, 0.15);
    tl.set(tv2.screen, { boot: 3 }, 7.5);
    tl.fromTo(tv2.screen, { chars: 1 }, { chars: HELLO.length }, 7.9, { dur: 1.0, ease: 'linear' });
    k.boil(typing, 7.9, 1.05, { amp: 3, rot: 1.5, fps: 12 });
    tl.set(tv2.screen, { out: 1 }, 9.1);
    [9.6, 10.4].forEach((t) => {
      tl.set(tv2.screen, { blink: 1 }, t);
      tl.set(tv2.screen, { blink: 0 }, t + 0.4);
    });
    const first = k.tag(s2, k.t('first'), { x: 1000, y: 105, rot: 2, tape: C.mustard, size: 54 });
    k.pop(first, 9.15);
    k.hop(typing, 9.2, { h: 48, n: 2 });
    k.confetti(s2, 9.15, { x: 1060, y: 430, n: 14, spread: 240 });

    // ---- 3. Chinese, built in ----
    const s3 = k.sheetIn(k.scene('bg_paper'), 10.8, { from: 'bottom' });
    k.pushIn(s3, 10.8, 6.2, 1.03);
    // The key, pressed.
    const key = k.tag(s3, '中文', { x: 1000, y: 470, rot: -4, tape: null, size: 150, bg: '#e9d8c8', color: '#4a3f38' });
    Object.assign(/** @type {HTMLElement} */ (key.el.firstElementChild).style, { borderRadius: '0.2em', padding: '0.35em 0.5em 0.42em', boxShadow: '0 0.12em 0 #b79f8d, 0 0.2em 0.14em rgb(74 48 22 / 0.45)', fontWeight: '700' });
    key.el.style.zIndex = '7';
    k.pop(key, 11.0);
    const pressTag = k.tag(s3, k.t('press'), { x: 1000, y: 720, rot: -2, tape: C.red, size: 56 });
    k.pop(pressTag, 11.1);
    k.fadeOut(pressTag, 11.95, 0.15);
    tl.to(key, { sy: 0.86, sx: 0.97 }, 11.55, { dur: 0.07, ease: 'power2.in' });
    tl.to(key, { sy: 1, sx: 1 }, 11.65, { dur: 0.2, ease: 'back.out(3)' });
    const press = k.doodle(s3, 'ticks', { x: 1000, y: 380, size: 170, n: 7, color: C.red, width: 9 });
    k.pop(press, 11.55, { dur: 0.25 });
    k.fadeOut(press, 11.85, 0.15);
    tl.to(key, { x: -330, y: 300, scale: 0.55 }, 11.95, { dur: 0.4, ease: 'power3.inOut' });
    // Two chips send out a character, row by row.
    const chips = k.sprite(s3, 'chips', { x: 690, y: 400, h: 345, anchor: 'center', z: 4 });
    k.pop(chips, 12.1);
    k.boil(chips, 12.5, 1.5, { amp: 3, rot: 1, fps: 14 });
    const grid = { x: 945, y: 145, size: 510 };
    const zhong = k.canvas(s3, { x: grid.x, y: grid.y, w: grid.size, h: grid.size, props: { rows: 0 }, radius: 14, z: 3 }, (ctx, s, w) =>
      dots(ctx, GLYPHS[0], Math.round(s.rows), { x: 13, y: 13, dot: (w - 24) / 16, off: 'rgb(255 255 255 / 0.09)' }));
    Object.assign(zhong.el.style, { background: '#12231f', boxShadow: '0 0 0 12px #fbf7ee, 0 14px 16px 8px rgb(74 48 22 / 0.35)' });
    k.pop(zhong, 12.2, { tilt: 4 });
    const send = [0, 1, 2].map((i) => k.stroke(s3, `M868 ${320 + i * 80} q 28 ${-22 + i * 22} 56 0`, { color: C.mustard, width: 9 }));
    for (let i = 0; i < 4; i++) {
      k.draw(send, 12.45 + i * 0.3, 0.15, { stagger: 0.04 });
      k.undraw(send, 12.64 + i * 0.3, 0.08);
    }
    tl.fromTo(zhong, { rows: 0 }, { rows: 16 }, 12.5, { dur: 0.75, ease: 'linear' });
    const dotsTag = k.tag(s3, k.t('dots'), { x: 1150, y: 765, rot: -2, tape: C.teal, size: 44 });
    k.pop(dotsTag, 12.9);
    // Then its whole name.
    [chips, zhong, dotsTag, key].forEach((e) => k.fadeOut(e, 14.0, 0.18));
    const strip = { x: 550, y: 390, w: 900 };
    const dot = (strip.w - 32) / 84;
    const word = k.canvas(s3, { ...strip, h: dot * 16 + 32, props: { rows: 0 }, radius: 14, z: 3 }, (ctx, s) =>
      GLYPHS.forEach((g, i) => dots(ctx, g, Math.round(s.rows) - i * 16, { x: 16 + i * 17 * dot, y: 16, dot })));
    Object.assign(word.el.style, { background: '#12231f', boxShadow: '0 0 0 12px #fbf7ee, 0 14px 16px 8px rgb(74 48 22 / 0.35)' });
    k.pop(word, 14.15, { tilt: 2 });
    tl.fromTo(word, { rows: 0 }, { rows: 80 }, 14.3, { dur: 1.0, ease: 'linear' });
    const chinese = k.textArt(s3, 'chinese', { x: 1000, y: 195, w: 860, h: 300, z: 10 });
    k.pop(chinese, 15.2, { dur: 0.5 });
    k.sway(chinese, 15.7, 1.3, { deg: 1.4, period: 2.2 });
    k.shake(s3, 15.25, 0.3, 7);
    const gloss = k.tag(s3, k.t('gloss'), { x: 1000, y: 665, rot: -1.5, tape: null, size: 44 });
    k.pop(gloss, 15.0);
    const count = k.tag(s3, k.t('count'), { x: 1000, y: 780, rot: 2, tape: C.mustard, size: 46 });
    k.pop(count, 15.6);
    const wow = kid(s3, 'girl_wow', 635, 995, 330);
    k.pop(wow, 14.4);
    const cheer = kid(s3, 'boy_cheer', 1365, 990, 330);
    k.pop(cheer, 14.5);
    k.hop(wow, 15.3, { h: 40, n: 2 });
    k.hop(cheer, 15.4, { h: 50, n: 2 });
    k.confetti(s3, 15.25, { x: 1000, y: 380, n: 18, spread: 320 });

    // ---- 4. a game, typed in ----
    const s4 = k.sheetIn(k.scene('bg_class'), 17.0, { from: 'right' });
    k.pushIn(s4, 17.0, 5.2, 1.03);
    const moves = snake(100, k.rng(12));
    const all = LISTING.join('\n').length;
    const tv4 = tv(s4, { x: 1000, y: 765, w: 740 }, { chars: 0, move: -1 }, (ctx, s, w, h) => {
      if (s.move < 0) text(ctx, LISTING.join('\n').slice(0, Math.round(s.chars)).split('\n'), w, h, { columns: 23, cursor: true });
      else drawSnake(ctx, moves[Math.min(moves.length - 1, Math.floor(s.move))], w, h);
    });
    k.slideIn(tv4.sprite, 17.15, { dx: 0, dy: 700, dur: 0.5 });
    const cec4 = k.sprite(s4, 'cec', { x: 1000, y: 994, w: 500, z: 3 });
    k.slideIn(cec4, 17.25, { dx: 0, dy: 500, dur: 0.5 });
    const player = kid(s4, 'girl_type', 635, 992, 430);
    k.slideIn(player, 17.35, { dx: -500 });
    const fan = k.sprite(s4, ['boy_point', 'boy_cheer'], { x: 1355, y: 992, h: 420, z: 5 });
    k.slideIn(fan, 17.45, { dx: 500 });
    const game = k.tag(s4, k.t('game'), { x: 1000, y: 105, rot: -2, tape: C.red, size: 54 });
    k.pop(game, 17.6);
    tl.fromTo(tv4.screen, { chars: 0 }, { chars: all }, 17.7, { dur: 1.1, ease: 'linear' });
    k.boil(player, 17.9, 0.95, { amp: 4, rot: 2, fps: 14 });
    tl.fromTo(tv4.screen, { move: 0 }, { move: MOVES }, 19.0, { dur: 3.8, ease: 'linear' });
    k.boil(player, 19.0, 3.2, { amp: 2, rot: 1.5, fps: 8 });
    k.sway(fan, 18.1, 4.1, { deg: 2 });
    // A chirp and a hop at each bite.
    let bites = 0;
    moves.slice(1, MOVES).forEach((m, i) => {
      if (m.coins === moves[i].coins) return;
      const t = 19.0 + ((i + 1) * 3.8) / MOVES;
      if (t > 21.9) return;
      const note = k.doodle(s4, 'text', { x: 1330 + (bites % 2) * 70, y: 330 + (bites % 3) * 60, size: 34, text: bites % 2 ? '♫' : '♪', color: C.red });
      k.pop(note, t, { dur: 0.25 });
      k.fadeOut(note, t + 0.5, 0.2);
      if (bites === 0) k.flipTo(fan, 'boy_cheer', t);
      else if (bites % 2) k.hop(fan, t, { h: 36 });
      bites++;
    });

    // ---- 5. today: back to 1987 ----
    const s5 = k.sheetIn(k.scene('bg_now'), 22.2, { from: 'bottom' });
    k.pushIn(s5, 22.2, 4.8, 1.03);
    const laptop = k.sprite(s5, 'laptop', { x: 1000, y: 945, w: 600, z: 4 });
    k.dropIn(laptop, 22.4, { from: -800 });
    const girl5 = kid(s5, 'girl_wow', 640, 990, 400);
    girl5.poses?.girl_wow.el.style.setProperty('scale', '-1 1');
    k.slideIn(girl5, 22.6, { dx: -500 });
    const boy5 = kid(s5, 'boy_cheer', 1355, 990, 400);
    k.slideIn(boy5, 22.7, { dx: 500 });
    const back = k.textArt(s5, 'back', { x: 1000, y: 185, w: 860, h: 300, z: 10 });
    k.pop(back, 23.2, { dur: 0.5 });
    k.sway(back, 23.7, 3.3, { deg: 1.3, period: 2.4 });
    const web = k.tag(s5, k.t('web'), { x: 1000, y: 400, rot: -1.5, tape: C.teal, size: 46 });
    web.el.style.zIndex = '9';
    k.pop(web, 24.0);
    k.hop(girl5, 23.5, { h: 44, n: 2 });
    k.hop(boy5, 23.6, { h: 54, n: 3 });
    k.sway(girl5, 24.7, 2.3, { deg: 2 });
    k.confetti(s5, 23.3, { x: 1000, y: 380, n: 22, spread: 320 });
  },
};
