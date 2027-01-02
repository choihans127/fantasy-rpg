// 얻은 것: 사냥하는 동안 얻은 장비, 각인석, 자동 진행의 보상, 오른 전투력을 왼쪽 끝(버프 줄 아래)에 작은 줄로 쌓는다. 새것이 위에 온다.
// Legendary부터는 나무판으로 크게, Rare까지는 한 줄로 묶는다. 앞 카메라가 세로 가운데에 있어 정해진 높이(ROOM)를 넘으면 오래된 작은 줄부터 걷는다.
import { G } from './game.js';
import { mightText, PLACES, GRADES, MYTHIC, DIVINE, SET_GRADE } from './data.js';
import { pic, gradeName } from './gearui.js';

const num = (n) => Math.round(n).toLocaleString(), $ = (id) => document.getElementById(id);
const BIG = SET_GRADE, LOW = 1;   // 크게 보이는 등급부터, 묶는 등급까지
const ROOM = 98, ROOM_RAID = 52;  // 레이드에서는 위에 얼굴과 피해량 표가 있어 좁다
const H = { big: 49, wide: 56, small: 29 };
let told = 0, toldAt = -1e9;   // 착용한 줄에 이미 적은 전투력과 그때
let rows = [];   // { el, size, kind, t 시간 재는 것, n 묶은 수, g 묶은 것 가운데 가장 높은 등급, sum 오른 전투력 }

const drop = (r) => { clearTimeout(r.t); r.el.remove(); rows = rows.filter(x => x !== r); };
const keep = (r, sec) => { clearTimeout(r.t); r.t = setTimeout(() => drop(r), sec * 1000); };
function add(html, sec, { size = 'small', kind = '', col = '', myth = '' } = {}) {
  const el = document.createElement('div'), r = { el, size, kind }; el.className = `gr ${size}${myth}`; if (col) el.style.setProperty('--g', col); el.innerHTML = html;
  $('gains').prepend(el); rows.unshift(r); keep(r, sec);
  const room = G.party ? ROOM_RAID : ROOM, tall = () => rows.reduce((a, x) => a + H[x.size], 0);
  while (rows.length > 1 && tall() > room) drop(rows.findLast(x => x !== r && x.size !== 'big') || rows.at(-1));
  return r;
}
const upDown = (d) => `<u class="${d > 0 ? 'up' : 'down'}">전투력 ${d > 0 ? '▲' : '▼'} ${mightText(Math.abs(d))}</u>`;
// 저절로 착용한 장비(worn: { old 벗은 장비, place 칸, d 오른 전투력 }): 끼고 있던 장비가 든 칸에 새 장비가 꽂히고, 그 순간 위쪽의 전투력이 함께 번쩍인다
const swap = (it, old) => `<span class="eqIn">${old ? pic(old) : ''}${pic(it)}</span>`;
function wornUp(d) {
  if (performance.now() - toldAt > 300) told = 0; told += d; toldAt = performance.now();
  const c = $('cp'); c.classList.remove('hit'); void c.offsetWidth; c.classList.add('hit'); c.onanimationend = () => c.classList.remove('hit');
}
export function gainItem(it, note, worn, dust, fresh) {
  if (fresh) note = `도감에 새로 등록${dust ? ' · 자동 분해' : ''}`;
  const G0 = GRADES[it.g], my = it.g >= MYTHIC, top = it.g >= DIVINE;
  if (dust && it.g < BIG && !fresh) {   // 자동 분해한 것은 한 줄에 합친다
    let r = rows.find(x => x.kind === 'dust'); const n = (r?.n || 0) + 1, sum = (r?.sum || 0) + dust, html = `${pic(it)}<p><b>자동 분해 ${n}개</b><small>강화석 가루 ${sum}개</small></p>`;
    if (r) { r.el.style.setProperty('--g', G0.col); r.el.innerHTML = html; keep(r, 3.5); } else r = add(html, 3.5, { kind: 'dust', col: G0.col }); r.n = n; r.sum = sum; return;
  }
  if (it.g <= LOW && !worn && !fresh) {   // 낮은 등급은 한 줄로
    const r = rows.find(x => x.kind === 'low');
    if (r) { r.n++; r.g = Math.max(r.g, it.g); r.el.style.setProperty('--g', GRADES[r.g].col); r.el.innerHTML = `${pic(it)}<p><b>장비 ${r.n}개</b><small>${r.g ? `${GRADES[r.g].name}까지` : GRADES[0].name}</small></p>`; return keep(r, 3.5); }
  }
  const r = add(worn ? `${swap(it, worn.old)}<p>${gradeName(it)}<small>${G0.name} · <em>${PLACES.find(p => p.id === worn.place).name} 착용 완료</em> ${upDown(worn.d)}</small></p>` : `${pic(it)}<p>${gradeName(it)}<small>${G0.name} · ${note}</small></p>`, top ? 9 : my ? 7 : worn || it.g >= BIG ? 5 : 3.5, { size: worn || it.g >= BIG ? 'big' : 'small', kind: it.g <= LOW && !worn ? 'low' : '', col: G0.col, myth: top ? ' divDrop' : my ? ' mythDrop' : '' }); if (worn) { r.el.classList.add('worn'); wornUp(worn.d); }
  r.n = 1; r.g = it.g;
  if (my) { const f = $('flash'); f.hidden = false; f.classList.toggle('div', top); f.style.animation = 'none'; void f.offsetWidth; f.style.animation = ''; setTimeout(() => { f.hidden = true; }, 1200); }
}
export const gainText = (title, text, sec = 4) => { add(`<p><b>${title}</b><small>${text.split(' · ').map(t => `<span>${t}</span>`).join(' · ')}</small></p>`, sec, { size: 'wide' }); };
// 사냥터의 지역 보스가 떨어뜨린 조각. 같은 조각은 한 줄에 합친다. have: 지금까지 모은 수
export function gainFrag(name, have, need) {
  let r = rows.find(x => x.kind === name); const n = (r?.n || 0) + 1, html = `<p><b>${name} ${n}개</b><small>모은 조각 ${have}/${need}</small></p>`;
  if (r) { r.el.innerHTML = html; keep(r, 3.5); } else r = add(html, 3.5, { kind: name }); r.n = n;
}
// 전투력이 d만큼 달라졌다. 방금 착용한 줄에 적은 만큼은 빼고, 남은 것을 한 줄에 합쳐서 보여 준다
export function gainMight(d) {
  if (performance.now() - toldAt < 300) d -= told; told = 0; if (!d) return;
  let r = rows.find(x => x.kind === 'might'); const sum = (r?.sum || 0) + d; if (!sum) return r && drop(r);
  const html = `<p>${upDown(sum)}</p>`; if (r) { r.el.innerHTML = html; keep(r, 2); } else r = add(html, 2, { kind: 'might' }); r.sum = sum;
}
export const resetGains = () => { for (const r of [...rows]) drop(r); };
