// 저장: 버전 번호를 붙여 두고, 형식이 바뀌면 MIGRATE에 변환 함수를 추가한다.
const KEY = 'fantasy-rpg-save', VERSION = 1;
const MIGRATE = { /* 1: (s) => ({ ...s, 새항목: 기본값 }) */ };
const FIELDS = ['cls', 'lv', 'exp', 'gold', 'stage', 'best', 'push', 'auto', 'up'];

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
