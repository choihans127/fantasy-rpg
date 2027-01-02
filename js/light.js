// 빛과 분위기(견본): 다 그린 전투 화면 한 장을 그래픽카드(WebGL)로 넘겨 빛, 빛 번짐, 물결, 안개, 색감을 입힌다. light.html에서만 쓰고 게임은 불러오지 않는다.
// 지금 화면(#cv)은 그대로 그려져 바로 아래에 있다. 이 캔버스를 숨기거나 잃으면 지금 화면이 그대로 보인다.
// 빛의 재료는 두 가지다: 효과 판(js/dots.js의 tap)에 찍힌 색과 화면의 밝은 점. 그래서 스킬마다 따로 적지 않아도 불은 붉게, 얼음은 푸르게 둘레를 밝힌다.
// 땅의 그림을 따로 넘겨 화면과 견주면 그 점이 땅인지 몸인지 알 수 있다: 물결은 땅에만, 몸에는 빛이 오는 쪽 테두리가 밝아진다
import { G } from './game.js';
import { veil } from './render.js';
import { tap } from './dots.js';
import { lend } from './clock.js';
import { iso, TW, TH } from './world.js';
import { Q, CLIFF } from './ground.js';

export const set = { on: true, split: 0, deep: 0 };   // split: 0이면 전체, 0~1이면 그 오른쪽만. deep: 0 은은하게, 1 짙게
export const info = { gpu: 0, why: '' };
// 분위기: amb 그늘의 색, lamp 내 캐릭터 둘레의 빛, fog 안개의 색과 양
const MOOD = [{ amb: [0.66, 0.71, 0.86], lamp: [0.5, 0.42, 0.28], fog: [0.5, 0.66, 1, 0.13], grow: 0.9 }, { amb: [0.42, 0.47, 0.66], lamp: [0.78, 0.64, 0.42], fog: [0.42, 0.58, 1, 0.17], grow: 1.2 }];
const GLOW = { 5: [0.25, 0.75, 0.62, 30], 6: [0.4, 0.42, 0.8, 20] }, MAX = 20, FLY = 26;   // 스스로 빛나는 장식(버섯, 꽃): 색과 퍼지는 거리

const HEAD = '#version 300 es\nprecision highp float; in vec2 v; out vec4 o; uniform vec2 px, size;';
const VERT = '#version 300 es\nout vec2 v; uniform float flip; void main() { vec2 p = vec2((gl_VertexID << 1) & 2, gl_VertexID & 2); v = p; gl_Position = vec4(p.x * 2. - 1., (p.y * 2. - 1.) * flip, 0, 1); }';
const DOT = ['#version 300 es\nin vec4 a; out float k; uniform vec2 size; uniform float flip, big; void main() { k = a.w; gl_PointSize = big; vec2 p = a.xy / size * 2. - 1.; gl_Position = vec4(p.x, p.y * flip, 0, 1); }', '#version 300 es\nprecision highp float; in float k; out vec4 o; uniform float hard; void main() { float d = length(gl_PointCoord - .5) * 2.; o = vec4(vec3(.72, 1., .6) * k * (hard > .5 ? 1. : max(0., 1. - d)), 0); }'];
// 빛나는 것만 모은다: 효과 판의 색(밝을수록 더)과 화면에서 아주 밝고 짙은 색
const PICK = HEAD + `uniform sampler2D scene, em; void main() { vec3 s = vec3(0), e = vec3(0);
  for (int i = 0; i < 4; i++) { vec2 q = v + (vec2(i & 1, i >> 1) - .5) * px; vec3 c = texture(scene, q).rgb; float m = max(c.r, max(c.g, c.b)), n = min(c.r, min(c.g, c.b)); s += c * smoothstep(.78, 1., m) * (.25 + .75 * (m - n)); vec3 f = texture(em, q).rgb; e += f * smoothstep(.25, .9, max(f.r, max(f.g, f.b))); }
  o = vec4(s * .16 + e * .25, 1); }`;
const BLUR = HEAD + 'uniform sampler2D a; uniform vec2 dir; void main() { vec3 c = texture(a, v).rgb * .2270270; for (int i = 0; i < 2; i++) { float d = i == 0 ? 1.3846154 : 3.2307692, w = i == 0 ? .3162162 : .0702703; c += (texture(a, v + dir * d).rgb + texture(a, v - dir * d).rgb) * w; } o = vec4(c, 1); }';
// 화면의 자리마다 닿는 빛을 더한다. 바닥에 누운 원이라 세로가 더 빨리 어두워진다
const LAMP = HEAD + `uniform sampler2D near, far, wide; uniform vec4 at[${MAX}], col[${MAX}]; uniform int n; void main() { vec2 p = v * size; vec3 c = texture(near, v).rgb * .8 + texture(far, v).rgb * 2.4 + texture(wide, v).rgb * 5.; c = max(vec3(0), mix(vec3(dot(c, vec3(.33))), c, 2.1)) * 1.45; c.g *= c.r > c.b ? .74 : 1.; c /= 1. + max(c.r, max(c.g, c.b)) * .35;   // 가운데의 흰 빛에 묻히지 않게 색을 살린다
  for (int i = 0; i < n; i++) { vec2 d = p - at[i].xy; d.y *= 1.5; float k = max(0., 1. - length(d) / at[i].z); c += col[i].rgb * k * k * (3. - 2. * k); } o = vec4(c * .5, 1); }`;
const LAST = HEAD + `uniform sampler2D scene, ground, wet, glow, lamp, noise; uniform vec2 org, cam, gsize; uniform vec3 amb; uniform vec4 fog; uniform float t, dim, split, grow, sea;
  float lum(vec3 c) { return dot(c, vec3(.3, .55, .15)); }
  vec3 floorAt(vec2 p) { return texelFetch(ground, ivec2((p - org) * ${Q}.), 0).rgb; }
  bool bare(vec2 p) { vec2 g = (p - org) * ${Q}.; if (g.x < 0. || g.y < 0. || g.x >= gsize.x || g.y >= gsize.y) return false; vec3 a = mix(floorAt(p), vec3(.031, .024, .059), dim), b = texelFetch(scene, ivec2(p / size * vec2(textureSize(scene, 0))), 0).rgb; return all(lessThan(abs(a - b), vec3(.014))); }
  void main() {
    vec2 p = v * size, w = p + cam; vec3 raw = texture(scene, v).rgb; if (v.x < split) { o = vec4(raw, 1); return; }
    vec3 L = texture(lamp, v).rgb * 2., c = raw; vec2 e = vec2(3.) / size;
    vec2 to = vec2(lum(texture(lamp, v + vec2(e.x, 0)).rgb - texture(lamp, v - vec2(e.x, 0)).rgb), lum(texture(lamp, v + vec2(0, e.y)).rgb - texture(lamp, v - vec2(0, e.y)).rgb)); float pull = length(to); to = pull > 1e-4 ? to / pull : vec2(0); pull = min(1., pull * 14.);
    float hot = clamp((L.r - L.b * 1.2) * .9 - .25, 0., 1.);   // 뜨거운 곳의 아지랑이
    if (hot > 0.) { float h = texture(noise, vec2(w.x * .02, w.y * .03 + t * .7)).r - .5; c = texture(scene, v + vec2(h * hot * 2.4, 0) / size).rgb; }
    bool land = bare(p); vec3 add = vec3(0);
    if (land) {
      vec2 g = (p - org) * ${Q}. / gsize; float deep = sea > 0. ? texture(wet, g).r : 0.;
      if (deep > .3) {   // 물: 물결대로 바닥 그림이 흔들리고, 둘레의 빛이 길게 비친다
        vec2 z = floor(w * 2.) / 2.; float a = texture(noise, vec2(z.x * .0045 + t * .009, z.y * .013 - t * .012)).r, b = texture(noise, vec2(z.x * .0062 - t * .011, z.y * .017 + t * .008)).g, q = a + b - 1.;
        vec2 s = p + vec2(q * 7., q * 2.5) * smoothstep(.3, 1., deep); if (texture(wet, (s - org) * ${Q}. / gsize).r > .3) c = mix(floorAt(s), vec3(.031, .024, .059), dim);
        float crest = smoothstep(.06, .13, abs(fract((a + b) * 3.2) - .5) < .07 ? .2 : 0.) * smoothstep(.5, 1., deep); vec3 mirror = texture(lamp, v + vec2(q * .03, -.07)).rgb + texture(lamp, v + vec2(-q * .04, -.16)).rgb * .7;
        add += mirror * (.35 + .9 * crest) + vec3(.30, .42, .62) * crest * (.25 + .3 * lum(amb));
      } else if (pull > 0.) { vec2 k = to * .75; c *= 1. + clamp((lum(floorAt(p)) - lum(floorAt(p + k))) * 2.4, -.3, .3) * pull; }   // 돌과 풀의 높낮이가 빛 쪽으로 살아난다
    } else if (pull > .02) { float r = bare(p + to * .8) ? 1. : bare(p + to * 1.6) ? .45 : 0.; add += L * r * pull * .55; }   // 몸의 빛이 오는 쪽 테두리
    vec3 halo = texture(glow, v).rgb, m = amb * (land ? 1. : 1.14) + L * .95; m = m / (1. + max(vec3(0), m - 1.) * (land ? .5 : .8));   // 밝은 곳이 하얗게 날아가지 않게 눌러 준다
    float self = smoothstep(.1, .42, lum(halo)) * smoothstep(.3, .6, max(c.r, max(c.g, c.b))); vec3 lit = c * mix(m, vec3(1), self) + add * (c * .5 + .5) + L * mix(lum(c), .25, .3) * .34 * (1. - self) * (1. - max(c.r, max(c.g, c.b)));   // 빛나는 것 자체는 제 색 그대로 둔다
    halo *= .36 * grow; lit += halo * (1. - min(lit, 1.)) * (1. - self * .8);
    float f = texture(noise, vec2(w.x * .0042 + t * .008, w.y * .0095 + t * .003)).b * .65 + texture(noise, vec2(w.x * .0085 - t * .011, w.y * .019)).a * .35; f = smoothstep(.4, .78, f) * fog.a * (1. + .7 * smoothstep(.55, 0., v.y)); lit = mix(lit, fog.rgb * (amb * .8 + L * .7), f);
    float ray = texture(noise, vec2((w.x * .9 + w.y * .62) * .0062 + t * .002, .37)).r * texture(noise, vec2((w.x * .9 + w.y * .62) * .019 - t * .003, .71)).g; lit += vec3(.34, .46, .78) * smoothstep(.26, .62, ray) * .15 * (1. - v.y * .75) * (.5 + lum(amb));   // 나뭇잎 사이로 드는 달빛
    lit = mix(lit, lit * lit * (3. - 2. * min(lit, 1.)), .22); vec2 d = v - .5; lit *= 1. - dot(d, d) * .55;
    lit += (fract(sin(dot(gl_FragCoord.xy, vec2(12.9898, 78.233))) * 43758.5453) - .5) / 255.;
    o = vec4(lit, 1); if (split > 0. && abs(v.x - split) * size.x < .5) o = vec4(1, .95, .8, 1); }`;

let gl = null, cv = null, el = null, P = {}, T = {}, sized = '', world = null, img = null, mask = null, em = null, ex = null, flies = null, buf = null, clockExt = null, asked = null, half = false;
const SCALE = 1;   // 효과의 색을 모으는 판: 게임 한 칸에 점 하나
function program(vs, fs) { const p = gl.createProgram(); for (const [k, s] of [[gl.VERTEX_SHADER, vs], [gl.FRAGMENT_SHADER, fs]]) { const h = gl.createShader(k); gl.shaderSource(h, s); gl.compileShader(h); gl.attachShader(p, h); if (!gl.getShaderParameter(h, gl.COMPILE_STATUS) && !gl.isContextLost()) throw new Error(gl.getShaderInfoLog(h)); } gl.linkProgram(p); const u = {}; if (!gl.isContextLost()) for (let i = gl.getProgramParameter(p, gl.ACTIVE_UNIFORMS); i--;) { const n = gl.getActiveUniform(p, i).name; u[n.replace('[0]', '')] = gl.getUniformLocation(p, n); } return { p, u }; }
function tex(smooth, wrap) { const t = gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D, t); const f = smooth ? gl.LINEAR : gl.NEAREST, w = wrap ? gl.REPEAT : gl.CLAMP_TO_EDGE; gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, f); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, f); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, w); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, w); return t; }
function board(w, h) { const t = tex(true); w = Math.max(1, Math.round(w)); h = Math.max(1, Math.round(h)); gl.texImage2D(gl.TEXTURE_2D, 0, half ? gl.RGBA16F : gl.RGBA8, w, h, 0, gl.RGBA, half ? gl.HALF_FLOAT : gl.UNSIGNED_BYTE, null); const f = gl.createFramebuffer(); gl.bindFramebuffer(gl.FRAMEBUFFER, f); gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, t, 0); return { t, f, w, h }; }
// 이어 붙여도 티 나지 않는 얼룩 네 겹
function noise() {
  const S = 128, d = new Uint8Array(S * S * 4); let s = 77; const r = () => (s = (s * 16807) % 2147483647) / 2147483647;
  for (let c = 0; c < 4; c++) { const a = new Float32Array(S * S); let sum = 0; for (const [n, k] of [[8, 1], [16, 0.5], [32, 0.25]]) { const g = Float32Array.from({ length: n * n }, r), z = S / n; sum += k; for (let y = 0; y < S; y++) for (let x = 0; x < S; x++) { const i = x / z | 0, j = y / z | 0, e = (t) => t * t * (3 - 2 * t), u = e(x / z - i), v = e(y / z - j), I = (i + 1) % n, J = (j + 1) % n; a[y * S + x] += k * ((g[j * n + i] * (1 - u) + g[j * n + I] * u) * (1 - v) + (g[J * n + i] * (1 - u) + g[J * n + I] * u) * v); } } for (let i = 0; i < a.length; i++) d[i * 4 + c] = Math.max(0, Math.min(255, ((a[i] / sum - 0.5) * 1.7 + 0.5) * 255)); }
  const t = tex(true, true); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA8, S, S, 0, gl.RGBA, gl.UNSIGNED_BYTE, d); return t;
}
function open() {
  gl = cv.getContext('webgl2', { alpha: false, antialias: false, depth: false, stencil: false, powerPreference: 'high-performance' }); if (!gl) { info.why = '이 브라우저는 WebGL2를 쓸 수 없습니다'; return; }
  half = !!gl.getExtension('EXT_color_buffer_float') || !!gl.getExtension('EXT_color_buffer_half_float'); clockExt = gl.getExtension('EXT_disjoint_timer_query_webgl2'); asked = null;
  P = { pick: program(VERT, PICK), blur: program(VERT, BLUR), lamp: program(VERT, LAMP), last: program(VERT, LAST), dot: program(...DOT) };
  T = { scene: tex(true), em: tex(true), ground: tex(false), wet: tex(true), noise: noise() }; buf = gl.createBuffer(); sized = ''; world = img = null; gl.disable(gl.BLEND); gl.pixelStorei(gl.UNPACK_ALIGNMENT, 1);
}
// 물이 있는 자리. 바닥을 칠하는 것과 같은 계산(js/ground.js)을 워커에서 한 번 더 해서 물의 점만 받는다
function seaOf(w) {
  const me = mask = { w, d: null }; try {
    const src = `import { groundPixels } from ${JSON.stringify(new URL('./ground.js', import.meta.url).href)}; onmessage = ({ data: [w, N, TW, TH, s] }) => { const { W, H, type } = groundPixels(w, N, TW, TH, () => (s = (s * 16807) % 2147483647) / 2147483647), A = W >> 1, B = H >> 1, d = new Uint8Array(A * B); for (let y = 8; y < B; y++) for (let x = 0; x < A; x++) { let k = 1; for (let j = 0; j < 8 && k; j++) if (type[(y - j) * 2 * W + x * 2] !== 4) k = 0; d[y * A + x] = k * 255; } postMessage([A, B, d], [d.buffer]); };`;
    const k = new Worker(URL.createObjectURL(new Blob([src], { type: 'text/javascript' })), { type: 'module' }); k.onmessage = (e) => { k.terminate(); me.d = e.data; me.fresh = true; }; k.onerror = () => k.terminate(); k.postMessage([{ region: w.region, tiles: w.tiles, objs: w.objs }, w.n, TW, TH, w.dice]);
  } catch { /* 물결만 빠진다 */ }
}
const use = (q) => { gl.useProgram(q.p); return q.u; }, give = (u, name, i, t) => { if (!u[name]) return; gl.activeTexture(gl.TEXTURE0 + i); gl.bindTexture(gl.TEXTURE_2D, t); gl.uniform1i(u[name], i); };
const into = (b, W, H, u) => { gl.bindFramebuffer(gl.FRAMEBUFFER, b ? b.f : null); gl.viewport(0, 0, b ? b.w : cv.width, b ? b.h : cv.height); if (u.flip) gl.uniform1f(u.flip, b ? 1 : -1); if (u.size) gl.uniform2f(u.size, W, H); };
function blur(a, b, W, H) { const u = use(P.blur); for (const [s, d, x, y] of [[a, b, 1 / a.w, 0], [b, a, 0, 1 / a.h]]) { into(d, W, H, u); give(u, 'a', 0, s.t); gl.uniform2f(u.dir, x, y); gl.drawArrays(gl.TRIANGLES, 0, 3); } }
function copy(a, b, W, H) { const u = use(P.blur); into(b, W, H, u); give(u, 'a', 0, a.t); gl.uniform2f(u.dir, 0.5 / a.w, 0.5 / a.h); gl.drawArrays(gl.TRIANGLES, 0, 3); }
// 반딧불이: 맵의 자리에 붙어 느리게 떠돌며 깜박인다
function swarm(w, W, H, camX, camY) {
  if (flies?.w !== w) flies = { w, l: Array.from({ length: 260 }, () => { const c = w.free[Math.random() * w.free.length | 0]; return [c % w.n + Math.random(), (c / w.n | 0) + Math.random(), Math.random() * 99]; }) };
  const d = []; for (const [x, y, q] of flies.l) { const t = G.time + q, [a, b] = iso(x + Math.sin(t * 0.31) * 0.9, y + Math.cos(t * 0.23 + q) * 0.9), X = a - camX + W / 2, Y = b - camY + H / 2 - 12 - Math.sin(t * 0.7) * 6; if (X < 0 || Y < 0 || X > W || Y > H || d.length >= FLY * 4) continue; d.push(Math.round(X * 2) / 2 + 0.25, Math.round(Y * 2) / 2 + 0.25, 0, Math.max(0, Math.sin(t * 1.3 + q)) ** 2); }
  gl.bindBuffer(gl.ARRAY_BUFFER, buf); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(d), gl.DYNAMIC_DRAW); return d.length / 4;
}
function sparks(n, b, W, H, big, hard) { if (!n) return; const u = use(P.dot); into(b, W, H, u); gl.uniform1f(u.big, big); gl.uniform1f(u.hard, hard); gl.bindBuffer(gl.ARRAY_BUFFER, buf); gl.enableVertexAttribArray(0); gl.bindAttribLocation(P.dot.p, 0, 'a'); gl.vertexAttribPointer(gl.getAttribLocation(P.dot.p, 'a'), 4, gl.FLOAT, false, 0, 0); gl.enable(gl.BLEND); gl.blendFunc(gl.ONE, gl.ONE); gl.drawArrays(gl.POINTS, 0, n); gl.disable(gl.BLEND); }

function after({ cv: from, W, H, F, SC, camX, camY, dark }) {
  const on = set.on && gl && !gl.isContextLost(); if (el.hidden === on) el.hidden = !on; if (!on) return;
  if (clockExt && asked && gl.getQueryParameter(asked, gl.QUERY_RESULT_AVAILABLE)) { if (!gl.getParameter(clockExt.GPU_DISJOINT_EXT)) info.gpu += (gl.getQueryParameter(asked, gl.QUERY_RESULT) / 1e6 - info.gpu) * 0.1; gl.deleteQuery(asked); asked = null; }
  const ask = clockExt && !asked; if (ask) { asked = gl.createQuery(); gl.beginQuery(clockExt.TIME_ELAPSED_EXT, asked); }
  const w = G.world, key = W + 'x' + H;
  if (sized !== key) { sized = key; cv.width = from.width; cv.height = from.height; el.style.width = W * SC + 'px'; el.style.height = H * SC + 'px'; for (const k of ['a', 'a2', 'b', 'b2', 'c', 'c2', 'lamp']) if (T[k]) { gl.deleteTexture(T[k].t); gl.deleteFramebuffer(T[k].f); } T.a = board(W / 2, H / 2); T.a2 = board(W / 2, H / 2); T.b = board(W / 8, H / 8); T.b2 = board(W / 8, H / 8); T.c = board(W / 16, H / 16); T.c2 = board(W / 16, H / 16); T.lamp = board(W / 2, H / 2); em.width = W * SCALE; em.height = H * SCALE; ex.fillStyle = '#000'; ex.fillRect(0, 0, em.width, em.height); }
  const load = (t, src) => { gl.activeTexture(gl.TEXTURE0); gl.bindTexture(gl.TEXTURE_2D, t); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, src); };
  const full = w.img?.width === w.n * TW * Q; if (full && img !== w.img) { img = w.img; load(T.ground, img); } if (world !== w) { world = w; seaOf(w); } if (mask?.fresh && mask.w === w) { mask.fresh = false; gl.activeTexture(gl.TEXTURE0); gl.bindTexture(gl.TEXTURE_2D, T.wet); gl.texImage2D(gl.TEXTURE_2D, 0, gl.R8, mask.d[0], mask.d[1], 0, gl.RED, gl.UNSIGNED_BYTE, mask.d[2]); mask.up = gl; }
  load(T.scene, from); load(T.em, em); ex.globalCompositeOperation = 'source-over'; ex.fillStyle = '#000'; ex.fillRect(0, 0, em.width, em.height);
  const M = MOOD[set.deep], n = swarm(w, W, H, camX, camY);
  { const u = use(P.pick); into(T.a, W, H, u); give(u, 'scene', 0, T.scene); give(u, 'em', 1, T.em); gl.uniform2f(u.px, 1 / T.a.w, 1 / T.a.h); gl.drawArrays(gl.TRIANGLES, 0, 3); sparks(n, T.a, W, H, 5, 0); }
  blur(T.a, T.a2, W, H); copy(T.a, T.b, W, H); blur(T.b, T.b2, W, H); copy(T.b, T.c, W, H); blur(T.c, T.c2, W, H); blur(T.c, T.c2, W, H);
  { const at = [], col = [], lamp = (x, y, z, r, c) => { if (at.length >= MAX * 4) return; const [a, b] = iso(x, y), X = a - camX + W / 2, Y = b - camY + H / 2 - z; if (X < -r || X > W + r || Y < -r || Y > H + r) return; at.push(X, Y, r, 0); col.push(...c, 0); };
    if (!G.hero.dead) lamp(G.hero.x, G.hero.y, 8, 84, M.lamp.map(c => c * (1 + 0.04 * Math.sin(G.time * 5)))); for (const o of w.objs) { const g = GLOW[o.v]; if (g && o.k === 'deco') { const k = 0.85 + 0.15 * Math.sin(G.time * 1.6 + o.x * 9); lamp(o.x, o.y, 4, g[3], [g[0] * k * M.grow, g[1] * k * M.grow, g[2] * k * M.grow]); } }
    const u = use(P.lamp); into(T.lamp, W, H, u); give(u, 'near', 0, T.a.t); give(u, 'far', 1, T.b.t); give(u, 'wide', 2, T.c.t); gl.uniform1i(u.n, at.length / 4); if (at.length) { gl.uniform4fv(u.at, at); gl.uniform4fv(u.col, col); } gl.drawArrays(gl.TRIANGLES, 0, 3); }
  const u = use(P.last); into(null, W, H, u); ['scene', 'ground', 'wet', 'glow', 'lamp', 'noise'].forEach((k, i) => give(u, k, i, k === 'glow' ? T.a.t : k === 'lamp' ? T.lamp.t : T[k]));
  gl.uniform2f(u.org, Math.round(W / 2 - camX - w.n * TW / 2), Math.round(H * 0.5 - camY)); gl.uniform2f(u.cam, Math.round(camX) + 4096, Math.round(camY)); gl.uniform2f(u.gsize, full ? w.n * TW * Q : 0, w.n * TH * Q + CLIFF); gl.uniform3fv(u.amb, M.amb); gl.uniform4fv(u.fog, M.fog); gl.uniform1f(u.t, G.time % 3600); gl.uniform1f(u.dim, dark || 0); gl.uniform1f(u.split, set.split); gl.uniform1f(u.grow, M.grow); gl.uniform1f(u.sea, mask?.w === w && mask.d && !mask.fresh ? 1 : 0); gl.drawArrays(gl.TRIANGLES, 0, 3);
  if (!set.split) sparks(n, null, W, H, F / 2, 1); if (ask) gl.endQuery(clockExt.TIME_ELAPSED_EXT);
}
// 그래픽 메모리를 잃으면 되살리지 않고(preventDefault를 부르지 않고) 새 캔버스로 다시 연다. 워커 박자로 넘겨준(lend) WebGL 캔버스를 브라우저가 되살리게 두면 크롬의 탭이 통째로 죽는다. 그동안은 아래의 지금 화면이 보인다
function start(canvas) {
  el = canvas; cv = lend(canvas); cv.addEventListener('webglcontextlost', () => { el.hidden = true; setTimeout(again, 1500); }); open();
}
function again() { if (document.hidden) return void setTimeout(again, 1500); const c = el.cloneNode(); c.hidden = true; el.replaceWith(c); start(c); }
export function initLight(canvas) {
  em = new OffscreenCanvas(1, 1); ex = em.getContext('2d'); ex.imageSmoothingEnabled = true; start(canvas);
  tap.to = (c, src, l, t, w, h, x, y, q) => { if (!set.on) return; const m = c.getTransform?.(), k = m.a || 1; ex.globalAlpha = 1; ex.drawImage(src, l, t, w, h, (m.e / k + x) * SCALE, (m.f / k + y) * SCALE, w / q * SCALE, h / q * SCALE); };
  veil.on = after;
}
