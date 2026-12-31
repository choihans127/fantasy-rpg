// 화면 위 정보창과 조작부
import { G, stat, cast, allocate, allocateRec, challenge, buyGear, buyItem, useItem, skillOf, jobInfo, canJob, learn, learnBlock, equip, putSkill, chooseJob, linked } from './game.js';
import { CLASSES, CLASS_IDS, JOB_LV, NEXT_LV, LINK_T, KILLS_PER_STAGE, expNeed, stageLabel, ATTRS, SHOP, SLOTS, SP_JOB, SKILL_MAX, UP_AT, tierSkills, describe, upText, linkText, modText } from './data.js';
import { portrait, heroKey } from './sprites.js';
import { iconUrl } from './icons.js';
import { shopItem, shopList, power, traitText } from './items.js';
import { initGear, gearPane } from './gearui.js';

const $ = (id) => document.getElementById(id);
const num = (n) => Math.round(n).toLocaleString();
const TABS = ['Char', 'Skill', 'Gear', 'Shop'];   // index.html의 tab○○, pane○○
let toastT = 0;
export function toast(msg, sec = 2.2) { $('toast').textContent = msg; $('toast').hidden = false; clearTimeout(toastT); toastT = setTimeout(() => { $('toast').hidden = true; }, sec * 1000); }

export function startScreen(onPick) {
  let pick = null; $('start').hidden = false; $('cards').innerHTML = '';
  for (const id of CLASS_IDS) {
    const c = CLASSES[id], b = document.createElement('button'); b.className = 'card'; b.setAttribute('aria-pressed', 'false');
    const cv = document.createElement('canvas'); portrait(cv, 'hero:' + id, 'full');
    b.append(cv); b.insertAdjacentHTML('beforeend', `<b>${c.name}</b><em>${c.role}</em><small>${c.desc}</small><small>전직 ▸ ${c.jobs.map(j => j.name).join(' · ')}</small>`);
    b.onclick = () => { pick = id; for (const x of $('cards').children) x.setAttribute('aria-pressed', x === b); $('go').disabled = false; };
    $('cards').append(b);
  }
  $('go').disabled = true;
  $('go').onclick = () => { if (pick) { $('start').hidden = true; onPick(pick); } };
}

export function initHud({ onReset }) {
  $('hud').hidden = false;
  for (let i = 0; i < SLOTS; i++) $('s' + i).onclick = () => { if (G.bar[i]) cast(G.bar[i]); else { $('menu').hidden = false; tab('Skill'); } };
  $('auto').onclick = () => { G.auto = !G.auto; hud(); };
  $('chal').onclick = () => challenge();
  $('menuBtn').onclick = () => { place = ''; $('menu').hidden = false; menu(); };
  $('fsBtn').onclick = async () => {   // 전체화면 + 가로 고정 (지원하지 않는 환경에서는 조용히 넘어간다)
    try { if (document.fullscreenElement) await document.exitFullscreen(); else { await document.documentElement.requestFullscreen(); await screen.orientation.lock('landscape'); } } catch { /* 미지원 */ }
  };
  const tab = (name) => { place = ''; for (const t of TABS) { $('pane' + t).hidden = t !== name; $('tab' + t).setAttribute('aria-pressed', t === name); } $('menu').classList.toggle('wide', name === 'Skill'); menu(); };
  for (const t of TABS) $('tab' + t).onclick = () => tab(t);
  initGear();
  portrait($('potHp').querySelector('canvas'), 'item:hp', 'full'); portrait($('potMp').querySelector('canvas'), 'item:mp', 'full');
  $('potHp').onclick = () => useItem('hp'); $('potMp').onclick = () => useItem('mp');
  $('rec').onclick = () => allocateRec();
  // 창 바깥(게임 화면)을 누르면 닫힌다. 창 안에서 누른 채 밖으로 끌고 나온 것은 닫기로 치지 않는다
  const M = $('menu'); let outside = false;
  M.addEventListener('pointerdown', (e) => { outside = e.target === M; });
  M.addEventListener('click', (e) => { if (outside && e.target === M) M.hidden = true; });
  let armed = 0;
  $('reset').onclick = () => { if (Date.now() - armed < 3000) onReset(); else { armed = Date.now(); $('reset').textContent = '한 번 더 누르면 모든 진행이 지워집니다'; setTimeout(() => { $('reset').textContent = '처음부터 다시 시작'; }, 3000); } };
  const J = $('joy'), K = $('knob');
  const mv = (e) => { const r = J.getBoundingClientRect(); let x = e.clientX - r.left - r.width / 2, y = e.clientY - r.top - r.height / 2; const l = Math.hypot(x, y), m = r.width / 2 - 12; if (l > m) { x *= m / l; y *= m / l; } K.style.transform = `translate(${x}px,${y}px)`; G.joy.on = l > 8; G.joy.x = x / m; G.joy.y = y / m; };
  const end = () => { G.joy.on = false; K.style.transform = ''; };
  J.addEventListener('pointerdown', (e) => { J.setPointerCapture(e.pointerId); mv(e); });
  J.addEventListener('pointermove', (e) => { if (J.hasPointerCapture(e.pointerId)) mv(e); });
  J.addEventListener('pointerup', end); J.addEventListener('pointercancel', end);
  const keys = {}, kj = () => { const x = (keys.ArrowRight ? 1 : 0) - (keys.ArrowLeft ? 1 : 0), y = (keys.ArrowDown ? 1 : 0) - (keys.ArrowUp ? 1 : 0); G.joy.on = !!(x || y); G.joy.x = x; G.joy.y = y; };
  addEventListener('keydown', (e) => { if (e.key === 'Escape') M.hidden = true; keys[e.key] = 1; kj(); if (e.key >= '1' && e.key <= String(SLOTS)) cast(G.bar[+e.key - 1]); });
  addEventListener('keyup', (e) => { keys[e.key] = 0; kj(); });
  hud();
}

// 가끔 바뀌는 것
export function hud() {
  $('nm').textContent = `Lv.${G.lv} ${jobInfo().name}`; $('stage').textContent = stageLabel(G.stage); $('gold').textContent = num(G.gold) + ' G';
  $('prog').textContent = G.boss ? (G.boss.boss === 2 ? '지역 보스' : '두목 등장') : G.push ? `${G.hunt ? '보스 사냥' : '처치'} ${Math.min(G.kills, KILLS_PER_STAGE)}/${KILLS_PER_STAGE}` : '반복 사냥 중';
  $('chal').hidden = (G.push && !G.hunt) || !!G.boss; $('chal').textContent = G.hunt ? '보스 사냥 끝내기' : '두목에게 도전'; $('boss').hidden = !G.boss; if (G.boss) $('bossnm').textContent = `Lv.${G.boss.lv} ${G.boss.name}`;
  $('auto').setAttribute('aria-pressed', G.auto); $('auto').textContent = G.auto ? '자동 ON' : '자동 OFF';
  for (let i = 0; i < SLOTS; i++) { const b = $('s' + i), s = skillOf(G.bar[i]); b.classList.toggle('locked', !s); b.lastElementChild.textContent = s ? s.name : '빈칸'; const im = b.querySelector('img'); im.hidden = !s; if (s && im.dataset.k !== s.name) { im.dataset.k = s.name; im.src = iconUrl(s.name); } }
  portrait($('face'), heroKey(G.cls, G.job), 'face');
  for (const [id, k] of [['potHp', 'hp'], ['potMp', 'mp']]) { const b = $(id); b.querySelector('b').textContent = G.bag[k]; b.querySelector('u').style.height = G.potT / 3 * 100 + '%'; b.setAttribute('aria-label', `${k === 'hp' ? '체력' : '마나'} 물약 ${G.bag[k]}개`); } $('potHp').disabled = !G.bag.hp; $('potMp').disabled = !G.bag.mp;
  const left = G.pts + G.sp;
  $('menuBtn').textContent = canJob() ? '전직!' : left ? `메뉴 +${left}` : '메뉴'; $('menuBtn').classList.toggle('has', left > 0 || canJob());
  $('tabSkill').textContent = canJob() ? '스킬 · 전직!' : G.sp ? `스킬 · 전직 +${G.sp}` : '스킬 · 전직';
  if (!$('menu').hidden) menu();
}
// 매 프레임 바뀌는 것
export function frame() {
  const h = G.hero, mhp = stat('hp'), mmp = stat('mp');
  $('hp').style.width = h.hp / mhp * 100 + '%'; $('mp').style.width = h.mp / mmp * 100 + '%';
  $('hpt').textContent = `${Math.min(Math.ceil(h.hp), Math.round(mhp))}/${Math.round(mhp)}${h.shield > 0 ? ` +${Math.ceil(h.shield)}` : ''}`; $('mpt').textContent = `${Math.floor(h.mp)}/${Math.round(mmp)}`;
  $('xp').style.width = G.exp / expNeed(G.lv) * 100 + '%';
  if (G.boss) $('bosshp').style.width = Math.max(0, G.boss.hp / G.boss.max * 100) + '%';
  for (let i = 0; i < SLOTS; i++) { const b = $('s' + i), s = skillOf(G.bar[i]); b.querySelector('u').style.height = s ? (G.cd[s.id] || 0) / s.cd * 100 + '%' : 0; b.classList.toggle('nomp', !!s && h.mp < s.mp); b.classList.toggle('chain', linked(s)); }
  const bf = h.buffs.map(b => `<span>${b.name} ${Math.ceil(b.t)}</span>`).join('') + (G.combo ? `<span class="lk">연계 ${Math.ceil(G.combo.t)}</span>` : ''); if ($('buffs').innerHTML !== bf) $('buffs').innerHTML = bf;
}
function shopRow(box, name, desc, label, can, fn) {
  const d = document.createElement('div'), b = document.createElement('button'); d.className = 'shop';
  d.innerHTML = `<span>${name}</span><small>${desc}</small>`; b.textContent = label; b.disabled = !can; b.onclick = fn; d.append(b); box.append(d);
}
function shop() {
  $('purse').textContent = `가진 돈 ${num(G.gold)} G`;
  for (const id of ['bag', 'shopW', 'shopA', 'shopU']) $(id).innerHTML = '';
  for (const k in SHOP.use) if (G.bag[k]) shopRow($('bag'), `${SHOP.use[k].name} × ${G.bag[k]}`, SHOP.use[k].desc, '사용', true, () => useItem(k));
  if (!$('bag').children.length) $('bag').innerHTML = '<div class="off"><span>비어 있음</span></div>';
  const gear = (box, slot, list, text) => list.forEach((it, i) => {
    const price = it[it.length - 1], now = G.eq[slot], own = !!now && now.g === 0 && now.name === it[0], old = !own && power(shopItem(G.cls, slot, i, G.job)) <= power(now);
    shopRow(box, it[0], `${text(it, i)} · Lv.${it[1]} 이상`, own ? '착용 중' : old ? '더 약함' : G.lv < it[1] ? `Lv.${it[1]}` : `${num(price)} G`, !own && !old && G.lv >= it[1] && G.gold >= price, () => buyGear(slot, i));
  });
  gear($('shopW'), 'weapon', shopList(G.cls, 'weapon', G.job), (it, i) => { const t = traitText(shopItem(G.cls, 'weapon', i, G.job)); return `공격력 +${it[2]}${t ? `, ${t}` : ''}`; });
  gear($('shopA'), 'armor', SHOP.armor, (it) => `방어력 +${it[2]}, 체력 +${it[3]}`);
  for (const k in SHOP.use) { const it = SHOP.use[k]; shopRow($('shopU'), it.name, it.desc, `${num(it.price)} G`, G.gold >= it.price, () => buyItem(k)); }
}
/* ----- 스킬트리 화면: 왼쪽은 나무, 오른쪽은 고른 것의 설명 ----- */
let pick = '1a0', armJob = -1;   // pick: 고른 스킬 id 또는 'job0' / 'job1' / 'next'(다음 전직), armJob: 한 번 더 누르면 전직할 갈래
const el = (tag, cls, html = '') => { const e = document.createElement(tag); e.className = cls; e.innerHTML = html; return e; };
function skillRow(box, label, list, preview) {
  const row = el('div', 'trow', `<h4>${label}</h4>`);
  list.forEach((s) => {
    const r = preview ? 0 : G.sk[s.id] || 0, can = !preview && !learnBlock(s), key = preview ? preview + s.id : s.id;
    if (s.prev) row.append(el('i', 'link' + (!preview && (G.sk[s.prev] || 0) >= s.need ? ' on' : '')));
    const b = el('button', `node ${s.kind}${r ? ' own' : ''}${can ? ' can' : ''}`, `<img alt="" src="${iconUrl(s.name)}"><span>${s.name}</span><em>${r ? `${r}/${SKILL_MAX}` : `Lv.${s.lv}`}</em>`);
    b.setAttribute('aria-pressed', pick === key); b.onclick = () => { pick = key; armJob = -1; menu(); }; row.append(b);
  });
  box.append(row);
}
/* 스킬 칸 고르기: 지금 올려 둔 칸을 전투 화면과 같은 자리에 보여 주고, 누른 칸에 바로 올린다 */
const PAD = [5, 2, 3, 4, 1, 0];   // 전투 화면의 배치 (윗줄, 아랫줄)
let place = '', placeMsg = '';    // place: 칸을 고르는 중인 스킬 id
const openPad = (s, msg = '') => { place = s.id; placeMsg = msg; menu(); };
function slotPad(D, s) {
  const at = G.bar.indexOf(s.id), pad = el('div', 'pad');
  D.append(el('div', 'dHead', `<img alt="" src="${iconUrl(s.name)}"><b>${s.name}</b>`), el('p', '', placeMsg || (at < 0 ? '올릴 칸을 누르세요. 그 칸의 스킬과 바뀝니다.' : '옮길 칸을 누르세요. 두 칸이 서로 바뀝니다.')));
  for (const i of PAD) {
    const o = skillOf(G.bar[i]), b = el('button', 'slot' + (i === at ? ' me' : ''), `<i class="ic">${o ? `<img alt="" src="${iconUrl(o.name)}">` : ''}</i><span>${o ? o.name : '빈칸'}</span>`);
    b.onclick = () => { if (i === at) return; placeMsg = !o ? '올렸습니다.' : at < 0 ? `${o.name} 대신 올렸습니다.` : `${o.name} 자리와 바꿨습니다.`; putSkill(s.id, i); menu(); }; pad.append(b);
  }
  const ok = el('button', 'main', at >= 0 ? '완료' : placeMsg ? '나중에' : '취소'); ok.onclick = () => { place = ''; menu(); }; D.append(pad, ok);
}
let drawn = '';
function skillPane() {
  if (place !== pick) place = '';
  // 바뀐 것이 없으면 다시 그리지 않는다. 사냥 중에 다시 그리면 누르고 있던 버튼이 사라져 터치가 씹힌다
  const now = JSON.stringify([G.cls, G.lv, G.job, G.adv, G.sk, G.sp, G.bar, pick, armJob, place, placeMsg]); if (now === drawn) return; drawn = now;
  const c = CLASSES[G.cls], T = $('tree'), D = $('detail'); T.innerHTML = ''; D.innerHTML = '';
  const rows = (tier, job, preview) => { const l = tierSkills(G.cls, job, tier); skillRow(T, '액티브', l.filter(s => s.kind === 'a'), preview); skillRow(T, '패시브', l.filter(s => s.kind === 'p'), preview); };
  T.append(el('h3', '', `1차 ${c.name}<b>남은 스킬포인트 ${G.sp}</b>`)); rows(1, -1);
  if (G.job >= 0) { T.append(el('h3', '', `2차 ${c.jobs[G.job].name}`)); rows(2, G.job); }
  else c.jobs.forEach((j, i) => {
    const b = el('button', 'jobBtn' + (canJob() ? ' can' : ''), `<b>2차 ${j.name}</b><small>${j.role}</small>`); b.setAttribute('aria-pressed', pick === 'job' + i);
    b.onclick = () => { pick = 'job' + i; armJob = -1; menu(); }; T.append(b); rows(2, i, `job${i}:`);
  });
  const nj = c.jobs[G.job]?.next[G.adv], nt = G.adv + 3;   // 다음 전직과 그 차수
  for (let i = 0; i < G.adv; i++) { T.append(el('h3', '', `${i + 3}차 ${c.jobs[G.job].next[i].name}`)); rows(i + 3, G.job); }
  if (nj) {
    const b = el('button', 'jobBtn' + (canJob() ? ' can' : ''), `<b>${nt}차 ${nj.name}</b><small>${nj.role}</small>`); b.setAttribute('aria-pressed', pick === 'next');
    b.onclick = () => { pick = 'next'; armJob = -1; menu(); }; T.append(b); rows(nt, G.job, 'next:');
  }
  const m = /^(?:job(\d)|next)(?::(.+))?$/.exec(pick), i = m?.[1] === undefined ? G.job : +m[1], tier = m?.[1] === undefined ? nt : 2;   // 미리 보는 전직의 갈래와 차수
  const j = !m ? null : tier === 2 ? c.jobs[i] : nj;
  if (m && (!j || (tier === 2) !== (G.job < 0))) { pick = '1a0'; return skillPane(); }
  if (m && !m[2]) {
    D.append(el('b', '', j.name), el('p', '', j.desc), el('small', '', `전직하면 바로: ${modText(j.bonus)}, 스킬포인트 +${SP_JOB}`));
    const b = el('button', 'main', canJob() ? armJob === i ? '한 번 더 누르면 전직합니다' : `${j.name}로 전직` : `레벨 ${tier === 2 ? JOB_LV : NEXT_LV[G.adv]}에 전직`); b.disabled = !canJob();
    b.onclick = () => { if (armJob === i) { armJob = -1; pick = tier + 'a0'; chooseJob(i); } else armJob = i; menu(); };
    D.append(b); if (tier === 2) D.append(el('small', '', '갈래는 한 번 고르면 바꿀 수 없습니다.')); return;
  }
  const s = m ? tierSkills(G.cls, i, tier).find(x => x.id === m[2]) : skillOf(pick), r = m ? 0 : G.sk[s.id] || 0;
  if (place) return slotPad(D, s);
  D.append(el('div', 'dHead', `<img alt="" src="${iconUrl(s.name)}"><b>${s.name}</b>`), el('small', '', `${s.kind === 'a' ? `액티브 · 마나 ${s.mp} · ${s.cd}초` : '패시브 · 항상 적용'} · ${r}/${SKILL_MAX}`), el('p', '', (r ? '' : '1레벨: ') + describe(s, r)));
  if (r && r < SKILL_MAX) D.append(el('p', 'next', `다음 레벨: ${describe(s, r + 1)}`));
  if (s.up) D.append(el('ul', 'rankUps', s.up.map((_, i) => `<li${r >= UP_AT[i] ? ' class="on"' : ''}><b>${UP_AT[i]}레벨</b>${upText(s, i)}</li>`).join('')));
  if (s.kind === 'a' && s.tier > 2) {
    const l = tierSkills(G.cls, i, s.tier), nx = l.find(x => x.link && x.prev === s.id), pv = l.find(x => x.id === s.prev);
    D.append(el('div', 'linkBox', `<b>연계</b>${s.link ? `<p>${pv.name} 뒤 ${LINK_T}초 안에 쓰면 ${linkText(s)}</p>` : ''}${nx ? `<p>다음으로 이어지는 스킬: ${nx.name}</p>` : ''}`));
  }
  if (m) { D.append(el('small', '', `${j.name}로 전직하면 배울 수 있습니다.`)); return; }
  const why = learnBlock(s), b = el('button', 'main', why || (r ? '레벨 올리기' : '배우기')); b.disabled = !!why; b.onclick = () => { if (learn(s.id) && s.kind === 'a' && !r && !G.bar.includes(s.id)) openPad(s, '배웠습니다! 칸이 가득 찼으니 바꿀 칸을 누르세요.'); }; D.append(b);
  if (s.kind === 'a' && r) {
    const on = G.bar.includes(s.id), row = el('div', 'dBtns'), e = el('button', '', on ? '칸 옮기기' : '스킬 칸에 올리기'); e.onclick = () => openPad(s); row.append(e);
    if (on) { const x = el('button', '', '내리기'); x.onclick = () => equip(s.id); row.append(x); }
    D.append(row);
  }
}
function menu() {
  if (!$('paneShop').hidden) return shop();
  if (!$('paneGear').hidden) return gearPane();
  if (!$('paneSkill').hidden) return skillPane();
  const c = CLASSES[G.cls], row = (k, v) => `<div><span>${k}</span>${v}</div>`;
  $('stats').innerHTML = row('직업', jobInfo().name) + row('레벨', G.lv) + row('공격력', num(stat('atk'))) + row('방어력', num(stat('def'))) + row('체력', num(stat('hp'))) + row('마나', num(stat('mp')))
    + row('치명타', Math.round(stat('crit') * 100) + '%') + row('공격 간격', stat('aspd').toFixed(2) + '초') + row('골드', num(G.gold) + ' G') + row('최고 기록', stageLabel(G.best));
  $('ptsLabel').textContent = `능력치 · 남은 포인트 ${G.pts}`; $('rec').disabled = !G.pts;
  $('ups').innerHTML = '';
  for (const [k, en, ko, what] of ATTRS) {
    const d = document.createElement('div'), b = document.createElement('button');
    d.innerHTML = `<span><b>${en}</b> ${ko}</span><small>${what}</small><em>${c.attr[k] + G.attr[k]}</em>`;
    b.textContent = '+'; b.disabled = !G.pts; b.setAttribute('aria-label', `${ko} 올리기`); b.onclick = () => allocate(k); d.append(b); $('ups').append(d);
  }
}
