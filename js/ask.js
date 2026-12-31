// 되돌릴 수 없는 일을 하기 전에 묻는 창. 바깥을 누르면 취소된다
const $ = (id) => document.getElementById(id);
export function ask(title, text, ok, fn, danger = false) {
  $('askT').textContent = title; $('askP').textContent = text; $('askOk').textContent = ok; $('askOk').classList.toggle('bad', danger);
  const close = () => { $('ask').hidden = true; }, at = Date.now();
  $('askOk').onclick = () => { close(); fn(); }; $('askNo').onclick = close;
  $('ask').onclick = (e) => { if (e.target === $('ask') && Date.now() - at > 400) close(); };   // 연달아 누른 두 번째 터치로 닫히지 않게
  $('ask').hidden = false;
}
