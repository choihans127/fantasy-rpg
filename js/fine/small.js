// 작은 스킬의 입체 그림을 스킬의 look에 입힌다. 바닥의 그림(dn, mark)과 준비 동작(ready)은 직업 파일의 것을 그대로 쓰고, 위로 서는 그림(up, drop)만 바꾼다
// 장면은 small-직업.js에 스킬 이름으로 적는다. 부품은 smallkit.js
import bulk from './bulk.js';
import { films } from './reel.js';
import warrior from './small-warrior.js';
import thief from './small-thief.js';
import mage from './small-mage.js';
import cleric from './small-cleric.js';
import fighter from './small-fighter.js';
import painter from './small-painter.js';
import bard from './small-bard.js';
import buffs from './buffs.js';
const FILES = { 'small-warrior': warrior, 'small-thief': thief, 'small-mage': mage, 'small-cleric': cleric, 'small-fighter': fighter, 'small-painter': painter, 'small-bard': bard, buffs };
export default (B, K, look) => {
  const big = bulk(B, K);
  for (const file in FILES) {
    const made = FILES[file](B, K, big), roll = films(file, B, made);
    for (const name in made) {
      const P = made[name].parts.a, L = look[name] ||= { d: 0 }, { dn } = L, d = P.to({ of: P.most || 1 }) + 0.02;
      Object.assign(L, roll(name), { d: Math.max(d, L.d), back: 0.6, calm: file === 'buffs', up: null, drop: null, fall: P.from({ of: 1 }) < 0 && !P.dive ? 0.3 : L.fall });
      if (dn) L.dn = file === 'buffs' ? (e) => { e.lie = 1; dn(e); } : (e) => { if (!e.n || e.a < 0.8) dn(e); };   // lie: 바닥에 누운 것만 그리고, 서 있는 평면 그림(기운, 깃발)은 뺀다
    }
  }
};
