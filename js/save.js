// 저장: 버전 번호를 붙여 두고, 형식이 바뀌면 MIGRATE에 변환 함수를 추가한다.
const KEY = 'fantasy-rpg-save', VERSION = 3;
const MIGRATE = {
  // 1 → 2: 골드 강화를 없애고 레벨업 포인트로 바꿈. 지금 레벨만큼 포인트를 돌려준다.
  1: (s) => { const { up, ...r } = s; return { ...r, v: 2, attr: { str: 0, con: 0, dex: 0, int: 0, wis: 0 }, pts: (s.lv - 1) * 5 }; },
  // 2 → 3: 장비와 소지품 추가
  2: (s) => ({ ...s, v: 3, eq: { weapon: -1, armor: -1 }, bag: { hp: 3, mp: 1, atkS: 0, defS: 0 } }),
};
const FIELDS = ['cls', 'lv', 'exp', 'gold', 'stage', 'best', 'push', 'auto', 'attr', 'pts', 'eq', 'bag'];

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
