// 바닥의 재료와 지역마다의 꾸밈. js/ground.js가 불러 칠한다. 워커에서도 도니 document를 쓰지 않는다.
// 바닥은 캐릭터, 몬스터, 보스의 예고보다 한발 물러나 있어야 한다: 이웃한 색의 차이를 작게 두고, 붉고 밝은 고리는 그리지 않는다.

/* ----- 지역마다의 바닥(REGIONS, DUNGEONS, RIFTS의 floor) -----
   base 땅, dirt 길, slab 돌판 자리, water 물의 종류, bush 풀포기의 빽빽함(0이면 없음), edge 길가의 풀이나 자갈,
   bits 흩어진 작은 것 [[이름, 몇 개], …], big 눈에 띄는 큰 무늬 [[이름, 몇 개], …]. 이름은 BITS와 BIG에 있다 */
export const FLOORS = {
  meadow: { base: 'grass', dirt: 'soil', bush: 1, bits: [['bloom', 150], ['clover', 120], ['leaf', 40], ['stone', 70]], big: [['bed', 9], ['ruin', 3], ['moss', 5], ['puddle', 1]] },
  forest: { base: 'grass', dirt: 'soil', bush: 1.1, bits: [['leaf', 420], ['cap', 70], ['twig', 90], ['stone', 50], ['bloom', 40]], big: [['moss', 8], ['ruin', 3], ['litter', 6], ['puddle', 1]] },
  waste: { base: 'crack', dirt: 'gravel', water: 'lava', bush: 0.16, bits: [['stone', 160], ['twig', 60], ['bone', 26]], big: [['split', 9], ['bones', 4], ['dune', 5]] },
  snow: { base: 'snow', dirt: 'ice', bush: 0.12, bits: [['stone', 60], ['twig', 50], ['flake', 130]], big: [['tracks', 7], ['dune', 7], ['frost', 4]] },
  grave: { base: 'grass', dirt: 'cobble', bush: 0.6, bits: [['leaf', 130], ['bone', 60], ['stone', 90], ['bloom', 60], ['twig', 70]], big: [['ruin', 4], ['plot', 8], ['split', 3], ['moss', 3]] },
  swamp: { base: 'grass', dirt: 'mud', water: 'algae', bush: 1, bits: [['cap', 80], ['leaf', 120], ['twig', 80], ['bloom', 30]], big: [['puddle', 9], ['moss', 9], ['bones', 1]] },
  cave: { base: 'rock', dirt: 'gravel', bush: 0, bits: [['stone', 190], ['gem', 110], ['bone', 12]], big: [['rail', 3], ['vein', 7], ['split', 3]] },
  basalt: { base: 'rock', dirt: 'crack', water: 'lava', bush: 0, bits: [['stone', 220], ['ember', 90], ['bone', 20]], big: [['glow', 11], ['ash', 7], ['bones', 2]] },
  moon: { base: 'grass', dirt: 'soil', bush: 1, bits: [['bloom', 130], ['cap', 60], ['leaf', 100], ['dew', 120]], big: [['rune', 3], ['bed', 7], ['puddle', 3], ['moss', 3]] },
  castle: { base: 'pave', dirt: 'cobble', bush: 0.08, bits: [['stone', 120], ['bone', 40], ['leaf', 30]], big: [['rug', 4], ['split', 7], ['moss', 6], ['inlay', 3]] },
  glacier: { base: 'ice', dirt: 'snow', bush: 0, bits: [['flake', 110], ['gem', 50], ['stone', 30]], big: [['frost', 9], ['dune', 6], ['split', 4]] },
  nest: { base: 'rock', dirt: 'gravel', water: 'lava', bush: 0, bits: [['stone', 170], ['bone', 90], ['ember', 50]], big: [['claw', 7], ['glow', 6], ['bones', 6]] },
  coast: { base: 'sand', dirt: 'wet', bush: 0.1, bits: [['shell', 110], ['stone', 60], ['twig', 40]], big: [['tracks', 4], ['dune', 7], ['puddle', 3], ['star', 7]] },
  tomb: { base: 'sand', dirt: 'pave', bush: 0.05, bits: [['stone', 100], ['bone', 50], ['coin', 24]], big: [['glyph', 7], ['dune', 9], ['ruin', 2], ['bones', 2]] },
  cliff: { base: 'grass', dirt: 'gravel', water: 'cloud', bush: 0.9, bits: [['bloom', 110], ['stone', 150], ['clover', 60]], big: [['bed', 5], ['ruin', 3], ['outcrop', 7]] },
  garden: { base: 'grass', dirt: 'cobble', bush: 1, bits: [['bloom', 260], ['leaf', 130], ['clover', 70], ['cap', 40]], big: [['bed', 14], ['moss', 3], ['ruin', 2]] },
  maze: { base: 'pave', dirt: 'grassy', bush: 0.5, bits: [['leaf', 130], ['stone', 130], ['clover', 50]], big: [['moss', 14], ['split', 5], ['inlay', 4]] },
  works: { base: 'metal', dirt: 'wood', water: 'oil', bush: 0, bits: [['bolt', 130], ['stone', 40]], big: [['gear', 7], ['rail', 2], ['grate', 6]] },
  blood: { base: 'pave', dirt: 'cobble', water: 'blood', bush: 0, bits: [['bone', 50], ['stone', 70], ['ember', 20]], big: [['rug', 4], ['inlay', 6], ['split', 5]] },
  ruin: { base: 'pave', dirt: 'grassy', water: 'cloud', bush: 0.5, bits: [['bloom', 80], ['leaf', 70], ['stone', 120], ['clover', 50]], big: [['moss', 9], ['inlay', 5], ['split', 4], ['bed', 3]] },
  deepsea: { base: 'sand', dirt: 'pave', bush: 0.35, bits: [['shell', 90], ['dew', 130], ['stone', 70]], big: [['star', 7], ['dune', 7], ['ruin', 4], ['inlay', 2]] },
  library: { base: 'wood', dirt: 'pave', water: 'ink', bush: 0, bits: [['page', 130], ['coin', 14]], big: [['rug', 7], ['ink', 5], ['pages', 6]] },
  stars: { base: 'rock', dirt: 'gravel', bush: 0, bits: [['dew', 260], ['gem', 50], ['stone', 120]], big: [['constel', 9], ['rune', 2], ['vein', 4]] },
  end: { base: 'rock', dirt: 'crack', water: 'void', bush: 0, bits: [['stone', 170], ['gem', 60], ['bone', 50]], big: [['glow', 12], ['bones', 3], ['split', 4]] },
  // 던전과 시공의 틈에서만 쓰는 것
  sunken: { base: 'pave', dirt: 'sand', bush: 0.1, bits: [['shell', 90], ['dew', 70], ['stone', 70]], big: [['moss', 6], ['inlay', 6], ['split', 4], ['star', 3]] },
  hall: { base: 'pave', dirt: 'cobble', bush: 0.05, bits: [['coin', 20], ['leaf', 40], ['stone', 50]], big: [['inlay', 8], ['rug', 3], ['split', 3]] },
  burrow: { base: 'crack', dirt: 'soil', bush: 0.25, bits: [['stone', 190], ['twig', 170], ['cap', 70]], big: [['roots', 12], ['moss', 4]] },
  clock: { base: 'pave', dirt: 'metal', bush: 0, bits: [['bolt', 90], ['coin', 20], ['stone', 50]], big: [['gear', 8], ['inlay', 4], ['split', 3]] },
  arena: { base: 'pave', dirt: 'pave', bush: 0, bits: [], big: [] },
};

/* ----- 작은 것들 ----- 점 그림. 숫자는 여섯 단계 색의 번호, x는 어두운 테두리 */
export const DOTS = {
  leaf: [['.34.', '2331', '.21.'], ['33.', '243', '.21'], ['.43', '321', '1..']],
  clover: [['.3.3.', '34343', '.2.2.'], ['.33.', '3443', '.22.']],
  cap: [['.444.', '45343', 'x333x', '.x5x.', '..4..'], ['.44.', '4533', 'x55x', '.44.']],
  twig: [['3......', '.33.3..', '..2333.', '.....22'], ['..3.3', '.333.', '32...'], ['33..', '.233', '...2']],
  bone: [['44..44', '.4554.', '44..44'], ['.55.', '5x5x', '4554', '.33.'], ['4....', '3454.', '...45']],
  flake: [['..5..', '.5.5.', '5.5.5', '.5.5.', '..5..'], ['5.5', '.5.', '5.5'], ['.5.', '555', '.5.']],
  gem: [['..5..', '.543.', '.542.', 'x432x', '.x1x.'], ['.5.', '543', '432', '.x.'], ['5.', '43', '2x']],
  ember: [['.4.', '454', '.3.'], ['4', '3'], ['44', '34']],
  dew: [['5'], ['4', '5'], ['.4.', '454', '.4.']],
  shell: [['.545.', '45454', '34543', '.x3x.'], ['.55.', '5345', '.33.'], ['554', '.43', '..2']],
  coin: [['.55.', '5444', '4443', '.33.'], ['555', '344']],
  bolt: [['.44.', '4x53', '3553', '.22.'], ['4433', '2.2.'], ['.3.', '3x4', '.3.']],
  page: [['.55555', '5x4x45', '54x4x5', '5555x.', 'x22...'], ['5554.', '5x454', '.4555', '..22.'], ['..55.', '.5x45', '5455.', 'x2...']],
  star: [['..5..', '.545.', '55455', '.545.', '5.3.5']],
  bloom: [['.f.', 'fyf', '.f.', '.s.'], ['f.f', '.y.', 'f.f'], ['ff', 'ff'], ['.ff.', 'fyyf', '.ff.', '.ss.'], ['f', 's']],
};
