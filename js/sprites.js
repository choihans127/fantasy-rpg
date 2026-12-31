// 그림 공급자. 지금은 전부 코드로 그린다.
// 나중에 그림 파일로 바꿀 때는 registerSheet(key, image, 정보)만 호출하면
// 게임 쪽 코드는 그대로 두고 그림만 교체된다.
//   key   : 'hero:warrior', 'hero:warrior:0'(2차 전직 갈래), 'pet:skeleton', 'mon:slime', 'obj:tree' ...
//   state : { back(뒷모습), action('idle'|'walk'|'attack'), frame(0,1..), flash(피격 흰색) }
import { CLASSES } from './data.js';

export const heroKey = (cls, job) => 'hero:' + cls + (job >= 0 ? ':' + job : '');
const cache = new Map();
const sheets = {};
export function registerSheet(key, img, info) { sheets[key] = { img, ...info }; cache.clear(); }

const mk = (w, h) => { const c = document.createElement('canvas'); c.width = w; c.height = h; return c; };
function rows(c, r, pal, x, y, flash) {
  for (let j = 0; j < r.length; j++) for (let i = 0; i < r[j].length; i++) {
    const ch = r[j][i]; if (ch === '.') continue;
    c.fillStyle = flash && ch !== 'o' ? '#fff' : pal[ch]; c.fillRect(x + i, y + j, 1, 1);
  }
}

const BODY = [
  '...oooooo...', '..ohhhhhho..', '..ohhhhhho..', '..ohssssho..', '..osesseso..', '..osssssso..', '...oooooo...',
  '..occcccco..', '.osccccccso.', '.osccddccso.', '..occcccco..', '..oddddddo..'];
const BACK = ['..ohhhhhho..', '..ohhhhhho..', '..ohhhhhho..'];
const LEGS = [
  ['..occoocco..', '..occoocco..', '..obboobbo..', '..ooo..ooo..'],
  ['..occoocco..', '..occoobbo..', '..obbo.oo...', '..ooo.......'],
  ['..occoocco..', '..obboocco..', '...oo.obbo..', '......ooo...'],
];
const SLIME = ['....oooo....', '..oommmmoo..', '.ommwmmmmmo.', '.ommmmmmmmo.', 'ommemmmmemmo', 'ommmmmmmmmmo', 'ommmmmmmmmmo', '.oommmmmmoo.', '..oooooooo..'];
const SLIME2 = ['............', '...oooooo...', '.oommwmmmoo.', 'ommmmmmmmmmo', 'ommemmmmemmo', 'ommmmmmmmmmo', 'ommmmmmmmmmo', 'oommmmmmmmoo', '.oooooooooo.'];
const BAT = ['oo........oo', 'omo......omo', 'ommo.oo.ommo', 'ommmommommmo', '.ommmmmmmmo.', '..omemmemo..', '...ommmmo...', '....oooo....'];
const BAT2 = ['............', '............', '.oo..oo..oo.', 'ommoommoommo', 'ommmmmmmmmmo', '.o.omemmemo.', '...ommmmo...', '....oooo....'];

function human(c, pal, st, weapon) {
  const X = 2, Y = 5, fr = st.action === 'walk' ? 1 + (st.frame % 2) : 0;
  const body = st.back ? [BODY[0], BODY[1], BODY[2], ...BACK, ...BODY.slice(6)] : BODY;
  rows(c, body, pal, X, Y, st.flash); rows(c, LEGS[fr], pal, X, Y + 12, st.flash);
  const s = st.action === 'attack' ? -2 : 0, R = (dx, dy, w, h, col) => { c.fillStyle = st.flash ? '#fff' : col; c.fillRect(X + dx, Y + dy, w, h); };
  if (weapon === 'warrior') { R(11, 2 + s, 1, 8, '#1a1420'); R(11, 3 + s, 1, 6, '#e6edf5'); R(10, 9 + s, 3, 1, '#c9a23a'); R(1, 2, 10, 1, '#7d8798'); }
  if (weapon === 'thief') { R(11, 7 + s, 1, 4, '#dfe6ee'); R(11, 11 + s, 1, 1, '#8a6a3a'); if (!st.back) R(3, 5, 6, 1, pal.h); }
  if (weapon === 'mage') { R(1, 2, 10, 1, pal.h); R(4, -2, 4, 2, pal.h); R(5, -4, 2, 2, pal.h); R(11, 1 + s, 1, 13, '#8a5a2a'); R(10, -1 + s, 3, 3, '#7ad0ff'); R(11, s, 1, 1, '#fff'); }
  if (weapon === 'cleric') { R(11, 4 + s, 1, 10, '#8a6a3a'); R(10, 1 + s, 3, 3, '#f0c24b'); R(11, s, 1, 5, '#f0c24b'); if (!st.back) R(5, 8, 2, 3, '#f0c24b'); }
  if (weapon === 'ranger') { R(10, 2 + s, 1, 2, '#8a5a2a'); R(11, 3 + s, 1, 9, '#8a5a2a'); R(10, 11 + s, 1, 2, '#8a5a2a'); R(9, 4 + s, 1, 7, '#e6edf5'); R(3, -1, 6, 1, pal.h); }
  if (weapon === 'skeleton') { R(11, 3 + s, 1, 8, '#b8b0a0'); R(4, 8, 4, 1, '#1a1420'); R(4, 10, 4, 1, '#1a1420'); }
  if (weapon === 'goblin') { R(11, 5 + s, 1, 7, '#6a4a2a'); R(10, 3 + s, 3, 3, '#8a6a3a'); R(0, 3, 2, 1, pal.s); R(10, 3, 2, 1, pal.s); }
}

const BASEPAL = { o: '#1a1420', s: '#f1c9a0', e: '#1a1420' };
// 반환: { img, ax, ay } — (ax, ay)는 발 위치(그림 안 좌표)
function build(key, st, tint) {
  const [type, id, job] = key.split(':'), j = job === undefined ? null : CLASSES[id].jobs[job];
  if (type === 'pet') { const c = mk(16, 22); human(c.getContext('2d'), { ...BASEPAL, s: '#e8e2d0', h: '#e8e2d0', c: '#cfc8b4', d: '#a89f8a', b: '#a89f8a', e: '#b06aff' }, st, id); return { img: c, ax: 8, ay: 21 }; }
  if (type === 'hero') { const c = mk(16, 22); human(c.getContext('2d'), { ...BASEPAL, ...CLASSES[id].pal, ...j?.pal }, st, j?.weapon || id); return { img: c, ax: 8, ay: 21 }; }
  if (id === 'goblin') { const c = mk(16, 22); human(c.getContext('2d'), { ...BASEPAL, s: tint || '#7ab04a', h: tint || '#7ab04a', c: '#7a5a3a', d: '#5a4028', b: '#3a2a1a', e: '#c02020' }, st, 'goblin'); return { img: c, ax: 8, ay: 21 }; }
  if (id === 'slime') { const c = mk(12, 9); rows(c.getContext('2d'), st.frame % 2 ? SLIME2 : SLIME, { o: '#1a1420', e: '#1a1420', m: tint || '#58c46a', w: '#ffffffaa' }, 0, 0, st.flash); return { img: c, ax: 6, ay: 9 }; }
  if (id === 'bat') { const c = mk(12, 8); rows(c.getContext('2d'), st.frame % 2 ? BAT2 : BAT, { o: '#1a1420', e: '#ffd040', m: tint || '#7a5aa8' }, 0, 0, st.flash); return { img: c, ax: 6, ay: 8 }; }
  return { img: mk(1, 1), ax: 0, ay: 0 };
}
export function sprite(key, st = {}, tint = '') {
  const k = `${key}|${st.back ? 1 : 0}|${st.action || 'idle'}|${st.frame || 0}|${st.flash ? 1 : 0}|${tint}`;
  let s = cache.get(k);
  if (!s) { const sh = sheets[key] || (key.startsWith('hero:') && sheets[key.split(':').slice(0, 2).join(':')]); s = sh ? sh.get(st) : build(key, { action: 'idle', frame: 0, ...st }, tint); cache.set(k, s); }
  return s;
}
export function draw(ctx, key, st, x, y, flip, scale = 1, tint = '') {
  const s = sprite(key, st, tint), w = s.img.width * scale, h = s.img.height * scale;
  x = Math.round(x); y = Math.round(y);
  if (flip) { ctx.save(); ctx.translate(x, 0); ctx.scale(-1, 1); ctx.drawImage(s.img, -s.ax * scale, y - s.ay * scale, w, h); ctx.restore(); }
  else ctx.drawImage(s.img, x - s.ax * scale, y - s.ay * scale, w, h);
}
export function tree(leaf) {
  const c = mk(16, 28), g = c.getContext('2d');
  g.fillStyle = '#0004'; g.fillRect(2, 25, 12, 3); g.fillStyle = '#5a3a22'; g.fillRect(7, 19, 3, 7);
  [[10, 13, 4], [14, 8, 6], [12, 4, 5], [6, 1, 4]].forEach(([w, y, h], i) => { g.fillStyle = leaf[i]; g.fillRect(8 - w / 2, y, w, h); });
  g.fillStyle = '#ffffff33'; g.fillRect(5, 3, 2, 1); g.fillRect(9, 7, 2, 1);
  return { img: c, ax: 8, ay: 26 };
}
export function rock(col) {
  const c = mk(12, 9), g = c.getContext('2d');
  g.fillStyle = '#0004'; g.fillRect(0, 6, 12, 3); g.fillStyle = '#1a1420'; g.fillRect(2, 0, 7, 1); g.fillRect(1, 1, 10, 7);
  g.fillStyle = col; g.fillRect(2, 1, 8, 6); g.fillStyle = '#ffffff55'; g.fillRect(2, 1, 5, 2); g.fillStyle = '#00000033'; g.fillRect(6, 5, 4, 2);
  return { img: c, ax: 6, ay: 7 };
}
