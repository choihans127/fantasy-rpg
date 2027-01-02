"""여덟 장면으로 받은 스킬 그림을 게임의 자료로 바꾼다. 나누고 줄이는 것은 fromquad.py의 quad가 하고, 여기에는 자리만 적는다. 움직임은 js/fine/knight.js와 berserker.js
python3 tools/sprites/fromeight.py 그림폴더 이름 [--look 폴더]   큰 스킬은 4칸×2줄(1344×756), 두 스킬을 담은 것은 4칸×4줄(1024×1024)이고 half가 위(0)와 아래(1)를 고른다
크기는 전직 차수를 따른다: top은 떠 있을 때까지 친 가장 높은 곳(화면 위로 잘리지 않게 92칸 안), tall은 바닥의 한가운데에서 꼭대기까지의 그림 속 높이, H는 게임에서 설 높이(칸, TIER), r은 맞는 범위. 선 것 하나가 가운데에 있으면(body) 바닥만 범위에 맞춰 더 넓힌다(gz)"""
import fromquad as Q
from fromquad import np, nd, Image, keep, hot, gilt
F = Q.F
TIER = dict(first=34, t1=42, t2=50, t3=60, t4=68, t5=76, t6=84, t7=92, rune=84, buff=60)
CELL = 22.7   # 범위 1이 게임 화면에서 차지하는 칸
glow = lambda x: x.max(-1) > 225
blue = lambda x: (x[..., 2] > 190) & (x[..., 2] > x[..., 0] * 1.15)
warm = lambda x: (x[..., 0] > 205) & (x[..., 0] > x[..., 2] * 1.45)
def star(D):   # 이 그림들의 오른쪽 아래에 찍힌 별의 짙기: 검은 바탕에 찍힌 것에서 잰다
    z = np.min([np.array(Image.open(f'{D}/{n}.png').convert('RGB')).astype(float).min(2)[872:936, 872:936] for n in (STARS[F.A[1]] if F.A[1] in STARS else (11, 12, 16, 17, 18))], 0); z = nd.gaussian_filter(z, .4); Q.STAR['m'] = np.where(z > 5, z, 0)[..., None] / 255.
ring = lambda m, ax, ay, rx, ry: np.hypot((np.arange(m.shape[1]) - ax) / rx, (np.arange(m.shape[0])[:, None] - ay) / ry)
# 장면을 다듬는 것들. 차례로 이어 쓴다(each의 tidy)
def defog(th=150, g=18):   # 빛 둘레에 남은 어둡고 짙은 번짐을 바깥에서부터 걷는다. 돌과 쇠는 색이 옅어 남는다
    def f(p, m, ax, ay): l = p.max(2); s = (l - p.min(2)) / np.maximum(l, 1); soft = m & (l < th) & (s > .5) & (nd.gaussian_gradient_magnitude(nd.gaussian_filter(l, .8), 1) < g); lab, n = nd.label(soft | ~m); big = np.unique(lab[~m]); return p, keep(m & ~np.isin(lab, big[big > 0]), 10)
    return f
def clipped(rx, ry, dim=95):   # 칸 전체에 깔린 땅: 타원 밖의 바닥과, 뒤쪽의 어두운 흙을 지운다
    def f(p, m, ax, ay):
        Y, X = np.mgrid[:m.shape[0], :m.shape[1]]; a = np.arctan2(Y - ay, X - ax); q = np.hypot((X - ax) / rx, (Y - ay) / ry) * (1 + .03 * np.sin(a * 23) + .03 * np.sin(a * 37 + 1)); return p, keep(m & ((q < 1) | (Y < ay - 6) & (p.max(2) > dim)), 8)
    return f
def filled(rx, ry): return lambda p, m, ax, ay: (p, m | (ring(m, ax, ay, rx, ry) < 1))   # 바닥 원판 안의 어두운 곳은 구멍이 아니다
def norim(rx, ry, dim=125):   # 걷어 낸 단색 원판의 테두리와 그림자의 윤곽
    def f(p, m, ax, ay): q = ring(m, ax, ay, rx, ry); l = p.max(2); return p, keep(m & ~((abs(q - 1) < .09) & (l < dim)) & ~((q < .5) & (l < 75)), 9)
    return f
def turned(poly, mid=-14, dy=27):   # 가운데에 선 것의 밑동을 바닥 그림에서 지우고 앞쪽의 땅으로 메운다: 뒤쪽은 앞을 반 바퀴 돌려서, 발치는 조금 앞의 땅으로. 바닥을 선 것보다 크게 넓힐 때 쓴다
    def f(p, m, ax, ay):
        h, w = m.shape; Y, X = np.mgrid[:h, :w]; z = Q.area([(x - 3, y - 3) for x, y in poly], h, w); back = Y < ay + mid; u = np.clip(np.where(back, 2 * ax - X, X), 0, w - 1).astype(int); v = np.clip(np.where(back, 2 * ay - Y, Y + dy), 0, h - 1).astype(int); return np.where(z[..., None], p[v, u], p), np.where(z, m[v, u], m)
    return f
def tail(rx, ry, a0=-16, a1=62):   # 왼쪽에서 뚝 끊긴 빛의 띠: 그 자리부터 천천히 밝아지게 한다
    def f(p, m, ax, ay): y, x = np.mgrid[:m.shape[0], :m.shape[1]]; a = np.degrees(np.arctan2((y - ay) / ry, (ax - x) / rx)); u = np.clip((a - a0) / (a1 - a0), 0, 1); u[a < a0] = 1; q = p.astype(float); dark = np.minimum(q, np.array([52, 40, 30])); return (dark + (q - dark) * (u ** 1.5)[..., None]).astype(p.dtype), m
    return f
def disc(x, y, rx, ry): return lambda p, m, ax, ay: (p, m | (ring(m, x - 3, y - 3, rx, ry) < 1))   # 떠 있는 둥근 것(하늘, 보호막) 안의 어두운 곳
def within(*poly): return lambda p, m, ax, ay: (p, m | Q.area([(x - 3, y - 3) for x, y in poly], *m.shape))   # 선 것의 안은 어두워도 구멍이 아니다
def panels(boxes, dx=0, up=20):   # 방패의 가로 띠를 위쪽의 푸른 면으로 덮는다. 세로 띠만 남아 십자로 보이지 않는다
    def f(p, m, ax, ay):
        p = p.copy()
        for x0, y0, x1, y1 in boxes: x0, x1 = x0 + dx - 3, x1 + dx - 3; p[y0 - 3:y1 - 3, x0:x1] = p[y0 - 3 - up:y1 - 3 - up, x0:x1].copy()
        return p, m
    return f
# 둥근 땅(원판)을 걷어 낸다: 금, 불길, 돌, 무기는 남기고 흙만 조각조각 나눠 스킬에 맞는 모양(where) 안의 것만 둔다. 원판 안을 1로 보는 자리(u, v)를 받는다
def soil(where, rx, ry, size=.17, grow=1, all=0, dim=170, seed=4, safe=(), gray=.25, lit=95):
    def f(p, m, ax, ay):
        from scipy.spatial import cKDTree as tree
        g = np.random.default_rng(seed); n = int(1.5 / size); I, J = np.mgrid[-n:n + 1, -n:n + 1]; c = np.stack([I, J], -1).reshape(-1, 2) * size + g.uniform(-.45, .45, (I.size, 2)) * size; ok = np.array([where(u / grow, v / grow) for u, v in c]); Y, X = np.mgrid[:m.shape[0], :m.shape[1]]; u, v = (X - ax) / rx, (Y - ay) / ry
        near = ok[tree(c).query(np.stack([u, v], -1).reshape(-1, 2))[1]].reshape(m.shape); q = p.astype(float); l = q.max(2); z = (l - q.min(2)) / np.maximum(l, 1); red = (z > .62) & (l > lit); rock = (z < gray) & (l > 40); dirt = (np.hypot(u, v) < np.where(v > 0, 1.25, 1.12)) & ((l < dim) & ~red & ~rock if not all else True)
        for w in safe: dirt &= ~(Q.area([(x - 3, y - 3) for x, y in w], *m.shape) & ((l < 110) | (z < .32)))
        gone = m & dirt & ~near; gone &= ~((l < 48) & nd.binary_dilation(keep(m & ~dirt, 40), iterations=3)) | bool(all); o = keep(m & ~gone, 26); e = o & nd.binary_dilation(gone & ~o, iterations=2) & dirt & near; q[e] *= .5; return q.astype(p.dtype), o
    return f
def spokes(n, w=.2, core=.3, a0=.3, far=1.1): return lambda u, v: np.hypot(u, v) < core or np.hypot(u, v) < far * (.82 + .18 * np.sin(round((np.arctan2(v, u) - a0) * n / 6.2832) * 2.4)) and abs(np.sin(((np.arctan2(v, u) - a0) * n / 6.2832 + .5) % 1 * 3.1416 - 1.5708)) * np.hypot(u, v) * 3.1416 / n < w * (1.15 - .75 * np.hypot(u, v))   # 사방으로 갈라진 땅
def spots(pts, r=.3): return lambda u, v: min(np.hypot(u - x, v - y) for x, y in pts) < r   # 박힌 것마다 따로 갈라진 땅
def cross(w=.2, a=.42, core=.25): return lambda u, v: np.hypot(u, v) < core or any(abs(v * np.cos(b) - u * np.sin(b)) < w * (1.2 - .7 * np.hypot(u, v)) for b in (a, -a))   # X자로 갈라진 땅
def scar(w=.34, a=-.3): return lambda u, v: abs(v * np.cos(a) - u * np.sin(a)) < w * (1.15 - .85 * (u * u + v * v) ** .5)   # 비스듬히 길게 팬 땅
def puddle(a0=0, d=.16): return lambda u, v: np.hypot(u, v) < .84 + d * np.sin(np.arctan2(v, u) * 3 + a0) * .7 + d * np.sin(np.arctan2(v, u) * 7 + 2 * a0) * .6   # 가장자리가 제멋대로인 웅덩이
def shore(rx, ry, a0=0):   # 물의 가장자리를 물결처럼 들쭉날쭉하게. 바닥의 뒤쪽은 그대로 둔다(선 것이 있다)
    def f(p, m, ax, ay): Y, X = np.mgrid[:m.shape[0], :m.shape[1]]; u, v = (X - ax) / rx, (Y - ay) / ry; a = np.arctan2(v, u); R = .87 + .07 * np.sin(a * 3 + a0) + .05 * np.sin(a * 8 + 2 * a0) + .03 * np.sin(a * 19); r = np.hypot(u, v); return p, keep(m & ~((r > R) & (r < 1.06) & (v > -.35)) , 14)
    return f
def burst(rx, ry, n=11, a0=.2):   # 둘레를 두른 빛의 고리를 끊어 사방으로 뻗는 빛줄기만 남긴다
    def f(p, m, ax, ay): Y, X = np.mgrid[:m.shape[0], :m.shape[1]]; u, v = (X - ax) / rx, (Y - ay) / ry; a = np.arctan2(v, u); R = .74 + .7 * abs(np.cos((a - a0) * n / 2)) ** 7; return p, keep(m & ~((np.hypot(u, v) > R) & (v > -.15)), 14)
    return f
SWORDS = [[(x0 - 13, y0), (x0 + 13, y0), (x1 + 11, y1), (x1 - 11, y1)] for x0, y0, x1, y1 in ((63, 142, 87, 272), (115, 97, 124, 246), (168, 100, 168, 262), (220, 97, 212, 246), (271, 142, 248, 272), (110, 183, 123, 306), (222, 183, 208, 306))]   # 박힌 칼 일곱 자루
flip = lambda poly, w=336: [(w - x, y) for x, y in poly]
ARMS = [[(80, 180), (155, 180), (147, 306), (86, 306)], [(20, 100), (94, 100), (88, 258), (26, 258)], [(95, 90), (160, 90), (150, 212), (95, 212)]]; ARMS += [flip(z) for z in ARMS]
CRAGS = [[(40, 140), (120, 140), (120, 185), (40, 190)], [(150, 135), (215, 135), (215, 190), (150, 185)], [(40, 60), (115, 60), (115, 135), (40, 135)], [(145, 60), (215, 60), (215, 135), (145, 135)]]
PEAK = [(30, 300), (80, 240), (90, 110), (170, 40), (240, 110), (260, 240), (300, 300), (250, 318), (90, 318)]
SEVEN = [(-.75, .02), (-.4, .55), (-.4, -.4), (0, 0), (.4, -.4), (.4, .55), (.75, .02)]
none = lambda u, v: False
LEG = [(24, 0), (316, 0), (316, 150), (246, 190), (262, 318), (212, 330), (196, 290), (146, 296), (146, 332), (94, 332), (94, 190), (24, 150)]   # 거인의 몸
WARD, BASH, RAMP = [(92, 97, 116, 117), (141, 97, 165, 117)], [(100, 123, 124, 145), (149, 119, 167, 141)], [(65, 144, 86, 168), (102, 142, 115, 164), (122, 129, 138, 150), (152, 124, 163, 143), (166, 107, 180, 125), (190, 100, 200, 118)]
def chain(fs):
    def f(p, m, ax, ay):
        for g in fs: p, m = g(p, m, ax, ay)
        return p, m
    return f
def eight(n, at, plate, tall, H, half=None, r=0, top=0, body=None, wide=None, k=None, pal=(28, 54), glow=glow, cut=30, haze=60, each={}, one={}, gz=None, tidy=(), under=None, fog=150, **more):
    w, h = (336, 378) if half is None else (256, 256); oy = 0 if half is None else half * 512; s = []
    kx = 4 * .88 * CELL * r / (2 * plate[0]) if r else 9; k = k or min(2 * TIER[H] / tall, kx if not body else 9, 1.05, 184 / (top or tall)); gz = gz or (max(1, min(kx / k, 1.7)) if body and r else 1); wide = wide or (min(1.3, max(1, kx / k)) if r and not body else 1)
    for i in range(8):
        x, y = i % 4 * w, i // 4 * h + oy; c = dict(at=at, plate=plate, cut=cut, haze=haze, gz=gz, tidy=tidy, fog=fog, under=under, **more)
        for key, v in each.items():
            if i in (key if isinstance(key, tuple) else (key,)): c.update(v)
        if c.get('skip'): s.append(None); continue
        mist, steps, plan = c.pop('fog'), c.pop('tidy'), c.pop('under'); c['fix'] = chain(([defog(mist)] if mist else []) + list(steps))
        if plan: c['floor'] = plan
        b = c.pop('body', body); c['box'] = (x + 3, y + 3, x + w - 3, y + h - 3); mv = lambda pts: [(u + x, v + y) for u, v in pts]; c['at'] = mv([c['at']])[0]
        if b: c['body'] = mv(b)
        if c['plate'] is None: del c['plate']   # 바닥이 없는 장면(공중에서 터지는 것)
        if 'sky' in c: c['sky'] = (mv(c['sky'][0]), *c['sky'][1:])
        if 'drop' in c: c['drop'] = [mv(z) for z in c['drop']]
        s.append(c)
    return dict(n=n, k=k, wide=wide, glow=glow, pal=pal, s=s, one={q: ((x0, y0 + oy, x1, y1 + oy), [(a, b + oy) for a, b in cut[0]] if cut else F_all, (u, v + oy), c) for q, ((x0, y0, x1, y1), (u, v), c, *cut) in one.items()})
F_all = [(0, 0), (1344, 0), (1344, 1344), (0, 1344)]
Q.QUADS.update(
    # 각인석
    bulwark=eight(1, (168, 298), (134, 58), 206, 'rune', gz=1, top=258, r=2.2, haze=75, glow=lambda x: x.max(-1) > 215, body=[(100, 20), (236, 20), (236, 190), (168, 284), (100, 190)], each={1: dict(cut=90, tidy=[within((108, 56), (168, 44), (230, 56), (226, 156), (168, 222), (112, 156))]), 2: dict(cut=66, tidy=[within((108, 108), (168, 96), (230, 108), (226, 208), (168, 272), (112, 208))]), (3, 4, 5, 6, 7): dict(tidy=[clipped(158, 68)], body=[(28, 60), (306, 60), (306, 212), (246, 250), (228, 244), (170, 299), (108, 244), (90, 250), (28, 212)])}),
    spearwood=eight(2, (168, 262), (148, 70), 209, 'rune', tidy=[filled(138, 60), soil(spokes(8, .2, .74), 148, 70)], r=2.7, glow=gilt),
    golem=eight(3, (168, 262), (146, 62), 194, 'rune', gz=1, tidy=[filled(138, 56), soil(spokes(7, .26, .5), 146, 62, safe=[[(86, 40), (250, 40), (252, 228), (226, 290), (110, 290), (86, 228)]])], r=2.8, glow=hot, body=[(86, 40), (250, 40), (252, 228), (226, 272), (168, 298), (110, 272), (86, 228)], each={0: dict(body=[(0, 0), (1, 0), (0, 1)])}),
    stoneheart=eight(15, (128, 186), (98, 50), 136, 'buff', tidy=[filled(94, 46)], half=0, glow=gilt),
    # 처음과 1차
    smash=eight(17, (128, 201), (86, 33), 173, 'first', tidy=[norim(85, 32)], half=0, haze=110, glow=blue),
    whirl=eight(17, (128, 168), (106, 48), 75, 'first', tidy=[norim(103, 47)], half=1, r=1.8, haze=110),
    rush=eight(19, (165, 198), (70, 26), 135, 'first', half=0, k=.56, glow=lambda x: x.max(-1) > 215, rag=dict(left=70)),
    warcry=eight(16, (128, 190), (88, 36), 140, 'first', fog=90, half=0, glow=warm),
    plunge=eight(18, (128, 203), (88, 29), 150, 't1', tidy=[norim(88, 28)], half=0, haze=118, rag=dict(top=40), each={0: dict(cut=95), 2: dict(cut=62)}),
    tremor=eight(14, (128, 157), (108, 54), 97, 't1', tidy=[filled(100, 48), soil(spokes(7, .24, .66), 108, 54)], half=1, r=2.3, pal=(0, 80)),
    breather=eight(16, (128, 188), (86, 36), 160, 't1', half=1, haze=90, glow=lambda x: x[..., 1] > 190),
    # 2차, 3차
    bash=eight(18, (128, 203), (88, 29), 130, 't2', tidy=[norim(88, 28)], half=1, haze=118, each={0: dict(fog=0), (1, 4, 5): dict(tidy=[norim(88, 28), panels(BASH, 0, 24)]), 2: dict(tidy=[norim(88, 28), panels(BASH, 17, 24)]), 3: dict(tidy=[norim(88, 28), panels(BASH, 3, 24)]), 6: dict(cut=70)}),
    ward=eight(15, (128, 185), (98, 50), 145, 't2', tidy=[filled(92, 46)], half=1, glow=blue, each={(2, 3, 6): dict(tidy=[filled(92, 46), panels(WARD)]), (4, 5): dict(tidy=[disc(128, 142, 98, 96), panels(WARD)])}),
    punish=eight(14, (128, 154), (108, 54), 60, 't2', tidy=[filled(106, 52)], half=0, r=2.4, glow=gilt, one=dict(sword=((262, 84, 374, 150), (322, 117), 60)), each={i: dict(tidy=[filled(106, 52), turned([(0, 80), (118, 80), (118, 112), (70, 132), (40, 148), (0, 150)], 99)] + [tail(106, 52)] * (0 < i < 4)) for i in range(5)}),
    rampart=eight(19, (132, 192), (104, 36), 138, 't3', half=1, rag=dict(left=56), each={i: dict(tidy=[panels(RAMP, d, 26)]) for i, d in enumerate((-5, 0, 17, 2, 0, 1))}),
    ironwave=eight(13, (128, 165), (110, 58), 110, 't3', tidy=[filled(104, 52), soil(spokes(9, .2, .6), 110, 58)], half=1, r=2.6, glow=hot),
    citadel=eight(4, (168, 264), (150, 70), 208, 't3', tidy=[soil(lambda u, v: np.hypot(u, v) < .78, 150, 70)], r=3, glow=gilt, each={4: dict(rag=dict(top=80)), (2, 6): dict(fog=70)}),
    # 4차, 5차
    ram=eight(12, (150, 205), (100, 36), 175, 't4', half=1, glow=lambda x: x.max(-1) > 215, rag=dict(left=44)),
    wallfall=eight(10, (168, 243), (150, 70), 147, 't4', tidy=[filled(140, 62), soil(spokes(9, .2, .8, far=1.16), 150, 70)], r=2.8, pal=(0, 82), each={(4, 5, 6, 7): dict(at=(168, 234))}),
    anchor=eight(11, (128, 201), (100, 37), 187, 't5', gz=1, half=0, r=2.2, glow=blue),
    cloudwall=eight(9, (168, 240), (150, 72), 155, 't5', r=2.9, glow=lambda x: x.min(-1) > 205, pal=(20, 62)),
    skycastle=eight(5, (168, 290), (150, 54), 212, 't5', top=292, r=3.6, pal=(28, 56), tidy=[soil(spokes(9, .22, .5), 150, 54, safe=[[(74, 20), (262, 20), (262, 240), (200, 300), (140, 300), (74, 240)]])], body=[(74, 20), (262, 20), (262, 240), (226, 292), (168, 314), (110, 292), (74, 240)], each={(0, 1, 2): dict(at=(168, 322), drop=[[(0, 290), (120, 290), (120, 312), (215, 312), (215, 290), (336, 290), (336, 378), (0, 378)]], body=[(0, 0), (336, 0), (336, 285), (200, 312), (136, 312), (0, 285)]), 3: dict(at=(168, 306))}),
    # 6차, 7차
    starchain=eight(11, (128, 191), (102, 39), 90, 't6', tidy=[filled(100, 38)], half=1, r=2.3, glow=gilt),
    shieldfall=eight(12, (128, 203), (84, 30), 140, 't6', half=0, k=.56, tidy=[soil(spokes(5, .3, .42, .6), 84, 30)], glow=lambda x: (x[..., 2] > 200), one=dict(fly=((3, 3, 206, 214), (172, 180), 60)), each={(0, 1): dict(skip=1)}),
    stargate=eight(6, (168, 267), (146, 78), 227, 't6', tidy=[filled(140, 74)], r=3.6, glow=lambda x: x.max(-1) > 215, body=[(74, 20), (274, 20), (274, 282), (240, 293), (216, 289), (200, 273), (165, 256), (130, 251), (100, 263), (76, 257)], gz=1, wide=1.15, each={(0, 7): dict(under=None, body=[(0, 0), (1, 0), (0, 1)]), (3, 4): dict(tidy=[filled(140, 74), clipped(164, 88, 40)])}),
    palm=eight(7, (168, 302), (140, 54), 272, 't7', gz=1, top=275, r=2.5, glow=blue, body=[(0, 0), (336, 0), (336, 180), (276, 220), (272, 268), (186, 322), (76, 312), (70, 200), (0, 180)], each={(0, 1): dict(tidy=[filled(130, 48)], body=[(0, 0), (1, 0), (0, 1)]), 2: dict(tidy=[filled(130, 48)], body=[(70, 190), (262, 190), (200, 240), (192, 280), (110, 280), (74, 250)]), (4, 5, 6, 7): dict(at=(168, 282)), 3: dict(body=[(64, 110), (276, 110), (276, 290), (186, 338), (76, 328)]), 7: dict(body=[(0, 0), (1, 0), (0, 1)])}),
    march2=eight(13, (128, 165), (112, 58), 130, 't7', half=0, r=3.1, pal=(20, 62), tidy=[soil(spokes(9, .2, .72), 112, 58)], one=dict(tower=((56, 30, 200, 232), (128, 205), 34), wall=((552, 66, 722, 220), (640, 190), 34), broken=((806, 66, 972, 220), (896, 190), 34)), each={(0, 1, 2, 3): dict(skip=1)}),
    atlas=eight(8, (168, 318), (140, 46), 288, 't7', r=3.8, pal=(26, 56), glow=blue, tidy=[soil(spokes(7, .26, .5), 140, 46, safe=[LEG])], body=[(24, 0), (316, 0), (316, 150), (246, 190), (262, 318), (212, 330), (196, 290), (146, 296), (146, 332), (94, 332), (94, 190), (24, 150)], fog=0, each={(1, 2, 3, 4, 5, 6): dict(under=turned(LEG)), 0: dict(under=None, body=[(30, 190), (306, 190), (306, 262), (230, 300), (110, 300), (30, 262)]), (4, 5, 6, 7): dict(at=(168, 312)), 7: dict(at=(168, 312), under=None, body=[(56, 120), (286, 120), (290, 320), (210, 342), (110, 336), (56, 310)])}),
)
# 광전사(그림폴더가 다르다). 강타~숨 고르기 일곱은 기사와 함께 쓴다
ALL, TOP = [(0, 0), (336, 0), (336, 378), (0, 378)], [(0, 0), (1, 0), (0, 1)]
comb = lambda d=0: [(0, 0), (336, 0), (336, 205), (262, 205), (258, 241 + d), (238, 241 + d), (230, 212), (222, 277 + d), (198, 277 + d), (194, 205), (180, 205), (178, 237 + d), (156, 237 + d), (154, 205), (142, 205), (138, 277 + d), (112, 277 + d), (106, 212), (100, 205), (98, 241 + d), (78, 241 + d), (74, 205), (0, 205)]   # 떠 있는 칼 일곱 자루
RING10, RING17 = [(.43, .5), (.24, .34)], [(.74, 1.15), (.3, .56)]   # 마법진에서 남길 고리: 안쪽의 네모와 별 모양은 뺀다
BERSERK = dict(
    ridge=eight(1, (168, 297), (143, 60), 242, 'rune', top=272, gz=1, glow=hot, tidy=[soil(spokes(7, .26, .5), 143, 60, safe=[PEAK], gray=.17)], body=[(28, 0), (308, 0), (308, 280), (262, 318), (168, 326), (74, 318), (28, 280)], each={0: dict(tidy=[soil(none, 143, 60, all=1)], body=TOP), (1, 2): dict(tidy=[soil(none, 143, 60, all=1)], body=[(112, 0), (224, 0), (216, 280), (168, 298), (120, 280)]), 3: dict(body=[(112, 0), (224, 0), (210, 240), (190, 296), (148, 296), (128, 240)])}),
    steelwind=eight(2, (168, 285), (126, 54), 230, 'rune', gz=1, k=.74, haze=84, fog=0, glow=lambda x: x.min(-1) > 205, body=[(30, 0), (306, 0), (306, 225), (220, 292), (168, 304), (116, 292), (30, 225)], each={(0, 7): dict(body=TOP), 1: dict(body=[(0, 0), (336, 0), (336, 240), (0, 240)])}),
    bloodhowl=eight(3, (168, 288), (132, 52), 190, 'rune', k=.77, gz=1, glow=hot, fog=0, cut=34, haze=46, tidy=[soil(none, 136, 54, safe=[[(90, 150), (150, 110), (250, 80), (256, 200), (230, 305), (100, 305)]])], body=[(0, 0), (336, 0), (336, 285), (250, 325), (168, 335), (86, 325), (0, 285)], each={0: dict(tidy=[soil(none, 136, 54)]), 1: dict(tidy=[soil(none, 136, 54, safe=[[(80, 180), (220, 180), (236, 300), (90, 300)]])]), (2, 3): dict(tidy=[soil(none, 136, 54, safe=[[(95, 140), (260, 140), (236, 250), (225, 300), (95, 300)]])]), 7: dict(tidy=[soil(none, 136, 54)]), 4: dict(rag=dict(top=80, left=20, right=20), cut=90, haze=130, tidy=[within((92, 145), (160, 100), (214, 88), (236, 100), (226, 180), (226, 300), (120, 300), (84, 240)), soil(none, 136, 54)])}),
    bloodgems=eight(4, (168, 264), (144, 70), 163, 't3', tidy=[filled(136, 64), soil(spokes(6, .3, .34, .5), 144, 70)], r=3.2, glow=hot, each={(4, 5, 6, 7): dict(at=(168, 244))}),
    sevenswords=eight(5, (168, 271), (142, 64), 174, 't4', k=.77, wide=1.15, tidy=[filled(134, 58), soil(spots(SEVEN, .29), 142, 64, safe=SWORDS)], r=3.4, glow=hot, fog=0, cut=38, haze=62, each={0: dict(tidy=[soil(none, 142, 64)]), 1: dict(tidy=[soil(none, 142, 64)], body=comb()), 2: dict(tidy=[soil(none, 142, 64)], body=comb(38)), 4: dict(fog=150, cut=60, rag=dict(top=60), tidy=[filled(134, 58), soil(spots(SEVEN, .29), 142, 64, safe=SWORDS), burst(150, 68, 13)])}),
    moonblades=eight(6, (168, 284), (141, 57), 211, 't4', r=2.8, wide=1, cut=120, haze=140, fog=0, glow=hot, each={0: dict(cut=66, haze=90), (4, 5, 6): dict(at=(168, 250)), 7: dict(at=(168, 250), cut=110)}),
    redtide=eight(7, (168, 252), (146, 70), 170, 't5', k=.8, gz=1, tidy=[soil(none, 148, 72), shore(146, 70)], glow=lambda x: x.min(-1) > 150, body=ALL, each={(0, 6, 7): dict(body=TOP), 4: dict(rag=dict(top=70)), 5: dict(body=[(0, 0), (336, 0), (336, 250), (250, 290), (86, 290), (0, 250)])}),
    maw=eight(8, (168, 245), (149, 76), 163, 't5', k=.93, gz=1, fog=0, cut=38, haze=60, tidy=[filled(140, 68), shore(149, 76, 2)], glow=lambda x: x.min(-1) > 150, body=[(0, 0), (336, 0), (336, 245), (300, 262), (270, 290), (168, 300), (66, 290), (36, 262), (0, 245)], each={(0, 1, 7): dict(body=TOP)}),
    hellarms=eight(9, (168, 250), (151, 74), 178, 't6', k=.94, wide=1, tidy=[filled(142, 68), soil(spots([(-.8, 0), (.8, 0), (-.42, .62), (.42, .62), (-.42, -.62), (.42, -.62)], .32), 151, 74, safe=ARMS)], glow=hot, fog=0, cut=40, haze=62, each={4: dict(fog=150, cut=60)}),
    burstheart=eight(10, (168, 297), (122, 54), 203, 't6', top=255, r=3.6, glow=hot, cut=40, haze=80, rings=RING10, body=[(0, 0), (336, 0), (336, 250), (200, 272), (168, 276), (136, 272), (0, 250)], each={4: dict(rag=dict(top=70, left=30, right=30), cut=90, haze=130, body=[(0, 0), (336, 0), (336, 260), (250, 290), (86, 290), (0, 260)]), 5: dict(cut=72, haze=110, body=ALL, rings=[(9, 10)]), (6, 7): dict(cut=34, body=ALL, rings=[(9, 10)])}),
    blacksun=eight(11, (168, 306), (131, 47), 284, 't7', r=2.5, glow=hot, body=[(0, 0), (336, 0), (336, 290), (250, 322), (86, 322), (0, 290)], each={0: dict(cut=84, haze=100, body=TOP, tidy=[disc(168, 129, 11, 11)]), 1: dict(cut=84, haze=100, tidy=[disc(168, 127, 32, 32)]), 2: dict(cut=84, haze=100, tidy=[disc(168, 127, 46, 46)]), 3: dict(cut=70, haze=90, tidy=[disc(168, 126, 59, 59)]), 4: dict(tidy=[filled(122, 42), disc(168, 118, 57, 57), soil(spokes(9, .2, .58, .2), 131, 47)]), 5: dict(tidy=[filled(122, 42), disc(168, 119, 49, 49), soil(spokes(9, .2, .58, .2), 131, 47)]), 6: dict(tidy=[filled(122, 42), disc(168, 126, 36, 36), soil(spokes(9, .2, .58, .2), 131, 47)]), 7: dict(tidy=[filled(122, 42), soil(spokes(9, .2, .58, .2), 131, 47)])}),
    worldsplit=eight(12, (168, 271), (143, 68), 245, 't7', r=3.8, glow=hot, fog=0, cut=36, haze=60, tidy=[soil(cross(), 143, 68)], body=[(0, 0), (336, 0), (336, 240), (290, 290), (168, 300), (46, 290), (0, 240)], each={0: dict(body=TOP, tidy=[soil(none, 143, 68)]), 7: dict(body=TOP), (1, 2): dict(tidy=[soil(none, 143, 68)], body=[(0, 0), (336, 0), (336, 214), (0, 214)]), 3: dict(cut=44, haze=72, body=[(90, 0), (260, 0), (240, 190), (200, 262), (160, 280), (130, 262), (110, 190)], under=turned([(110, 190), (230, 190), (190, 262), (160, 280), (130, 262)])), 4: dict(fog=150, cut=60, at=(168, 266), under=turned([(90, 190), (240, 190), (230, 290), (120, 290)])), (5, 6): dict(at=(168, 266), under=turned([(90, 190), (240, 190), (230, 290), (120, 290)]))}),
    asuraaxe=eight(13, (128, 207), (92, 29), 151, 't6', half=0, r=2.4, k=.97, glow=hot, fog=0, cut=40, haze=64, tidy=[filled(86, 25), soil(spokes(7, .24, .42, .1), 92, 29)], body=[(50, 0), (210, 0), (210, 190), (128, 208), (50, 190)], each={0: dict(body=TOP, tidy=[soil(none, 92, 29, lit=170)]), (1, 2): dict(tidy=[soil(none, 92, 29, lit=170)]), 4: dict(tidy=[filled(86, 25), within((157, 58), (173, 62), (138, 160), (122, 156)), within((84, 124), (128, 140), (172, 130), (166, 200), (92, 200)), soil(spokes(7, .24, .42, .1), 92, 29), burst(92, 29)], rag=dict(top=70, left=24, right=24), cut=90, haze=130, fog=150, body=[(0, 0), (256, 0), (256, 190), (220, 222), (128, 232), (36, 222), (0, 190)]), (5, 6): dict(body=[(0, 0), (256, 0), (256, 190), (190, 222), (70, 222), (0, 190)]), 7: dict(body=TOP)}),
    bloodleap=eight(13, (128, 207), (92, 29), 148, 't4', half=1, k=.9, gz=1, glow=hot, fog=0, cut=40, haze=64, tidy=[filled(86, 25), soil(scar(.5, .25), 92, 29)], body=[(50, 0), (210, 0), (210, 190), (128, 208), (50, 190)], each={(0, 1, 2): dict(tidy=[soil(none, 92, 29)]), 4: dict(tidy=[filled(86, 25), within((155, 62), (171, 66), (128, 178), (112, 174)), within((84, 124), (128, 140), (172, 130), (166, 200), (92, 200)), soil(scar(.5, .25), 92, 29), burst(92, 29)], rag=dict(top=70, left=24, right=24), cut=90, haze=130, fog=150, body=[(0, 0), (256, 0), (256, 190), (220, 222), (128, 232), (36, 222), (0, 190)]), (5, 6): dict(body=[(0, 0), (256, 0), (256, 190), (190, 222), (70, 222), (0, 190)]), 7: dict(body=TOP)}),
    sharks=eight(14, (128, 195), (110, 38), 158, 't5', half=0, k=.56, pal=(18, 62), tidy=[shore(110, 38, 1)], glow=lambda x: (x.min(-1) > 150) & (x[..., 0] > x[..., 2] * 1.04), body=ALL, one=dict(s0=((18, 62, 234, 220), (128, 140), 34), s1=((304, 42, 476, 232), (391, 125), 34), s2=((552, 48, 738, 232), (647, 125), 34), s3=((788, 30, 994, 216), (891, 125), 34)), each={(0, 1, 2, 3): dict(skip=1), 7: dict(body=TOP)}),
    swordrain=eight(14, (128, 202), (92, 30), 163, 't7', half=1, k=.78, glow=hot, fog=0, cut=40, haze=64, tidy=[filled(86, 26), soil(spokes(5, .3, .42, .6), 92, 30)], one=dict(f0=((84, 6, 172, 250), (128, 240), 60), f1=((284, 14, 458, 236), (450, 232), 60)), each={(0, 1): dict(skip=1), 4: dict(rag=dict(top=80))}),
    earthsplit=eight(15, (128, 150), (105, 54), 104, 't2', half=0, tidy=[filled(98, 50), soil(spokes(6, .25, .3, .52), 105, 54, gray=.2, safe=CRAGS)], r=2.8, glow=hot),
    bloodspin=eight(15, (128, 148), (97, 47), 87, 't3', half=1, r=2.6, k=1.05, haze=84, fog=0, glow=lambda x: x.min(-1) > 150),
    bloodcut=eight(16, (128, 217), (78, 17), 187, 't2', half=0, k=.58, glow=hot, tidy=[soil(none, 80, 20)], body=ALL, each={(6, 7): dict(body=TOP)}),
    ripwound=eight(16, (128, 212), (60, 20), 160, 't3', half=1, k=.75, gz=1, glow=hot, body=ALL, each={(4, 5, 6, 7): dict(at=(128, 202))}),
    boilheart=eight(17, (128, 195), (96, 38), 137, 'buff', half=0, gz=1, glow=hot, rings=RING17, cut=40, haze=80, body=[(0, 0), (256, 0), (256, 150), (150, 165), (106, 165), (0, 150)], each={4: dict(rag=dict(top=60, left=24, right=24), cut=90, haze=130), 5: dict(cut=60, haze=100), (6, 7): dict(cut=34, haze=60)}),
    frenzy=eight(17, (128, 196), (95, 34), 163, 't2', half=1, k=.64, glow=hot, cut=44, haze=84, body=[(0, 0), (256, 0), (256, 200), (222, 200), (200, 182), (128, 174), (56, 182), (34, 200), (0, 200)], each={4: dict(rag=dict(top=40), cut=80, haze=120), (0, 7): dict(cut=34, haze=60)}),
)
for q in BERSERK.values():
    for c in q['s']: c and c.update(thin=1)
Q.QUADS.update(BERSERK)
for n in ('spearwood', 'golem', 'tremor', 'ironwave', 'wallfall', 'shieldfall', 'skycastle', 'march2', 'atlas'):   # 기사의 흙바닥도 둘레의 가는 테를 지운다
    for c in Q.QUADS[n]['s']: c and c.update(thin=1)
# 현악사(그림폴더 gemini-strings-band). 튕긴 음표~쉼표의 위로 일곱은 군악사와 함께 쓴다
def sand(l=80, z=.3):   # 물가의 어두운 모래와 돌을 걷어 물의 모양만 남긴다
    def f(p, m, ax, ay): q = p.astype(float); v = nd.gaussian_filter(q.max(2), 1.5); s = nd.gaussian_filter((q.max(2) - q.min(2)) / np.maximum(q.max(2), 1), 1.5); return p, keep(m & ~((v < l) & (s < z)), 24)
    return f
def lake(rx, ry, a0=0, up=.9, lit=120):   # 칸의 끝에서 일자로 끊긴 물: 물결 모양의 가장자리로 깎는다. 튀는 물방울처럼 밝은 것은 남긴다
    def f(p, m, ax, ay):
        Y, X = np.mgrid[:m.shape[0], :m.shape[1]]; u, v = (X - ax) / rx, (Y - ay) / ry; a = np.arctan2(v, u); R = .9 + .06 * np.sin(a * 3 + a0) + .05 * np.sin(a * 7 + 2 * a0) + .02 * np.sin(a * 17); return p, keep(m & ((np.hypot(u, v) < R) | (v < -up) | (abs(u) < .62) & (v < 0) | (p.max(2) > lit)), 14)
    return f
def sides(x0, x1, d=34, y1=999):   # 일자로 끊긴 천의 양옆: 결을 따라 들쭉날쭉하게 옅어진다
    def f(p, m, ax, ay):
        h, w = m.shape; Y, X = np.mgrid[:h, :w]; n = nd.gaussian_filter1d(np.random.default_rng(5).uniform(-1, 1, (h, 1)), 5, axis=0) * 3; e = np.minimum(X - x0, x1 - X) / d; return p, m & ((e > .5 + n * .45) | (Y > y1))
    return f
LOW = lambda y0, y1, x0, x1: [(0, 0), (336, 0), (336, y0), (x1, y0 + 10), (x1 - 20, y1), (x0 + 20, y1), (x0, y0 + 10), (0, y0)]   # 위쪽은 모두, 가운데는 y1까지가 선 것
END, AIR = (4, 5, 6, 7), dict(plate=None); SKY = lambda y, *q: dict(sky=([(0, 0), (336, 0), (336, y), (0, y)], *q)); moon = lambda y: [(168 + 54 * np.cos(a), y + 54 * np.sin(a)) for a in np.arange(0, 6.28, .3)]
STRINGS = dict(
    moonflower=eight(1, (168, 258), (148, 70), 150, 'rune', r=2.6, k=.78, gz=1, fog=0, cut=34, haze=50, glow=gilt, tidy=[shore(148, 70)], body=LOW(190, 300, 58, 280), each={0: dict(body=TOP), (4, 5, 6): dict(at=(168, 222), body=LOW(155, 265, 58, 280)), 4: dict(at=(168, 222), body=LOW(155, 265, 58, 280), cut=64, haze=110, rag=dict(top=40, left=20, right=20)), 7: dict(at=(168, 222), body=TOP)}),
    moonbed=eight(2, (168, 240), (150, 66), 160, 'rune', r=2.8, k=.85, gz=1, fog=0, cut=34, haze=50, glow=warm, each={4: dict(cut=42, haze=60)}),
    nightsea=eight(3, (168, 213), (160, 93), 141, 't3', r=2.4, k=.78, gz=1, fog=0, cut=26, haze=40, pal=(20, 62), glow=lambda x: x.min(-1) > 150, tidy=[sand()], body=LOW(185, 222, 60, 280), each={(0, 1, 6, 7): dict(body=TOP)}),
    fullmoon=eight(4, (168, 278), (150, 68), 150, 't3', r=2.7, k=.76, gz=1, glow=gilt, fog=0, cut=40, haze=64, tidy=[soil(spokes(9, .22, .62), 150, 68, gray=.16)], body=LOW(190, 282, 106, 230), each={(0, 1, 2): dict(body=TOP), (4, 5, 6): dict(at=(168, 258), body=LOW(176, 276, 100, 236)), (4, 5): dict(at=(168, 258), body=LOW(176, 276, 100, 236), cut=52, haze=86, tidy=[soil(spokes(9, .22, .62), 150, 68, gray=.16), within(*moon(219))]), 7: dict(at=(168, 258), body=TOP)}),
    milkyway=eight(5, (168, 268), (145, 82), 234, 't4', r=2.6, k=.64, gz=1.05, fog=0, cut=34, haze=46, pal=(22, 62), glow=lambda x: x.min(-1) > 170, body=LOW(176, 276, 90, 250), each={(0, 7): dict(body=TOP)}),
    skychoir=eight(6, (168, 285), (154, 46), 237, 't4', r=3, k=.68, wide=1.08, fog=0, cut=34, haze=50, glow=gilt, each={3: SKY(238, 100, 160), END: dict(at=(168, 257)), 4: dict(at=(168, 257), cut=46, haze=70, **SKY(150, 100, 160)), 5: dict(at=(168, 257), **SKY(200, 100, 160))}),
    aurora=eight(7, (168, 298), (152, 60), 266, 't5', r=2.7, k=.64, gz=1.1, fog=0, cut=52, haze=72, glow=lambda x: (x.max(-1) > 200) & (x.min(-1) > 90), body=LOW(236, 250, 20, 316), each={(1, 2, 3): dict(tidy=[sides(48, 282, 34, 250)]), 6: dict(tidy=[sides(48, 282, 34, 220)], cut=24, haze=34, gain=1.5), 0: dict(body=TOP, cut=40, haze=60), 7: dict(body=TOP, cut=30, haze=44, gain=1.5)}),
    skywhale=eight(8, (168, 278), (152, 68), 218, 't5', r=3.2, k=.74, gz=1, fog=0, cut=34, haze=50, pal=(20, 62), glow=lambda x: x.min(-1) > 170, tidy=[lake(152, 68)], body=LOW(205, 285, 60, 300), each={(0, 1, 2, 3): dict(body=TOP), (0, 1): dict(body=TOP, rag=dict(top=110, left=60, right=60)), END: dict(at=(168, 257), body=LOW(185, 275, 60, 290), tidy=[lake(152, 68, 0, 1.6)]), 7: dict(at=(168, 257), body=TOP)}),
    clamsong=eight(9, (168, 245), (154, 76), 182, 't6', r=3.2, k=.86, gz=1, fog=0, cut=34, haze=50, glow=lambda x: x.min(-1) > 195, body=LOW(210, 252, 84, 252), each={(0, 7): dict(body=TOP), (3, 5, 6): SKY(190, 64, 100), 4: dict(cut=70, haze=120, rag=dict(top=40, left=30, right=30))}),
    orgel=eight(10, (168, 294), (104, 52), 222, 't7', r=2.5, k=.83, gz=1.2, fog=0, cut=44, haze=66, glow=gilt, tidy=[filled(92, 36)], body=LOW(225, 312, 108, 228), each={(0, 1): dict(body=TOP), 2: dict(body=[(100, 0), (236, 0), (236, 250), (210, 268), (126, 268), (100, 250)]), END: dict(at=(168, 255), body=LOW(200, 276, 108, 228)), 7: dict(at=(168, 255), body=TOP)}),
    moonstage=eight(11, (168, 283), (152, 50), 207, 't7', r=3.3, k=.86, gz=1, fog=0, cut=30, haze=46, glow=blue, body=LOW(244, 245, 20, 316), each={0: dict(body=TOP), (1, 2, 3): dict(tidy=[within((56, 86), (280, 86), (280, 252), (56, 252))]), (4, 5): dict(at=(168, 260), body=LOW(220, 221, 20, 316), cut=40, haze=70, tidy=[within((56, 64), (280, 64), (280, 228), (56, 228))]), 6: dict(at=(168, 260), body=LOW(220, 221, 20, 316)), 7: dict(at=(168, 260), body=TOP)}),
    bigfork=eight(12, (128, 203), (95, 36), 178, 'rune', half=0, k=.9, gz=1, fog=0, cut=40, haze=60, glow=blue, body=LOW(176, 212, 84, 176), each={(0, 7): dict(body=TOP), 1: AIR, 4: dict(cut=130, haze=170, rag=dict(top=60, left=30, right=30))}),
    encore=eight(12, (118, 186), (112, 55), 160, 'buff', half=1, k=.72, gz=1, fog=0, cut=34, haze=50, glow=gilt, body=[(84, 0), (244, 0), (244, 172), (205, 166), (84, 150)], each={0: dict(body=LOW(120, 121, 20, 230)), (3, 4, 5): dict(skip=1), 7: dict(body=TOP)}),
    iceharp=eight(13, (128, 182), (112, 62), 154, 't5', half=0, r=2.3, k=.92, gz=1, fog=0, cut=44, haze=70, glow=lambda x: x.min(-1) > 190, body=[(0, 0), (256, 0), (256, 110), (190, 120), (172, 185), (128, 204), (84, 185), (66, 120), (0, 110)], each={(0, 7): dict(body=TOP), 4: dict(cut=80, haze=120, rag=dict(top=30, left=30, right=30)), 5: dict(cut=66, haze=110)}),
    waterdrop=eight(13, (128, 185), (105, 42), 150, 't6', half=1, r=2.4, k=.95, gz=1, fog=0, cut=44, haze=70, glow=lambda x: x.min(-1) > 190, body=[(0, 0), (256, 0), (256, 150), (200, 165), (170, 190), (86, 190), (56, 165), (0, 150)], each={(0, 7): dict(body=TOP), 4: dict(rag=dict(top=80), cut=56, haze=90)}),
    pearlrain=eight(14, (128, 203), (100, 34), 169, 't6', half=0, r=2.7, k=.9, wide=1.1, fog=0, cut=72, haze=104, glow=lambda x: x.min(-1) > 205, body=LOW(170, 218, 50, 206), one=dict(p0=((84, 66, 172, 200), (128, 190), 60), p1=((340, 66, 428, 200), (384, 190), 60), p2=((562, 66, 712, 216), (640, 205), 60)), each={(0, 1, 2): dict(skip=1), 7: dict(body=TOP)}),
    larks=eight(14, (128, 190), (100, 34), 160, 't7', half=1, r=2.8, k=.95, wide=1.15, fog=0, cut=50, haze=80, gain=1.18, glow=gilt, body=LOW(160, 190, 10, 246), one=dict(s0=((40, 40, 218, 218), (128, 130), 40), s1=((282, 40, 490, 212), (384, 130), 40), s2=((536, 64, 744, 228), (640, 130), 40), s3=((800, 56, 980, 190), (890, 122), 40)), each={(0, 1, 2, 3): dict(skip=1), 4: dict(AIR, cut=100, haze=150, rag=dict(top=40, left=50, right=50)), (5, 6): dict(AIR, cut=96, haze=140), 7: dict(body=TOP)}),
    stardrops=eight(15, (128, 205), (90, 28), 160, 't4', half=0, k=.6, fog=0, cut=60, haze=100, glow=gilt, body=LOW(180, 210, 40, 216), one=dict(fly=((2, 2, 200, 190), (144, 130), 70)), each={(0, 1, 2): dict(skip=1), 3: dict(at=(143, 212), rag=dict(top=40, left=40)), 4: dict(AIR, cut=110, haze=160, rag=dict(top=50, left=40, right=40)), 7: dict(body=TOP)}),
    mooncut=eight(15, (128, 178), (90, 34), 150, 't3', half=1, k=.55, fog=0, cut=50, haze=80, glow=blue, body=ALL, one=dict(fly=((513, 60, 744, 210), (690, 132), 60)), each={(0, 1, 2): dict(skip=1), 3: dict(AIR, rag=dict(left=60)), 4: dict(AIR, cut=90, haze=130), (5, 6): AIR, 7: dict(body=TOP)}),
    silverwave=eight(16, (128, 184), (122, 52), 121, 't2', half=0, r=2.1, k=.74, gz=1, fog=0, cut=34, haze=50, pal=(18, 62), glow=lambda x: x.min(-1) > 170, tidy=[sand(70, .34), lake(122, 52, 1, .8)], body=LOW(150, 196, 10, 236), each={(0, 1, 6, 7): dict(body=TOP), (2, 3, 4, 5): dict(rag=dict(left=70, right=60))}),
    bellchord=eight(16, (128, 184), (86, 46), 162, 't2', half=1, r=2.4, k=.68, gz=1.35, fog=0, cut=40, haze=64, glow=gilt, body=LOW(116, 117, 10, 246), each={END: dict(at=(128, 176)), 4: dict(at=(128, 176), cut=80, haze=120)}),
    treeharp=eight(17, (128, 196), (105, 34), 157, 'buff', half=0, k=.76, gz=1, fog=0, cut=40, haze=60, glow=lambda x: x[..., 1] > 190, body=LOW(160, 204, 84, 172), each={(0, 7): dict(body=TOP), (4, 5, 6): dict(cut=60, haze=90)}),
    lionharp=eight(17, (128, 192), (105, 40), 155, 'buff', half=1, k=.72, gz=1, fog=0, cut=40, haze=64, glow=gilt, body=[(50, 0), (206, 0), (206, 178), (50, 178)], each={7: dict(body=TOP)}),
    noterain=eight(18, (128, 197), (105, 36), 150, 't1', half=0, r=2, k=.66, gz=1.1, fog=0, cut=40, haze=64, glow=lambda x: x.min(-1) > 180, body=LOW(170, 206, 70, 186), one=dict(n0=((68, 24, 200, 206), (110, 196), 50), n1=((324, 24, 462, 206), (366, 196), 50), n2=((574, 24, 728, 206), (640, 196), 50)), each={(0, 1, 2): dict(skip=1), (6, 7): dict(body=TOP)}),
    discord=eight(18, (128, 196), (100, 30), 190, 't1', half=1, r=1.9, k=.56, fog=0, cut=50, haze=80, glow=lambda x: x.min(-1) > 130, body=ALL, each={tuple(range(8)): AIR}),
    restmark=eight(19, (128, 192), (102, 42), 157, 't1', half=0, k=.64, gz=1, fog=0, cut=40, haze=60, glow=lambda x: x[..., 1] > 190, tidy=[soil(puddle(), 102, 42, gray=.1)], body=LOW(150, 151, 10, 246), each={4: dict(cut=56, haze=90)}),
    bigecho=eight(19, (128, 194), (102, 38), 152, 'first', half=1, r=2.1, k=.6, gz=1.3, fog=0, cut=22, haze=32, glow=gilt, **SKY(152, 44, 70), tidy=[soil(none, 102, 38, all=1)], body=LOW(148, 149, 10, 246), each={4: dict(rag=dict(left=40, right=40), cut=40, haze=60, **SKY(152, 90, 130))}),
    plucknote=eight(20, (128, 170), (90, 34), 150, 'first', half=0, k=.5, fog=0, cut=50, haze=80, glow=gilt, body=ALL, one=dict(fly=((508, 62, 722, 206), (660, 132), 60)), each={(0, 1, 2): dict(skip=1), 3: dict(AIR, rag=dict(left=60)), 4: dict(AIR, cut=90, haze=130, rag=dict(left=40, right=40, top=30)), (5, 6): AIR, 7: dict(body=TOP)}),
    backecho=eight(20, (128, 166), (90, 34), 150, 'first', half=1, k=.42, fog=0, cut=50, haze=80, glow=lambda x: x.min(-1) > 130, body=ALL, each={tuple(range(8)): AIR}),
)
Q.QUADS.update(STRINGS)
# 군악사(그림폴더는 현악사와 같고 21~36번). 만군의 행군의 걸음 넷(p0~p3)은 fromeight가 조각으로 떼고 js/fine/band.js가 줄지어 걷게 한다
SIX = lambda *q: [(0, 0), (256, 0), *q]   # 반 칸짜리 그림에서 선 것의 둘레: 위쪽은 모두, 아래쪽은 오른쪽부터 왼쪽으로 적은 점들을 따른다
BIG = lambda *q: [(0, 0), (336, 0), *q]
TWIST, FRAME = BIG((336, 225), (232, 225), (188, 292), (146, 292), (106, 225), (0, 225)), BIG((336, 262), (282, 298), (216, 298), (212, 246), (166, 246), (156, 254), (96, 254), (90, 205), (0, 205))
DRUM, KEYS = BIG((336, 200), (254, 205), (248, 285), (168, 304), (90, 285), (84, 205), (0, 200)), BIG((336, 288), (235, 280), (222, 255), (195, 268), (160, 264), (150, 237), (100, 240), (0, 240))
STAVE, TICK = BIG((336, 275), (255, 275), (250, 332), (185, 332), (185, 287), (145, 287), (140, 337), (85, 337), (80, 294), (0, 294)), BIG((336, 222), (250, 222), (240, 268), (182, 294), (100, 272), (84, 222), (0, 222))
PAIR, HORN = BIG((336, 252), (222, 252), (215, 222), (113, 287), (113, 332), (52, 332), (40, 302), (0, 302)), BIG((336, 215), (250, 218), (228, 286), (150, 314), (86, 286), (78, 215), (0, 215))
BURST4, FLUTE = SIX((256, 150), (210, 160), (185, 190), (128, 203), (80, 190), (50, 160), (0, 150)), SIX((256, 115), (200, 120), (195, 168), (145, 168), (140, 125), (112, 125), (108, 168), (66, 168), (60, 120), (0, 115))
PLATES = lambda w, *x: [soil(w, 108, 50, gray=.05, dim=112, safe=[[(a, 55), (b, 55), (b, 184), (a, 184)] for a, b in x])]   # 심벌즈는 남기고 흙만 깎는다
LEGS = lambda d=0: [within(*[(x, y - d) for x, y in q]) for q in ([(240, 122), (258, 128), (258, 250), (274, 264), (274, 284), (220, 292), (224, 276), (240, 250)], [(118, 88), (136, 92), (136, 205), (156, 226), (156, 236), (100, 251), (100, 240), (118, 210)])]
up = lambda poly, dy, dx=0: [(x + dx * (y > 0), max(0, y - dy)) for x, y in poly]
BAND = dict(
    storm=eight(21, (165, 288), (135, 60), 243, 'rune', r=2.6, k=.72, gz=1, fog=0, cut=34, haze=50, glow=lambda x: x.min(-1) > 170, body=TWIST, each={(0, 1, 7): dict(body=TOP), 2: dict(body=LOW(232, 300, 75, 265)), 4: dict(cut=64, haze=104), 7: dict(body=TOP)}),
    gong=eight(22, (168, 272), (135, 66), 207, 'rune', r=2.8, k=.8, gz=1, fog=0, cut=62, haze=92, glow=gilt, body=FRAME, tidy=LEGS(), each={0: dict(body=TOP, tidy=[]), END: dict(at=(168, 247), body=up(FRAME, 25), tidy=LEGS(25)), (6, 7): dict(tidy=[]), 7: dict(at=(168, 247), body=TOP)}),
    fanfare=eight(23, (168, 290), (150, 75), 170, 't3', r=2.7, k=.71, gz=1, fog=0, cut=50, haze=80, glow=gilt, body=LOW(206, 272, 78, 260), each={0: dict(body=TOP), 1: dict(body=LOW(192, 193, 20, 316)), 2: dict(body=LOW(200, 246, 78, 260), rag=dict(top=40)), END: dict(at=(168, 268), body=LOW(186, 250, 78, 260)), 4: dict(at=(168, 268), body=LOW(186, 250, 78, 260), cut=100, haze=150, rag=dict(top=90, left=50, right=50)), 5: dict(at=(168, 268), body=LOW(186, 250, 78, 260), cut=80, haze=120), 7: dict(at=(168, 268), body=TOP)}),
    marching=eight(24, (168, 236), (150, 70), 225, 't4', k=.5, gz=1, fog=0, cut=40, haze=64, glow=gilt, body=BIG((336, 185), (0, 262)), one={f'p{i}': ((40 + 336 * i, 86, 332 + 336 * i, 330), (170 + 336 * i, 284), 34) for i in range(4)}, each={(0, 1, 2, 3): dict(skip=1), 4: dict(cut=64, haze=100), 6: dict(body=BIG((336, 205), (245, 208), (75, 282), (0, 282))), 7: dict(body=TOP, tidy=[soil(scar(.34, -.5), 150, 70, size=.13, all=1)]), 5: dict(tidy=[soil(scar(.42, -.5), 150, 70, size=.13)])}),
    anthem=eight(25, (168, 287), (140, 66), 217, 't4', r=3, k=.72, gz=1, fog=0, cut=72, haze=104, glow=gilt, body=STAVE, each={0: dict(body=TOP), 1: dict(body=LOW(234, 235, 20, 316)), 2: dict(cut=96, haze=150, rag=dict(top=70), body=BIG((336, 235), (230, 235), (190, 266), (130, 297), (85, 297), (80, 247), (0, 247))), END: dict(at=(168, 275), body=up(STAVE, 12)), 4: dict(at=(168, 275), body=up(STAVE, 12), cut=90, haze=140, rag=dict(top=30, left=30, right=30)), 7: dict(at=(168, 275), body=TOP)}),
    bigdrum=eight(26, (168, 278), (148, 68), 208, 't5', r=2.7, k=.73, gz=1, fog=0, cut=34, haze=52, glow=gilt, body=DRUM, each={0: dict(body=TOP), END: dict(at=(168, 252), body=up(DRUM, 40)), 4: dict(at=(168, 252), body=up(DRUM, 40), cut=50, haze=80), 7: dict(at=(168, 252), body=TOP)}),
    grandorgan=eight(27, (168, 282), (150, 75), 242, 't5', r=3.1, k=.66, gz=1, fog=0, cut=34, haze=54, glow=gilt, pal=(28, 54), body=KEYS, each={(0, 7): dict(body=TOP), (4, 5): dict(tidy=[within((108, 76), (160, 74), (168, 56), (188, 45), (230, 58), (236, 97), (254, 97), (270, 90), (293, 94), (293, 266), (236, 276), (222, 240), (107, 230))]), 4: dict(cut=96, haze=140, rag=dict(top=40, left=50, right=50)), 5: dict(cut=90, haze=130, rag=dict(left=60))}),
    metronome=eight(28, (168, 265), (130, 72), 170, 't6', r=3.1, k=.9, gz=1, fog=0, cut=40, haze=64, glow=gilt, body=TICK, each={(0, 7): dict(body=TOP), 1: dict(lift=1, body=[(90, 0), (250, 0), (250, 222), (190, 234), (90, 215)], cut=50, haze=76), 2: dict(tidy=[within((155, 74), (184, 74), (236, 240), (190, 263), (104, 240))], lift=1, body=[(70, 0), (265, 0), (250, 238), (192, 272), (92, 252)], cut=60, haze=110, rag=dict(top=60)), 4: dict(cut=54, haze=90), 5: dict(body=BIG((336, 212), (240, 212), (235, 270), (180, 290), (105, 272), (68, 244), (66, 212), (0, 212)))}),
    stormstrings=eight(29, (168, 275), (135, 70), 217, 't7', r=2.8, k=.83, gz=1, fog=0, cut=34, haze=54, glow=gilt, body=PAIR, each={END: dict(at=(168, 254), body=up(PAIR, 21)), 4: dict(at=(168, 254), body=up(PAIR, 21), cut=60, haze=100)}),
    gramophone=eight(30, (168, 285), (150, 66), 200, 't7', r=3.2, k=.86, gz=1, fog=0, cut=34, haze=50, glow=gilt, body=HORN, each={0: dict(body=TOP), 1: dict(body=ALL), 2: dict(body=ALL, cut=50, haze=90, rag=dict(top=70), tidy=[within((98, 214), (160, 196), (222, 246), (212, 292), (146, 302), (92, 264)), disc(224, 162, 36, 44)]), END: dict(at=(148, 263), body=up(HORN, 22, -20)), 4: dict(at=(148, 263), body=up(HORN, 22, -20), cut=70, haze=110, rag=dict(top=60, right=70, left=60), tidy=[within((60, 207), (130, 180), (203, 212), (200, 252), (130, 286), (64, 254)), disc(174, 118, 30, 42)]), 7: dict(at=(148, 263), body=TOP)}),
    goblet=eight(31, (128, 197), (102, 46), 154, 'rune', half=0, k=1, gz=1, fog=0, cut=40, haze=64, glow=lambda x: x.min(-1) > 190, body=SIX((256, 145), (172, 150), (166, 195), (128, 214), (90, 195), (84, 150), (0, 145)), each={(0, 7): dict(body=TOP), 1: dict(body=ALL, tidy=[within((88, 56), (168, 56), (157, 118), (140, 136), (116, 136), (100, 118))]), 4: dict(cut=120, haze=170, rag=dict(top=70, left=40, right=40)), 5: dict(cut=96, haze=130)}),
    torches=eight(31, (128, 190), (102, 46), 160, 'buff', half=1, k=.75, gz=1, fog=0, cut=40, haze=70, glow=hot, body=ALL, each={(0, 7): dict(body=TOP), 4: dict(cut=54, haze=90)}),
    wardrums=eight(32, (128, 190), (108, 54), 160, 't2', half=0, r=2.1, k=.74, gz=1, fog=0, cut=34, haze=54, glow=gilt, tidy=[soil(spokes(7, .27, .56), 108, 54, gray=.1, safe=[[(38, 82), (217, 82), (217, 156), (170, 160), (168, 187), (86, 187), (84, 160), (38, 156)]])], body=SIX((256, 150), (218, 158), (172, 162), (166, 185), (128, 191), (88, 185), (84, 162), (36, 158), (0, 150)), each={0: dict(body=LOW(132, 133, 10, 246)), 4: dict(cut=54, haze=90), 7: dict(body=TOP)}),
    dreadsong=eight(32, (128, 190), (112, 50), 165, 't2', half=1, r=2.4, k=.74, gz=1, fog=0, cut=36, haze=52, gain=1.25, pal=(18, 62), glow=lambda x: x.min(-1) > 150, body=SIX((256, 155), (200, 166), (128, 178), (60, 166), (0, 155)), each={0: dict(body=ALL), 4: dict(cut=46, haze=70), 7: dict(body=TOP)}),
    galemarch=eight(33, (128, 190), (105, 52), 140, 'buff', half=0, k=.8, gz=1, fog=0, cut=78, haze=112, glow=lambda x: x.min(-1) > 190, tidy=[sand(92, .3)], body=ALL, each={(0, 7): dict(body=TOP), 4: dict(cut=110, haze=160, rag=dict(top=50, left=30, right=30)), 6: dict(cut=50, haze=80)}),
    chargeflags=eight(33, (128, 185), (105, 52), 167, 'buff', half=1, k=.7, gz=1, fog=0, cut=40, haze=70, glow=hot, tidy=[sand(84, .36)], body=SIX((256, 130), (160, 140), (152, 156), (136, 156), (130, 140), (80, 146), (76, 204), (54, 204), (30, 140), (0, 130)), each={0: dict(skip=1), 4: dict(cut=60, haze=100), 7: dict(body=TOP)}),
    thundernotes=eight(34, (128, 200), (112, 46), 200, 't3', half=0, k=.62, gz=1, fog=0, cut=40, haze=64, glow=gilt, body=BURST4, one=dict(f0=((40, 2, 206, 206), (104, 190), 70), f1=((336, 8, 474, 226), (380, 214), 60, [(400, 0), (480, 0), (480, 230), (336, 230), (336, 165), (376, 150)])), each={(0, 1, 2): dict(skip=1), 3: dict(rag=dict(top=70), cut=54, haze=90), 4: dict(rag=dict(top=70, left=30, right=30), cut=64, haze=104), 5: dict(rag=dict(left=40, right=40), cut=54, haze=90), 7: dict(body=TOP)}),
    tuningfork=eight(34, (128, 190), (110, 54), 145, 't7', half=1, r=2.6, k=1.1, gz=1, fog=0, cut=104, haze=150, glow=lambda x: x.min(-1) > 200, tidy=[soil(none, 110, 54)], body=SIX((256, 126), (172, 130), (150, 185), (128, 200), (106, 185), (84, 130), (0, 126)), each={(0, 7): dict(body=TOP), 1: dict(body=ALL), 2: dict(skip=1), 4: dict(cut=110, haze=160, rag=dict(top=50, left=50, right=50)), 6: dict(cut=70, haze=100), 7: dict(body=TOP, cut=50, haze=76, gain=1.4)}),
    shieldhorns=eight(35, (128, 178), (98, 46), 116, 'buff', half=0, k=.84, gz=1, fog=0, cut=78, haze=104, glow=blue, body=FLUTE, each={(0, 7): dict(body=TOP), 7: dict(body=TOP, cut=62, haze=84), 4: dict(cut=110, haze=160, rag=dict(top=40, left=40, right=40), body=SIX((256, 160), (218, 160), (215, 202), (170, 202), (165, 165), (152, 165), (150, 210), (105, 210), (100, 165), (88, 165), (85, 204), (42, 204), (38, 160), (0, 160))), 5: dict(body=SIX((256, 160), (197, 160), (195, 202), (148, 202), (145, 165), (112, 165), (110, 202), (62, 202), (58, 160), (0, 160)))}),
    laurel=eight(35, (128, 190), (102, 46), 152, 't5', half=1, r=2.4, k=.95, gz=1, fog=0, cut=72, haze=100, glow=gilt, body=SIX((256, 138), (212, 148), (188, 165), (188, 194), (155, 194), (150, 174), (105, 174), (100, 194), (66, 194), (66, 165), (44, 148), (0, 138)), each={(0, 7): dict(body=TOP), 4: dict(cut=120, haze=170, rag=dict(top=40, left=50, right=50)), 5: dict(cut=100, haze=150, rag=dict(left=50, right=50)), 6: dict(cut=60, haze=90)}),
    armillary=eight(36, (128, 182), (104, 46), 130, 't6', half=0, r=2.5, k=1.12, gz=1, fog=0, cut=72, haze=104, glow=gilt, tidy=[disc(128, 112, 43, 43)], body=SIX((256, 132), (210, 146), (182, 172), (128, 180), (74, 172), (46, 146), (0, 132)), each={0: dict(body=TOP, tidy=[]), 7: dict(body=TOP, tidy=[], cut=60, haze=84, gain=1.3), 6: dict(tidy=[], cut=56, haze=80), 4: dict(cut=120, haze=170, rag=dict(top=30, left=30, right=30), tidy=[disc(128, 106, 42, 42)]), 5: dict(tidy=[disc(128, 106, 42, 42)], cut=84, haze=120)}),
    cymbals=eight(36, (128, 190), (108, 50), 127, 't6', half=1, r=2.7, k=1.15, gz=1, fog=0, cut=30, haze=46, glow=gilt, tidy=PLATES(scar(.5, -.35), (20, 95), (163, 242)), body=SIX((256, 165), (210, 184), (46, 184), (0, 165)), each={0: dict(body=LOW(165, 166, 10, 246)), 3: dict(tidy=PLATES(scar(.5, -.35), (20, 118), (138, 242))), END: dict(tidy=PLATES(spokes(7, .24, .46), (55, 200))), 4: dict(cut=100, haze=150, rag=dict(top=50, left=50, right=50)), 7: dict(body=TOP, tidy=PLATES(spokes(7, .24, .46)))}),
)
Q.QUADS.update(BAND)
STARS = {**dict.fromkeys(BERSERK, (13, 14, 16, 17)), **dict.fromkeys(STRINGS, (12, 14, 17, 20)), **dict.fromkeys(BAND, (31, 32, 33, 35))}
if __name__ == '__main__': star(F.A[0]); Q.quad(*F.A)
