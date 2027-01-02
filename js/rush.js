// 보스 연속전: 이미 잡은 지역 보스를 쉬지 않고 이어서 잡으며 기록에 도전한다. 수치는 data.js의 RUSH, 전투 공간은 game.js의 enterRun
import { G, enterRun, leaveRun, reward, refill, emit, might, backRun, stopBack } from './game.js';
import { RUSH, BOSSES, rushPow, rushList, rushFrom, rushFloor, rushWeekly, rushFirst, giveMats, monsOf, BOSS_EVERY, raidWeek, jobOf } from './data.js';
import { rushLoot, rollLoot } from './items.js';
import { loadRush, saveRush, slots, put } from './save.js';

// 기록과 보상은 캐릭터마다 G.rush에 둔다(data.js의 newRush). 여기 rush는 모든 캐릭터를 통틀어 가장 많이 잡은 수(best)이고, 모두가 함께 쓰는 의상의 조건에만 쓴다. 캐릭터를 지워도 남는다
export const rush = loadRush();
export const rushOpen = () => rushList(G.best).length >= RUSH.need;
export const weekBest = () => G.rush.week === raidWeek() ? G.rush.wk : 0;   // 이번 주에 보상을 받은 수
export const bossNo = (n, L = rushList(G.best)) => L[(n - 1) % L.length];   // n번째로 나오는 보스의 번호

// n: 몇 번째 보스, left: 남은 시간, L: 들어올 때 정해진 보스들, got: 이번에 얻은 것
export function rushSpec(n = 1, left = RUSH.limit, L = rushList(G.best), got = { gold: 0, stone: 0, gem: 0, items: 0, up: false }) {
  const i = bossNo(n, L), region = rushFloor(i);
  return { id: 'rush', n, name: `보스 연속전 ${n}번째`, lv: G.lv, hp: RUSH.hp * rushPow(n), atk: RUSH.atk * rushPow(n), region, key: 'rush-' + region.el, seed: 980, mons: monsOf((i + 1) * BOSS_EVERY), count: 0, boss: BOSSES[i], limit: left, dry: true, loot: false,
    soon: { ...BOSSES[bossNo(n + 1, L)] },   // 다음 보스. 그림을 미리 받는 데 쓴다
    clear() { won(n, got); refill(RUSH.heal); return rushSpec(n + 1, this.left, L, got); },
    fail(why) { if (why !== 'quit') G.rush.stuck = got.up ? null : { lv: G.lv, p: might(), t: Date.now() }; emit('rushEnd', { n: this.wait > 0 ? n : n - 1, why, got }); } };
}
export function startRush() {   // 직접 들어가기. 뒤에서 돌고 있었으면 멈추고 화면에서 싸운다
  if (!rushOpen() || G.run || G.party || G.hero.dead) return false;
  if (backRun()?.id === 'rush') stopBack();
  refill(1); return enterRun(rushSpec(rushFrom(G.rush.best)));
}
/* ----- 자동 진행(js/auto.js) ----- */
// 새 기록을 세우면 바로 또 가고, 못 세웠으면 레벨이 오르거나, 전투력이 늘거나, again분이 지날 때까지 쉰다. 쉬는 중이면 남은 분, 아니면 0
export function rushRest() {
  const Z = G.rush.stuck; if (!Z || G.lv > Z.lv || might() >= Z.p * (1 + RUSH.retry)) return 0;
  const m = Math.ceil((Z.t - Date.now()) / 6e4 + RUSH.again); return m > RUSH.again ? 0 : Math.max(0, m);
}
export const rushReady = () => G.rush.auto && G.run?.id !== 'rush' && rushOpen() && !rushRest();
export const rushNext = () => rushReady() ? rushSpec(rushFrom(G.rush.best)) : null;
// 그만두기. 그때까지 잡은 기록과 보상은 이미 받았다
export function quitRush() { const R = G.run; if (R?.id !== 'rush') return; leaveRun(); R.fail('quit'); }
// 모든 캐릭터가 함께 쓰던 기록을 그 기록을 세운 캐릭터에게 한 번만 옮긴다(js/main.js가 켤 때 부른다). 받은 보상도 기록을 따라가서 두 번 나가지 않는다
// 적힌 이름(who: 'Lv.80 이름')의 직업을 거친 캐릭터를 찾고, 없으면(지웠거나 직업 이름이 바뀌었으면) 레벨이 가장 높은 캐릭터가 받는다
// 조각이 생기기 전에 세운 기록의 조각(paid까지는 이미 받음)도 그 캐릭터가 받는다. rushNew: 시작할 때 알리고 저장하지 않는다
export function splitRush() {
  if (rush.split) return; const { best, who = '', week = 0, wk = 0, paid = 0 } = rush, all = slots().map((s, i) => s && { s, i }).filter(Boolean);
  if (best && all.length) {
    const [, lv, name] = who.match(/^Lv\.(\d+) (.+)$/) || [], own = ({ s }) => s.lv >= +lv && Array.from({ length: s.tier + 1 }, (_, t) => jobOf(s.cls, s.job, t).name).includes(name);
    const { s, i } = all.sort((a, b) => own(b) - own(a) || b.s.lv - a.s.lv)[0], n = (Math.floor(best / RUSH.mile) - Math.floor(paid / RUSH.mile)) * RUSH.frag;
    Object.assign(s.rush, { best, week, wk }); if (n > 0) { s.rune.frag += n; s.pow.frag += n; s.rushNew = { f: best, n }; } put(i, s);
  }
  for (const k in rush) delete rush[k]; Object.assign(rush, { best, split: 1 }); saveRush(rush);
}
function won(n, got) {
  const week = raidWeek(), R = G.rush, first = n > R.best, top = Math.min(n, RUSH.week), k = Math.max(0, top - weekBest());   // k: 이번 주 몫을 아직 안 받은 보스. 건너뛰고 시작했으면 앞 보스의 몫까지 한 번에 받는다
  const w = rushWeekly(G.lv), m = first ? rushFirst(n, G.lv) : null, item = first ? rollLoot(G.cls, rushLoot(n, G.lv), G.job) : null;
  if (k) { R.week = week; R.wk = top; G.bag.stone += w.stone * k; }
  if (first) { R.best = n; got.up = true; if (n > rush.best) { rush.best = n; saveRush(rush); } }
  giveMats(G, m);
  const r = { gold: w.gold * k, stone: w.stone * k + (m?.stone || 0), gem: m ? Object.values(m.gem).reduce((a, b) => a + b, 0) : 0 };
  for (const x in r) got[x] += r[x]; if (item) got.items++;
  emit('rushClear', { n, first, m, item, ...r }); reward({ gold: r.gold, item });
}
