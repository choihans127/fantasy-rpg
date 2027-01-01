// "성장" 탭의 연구소와 페어리. 규칙은 game.js의 research와 js/fairy.js, 수치는 data.js의 LAB·FAIRY·FAIRIES
import { keepDrawn } from './lost.js';
import { G, say, research } from './game.js';
import { LAB, FAIRY, FAIRIES, ELEMENTS, ELEM, GRADES, STONES, REGIONS, REGION_EL, fairyName, fairyMul, artAt, bothWord } from './data.js';
import { labLv, labCost } from './guild.js';
import { fairyOpen, fairyOf, maxLv, callFairy, takeFairy, lvCost, raiseLv, gradeNeed, raiseGrade } from './fairy.js';
import { gemHave, mergeGems } from './dungeon.js';
import { getArt, draw } from './sprites.js';
import { save } from './save.js';
import { toast } from './ui.js';

const $ = (id) => document.getElementById(id);
const num = (n) => Math.round(n).toLocaleString(), pc = (v) => +(v * 100).toFixed(1);
let pick = 'fire';
const node = (tag, cls, html = '') => { const e = document.createElement(tag); e.className = cls; e.innerHTML = html; return e; };
const btn = (html, can, fn, cls = '') => { const b = node('button', cls, html); b.disabled = !can; b.onclick = () => { if (fn() !== false) save(G); }; return b; };   // 골드를 쓰면 바로 저장한다. 길드 연구는 따로 저장되어 어긋나면 안 된다

export const showOn = () => { if (G.fairy.on) pick = G.fairy.on; };   // 창을 열 때는 데리고 다니는 페어리부터 보인다
export const resetGuild = () => { pick = 'fire'; };   // 캐릭터를 바꿀 때
// 가진 골드만 바뀌면 다시 그리지 않고 숫자와 버튼만 고친다. 사냥 중에는 골드가 계속 바뀐다
const purse = (box) => { box.querySelector('.uGold').textContent = num(G.gold) + ' G'; for (const b of box.querySelectorAll('[data-g]')) b.disabled = G.gold < +b.dataset.g || !!b.dataset.no; };
const pay = (b, gold, no) => { b.dataset.g = gold; if (no) b.dataset.no = 1; return b; };
const rep = (b, key) => { b.dataset.rep = key; return b; };   // 길게 누르면 이어서(js/hold.js)

/* ----- 연구소 ----- */
let labKey = '';
export function labPane(box) {
  const key = LAB.list.map(r => labLv(r.id)).join(); if (key === labKey && box.firstChild) return purse(box); labKey = key;
  const list = node('div', 'labs');
  for (const r of LAB.list) {
    const n = labLv(r.id), c = labCost(r.id), d = node('div', 'lab', `<b>${r.name}<i>${n}/${LAB.max}</i></b><small>${bothWord(r.text)} <em>+${pc(r.up * n)}%</em>${c === null ? '' : ` → +${pc(r.up * (n + 1))}%`}</small><u><s style="width:${n / LAB.max * 100}%"></s></u>`);
    d.append(c === null ? btn('완료', false) : rep(pay(btn(`연구하기<br>${num(c)} G`, true, () => research(r.id)), c), 'lab-' + r.id)); list.append(d);
  }
  box.replaceChildren(node('h3', '', '길드 연구소<i class="uGold"></i>'), node('p', 'tNote', '골드로 연구하면 능력이 영구히 오릅니다. 모든 캐릭터가 함께 받고, 새로 만드는 캐릭터도 받습니다. 버튼을 길게 누르면 이어서 연구합니다.'), list); purse(box);
}

/* ----- 페어리 ----- */
const face = (cv, id, g, dim) => { keepDrawn(cv, () => face(cv, id, g, dim)); cv.width = 48; cv.height = 42; const key = `fairy:${id}:${g}`; getArt(key).then(() => { const c = cv.getContext('2d'); c.imageSmoothingEnabled = false; c.scale(2, 2);   // 그림 한 칸이 게임에서는 절반 크기라 두 배로 그리면 도트가 맞는다
  if (dim) c.filter = 'brightness(.25)'; draw(c, key, { t: 0 }, 12, 20); }); };
const help = (id, g) => FAIRIES[id].text.replace('#', id === 'wind' || id === 'earth' ? FAIRIES[id].v[g] : pc(FAIRIES[id].v[g]));
const PCT = ['heal', 'raid', 'cut', 'mp', 'cool', 'cap', 'dot', 'pct', 'weak', 'wheal', 'wup', 'wpart'];
// 기술의 글. 아직 열지 못한 것은 열릴 때의 등급(at)으로 보여 준다
const artText = (id, kind, g, lv, text) => { const b = artAt(id, kind, g); return say((text || b.text).replace(/\{(\w+)\}/g, (_, k) => k === 'mul' || k === 'wmul' ? Math.round(fairyMul(g, lv) * b[k] * 100) : PCT.includes(k) ? pc(b[k]) : b[k])); };
const blessText = (id, i, lv) => { const [, , up, name] = FAIRIES[id].bless.list[i], s = up < 0 ? '-' : '+', v = (n) => +(Math.abs(up) * n * 100).toFixed(2); return `${say(name)} <b>${s}${v(lv)}%</b><br>레벨마다 ${s}${v(1)}%`; };
// 등급마다 하나씩 열리는 것: [이름, 종류, 글]
const steps = (id, g, lv) => { const F = FAIRIES[id], A = FAIRY.at, out = [[F.big.name, `${FAIRY.big.cd}초마다`, artText(id, 'big', g, lv)]];
  out[A.bless] = [F.bless.name, '축복', blessText(id, 0, lv)]; out[A.two] = [F.two.name, `${FAIRY.two.cd}초마다`, artText(id, 'two', Math.max(g, A.two), lv)];
  out[A.wake] = [F.big.name + ' 각성', '', artText(id, 'big', Math.max(g, A.wake), lv, F.big.wake)]; out[A.bless2] = [F.bless.name, '축복 2', blessText(id, 1, lv)];
  out[A.ult] = [F.ult.name, '필살기', `큰 기술 ${FAIRY.ult.every}번마다 ` + artText(id, 'ult', Math.max(g, A.ult), lv)]; return out; };
const el = (id) => `<b style="--c:${ELEMENTS[id].col}">${ELEMENTS[id].name}</b>`;
const grow = () => { if (raiseGrade(pick) === false) return false; const f = fairyOf(pick), s = steps(pick, ...f)[f[0]]; toast(`<b style="--c:${GRADES[f[0]].col}">${fairyName(pick, f[0])}</b><br>새로 열림: ${s[0]}${s[1] === '축복 2' ? ' 2' : ''}`, 3); };
let fairyKey = '';
export function fairyPane(box) {
  const key = JSON.stringify([G.cls, pick, G.fairy, G.gem, fairyOpen()]); if (key === fairyKey && box.firstChild) return purse(box); fairyKey = key;
  const row = node('div', 'fRow'), foe = Object.keys(ELEMENTS).find(k => ELEMENTS[k].weak === pick);
  for (const id in ELEMENTS) {
    const f = fairyOf(id), g = f ? f[0] : 0, b = node('button', 'fPick', `<canvas></canvas><span>${el(id)}<br>${f ? 'Lv.' + f[1] : '없음'}</span>${G.fairy.on === id ? '<em>동행</em>' : ''}`);
    b.style.setProperty('--g', f ? GRADES[g].col : '#7d623344'); b.setAttribute('aria-pressed', id === pick); b.setAttribute('aria-label', `${ELEMENTS[id].name} 페어리`); b.onclick = () => { pick = id; fairyPane(box); }; face(b.firstChild, id, g, !f); row.append(b);
  }
  const f = fairyOf(pick), g = f ? f[0] : 0, lv = f ? f[1] : 1, side = node('div', 'fSide'), head = node('div', 'fHead'), info = node('div', 'fInfo'), acts = node('div', 'fActs');
  info.innerHTML = `<b style="--c:${GRADES[g].col}">${fairyName(pick, g)}</b><small>${GRADES[g].name} · Lv.${lv}/${maxLv(g)}</small><small class="uGold"></small>`;
  const big = node('canvas', 'fBig'); face(big, pick, g); head.append(big, info);
  if (!f) acts.append(fairyOpen() ? pay(btn(`부르기<br>${num(FAIRY.call)} G`, true, () => callFairy(pick), 'main'), FAIRY.call) : btn(`레벨 ${FAIRY.lv}부터`, false));
  else {
    const top = lv >= maxLv(g), up = node('div', 'fUp'), c = gradeNeed(g), have = c && gemHave(pick, c.g), low = c && have < c.n, out = G.fairy.on !== pick;   // 빨간 버튼은 하나만: 데리고 다니지 않으면 그것부터
    if (top) up.append(btn(c ? '등급을 올리면 더 올릴 수 있습니다' : '최고 레벨', false));
    else for (const n of [1, 10]) { const c = lvCost(pick, n); if (n > 1 && c.n < 2) continue; up.append(rep(pay(btn(`레벨 +${c.n}<br>${num(c.gold)} G`, true, () => raiseLv(pick, n)), c.gold), `fairy-${pick}-${g}-${n}`)); }
    acts.append(up);
    if (c) {
      const gr = node('div', 'fUp'); gr.append(pay(btn(`${GRADES[g + 1].name}로 올리기<br>${c.g}등급 속성석 ${have}/${c.n} · ${num(c.gold)} G`, true, grow, !out && !low ? 'main' : ''), c.gold, low));
      if (low && mergeGems(pick, true, c.g)) gr.append(btn('속성석<br>합치기', true, () => mergeGems(pick, false, c.g), 'mg')); acts.append(gr);
    }
    acts.append(btn(out ? '데리고 다니기' : '쉬게 하기', true, () => takeFairy(pick), out ? 'main' : ''));
  }
  side.append(head, node('p', 'fHit', `${FAIRY.cd}초마다 ${say('공격력')}의 <b>${Math.round(fairyMul(g, lv) * 100)}%</b> 피해, ${help(pick, g)}<br>${el(foe)} 속성에게 주는 피해 <b>+${pc(FAIRY.weak[g])}%</b>`), acts);
  const all = node('div', 'fSteps'); steps(pick, g, lv).forEach(([name, sub, text], i) => { const on = f && i <= g, d = node('div', 'fStep' + (on ? '' : ' off') + (f && i === g + 1 ? ' next' : ''), `<canvas></canvas><p><i style="--c:${STONES[i].col}">${STONES[i].name}</i><b>${name}</b>${sub ? ` <small>${sub}</small>` : ''}<br>${text}</p>`); d.style.setProperty('--g', STONES[i].col); face(d.firstChild, pick, i, !on); all.append(d); });
  const body = node('div', 'fBody'); body.append(side, all);
  box.replaceChildren(row, body, node('p', 'tNote', `한 번에 하나만 데리고 다닙니다. 등급이 오를 때마다 새 힘이 하나씩 열리고 레벨 한도가 ${FAIRY.perG} 늘어납니다. 속성석은 요일 던전에서 나옵니다.`)); purse(box);
}
