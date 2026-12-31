// 설치한 앱에서 다른 앱을 쓰다 돌아오면, 안드로이드 크롬이 상태 표시줄 자리를 비워 둔 채 화면을 그리는 때가 있다(맨 위의 흰 줄).
// 그 줄은 페이지 바깥이라 색을 칠할 수 없다. 먼저 viewport-fit을 껐다 켜서 다시 맞추게 하고, 그래도 남으면 새로고침한다(새로고침하면 사라지는 것은 확인됨).
const GAP = 12, STEP = 500;
const meta = document.querySelector('meta[name=viewport]');
const installed = ['fullscreen', 'standalone'].some(m => matchMedia(`(display-mode:${m})`).matches);
const gap = () => screen.width > screen.height && screen.height - innerHeight > GAP;
const wait = (ms) => new Promise(r => setTimeout(r, ms));
const online = () => fetch(location.href, { cache: 'no-cache' }).then(r => r.ok, () => false);   // 인터넷이 끊긴 채 새로고침하면 게임이 꺼진다

// safe(): 새로고침해도 잃을 것이 없는 때인지. 저장은 main.js의 pagehide가 한다
export function initRefit(safe) {
  if (!installed) return;
  let clean = false, busy = false;   // clean: 줄이 없던 적이 있다. 처음부터 줄이 있는 휴대폰에서 새로고침을 되풀이하지 않게 한다
  const look = () => { if (!document.hidden && !gap()) clean = true; };
  async function back() {
    if (busy || document.hidden || !clean) return;
    busy = true;
    try {
      await wait(STEP); if (document.hidden || !gap()) return;
      const was = meta.content; meta.content = was.replace('viewport-fit=cover', 'viewport-fit=auto'); await wait(100); meta.content = was;
      await wait(STEP);
      while (!document.hidden && gap()) {
        if (safe() && await online() && safe() && !document.hidden && gap()) { location.reload(); return; }
        await wait(1000);
      }
    } finally { busy = false; }
  }
  document.addEventListener('visibilitychange', back); addEventListener('resize', look); setTimeout(look, 1000);
}
