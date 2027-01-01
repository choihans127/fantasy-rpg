// 오류가 나도 게임이 멈추지 않게 한다. 한 프레임의 일을 나눠 하나씩 run으로 돌리면, 하나가 실패해도 나머지와 다음 프레임은 이어진다.
// 오류는 숨기지 않는다: 콘솔에 남기고, 처음 보는 것은 화면에도 한 번 알린다(휴대폰에서는 콘솔을 볼 수 없으니 캡처로 원인을 찾는다)
const STUCK = 30;   // 이만큼 이어서 실패하면 그 일이 스스로 풀리지 않는 것으로 보고 fix를 부른다
const seen = new Set(), row = {};
let tell = null;
export const onFault = (fn) => { tell = fn; };
export function fault(at, e) {
  const msg = `${at}: ${e?.message || e}`; if (seen.has(msg) || seen.size > 20) return; seen.add(msg);
  console.error(at, e); try { tell?.(msg); } catch { /* 알리지 못해도 게임은 잇는다 */ }
}
export function run(at, fn, fix) {
  try { fn(); row[at] = 0; } catch (e) { fault(at, e); row[at] = (row[at] || 0) + 1; if (fix && row[at] >= STUCK) { row[at] = 0; try { fix(); } catch (x) { fault(at + ' 되돌리기', x); } } }
}
