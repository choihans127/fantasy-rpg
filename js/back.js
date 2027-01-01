// 휴대폰의 뒤로 가기: 열린 창을 위에서부터 하나씩 닫는다. 열린 창이 없으면 한 번은 막고 알려 주고, 한 번 더 누르면 게임을 나간다.
// 브라우저는 누른 적 없이 쌓은 기록을 건너뛰므로, 창이 열릴 때와 화면을 누를 때 기록을 쌓는다. 늘 열린 창의 수보다 하나 더 쌓아 둔다. 기록의 d는 쌓인 수이다
const $ = (id) => document.getElementById(id);
let have = history.state?.d || 0, leaving = false;
// LAYERS: 위에 뜨는 순서대로 [창, 닫는 일]. 닫을 수 없는 창(첫 직업 고르기 등)은 열려 있지 않은 것으로 친다
export function initBack(LAYERS, tip) {
  const open = () => LAYERS.filter(([id, , can]) => !$(id).hidden && (!can || can()));
  const fill = (n) => { while (have < n) history.pushState({ d: ++have }, ''); };
  const see = new MutationObserver(() => { if (open().length) fill(open().length + 1); }); for (const [id] of LAYERS) see.observe($(id), { attributeFilter: ['hidden'] });
  addEventListener('pointerup', () => { leaving = false; fill(open().length + 1); });
  addEventListener('popstate', (e) => {
    have = e.state?.d || 0; if (leaving) return;
    const top = open()[0]; if (top) return top[1]();
    tip('한 번 더 누르면 게임을 나갑니다'); if (have) { leaving = true; history.go(-have); }
  });
}
