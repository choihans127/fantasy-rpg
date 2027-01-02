// 화면을 그리는 박자. 안드로이드 크롬은 배터리를 아끼려고 페이지의 requestAnimationFrame을 1초에 60번으로 묶는다(화면이 120이어도).
// 워커의 박자는 묶이지 않으니 워커가 알려 줄 때마다 그린다. 캔버스도 페이지와 따로 화면에 나가게 넘겨야(transferControlToOffscreen) 120번이 모두 보인다.
// 워커가 안 되거나 멈추면 원래 박자로 돌아간다. 주소에 ?clock=page(원래), ?clock=worker(워커)를 적으면 어느 기기에서나 골라 견줄 수 있다
import { watch as watchLost } from './lost.js';
const KEY = 'fantasy-rpg-view', want = new URLSearchParams(location.search).get('clock');
const can = 'OffscreenCanvas' in window && 'transferControlToOffscreen' in HTMLCanvasElement.prototype && 'Worker' in window;
const android = /Android/.test(navigator.userAgent) && /Chrome\//.test(navigator.userAgent);
const off = () => { try { return !!JSON.parse(localStorage.getItem(KEY))?.slow; } catch { return false; } };   // 설정의 "120fps로 그리기"를 껐는지
export const offered = can && android;   // 설정에 보일지
const fast = can && (want ? want === 'worker' : android && !off());

// 다음 그림은 앞 그림을 끝내고 부탁해야 온다. 밀린 박자가 쌓이지 않는다
const SRC = `let ask = false, t0 = performance.timeOrigin; onmessage = () => { ask = true; };
requestAnimationFrame(function f(t) { requestAnimationFrame(f); if (ask) { ask = false; postMessage(t + t0); } });`;
let worker = null, cb = null, dog = 0, seen = 0;
function fire(t) { const f = cb; cb = null; clearTimeout(dog); if (f) f(seen = Math.max(seen, t)); }
function drop() { worker?.terminate(); worker = null; clearTimeout(dog); if (cb) requestAnimationFrame(fire); }
if (fast) try {
  const url = URL.createObjectURL(new Blob([SRC], { type: 'text/javascript' })); worker = new Worker(url);
  worker.onmessage = (e) => fire(e.data - performance.timeOrigin); worker.onerror = drop;
} catch { worker = null; }

// requestAnimationFrame 대신 쓴다. 한 번에 하나만 기다린다
export function nextFrame(f) {
  cb = f; if (!worker) return void requestAnimationFrame(fire);
  worker.postMessage(0); clearTimeout(dog); dog = setTimeout(watch, 1000);
}
// 1초 동안 박자가 없으면 본다. 화면이 꺼져 있으면 기다리고, 켜져 있는데도 없으면 원래 박자로 바꾼다
function watch() { if (!cb) return; if (document.hidden) return void (dog = setTimeout(watch, 1000)); requestAnimationFrame(() => { dog = setTimeout(() => { if (cb && !document.hidden) drop(); }, 300); }); }
// 게임 화면의 캔버스에서 붓을 꺼낸다. 크기는 cv에, 모양(style)은 원래 캔버스에 적는다
export const lend = (canvas) => { if (worker) try { return canvas.transferControlToOffscreen(); } catch { /* 원래 캔버스에 그린다 */ } return canvas; };   // 캔버스를 페이지와 따로 화면에 나가게 넘긴다
export function brush(canvas) { const cv = lend(canvas), ctx = cv.getContext('2d'); watchLost(cv, ctx); return [cv, ctx]; }
