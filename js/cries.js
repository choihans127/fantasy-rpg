// 몬스터의 울음소리. 모형(art)마다 목소리를 적고, 속성이 음색을, 몸집(일반, 보스, 지역 보스)이 높이와 길이를 정한다. 재료는 js/voices.js
// 같은 몬스터는 늘 같은 높이로 운다. 언제 얼마나 자주 나는지는 js/sound.js의 CRY
import { MONSTERS, REGIONS, REGION_EL, DUNGEONS } from './data.js';
import { words } from './voices.js';
export const CRIES = {
  /* 물컹한 것 */ slime: 'squish', jelly: 'squish^1.35:1.1 hum*0.4^1.3', egg: 'squish*0.6^1.5:0.6',
  /* 버섯과 풀, 나무 */ mush: 'spore squish*0.4^1.2', plant: 'bite@0.06^0.9 leaf*0.5:0.5', treant: 'creak^0.75:0.6 moan*0.6^0.8',
  /* 벌레와 게 */ spider: 'chitter skitter*0.4:0.6', scorpion: 'chitter*0.8^0.8 bite@0.12*0.6^1.3', beetle: 'wings', crab: 'chitter*0.8^0.6:0.8 trap*0.5^1.2 trap@0.13*0.4^1.35',
  /* 나는 것 */ bat: 'screech*0.6^1.25:0.45 flock*0.6:0.4', bird: 'screech*0.25^0.85:0.6 hissing*0.6^0.8:0.6 flap*0.4^1.3:0.5',
  /* 짐승 */ boar: 'snort', wolf: 'growl^1.15:0.6 bite@0.2*0.6', minotaur: 'snort*0.6^0.7 roar^1.1:0.5',
  /* 말하는 것 */ goblin: 'cackle', imp: 'cackle^1.35:0.8 hissing*0.3^1.2:0.6', lizard: 'hissing*0.8:0.7 growl^1.1:0.6', ogre: 'grunt^0.8:1.25',
  /* 죽은 것 */ skel: 'rattle moan*0.35^1.15:0.8', ghost: 'ghost*0.8^0.9:0.5 whisper*0.4:0.8', mummy: 'moan cloth*0.3:0.6', lich: 'whisper moan*0.5^0.85:0.8',
  /* 돌과 쇠 */ golem: 'grind^0.9:0.55 slab@0.2*0.7', gargoyle: 'grind^1.3:0.5 growl*0.7^0.8:0.7', knight: 'shield*0.5^1.2:0.35 moan*0.7^0.8:0.8', clockwork: 'tick*0.8:0.6 trap@0.24*0.7^0.8', shard: 'freeze:0.7 hum*0.6^1.4:0.8',
  /* 떠도는 기운 */ wisp: 'hum', eyeball: 'hum*0.8^0.6 squish*0.6^0.8', seraph: 'choir*0.5^0.75:0.4 whisper*0.6^0.9',
  /* 용과 뱀 */ drake: 'dragon^1.45:0.38 hissing*0.3', serpent: 'hissing^0.9 rattle*0.3^1.6:0.8',
  /* 121레벨부터 */ buffalo: 'snort^0.75:1.1 grunt*0.4^0.7', hound: 'growl^0.95:0.5 bite@0.18*0.6^0.9 crackle*0.4:0.4', stag: 'snort*0.6^1.5:0.6 petal*0.3:0.5', rhino: 'snort^0.65:1.2 rock*0.3:0.4', bear: 'roar^0.9:0.6 freeze*0.25:0.5', griffin: 'screech*0.3^0.75:0.6 flap*0.5^0.9:0.5', firebird: 'screech*0.25^1.05:0.6 flap*0.4:0.5 crackle*0.35:0.5', moth: 'wings*0.7^1.4:0.7 flap*0.3^1.5:0.4', mantis: 'chitter^1.2:0.7 trap*0.5^1.5', tortoise: 'grind*0.7^1.1:0.5 grunt*0.5^0.75:0.8', chalice: 'trap*0.6^0.9 cackle*0.7^0.7:0.8 squish*0.3', puffer: 'squish^0.8 hissing*0.5^0.7:0.6',
  /* 보스만의 모습 */ frost: 'grunt^0.95 freeze*0.5:0.8', dial: 'tick:0.7 grind*0.6^0.8:0.7',
  /* 하늘성 */ skykeeper: 'shield*0.6^0.8:0.5 grind*0.5^0.9:0.5', stareater: 'roar^0.8:0.7 void*0.4:0.6', halfpriest: 'whisper choir*0.35^0.7:0.5', gemwitch: 'cackle^0.95 freeze*0.5:0.7', bellringer: 'moan^0.8 toll*0.4^0.7', sunqueen: 'choir*0.5^0.65:0.5 crackle*0.6:0.6 whisper*0.5',
  /* 겨울이 잠든 강과 잠들지 않는 분화구 */ snowtusk: 'snort*0.5^0.6 roar*0.9^0.7:0.9 rock*0.3:0.4', icejaw: 'growl^0.75:0.8 wave*0.5^0.9:0.4 bite@0.2*0.7^0.8', chaincrone: 'cackle^0.9 trap@0.18*0.4^1.3 whisper*0.4:0.7', winterowl: 'hum*0.6^0.55:0.8 screech@0.15*0.5^0.7:0.7 flap*0.5^0.8:0.6',
  ironcook: 'grunt^0.7:1.3 slab@0.22*0.6^1.2 crackle*0.4:0.5', embernewt: 'hissing*0.8^0.9:0.7 squish*0.4^0.8 crackle*0.5:0.5', twinrock: 'grunt^0.75:1.1 grind@0.12*0.6^0.9:0.6', chimneytoad: 'grunt*0.9^0.55:0.9 squish*0.5^0.6 crackle*0.5:0.6', craterheart: 'roar^0.62:1.2 grind*0.6^0.7:0.9 crackle*0.6:0.9',
};
const TONE = { fire: 'crackle*0.35:0.4', ice: 'freeze*0.35:0.6', water: 'wave*0.3^1.3:0.24', wind: 'gust*0.35^1.2', earth: 'rock*0.25:0.5', light: 'petal*0.35:0.7', dark: 'void*0.3:0.6' };   // 속성의 음색. 작게 깔린다(물방울처럼 통통 튀는 것은 쓰지 않는다)
const BODY = [[1, 1], [0.8, 1.5], [0.66, 2]];   // 일반, 보스, 지역 보스의 [높이, 길이]
const EL = {}; for (const r of REGIONS) for (const k of [...r.mons, r.more]) EL[k] ||= REGION_EL[r.name]; for (const d of DUNGEONS) for (const k of d.mons) EL[k] ||= REGION_EL[d.id] || (TONE[d.id] ? d.id : '');
const made = new Map(), two = (n) => +n.toFixed(2);
// 그 몬스터의 울음을 적은 글. m: { kind, art, boss }
export function cryOf(m) {
  const id = m.kind + m.art + m.boss; if (made.has(id)) return made.get(id);
  const K = MONSTERS[m.kind], base = CRIES[m.art] || CRIES[K?.art]; if (!base) return '';
  let h = 7; for (const ch of m.kind) h = (h * 31 + ch.charCodeAt(0)) >>> 0;
  const [p, l] = BODY[m.boss || 0], P = p * (0.91 + (h % 19) / 100) * (K?.hp || 1) ** -0.25, tone = TONE[m.def2?.fire ? 'fire' : K?.chill ? 'ice' : EL[m.kind]];
  const text = words(base + (tone ? ' ' + tone : '')).map(w => `${w.k}@${two(w.t * l)}*${w.v}^${two(w.p * P)}:${two(w.l * l)}`).join(' '); made.set(id, text); return text;
}
