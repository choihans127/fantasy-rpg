// 길게 누르면 이어서 올리기: 버튼에 data-rep을 적으면 누르고 있는 동안 되풀이한다.
// 올릴 때마다 버튼을 새로 그리므로 같은 이름(data-rep)의 버튼을 다시 찾아 누른다. 재료가 떨어지거나 끝까지 올리면 멈춘다
const WAIT = 420, EVERY = 110;
// redraw(): 지금 창을 다시 그린다. 누르고 있는 동안에는 저절로 그리지 않기 때문에 직접 부른다
export function initHold(boxes, redraw) {
  let t = 0, key = '', did = false;
  const stop = () => { clearTimeout(t); key = ''; };
  const step = () => {
    const b = boxes.map(x => x.querySelector(`[data-rep="${key}"]`)).find(b => b && b.offsetWidth && !b.disabled); if (!b) return stop();
    did = true; b.click(); redraw(); t = setTimeout(step, EVERY);
  };
  for (const x of boxes) {
    x.addEventListener('pointerdown', (e) => { stop(); did = false; const b = e.target.closest('[data-rep]'); if (!b || b.disabled || e.button) return; key = b.dataset.rep; t = setTimeout(step, WAIT); });
    x.addEventListener('click', (e) => { if (did && e.isTrusted) { did = false; e.stopPropagation(); e.preventDefault(); } }, true);   // 손을 뗄 때 한 번 더 오르지 않게
    x.addEventListener('contextmenu', (e) => { if (e.target.closest('[data-rep]')) e.preventDefault(); });
  }
  for (const n of ['pointerup', 'pointercancel']) addEventListener(n, stop, true);
  addEventListener('blur', stop);   // 다른 앱으로 나갈 때
}
