// 캐릭터 고르기: 왼쪽은 칸 20개가 한눈에 보이는 명부, 오른쪽은 고른 캐릭터의 모습과 상태. 칸을 누르면 고르고, 고른 칸을 한 번 더 누르거나 빨간 버튼을 누르면 시작한다
import { mightOf } from './game.js';
import { CLASS_IDS, jobOf, mightText, stageLabel, expNeed, AWAY } from './data.js';
import { portraitOf, wingShot, wingTall } from './sprites.js';
import { wingOf } from './wing.js';
import { lookOf, setTag } from './items.js';

const $ = (id) => document.getElementById(id);
const el = (tag, cls, html = '') => { const e = document.createElement(tag); e.className = cls; e.innerHTML = html; return e; };
const ORDER = 'fantasy-rpg-order';   // 늘어놓는 순서
const SORTS = { slot: ['칸 순서'], job: ['직업', (a, b) => CLASS_IDS.indexOf(a.s.cls) - CLASS_IDS.indexOf(b.s.cls) || b.s.lv - a.s.lv || b.m - a.m], lv: ['레벨', (a, b) => b.s.lv - a.s.lv || b.m - a.m], might: ['전투력', (a, b) => b.m - a.m] };
let by = 'slot'; try { by = SORTS[localStorage.getItem(ORDER)] ? localStorage.getItem(ORDER) : by; } catch { /* 저장 불가 환경 */ }
const span = (sec) => { const m = Math.floor(sec / 60), h = Math.floor(m / 60); return h >= 24 ? `${Math.floor(h / 24)}일` : h ? `${h}시간${m % 60 ? ` ${m % 60}분` : ''}` : m ? `${m}분` : '방금'; };

// list: 칸마다 저장된 캐릭터(빈칸은 null), now: 플레이 중인 칸(없으면 -1)
export function slotScreen(list, now, { onPick, onNew, onClose }) {
  const box = $('slotCards'), done = (fn) => { $('slots').hidden = true; fn(); };
  const all = list.map((s, i) => ({ s, i, m: s ? mightOf(s) : 0 })), own = all.filter(x => x.s);
  let pick = now >= 0 ? now : own.reduce((a, b) => (b.s.t || 0) > (a.s.t || 0) ? b : a, own[0])?.i ?? -1;   // 플레이 중인 캐릭터, 없으면 마지막에 하던 캐릭터부터
  const go = () => done(pick === now ? onClose : () => onPick(pick));
  const tiles = all.map(({ s, i, m }) => {
    const b = el('button', 'card' + (s ? '' : ' empty'));
    if (!s) { b.innerHTML = '<i>+</i>'; b.setAttribute('aria-label', '새 캐릭터 만들기'); b.onclick = () => done(() => onNew(i)); return b; }
    const cv = document.createElement('canvas'); portraitOf(cv, s, 'face');
    b.append(cv); b.insertAdjacentHTML('beforeend', `<div><b${jobOf(s.cls, s.job, s.tier).name.length > 7 ? ' class="long"' : ''}>${jobOf(s.cls, s.job, s.tier).name}</b><span>Lv.${s.lv}</span><small>${mightText(m)}</small>${setTag(s.eq)}</div>${i === now ? '<em>플레이 중</em>' : ''}`);
    b.onclick = () => { if (pick === i) return go(); pick = i; show(); }; return b;
  });
  function show() {
    tiles.forEach((b, i) => { if (list[i]) b.setAttribute('aria-pressed', i === pick); });
    const x = all[pick], s = x?.s; if (!s) return $('slotInfo').replaceChildren();
    const cv = document.createElement('canvas'), need = expNeed(s.lv), rest = Math.max(0, (Date.now() - (s.t || Date.now())) / 1000), full = rest >= AWAY.max;
    const W = wingOf(s); cv.width = W ? 160 : 120; cv.height = W ? wingTall(W) : 74; wingShot(cv, s, W, lookOf(s));
    const p = el('div', 'stand'); p.append(cv);
    const b = el('button', 'go', pick === now ? '계속하기' : '이 캐릭터로 시작'); b.onclick = go;
    $('slotInfo').replaceChildren(p, el('div', 'nm', `<b>${jobOf(s.cls, s.job, s.tier).name}</b><span>Lv.${s.lv}</span>`),
      el('div', 'xp', `<i style="width:${Math.min(100, s.exp / need * 100)}%"></i><span>경험치 ${(Math.min(1, s.exp / need) * 100).toFixed(1)}%</span>`),
      el('dl', '', `<dt>전투력</dt><dd>${mightText(x.m)}</dd><dt>사냥터</dt><dd>${stageLabel(s.stage)}</dd><dt>골드</dt><dd>${mightText(s.gold)} G</dd><dt>${pick === now ? '상태' : '쉰 시간'}</dt><dd>${pick === now ? '플레이 중' : `${span(rest)}${full ? ' <small>보상 가득</small>' : ''}`}</dd>${setTag(s.eq) ? `<dt>레이드</dt><dd>${setTag(s.eq, true)}</dd>` : ''}`), b);
  }
  function lay() {   // 순서를 바꿔도 빈칸은 늘 뒤에 온다
    for (const b of $('slotSort').children) b.setAttribute('aria-pressed', b.dataset.v === by);
    const f = SORTS[by][1]; box.replaceChildren(...(f ? [...[...own].sort(f), ...all.filter(x => !x.s)] : all).map(x => tiles[x.i]));
  }
  $('slotSort').replaceChildren(...Object.entries(SORTS).map(([k, [name]]) => { const b = el('button', 'swap', name); b.dataset.v = k; b.onclick = () => { by = k; try { localStorage.setItem(ORDER, k); } catch { /* 저장 불가 환경 */ } lay(); }; return b; }));
  $('slotX').hidden = now < 0; $('slotX').onclick = () => done(onClose); $('slotN').textContent = `${own.length}/${list.length}`;
  lay(); show(); $('slots').hidden = false;
}
