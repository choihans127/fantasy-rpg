// 세밀한 스킬 효과를 한데 모은다. (붓) => ({ look, shot, link })
// 부품은 js/fine/kit.js, 모든 직업이 함께 쓰는 것은 js/fine/common.js, 권능석·보스는 js/fine/extra.js, 페어리의 기술은 js/fine/fairies.js, 각인석은 js/fine/runes.js, 스킬의 그림은 js/fine/ 안의 직업 이름 파일에 있다. 5차부터는 차수마다 t5a.js(전사, 도적, 마법사)와 t5b.js(나머지)처럼 나눈다
import kit from './fine/kit.js';
import common from './fine/common.js';
import small from './fine/small.js';
import extra from './fine/extra.js';
import { fairies } from './fine/fairies.js';
import { flying } from './fine/flying.js';
import bulk from './fine/bulk.js';
import quads from './fine/quads.js';
import runes from './fine/runes.js';
import warrior from './fine/warrior.js';
import thief from './fine/thief.js';
import mage from './fine/mage.js';
import cleric from './fine/cleric.js';
import fighter from './fine/fighter.js';
import painter from './fine/painter.js';
import bard from './fine/bard.js';
import t5a from './fine/t5a.js';
import t5b from './fine/t5b.js';
import t6a from './fine/t6a.js';
import t6b from './fine/t6b.js';
import t7a from './fine/t7a.js';
import t7b from './fine/t7b.js';
export default (B) => {
  const K = kit(B), all = { look: {}, shot: {}, link: {} };
  for (const make of [common, warrior, thief, mage, cleric, fighter, painter, bard, t5a, t5b, t6a, t6b, t7a, t7b, runes, extra, fairies]) { const M = make(B, K); for (const k in all) Object.assign(all[k], M[k]); }
  small(B, K, all.look); flying(B, K, all); quads(B, K, bulk(B, K)).wear(all.look);
  return all;
};
