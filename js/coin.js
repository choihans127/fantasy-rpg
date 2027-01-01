// 사냥으로 번 골드: 쓰러진 자리에서 동전이 튀어나와 바닥에 떨어지고, 그 옆에 번 돈이 적힌다.
// 피해 숫자는 몸 위로 떠오르는 도트 글자이고 골드는 발밑에 머무는 화면 글꼴이라, 겹쳐 나와도 섞여 보이지 않는다. 노란색은 돈에만 쓴다(치명타는 주황).
import { brief } from './data.js';
const NEAR = 2, SOON = 0.5, LIFE = 1.25, MORE = 4;   // 이만큼 가까이, 이 시간(초) 안에 번 것은 한 줄로 더한다 / 보이는 시간 / 함께 튀는 작은 동전의 끝
export function dropGold(fx, m, n) {
  const f = fx.findLast(f => f.t === 'gold' && f.a < SOON && Math.hypot(f.x - m.x, f.y - m.y) < NEAR), more = m.boss ? MORE : 1;
  if (f) { f.n += n; f.more = Math.min(MORE, f.more + more); f.s = ''; } else fx.push({ t: 'gold', x: m.x, y: m.y, n, more: m.boss ? MORE : 0, a: 0, d: LIFE });
}
const HALF = [2, 3, 4, 4, 4, 4, 4, 3, 2], SPIN = [1, 0.7, 0.25, 0.7];   // 동전 한 줄마다의 반 너비, 도는 모습
function coin(tx, x, y, u, w) {
  x = Math.round(x); y = Math.round(y); const row = (j, e, dy = 0) => { const h = Math.max(0, Math.round(HALF[j] * w) + e); tx.fillRect(x - h * u, y + (j - 4 + dy) * u, (h * 2 + 1) * u, u); };
  tx.fillStyle = '#2a1606'; for (let j = 0; j < 9; j++) row(j, 1); row(0, 0, -1); row(8, 0, 1);
  tx.fillStyle = '#c47a1a'; for (let j = 0; j < 9; j++) row(j, 0);
  tx.fillStyle = '#ffd84a'; for (let j = 0; j < 8; j++) if (HALF[j] * w >= 1) row(j, -1);
  if (w > 0.6) { tx.fillStyle = '#c47a1a'; tx.fillRect(x, y - 2 * u, u, 5 * u); tx.fillStyle = '#fff6c8'; tx.fillRect(x - Math.round(2 * w) * u, y - 2 * u, u, 3 * u); }
}
// 튀어 올랐다가 떨어져 한 번 더 작게 튄다
const hop = (t) => t < 0.34 ? 10 * (1 - t / 0.34) + 52 * (t / 0.34) * (1 - t / 0.34) : t < 0.52 ? 20 * ((t - 0.34) / 0.18) * (1 - (t - 0.34) / 0.18) : 0;
// x, y: 쓰러진 자리의 화면 좌표(글자용 캔버스의 점). q: 게임 한 점의 크기
export function drawGold(tx, f, x, y, q, dpr) {
  const t = f.a, u = Math.max(1, Math.round(dpr)), px = 14 * dpr;
  tx.font = `${px}px "Game Num",Jua,sans-serif`; if (!f.s) { f.s = brief(f.n); f.w = tx.measureText(f.s).width / dpr; }
  const w = f.w * dpr, x0 = x - (w + 13 * dpr) / 2 + 5 * dpr, y0 = y + 6 * q;
  tx.globalAlpha = Math.min(1, (f.d - t) / 0.3);
  for (let i = 0; i < f.more; i++) { const s = i % 2 ? 1 : -1, r = (7 + i * 3) * s * Math.min(1, t / 0.5), T = t - i * 0.03; if (T > 0 && T < 0.7) coin(tx, x + r * q, y0 - (hop(T) * (1 + i * 0.12) + 3 - i % 3 * 2) * q, Math.max(1, Math.round(dpr * 0.7)), SPIN[Math.floor(T * 16 + i) % 4]); }
  coin(tx, x0 + (x - x0) * Math.max(0, 1 - t / 0.34), y0 - hop(t) * q, u, t < 0.52 ? SPIN[Math.floor(t * 15) % 4] : 1);
  if (t > 0.14) { tx.textAlign = 'left'; tx.lineWidth = 3.5 * dpr; tx.strokeStyle = '#2a1606'; const X = x0 + 8 * dpr, Y = y0 + 5 * dpr; tx.strokeText(f.s, X, Y); tx.fillStyle = '#ffe07a'; tx.fillText(f.s, X, Y); tx.textAlign = 'center'; }
  tx.globalAlpha = 1;
}
