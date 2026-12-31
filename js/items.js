// 장비 만들기: 등급 뽑기, 수치 계산, 이름. 화면이나 게임 상태를 건드리지 않아 node에서도 돌아간다.
// 장비 = { slot, name, lv, g(등급 번호), atk?, def?, hp?, mp?, opts: [[수치 이름, 값]], fx?: [[특수 효과 이름, 값]], wt?: [직업, 2차 갈래] }
// slot: weapon 무기 / armor 방어구 / acc 장신구
import { GRADES, GEAR, GEAR_NAME, ACC_NAME, JOB_WEAPON, OPTS, ACC_OPTS, DROP_SLOT, SPECIAL, EFFECTS, DROPS, MYTHIC, SHOP, bossOf, modText } from './data.js';

export const GEAR_SLOTS = ['weapon', 'armor', 'acc'];
export function rollGrade(weights, r = Math.random()) {
  r *= weights.reduce((a, b) => a + b);
  for (let i = 0; i < weights.length; i++) { if (r < weights[i]) return i; r -= weights[i]; }
  return 0;
}
export function makeItem(cls, slot, lv, g, stage = lv, job = -1) {
  const G = GRADES[g], N = GEAR_NAME[cls], base = GEAR[slot].base(lv), k = (GEAR[slot].k || {})[cls] || 1;
  const it = { slot, lv, g, opts: [], name: g === MYTHIC ? N.myth[GEAR_SLOTS.indexOf(slot)] : `${G.pre || bossOf(stage).tag} ${slot === 'acc' ? ACC_NAME[Math.random() * ACC_NAME.length | 0] : N[slot]}` };
  for (const s in base) it[s] = Math.max(1, Math.round(base[s] * k * G.mul));
  const pool = [...(slot === 'acc' ? ACC_OPTS : OPTS)];
  for (let i = 0; i < (slot === 'weapon' ? Math.min(G.opts, SPECIAL.basic) : G.opts); i++) {
    const [s, , lo, hi] = pool.splice(Math.random() * pool.length | 0, 1)[0];
    it.opts.push([s, Math.round((lo + Math.random() * (hi - lo)) * 1000) / 1000]);
  }
  return addSpecial(toJobWeapon(it, cls, job));
}
// 무기를 2차 직업의 종류로 바꾼다. 등급, 레벨, 옵션은 그대로 두고 이름과 공격력 배율, 고유 성능만 바뀐다.
export function toJobWeapon(it, cls, job) {
  const W = JOB_WEAPON[cls][job]; if (!it || it.slot !== 'weapon' || !W || it.wt) return it;
  const old = GEAR_NAME[cls].weapon, G = GRADES[it.g];
  it.name = it.g === MYTHIC ? W.myth : it.name.endsWith(' ' + old) && !G.pre ? it.name.slice(0, -old.length) + W.name : `${G.pre || bossOf(it.lv).tag} ${W.name}`;
  it.atk = Math.max(1, Math.round(it.atk * W.k)); it.wt = [cls, job]; return it;
}
const traitMods = (it) => it.wt ? JOB_WEAPON[it.wt[0]][it.wt[1]].mods : [];
export const traitText = (it) => it.wt ? modText(traitMods(it)) : '';
// Epic 이상 무기에 특수 효과를 붙인다. 이미 있으면 그대로 둔다. 예전 무기는 둘째 기본 옵션부터 특수 효과로 바뀐다.
export function addSpecial(it) {
  if (!it || it.slot !== 'weapon' || it.fx || GRADES[it.g].opts <= SPECIAL.basic) return it;
  const pool = Object.keys(EFFECTS); it.opts = it.opts.slice(0, SPECIAL.basic); it.fx = [];
  for (let i = 0; i < GRADES[it.g].opts - SPECIAL.basic; i++) {
    const id = pool.splice(Math.random() * pool.length | 0, 1)[0], e = EFFECTS[id];
    it.fx.push([id, Math.round((e.lo + Math.random() * (e.hi - e.lo)) * SPECIAL.k[it.g] * 1000) / 1000]);
  }
  return it;
}
// 보스를 잡았을 때. 안 나오면 null
export function rollDrop(cls, stage, heroLv, big, job = -1) {
  const d = big ? DROPS.boss : DROPS.mini; if (Math.random() >= d.chance) return null;
  const slot = GEAR_SLOTS[rollGrade(GEAR_SLOTS.map(k => DROP_SLOT[k]))];
  return makeItem(cls, slot, Math.min(stage, heroLv), rollGrade(d.weights), stage, job);
}
export const shopList = (cls, slot, job = -1) => slot === 'armor' ? SHOP.armor : job >= 0 ? SHOP.jobWeapon[cls][job] : SHOP.weapon[cls];
export function shopItem(cls, slot, i, job = -1) {
  const s = shopList(cls, slot, job)[i]; if (!s) return null;
  return { slot, name: s[0], lv: s[1], g: 0, opts: [], ...(slot === 'weapon' ? { atk: s[2], ...(job >= 0 ? { wt: [cls, job] } : {}) } : { def: s[2], hp: s[3] }) };
}
// 더 좋은 장비인지 비교하는 점수. 같은 부위끼리만 비교한다.
export function power(it) {
  if (!it) return 0;
  const o = it.opts.reduce((a, [, v]) => a + Math.abs(v), 0) + (it.fx || []).reduce((a, [id, v]) => a + v * EFFECTS[id].score, 0);
  if (it.slot === 'acc') return (it.hp + it.mp) / 11 * (1 + 3 * o);   // 장신구는 옵션의 비중이 크다
  return ((it.atk || 0) + (it.def || 0) + (it.hp || 0) / 11) * (1 + o);
}
export const sellPrice = (it) => Math.round(GEAR.sell(it.lv) * GRADES[it.g].sell);
// 캐릭터가 손에 든 모습의 디자인 번호(tools/sprites/weapons.mjs의 DESIGNS). Normal은 레벨에 따라 낡은 것, 강철, 명품이고 Rare부터는 등급마다 하나씩
export const lookOf = (it) => !it ? 0 : it.g > 0 ? it.g + 2 : it.lv < 8 ? 0 : it.lv < (it.wt ? 28 : 16) ? 1 : 2;
const optOf = (s) => OPTS.find(o => o[0] === s) || ACC_OPTS.find(o => o[0] === s);
export function itemMods(it, src) {
  const m = []; if (!it) return m;
  for (const s of ['atk', 'def', 'hp', 'mp']) if (it[s]) m.push({ src, stat: s, kind: 'flat', value: it[s] });
  for (const [stat, kind, value] of traitMods(it)) m.push({ src, stat, kind, value });
  for (const [s, v] of it.opts) m.push({ src, stat: s, kind: optOf(s)[4], value: v });
  for (const [id, v] of it.fx || []) if (EFFECTS[id].mod) m.push({ src, stat: id, kind: 'flat', value: v });
  return m;
}
const pc = (v) => (v > 0 ? '+' : '−') + (Math.abs(v) * 100).toFixed(1).replace(/\.0$/, '') + '%';
export const mainText = (it) => [it.atk && `공격력 +${it.atk}`, it.def && `방어력 +${it.def}`, it.hp && `체력 +${it.hp}`, it.mp && `마나 +${it.mp}`].filter(Boolean).join(', ');
export const optText = (it) => it.opts.map(([s, v]) => `${optOf(s)[1]} ${pc(v)}`).join(' · ');
export const fxText = (it) => (it.fx || []).map(([id, v]) => `${EFFECTS[id].name}: ${EFFECTS[id].text.replace('#', +(v * 100).toFixed(1) + '%')}`);
