// 창을 다시 그릴 때 달라진 곳만 고친다. 통째로 갈아 끼우면 휴대폰에서 한두 프레임 비어 보여 깜박인다.
// 누르는 일은 onclick으로만 적어야 새것으로 옮겨진다. 캔버스는 data-k가 같으면 그려 둔 것을 그대로 쓴다
function same(o, n) {
  if (o === n) return;
  if (o.nodeType !== n.nodeType || o.nodeName !== n.nodeName || (o.nodeName === 'CANVAS' && o.dataset.k !== n.dataset.k)) return o.replaceWith(n);
  if (o.nodeType !== 1) { if (o.data !== n.data) o.data = n.data; return; }
  for (const { name } of [...o.attributes]) if (!n.hasAttribute(name)) o.removeAttribute(name);
  for (const { name, value } of n.attributes) if (o.getAttribute(name) !== value) o.setAttribute(name, value);
  o.onclick = n.onclick; morph(o, [...n.childNodes]);
}
export function morph(box, nodes) {
  nodes.forEach((n, i) => { const o = box.childNodes[i]; if (o) same(o, n); else box.append(n); });
  while (box.childNodes.length > nodes.length) box.lastChild.remove();
}
