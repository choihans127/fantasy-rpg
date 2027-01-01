// 캐릭터 판의 체력 막대 오른쪽: 데리고 다니는 페어리의 얼굴과 큰 기술 게이지.
// 둘레가 시계 방향으로 다 차면 큰 기술을 쓸 수 있고, 쓰기 좋은 때(js/fairy.js의 BIG)를 기다리는 동안 깜박인다. 페어리가 없으면 칸을 숨기고 막대가 그 자리까지 늘어난다
import { G } from './game.js';
import { FAIRY, ELEMENTS, fairyName } from './data.js';
import { portrait } from './sprites.js';
import { keepDrawn } from './lost.js';

const $ = (id) => document.getElementById(id);
const N = 17, CELLS = [];   // 한 변의 도트 수(한 점 2px), 둘레의 두 줄을 위쪽 가운데부터 시계 방향으로 [x, y, 차례 0~1, 안쪽 줄인지]
for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) {
  const m = (N - 1) / 2, u = x - m, v = y - m, r = Math.max(Math.abs(u), Math.abs(v)); if (r < m - 1) continue;
  const at = v === -r ? (u >= 0 ? u : 8 * r + u) : u === r ? 2 * r + v : v === r ? 4 * r - u : 6 * r - v;
  CELLS.push([x, y, at / (8 * r), r < m]);
}
const STEPS = 72;   // 게이지가 움직이는 눈금. 25초에 72번만 새로 그린다
let who = '', step = -1, hero = null;
function ring() {
  const c = $('palRing').getContext('2d'), col = ELEMENTS[who.split(':')[1]].col; c.clearRect(0, 0, N, N);
  for (const [x, y, at, inn] of CELLS) { const on = at < step / STEPS; c.fillStyle = on ? col : '#6b4a2c'; c.fillRect(x, y, 1, 1); if (on && inn) { c.fillStyle = '#24140c66'; c.fillRect(x, y, 1, 1); } }
}
// 페어리를 바꾸거나 등급이 올랐을 때(hud에서)
export function palFace() {
  const id = G.fairy.on, f = id && G.fairy.own[id], key = f ? `fairy:${id}:${f[0]}` : ''; if (key === who) return;
  who = key; step = -1; $('pal').hidden = !key; if (!key) return;
  $('pal').setAttribute('aria-label', `${fairyName(id, f[0])}, 둘레가 다 차면 큰 기술`); portrait($('palFace'), key, 'face');
}
// 매 프레임. 눈금이 바뀔 때만 그린다
export function palFrame() {
  if (!who) return; const h = G.hero, n = Math.floor(Math.max(0, Math.min(1, 1 - (h.bigT ?? FAIRY.big.first) / FAIRY.big.cd)) * STEPS); if (n === step && h === hero) return;
  const p = $('pal'), used = h === hero && step >= STEPS - 1 && n < STEPS / 2; step = n; hero = h; ring(); keepDrawn($('palRing'), ring);
  p.classList.toggle('full', n >= STEPS); if (used) { p.classList.remove('cast'); void p.offsetWidth; p.classList.add('cast'); }   // 큰 기술을 쓴 순간 한 번 번쩍인다
}
