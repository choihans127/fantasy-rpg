// 그려 둔 그림을 잃었을 때 되살리기.
// 휴대폰은 다른 앱을 쓰거나 메모리가 모자라면 브라우저의 그래픽 메모리를 비운다. 그러면 캔버스에 그려 둔 것(바닥, 색을 바꾼 몬스터, 칭호, 물약)이 모두 빈 그림이 되고 저절로 돌아오지 않는다.
// 그림 파일(img)은 브라우저가 다시 올려 주니, 코드로 그려 두고 계속 쓰는 캔버스만 비우거나 다시 그리면 된다
const AWAY = 5000, DEAD = 6000;   // 이만큼(ms) 다른 앱에 있다가 돌아오면 알림이 없어도 다시 그린다 / 이만큼 지나도 캔버스가 안 살아나면 새로 연다
const jobs = []; let timer = 0, left = 0, giveUp = null;
export const onLost = (fn) => { jobs.push(fn); };   // 그려 둔 캔버스를 갖고 있는 곳마다 비우는 일을 적는다
export const onDead = (fn) => { giveUp = fn; };
function revive() { for (const fn of jobs) try { fn(); } catch (e) { console.error('다시 그리기', e); } }
const soon = () => { clearTimeout(timer); timer = setTimeout(revive, 60); };   // 캔버스마다 따로 알려 오니 모아서 한 번만
// 게임 화면의 캔버스. 잃었다가 살아나면 모두 다시 그린다
export function watch(cv, ctx) {
  const check = () => { if (!ctx.isContextLost?.()) return; if (document.hidden) return void setTimeout(check, DEAD); giveUp?.(); setTimeout(check, DEAD * 5); };
  cv.addEventListener('contextlost', () => setTimeout(check, DEAD)); cv.addEventListener('contextrestored', soon);
}
// 메뉴와 버튼 안의 작은 캔버스. 한 번 그리고 그대로 두는 것은 그리는 일을 함께 맡긴다
export function keepDrawn(cv, draw) { if (!cv.redraw) cv.addEventListener('contextrestored', () => cv.redraw()); cv.redraw = draw; }
onLost(() => { for (const cv of document.querySelectorAll('canvas')) cv.redraw?.(); });
document.addEventListener?.('visibilitychange', () => { if (document.hidden) left = Date.now(); else if (left && Date.now() - left > AWAY) soon(); });   // 화면 없이 도는 모의 전투(tools/)에서는 건너뛴다
