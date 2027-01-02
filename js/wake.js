// 화면 켜 두기: 게임을 보고 있는 동안 휴대폰 화면이 저절로 꺼지지 않게 한다(Screen Wake Lock). 꺼지면 그리는 박자가 멈춰 자동 사냥도 멈춘다
// 다른 앱에 가거나 전원 버튼으로 끄면 브라우저가 스스로 풀고 되살려 주지 않는다. 돌아왔을 때 다시 부탁하고, 거절당했거나 도중에 풀렸으면 화면을 만질 때와 AGAIN마다 다시 해 본다
const AGAIN = 15e3;
export const wakeable = 'wakeLock' in navigator;   // 설정에 보일지
let on = false, lock = null, busy = false;
async function hold() {
  if (!on || lock || busy || document.hidden) return;
  busy = true;
  try { const l = await navigator.wakeLock.request('screen'); l.addEventListener('release', () => { if (lock === l) lock = null; }); if (!l.released) lock = l; }
  catch { /* 절전 모드나 배터리 부족. 다음에 다시 */ }
  busy = false; if (!on) drop();   // 부탁한 사이에 껐으면 놓는다
}
function drop() { const l = lock; lock = null; l?.release().catch(() => {}); }
export function stayOn(v) { on = v && wakeable; if (on) hold(); else drop(); }
if (wakeable) { document.addEventListener('visibilitychange', hold); addEventListener('pointerdown', hold); setInterval(hold, AGAIN); }
