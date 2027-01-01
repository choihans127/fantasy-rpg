// 얻은 것: 사냥하는 동안 얻은 장비, 각인석, 자동 진행의 보상, 오른 전투력을 왼쪽 끝(버프 줄 아래)에 작은 줄로 쌓는다. 새것이 위에 온다.
// Legendary부터는 나무판으로 크게, Rare까지는 한 줄로 묶는다. 앞 카메라가 세로 가운데에 있어 정해진 높이(ROOM)를 넘으면 오래된 작은 줄부터 걷는다.
import { G } from './game.js';
import { mightText, GRADES, MYTHIC, DIVINE, SET_GRADE } from './data.js';
import { pic, gradeName } from './gearui.js';

const num = (n) => Math.round(n).toLocaleString(), $ = (id) => document.getElementById(id);
const BIG = SET_GRADE, LOW = 1;   // 크게 보이는 등급부터, 묶는 등급까지
const ROOM = 96, ROOM_RAID = 52;  // 레이드에서는 위에 얼굴과 피해량 표가 있어 좁다
const H = { big: 49, wide: 56, small: 29 };
let rows = [];   // { el, size, kind, t 시간 재는 것, n 묶은 수, g 묶은 것 가운데 가장 높은 등급, sum 오른 전투력, wornAt 바로 착용한 때 }

const drop = (r) => { clearTimeout(r.t); r.el.remove(); rows = rows.filter(x => x !== r); };
const keep = (r, sec) => { clearTimeout(r.t); r.t = setTimeout(() => drop(r), sec * 1000); };
function add(html, sec, { size = 'small', kind = '', col = '', myth = '' } = {}) {
  const el = document.createElement('div'), r = { el, size, kind }; el.className = `gr ${size}${myth}`; if (col) el.style.setProperty('--g', col); el.innerHTML = html;
  $('gains').prepend(el); rows.unshift(r); keep(r, sec);
  const room = G.party ? ROOM_RAID : ROOM, tall = () => rows.reduce((a, x) => a + H[x.size], 0);
  while (rows.length > 1 && tall() > room) drop(rows.findLast(x => x !== r && x.size !== 'big') || rows.at(-1));
  return r;
}
export function gainItem(it, note, worn) {
  const G0 = GRADES[it.g], my = it.g >= MYTHIC, top = it.g >= DIVINE;
  if (it.g <= LOW && !worn) {   // 낮은 등급은 한 줄로
    const r = rows.find(x => x.kind === 'low');
    if (r) { r.n++; r.g = Math.max(r.g, it.g); r.el.style.setProperty('--g', GRADES[r.g].col); r.el.innerHTML = `${pic(it)}<p><b>장비 ${r.n}개</b><small>${r.g ? `${GRADES[r.g].name}까지` : GRADES[0].name}</small></p>`; return keep(r, 3.5); }
  }
  const r = add(`${pic(it)}<p>${gradeName(it)}<small>${G0.name} · ${note}</small></p>`, top ? 9 : my ? 7 : it.g >= BIG ? 5 : 3.5, { size: it.g >= BIG ? 'big' : 'small', kind: it.g <= LOW && !worn ? 'low' : '', col: G0.col, myth: top ? ' divDrop' : my ? ' mythDrop' : '' });
  r.n = 1; r.g = it.g; if (worn) r.wornAt = performance.now();
  if (my) { const f = $('flash'); f.hidden = false; f.classList.toggle('div', top); f.style.animation = 'none'; void f.offsetWidth; f.style.animation = ''; setTimeout(() => { f.hidden = true; }, 1200); }
}
export const gainText = (title, text, sec = 4) => { add(`<p><b>${title}</b><small>${text.split(' · ').map(t => `<span>${t}</span>`).join(' · ')}</small></p>`, sec, { size: 'wide' }); };
const upDown = (d) => `<u class="${d > 0 ? 'up' : 'down'}">전투력 ${d > 0 ? '▲' : '▼'} ${mightText(Math.abs(d))}</u>`;
// 전투력이 d만큼 달라졌다. 방금 착용한 장비가 있으면 그 줄에 붙이고, 아니면 한 줄에 합쳐서 보여 준다
export function gainMight(d) {
  const w = rows.find(x => x.wornAt && performance.now() - x.wornAt < 300); if (w) { w.wornAt = 0; w.el.querySelector('small').insertAdjacentHTML('beforeend', ` ${upDown(d)}`); return; }
  let r = rows.find(x => x.kind === 'might'); const sum = (r?.sum || 0) + d; if (!sum) return r && drop(r);
  const html = `<p>${upDown(sum)}</p>`; if (r) { r.el.innerHTML = html; keep(r, 2); } else r = add(html, 2, { kind: 'might' }); r.sum = sum;
}
export const resetGains = () => { for (const r of [...rows]) drop(r); };
