// 장비 탭과 드롭 알림
import { G, say, wear, sellItem, sellAll, weakItems, toggleLock, preview, might, better, bestPlace, stripAll, wearBack, offItems, wornCount, enhance, enhCost, canEnhance } from './game.js';
import { mightText, GRADES, MYTHIC, DIVINE, DIVINE_LV, GEAR, PLACES, SLOT_NAME as SLOT, ENH, SETS, SET_AT, PARTS, partOf, partJobs, RAID, RAID_FORMS, raidForm, modText } from './data.js';
import { portraitOf, lookKey } from './sprites.js';
import { fitCards, fitsKey } from './fitui.js';
import { power, lookOf, sellPrice, mainText, traitText, optText, fxText, setNow, setTier, nextGrade } from './items.js';
import { ask } from './ask.js';
import { save } from './save.js';
import { gearIcon } from './icons.js';
import { raid, fragOf, raise, canRaise, raiseCost, melt, meltOf, swapsOf, swapSet } from './raid.js';
import { toast } from './ui.js';
import { powBox, powWin, powTag } from './powui.js';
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
const DIFF = [['공격력', 'atk'], ['방어력', 'def'], ['체력', 'hp'], ['마나', 'mp'], ['치명타', 'crit', 1], ['공격 간격', 'aspd', 2, 1], ['치명타 피해', 'cdmg', 1], ['스킬 피해', 'sdmg', 1], ['재사용 감소', 'cdr', 1], ['흡혈', 'ls', 1], ['마나 회복', 'mpr', 1], ['사거리', 'range', 3], ['골드', 'gold', 1], ['경험치', 'exp', 1]];
function diffHtml(it, now, place) {
  const to = preview({ gear: it, place });
  const l = DIFF.map(([n, k, u, low]) => {
    const d = to[k] - now[k], v = u === 1 ? +(d * 100).toFixed(1) : u ? +d.toFixed(2) : Math.round(d); if (!v) return '';
    return `<i class="${(d > 0) !== !!low ? 'up' : 'down'}">${say(n)} ${v > 0 ? '+' : '−'}${num2(Math.abs(v))}${u === 1 ? '%' : u === 2 ? '초' : u === 3 ? '칸' : ''}</i>`;
  }).join('');
  const p = might({ gear: it, place }) - might();
  return `<small class="cmp"><b class="mt ${p > 0 ? 'up' : p < 0 ? 'down' : ''}">전투력 ${p ? (p > 0 ? '▲ ' : '▼ ') + mightText(Math.abs(p)) : '그대로'}</b><span>착용하면</span>${l || '수치 변화 없음'}</small>`;
}
const num2 = (n) => n.toLocaleString();
function lockBtn(it) {
  const b = document.createElement('button'); b.className = 'lock'; b.setAttribute('aria-pressed', !!it.lock); b.setAttribute('aria-label', it.lock ? '잠금 풀기' : '잠그기'); b.onclick = () => toggleLock(it); return b;
}
const SURE = 2;   // 이 등급(Epic)부터는 팔기 전에 묻는다
function sell(it) {
  if (it.g < SURE) return sellItem(it);
  ask('장비를 팔까요?', `${GRADES[it.g].name} ${it.name}\n${num(sellPrice(it))} G를 받습니다. 되돌릴 수 없습니다.`, '팔기', () => sellItem(it), true);
}
function meltAsk(it) {   // 세트 장비를 레이드 조각으로
  ask('세트 장비를 분해할까요?', `${GRADES[it.g].name} ${it.name}\n${raidForm(it.lv).piece} ${meltOf(it)}개를 받습니다. 되돌릴 수 없습니다.`, '분해', () => { const n = melt(it); if (n) toast(`${raidForm(it.lv).piece} ${n}개를 받았습니다\n모은 조각 ${fragOf(it.lv)}개`, 1.8); gearPane(); }, true);
}
let sel = 'weapon', all = true;   // 고른 장비 칸, 가방을 모두 볼지 고른 칸의 부위만 볼지
function card(it, cmp = '') {
  const d = document.createElement('div'); d.className = 'gear' + topCard(it.g); d.style.setProperty('--g', GRADES[it.g].col);
  d.innerHTML = `<div class="gt">${gradeName(it)}<em>${GRADES[it.g].name} · Lv.${it.lv} ${SLOT[it.slot]}</em></div><small>${say(mainText(it))}</small>${traitHtml(it)}${it.opts.length ? `<small class="op">${say(optText(it))}</small>` : ''}${fxHtml(it)}${setHtml(it, !cmp)}${cmp}`;
  return d;
}
const BG = ['#3a3833', '#1f3a5c', '#402a5e', '#17503f', '#5c3f14', '#5e1c32', '#544a78'];   // 등급마다 그림 바탕색
export const pic = (it) => `<img src="${gearIcon(it, G.cls, BG[it.g])}" alt="">`;
const ROW = 10;   // 가방 한 줄의 칸 수(css의 #inv와 같게)
const none = (t) => { const d = document.createElement('div'); d.className = 'off'; d.textContent = t; return d; };

export function initGear() {
  $('sellWeak').onclick = () => openWin({ bulk: true });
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
// 가운데 서 있는 캐릭터. 직업이나 의상, 손에 든 무기가 바뀔 때만 다시 그린다
const body = document.createElement('button'), doll = document.createElement('canvas'); body.className = 'body'; body.append(doll, Object.assign(document.createElement('span'), { textContent: '의상' })); body.onclick = () => openWin({ fit: true }); let bodyOf = '';
function drawBody() {
  const key = lookKey(G), arm = lookOf(G.eq.weapon); if (bodyOf === key + arm) return body;
  bodyOf = key + arm; portraitOf(doll, G, 'full', arm); return body;
}
function tile({ id, name }) {
  const it = G.eq[id], b = document.createElement('button'); b.className = 'slot' + (it ? topCard(it.g) : ''); b.style.gridArea = id;
  if (it) b.style.setProperty('--g', GRADES[it.g].col);
  b.innerHTML = `${it ? pic(it) : '<u></u>'}<div><span>${name}${enhTag(id)}${id === 'weapon' ? powTag() : ''}</span>${it ? gradeName(it) : '<b class="no">없음</b>'}</div>`;
  b.onclick = () => { sel = id; openWin({ worn: true }); }; return b;
}
// 가방의 아이템 한 칸
function cell(it, now) {
  const b = document.createElement('button'), up = better(it, undefined, now); b.className = 'cell' + topCard(it.g); b.style.setProperty('--g', GRADES[it.g].col);
  b.setAttribute('aria-label', `${GRADES[it.g].name} ${it.name}${up ? ', 더 강함' : ''}${it.lock ? ', 잠김' : ''}`);
  b.innerHTML = `${pic(it)}<span>Lv.${it.lv}</span>${up ? '<i class="up">▲</i>' : ''}${it.lock ? '<i class="lock"></i>' : ''}`;
  b.onclick = () => { if (all || PLACES.find(p => p.id === sel).slot !== it.slot) sel = bestPlace(it); openWin({ it }); }; return b;
}
/* ----- 옵션 창: 가방의 아이템이나 장비 칸을 누르면 뜬다 ----- */
let win = null, winAt = 0;   // win: { it } 가방의 아이템 / { worn } 장비 칸(sel) / { bulk } 약한 장비 한꺼번에 팔기 / { fit } 의상 / { pow } 권능석 / { swap } 세트를 바꿀 장비
function openWin(w) { win = w; winAt = Date.now(); drawWin(); $('gWinIn').firstChild.scrollTop = 0; }
export const openPow = () => { sel = 'weapon'; openWin({ pow: true }); };
export function closeWin() { win = null; $('gWin').hidden = true; }
const btn = (text, fn, cls = '') => { const b = document.createElement('button'); b.textContent = text; b.className = cls; b.disabled = !fn; b.onclick = fn; return b; };
const col = (title, ...kids) => { const d = document.createElement('div'), h = document.createElement('em'); d.className = 'winCol'; h.textContent = title; d.append(h, ...kids); return d; };
function drawWin() {
  if (win && win.it && !G.inv.includes(win.it)) win = null;   // 팔았거나 착용했다
  $('gWin').hidden = !win; if (!win) return; if (win.bulk) return drawBulk(); if (win.fit) return drawFits(); if (win.swap) return drawSwap(); if (win.pow) return powWin($('gWinIn'), () => openWin({ worn: true }), closeWin);
  const { it } = win, now = G.eq[sel], slot = PLACES.find(p => p.id === sel).slot, foot = document.createElement('div'), cols = document.createElement('div'); foot.className = 'gb'; cols.className = 'winCols';
  if (it) {
    const same = PLACES.filter(p => p.slot === it.slot), pick = document.createElement('div'); pick.className = 'segs';
    if (same.length > 1) for (const p of same) { const b = btn(p.name, () => { sel = p.id; drawWin(); }); b.setAttribute('aria-pressed', p.id === sel); pick.append(b); }
    cols.append(col('고른 장비', card(it, diffHtml(it, preview(), sel))), col(`지금 낀 장비 · ${placeName(sel)}`, ...(same.length > 1 ? [pick] : []), now ? card(now) : none('비어 있습니다')));
    foot.append(btn('착용', () => wear(it, sel), 'main'), it.lock ? btn(it.set ? '잠김 · 풀면 분해 가능' : '잠김') : btn(`판매 ${num(sellPrice(it))} G`, () => sell(it)), ...(it.set && !it.lock ? [btn(`분해 (조각 ${meltOf(it)}개)`, () => meltAsk(it))] : []), ...swapBtn(it), lockBtn(it));
  } else {
    const n = G.inv.filter(x => x.slot === slot).length;
    cols.append(col(`지금 낀 장비 · ${placeName(sel)}`, now ? card(now) : none('비어 있습니다')), col('장비 칸 강화', enhBox(), ...(sel === 'weapon' ? [powBox(openPow)] : [])));
    const g = nextGrade(now);
    if (g) {
      const c = raiseCost(now), N = GRADES[g].name, piece = raidForm(now.lv).piece;
      foot.append(btn(`${N}으로 올리기 (${now.lv < RAID_FORMS[1].at ? '조각' : piece} ${fragOf(now.lv)}/${c})`, canRaise(now) ? () => ask(`${N}으로 올릴까요?`, `${now.name}\n${piece} ${c}개를 씁니다. 세트와 옵션은 그대로이고 옵션이 하나 더 붙습니다.`, '올리기', () => { raise(now); gearPane(); }) : null));
    } else if (now?.set && now.g === MYTHIC) foot.append(btn(`Lv.${DIVINE_LV}부터 Divine 가능`));
    foot.append(...swapBtn(now), btn(n ? `가방의 ${SLOT[slot]} ${n}개 보기` : `가방에 ${SLOT[slot]} 없음`, n ? () => { all = false; closeWin(); gearPane(); $('inv').scrollIntoView({ block: 'end' }); } : null));
  }
  foot.append(btn('닫기', closeWin)); morph($('gWinIn'), [cols, foot]);
}
/* ----- 세트 바꾸기: 역할이 생기기 전에 모은 세트 장비를 한 번 다른 세트로 ----- */
let swapTo = '';
const swapBtn = (it) => it?.free && !G.party ? [btn('세트 바꾸기 (1번)', () => { const to = Object.keys(SETS).filter(id => id !== it.set); swapTo = to.find(id => SETS[id].part === partOf(G.cls, G.job)) || to[0]; openWin({ swap: it, back: win }); })] : [];
function drawSwap() {
  const it = win.swap, back = () => openWin(win.back), l = swapsOf(it.set), foot = document.createElement('div'), box = document.createElement('div'), segs = document.createElement('div'); foot.className = 'gb'; box.className = 'bulk'; segs.className = 'segs';
  if (!it.free) return back();
  for (const id in SETS) if (id !== it.set) { const b = btn('', () => { swapTo = id; drawSwap(); }, 'in'); b.style.setProperty('--g', SETS[id].col); b.setAttribute('aria-pressed', id === swapTo); b.innerHTML = `<b>${SETS[id].name}</b><span>${PARTS[SETS[id].part].name}용</span>${SETS[id].part === partOf(G.cls, G.job) ? '<small>내 역할</small>' : ''}`; segs.append(b); }
  box.innerHTML = `<div class="gt"><b>세트 바꾸기</b><em>지금 ${SETS[it.set].name} · ${PARTS[SETS[it.set].part].name}용</em></div>`; box.append(segs);
  box.insertAdjacentHTML('beforeend', partLine(swapTo) + setList(swapTo) + '<small>등급, 수치, 옵션은 그대로이고 세트만 바뀝니다. 장비 하나마다 한 번만 바꿀 수 있습니다.</small>');
  const go = (list) => ask(`${SETS[swapTo].name} 세트로 바꿀까요?`, `${list.length > 1 ? `${SETS[it.set].name} 장비 ${list.length}개` : it.name}\n한 번 바꾸면 되돌릴 수 없습니다.`, '바꾸기', () => { const n = swapSet(list, swapTo); if (n) toast(`${SETS[swapTo].name} 세트로 ${n}개를 바꿨습니다`, 1.8); closeWin(); gearPane(); }, true);
  foot.append(btn('이 장비만', () => go([it]), 'main'), ...(l.length > 1 ? [btn(`${SETS[it.set].name} ${l.length}개 모두`, () => go(l))] : []), btn('뒤로', back)); morph($('gWinIn'), [box, foot]);
}
let fitsOf = '';   // 지금 그려져 있는 의상 창. 사냥 중에 바뀐 것이 없으면 다시 그리지 않는다
function drawFits() { const key = fitsKey(); if (key === fitsOf && $('gWinIn').querySelector('.robes')) return; fitsOf = key; const foot = document.createElement('div'); foot.className = 'gb'; foot.append(btn('닫기', closeWin)); $('gWinIn').replaceChildren(...fitCards(), foot); }
/* ----- 약한 장비 한꺼번에 팔기: 어느 등급까지 팔지 고르고, 그 선택은 기기에 기억한다 ----- */
const UPTO = 'fantasy-rpg-sell', TOP = MYTHIC - 1;
let upTo = 2; try { const v = JSON.parse(localStorage.getItem(UPTO)); if (Number.isInteger(v) && v >= 0 && v <= TOP) upTo = v; } catch { /* 저장 불가 환경 */ }
const gold = (l) => l.reduce((a, it) => a + sellPrice(it), 0);
function drawBulk() {
  const every = weakItems(TOP), l = every.filter(it => it.g <= upTo), box = document.createElement('div'), segs = document.createElement('div'), foot = document.createElement('div'); box.className = 'bulk'; segs.className = 'segs'; foot.className = 'gb';
  for (let g = 0; g <= TOP; g++) {
    const own = every.filter(it => it.g === g), b = document.createElement('button'), on = g <= upTo; b.className = on ? 'in' : ''; b.style.setProperty('--g', GRADES[g].col); b.setAttribute('aria-pressed', g === upTo); b.setAttribute('aria-label', `${GRADES[g].name}까지 팔기, ${own.length}개 ${num(gold(own))} G`);
    b.innerHTML = `<b>${GRADES[g].name}</b><span>${own.length}개</span><small>${num(gold(own))} G</small>`;
    b.onclick = () => { upTo = g; try { localStorage.setItem(UPTO, g); } catch { /* 무시 */ } drawBulk(); }; segs.append(b);
  }
  box.innerHTML = `<div class="gt"><b>약한 장비 팔기</b><em>${GRADES[upTo].name}까지</em></div>`; box.append(segs);
  box.insertAdjacentHTML('beforeend', '<small>끼어도 전투력이 오르지 않는 장비만 팝니다. 잠근 장비, 세트 장비, Mythic 이상은 팔지 않습니다.</small>');
  const go = () => { sellAll(l); save(G); closeWin(); };
  const rare = () => ask(`장비 ${l.length}개를 팔까요?`, `${GRADES.map((r, g) => [r.name, l.filter(it => it.g === g).length]).filter(x => x[1]).map(([n, c]) => `${n} ${c}개`).join(', ')}\n${num(gold(l))} G를 받습니다. 되돌릴 수 없습니다.`, '모두 팔기', go, true);
  foot.append(btn(l.length ? `${l.length}개 팔기 (${num(gold(l))} G)` : '팔 장비가 없습니다', l.length ? () => (l.some(it => it.g > SURE) ? rare() : go()) : null, 'main'), btn('닫기', closeWin));
  morph($('gWinIn'), [box, foot]);
}
function enhBox() {
  const n = G.enh[sel], cap = ENH.cap(G.lv), full = n >= cap, pc = (v) => Math.round(v * ENH.per * 100) + '%', e = document.createElement('div'); e.className = 'enh';
  e.innerHTML = `<div><b>${placeName(sel)} +${n}</b><em>한도 +${cap}</em></div><small>낀 장비의 기본 수치 +${pc(n)}${full ? '' : ` → <i class="up">+${pc(n + 1)}</i>`}. 장비를 바꿔도 남습니다.</small><small class="have">가진 강화석 <b>${num(G.bag.stone)}개</b></small>`;
  e.append(btn(full ? `Lv.${(cap + 1) * ENH.every}에 +${cap + 1} 열림` : `강화 (강화석 ${enhCost(sel)}개)`, canEnhance(sel) ? () => enhance(sel) : null, 'main')); if (!full) e.lastChild.dataset.rep = 'enh-' + sel; return e;
}
export function gearPane() {
  for (const b of $('gOnly').children) b.setAttribute('aria-pressed', !b.dataset.s === all);
  const slot = PLACES.find(p => p.id === sel).slot, only = all ? '' : slot;
  morph($('worn'), [drawBody(), ...PLACES.map(tile)]);
  $('gOnly').children[1].textContent = `${SLOT[slot]}만`;
  $('invLabel').textContent = `가방 ${G.inv.length}/${GEAR.bagMax}`;
  const now = might(), list = G.inv.filter(it => !only || it.slot === only).sort((a, b) => b.g - a.g || power(b) - power(a)), blank = () => { const d = document.createElement('div'); d.className = 'cell'; return d; };
  morph($('inv'), [...list.map(it => cell(it, now)), ...Array.from({ length: Math.max(0, ROW * 2 - list.length, (ROW - list.length % ROW) % ROW) }, blank)]);
  drawWin();
  const back = offItems().length; $('stripAll').textContent = back ? '다시 착용' : '전체 해제'; $('stripAll').disabled = !!G.party || !(back || wornCount());
  $('sellWeak').disabled = !weakItems(TOP).length;
}
