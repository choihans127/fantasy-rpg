import { fxLight } from './fx.js';
// fps 표시: 설정에서 켜면 화면 왼쪽 아래에 1초에 몇 번 그렸는지 작게 보여 준다. 처음에는 꺼져 있다
const KEY = 'fantasy-rpg-view', $ = (id) => document.getElementById(id);
let on = false, light = false, n = 0, from = 0; try { const o = JSON.parse(localStorage.getItem(KEY)); on = !!o?.fps; light = !!o?.light; } catch { /* 저장 불가 환경 */ }
function show() { $('fps').hidden = !on; $('fps').textContent = ''; n = 0; from = 0; $('fpsBtn').textContent = on ? '켜짐' : '꺼짐'; $('fpsBtn').setAttribute('aria-pressed', on); }
// 가벼운 효과: 스킬의 흔적이 빨리 걷히고 덜 자주 새로 그린다
function look() { fxLight(light); $('lightBtn').textContent = light ? '켜짐' : '꺼짐'; $('lightBtn').setAttribute('aria-pressed', light); }
const keep = () => { try { localStorage.setItem(KEY, JSON.stringify({ fps: on, light })); } catch { /* 무시 */ } };
export function initFps() {
  $('lightBtn').onclick = () => { light = !light; keep(); look(); }; look();
  $('fpsBtn').onclick = () => { on = !on; keep(); show(); }; show();
}
export function fpsTick(t) {   // 매 프레임. 0.5초마다 고쳐 쓴다
  if (!on) return; if (!from || t - from > 2000) { from = t; n = 0; return; }   // 화면을 껐다 켠 동안은 세지 않는다
  n++; if (t - from >= 500) { $('fps').textContent = Math.round(n * 1000 / (t - from)) + ' fps'; n = 0; from = t; }
}
