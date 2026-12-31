// 화면 위 정보창과 조작부
import { G, stat, cast, upgrade, challenge } from './game.js';
import { CLASSES, CLASS_IDS, JOB_LV, KILLS_PER_STAGE, expNeed, upCost, stageLabel } from './data.js';
import { sprite } from './sprites.js';

const $ = (id) => document.getElementById(id);
const num = (n) => Math.round(n).toLocaleString();
let toastT = 0;
export function toast(msg, sec = 2.2) { $('toast').textContent = msg; $('toast').hidden = false; clearTimeout(toastT); toastT = setTimeout(() => { $('toast').hidden = true; }, sec * 1000); }

export function startScreen(onPick) {
  let pick = null; $('start').hidden = false; $('cards').innerHTML = '';
  for (const id of CLASS_IDS) {
    const c = CLASSES[id], b = document.createElement('button'); b.className = 'card'; b.setAttribute('aria-pressed', 'false');
    const cv = document.createElement('canvas'); cv.width = 16; cv.height = 22; cv.getContext('2d').drawImage(sprite('hero:' + id).img, 0, 0);
    b.append(cv); b.insertAdjacentHTML('beforeend', `<b>${c.name}</b><em>${c.role}</em><small>${c.desc}</small><small>전직 ▸ ${c.tree.map(t => t[0]).join(' · ')}</small>`);
    b.onclick = () => { pick = id; for (const x of $('cards').children) x.setAttribute('aria-pressed', x === b); $('go').disabled = false; };
    $('cards').append(b);
  }
  $('go').disabled = true;
  $('go').onclick = () => { if (pick) { $('start').hidden = true; onPick(pick); } };
}

export function initHud({ onReset }) {
  $('hud').hidden = false;
  for (let i = 0; i < 4; i++) $('s' + i).onclick = () => { if (!cast(i)) { const s = CLASSES[G.cls].skills[i]; if (G.lv < s.lv) toast(`${s.name}: 레벨 ${s.lv}에 열립니다`, 1.2); } };
  $('auto').onclick = () => { G.auto = !G.auto; hud(); };
  $('chal').onclick = () => challenge();
  $('menuBtn').onclick = () => { $('menu').hidden = false; menu(); };
  $('menuClose').onclick = () => { $('menu').hidden = true; };
  let armed = 0;
  $('reset').onclick = () => { if (Date.now() - armed < 3000) onReset(); else { armed = Date.now(); $('reset').textContent = '한 번 더 누르면 모든 진행이 지워집니다'; setTimeout(() => { $('reset').textContent = '처음부터 다시 시작'; }, 3000); } };
  const J = $('joy'), K = $('knob');
  const mv = (e) => { const r = J.getBoundingClientRect(); let x = e.clientX - r.left - r.width / 2, y = e.clientY - r.top - r.height / 2; const l = Math.hypot(x, y), m = r.width / 2 - 12; if (l > m) { x *= m / l; y *= m / l; } K.style.transform = `translate(${x}px,${y}px)`; G.joy.on = l > 8; G.joy.x = x / m; G.joy.y = y / m; };
  const end = () => { G.joy.on = false; K.style.transform = ''; };
  J.addEventListener('pointerdown', (e) => { J.setPointerCapture(e.pointerId); mv(e); });
  J.addEventListener('pointermove', (e) => { if (J.hasPointerCapture(e.pointerId)) mv(e); });
  J.addEventListener('pointerup', end); J.addEventListener('pointercancel', end);
  const keys = {}, kj = () => { const x = (keys.ArrowRight ? 1 : 0) - (keys.ArrowLeft ? 1 : 0), y = (keys.ArrowDown ? 1 : 0) - (keys.ArrowUp ? 1 : 0); G.joy.on = !!(x || y); G.joy.x = x; G.joy.y = y; };
  addEventListener('keydown', (e) => { keys[e.key] = 1; kj(); if (e.key >= '1' && e.key <= '4') cast(+e.key - 1); });
  addEventListener('keyup', (e) => { keys[e.key] = 0; kj(); });
  hud();
}

// 가끔 바뀌는 것
export function hud() {
  const c = CLASSES[G.cls];
  $('nm').textContent = `Lv.${G.lv} ${c.name}`; $('stage').textContent = stageLabel(G.stage); $('gold').textContent = num(G.gold) + ' G';
  $('prog').textContent = G.boss ? '두목 등장' : G.push ? `처치 ${Math.min(G.kills, KILLS_PER_STAGE)}/${KILLS_PER_STAGE}` : '반복 사냥 중';
  $('chal').hidden = G.push || !!G.boss; $('boss').hidden = !G.boss; if (G.boss) $('bossnm').textContent = `Lv.${G.boss.lv} ${G.boss.name}`;
  $('auto').setAttribute('aria-pressed', G.auto); $('auto').textContent = G.auto ? '자동 ON' : '자동 OFF';
  c.skills.forEach((s, i) => { const b = $('s' + i), lock = G.lv < s.lv; b.classList.toggle('locked', lock); b.lastElementChild.textContent = lock ? `Lv.${s.lv}` : s.name; });
  const f = $('face').getContext('2d'); f.clearRect(0, 0, 12, 12); f.drawImage(sprite('hero:' + G.cls).img, -2, -4);
  if (!$('menu').hidden) menu();
}
// 매 프레임 바뀌는 것
export function frame() {
  const h = G.hero, c = CLASSES[G.cls], mhp = stat('hp'), mmp = stat('mp');
  $('hp').style.width = h.hp / mhp * 100 + '%'; $('mp').style.width = h.mp / mmp * 100 + '%';
  $('hpt').textContent = `${Math.ceil(h.hp)}/${Math.round(mhp)}`; $('mpt').textContent = `${Math.floor(h.mp)}/${Math.round(mmp)}`;
  $('xp').style.width = G.exp / expNeed(G.lv) * 100 + '%';
  if (G.boss) $('bosshp').style.width = Math.max(0, G.boss.hp / G.boss.max * 100) + '%';
  c.skills.forEach((s, i) => { const b = $('s' + i); b.firstElementChild.style.height = G.cd[i] / s.cd * 100 + '%'; b.classList.toggle('nomp', G.lv >= s.lv && h.mp < s.mp); });
  const bf = h.buffs.map(b => `<span>${b.name} ${Math.ceil(b.t)}</span>`).join(''); if ($('buffs').innerHTML !== bf) $('buffs').innerHTML = bf;
}
function menu() {
  const c = CLASSES[G.cls], row = (k, v) => `<div><span>${k}</span>${v}</div>`;
  $('stats').innerHTML = row('직업', c.name) + row('레벨', G.lv) + row('공격력', num(stat('atk'))) + row('방어력', num(stat('def'))) + row('체력', num(stat('hp'))) + row('마나', num(stat('mp')))
    + row('치명타', Math.round(stat('crit') * 100) + '%') + row('최고 기록', stageLabel(G.best));
  $('ups').innerHTML = '';
  for (const [k, name, per] of [['atk', '공격력', 5], ['hp', '체력', 6], ['def', '방어력', 6]]) {
    const b = document.createElement('button'), cost = upCost(G.up[k]); b.disabled = G.gold < cost;
    b.innerHTML = `${name} +${G.up[k] * per}%<small>${num(cost)} G</small>`; b.onclick = () => { upgrade(k); }; $('ups').append(b);
  }
  $('skillList').innerHTML = c.skills.map(s => `<div class="${G.lv < s.lv ? 'off' : ''}"><span>${s.name}${G.lv < s.lv ? ` (Lv.${s.lv})` : ''}</span><small>${s.desc}</small></div>`).join('');
  $('tree').innerHTML = `<div><span>1차 ${c.name}</span><small>현재</small></div>` + c.tree.map(t => `<div class="off"><span>2차 ${t[0]} (Lv.${JOB_LV})</span><small>${t[1]} · 준비 중</small></div>`).join('');
}
