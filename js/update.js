// 새 버전 알림: 지금 실행 중인 파일과 서버의 파일을 내용으로 비교한다. 버전 번호를 따로 관리하지 않는다.
// 다른 모듈을 불러오지 않는다. 예전 파일과 새 파일이 섞여 게임이 켜지지 않을 때도 이 알림은 떠야 하기 때문이다.
const EVERY = 5 * 60e3, GAP = 30e3;   // 켜 둔 동안 확인 간격, 화면으로 돌아왔을 때의 최소 간격
const SURE = 15 * 60e3;   // 새 버전이 올라간 뒤 이만큼은 파일을 모두 확인한다(서버마다 새 파일이 퍼지는 때가 다르다)
const $ = (id) => document.getElementById(id), box = $('upd'), msg = $('updMsg'), go = $('updGo');

let files = [], running = null, skipped = '', latest = '', last = 0, busy = false, stamp = '', since = 0;

// 캐시 방식: force-cache = 지금 실행 중인 것, no-cache = 바뀌었는지 서버에 확인, reload = 무조건 새로 받아 캐시까지 교체
const read = (cache) => Promise.all(files.map(async (url) => {
  const r = await fetch(url, { cache }); if (!r.ok) throw new Error(`${r.status} ${url}`);
  return r.text();
})).then(all => all.join('\0'));

// 서버에 마지막으로 올린 때. 올릴 때마다 모든 파일의 것이 바뀌니 파일 하나만 물어보면 된다. 모르면 ''
const mark = async () => { const r = await fetch(files[0], { method: 'HEAD', cache: 'no-store' }); return r.ok ? r.headers.get('last-modified') || '' : ''; };

async function check() {
  if (busy || go.disabled || document.hidden || Date.now() - last < GAP) return;
  busy = true; last = Date.now();
  try {
    const m = await mark(); if (m !== stamp) { stamp = m; since = 0; }
    if (m && since && Date.now() - since > SURE) { busy = false; return; }   // 그때 뒤로 올린 것이 없다
    running ??= await read('force-cache');
    latest = await read('no-cache');
    since ||= Date.now(); box.hidden = latest === running || latest === skipped;
    msg.textContent = '새 버전이 나왔습니다';
  } catch { /* 오프라인이거나 배포 중이면 다음에 다시 확인한다 */ }
  busy = false;
}

go.onclick = async () => {
  go.disabled = true; msg.textContent = '새 버전을 받는 중입니다';
  try { await read('reload'); location.reload(); }   // 진행은 main.js의 pagehide에서 저장된다
  catch { go.disabled = false; msg.textContent = '받지 못했습니다. 인터넷 연결을 확인해 주세요'; }
};
$('updNo').onclick = () => { skipped = latest; box.hidden = true; };

function init() {
  const own = performance.getEntriesByType('resource').map(e => e.name)
    .filter(u => u.startsWith(location.origin + '/') && /\.(js|css)$/.test(u));
  files = [location.href.split('#')[0], ...new Set(own)];
  check(); setInterval(check, EVERY);
  document.addEventListener('visibilitychange', check);
}
if (document.readyState === 'complete') init(); else addEventListener('load', init);
