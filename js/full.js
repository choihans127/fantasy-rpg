// 전체 화면. 홈 화면에 설치한 앱은 매니페스트로 전체 화면이 되지만, 안드로이드 크롬이 상태 표시줄 자리를 비워 두는 휴대폰이 있다.
// 그 줄은 페이지 바깥이라 색을 칠할 수 없고, 페이지가 전체 화면을 직접 요청해야 채워진다. 요청하면 브라우저 안내창이 잠깐 뜨므로
// 사용자가 한 번 고른 뒤부터만, 앱을 열고 처음 화면을 눌렀을 때 저절로 채운다. 기기마다 다른 설정이라 저장 데이터(fantasy-rpg-)에 넣지 않는다.
const KEY = 'rpg-fill', GAP = 12, root = document.documentElement;
const installed = ['fullscreen', 'standalone'].some(m => matchMedia(`(display-mode:${m})`).matches);
const get = () => { try { return localStorage.getItem(KEY) === '1'; } catch { return false; } };
const set = (on) => { try { if (on) localStorage.setItem(KEY, '1'); else localStorage.removeItem(KEY); } catch { /* 저장 불가 환경 */ } };
const gap = () => installed && !document.fullscreenElement && screen.width > screen.height && screen.height - innerHeight > GAP;

async function enter() { try { await root.requestFullscreen({ navigationUI: 'hide' }); await screen.orientation.lock('landscape'); } catch { /* 미지원 */ } }
async function leave() { try { await document.exitFullscreen(); } catch { /* 이미 나감 */ } }

let ready = false;   // 캐릭터를 바꾸면 initHud가 다시 불리지만 한 번만 건다
export function initFull(button, row, rowBtn) {
  if (ready) return; ready = true;
  let armed = true;   // 직접 빠져나오면 앱을 다시 볼 때까지 저절로 채우지 않는다
  const show = () => {
    root.classList.toggle('installed', installed); root.classList.toggle('gap', gap());
    row.hidden = !(installed && (get() || gap())); rowBtn.textContent = get() ? '끄기' : '켜기';
  };
  button.onclick = () => { if (document.fullscreenElement) leave(); else { if (installed) set(true); enter(); } show(); };
  rowBtn.onclick = () => { if (get()) { set(false); leave(); } else { set(true); enter(); } show(); };
  addEventListener('pointerup', (e) => { if (armed && get() && gap() && !button.contains(e.target) && !rowBtn.contains(e.target)) { armed = false; enter(); } }, true);
  document.addEventListener('visibilitychange', () => { if (!document.hidden) armed = true; });
  document.addEventListener('fullscreenchange', show); addEventListener('resize', show); show();
}
