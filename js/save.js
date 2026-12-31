// 저장: 버전 번호를 붙여 두고, 형식이 바뀌면 MIGRATE에 변환 함수를 추가한다.
import { shopItem, addSpecial, toJobWeapon, newEq, newEnh } from './items.js';
const KEY = 'fantasy-rpg-save', VERSION = 9;
// 9에서 바뀐 이름. 장신구는 반지나 귀걸이가 되고, 두 손에 나눠 들던 무기는 오른손 것만 남는다
const RENAME = { acc: [['목걸이', '귀걸이'], ['팔찌', '반지']], weapon: [['검과 방패', '기사검'], ['쌍단검', '암살검'], ['망치와 방패', '전투 망치']] };
function splitGear(it) {
  for (const [a, b] of RENAME[it.slot] || []) if (it.name.endsWith(a)) it.name = it.name.slice(0, -a.length) + b;
  if (it.slot === 'acc') it.slot = it.name.endsWith('귀걸이') ? 'ear' : 'ring';
}
const MIGRATE = {
  // 1 → 2: 골드 강화를 없애고 레벨업 포인트로 바꿈. 지금 레벨만큼 포인트를 돌려준다.
  1: (s) => { const { up, ...r } = s; return { ...r, v: 2, attr: { str: 0, con: 0, dex: 0, int: 0, wis: 0 }, pts: (s.lv - 1) * 5 }; },
  // 2 → 3: 장비와 소지품 추가
  2: (s) => ({ ...s, v: 3, eq: { weapon: -1, armor: -1 }, bag: { hp: 3, mp: 1, atkS: 0, defS: 0 } }),
  // 3 → 4: 스킬트리와 전직. 이미 열려 있던 스킬은 1레벨로 배운 상태가 되고, 나머지 스킬포인트를 돌려준다.
  3: (s) => {
    const own = [1, 3, 6, 10].map((lv, i) => [lv, '1a' + i]).filter(([lv]) => s.lv >= lv).map(([, id]) => id);
    return { ...s, v: 4, job: -1, sk: Object.fromEntries(own.map(id => [id, 1])), sp: Math.max(0, s.lv - own.length), bar: Array.from({ length: 6 }, (_, i) => own[i] || null) };
  },
  // 4 → 5: 장비를 상점 번호가 아니라 등급이 있는 장비로 저장, 장비 가방 추가
  4: (s) => ({ ...s, v: 5, eq: { weapon: shopItem(s.cls, 'weapon', s.eq.weapon), armor: shopItem(s.cls, 'armor', s.eq.armor) }, inv: [], hunt: false }),
  // 5 → 6: 이미 가진 Epic 이상 무기의 둘째 옵션부터를 특수 효과로 바꾼다
  5: (s) => { for (const it of [s.eq.weapon, ...s.inv]) addSpecial(it); return { ...s, v: 6 }; },
  // 6 → 7: 장신구 칸 추가. 이미 2차 전직을 했으면 가진 무기를 직업 무기로 바꾼다
  6: (s) => { for (const it of [s.eq.weapon, ...s.inv]) toJobWeapon(it, s.cls, s.job); return { ...s, v: 7, eq: { ...s.eq, acc: null } }; },
  // 7 → 8: 3차 전직(2차 뒤로 전직한 횟수) 추가
  7: (s) => ({ ...s, v: 8, adv: 0 }),
  // 8 → 9: 장비 칸을 11개로 늘리고 칸 강화와 강화석을 추가. 가진 장비의 등급, 수치, 옵션, 잠금은 그대로 둔다
  8: (s) => {
    const { acc, ...eq } = s.eq;
    for (const it of [eq.weapon, acc, ...s.inv]) if (it) splitGear(it);
    return { ...s, v: 9, eq: { ...newEq(), ...eq, ...(acc ? { [acc.slot + 1]: acc } : {}) }, enh: newEnh(), bag: { ...s.bag, stone: s.bag.stone || 0 } };
  },
};
const FIELDS = ['cls', 'lv', 'exp', 'gold', 'stage', 'best', 'push', 'auto', 'attr', 'pts', 'eq', 'enh', 'inv', 'hunt', 'bag', 'job', 'adv', 'sk', 'sp', 'bar'];

export function load() {
  try {
    let s = JSON.parse(localStorage.getItem(KEY)); if (!s || !s.cls) return null;
    for (let v = s.v || 1; v < VERSION; v++) s = MIGRATE[v](s);
    return s;
  } catch { return null; }
}
export function save(G) {
  try { const s = { v: VERSION, t: Date.now() }; for (const k of FIELDS) s[k] = G[k]; localStorage.setItem(KEY, JSON.stringify(s)); } catch { /* 저장 불가 환경 */ }
}
export function wipe() { try { localStorage.removeItem(KEY); } catch { /* 무시 */ } }
