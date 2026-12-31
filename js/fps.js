// fps 표시: 설정에서 켜면 화면 왼쪽 아래에 1초에 몇 번 그렸는지 작게 보여 준다. 처음에는 꺼져 있다
const KEY = 'fantasy-rpg-view', $ = (id) => document.getElementById(id);
let on = false, n = 0, from = 0; try { on = !!JSON.parse(localStorage.getItem(KEY))?.fps; } catch { /* 저장 불가 환경 */ }
function show() { $('fps').hidden = !on; $('fps').textContent = ''; n = 0; from = 0; $('fpsBtn').textContent = on ? '켜짐' : '꺼짐'; $('fpsBtn').setAttribute('aria-pressed', on); }
export function initFps() {
  $('fpsBtn').onclick = () => { on = !on; try { localStorage.setItem(KEY, JSON.stringify({ fps: on })); } catch { /* 무시 */ } show(); }; show();
}
export function fpsTick(t) {   // 매 프레임. 0.5초마다 고쳐 쓴다
  if (!on) return; if (!from || t - from > 2000) { from = t; n = 0; return; }   // 화면을 껐다 켠 동안은 세지 않는다
  n++; if (t - from >= 500) { $('fps').textContent = Math.round(n * 1000 / (t - from)) + ' fps'; n = 0; from = t; }
}
