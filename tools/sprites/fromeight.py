"""여덟 장면으로 받은 스킬 그림을 게임의 자료로 바꾼다. 나누고 줄이는 것은 fromquad.py의 quad가 하고, 여기에는 자리만 적는다. 움직임은 js/fine/knight.js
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
    z = np.min([np.array(Image.open(f'{D}/{n}.png').convert('RGB')).astype(float).min(2)[872:936, 872:936] for n in (11, 12, 16, 17, 18)], 0); z = nd.gaussian_filter(z, .4); Q.STAR['m'] = np.where(z > 5, z, 0)[..., None] / 255.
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
        if 'drop' in c: c['drop'] = [mv(z) for z in c['drop']]
        s.append(c)
    return dict(n=n, k=k, wide=wide, glow=glow, pal=pal, s=s, one={q: ((x0, y0 + oy, x1, y1 + oy), F_all, (u, v + oy), c) for q, ((x0, y0, x1, y1), (u, v), c) in one.items()})
F_all = [(0, 0), (1344, 0), (1344, 1344), (0, 1344)]
Q.QUADS.update(
    # 각인석
    bulwark=eight(1, (168, 298), (134, 58), 206, 'rune', gz=1, top=258, r=2.2, haze=75, glow=lambda x: x.max(-1) > 215, body=[(100, 20), (236, 20), (236, 190), (168, 284), (100, 190)], each={1: dict(cut=90, tidy=[within((108, 56), (168, 44), (230, 56), (226, 156), (168, 222), (112, 156))]), 2: dict(cut=66, tidy=[within((108, 108), (168, 96), (230, 108), (226, 208), (168, 272), (112, 208))]), (3, 4, 5, 6, 7): dict(tidy=[clipped(158, 68)], body=[(28, 60), (306, 60), (306, 212), (246, 250), (228, 244), (170, 299), (108, 244), (90, 250), (28, 212)])}),
    spearwood=eight(2, (168, 262), (148, 70), 209, 'rune', tidy=[filled(138, 60)], r=2.7, glow=gilt),
    golem=eight(3, (168, 262), (146, 62), 194, 'rune', gz=1, tidy=[filled(138, 56)], r=2.8, glow=hot, body=[(86, 40), (250, 40), (252, 228), (226, 272), (168, 298), (110, 272), (86, 228)], each={0: dict(body=[(0, 0), (1, 0), (0, 1)])}),
    stoneheart=eight(15, (128, 186), (98, 50), 136, 'buff', tidy=[filled(94, 46)], half=0, glow=gilt),
    # 처음과 1차
    smash=eight(17, (128, 201), (86, 33), 173, 'first', tidy=[norim(85, 32)], half=0, haze=110, glow=blue),
    whirl=eight(17, (128, 168), (106, 48), 75, 'first', tidy=[norim(103, 47)], half=1, r=1.8, haze=110),
    rush=eight(19, (165, 198), (70, 26), 135, 'first', half=0, k=.56, glow=lambda x: x.max(-1) > 215, rag=dict(left=70)),
    warcry=eight(16, (128, 190), (88, 36), 140, 'first', fog=90, half=0, glow=warm),
    plunge=eight(18, (128, 203), (88, 29), 150, 't1', tidy=[norim(88, 28)], half=0, haze=118, rag=dict(top=40), each={0: dict(cut=95), 2: dict(cut=62)}),
    tremor=eight(14, (128, 157), (108, 54), 97, 't1', tidy=[filled(100, 48)], half=1, r=2.3, pal=(0, 80)),
    breather=eight(16, (128, 188), (86, 36), 160, 't1', half=1, haze=90, glow=lambda x: x[..., 1] > 190),
    # 2차, 3차
    bash=eight(18, (128, 203), (88, 29), 130, 't2', tidy=[norim(88, 28)], half=1, haze=118, each={0: dict(fog=0), (1, 4, 5): dict(tidy=[norim(88, 28), panels(BASH, 0, 24)]), 2: dict(tidy=[norim(88, 28), panels(BASH, 17, 24)]), 3: dict(tidy=[norim(88, 28), panels(BASH, 3, 24)]), 6: dict(cut=70)}),
    ward=eight(15, (128, 185), (98, 50), 145, 't2', tidy=[filled(92, 46)], half=1, glow=blue, each={(2, 3, 6): dict(tidy=[filled(92, 46), panels(WARD)]), (4, 5): dict(tidy=[disc(128, 142, 98, 96), panels(WARD)])}),
    punish=eight(14, (128, 154), (108, 54), 60, 't2', tidy=[filled(106, 52)], half=0, r=2.4, glow=gilt, one=dict(sword=((262, 84, 374, 150), (322, 117), 60)), each={i: dict(tidy=[filled(106, 52), turned([(0, 80), (118, 80), (118, 112), (70, 132), (40, 148), (0, 150)], 99)] + [tail(106, 52)] * (0 < i < 4)) for i in range(5)}),
    rampart=eight(19, (132, 192), (104, 36), 138, 't3', half=1, rag=dict(left=56), each={i: dict(tidy=[panels(RAMP, d, 26)]) for i, d in enumerate((-5, 0, 17, 2, 0, 1))}),
    ironwave=eight(13, (128, 165), (110, 58), 110, 't3', tidy=[filled(104, 52)], half=1, r=2.6, glow=hot),
    citadel=eight(4, (168, 264), (150, 70), 208, 't3', r=3, glow=gilt, each={4: dict(rag=dict(top=80)), (2, 6): dict(fog=70)}),
    # 4차, 5차
    ram=eight(12, (150, 205), (100, 36), 175, 't4', half=1, glow=lambda x: x.max(-1) > 215, rag=dict(left=44)),
    wallfall=eight(10, (168, 243), (150, 70), 147, 't4', tidy=[filled(140, 62)], r=2.8, pal=(0, 82), each={(4, 5, 6, 7): dict(at=(168, 234))}),
    anchor=eight(11, (128, 201), (100, 37), 187, 't5', gz=1, half=0, r=2.2, glow=blue),
    cloudwall=eight(9, (168, 240), (150, 72), 155, 't5', r=2.9, glow=lambda x: x.min(-1) > 205, pal=(20, 62)),
    skycastle=eight(5, (168, 290), (150, 54), 212, 't5', top=292, r=3.6, pal=(28, 56), body=[(74, 20), (262, 20), (262, 240), (226, 292), (168, 314), (110, 292), (74, 240)], each={(0, 1, 2): dict(at=(168, 322), drop=[[(0, 290), (120, 290), (120, 312), (215, 312), (215, 290), (336, 290), (336, 378), (0, 378)]], body=[(0, 0), (336, 0), (336, 285), (200, 312), (136, 312), (0, 285)]), 3: dict(at=(168, 306))}),
    # 6차, 7차
    starchain=eight(11, (128, 191), (102, 39), 90, 't6', tidy=[filled(100, 38)], half=1, r=2.3, glow=gilt),
    shieldfall=eight(12, (128, 203), (84, 30), 140, 't6', half=0, k=.56, glow=lambda x: (x[..., 2] > 200), one=dict(fly=((3, 3, 206, 214), (172, 180), 60)), each={(0, 1): dict(skip=1)}),
    stargate=eight(6, (168, 267), (146, 78), 227, 't6', tidy=[filled(140, 74)], r=3.6, glow=lambda x: x.max(-1) > 215, body=[(74, 20), (274, 20), (274, 282), (240, 293), (216, 289), (200, 273), (165, 256), (130, 251), (100, 263), (76, 257)], gz=1, wide=1.15, each={(0, 7): dict(under=None, body=[(0, 0), (1, 0), (0, 1)]), (3, 4): dict(tidy=[filled(140, 74), clipped(164, 88, 40)])}),
    palm=eight(7, (168, 302), (140, 54), 272, 't7', gz=1, top=275, r=2.5, glow=blue, body=[(0, 0), (336, 0), (336, 180), (276, 220), (272, 268), (186, 322), (76, 312), (70, 200), (0, 180)], each={(0, 1): dict(tidy=[filled(130, 48)], body=[(0, 0), (1, 0), (0, 1)]), 2: dict(tidy=[filled(130, 48)], body=[(70, 190), (262, 190), (200, 240), (192, 280), (110, 280), (74, 250)]), (4, 5, 6, 7): dict(at=(168, 282)), 3: dict(body=[(64, 110), (276, 110), (276, 290), (186, 338), (76, 328)]), 7: dict(body=[(0, 0), (1, 0), (0, 1)])}),
    march2=eight(13, (128, 165), (112, 58), 130, 't7', half=0, r=3.1, pal=(20, 62), one=dict(tower=((56, 30, 200, 232), (128, 205), 34), wall=((552, 66, 722, 220), (640, 190), 34), broken=((806, 66, 972, 220), (896, 190), 34)), each={(0, 1, 2, 3): dict(skip=1)}),
    atlas=eight(8, (168, 318), (140, 46), 288, 't7', r=3.8, pal=(26, 56), glow=blue, body=[(24, 0), (316, 0), (316, 150), (246, 190), (262, 318), (212, 330), (196, 290), (146, 296), (146, 332), (94, 332), (94, 190), (24, 150)], fog=0, each={(1, 2, 3, 4, 5, 6): dict(under=turned(LEG)), 0: dict(under=None, body=[(30, 190), (306, 190), (306, 262), (230, 300), (110, 300), (30, 262)]), (4, 5, 6, 7): dict(at=(168, 312)), 7: dict(at=(168, 312), under=None, body=[(56, 120), (286, 120), (290, 320), (210, 342), (110, 336), (56, 310)])}),
)
if __name__ == '__main__': star(F.A[0]); Q.quad(*F.A)
