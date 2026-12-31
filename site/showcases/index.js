// @ts-check
// The showcases, in the order the page shows them. To add one, follow
// docs/adding-a-showcase.md.

/** @typedef {import('../js/layout.js').Emphasis} Emphasis */
/** @typedef {import('../js/anim/kit.js').Composition} Composition */
/** @typedef {{ en: string; zh: string }} Text */

/**
 * @typedef {object} Showcase
 * @property {string} id the repository's name in lower case; also the folder under showcases/
 * @property {string} repo the GitHub repository
 * @property {{ en: string; zh: string } | null} demo the live demo, if any, in each language
 * @property {Emphasis} emphasis heroes are shown larger than the others
 * @property {string} accent the tile's colour
 * @property {Text} title
 * @property {Text} tagline
 * @property {string[]} tags short, the same in both languages
 * @property {() => Promise<{ default: Composition }>} composition
 */

/** @type {Showcase[]} */
export const SHOWCASES = [
  {
    id: 'glass-gpu',
    repo: 'https://github.com/wixette/glass-gpu',
    demo: { en: 'https://wixette.github.io/glass-gpu/?lang=en', zh: 'https://wixette.github.io/glass-gpu/?lang=zh' },
    emphasis: 'hero',
    accent: '#7df5d2',
    title: { en: 'Glass GPU', zh: 'Glass GPU' },
    tagline: { en: 'See inside a GPU: every thread, every cycle', zh: '看透 GPU：每个线程，每个时钟周期' },
    tags: ['GPU', 'Neural net', '3D'],
    composition: () => import('./glass-gpu/composition.js'),
  },
  {
    id: '8800-simulator',
    repo: 'https://github.com/wixette/8800-simulator',
    demo: { en: 'https://wixette.github.io/8800-simulator/', zh: 'https://wixette.github.io/8800-simulator/' },
    emphasis: 'hero',
    accent: '#4d8dff',
    title: { en: 'Altair 8800 Simulator', zh: 'Altair 8800 模拟器' },
    tagline: { en: 'The 1975 computer that started it all, in your browser', zh: '开启个人电脑时代的机器，在浏览器里' },
    tags: ['8080', 'BASIC', 'Web'],
    composition: () => import('./8800-simulator/composition.js'),
  },
  {
    id: 'leibniz-stepped-reckoner',
    repo: 'https://github.com/wixette/leibniz-stepped-reckoner',
    demo: { en: 'https://wixette.github.io/leibniz-stepped-reckoner/', zh: 'https://wixette.github.io/leibniz-stepped-reckoner/' },
    emphasis: 'hero',
    accent: '#ffb547',
    title: { en: "Leibniz's Stepped Reckoner", zh: '莱布尼茨步进计算器' },
    tagline: { en: 'The first machine for all four sums, in working 3D', zh: '第一台四则运算机器，可以动手转的 3D 模型' },
    tags: ['3D', 'History', 'Web'],
    composition: () => import('./leibniz-stepped-reckoner/composition.js'),
  },
  {
    id: 'jacquard-loom-simulator',
    repo: 'https://github.com/wixette/jacquard-loom-simulator',
    demo: { en: 'https://wixette.github.io/jacquard-loom-simulator/', zh: 'https://wixette.github.io/jacquard-loom-simulator/' },
    emphasis: 'hero',
    accent: '#ff5a4f',
    title: { en: 'Jacquard Loom Simulator', zh: '提花织机模拟器' },
    tagline: { en: 'The punched-card loom where programming began', zh: '打孔卡片织布机：编程从这里开始' },
    tags: ['3D', 'History', 'Web'],
    composition: () => import('./jacquard-loom-simulator/composition.js'),
  },
  {
    id: 'trs-80-simulator',
    repo: 'https://github.com/wixette/trs-80-simulator',
    demo: { en: 'https://wixette.github.io/trs-80-simulator/', zh: 'https://wixette.github.io/trs-80-simulator/' },
    emphasis: 'normal',
    accent: '#4fd8ff',
    title: { en: 'TRS-80 Simulator', zh: 'TRS-80 模拟器' },
    tagline: { en: 'The 1977 computer you could buy in a shop, in 3D', zh: '1977 年开箱即用的家用电脑，3D 版' },
    tags: ['Z80', 'BASIC', '3D'],
    composition: () => import('./trs-80-simulator/composition.js'),
  },
  {
    id: 'cec-i-simulator',
    repo: 'https://github.com/wixette/cec-i-simulator',
    demo: { en: 'https://wixette.github.io/cec-i-simulator/?lang=en', zh: 'https://wixette.github.io/cec-i-simulator/?lang=zh' },
    emphasis: 'normal',
    accent: '#ff8a3d',
    title: { en: 'CEC-I Simulator', zh: '中华学习机模拟器' },
    tagline: { en: 'China’s 1987 school computer, with Chinese built in', zh: '1987 年机房里的那台电脑，自带汉字' },
    tags: ['6502', 'BASIC', '3D'],
    composition: () => import('./cec-i-simulator/composition.js'),
  },
  {
    id: 'agt30-simulator',
    repo: 'https://github.com/wixette/agt30-simulator',
    demo: { en: 'https://wixette.github.io/agt30-simulator/', zh: 'https://wixette.github.io/agt30-simulator/' },
    emphasis: 'normal',
    accent: '#b9cdff',
    title: { en: 'AGT-30 Simulator', zh: 'AGT-30 模拟器' },
    tagline: { en: 'Real-time 3D graphics, as of 1968', zh: '1968 年的实时三维图形计算机' },
    tags: ['Vector CRT', 'History', '3D'],
    composition: () => import('./agt30-simulator/composition.js'),
  },
  {
    id: 'huashuo',
    repo: 'https://github.com/wixette/huashuo',
    demo: null,
    emphasis: 'normal',
    accent: '#2ee6a8',
    title: { en: 'Huashuo', zh: '话说' },
    tagline: { en: 'Multi-voice audiobooks, made on your Mac', zh: '在你的 Mac 上做多角色有声书' },
    tags: ['TTS', 'LLM', 'macOS'],
    composition: () => import('./huashuo/composition.js'),
  },
  {
    id: 'meowlang',
    repo: 'https://github.com/wixette/meowlang',
    demo: { en: 'https://wixette.github.io/meowlang/', zh: 'https://wixette.github.io/meowlang/index.zh.html' },
    emphasis: 'normal',
    accent: '#b388ff',
    title: { en: 'Meowlang', zh: '喵语言' },
    tagline: { en: 'An esoteric programming language for cats', zh: '一门写给猫的编程语言' },
    tags: ['Esolang', 'Web'],
    composition: () => import('./meowlang/composition.js'),
  },
  {
    id: 'p5.anims',
    repo: 'https://github.com/wixette/p5.animS',
    demo: { en: 'https://wixette.github.io/p5.animS/', zh: 'https://wixette.github.io/p5.animS/' },
    emphasis: 'normal',
    accent: '#ff4f8b',
    title: { en: 'p5.animS', zh: 'p5.animS' },
    tagline: { en: 'Watch p5.js shapes draw themselves', zh: '让 p5.js 图形一笔一笔画出来' },
    tags: ['p5.js', 'Library'],
    composition: () => import('./p5.anims/composition.js'),
  },
];
