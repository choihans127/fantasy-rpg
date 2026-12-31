// 세밀한 스킬 효과를 한데 모은다. (붓) => ({ look, shot, link }). js/fx.js의 LOOK에 같은 이름이 있으면 이것이 대신한다
// 부품은 js/fine/kit.js, 모든 직업이 함께 쓰는 것은 js/fine/common.js, 스킬의 그림은 js/fine/ 안의 직업 이름 파일에 있다
import kit from './fine/kit.js';
import common from './fine/common.js';
import warrior from './fine/warrior.js';
import thief from './fine/thief.js';
import mage from './fine/mage.js';
import cleric from './fine/cleric.js';
import fighter from './fine/fighter.js';
import painter from './fine/painter.js';
import bard from './fine/bard.js';
export default (B) => {
  const K = kit(B), all = { look: {}, shot: {}, link: {} };
  for (const make of [common, warrior, thief, mage, cleric, fighter, painter, bard]) { const M = make(B, K); for (const k in all) Object.assign(all[k], M[k]); }
  for (const k in all.look) all.look[k].fine = 1;   // 바닥 그림을 따로 찍어 두고 쓴다(js/fx.js의 drawFx)
  return all;
};
