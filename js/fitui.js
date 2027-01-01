// 의상 창: 장비 창의 캐릭터를 누르면 뜬다. 얻지 않은 옷도 입은 모습을 먼저 볼 수 있다
import { G } from './game.js';
import { FITS, FORK, fitJob } from './data.js';
import { portraitOf, fitKey, lookKey } from './sprites.js';
import { lookOf } from './items.js';
import { ownFit, wearFit, buyFit, GOAL } from './fit.js';
import { ask } from './ask.js';
import { save } from './save.js';
const num = (n) => Math.round(n).toLocaleString();
// 사기: 상점과 의상 창이 함께 쓴다
export function askFit(id) { const F = FITS[id]; ask(`${F.name} 의상을 살까요?`, `${num(F.price)} G를 냅니다. 모든 캐릭터가 자기 직업의 옷으로 입을 수 있고, 능력치는 바뀌지 않습니다.`, '사기', () => { if (buyFit(id)) { wearFit(id); save(G); } }); }
export const fitsKey = () => JSON.stringify([lookKey(G), lookOf(G.eq.weapon), G.tier, Object.keys(FITS).map(id => [ownFit(id), G.gold >= FITS[id].price, GOAL[id] && Math.min(GOAL[id][1], GOAL[id][2]())])]);   // 의상 창에 보이는 것
export function fitCards() {
  const box = document.createElement('div'), arm = lookOf(G.eq.weapon); box.className = 'robes';
  for (const id of ['', ...Object.keys(FITS)]) {
    const F = FITS[id], own = !id || ownFit(id), on = (G.fit || '') === id, g = GOAL[id], c = document.createElement('div'), cv = document.createElement('canvas'), b = document.createElement('button');
    if (id && !fitKey({ ...G, fit: id })) continue;   // 아직 그림이 없는 직업
    c.className = 'robe' + (own ? '' : ' no') + (on ? ' on' : ''); portraitOf(cv, { ...G, fit: id }, 'full', arm);
    c.append(cv); c.insertAdjacentHTML('beforeend', `<b>${F ? F.name : '기본'}</b><small>${F ? F.who[fitJob(G)] || '' : '전직 차수의 옷'}</small>`);
    b.textContent = on ? '입는 중' : own ? '입기' : F.price ? `${num(F.price)} G` : `${Math.min(g[1], g[2]())}/${g[1]}`;
    b.disabled = on || !own && !(F.price && G.gold >= F.price); b.onclick = () => own ? wearFit(id) : askFit(id);
    c.append(b); if (!own) c.insertAdjacentHTML('beforeend', `<small class="how">${F.price ? '상점에서도 판매' : g[0]}</small>`); box.append(c);
  }
  const p = document.createElement('p'); p.className = 'tNote'; p.textContent = '의상은 겉모습만 바꾸고 능력치는 그대로입니다. 얻은 의상은 모든 캐릭터가 입을 수 있습니다.' + (G.tier < FORK ? ` ${FORK}차 전직을 하면 고른 직업의 옷으로 바뀝니다.` : '');
  return [box, p];
}
