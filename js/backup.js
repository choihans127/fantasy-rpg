// 저장 데이터를 파일로 내보내고 불러온다. 이름이 PRE로 시작하는 저장은 모두 담으므로, 새 저장을 더해도 이름만 맞추면 여기는 고칠 것이 없다.
import { CLASSES, jobOf, GRADES } from './data.js';
import { FIELDS, VERSION, SLOT_MAX, keyOf, upgrade } from './save.js';
import { ask } from './ask.js';
const PRE = 'fantasy-rpg-', APP = 'fantasy-rpg', MAX = 5e6;
const PLAIN = [PRE + 'slot', PRE + 'sell', PRE + 'keep', PRE + 'scrap', PRE + 'order'];   // 객체가 아닌 값 하나만 두는 저장. 이런 저장을 더하면 여기에도 적는다
const keys = () => Object.keys(localStorage).filter(k => k.startsWith(PRE));
const obj = (x) => !!x && typeof x === 'object' && !Array.isArray(x);
const bad = (m) => { throw new Error(m); };
const BROKEN = '파일이 손상되어 읽을 수 없습니다.';

export function pack() {
  const data = {};
  for (const k of keys()) try { data[k] = JSON.parse(localStorage.getItem(k)); } catch { /* 깨진 저장은 빼고 나머지를 담는다 */ }
  return JSON.stringify({ app: APP, t: Date.now(), data });
}
// 파일 내용을 확인한다. 이상이 있으면 이유를 담은 오류를 던지고, 지금 저장은 건드리지 않는다
export function unpack(text) {
  let f; try { f = JSON.parse(text.replace(/^\uFEFF/, '')); } catch { bad('이 게임의 저장 파일이 아니거나 손상된 파일입니다.'); }
  if (!obj(f) || f.app !== APP || !obj(f.data)) bad('이 게임의 저장 파일이 아닙니다.');
  const data = Object.fromEntries(Object.entries(f.data).filter(([k]) => k.startsWith(PRE))), heroes = [];
  for (let i = 0; i < SLOT_MAX; i++) if (data[keyOf(i)]) heroes.push({ i, ...hero(data[keyOf(i)]) });
  if (!heroes.length) bad('파일에 캐릭터가 없습니다.');
  for (const [k, v] of Object.entries(data)) if (!PLAIN.includes(k) && !obj(v)) bad(BROKEN);
  return { t: f.t, data, heroes };
}
function hero(raw) {   // 지금 형식으로 바꿔 보고, 게임이 켜지지 않을 만한 것은 막는다. 파일에는 원래 형식 그대로 둔다
  if (raw.v > VERSION || (typeof raw.cls === 'string' && !CLASSES[raw.cls])) bad('더 새로운 버전의 게임에서 만든 파일입니다. 게임을 업데이트한 뒤 다시 불러오세요.');
  try {
    const s = upgrade(structuredClone(raw)), num = ['lv', 'exp', 'gold', 'stage', 'best', 'pts', 'sp', 'job', 'tier', 'tower'];
    const ok = FIELDS.every(k => s[k] !== undefined) && num.every(k => Number.isFinite(s[k])) && s.lv >= 1 && s.stage >= 1
      && ['attr', 'eq', 'enh', 'bag', 'sk', 'gem', 'elem', 'dg', 'fairy', 'tw', 'scr', 'rst', 'day', 'rune', 'rift', 'pow', 'tp', 'haul', 'wing', 'inf', 'rush', 'ent', 'tl'].every(k => obj(s[k])) && Array.isArray(s.bar) && Array.isArray(s.inv)
      && [...Object.values(s.eq).filter(Boolean), ...s.inv].every(it => it.slot && GRADES[it.g] && Array.isArray(it.opts));
    const name = ok && jobOf(s.cls, s.job, s.tier).name; if (name) return { lv: s.lv, name };
  } catch { /* 아래에서 알린다 */ }
  bad(BROKEN);
}
// 저장을 통째로 바꾼다. 도중에 실패하면 원래대로 되돌린다
export function restore(data) {
  const old = keys().map(k => [k, localStorage.getItem(k)]), put = (list) => { for (const k of keys()) localStorage.removeItem(k); for (const [k, v] of list) localStorage.setItem(k, v); };
  try { put(Object.entries(data).map(([k, v]) => [k, JSON.stringify(v)])); } catch (e) { put(old); throw e; }
}

const two = (n) => String(n).padStart(2, '0');
export function saveFile() {   // 이름은 영문, 확장자는 txt로 두어 어느 휴대폰에서나 이름이 깨지거나 막히지 않게 한다
  const d = new Date(), a = document.createElement('a');
  a.href = URL.createObjectURL(new Blob([pack()], { type: 'text/plain' }));
  a.download = `fantasy-rpg-save_${d.getFullYear()}-${two(d.getMonth() + 1)}-${two(d.getDate())}_${two(d.getHours())}${two(d.getMinutes())}.txt`;
  document.body.append(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(a.href), 60e3);
  return a.download;
}
// onStop: 바꾸기 직전에 지금 캐릭터의 자동 저장을 멈춘다(불러온 것을 덮어쓰지 않게). 실패하면 onFail로 다시 켠다
export function openFile({ onStop, onFail }) {
  const inp = document.createElement('input'); inp.type = 'file';
  const again = (why) => ask('불러오지 못했습니다', `${why}\n지금 저장은 그대로 있습니다.`, '다른 파일 고르기', () => openFile({ onStop, onFail }));
  inp.onchange = async () => {
    const file = inp.files[0]; if (!file) return;
    let b; try { b = unpack(file.size > MAX ? '' : await file.text()); } catch (e) { return again(/[가-힣]/.test(e.message) ? e.message : '파일을 읽지 못했습니다.'); }
    const have = keys().some(k => !PLAIN.includes(k)), when = Number.isFinite(b.t) ? `${new Date(b.t).toLocaleString('ko-KR', { dateStyle: 'medium', timeStyle: 'short' })}에 저장한 파일\n` : '';
    ask('이 파일을 불러올까요?', when + b.heroes.map((h, k, l) => `${l.length > 10 ? '' : `${h.i + 1}번 칸  `}Lv.${h.lv} ${h.name}${k === l.length - 1 ? '' : l.length > 4 && (k + 1) % (l.length > 10 ? 3 : 2) ? '  ·  ' : '\n'}`).join('') + (have ? '\n\n지금 있는 캐릭터와 기록은 모두 지워지고 파일의 것으로 바뀝니다. 되돌릴 수 없습니다.' : ''), '불러오기', () => {
      onStop();
      try { restore(b.data); } catch { onFail(); return again('저장 공간이 모자라거나 막혀 있습니다.'); }
      location.reload();   // 모든 화면과 함께 쓰는 기록을 새로 읽는다
    }, have);
  };
  inp.click();
}
