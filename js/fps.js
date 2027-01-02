import { fxLight } from './fx.js';
import { offered } from './clock.js';
import { stayOn, wakeable } from './wake.js';
// fps 표시: 설정에서 켜면 화면 왼쪽 아래에 1초에 몇 번 그렸는지 작게 보여 준다. 처음에는 꺼져 있다
const KEY = 'fantasy-rpg-view', $ = (id) => document.getElementById(id);
let on = false, light = false, slow = false, dark = false, n = 0, from = 0, t0 = 0, work = 0;   // work: 이번에 센 동안 게임이 계산하고 그린 시간(ms)의 합
 try { const o = JSON.parse(localStorage.getItem(KEY)); on = !!o?.fps; light = !!o?.light; slow = !!o?.slow; dark = !!o?.dark; } catch { /* 저장 불가 환경 */ }
function show() { $('fps').hidden = !on; $('fps').textContent = ''; n = 0; from = 0; $('fpsBtn').textContent = on ? '켜짐' : '꺼짐'; $('fpsBtn').setAttribute('aria-pressed', on); }
// 가벼운 효과: 스킬의 흔적이 빨리 걷히고 덜 자주 새로 그린다
function look() { fxLight(light); $('lightBtn').textContent = light ? '켜짐' : '꺼짐'; $('lightBtn').setAttribute('aria-pressed', light); }
// 화면 켜 두기: 처음부터 켜져 있다. dark는 껐을 때만 참
function awake() { stayOn(!dark); $('wakeBtn').textContent = dark ? '꺼짐' : '켜짐'; $('wakeBtn').setAttribute('aria-pressed', !dark); }
const keep = () => { try { localStorage.setItem(KEY, JSON.stringify({ fps: on, light, slow, dark })); } catch { /* 무시 */ } };
export function initFps() {
  $('wakeRow').hidden = !wakeable; $('wakeBtn').onclick = () => { dark = !dark; keep(); awake(); }; awake();
  $('lightBtn').onclick = () => { light = !light; keep(); look(); }; look();
  $('fastRow').hidden = !offered; $('fastBtn').textContent = slow ? '꺼짐' : '켜짐'; $('fastBtn').setAttribute('aria-pressed', !slow);
  $('fastBtn').onclick = () => { slow = !slow; keep(); location.reload(); };   // 캔버스를 다시 만들어야 해서 새로 연다. 저장은 pagehide에서 된다
  $('fpsBtn').onclick = () => { on = !on; keep(); show(); }; show();
}
export function fpsTick(t) {   // 매 프레임. 0.5초마다 고쳐 쓴다
  if (!on) return; t0 = performance.now(); if (!from || t - from > 2000) { from = t; n = work = 0; return; }   // 화면을 껐다 켠 동안은 세지 않는다
  n++; if (t - from >= 500) { $('fps').textContent = Math.round(n * 1000 / (t - from)) + ' fps · ' + (work / n).toFixed(1) + 'ms'; n = work = 0; from = t; }
}
export const fpsDone = () => { if (on && from) work += performance.now() - t0; };   // 프레임의 끝. 이 시간이 짧은데도 fps가 낮으면 휴대폰이나 브라우저가 묶은 것이다
