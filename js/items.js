// 장비 만들기: 등급 뽑기, 수치 계산, 이름. 화면이나 게임 상태를 건드리지 않아 node에서도 돌아간다.
// 장비 = { slot, name, lv, g(등급 번호), atk?, def?, hp?, opts: [[수치 이름, 값]], fx?: [[특수 효과 이름, 값]] }
import { GRADES, GEAR, GEAR_NAME, OPTS, SPECIAL, EFFECTS, DROPS, MYTHIC, SHOP, bossOf } from './data.js';

export function rollGrade(weights, r = Math.random()) {
  r *= weights.reduce((a, b) => a + b);
  for (let i = 0; i < weights.length; i++) { if (r < weights[i]) return i; r -= weights[i]; }
  return 0;
}
export function makeItem(cls, slot, lv, g, stage = lv) {
  const G = GRADES[g], N = GEAR_NAME[cls], base = GEAR[slot].base(lv), k = (GEAR[slot].k || {})[cls] || 1;
  const it = { slot, lv, g, opts: [], name: g === MYTHIC ? N.myth[slot === 'weapon' ? 0 : 1] : `${G.pre || bossOf(stage).tag} ${N[slot]}` };
  for (const s in base) it[s] = Math.max(1, Math.round(base[s] * k * G.mul));
  const pool = [...OPTS];
  for (let i = 0; i < (slot === 'weapon' ? Math.min(G.opts, SPECIAL.basic) : G.opts); i++) {
    const [s, , lo, hi] = pool.splice(Math.random() * pool.length | 0, 1)[0];
    it.opts.push([s, Math.round((lo + Math.random() * (hi - lo)) * 1000) / 1000]);
  }
  return addSpecial(it);
}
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
export function rollDrop(cls, stage, heroLv, big) {
  const d = big ? DROPS.boss : DROPS.mini; if (Math.random() >= d.chance) return null;
  return makeItem(cls, Math.random() < 0.5 ? 'weapon' : 'armor', Math.min(stage, heroLv), rollGrade(d.weights), stage);
}
export function shopItem(cls, slot, i) {
  const s = slot === 'weapon' ? SHOP.weapon[cls][i] : SHOP.armor[i]; if (!s) return null;
  return { slot, name: s[0], lv: s[1], g: 0, opts: [], ...(slot === 'weapon' ? { atk: s[2] } : { def: s[2], hp: s[3] }) };
}
// 더 좋은 장비인지 비교하는 점수. 같은 부위끼리만 비교한다.
export function power(it) {
  if (!it) return 0;
  const o = it.opts.reduce((a, [, v]) => a + Math.abs(v), 0) + (it.fx || []).reduce((a, [id, v]) => a + v * EFFECTS[id].score, 0);
  return ((it.atk || 0) + (it.def || 0) + (it.hp || 0) / 11) * (1 + o);
}
export const sellPrice = (it) => Math.round(GEAR.sell(it.lv) * GRADES[it.g].sell);
export function itemMods(it, src) {
  const m = []; if (!it) return m;
  for (const s of ['atk', 'def', 'hp']) if (it[s]) m.push({ src, stat: s, kind: 'flat', value: it[s] });
  for (const [s, v] of it.opts) m.push({ src, stat: s, kind: OPTS.find(o => o[0] === s)[4], value: v });
  for (const [id, v] of it.fx || []) if (EFFECTS[id].mod) m.push({ src, stat: id, kind: 'flat', value: v });
  return m;
}
const pc = (v) => (v > 0 ? '+' : '−') + (Math.abs(v) * 100).toFixed(1).replace(/\.0$/, '') + '%';
export const mainText = (it) => [it.atk && `공격력 +${it.atk}`, it.def && `방어력 +${it.def}`, it.hp && `체력 +${it.hp}`].filter(Boolean).join(', ');
export const optText = (it) => it.opts.map(([s, v]) => `${OPTS.find(o => o[0] === s)[1]} ${pc(v)}`).join(' · ');
export const fxText = (it) => (it.fx || []).map(([id, v]) => `${EFFECTS[id].name}: ${EFFECTS[id].text.replace('#', +(v * 100).toFixed(1) + '%')}`);
