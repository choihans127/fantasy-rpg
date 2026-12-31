// 나중에 더한 직업들. 직업마다 자기 파일에 자료를 모두 적고, 여기서 번호 순서로 모은다(전사 0, 도적 1, 마법사 2, 성직자 3 다음).
// 저장에는 id(G.cls)가 남으니 나온 뒤에는 id를 바꾸지 않는다. 다른 모듈을 불러오지 않는 자료 파일로 둔다
//   id      저장에 남는 이름
//   cls     js/data.js의 CLASSES 한 칸과 같은 모양. shot: 원거리 기본 공격의 모양(js/fine/의 shot 이름)
//   weaponK 무기 공격력 배율(GEAR.weapon.k)
//   shop    { base 상점 무기, jobs: [갈래마다의 직업 무기] }  (SHOP.weapon, SHOP.jobWeapon)
//   gear    부위 이름과 Mythic 이름(GEAR_NAME)
//   off     왼손에 드는 것(OFFHAND)
//   arms    갈래마다의 무기 종류(JOB_WEAPON)
//   buffs   버프의 두 글자 이름(BUFF_SHORT)
//   icons   스킬 아이콘(js/icons.js의 ICONS)
//   glyphs  새 아이콘 조각 { 이름: (도화지, 주색, 밝은색) => {} }. 다른 직업과 겹치지 않게 이름을 짓는다
//   gearArt { cloth: [주색, 밝은색], arms: [처음, 갈래0, 갈래1], offs: [처음, 갈래0, 갈래1], head: 투구 조각, body: 갑옷 조각 }  (장비 그림. 조각은 [이름, 주색, 밝은색])
import fighter from './fighter.js';
import painter from './painter.js';
import bard from './bard.js';

export const JOBS = [fighter, painter, bard].filter(Boolean);
