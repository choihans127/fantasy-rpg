// 날개 창: 장비 창의 날개 칸을 누르면 뜬다. 가진 날개를 견주어 달고, 보이는 모습은 얻은 모양 중에서 따로 고른다(규칙은 wing.js). 만들기, 올리기, 분해는 제작 탭(craftui.js의 wingPane), 옵션은 "옵션 뽑기"
import { G, say, might, preview } from './game.js';
import { WINGS, GRADES, MYTHIC, SET_GRADE, RAID, wingBase, wingFx, modText } from './data.js';
import { wingsOf, wingArt, wearWing, wearLook, hideWing } from './wing.js';
import { wingShot, figure, lookKey } from './sprites.js';
import { lookOf, optText } from './items.js';
import { gradeName, diffHtml, cell, BG, topCard } from './gearui.js';
import { openCraft } from './craftui.js';
import { save } from './save.js';

const el = (tag, cls = '', html = '') => { const e = document.createElement(tag); e.className = cls; e.innerHTML = html; return e; };
const btn = (text, fn, cls = '', on) => { const b = el('button', cls, text); b.disabled = !fn; b.onclick = fn || null; if (on !== undefined) b.setAttribute('aria-pressed', on); return b; };
const shot = (key, w, h, q, dim) => { const c = el('canvas'); c.width = w; c.height = h; wingShot(c, G, key, lookOf(G), q, dim); return c; };
const view = (id) => wingArt(id, G.wing.eq || { g: SET_GRADE, lv: RAID.lv });   // 모양 id가 지금 단 날개로는 어떻게 보이는지
export const wingKey = () => JSON.stringify([G.wing, lookKey(G), lookOf(G)]);   // 날개 칸과 창에 보이는 것

/* ----- 날개 그림 한 칸(<img>). 장비의 gearImg와 같은 자리에 쓴다(gearui.js의 pic) ----- */
const made = {}, blank = 'data:image/gif;base64,R0lGODlhAQABAAAAACH5BAEKAAEALAAAAAABAAEAAAICTAEAOw==';
export function wingPic(it, name = '') {
  const art = wingArt(it.kind, it), key = `${art} ${it.g}`;
  if (made[key] === undefined) {
    made[key] = ''; const c = el('canvas'); c.width = 50; c.height = 40;
    figure(c, art, '').then(() => { const o = el('canvas'), g = o.getContext('2d'); o.width = o.height = 112; g.fillStyle = BG[it.g]; g.fillRect(0, 0, 112, 112); g.drawImage(c, 6, 4); made[key] = o.toDataURL(); for (const e of document.querySelectorAll(`img[data-wing="${key}"]`)) e.src = made[key]; });
  }
  return `<img${name && ` class="${name}"`} data-wing="${key}" src="${made[key] || blank}" alt="">`;
}
// 날개 하나의 설명. 고유 효과의 둘째는 Mythic에서 열린다
export function wingCard(it, more = '') {
  const W = WINGS[it.kind], fx = wingFx(it.kind, it.g, it.lv), next = it.g < MYTHIC ? wingFx(it.kind, MYTHIC, it.lv).slice(fx.length) : [], d = el('div', 'gear wgCard' + topCard(it.g)); d.style.setProperty('--g', GRADES[it.g].col);
  d.innerHTML = `<div class="wgSpec"><div class="gt">${gradeName(it)}<em>${GRADES[it.g].name} · Lv.${it.lv} 날개</em></div><small>${say(modText(wingBase(it.g, it.lv)))}</small><small class="tr">고유 효과(${W.what}): ${say(modText(fx))}</small>${next.length ? `<small class="lockd">${GRADES[MYTHIC].name}에서 열림: ${say(modText(next))}</small>` : ''}<small class="op">옵션: ${say(optText(it))}</small></div>${more}`; return d;
}

export function wingTile(open) {
  const w = G.wing, it = w.eq, b = el('button', 'slot wing' + (it ? topCard(it.g) : '')); b.style.gridArea = 'wing'; b.onclick = open; if (it) b.style.setProperty('--g', GRADES[it.g].col);
  b.innerHTML = `${it ? wingPic(it) : '<u></u>'}<div><span>날개</span>${it ? gradeName(it) : '<b class="no">원정 던전 보상</b>'}</div>`; return b;
}
let drawn = '', tab = 'wear', sel = null, look = '';   // drawn: 지금 그려져 있는 창. 바뀐 것이 없으면 다시 그리지 않는다, sel: 고른 날개, look: 얻지 않은 모양을 미리 볼 때
export function wingWin(box, close) {
  if (!box.querySelector('.wgs')) { look = drawn = ''; tab = 'wear'; sel = null; }
  const l = wingsOf(), w = G.wing; if (!l.includes(sel)) sel = w.eq || l[0] || null;
  const key = wingKey() + tab + look + l.indexOf(sel) + might(); if (key === drawn) return; drawn = key;
  const again = () => wingWin(box, close), top = el('div', 'wgs'), foot = el('div', 'gb'), fig = (k, t, dim) => { const f = el('figure'); f.append(shot(k, 132, 104, 1, dim), el('figcaption', '', t)); return f; }, go = (t) => () => { tab = t; look = ''; again(); };
  if (tab === 'wear') {
    const on = sel === w.eq, show = el('div', 'wgView one'), list = el('div', 'mkGrid wgGrid wgOwn');
    show.append(fig(sel ? wingArt(w.on, sel) : view(w.on || Object.keys(WINGS)[0]), !sel ? '날개를 달면' : on ? '지금 모습' : '이 날개를 달면', !sel));
    for (const it of l) { const c = cell(it, undefined, () => { sel = it; again(); }); c.setAttribute('aria-pressed', it === sel); if (it === w.eq) c.querySelector('span').textContent = '착용 중'; else if (might({ wing: it }) > might()) c.insertAdjacentHTML('beforeend', '<i class="up">▲</i>'); list.append(c); }
    top.append(show, sel ? wingCard(sel, on ? '' : diffHtml(sel, preview())) : el('div', 'enh wgInfo', `<b>아직 날개가 없습니다</b><small>원정 던전의 마지막 보스를 잡으면 날개를, 중간 보스를 잡으면 깃털을 얻습니다. 깃털을 모으면 원하는 날개를 만들 수 있습니다.</small><small>가진 깃털 <b>${w.f}개</b></small>`));
    if (l.length) top.append(el('p', 'wgNote', `가진 날개 ${l.length}개 · 깃털 ${w.f.toLocaleString()}개. 능력은 단 날개에서 나오고, 보이는 모습은 "모습 고르기"에서 따로 고릅니다.`), list);
    if (sel) foot.append(btn(on ? '착용 중' : '착용', on ? null : () => { if (wearWing(sel)) save(G); again(); }, 'main'), btn('옵션 뽑기', () => openCraft('Roll', sel)));
    foot.append(btn(l.length ? '만들기 · 올리기' : '날개 만들기', () => openCraft('Wing', sel)), btn('모습 고르기', go('look')));
  } else {
    const id = look || w.on || Object.keys(WINGS)[0], show = el('div', 'wgView'), list = el('div', 'wgList');
    show.append(fig(view(id), look ? '미리 보기' : '지금 모습'), fig(wingArt(id, { g: GRADES.length - 1, lv: RAID.tiers.at(-1) }), '가장 높은 날개를 달면'));
    for (const k of Object.keys(WINGS)) {
      const own = w.own.includes(k), cur = own && w.on === k && !look, b = btn('', () => { if (own) { look = ''; wearLook(k); save(G); } else look = k; again(); }, 'wgOne' + (own ? '' : ' no'), k === id); b.setAttribute('aria-label', `${WINGS[k].name}, ${cur ? '단 모양' : own ? '고르기' : '아직 없음, 미리 보기'}`);
      const c = el('canvas'); c.width = 90; c.height = 64; figure(c, view(k), ''); b.append(c, el('b', '', WINGS[k].name.replace(' 날개', '')), el('small', '', cur ? w.hide ? '숨김' : '단 모양' : own ? '고르기' : '미리 보기')); list.append(b);
    }
    top.append(show, el('div', 'enh wgInfo', `<div><b>${WINGS[id].name}</b><em>모습만</em></div><small>모양을 바꿔도 능력치는 그대로입니다.</small><small>한 번이라도 얻은 종류의 모양은 그 날개를 분해해도 남습니다.</small><small>등급이 높을수록 커지고, 강화된 날개는 푸른 결정이, 타락한 날개는 뼈 발톱과 보랏빛 금이 붙습니다.</small>`), list);
    if (look) top.append(el('p', 'wgNote', `${WINGS[look].name}는 아직 얻지 못했습니다.`));
    foot.append(btn('날개 바꾸기', go('wear')), btn(w.hide ? '날개 보이기' : '날개 숨기기', w.eq ? () => { hideWing(); save(G); again(); } : null));
  }
  foot.append(btn('닫기', close)); box.replaceChildren(top, foot);
}
