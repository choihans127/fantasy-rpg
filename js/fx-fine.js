// 세밀한 스킬 효과를 한데 모은다. (붓) => ({ look, shot, link })
// 부품은 js/fine/kit.js, 모든 직업이 함께 쓰는 것은 js/fine/common.js, 페어리·권능석·보스는 js/fine/extra.js, 각인석은 js/fine/runes.js, 스킬의 그림은 js/fine/ 안의 직업 이름 파일에 있다
import kit from './fine/kit.js';
import common from './fine/common.js';
import extra from './fine/extra.js';
import runes from './fine/runes.js';
import warrior from './fine/warrior.js';
import thief from './fine/thief.js';
import mage from './fine/mage.js';
import cleric from './fine/cleric.js';
import fighter from './fine/fighter.js';
import painter from './fine/painter.js';
import bard from './fine/bard.js';
export default (B) => {
  const K = kit(B), all = { look: {}, shot: {}, link: {} };
  for (const make of [common, warrior, thief, mage, cleric, fighter, painter, bard, runes, extra]) { const M = make(B, K); for (const k in all) Object.assign(all[k], M[k]); }
  return all;
};
