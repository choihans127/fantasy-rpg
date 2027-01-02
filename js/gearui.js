// 장비 탭과 드롭 알림
import { G, say, wear, breakItem, breakAll, bulkItems, scrap, kept, toggleLock, unlock, preview, might, better, bestPlace, stripAll, wearBack, offItems, wornCount, enhance, enhCost, canEnhance } from './game.js';
import { overCrit, mightText, GRADES, MYTHIC, DIVINE, GEAR, PLACES, SLOT_NAME as SLOT, ENH, DUST, SETS, SET_AT, PARTS, partJobs, modText } from './data.js';
import { portraitOf, lookKey, wingShot, wingTall } from './sprites.js';
import { wingOf } from './wing.js';
import { fitCards, fitsKey } from './fitui.js';
import { power, lookOf, dustOf, mainText, traitText, optText, fxText, setNow, setTier } from './items.js';
import { ask } from './ask.js';
import { save } from './save.js';
import { gearImg } from './icons.js';
import { toast } from './ui.js';
import { openCraft } from './craftui.js';
import { powBox, powWin, powTag } from './powui.js';
import { wingTile, wingWin, wingKey, wingPic } from './wingui.js';
import { morph } from './morph.js';

const $ = (id) => document.getElementById(id);
const num = (n) => Math.round(n).toLocaleString();
const topCls = (g) => g >= DIVINE ? 'div' : g === MYTHIC ? 'myth' : '';   // 전용 글자색
export const topCard = (g) => g >= DIVINE ? ' divCard' : g === MYTHIC ? ' mythCard' : '';   // 전용 바탕
export const gradeName = (it) => `<b class="gn ${topCls(it.g)}" style="--g:${GRADES[it.g].col}">${it.name}</b>`;

const fxHtml = (it) => fxText(it).map(t => `<small class="sp">◆ ${t}</small>`).join('');
// 세트: 지금 낀 개수와 다음 효과. full이면 5단계를 모두 보여 준다
// now: setNow의 결과. 없으면 바탕 값을 보여 준다. lv: 아직 못 채운 단계를 이 레벨의 장비로 채웠을 때의 값으로 적는다
export const setList = (id, now, lv = 0, word = say) => `<ul class="setFx">${SET_AT.map((a, i) => { const t = now?.at[i], on = t?.on, top = on && t.g >= MYTHIC; return `<li class="${top ? 'on up' : on ? 'on' : ''}"><b>${a}개</b><span>${word(modText(on ? setTier(id, i, t.g, t.lv) : setTier(id, i, undefined, lv)))}${top ? ` <i class="${topCls(t.g)}">${GRADES[t.g].name}</i>` : ''}</span></li>`; }).join('')}</ul>`;
const setHtml = (it, full) => { if (!it.set) return ''; const S = SETS[it.set], now = setNow(G.eq, it.set), i = SET_AT.findIndex(a => a > now.n);
  return `<small class="set" style="--c:${S.col}">${S.name} 세트 ${now.n}/10 · ${PARTS[S.part].name}용${full || i < 0 ? '' : ` · ${SET_AT[i]}개: ${say(modText(setTier(it.set, i, undefined, it.lv)))}`}</small>` + (full ? setList(it.set, now, it.lv) : ''); };
// 세트에 맞는 역할과 직업 한 줄. 지금 캐릭터에게 맞으면 알려 준다
export const partLine = (id) => `<small class="part"><b style="--c:${SETS[id].col}">${PARTS[SETS[id].part].name}용</b> ${partJobs(SETS[id].part).join(', ')}</small>`;
const traitHtml = (it) => traitText(it) ? `<small class="tr">${say(traitText(it))}</small>` : '';
// 착용하면 달라지는 수치. [이름, 수치, 퍼센트로 적을지, 낮을수록 좋은지]
const DIFF = [['공격력', 'atk'], ['방어력', 'def'], ['체력', 'hp'], ['마나', 'mp'], ['치명타', 'crit', 1], ['강화치명타', (s) => overCrit(s.crit), 1], ['공격 간격', 'aspd', 2, 1], ['치명타 피해', 'cdmg', 1], ['스킬 피해', 'sdmg', 1], ['재사용 감소', 'cdr', 1], ['흡혈', 'ls', 1], ['마나 회복', 'mpr', 1], ['회피 확률', 'dodge', 1], ['초당 체력 회복', 'regen', 1], ['회복량', 'heal', 1], ['반격 피해', 'thorns', 1], ['가까운 적 피해', 'near', 1], ['먼 적 피해', 'far', 1], ['동료에게 가는 효과', 'aid', 1], ['도발 시간', 'hold', 1],
  ['사거리', 'range', 3], ['골드', 'gold', 1], ['경험치', 'exp', 1]];   // 세트 효과까지, 장비로 달라질 수 있는 수치는 모두 적는다
export function diffHtml(it, now, place) {   // 날개도 이것으로 견준다
  const o = it.slot === 'wing' ? { wing: it } : { gear: it, place }, to = preview(o);
  const l = DIFF.map(([n, k, u, low]) => {
    const d = typeof k === 'function' ? k(to) - k(now) : to[k] - now[k], v = u === 1 ? +(d * 100).toFixed(1) : u ? +d.toFixed(2) : Math.round(d); if (!v) return '';
    return `<i class="${(d > 0) !== !!low ? 'up' : 'down'}">${say(n)} ${v > 0 ? '+' : '−'}${num2(Math.abs(v))}${u === 1 ? '%' : u === 2 ? '초' : u === 3 ? '칸' : ''}</i>`;
  }).join('');
  const p = might(o) - might();
  return `<small class="cmp"><b class="mt ${p > 0 ? 'up' : p < 0 ? 'down' : ''}">전투력 ${p ? (p > 0 ? '▲ ' : '▼ ') + mightText(Math.abs(p)) : '그대로'}</b><span>착용하면</span>${l || '수치 변화 없음'}</small>`;
}
const num2 = (n) => n.toLocaleString();
function lockBtn(it) {
  const b = document.createElement('button'); b.className = 'lock'; b.setAttribute('aria-pressed', !!it.lock); b.setAttribute('aria-label', it.lock ? '잠금 풀기' : '잠그기'); b.onclick = () => toggleLock(it); return b;
}
const SURE = 2;   // 이 등급(Epic)부터는 분해하기 전에 묻는다
const stones = (n) => n < DUST.per ? `가루 ${n}개` : `강화석 ${num(Math.floor(n / DUST.per))}개${n % DUST.per ? ` 가루 ${n % DUST.per}개` : ''}`;   // 가루 n개를 강화석과 남는 가루로
const haveDust = () => `${num(G.bag.stone)}개${G.bag.dust ? ` · 가루 ${G.bag.dust}/${DUST.per}` : ''}`;
function scrapOne(it) {
  const up = better(it); if (it.g < SURE && !up) return breakItem(it);
  ask('장비를 분해할까요?', `${GRADES[it.g].name} ${it.name}\n${up ? '지금 낀 것보다 전투력이 높은 장비입니다.\n' : ''}${stones(dustOf(it))}를 받습니다. 되돌릴 수 없습니다.`, '분해', () => breakItem(it), true);
}
let sel = 'weapon', all = true;   // 고른 장비 칸, 가방을 모두 볼지 고른 칸의 부위만 볼지
function card(it, cmp = '') {
  const d = document.createElement('div'); d.className = 'gear' + topCard(it.g); d.style.setProperty('--g', GRADES[it.g].col);
  const top = `<div class="gt">${gradeName(it)}<em>${GRADES[it.g].name} · Lv.${it.lv} ${SLOT[it.slot]}</em></div><small>${say(mainText(it))}</small>${traitHtml(it)}${it.opts.length ? `<small class="op">${say(optText(it))}</small>` : ''}`;
  d.innerHTML = `<div class="artTop">${pic(it, 'gArt')}<div>${top}</div></div>${fxHtml(it)}${setHtml(it, !cmp)}${cmp}`;
  return d;
}
export const BG = ['#3a3833', '#1f3a5c', '#402a5e', '#17503f', '#5c3f14', '#5e1c32', '#544a78'];   // 등급마다 그림 바탕색
export const pic = (it, name, cls = G.cls) => it.slot === 'wing' ? wingPic(it, name) : gearImg(it, cls, BG[it.g], name);
const ROW = 10;   // 가방 한 줄의 칸 수(css의 #inv와 같게)
const none = (t) => { const d = document.createElement('div'); d.className = 'off'; d.textContent = t; return d; };

export function initGear() {
  $('breakAll').onclick = () => openWin({ bulk: true });
  $('unlockAll').onclick = openLocks;
  $('stripAll').onclick = () => {
    if (offItems().length) { const n = wearBack(); if (n) toast(`장비 ${n}개를 다시 착용했습니다`, 1.8); }
    else { const n = stripAll(() => !$('menu').hidden); if (n) toast(`장비 ${n}개를 벗어 가방에 넣었습니다${G.auto ? '\n메뉴를 닫으면 새로 얻는 장비는 저절로 착용합니다' : ''}`, 2.4); }
    gearPane();
  };
  for (const b of $('gOnly').children) b.onclick = () => { all = !b.dataset.s; gearPane(); };
  $('gWin').onclick = (e) => { if (e.target === $('gWin') && Date.now() - winAt > 400) closeWin(); };   // 연달아 누른 두 번째 터치로 닫히지 않게
}
const placeName = (id) => PLACES.find(p => p.id === id).name;
const enhTag = (id) => G.enh[id] ? `<i class="en">+${G.enh[id]}</i>` : '';
// 가운데 서 있는 캐릭터. 직업이나 의상, 날개, 손에 든 무기가 바뀔 때만 다시 그린다
const body = document.createElement('button'), doll = document.createElement('canvas'); body.className = 'body'; body.append(doll, Object.assign(document.createElement('span'), { textContent: '의상' })); body.onclick = () => openWin({ fit: true }); let bodyOf = '';
function drawBody() {
  const W = wingOf(G), key = lookKey(G) + W, arm = lookOf(G); if (bodyOf === key + arm) return body;
  bodyOf = key + arm; if (W) { doll.width = 190; doll.height = wingTall(W); doll.dataset.look = doll.dataset.wait = '-'; wingShot(doll, G, W, arm); } else { doll.dataset.wing = ''; portraitOf(doll, G, 'full', arm); } return body;
}
function tile({ id, name }) {
  const it = G.eq[id], b = document.createElement('button'); b.className = 'slot' + (it ? topCard(it.g) : ''); b.style.gridArea = id;
  if (it) b.style.setProperty('--g', GRADES[it.g].col);
  b.innerHTML = `${it ? pic(it) : '<u></u>'}<div><span><i class="pn">${name}${id === 'weapon' ? powTag() : ''}</i>${enhTag(id)}</span>${it ? gradeName(it) : '<b class="no">없음</b>'}</div>`;
  b.onclick = () => { sel = id; openWin({ worn: true }); }; return b;
}
// 가방의 아이템 한 칸
export function cell(it, now, fn) {   // fn: 누르면 옵션 창 대신 할 일(제작 탭)
  const b = document.createElement('button'), up = better(it, undefined, now); b.className = 'cell' + topCard(it.g); b.style.setProperty('--g', GRADES[it.g].col);
  b.setAttribute('aria-label', `${GRADES[it.g].name} ${it.name}${up ? ', 더 강함' : ''}${it.lock ? ', 잠김' : ''}`);
  b.innerHTML = `${pic(it)}<span>Lv.${it.lv}</span>${up ? '<i class="up">▲</i>' : ''}${it.lock ? '<i class="lock"></i>' : ''}`;
  b.onclick = fn || (() => { if (all || PLACES.find(p => p.id === sel).slot !== it.slot) sel = bestPlace(it); openWin({ it }); }); return b;
}
/* ----- 옵션 창: 가방의 아이템이나 장비 칸을 누르면 뜬다 ----- */
let wingAt = '', wingEl = null;   // 장비 창의 날개 칸. 달라졌을 때만 다시 만든다
let win = null, winAt = 0;   // win: { it } 가방의 아이템 / { worn } 장비 칸(sel) / { bulk } 한꺼번에 분해 / { locks } 잠금 한 번에 풀기 / { fit } 의상 / { pow } 권능석 / { wing } 날개
function openWin(w) { win = w; winAt = Date.now(); drawWin(); $('gWinIn').firstChild.scrollTop = 0; }
export const openPow = () => { sel = 'weapon'; openWin({ pow: true }); };
export function closeWin() { win = null; $('gWin').hidden = true; }
const btn = (text, fn, cls = '') => { const b = document.createElement('button'); b.textContent = text; b.className = cls; b.disabled = !fn; b.onclick = fn; return b; };
const col = (title, ...kids) => { const d = document.createElement('div'), h = document.createElement('em'); d.className = 'winCol'; h.textContent = title; d.append(h, ...kids); return d; };
export const openItem = (it) => { sel = bestPlace(it); openWin({ it }); };   // 다른 창에서 가방의 장비를 볼 때
export function drawWin() {
  if (win && win.it && !G.inv.includes(win.it)) win = null;   // 분해했거나 착용했다
  $('gWin').hidden = !win; if (!win) return; if (win.bulk) return drawBulk(); if (win.locks) return drawLocks(); if (win.fit) return drawFits(); if (win.wing) return wingWin($('gWinIn'), closeWin); if (win.pow) return powWin($('gWinIn'), () => openWin({ worn: true }), closeWin);
  const { it } = win, now = G.eq[sel], slot = PLACES.find(p => p.id === sel).slot, foot = document.createElement('div'), cols = document.createElement('div'); foot.className = 'gb'; cols.className = 'winCols';
  if (it) {
    const same = PLACES.filter(p => p.slot === it.slot), pick = document.createElement('div'); pick.className = 'segs';
    if (same.length > 1) for (const p of same) { const b = btn(p.name, () => { sel = p.id; drawWin(); }); b.setAttribute('aria-pressed', p.id === sel); pick.append(b); }
    cols.append(col('고른 장비', card(it, diffHtml(it, preview(), sel))), col(`지금 낀 장비 · ${placeName(sel)}`, ...(same.length > 1 ? [pick] : []), now ? card(now) : none('비어 있습니다')));
    foot.append(btn('착용', () => wear(it, sel), 'main'), ...rollBtn(it), ...(it.set ? kitBtn(it) : [it.lock ? btn('잠김') : kept(it) ? btn('더 강해서 분해 잠금', () => openWin({ bulk: true })) : btn(`분해 (${stones(dustOf(it))})`, () => scrapOne(it))]), lockBtn(it));
  } else {
    const n = G.inv.filter(x => x.slot === slot).length;
    cols.append(col(`지금 낀 장비 · ${placeName(sel)}`, now ? card(now) : none('비어 있습니다')), sel === 'weapon' ? col('권능석 · 장비 칸 강화', powBox(openPow), enhBox()) : col('장비 칸 강화', enhBox()));
    foot.append(...rollBtn(now), ...kitBtn(now), btn(n ? `가방의 ${SLOT[slot]} ${n}개 보기` : `가방에 ${SLOT[slot]} 없음`, n ? () => { all = false; closeWin(); gearPane(); $('inv').scrollIntoView({ block: 'end' }); } : null));
  }
  foot.append(btn('닫기', closeWin)); morph($('gWinIn'), [cols, foot]);
}
// 세트 장비를 올리고 분해하고 바꾸는 것은 모두 제작 탭의 세트 관리에서 한다
const rollBtn = (it) => it && (it.opts.length || it.fx?.length) ? [btn('옵션 뽑기', () => openCraft('Roll', it))] : [];   // 옵션 다시 뽑기도 제작 탭에서 한다
const kitBtn = (it) => it?.set ? [btn('세트 관리', () => openCraft('Kit', it))] : [];
let fitsOf = '';   // 지금 그려져 있는 의상 창. 사냥 중에 바뀐 것이 없으면 다시 그리지 않는다
function drawFits() { const key = fitsKey(); if (key === fitsOf && $('gWinIn').querySelector('.robes')) return; fitsOf = key; const foot = document.createElement('div'); foot.className = 'gb'; foot.append(btn('닫기', closeWin)); $('gWinIn').replaceChildren(...fitCards(), foot); }
/* ----- 한꺼번에 분해: 어느 등급까지 분해할지, 더 좋은 장비를 잠글지, 사냥에서 얻은 것을 어디까지 자동 분해할지 고르고, 그 선택은 기기에 기억한다 ----- */
const UPTO = 'fantasy-rpg-sell', KEEP = 'fantasy-rpg-keep', AUTO = 'fantasy-rpg-scrap', TOP = MYTHIC - 1;   // 앞의 둘은 판매였을 때의 이름을 그대로 쓴다
const recall = (k, low, or) => { try { const v = JSON.parse(localStorage.getItem(k)); return Number.isInteger(v) && v >= low && v <= TOP ? v : or; } catch { return or; } }, store = (k, v) => { try { localStorage.setItem(k, v); } catch { /* 저장 불가 환경 */ } };
let upTo = recall(UPTO, 0, 2); scrap.auto = recall(AUTO, -1, -1);
try { scrap.keep = localStorage.getItem(KEEP) !== 'false'; } catch { /* 저장 불가 환경 */ }
const dust = (l) => l.reduce((a, it) => a + dustOf(it), 0);
function drawBulk() {
  const every = bulkItems(TOP), l = every.filter(it => it.g <= upTo), now = might(), ups = new Set(scrap.keep ? [] : every.filter(it => better(it, undefined, now))), up = l.filter(it => ups.has(it)).length, box = document.createElement('div'), segs = document.createElement('div'), foot = document.createElement('div'); box.className = 'bulk'; segs.className = 'segs'; foot.className = 'gb';
  for (let g = 0; g <= TOP; g++) {
    const own = every.filter(it => it.g === g), n = own.filter(it => ups.has(it)).length, b = document.createElement('button'), on = g <= upTo, sum = own.length ? stones(dust(own)) : '-'; b.className = on ? 'in' : ''; b.style.setProperty('--g', GRADES[g].col); b.setAttribute('aria-pressed', g === upTo); b.setAttribute('aria-label', `${GRADES[g].name}까지 분해, ${own.length}개 ${sum}${n ? `, 더 강한 장비 ${n}개` : ''}`);
    b.innerHTML = `<b>${GRADES[g].name}</b><span>${own.length}개${n ? ` <i>▲${n}</i>` : ''}</span><small>${sum}</small>`;
    b.onclick = () => { upTo = g; store(UPTO, g); drawBulk(); }; segs.append(b);
  }
  box.innerHTML = `<div class="gt"><b>한꺼번에 분해</b><em>가진 강화석 ${haveDust()}</em></div>`; box.append(segs);
  const row = document.createElement('div'), sw = btn(scrap.keep ? '켜짐' : '꺼짐', () => { scrap.keep = !scrap.keep; store(KEEP, scrap.keep); drawBulk(); }); row.className = 'keep';
  row.innerHTML = `<b>더 좋은 장비 분해 잠금</b><small>${scrap.keep ? 'Legendary 이하 중 끼면 전투력이 오르는 장비는 분해할 수 없습니다' : '끼면 전투력이 오르는 장비도 분해할 수 있습니다'}</small>`; sw.setAttribute('aria-pressed', scrap.keep); sw.setAttribute('aria-label', `더 좋은 장비 분해 잠금 ${scrap.keep ? '끄기' : '켜기'}`); row.append(sw); box.append(row);
  const auto = document.createElement('div'), pick = document.createElement('div'); auto.className = 'auto'; pick.className = 'pick';
  auto.innerHTML = `<b>사냥에서 얻은 장비 자동 분해</b><small>${scrap.auto < 0 ? '꺼져 있습니다. 모두 가방에 넣습니다' : `${GRADES[scrap.auto].name}까지 바로 분해합니다. 더 강한 장비는 남깁니다`}</small>`;
  const setAuto = (g) => { scrap.auto = g; store(AUTO, g); drawBulk(); };
  for (let g = -1; g <= TOP; g++) { const b = btn(g < 0 ? '끔' : GRADES[g].name, () => g > SURE && g > scrap.auto ? ask(`${GRADES[g].name}까지 자동 분해할까요?`, `앞으로 얻는 ${GRADES[g].name} 이하 장비 중 지금 낀 것보다 강하지 않은 것은 묻지 않고 바로 분해합니다.\n장비 합성의 재료로도 남지 않고, 되돌릴 수 없습니다.`, '켜기', () => setAuto(g), true) : setAuto(g)); b.setAttribute('aria-pressed', g === scrap.auto); b.setAttribute('aria-label', g < 0 ? '자동 분해 끄기' : `${GRADES[g].name}까지 자동 분해`); pick.append(b); }
  auto.append(pick); box.append(auto);
  box.insertAdjacentHTML('beforeend', `${up ? `<small class="warn">▲ 지금 낀 것보다 강한 장비 ${up}개가 들어 있습니다.</small>` : `<small>가루 ${DUST.per}개가 모이면 강화석 1개가 됩니다. 잠근 장비, 세트 장비, Mythic 이상은 여기서 분해하지 않습니다.</small>`}`);
  const go = () => { breakAll(l); save(G); closeWin(); toast(`장비 ${l.length}개를 분해했습니다\n${stones(dust(l))}를 얻었습니다`, 2); };
  const rare = () => ask(`장비 ${l.length}개를 분해할까요?`, `${GRADES.map((r, g) => [r.name, l.filter(it => it.g === g).length]).filter(x => x[1]).map(([n, c]) => `${n} ${c}개`).join(', ')}\n${up ? `지금 낀 것보다 강한 장비 ${up}개가 들어 있습니다.\n` : ''}${stones(dust(l))}를 받습니다. 되돌릴 수 없습니다.`, '모두 분해', go, true);
  foot.append(btn(l.length ? `${GRADES[upTo].name}까지 ${l.length}개 분해 (${stones(dust(l))})` : '분해할 장비가 없습니다', l.length ? () => (up || l.some(it => it.g > SURE) ? rare() : go()) : null, 'main'), btn('닫기', closeWin));
  morph($('gWinIn'), [box, foot]);
}
/* ----- 잠금 한 번에 풀기: 가방에서 잠근 장비를 골라 모두 푼다. 장비 창과 세트 관리가 함께 쓴다 ----- */
let keys = new Set();   // 풀려고 고른 장비
export const lockedItems = () => G.inv.filter(it => it.lock).sort((a, b) => !!b.set - !!a.set || b.g - a.g || b.lv - a.lv);
export const openLocks = () => { keys = new Set(); openWin({ locks: true }); };
function drawLocks() {
  const l = lockedItems(), box = document.createElement('div'), g = document.createElement('div'), foot = document.createElement('div'); box.className = 'bulk locks'; g.className = 'mkGrid'; foot.className = 'gb'; for (const x of keys) if (!l.includes(x)) keys.delete(x);
  const n = keys.size, every = n === l.length;
  box.innerHTML = `<div class="gt"><b>잠금 한 번에 풀기</b><em>가방의 잠근 장비 ${l.length}개 중 ${n}개 고름</em></div>`; g.append(...l.map(x => { const c = cell(x, undefined, () => { if (!keys.delete(x)) keys.add(x); drawLocks(); }); c.querySelector('.up')?.remove(); c.setAttribute('aria-pressed', keys.has(x)); return c; }));
  box.append(g); box.insertAdjacentHTML('beforeend', `<small>${l.length ? '누르면 고르고 다시 누르면 뺍니다. 잠금을 풀면 분해할 수 있게 되고, 가방이 가득 찼을 때 약한 장비는 저절로 분해될 수 있습니다. 세트 장비는 저절로 분해되지 않습니다.' : '가방에 잠근 장비가 없습니다.'}</small>`);
  foot.append(btn(n ? `${n}개 잠금 풀기` : '고른 장비 없음', n ? () => { unlock([...keys]); save(G); closeWin(); toast(`장비 ${n}개의 잠금을 풀었습니다`, 1.8); } : null, 'main'), btn(every && n ? '모두 빼기' : '모두 고르기', l.length ? () => { keys = new Set(every ? [] : l); drawLocks(); } : null), btn('닫기', closeWin));
  morph($('gWinIn'), [box, foot]);
}
// 강화 버튼은 어느 칸을 열어도 창의 같은 자리(오른쪽 맨 아래)에 온다. 칸에 다른 상자를 더하면 이 위에 둔다
function enhBox() {
  const n = G.enh[sel], cap = ENH.cap(G.lv), full = n >= cap, pc = (v) => Math.round(v * ENH.per * 100) + '%', e = document.createElement('div'); e.className = 'enh';
  e.innerHTML = `<div><b>${placeName(sel)} +${n}</b><em>한도 +${cap}</em></div><small>낀 장비의 기본 수치 +${pc(n)}${full ? '' : ` → <i class="up">+${pc(n + 1)}</i>`}. 장비를 바꿔도 남습니다.</small><small class="have">가진 강화석 <b>${haveDust()}</b></small>`;
  e.append(btn(full ? `Lv.${(cap + 1) * ENH.every}에 +${cap + 1} 열림` : `강화 (강화석 ${enhCost(sel)}개)`, canEnhance(sel) ? () => enhance(sel) : null, 'main')); if (!full) e.lastChild.dataset.rep = 'enh-' + sel; return e;
}
export function gearPane() {
  for (const b of $('gOnly').children) b.setAttribute('aria-pressed', !b.dataset.s === all);
  const slot = PLACES.find(p => p.id === sel).slot, only = all ? '' : slot;
  const k = wingKey(); if (k !== wingAt) { const e = wingTile(() => openWin({ wing: true })); wingEl?.replaceWith(e); wingAt = k; wingEl = e; }   // 새 칸으로 먼저 바꿔 끼운다. morph에 맡기면 속이 옛 칸으로 옮겨 가 다음에 그릴 때 빈칸이 된다
  morph($('worn'), [drawBody(), ...PLACES.map(tile), wingEl]);
  $('gOnly').children[1].textContent = `${SLOT[slot]}만`;
  $('invLabel').textContent = `가방 ${G.inv.length}/${GEAR.bagMax}`;
  const now = might(), list = G.inv.filter(it => !only || it.slot === only).sort((a, b) => b.g - a.g || power(b) - power(a)), blank = () => { const d = document.createElement('div'); d.className = 'cell'; return d; };
  morph($('inv'), [...list.map(it => cell(it, now)), ...Array.from({ length: Math.max(0, ROW * 2 - list.length, (ROW - list.length % ROW) % ROW) }, blank)]);
  drawWin();
  const back = offItems().length; $('stripAll').textContent = back ? '다시 착용' : '전체 해제'; $('stripAll').disabled = !!G.party || !(back || wornCount()); $('unlockAll').disabled = !G.inv.some(it => it.lock);
}
