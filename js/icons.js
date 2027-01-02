// 스킬 아이콘(24×24 도트). 스킬 이름마다 [바탕색, 그림 조각...] 조합으로 그린다.
// 실제 그림으로 바꿀 때는 registerIcon('강타', image)만 호출하면 그 스킬만 교체된다.
import { JOBS } from './jobs/index.js';
import { HIGH } from './high/index.js';
import { RUNES } from './runes.js';
import { RUNE_GLYPHS } from './runeicons.js';
import { GEAR_ART } from './sheets.js';
import { raidForm, SET_GRADE } from './data.js';
import { fill } from './store.js';
const S = 24, OUT = '#14101c';
const made = {}, given = {};
export function registerIcon(name, img) { given[name] = img; }

/* ----- 도화지: 점을 찍은 뒤 바깥에 어두운 테두리를 자동으로 두른다 ----- */
function pad() {
  const px = new Array(S * S).fill(null);
  const dot = (x, y, c) => { x = Math.round(x); y = Math.round(y); if (x >= 0 && y >= 0 && x < S && y < S) px[y * S + x] = c; };
  const R = (x, y, w, h, c) => { for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) dot(x + i, y + j, c); };
  const L = (x, y, x2, y2, c, w = 1) => { const n = Math.max(Math.abs(x2 - x), Math.abs(y2 - y), 1); for (let i = 0; i <= n; i++) R(Math.round(x + (x2 - x) * i / n), Math.round(y + (y2 - y) * i / n), w, w, c); };
  const D = (cx, cy, r, c, ry = r) => { for (let y = -Math.ceil(ry); y <= ry; y++) for (let x = -Math.ceil(r); x <= r; x++) if ((x * x) / (r * r) + (y * y) / (ry * ry) <= 1.05) dot(cx + x, cy + y, c); };
  // 둥근 띠. a0~a1은 각도(도), 0은 오른쪽이고 시계 방향
  const A = (cx, cy, r, a0, a1, c, w = 2, ry = r) => { for (let a = a0; a <= a1; a += 4) { const t = a * Math.PI / 180; for (let k = 0; k < w; k++) dot(cx + Math.cos(t) * (r - k), cy + Math.sin(t) * (ry - k), c); } };
  const M = (rows, x, y, pal) => rows.forEach((r, j) => [...r].forEach((ch, i) => ch !== '.' && dot(x + i, y + j, pal[ch])));   // 글자 그림
  return { px, dot, R, L, D, A, M };
}
/* ----- 그림 조각. (도화지, 주색, 밝은색) ----- */
const GOLD = '#e0b040', WOOD = '#8a5a30', STEEL = '#b8c4d4', WHITE = '#ffffff';
const G = {
  sword: (d, c = STEEL, l = WHITE) => { d.L(8, 14, 18, 4, c, 2); d.L(9, 14, 19, 4, l); d.L(5, 12, 11, 18, GOLD, 2); d.L(4, 18, 7, 15, WOOD, 2); d.R(3, 19, 2, 2, GOLD); },
  swordDown: (d, c = STEEL, l = WHITE) => { d.R(10, 8, 4, 11, c); d.R(11, 8, 1, 12, l); d.R(11, 19, 2, 2, c); d.R(7, 6, 10, 2, GOLD); d.R(11, 2, 2, 4, WOOD); d.R(11, 1, 2, 1, GOLD); },
  dagger: (d, c = STEEL, l = WHITE) => { d.L(10, 12, 16, 6, c, 3); d.L(11, 12, 18, 5, l); d.L(7, 11, 12, 16, GOLD, 2); d.L(5, 17, 8, 14, WOOD, 2); },
  axe: (d, c = STEEL, l = WHITE) => { d.L(6, 19, 16, 5, WOOD, 2); d.D(9, 7, 4.5, c); d.D(17, 12, 4.5, c); d.D(13, 9, 2, WOOD); d.A(9, 7, 4.5, 150, 290, l, 1); d.A(17, 12, 4.5, -20, 110, l, 1); },
  mace: (d, c = GOLD, l = '#fff0a0') => { d.L(5, 19, 13, 11, WOOD, 2); d.D(15, 8, 4.5, c); d.D(14, 7, 1.6, l); for (const [x, y] of [[15, 2], [20, 7], [10, 6], [17, 13]]) d.R(x, y, 2, 2, c); },
  staff: (d, c = '#5ab4ff', l = WHITE) => { d.L(5, 20, 15, 9, WOOD, 2); d.D(17, 7, 3.6, c); d.R(15, 5, 2, 2, l); d.A(17, 7, 5.4, 60, 215, GOLD, 1); },
  bow: (d, c = WOOD) => { d.A(7, 12, 10, -75, 75, c, 2); d.L(9, 3, 9, 21, '#e8e8e0'); d.L(4, 12, 19, 12, '#d8c08a'); d.M(['x..', 'xx.', 'xxx', 'xx.', 'x..'], 19, 10, { x: STEEL }); },
  shield: (d, c, l) => { d.M(['.mmmmmmmmmmmm.', 'mmllllmmmmmmmm', 'mllmmmmmmmmmdm', 'mlmmmmggmmmmdm', 'mlmmmmggmmmmdm', 'mlmmggggggmmdm', 'mlmmggggggmmdm', 'mlmmmmggmmmmdm', 'mlmmmmggmmmmdm', '.mmmmmggmmmdm.', '.mlmmmggmmmdm.', '..mmmmmmmmdm..', '...mmmmmmdm...', '....mmmmdm....', '......mm......'], 5, 4, { m: c, l, d: '#00000055', g: GOLD }); },
  armor: (d, c, l) => { d.M(['.mmm......mmm.', 'mmmmm....mmmmm', 'mlmmmmmmmmmmmm', 'mlmmllmmmmmmmm', 'mm.mlmmgmmm.mm', '...mlmgggmm...', '...mlmmgmmm...', '...mmmmmmmm...', '...gggggggg...', '...mlmmmmmm...', '..mmlmmmmmmm..', '..mmmm..mmmm..'], 5, 6, { m: c, l, g: GOLD }); },
  robe: (d, c, l) => { d.M(['....mmmm....', '..mmmggmmm..', '.mmlmmgmmmm.', 'mmlmmmgmmmmm', 'mm.lmmgmmm.m', 'm..lmmgmm..m', '...gggggg...', '...lmmmmm...', '..mlmmmmmm..', '..mlmmmmmm..', '.mmlmmmmmmm.', '.gggggggggg.'], 6, 6, { m: c, l, g: GOLD }); },
  heart: (d, c = '#e04a50', l = '#ffa0a0') => { d.M(['..mmmm..mmmm..', '.mllmmmmmmmmm.', 'mllmmmmmmmmmmm', 'mlmmmmmmmmmmmm', 'mmmmmmmmmmmmmm', '.mmmmmmmmmmmm.', '..mmmmmmmmmm..', '...mmmmmmmm...', '....mmmmmm....', '.....mmmm.....', '......mm......'], 5, 7, { m: c, l }); },
  arm: (d, c = '#e8b088', l = '#ffd8b8') => { d.D(9, 15, 5, c); d.D(8, 13, 2, l); d.L(12, 15, 18, 14, c, 4); d.L(16, 13, 17, 5, c, 4); d.D(17, 5, 3, c); d.R(16, 4, 2, 1, l); d.R(15, 8, 6, 2, '#c04040'); },
  fist: (d, c = '#e8b088', l = '#ffd8b8') => { d.R(6, 8, 13, 9, c); for (let i = 0; i < 4; i++) { d.R(6 + i * 3, 6, 3, 5, c); d.R(6 + i * 3, 6, 2, 1, l); d.R(8 + i * 3, 7, 1, 4, '#a86a4a'); } d.R(5, 12, 7, 3, l); d.R(8, 17, 9, 4, '#c04040'); },
  eye: (d, c, l = WHITE) => { d.D(12, 12, 9.5, '#f4ecd8', 5.5); d.D(12, 12, 4.2, c); d.D(12, 12, 1.8, OUT); d.R(10, 9, 2, 2, l); d.A(12, 13, 10, 205, 335, c, 2, 8); },
  boot: (d, c = '#8a6038', l = '#c89a60') => { d.R(9, 4, 6, 10, c); d.R(9, 4, 2, 9, l); d.R(9, 12, 10, 6, c); d.D(18, 15, 2.6, c); d.R(8, 18, 13, 2, '#4a3020'); d.R(8, 4, 8, 2, GOLD); },
  wing: (d, c = WHITE, l = '#cfe0ff') => { d.L(8, 7, 2, 4, c, 2); d.L(8, 10, 2, 8, l, 2); d.L(8, 13, 4, 12, c, 2); },
  wings: (d, c = WHITE, l = '#cfe0ff') => { for (const s of [0, 1]) { const X = (x) => s ? 22 - x : x; d.L(X(9), 12, X(2), 5, c, 2); d.L(X(9), 14, X(2), 9, l, 2); d.L(X(9), 16, X(4), 13, c, 2); } },
  slash: (d, c, l = WHITE) => { d.A(6, 20, 15, 275, 355, c, 4); d.A(6, 20, 15, 283, 347, l, 1); },
  claws: (d, c, l = WHITE) => { for (const x of [0, 6, 12]) { d.L(9 + x, 4, 2 + x, 18, c, 2); d.L(9 + x, 5, 4 + x, 15, l); } },
  swirl: (d, c, l = WHITE) => { d.A(12, 12, 10, 20, 170, c, 3); d.A(12, 12, 10, 200, 350, c, 3); d.A(12, 12, 9, 40, 160, l, 1); d.A(12, 12, 9, 220, 340, l, 1); },
  speed: (d, c) => { d.L(1, 7, 7, 7, c); d.L(0, 12, 5, 12, c); d.L(1, 17, 7, 17, c); },
  waves: (d, c) => { d.A(9, 12, 7, -45, 45, c, 2); d.A(9, 12, 11, -45, 45, c, 2); },
  horn: (d) => { d.L(3, 14, 10, 11, GOLD, 3); d.M(['...xx', '.xxxx', 'xxxxx', 'xxxxx', 'xxxxx', 'xxxxx', '.xxxx', '...xx'], 9, 8, { x: '#f0d070' }); d.R(2, 14, 2, 3, WOOD); },
  flame: (d, c = '#ff7a2a', l = '#ffe07a') => { d.M(['......m.....', '.....mm.....', '....mmm..m..', '....mmmm.mm.', '.m.mmmmmmmm.', '.mmmmlmmmmm.', 'mmmmllmmmmmm', 'mmmlllllmmmm', 'mmmlllwllmmm', 'mmmllwwllmmm', '.mmllwwllmm.', '..mmlwwlmm..', '....mmmm....'], 6, 6, { m: c, l, w: WHITE }); },
  fireball: (d, c = '#ff7a2a', l = '#ffe07a') => { d.L(3, 4, 11, 12, '#c8401a', 4); d.L(8, 3, 14, 10, c, 3); d.L(2, 9, 9, 14, c, 3); d.D(14, 15, 6, c); d.D(15, 16, 3.8, l); d.D(15, 16, 1.6, WHITE); },
  rock: (d, c = '#8a4a34', l = '#ffb050') => { d.L(18, 1, 14, 8, l, 3); d.L(21, 4, 16, 10, '#ff6a2a', 3); d.D(10, 15, 6.5, c); d.D(8, 13, 2, '#b87050'); d.L(8, 18, 12, 14, l); d.L(12, 14, 14, 17, l); d.R(6, 16, 2, 1, l); },
  ice: (d, c = '#7ac8ff', l = '#e4f6ff') => { d.L(4, 19, 14, 9, c, 3); d.L(5, 19, 16, 8, l); d.M(['..mmmm', '.mllmm', 'mmllmm', 'mmmmm.', '.mm...'], 14, 4, { m: c, l }); d.R(4, 12, 2, 2, l); d.R(12, 18, 2, 2, l); },
  iceball: (d) => { d.D(13, 13, 7, '#4a9cdc'); d.D(12, 12, 5.6, '#84ccf8'); d.D(10.5, 10.5, 3.2, '#c0ecff'); d.L(14, 9, 17, 14, '#e4f6ff'); d.L(11, 17, 15, 15, '#e4f6ff'); d.R(9, 8, 2, 2, WHITE); },
  icicles: (d) => { for (const [x, h, w] of [[4, 8, 1.6], [8, 13, 2.2], [13, 18, 2.8], [18, 12, 2.2], [21, 7, 1.4]]) for (let y = 0; y < h; y++) { const r = w * (y + 1) / h; d.R(Math.round(x - r), 20 - h + y, Math.max(1, Math.round(r)), 1, '#c0ecff'); d.R(Math.round(x), 20 - h + y, Math.max(1, Math.round(r)), 1, '#4a9cdc'); } d.R(2, 20, 21, 2, '#e4f6ff'); },
  gale: (d, c = '#5a9cd0') => { d.A(12, 12, 10, 200, 330, c, 2, 8); d.A(12, 12, 10, 20, 150, c, 2, 8); d.L(1, 18, 6, 20, c); d.L(18, 3, 22, 5, c); },
  snow: (d, c = '#bfe8ff') => { d.L(12, 2, 12, 21, c); d.L(4, 7, 20, 17, c); d.L(4, 17, 20, 7, c); for (const [x, y] of [[10, 4], [14, 4], [10, 20], [14, 20], [4, 10], [20, 10], [4, 14], [20, 14]]) d.R(x, y, 1, 2, WHITE); d.D(12, 12, 2.4, WHITE); },
  bolt: (d, c = '#ffe04a', l = WHITE) => { d.M(['.....mmmm', '....mmlm.', '...mmlm..', '..mmlm...', '.mmlmmmm.', 'mmllllm..', '...mlm...', '..mlm....', '..mm.....', '.mm......', '.m.......'], 8, 6, { m: c, l }); },
  arcs: (d, c = '#ffe04a') => { d.L(1, 12, 5, 8, c); d.L(5, 8, 8, 12, c); d.L(16, 11, 19, 15, c); d.L(19, 15, 22, 10, c); d.D(2, 12, 1.6, WHITE); d.D(22, 10, 1.6, WHITE); },
  orb: (d, c, l = WHITE) => { d.D(12, 12, 7, c); d.D(9.5, 9.5, 2.2, l); d.A(12, 12, 6, 10, 100, '#00000044', 2); },
  book: (d, c, l) => { d.R(3, 6, 9, 13, c); d.R(12, 6, 9, 13, c); d.R(4, 5, 7, 12, '#f4ecd8'); d.R(13, 5, 7, 12, '#e4d8b8'); for (const y of [8, 10, 12]) { d.R(5, y, 5, 1, l); d.R(14, y, 5, 1, l); } },
  cross: (d, c = GOLD, l = '#fff6c0') => { d.R(10, 3, 4, 18, c); d.R(5, 7, 14, 4, c); d.R(11, 4, 1, 16, l); d.R(6, 8, 12, 1, l); },
  plus: (d, c = '#5ad070', l = '#d0ffd8') => { d.R(9, 4, 6, 16, c); d.R(4, 9, 16, 6, c); d.R(10, 5, 2, 9, l); d.R(5, 10, 9, 2, l); },
  hands: (d) => { d.M(['.....lm.....', '....llmm....', '....llmm....', '...lllmmm...', '...lllmmm...', '...lllmmm...', '..llllmmmm..', '..llllmmmm..', '..llllmmmm..', '.lllllmmmmm.', '.llllkkmmmm.', '..lllkkmmm..', '..wwwwwwww..', '.wwwwwwwwww.', '.cccccccccc.'], 6, 6, { l: '#ffd8b8', m: '#e0a078', k: '#a86a4a', w: '#dfe4ff', c: GOLD }); },
  halo: (d, c = '#ffe88a') => { d.A(12, 4, 7, 0, 360, c, 1, 2.6); },
  rays: (d, c = '#ffe88a') => { for (let a = 0; a < 360; a += 45) { const t = a * Math.PI / 180; d.L(12 + Math.cos(t) * 8.5, 12 + Math.sin(t) * 8.5, 12 + Math.cos(t) * 11, 12 + Math.sin(t) * 11, c); } },
  beam: (d, c = '#ffe88a', l = WHITE) => { d.R(7, 0, 10, 19, c); d.R(10, 0, 4, 19, l); d.D(12, 19, 9, c, 3); d.D(12, 19, 5, l, 1.6); },
  star: (d, c = GOLD, l = '#fff6c0') => { d.M(['......m......', '.....mmm.....', '.....mlm.....', 'mmmmmmlmmmmmm', '.mmllllllmmm.', '..mmlllllmm..', '...mlllmmm...', '..mmllmmmmm..', '..mmmm.mmmm..', '.mmm.....mmm.'], 6, 7, { m: c, l }); },
  dome: (d, c, l = WHITE) => { d.A(12, 14, 10.5, 180, 360, c, 2, 11); d.A(12, 14, 8, 200, 250, l, 1); d.L(1, 15, 22, 15, c); d.L(3, 18, 20, 18, c); },
  stun: (d) => { for (const [x, y] of [[17, 2], [20, 6], [2, 3]]) { d.R(x, y - 1, 1, 3, '#ffe04a'); d.R(x - 1, y, 3, 1, '#ffe04a'); } },
  crack: (d, c = '#5a4030', l = '#ffb050') => { d.R(1, 15, 22, 7, c); d.R(1, 15, 22, 1, '#9a7450'); d.L(11, 15, 8, 18, l, 2); d.L(8, 18, 12, 21, l, 2); d.L(12, 16, 17, 20, l); d.R(4, 11, 3, 3, '#9a7450'); d.R(17, 10, 3, 3, '#9a7450'); },
  wall: (d, c = '#8a94a8', l = '#c4ccd8') => { for (let r = 0; r < 4; r++) for (let k = -1; k < 3; k++) { const x = 3 + k * 7 + (r % 2 ? 3 : 0), x0 = Math.max(3, x), x1 = Math.min(21, x + 6); if (x1 > x0) { d.R(x0, 5 + r * 4, x1 - x0, 3, c); d.R(x0, 5 + r * 4, x1 - x0, 1, l); } } },
  thorns: (d, c = STEEL) => { for (const [x, y, u, v] of [[12, 0, 12, 4], [2, 3, 5, 6], [21, 3, 18, 6], [0, 12, 4, 12], [23, 12, 19, 12], [3, 21, 6, 17], [20, 21, 17, 17]]) d.L(x, y, u, v, c, 2); },
  drop: (d, c = '#d02a3a', l = '#ff9a9a', x = 0, y = 0) => d.M(['...m...', '...m...', '..mmm..', '..mmm..', '.mlmmm.', 'mllmmmm', 'mlmmmmm', '.mmmmm.', '..mmm..'], x + 8, y + 8, { m: c, l }),
  fangs: (d) => { d.R(3, 5, 18, 3, '#b03040'); d.M(['xxx......xxx', 'xxx......xxx', '.xx......xx.', '.xx......xx.', '.x........x.', '.x........x.'], 6, 8, { x: WHITE }); },
  rage: (d, c = '#d04a3a') => { d.D(12, 13, 8, c); d.L(6, 9, 10, 12, OUT, 2); d.L(17, 9, 13, 12, OUT, 2); d.R(7, 12, 3, 2, '#ffe04a'); d.R(14, 12, 3, 2, '#ffe04a'); d.R(8, 17, 8, 2, WHITE); d.R(10, 17, 1, 2, OUT); d.R(13, 17, 1, 2, OUT); d.L(5, 5, 3, 1, '#e8e0d0', 2); d.L(18, 5, 20, 1, '#e8e0d0', 2); },
  hood: (d, c, l) => { d.D(12, 10, 7.5, c, 8); d.R(4, 14, 16, 7, c); d.A(12, 10, 7, 170, 280, l, 1, 7.5); d.D(12, 12, 4.4, OUT, 5); d.R(9, 11, 2, 2, l); d.R(14, 11, 2, 2, l); },
  fan: (d, c = STEEL, l = WHITE) => { for (const [x, y] of [[2, 9], [5, 4], [11, 1], [17, 4], [20, 9]]) { d.L(11, 19, x, y, c, 2); d.L(11, 18, x, y, l); } d.D(12, 19, 2.6, GOLD); },
  arrow: (d, c = STEEL, x = 0, y = 0) => { d.L(4 + x, 19 + y, 17 + x, 6 + y, '#c8a060', 2); d.M(['mmmmm', '.mmmm', '..mmm', '.m.mm', '....m'], 16 + x, 3 + y, { m: c }); d.R(3 + x, 17 + y, 2, 2, WHITE); d.R(5 + x, 20 + y, 2, 2, WHITE); },
  rain: (d, c = '#d8c08a') => { for (const [x, y] of [[4, 1], [10, 4], [16, 0], [20, 7]]) { d.L(x, y, x, y + 9, c); d.R(x - 1, y + 9, 3, 2, STEEL); d.dot(x, y + 11, STEEL); d.R(x - 1, y, 3, 1, WHITE); } d.D(12, 21, 9, '#6a8a3a', 2); },
  trap: (d) => { d.A(12, 15, 9, 180, 360, STEEL, 2, 8); d.R(2, 15, 20, 3, '#7a8494'); for (let i = 0; i < 5; i++) { d.R(3 + i * 4, 12, 2, 3, WHITE); } d.D(12, 18, 3, '#ff7a2a'); d.D(12, 18, 1.2, '#ffe07a'); },
  volcano: (d) => { d.M(['....mmmm....', '...mmllmm...', '...mlllmm...', '..mmmlmmmm..', '.mmmmlmmmmm.', '.mmmllmmmmm.', 'mmmmlmmmmmmm', 'mmmmmmmmmmmm'], 6, 14, { m: '#6a4038', l: '#ff8a2a' }); d.L(11, 13, 7, 3, '#ff7a2a', 2); d.L(12, 13, 12, 2, '#ffe07a', 2); d.L(12, 13, 17, 4, '#ff7a2a', 2); d.D(5, 6, 1.4, '#ffb050'); d.D(19, 8, 1.4, '#ffb050'); },
  skull: (d, c = '#ece4d0', e = '#b06aff') => { d.D(12, 10, 7.5, c, 7); d.R(8, 15, 8, 5, c); d.R(7, 9, 4, 4, OUT); d.R(13, 9, 4, 4, OUT); d.R(8, 10, 2, 2, e); d.R(14, 10, 2, 2, e); d.R(11, 14, 2, 2, OUT); d.R(9, 17, 1, 3, OUT); d.R(12, 17, 1, 3, OUT); d.R(15, 17, 1, 3, OUT); },
  bones: (d) => { for (const [a, b] of [[3, 20], [20, 3]]) { d.L(a, 21, b, 14, '#d8cfb8', 2); d.D(a, 21, 1.5, '#d8cfb8'); } },
  ghost: (d, c = '#c79aff', l = '#f0e0ff') => { d.D(12, 9, 6, c); d.R(6, 9, 13, 8, c); for (const x of [6, 11, 16]) d.R(x, 17, 3, 3, c); d.R(8, 8, 3, 3, OUT); d.R(14, 8, 3, 3, OUT); d.A(12, 9, 6, 180, 260, l, 1); d.D(12, 14, 1.5, OUT); },
  scythe: (d) => { d.L(6, 21, 15, 4, WOOD, 2); d.A(8, 12, 10, 235, 325, STEEL, 3, 9); d.A(8, 12, 10, 240, 320, WHITE, 1, 9); },
  curse: (d, c = '#b06aff', l = '#e8c8ff') => { d.A(12, 12, 10, 0, 360, c, 1); d.L(12, 3, 19, 16, c); d.L(19, 16, 4, 9, c); d.L(4, 9, 20, 9, c); d.L(20, 9, 5, 16, c); d.L(5, 16, 12, 3, c); d.D(12, 11, 2, l); },
  hourglass: (d, c = '#5ab4ff') => { d.R(6, 3, 12, 2, GOLD); d.R(6, 19, 12, 2, GOLD); d.M(['mmmmmmmmmm', '.mccccccm.', '..mccccm..', '...mccm...', '....cc....', '...mccm...', '..m.cc.m..', '.m..cc..m.', 'm.cccccc.m', 'mccccccccm'], 7, 5, { m: '#dfe8f0', c }); d.R(7, 15, 10, 4, c); },
  cycle: (d, c, l = WHITE) => { d.A(12, 12, 9, 200, 340, c, 3); d.A(12, 12, 9, 20, 160, c, 3); d.M(['m....', 'mm...', 'mmmmm', 'mmmm.'], 18, 9, { m: l }); d.M(['.mmmm', 'mmmmm', '...mm', '....m'], 1, 11, { m: l }); },
  tri: (d) => { d.D(12, 6, 4, '#ff7a2a'); d.D(6, 16, 4, '#7ac8ff'); d.D(18, 16, 4, '#ffe04a'); for (const [x, y] of [[11, 5], [5, 15], [17, 15]]) d.R(x, y, 2, 2, WHITE); },
  poison: (d) => { G.drop(d, '#6ad04a', '#d8ffb0', 6, 5); G.drop(d, '#6ad04a', '#d8ffb0', -7, 7); },
  target: (d, c = '#ff5a5a') => { d.A(12, 12, 9.5, 0, 360, c, 2); d.D(12, 12, 2, c); for (const [x, y, w, h] of [[11, 0, 2, 6], [11, 18, 2, 6], [0, 11, 6, 2], [18, 11, 6, 2]]) d.R(x, y, w, h, c); },
  wind: (d, c = '#c8f0e0') => { d.L(2, 8, 15, 8, c, 2); d.A(15, 5, 4, -160, 90, c, 2); d.L(1, 13, 18, 13, c, 2); d.L(4, 18, 12, 18, c, 2); d.A(12, 20, 2.5, -90, 90, c, 1); },
  up: (d, c = '#8aff8a') => { d.M(['...m...', '..mmm..', '.mmmmm.', 'mmmmmmm', '..mmm..', '..mmm..', '..mmm..'], 16, 1, { m: c }); },
  // 이름과 모습을 맞추며 더한 것: 성문 부수는 통나무, 솟는 쇠기둥, 묘비, 해 망치, 여러 빛깔의 주먹
  ram: (d) => { d.R(0, 11, 17, 6, WOOD); d.R(0, 11, 17, 1, '#c89a60'); d.R(4, 11, 2, 6, GOLD); d.R(11, 11, 2, 6, GOLD); d.R(17, 10, 3, 8, STEEL); d.R(20, 12, 3, 4, WHITE); d.L(5, 4, 5, 10, '#d8c08a'); d.L(12, 4, 12, 10, '#d8c08a'); },
  pillars: (d, c = '#8a98ac', l = '#e4ecf4') => { for (const [x, y] of [[3, 10], [9, 3], [16, 7]]) { d.R(x, y + 2, 5, 19 - y, c); d.R(x, y + 2, 1, 19 - y, l); d.R(x + 1, y, 3, 2, l); } d.R(1, 20, 22, 2, '#5a4030'); },
  tomb: (d, c = '#8a86a8', l = '#d8d0f0') => { d.D(12, 9, 6, c); d.R(6, 9, 13, 11, c); d.R(6, 9, 1, 10, l); d.A(12, 9, 6, 190, 260, l, 1); d.R(11, 7, 2, 9, OUT); d.R(8, 9, 8, 2, OUT); d.R(3, 20, 19, 2, '#4a4468'); },
  sunHammer: (d, c = '#ffb02a', l = '#fff6c0') => { d.L(4, 20, 12, 12, WOOD, 2); d.D(15, 8, 6, c); d.D(15, 8, 4, l); for (let a = 0; a < 360; a += 45) { const t = a * Math.PI / 180; d.R(15 + Math.cos(t) * 7.4, 8 + Math.sin(t) * 7.4, 2, 2, c); } },
  colorFist: (d) => { ['#ff5a7a', '#ffc83a', '#5ad070', '#4ab0ff'].forEach((c, i) => { d.R(4 + i * 4, 6, 4, 12, c); d.R(4 + i * 4, 6, 4, 1, WHITE); d.R(7 + i * 4, 11, 1, 7, '#00000066'); }); d.R(8, 0, 8, 6, '#b06aff'); d.R(8, 0, 2, 6, '#e0b0ff'); d.L(1, 22, 4, 19, WHITE, 2); d.L(21, 22, 19, 19, WHITE, 2); },
  // 장비 부위
  helmet: (d, c = STEEL, l = WHITE) => { d.D(12, 10, 7, c); d.R(5, 10, 14, 9, c); d.R(7, 6, 2, 9, l); d.R(9, 11, 9, 2, OUT); d.R(12, 13, 2, 6, OUT); d.R(11, 2, 3, 8, GOLD); },
  hat: (d, c, l) => { for (let i = 0; i < 13; i++) d.R(12 - i / 2.4, 4 + i, 1 + i / 1.2, 1, c); d.R(10, 8, 2, 8, l); d.R(6, 15, 12, 2, GOLD); d.D(12, 18, 9.5, c, 2); },
  crown: (d, c = GOLD, l = '#fff6c0') => { d.R(5, 12, 14, 7, c); for (const x of [5, 11, 17]) d.R(x, 6, 2, 7, c); d.R(5, 13, 14, 1, l); d.R(11, 4, 2, 2, WHITE); d.R(11, 15, 2, 3, '#5ab4ff'); },
  glove: (d, c, l) => { for (let i = 0; i < 4; i++) d.R(7 + i * 3, 4 + (i === 0 || i === 3 ? 1 : 0), 2, 8, c); d.R(7, 9, 11, 7, c); d.L(4, 10, 7, 14, c, 2); d.R(8, 10, 2, 5, l); d.R(7, 16, 11, 4, GOLD); },
  legs: (d, c, l) => { d.R(6, 4, 12, 5, c); d.R(6, 8, 5, 12, c); d.R(13, 8, 5, 12, c); d.R(7, 5, 1, 14, l); d.R(14, 9, 1, 10, l); d.R(6, 4, 12, 2, GOLD); d.R(7, 13, 3, 2, GOLD); d.R(14, 13, 3, 2, GOLD); },
  band: (d, c = GOLD, l = '#ff6a7a') => { d.A(12, 14, 7, 0, 360, c, 2); d.A(12, 14, 7, 180, 250, '#fff6c0', 1); d.D(12, 6, 3, l); d.R(11, 4, 1, 2, WHITE); },
  earring: (d, c = GOLD, l = '#5ad0c0') => { d.A(12, 7, 4, 0, 360, c, 1); d.R(11, 11, 2, 3, c); d.D(12, 17, 3.4, l, 4); d.R(10, 15, 1, 3, WHITE); },
  quiver: (d) => { for (const x of [9, 12, 15]) { d.R(x, 2, 1, 8, '#d8c08a'); d.R(x - 1, 2, 3, 3, '#e04a50'); } d.R(8, 8, 9, 13, WOOD); d.R(9, 9, 2, 11, '#b8804a'); d.R(8, 10, 9, 2, GOLD); d.R(8, 18, 9, 1, GOLD); },
  cup: (d, c = GOLD, l = '#fff6c0') => { d.R(6, 4, 12, 7, c); d.D(12, 10, 5.5, c, 4); d.R(11, 13, 3, 5, c); d.R(7, 18, 10, 2, c); d.R(7, 5, 2, 6, l); d.R(11, 7, 3, 3, '#d02a3a'); },
  ring: (d, c, l = WHITE) => { d.A(12, 18, 11, 0, 360, c, 2, 4.5); d.A(12, 18, 11, 200, 340, l, 1, 4.5); },
  leafBig: (d, c, l) => { for (let i = 0; i < 11; i++) { const w = Math.round(4.4 * Math.sin((i + 1) / 12 * Math.PI)); d.R(6 + i, 17 - i - w, 1, w * 2 + 1, c); } d.L(5, 18, 15, 8, l); d.L(10, 13, 10, 9, l); d.L(10, 13, 14, 13, l); },
  orb4: (d) => { for (const [x, y, c, l] of [[12, 6, '#ff7a2a', '#ffe07a'], [18, 12, '#5ab4ff', '#e4f6ff'], [12, 18, '#c89858', '#ffe0a8'], [6, 12, '#8af0c0', '#ffffff']]) { d.D(x, y, 3.4, c); d.D(x - 1, y - 1, 1.1, l); } },
  antler: (d, c = GOLD, l = '#fff6c0') => { for (const s of [0, 1]) { const X = (x) => s ? 23 - x : x; for (const [a, b, e, f] of [[10, 20, 7, 13], [7, 13, 3, 9], [3, 9, 3, 3], [7, 13, 8, 5]]) d.L(X(a), b, X(e), f, c, 2); d.L(X(7), 12, X(8), 5, l); } },
  eye2: (d, c) => { for (const x of [8, 14]) { d.R(x, 12, 3, 4, c); d.R(x, 12, 1, 1, '#fff'); } },
  leaf: (d) => { d.R(15, 17, 5, 3, '#4a9a4a'); d.R(17, 15, 4, 4, '#7ad06a'); },
};
// 스킬 이름 → [바탕색, [조각, 주색, 밝은색], ...]. 뒤에 적은 조각이 위에 그려진다.
const ICONS = {
  // 전사
  강타: ['#7a2c24', ['slash', '#ff9a4a'], ['sword']], 회전베기: ['#7a4a1c', ['swirl', '#ffd27a'], ['dagger']], 돌진: ['#5a3a1c', ['speed', '#ffd27a'], ['boot']], 전투함성: ['#7a2430', ['waves', '#ffd27a'], ['horn']],
  '단련된 몸': ['#3a4a2c', ['arm']], '무기 숙련': ['#4a3a24', ['sword'], ['up']], '갑옷 숙련': ['#2c3c54', ['armor', '#8a98b0', '#dfe8f4'], ['up']], '전투 호흡': ['#24504a', ['wind']],
  '방패 강타': ['#24406a', ['shield', '#4a7ac8', '#a8ccff'], ['stun']], '수호의 방패': ['#1c3a6a', ['dome', '#9ac4ff'], ['heart', '#4a8ae0', '#c8e4ff']], '응징의 일격': ['#3a3060', ['crack', '#4a4a6a', '#9ac4ff'], ['swordDown']],
  철벽: ['#2c3448', ['wall']], 반격: ['#34304a', ['thorns'], ['shield', '#8a4a4a', '#e0a0a0']], 불굴: ['#5a2c1c', ['flame'], ['heart']],
  '피의 일격': ['#4a1018', ['sword', '#d84a50', '#ffc0c0'], ['drop', '#d02a3a', '#ff9a9a', 5, 6]], '대지 가르기': ['#4a2c18', ['crack'], ['swordDown']], 광폭화: ['#5a1410', ['flame', '#c8301a', '#ff7a2a'], ['rage']],
  분노: ['#6a1c14', ['fist'], ['stun']], '피의 갈증': ['#3a0c18', ['fangs'], ['drop', '#d02a3a', '#ff9a9a', 1, 6]], 난폭함: ['#5a2410', ['claws', '#ff6a3a']],
  '방벽 돌진': ['#2c4a7a', ['speed', '#9ac4ff'], ['shield', '#5a88d0', '#c8e0ff']], '무쇠 파동': ['#34405a', ['ring', '#b8c4d4'], ['pillars']], '성채의 심판': ['#283a6a', ['wall'], ['swordDown', '#9ac4ff']],
  '성벽 체질': ['#3a4458', ['wall'], ['heart']], '되받는 방패': ['#2c3a5a', ['thorns', '#9ac4ff'], ['shield', '#6a7a9a', '#dfe8f4']], '전열 유지': ['#24406a', ['dome', '#9ac4ff'], ['shield', '#4a7ac8', '#a8ccff']],
  '상처 벌리기': ['#4a0c14', ['claws', '#ff4a4a'], ['drop', '#d02a3a', '#ff9a9a', 5, 6]], '피의 소용돌이': ['#5a1018', ['swirl', '#e03a3a', '#ffb0b0'], ['drop', '#d02a3a', '#ff9a9a', 1, 0]], '붉은 종말': ['#3a0808', ['rays', '#ff5a3a'], ['glacier', '#c01828', '#ffb0a0']],
  '끓는 피': ['#6a1410', ['flame', '#e0301a', '#ff9a5a'], ['drop']], '전장의 굶주림': ['#4a1a10', ['fangs'], ['axe']], '광란의 흐름': ['#5a1a14', ['speed', '#ff6a4a'], ['fist']],
  '내려찍기': ['#6a3018', ['crack'], ['swordDown', '#ffc06a']], '땅울림': ['#4a3420', ['ring', '#c89a60'], ['crack']], '숨 고르기': ['#24504a', ['wind'], ['heart']],
  '굳센 근육': ['#4a3a24', ['arm'], ['up']], '무기 단련': ['#4a3424', ['flame'], ['sword']], '빈틈 찾기': ['#4a2420', ['target', '#ffc06a'], ['sword']],
  '성문 강타': ['#24406a', ['castle', '#6a9ae0', '#e4f0ff'], ['ram']], '무너지는 성벽': ['#3a3444', ['wall'], ['crack', '#4a4a5a', '#d4e6ff']], '천년 요새': ['#1c3060', ['dome', '#d4e6ff'], ['wall']],
  '요새의 심장': ['#2c3c5a', ['wall', '#5a7ab0', '#a8c8f0'], ['heart']], '가시 성벽': ['#34304a', ['wall'], ['thorns', '#d4e6ff']], '물러섬 없는 행진': ['#2c4a7a', ['cycle', '#d4e6ff'], ['boot']],
  '핏빛 도약': ['#4a0c14', ['speed', '#ff4a4a'], ['axe', '#d84a50', '#ffc0c0']], '적월 난무': ['#30080c', ['orb', '#d02a2a', '#ff9a8a'], ['claws', '#ffb0a0']], '전장의 종언': ['#4a0808', ['rays', '#ff3a3a'], ['swordDown', '#ff5a4a', '#ffd0c0']],
  '투신의 피': ['#5a1010', ['drop'], ['up', '#ff8a6a']], '핏빛 갑주': ['#3a0c14', ['armor', '#b03038', '#ff9a8a'], ['up', '#ff8a6a']], '멎지 않는 북소리': ['#5a1414', ['cycle', '#ff3a3a'], ['horn']],
  // 도적
  급소찌르기: ['#5a1c2c', ['target'], ['dagger']], 연속베기: ['#24483a', ['claws', '#8ae07a']], 그림자걸음: ['#2a2444', ['speed', '#a88aff'], ['boot', '#4a3a6a', '#8a78b8']], 칼날폭풍: ['#1c4a44', ['swirl', '#8af0c8'], ['fan']],
  '예리한 감각': ['#3a4a1c', ['eye', '#7ab83a']], '단검 숙련': ['#3a3a24', ['dagger'], ['up']], '가벼운 발': ['#24504a', ['boot'], ['wing']], '재빠른 손': ['#3a4458', ['speed', '#b8d4ff'], ['fist']],
  '그림자 베기': ['#241a3a', ['slash', '#a06aff'], ['dagger', '#8a6ac8', '#e0c8ff']], 은신: ['#1c1a30', ['hood', '#4a4468', '#b8a8ff']], '천 개의 칼날': ['#3a1c4a', ['rays', '#d08aff'], ['fan']],
  '치명적인 급소': ['#5a1420', ['target'], ['skull', '#ece4d0', '#ff4a4a']], '독 바른 칼': ['#1c3a1c', ['dagger', '#7ac86a', '#d8ffb0'], ['poison']], '암살 본능': ['#3a1430', ['eye', '#d03a5a']],
  '강철 화살': ['#3a4a2c', ['arrow']], '폭발 덫': ['#4a3018', ['trap']], 화살비: ['#24403a', ['rain']], '활 숙련': ['#3a4424', ['bow'], ['up']], '매의 눈': ['#4a3c14', ['eye', '#e0a020']], 속사: ['#2c4a30', ['arrow', STEEL, 2, -2], ['arrow', STEEL, -4, 2]],
  '어둠 찌르기': ['#1c1438', ['speed', '#a06aff'], ['dagger', '#8a6ac8', '#e0c8ff']], '그믐 난무': ['#2a1444', ['claws', '#b07aff'], ['dagger']], '달을 삼킨 칼': ['#14142c', ['orb', '#e0d8a0'], ['slash', '#8a4ae0']],
  '밤의 눈': ['#1c1a38', ['eye', '#8a5ae0']], '깊은 상처': ['#3a1030', ['claws', '#e04a7a'], ['drop']], '그림자 이음': ['#241a3a', ['target'], ['dagger', '#8a6ac8', '#e0c8ff']],
  '회오리 화살': ['#1c4a3c', ['swirl', '#a8f0c0'], ['arrow']], '바람길 사격': ['#24504a', ['wind'], ['arrow']], '폭풍의 눈': ['#1c3a44', ['rain'], ['eye', '#4ac0a0']],
  '바람 읽기': ['#2c5044', ['wind'], ['leaf']], '폭풍 활시위': ['#24443a', ['rays', '#a8f0c0'], ['bow']], 순풍: ['#1c4a3c', ['arrow'], ['wing']],
  '발목 긋기': ['#4a2030', ['slash', '#a8e8a0'], ['boot']], '독 단지': ['#1c3a1c', ['orb', '#6a4a30', '#c89a60'], ['poison']], '칼날 던지기': ['#24443a', ['speed', '#a8e8a0'], ['fan']],
  '밝은 귀': ['#2c4a3a', ['waves', '#a8e8a0'], ['hood', '#3a6a4a', '#d0ffc0']], '추격 본능': ['#3a4a1c', ['speed', '#d0e88a'], ['eye', '#7ab83a']], '급소 공부': ['#4a3a24', ['book', '#4a6a3a', '#8aa87a'], ['target']],
  '월식 걸음': ['#14102c', ['orb', '#e0d8a0'], ['boot', '#4a3a6a', '#9a5aff']], '빛을 벤 자리': ['#24184a', ['rays', '#ffe07a'], ['slash', '#ffc83a']], '그림자 장례': ['#100c20', ['dome', '#9a5aff'], ['tomb']],
  '월식의 눈': ['#14102c', ['rays', '#9a5aff'], ['eye', '#5a2ac0', '#ffe07a']], '소리 없는 숨': ['#1c1a38', ['wind', '#8a78c8'], ['hood', '#3a3458', '#c8b8ff']], '꼬리 무는 그림자': ['#1c1438', ['cycle', '#9a5aff'], ['hood', '#4a4468', '#c8b8ff']],
  '벼락 화살': ['#1c3a5a', ['arrow'], ['bolt', '#ffe04a', '#ffffff']], '갈라지는 돌풍': ['#1c4a50', ['wind', '#8ae8e0'], ['fan']], '하늘을 덮는 화살': ['#1c2c50', ['rays', '#8ae8e0'], ['rain', '#8ae8e0']],
  '먹구름의 눈': ['#24344a', ['arcs'], ['eye', '#3a9ac8']], '질긴 시위': ['#2c4a50', ['bow'], ['bolt', '#8ae8e0']], '몰아치는 바람': ['#1c4a50', ['cycle', '#8ae8e0'], ['arrow']],
  // 마법사
  화염구: ['#5a1c10', ['fireball']], '얼음 구슬': ['#143a5a', ['speed', '#7ac8ff'], ['iceball']], 연쇄번개: ['#3a3464', ['arcs'], ['bolt']], 운석: ['#3a1420', ['rock']],
  '마력 확장': ['#1c2c6a', ['rays', '#7ab4ff'], ['orb', '#3a7ae0']], '지팡이 숙련': ['#34285a', ['staff'], ['up']], 명상: ['#24305a', ['book', '#4a5ac0', '#7a88d0']], '마법 갑옷': ['#2c2464', ['robe', '#6a5ad0', '#b8acff']],
  '용암 분출': ['#4a1410', ['volcano']], '블리자드': ['#1c4a6a', ['gale'], ['snow']], '천둥 사슬': ['#2a2050', ['rays', '#ffe04a'], ['arcs'], ['bolt', '#8ac4ff']],
  '원소 친화': ['#30304a', ['tri']], '마력 순환': ['#1c3460', ['cycle', '#5a9aff'], ['drop', '#4a8ae0', '#c8e4ff']], '빠른 영창': ['#3c2c50', ['hourglass']],
  '불의 정령': ['#5a2010', ['flame'], ['eye2', '#3a1008']], '물의 정령': ['#143a6a', ['drop', '#3a90e8', '#c8ecff', 0, -1], ['waves', '#a8e0ff']], '바람의 정령': ['#1c4a3c', ['wind', '#c8f8e0'], ['wing', '#a8f0c8', '#e8fff4']],
  '정령 친화': ['#1c4440', ['hands'], ['orb4']], '나눠 쉬는 숨': ['#16404a', ['cycle', '#6ae0d0'], ['leafBig', '#6ad88a', '#d0ffd8']], '깊은 유대': ['#1c3c38', ['ring', '#6ae8c8'], ['heart', '#4ad0b0', '#d8fff0']],
  '타오르는 숨결': ['#5a1810', ['waves', '#ffb050'], ['flame']], '서리 결박': ['#1c4468', ['snow'], ['ring', '#7ac8ff']], '하늘 벼락': ['#2c2858', ['beam', '#8ac4ff'], ['bolt']],
  '불의 인장': ['#4a1c14', ['curse', '#ff7a2a', '#ffe07a'], ['flame']], '서리의 인장': ['#143a5a', ['curse', '#7ac8ff', '#e4f6ff'], ['ice']], '원소 순환': ['#30304a', ['hourglass', '#ffd27a'], ['tri']],
  '땅의 정령': ['#3c2c1c', ['wall', '#a07848', '#dcb880'], ['leafBig', '#6ab04a', '#c8f0a0']], '정령 합창': ['#1c3c44', ['waves', '#a8ffe8'], ['orb4']], '뿌리 깊은 분노': ['#24381c', ['crack', '#4a3420', '#b0f060'], ['thorns', '#7ac04a']],
  '상급 계약': ['#1c4440', ['book', '#2a8a80', '#a8f0e0'], ['up']], '정령의 그릇': ['#1c3a44', ['cup', '#6ad0c0', '#e0fff8'], ['drop', '#5ab4ff', '#e4f6ff', 0, -3]], '이어지는 노래': ['#1c4038', ['claws', '#8affd8'], ['leafBig', '#6ad88a', '#d0ffd8']],
  '마력탄': ['#24306a', ['speed', '#9ab8ff'], ['orb', '#5a7ae0']], '고드름': ['#1c4468', ['icicles']], '마나쉴드': ['#24306a', ['dome', '#9ab8ff'], ['orb', '#5a7ae0']],
  '깊은 샘': ['#1c3460', ['ring', '#7ab4ff'], ['drop', '#4a8ae0', '#c8e4ff']], '주문 연마': ['#34285a', ['book', '#4a5ac0', '#7a88d0'], ['up']], '고요한 집중': ['#2c2464', ['halo', '#9ab8ff'], ['eye', '#5a7ae0']],
  '태초의 불': ['#5a1408', ['rays', '#ffe07a'], ['flame', '#ff5a1a', '#ffe07a']], '만년설': ['#1c3a6a', ['snow'], ['ice']], '별무리 낙하': ['#1c1848', ['rain', '#ffe6a0'], ['star']],
  '만상의 이치': ['#30305a', ['rays', '#ffe6a0'], ['tri']], '마르지 않는 마력': ['#1c2c6a', ['cycle', '#7ab4ff'], ['orb', '#5a8ae0']], '돌고 도는 별': ['#2c2850', ['cycle', '#ffe6a0'], ['star']],
  '왕의 숨결': ['#143c50', ['wind', '#8ae8ff'], ['crown', '#ffd86a', '#fff6c0']], '정령 행진': ['#1c4440', ['speed', '#a8ffe8'], ['orb4']], '네 왕의 강림': ['#3c3418', ['rays', '#ffe6a0'], ['orb4'], ['crown', '#ffd86a', '#fff6c0']],
  '왕과의 약속': ['#3a3418', ['crown', '#ffd86a', '#fff6c0'], ['ring', '#8affd8']], '자연의 갑옷': ['#1c4430', ['armor', '#4a9a6a', '#b8f0c8'], ['leafBig', '#a8e070', '#f0ffd8']], '멈추지 않는 계절': ['#1c3c40', ['cycle', '#ffd27a'], ['orb4']],
  // 성직자
  신성타격: ['#5a4a1c', ['rays'], ['cross']], 치유: ['#1c4a2c', ['plus']], 축복: ['#5a4a2c', ['halo'], ['hands']], 심판: ['#4a3c1c', ['beam']],
  기도: ['#34406a', ['hands']], '철퇴 숙련': ['#4a3a24', ['mace'], ['up']], '신앙의 힘': ['#2c4a3a', ['halo'], ['heart', '#5ad070', '#d0ffd8']], '굳은 믿음': ['#4a3024', ['book', '#a03a3a', '#c8a878'], ['cross']],
  '빛의 장막': ['#2c3c7a', ['dome', '#cfe0ff'], ['star']], '성스러운 파동': ['#1c4a5a', ['ring', '#8ae0ff'], ['plus', '#f0d060', '#fff6c0']], '천상의 빛': ['#3c4a8a', ['beam', '#cfe0ff'], ['wings']],
  자비: ['#5a2c44', ['wings'], ['heart', '#ff8ab0', '#ffe0ec']], '신성 집중': ['#4a4420', ['rays'], ['orb', '#f0c840']], '신의 가호': ['#34406a', ['wings'], ['shield', '#d8dcf0', '#ffffff']],
  '성스러운 강타': ['#5a3c14', ['slash', '#ffe07a'], ['mace']], '신성 지대': ['#4a4414', ['ring', '#ffe07a'], ['cross']], '빛의 돌격': ['#5a4a14', ['speed', '#ffe88a'], ['lance', '#f0c84a', '#fff6c0']],
  성검: ['#3c4060', ['rays'], ['swordDown', '#ffe88a']], '신성한 갑옷': ['#4a4430', ['armor', '#e0c060', '#fff6c0']], '빛의 보답': ['#4a2c2c', ['rays'], ['heart']],
  '여명의 빛': ['#5a4a34', ['rays', '#fff2c8'], ['orb', '#ffd890']], '은총의 비': ['#2c4a7a', ['rain', '#cfe0ff'], ['plus']], '첫 새벽': ['#5a4a6a', ['risingSun', '#ffb06a', '#fff2c8']],
  '따스한 손길': ['#5a3a34', ['hands'], ['heart', '#ff8a8a', '#ffe0e0']], '빛의 샘': ['#24406a', ['ring', '#cfe0ff'], ['drop', '#5ab4ff', '#e4f6ff']], '새벽 찬가': ['#3c4a7a', ['halo', '#ffe88a'], ['book', '#5a6ac0', '#a8b0e0']],
  '서광 돌파': ['#5a4a1c', ['speed', '#ffe88a'], ['mace']], '빛의 고리': ['#4a3c14', ['swirl', '#ffe07a'], ['cross']], '태양 내리치기': ['#6a4410', ['rays', '#ffd65a'], ['sunHammer']],
  '서광의 검': ['#4a3c24', ['sword', '#ffe07a'], ['up']], '빛나는 갑주': ['#4a4430', ['rays'], ['armor', '#e0c060', '#fff6c0']], '맹세의 고리': ['#4a3c1c', ['halo', '#ffe07a'], ['cross']],
  '빛의 낙인': ['#5a4420', ['curse', '#ffe07a', '#ffffff'], ['cross']], '빛무리': ['#4a4420', ['rain', '#ffe8b0'], ['orb', '#ffe07a']], '수련의 기도': ['#4a3c34', ['rays'], ['hands']],
  '맑은 마음': ['#24406a', ['halo'], ['drop', '#5ab4ff', '#e4f6ff']], '빛의 수련': ['#4a3c24', ['rays'], ['fist']], '굳센 신심': ['#4a3a2c', ['halo'], ['armor', '#d8c890', '#fff6c0']],
  '축복받은 창': ['#5a4a34', ['wings'], ['swordDown', '#fff0b0']], '빛의 성가': ['#3c4a7a', ['waves', '#fff2c8'], ['book', '#c89a3a', '#ffe88a']], '하늘문': ['#4a5a9a', ['rays', '#fff6d8'], ['starGate', '#ffe8b0', '#ffe48a']],
  '천상의 화음': ['#4a4a7a', ['halo'], ['horn']], '은빛 성배': ['#2c3c6a', ['rays', '#dfe8f4'], ['drop', '#c8d8f0', '#ffffff']], '끝없는 찬송': ['#3c4a7a', ['cycle', '#fff2c8'], ['wings']],
  '일출 돌격': ['#6a3c10', ['risingSun'], ['mace', '#ffd65a', '#ffffff']], '불타는 왕관': ['#5a2410', ['flame'], ['halo', '#ffe07a']], '정오의 심판': ['#7a4a10', ['rays', '#fff0a0'], ['orb', '#ffc040']],
  '태양의 검': ['#5a3410', ['orb', '#ffb83a', '#fff0a0'], ['sword', '#ffe07a']], '한낮의 갑주': ['#5a4014', ['orb', '#ffb83a'], ['armor', '#e0c060', '#fff6c0']], '지지 않는 해': ['#5a3c14', ['cycle', '#ffb83a'], ['orb', '#ffc040']],
};
// 나중에 더한 직업(js/jobs/), 5차부터의 전직(js/high/), 각인석. 그림 조각의 이름이 겹치면 저마다 자기 파일의 것을 쓴다
const OWN = {};
const join = (icons, glyphs) => { Object.assign(ICONS, icons); for (const k in icons) OWN[k] = glyphs; for (const k in glyphs) G[k] ||= glyphs[k]; };
for (const J of [...JOBS, ...HIGH]) join(J.icons, J.glyphs);
join(Object.fromEntries(Object.values(RUNES).flatMap(R => R.of).map(R => [R.name, R.icon])), RUNE_GLYPHS);
export const hasIcon = (name) => !!(given[name] || ICONS[name]);
function build(name) { return render(ICONS[name] || ['#3b3350', ['star']], OWN[name]); }
function render([bg, ...parts], own) {
  const c = document.createElement('canvas'); c.width = c.height = S; const g = c.getContext('2d');
  g.fillStyle = bg; g.fillRect(0, 0, S, S); g.fillStyle = '#ffffff1c'; g.fillRect(0, 0, S, 9); g.fillStyle = '#00000038'; g.fillRect(0, 18, S, 6);
  for (const [k, ...a] of parts) {   // 조각마다 테두리를 둘러야 겹쳐도 구분된다
    const d = pad(); (own?.[k] || G[k])(d, ...a);
    g.fillStyle = OUT; d.px.forEach((v, i) => { if (v) { const x = i % S, y = i / S | 0; g.fillRect(x - 1, y, 3, 1); g.fillRect(x, y - 1, 1, 3); } });
    d.px.forEach((v, i) => { if (v) { g.fillStyle = v; g.fillRect(i % S, i / S | 0, 1, 1); } });
  }
  return c.toDataURL();
}
// 화면에 넣을 그림 주소. 한 번 그린 것은 다시 쓴다
export const iconUrl = (name) => given[name]?.src || (made[name] ||= build(name));

/* ----- 장비 그림: 부위와 직업으로 모양을, 등급으로 바탕색을 정한다 ----- */
const CLOTH = { warrior: ['#8a98b0', '#dfe8f4'], thief: ['#6a5040', '#a88460'], mage: ['#5a4aa0', '#9a8ae0'], cleric: ['#d8d0b8', '#ffffff'] };
const ARMS = { warrior: [['sword'], ['sword'], ['sword', '#c86a5a', '#ffb0a0']], thief: [['dagger'], ['dagger', '#8a7ac0', '#d8c8ff'], ['bow']], mage: [['staff'], ['staff'], ['staff', '#b06aff']], cleric: [['mace'], ['cross'], ['mace', STEEL, WHITE]] };
const OFFS = { warrior: [['shield', '#5a6a8a', '#a8b8d0'], ['shield', '#3a5aa0', '#8ab0ff'], ['fist', '#8a8a98', '#d0d0dc']], thief: [['dagger'], ['dagger', '#8a7ac0', '#d8c8ff'], ['quiver']], mage: [['book', '#4a6ac0', '#6a5a4a'], ['orb', '#ff8a4a'], ['book', '#6a2a8a', '#8a3a5a']], cleric: [['book', '#c09a3a', '#8a6a4a'], ['cup'], ['shield', '#c8c0a8', '#ffffff']] };
const HEAD = { warrior: ['helmet', ...CLOTH.warrior], thief: ['hood', ...CLOTH.thief], mage: ['hat', ...CLOTH.mage], cleric: ['crown'] };
const BODY = { mage: ['robe', ...CLOTH.mage], cleric: ['robe', ...CLOTH.cleric] };   // 없으면 갑옷
for (const { id, gearArt: A } of JOBS) { CLOTH[id] = A.cloth; ARMS[id] = A.arms; OFFS[id] = A.offs; HEAD[id] = A.head; if (A.body) BODY[id] = A.body; }
// 권능석: 모난 돌에 새긴 무늬. 바탕색으로 등급을 나타낸다
const MARK = {
  thunder: (d, c) => { d.L(14, 5, 9, 12, c, 2); d.L(9, 12, 14, 12, c, 2); d.L(14, 12, 9, 19, c, 2); },
  ice: (d, c) => { d.L(12, 6, 12, 18, c); d.L(7, 9, 17, 15, c); d.L(7, 15, 17, 9, c); d.D(12, 12, 1.5, WHITE); },
  rift: (d, c) => { d.L(8, 6, 12, 10, c, 2); d.L(12, 10, 10, 14, c, 2); d.L(10, 14, 15, 18, c, 2); d.L(12, 10, 16, 8, c); },
  blades: (d, c) => { for (const x of [7, 11, 15]) { d.L(x, 17, x + 2, 8, c, 2); d.R(x + 2, 6, 1, 2, WHITE); } },
  awe: (d, c) => { d.D(12, 12, 6, c, 3.4); d.D(12, 12, 2, '#2a0a18', 3); },
  ward: (d, c) => { d.R(8, 7, 9, 6, c); d.L(8, 13, 12, 18, c, 2); d.L(16, 13, 12, 18, c, 2); d.R(10, 13, 5, 3, c); d.R(12, 8, 1, 8, WHITE); },
};
G.runestone = (d, c, id) => { d.M(['....ssssssss....', '..sslllllllsss..', '.sslldddddddsss.', '.slddddddddddks.', 'ssldddddddddddks', 'slddddddddddddks', 'slddddddddddddks', 'slddddddddddddks', 'slddddddddddddks', 'slddddddddddddks', 'slddddddddddddks', 'ssdddddddddddkks', '.sddddddddddkks.', '.ssddddddddkkss.', '..sskkkkkkkkss..', '....ssssssss....'], 4, 4, { s: c, l: '#6a6078', d: '#352c44', k: '#221a30' }); MARK[id](d, c); };
export const powIcon = (id, col, bg) => made[`pow ${id} ${bg}`] ||= render([bg, ['runestone', col, id]]);
function gearIcon(it, cls, bg) {
  const [c, l] = CLOTH[cls], n = it.wt ? it.wt[1] + 1 : 0, s = it.slot;
  const p = s === 'weapon' ? ARMS[cls][n] : s === 'off' ? OFFS[cls][n] : s === 'helm' ? HEAD[cls] : s === 'armor' ? BODY[cls] || ['armor', c, l] : s === 'ring' ? ['band'] : s === 'ear' ? ['earring'] : [s === 'boots' ? 'boot' : s, c, l];
  return made[`${s} ${cls} ${n} ${bg}`] ||= render([bg, p]);
}
/* ----- 장비 그림: 등급마다 모양이 다른 큰 그림(tools/sprites/gearart.mjs, gearwear.mjs). 아직 못 받았으면 위의 작은 그림을 보이다가 받는 대로 바꿔 끼운다 ----- */
const LEFT = { 'thief-0': 'thief-0', 'thief-1': 'thief-0', 'fighter-0': 'fighter-0', 'fighter-1': 'fighter-1' };   // 왼손에도 같은 무기를 드는 직업. 좌우를 뒤집어 보인다
const ACC = ['ring', 'ear'], WORN = ['helm', 'armor', 'glove', 'legs', 'boots'];
// 무기는 '직업-번호', 왼손은 '직업-off-번호', 방어구는 '직업-부위', 반지와 귀걸이는 모든 직업이 함께 쓴다
const strips = {}, artOf = (it, cls) => { const n = it.wt ? it.wt[1] + 1 : 0, s = it.slot; return s === 'weapon' ? `${cls}-${n}` : s === 'off' ? LEFT[`${cls}-${n}`] || `${cls}-off-${n}` : ACC.includes(s) ? s : `${cls}-${s}`; };
function strip(id) {
  if (strips[id] || !GEAR_ART[id]) return strips[id]?.ok && strips[id];
  const im = strips[id] = new Image();
  im.onload = () => { im.ok = true; for (const el of document.querySelectorAll(`img[data-art^="${id} "]`)) el.src = cut(im, el.dataset.art); };
  im.onerror = () => { delete strips[id]; }; fill(im, GEAR_ART[id]); return null;
}
function cut(im, key) {   // key: '그림 등급 바탕색 왼손이면 1'
  return made['art ' + key] ||= (() => { const [, g, bg, left] = key.split(' '), n = im.height, c = document.createElement('canvas'), x = c.getContext('2d'); c.width = c.height = n; x.fillStyle = bg; x.fillRect(0, 0, n, n); if (+left) { x.translate(n, 0); x.scale(-1, 1); } x.drawImage(im, g * n, 0, n, n, 0, 0, n, n); return c.toDataURL(); })();
}
export const loadGear = (cls) => { for (const n of [0, 1, 2]) { strip(`${cls}-${n}`); strip(`${cls}-off-${n}`); } for (const s of WORN) strip(`${cls}-${s}`); ACC.forEach(strip); };   // 메뉴를 열기 전에 미리 받는다
// 장비 그림 한 칸(<img>). 레이드 세트는 강화된 것과 타락한 것의 생김새가 다르다. 그 그림을 받는 동안은 같은 등급의 일반 그림을 보인다
export function gearImg(it, cls, bg, name = '') {
  const id = artOf(it, cls), im = strip(id), left = it.slot === 'off' && !id.includes('-off') ? 1 : 0, form = it.set ? raidForm(it.lv).more : 0, sid = id + '-raid', plain = `${id} ${it.g} ${bg} ${left}`;
  const key = form && GEAR_ART[sid] ? `${sid} ${(form - 1) * 3 + it.g - SET_GRADE} ${bg} ${left}` : plain, own = key !== plain && strip(sid);
  return `<img${name && ` class="${name}"`} data-art="${key}" src="${own ? cut(own, key) : im ? cut(im, plain) : gearIcon(it, cls, bg)}" alt="">`;
}
