// 그림 보관함: 받은 그림을 브라우저에 오래 둔다.
// 게임을 올리는 곳(GitHub Pages)은 새 버전이 나올 때마다 바뀌지 않은 파일도 새것으로 알려서, 그냥 두면 그림을 모두 다시 받게 된다.
// 그림 주소 뒤의 ?v=는 내용으로 만든 값이라, 주소가 같으면 내용도 같다. 그래서 한 번 받은 것은 다시 묻지 않고 쓴다. 안 되는 환경에서는 평소처럼 받는다
const NAME = 'fantasy-rpg-img';
const box = typeof caches === 'undefined' ? Promise.resolve(null) : caches.open(NAME).catch(() => null);
async function blobOf(src) {
  const c = await box; if (!c || !src.includes('?v=')) return null;
  let r = await c.match(src); if (r) return r.blob();
  r = await fetch(src, { cache: 'no-store' }); if (!r.ok) return null;
  const b = await r.blob(); c.put(src, new Response(b)).catch(() => {}); return b;
}
// 그림 im에 src를 넣는다. 다 되면 im의 onload, 못 받으면 onerror가 불린다
export function fill(im, src) {
  blobOf(src).catch(() => null).then((b) => {
    if (!b) return void (im.src = src);
    const url = URL.createObjectURL(b), done = () => URL.revokeObjectURL(url); im.addEventListener('load', done, { once: true }); im.addEventListener('error', done, { once: true }); im.src = url;
  });
  return im;
}
// 이제 쓰지 않는 그림(바뀌기 전의 것)을 지운다. list: 지금 쓰는 주소들
export async function tidy(list) {
  try { const c = await box; if (!c) return; const now = new Set(list.map(s => new URL(s, document.baseURI).href)); for (const q of await c.keys()) if (!now.has(q.url)) await c.delete(q); } catch { /* 다음에 다시 지운다 */ }
}
