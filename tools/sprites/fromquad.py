"""네 장면으로 받은 스킬 그림을 장면마다 선 것(b0~b3)과 바닥(g0~g3)으로 나눠 js/fine/art/에 둔다. 움직임은 js/fine/quads.js에 있다
python3 tools/sprites/fromquad.py 그림폴더 이름 [--look 폴더]   그림폴더에는 1.png ~ 15.png(원본은 저장소에 두지 않는다), 이름은 아래 QUADS"""
import fromfx as F
from fromfx import np, nd, Image, area, shades, number, crisp, keep, shrink, save, write, golden
STAR = {}
def unstar(D, n):   # 그림 도구가 찍은 반투명한 별을 걷어 낸다. 별의 짙기는 검은 바탕에 찍힌 것(5번 그림)에서 잰다
    read = lambda n: np.array(Image.open(f'{D}/{n}.png').convert('RGB')).astype(float); a = read(n); W = a.shape[1]
    if not STAR: z = nd.gaussian_filter(read(5).min(2)[604:668, 1191:1255], .4); STAR['m'] = np.where(z > 5, z, 0)[..., None] / 255.
    m = STAR['m']; cx, cy = {1344: (1223, 636), 1152: (1032, 744), 1024: (904, 904)}[W]; off = lambda x, y: np.clip((a[y:y + 64, x:x + 64] - 255 * m) / (1 - m), -40, 255)
    rough = lambda d: sum(np.abs(np.diff(off(cx - 32 + d[0], cy - 32 + d[1]), axis=i)).sum() for i in (0, 1)); dx, dy = min(((i, j) for i in range(-6, 7) for j in range(-6, 7)), key=rough); x, y = cx - 32 + dx, cy - 32 + dy; a[y:y + 64, x:x + 64] = np.maximum(off(x, y), 0); return a
def lit(a, cut, haze=0, hole=60, bits=8, gap=110):   # 검은 바탕과, 둘레의 은은한 빛(haze보다 어둡고 매끈한 곳)을 뺀다
    l = a.max(2); bg = l < cut
    if haze: soft = (l < haze) & (nd.gaussian_gradient_magnitude(nd.gaussian_filter(l, .8), 1) < 5); lab, n = nd.label(bg | nd.binary_opening(soft, np.ones((3, 3)))); big = np.bincount(lab.ravel()); big[0] = 0; bg = (big > gap)[lab] & (bg | soft)
    m = ~bg; h = nd.binary_fill_holes(m) & ~m; m |= h & ~keep(h, hole); return keep(m, bits)
def ragged(m, top=0, left=0, right=0, bottom=0):   # 그림 끝에서 잘린 곳을 들쭉날쭉하게 사라지게 한다
    h, w = m.shape; r = np.random.default_rng(3); Y, X = np.mgrid[:h, :w]; out = m.copy()
    for d, pos, n, side in ((top, Y, w, 0), (bottom, h - 1 - Y, w, 0), (left, X, h, 1), (right, w - 1 - X, h, 1)):
        if d: c = nd.gaussian_filter1d(r.random(n + 80), 3)[40:40 + n]; c = (c - c.min()) / np.ptp(c) * .75 + .25; out &= pos >= d * (c[:, None] if side else c[None, :])
    return out
def around(c, m, x, y):   # 마법진: 앞쪽 반을 반 바퀴 돌려, 가려진 뒤쪽에도 쓴다
    h, w = m.shape; Y, X = np.mgrid[:h, :w]; u, v = np.clip(2 * x - X, 0, w - 1).astype(int), np.clip(2 * y - Y, 0, h - 1).astype(int); b = Y < y; return np.where(b[..., None], c[v, u], c), np.where(b, m[v, u], m)
cold = lambda x: (x[..., 1] > 120) & (x[..., 1] > x[..., 0] * 1.35)
hot = lambda x: (x[..., 0] > 190) & (x[..., 0] > x[..., 2] * 1.7)
def leafy(p, m, ax, ay):   # 위가 반듯하게 잘린 숲의 잎 덩어리를 몽글몽글하게
    h, w = m.shape; Y, X = np.mgrid[:h, :w]; r = np.random.default_rng(5); o = Y > 52 + .0006 * (X - 336) ** 2; x = 60
    while x < 600: q = 16 + 22 * r.random(); o |= (X - x) ** 2 + ((Y - 50 - .0006 * (x - 336) ** 2 + 12 * r.random()) * 1.1) ** 2 < q * q; x += q * 1.3
    return p, m & o
Q4 = [(0, 0, 672, 378), (672, 0, 1344, 378), (0, 378, 672, 756), (672, 378, 1344, 756)]
def four(*s, box=Q4): return [c and dict(c, box=b) for c, b in zip(s, box)]
# n 그림 번호, k 줄이는 비율, glow 빛나는 색(따로 묶어 코드가 움직인다), pal 빛나는 색과 나머지의 수, s 장면.
# 장면: at 바닥의 한가운데, plate 바닥의 반지름, body 바닥 안에 서 있는 것의 윤곽, cut·haze 어둠을 빼는 기준, rag 잘린 가장자리, like 다른 장면의 윤곽을 함께 쓰기, spin 마법진의 뒤쪽 채우기
QUADS = dict(
    crown=dict(n=3, k=.52, glow=lambda x: x.max(-1) > 225, pal=(20, 60), s=four(
        dict(at=(336, 285), plate=(196, 76), cut=60, haze=110, body=[(200, 10), (470, 10), (455, 200), (215, 200)], only=[(130, 360), (130, 205), (205, 200), (205, 5), (470, 5), (470, 200), (540, 205), (540, 360)]),
        dict(at=(1009, 280), plate=(330, 110), cut=70, haze=120, rag=dict(bottom=60), body=[(880, 100), (1135, 100), (1105, 270), (1085, 296), (1009, 306), (930, 296), (910, 270)], lift=1),
        None,
        dict(at=(1009, 664), plate=(236, 82), cut=44, haze=80, bits=5, body=[(840, 590), (840, 380), (1180, 380), (1180, 560), (1100, 592), (900, 592)]))),
    meteor=dict(n=1, k=.38, glow=hot, pal=(24, 44), s=four(
        dict(at=(337, 277), plate=(215, 78), cut=60, haze=120, rag=dict(top=70), spin=1, body=[(190, 60), (260, 200), (290, 236), (330, 242), (375, 226), (420, 150), (330, 60)]),
        dict(at=(1012, 270), plate=(290, 98), cut=44, haze=70, rag=dict(top=70), body=[(820, 200), (850, 250), (930, 285), (1008, 302), (1090, 285), (1170, 250), (1215, 180), (1100, 100), (900, 100)]),
        dict(at=(337, 652), plate=(290, 94), cut=30, haze=50, body=[(60, 560), (110, 640), (160, 690), (250, 690), (337, 712), (420, 690), (520, 690), (560, 640), (620, 560), (500, 400), (200, 400)]),
        dict(at=(1008, 655), plate=(290, 94), cut=34, haze=60, body=[(905, 690), (925, 590), (980, 545), (1050, 545), (1085, 590), (1092, 690), (1060, 712), (950, 712)]))),
    roots=dict(n=2, k=.42, glow=cold, pal=(16, 54), s=four(
        dict(at=(337, 264), plate=(286, 96), cut=22, haze=50, body=[(180, 200), (196, 150), (270, 150), (300, 240), (360, 240), (392, 150), (450, 140), (480, 205), (480, 320), (395, 320), (390, 280), (290, 280), (280, 312), (165, 312), (165, 260), (110, 260), (110, 215)]),
        dict(at=(1009, 264), plate=(286, 96), cut=22, haze=62, hole=400, body=[(800, 0), (790, 220), (850, 290), (905, 300), (930, 345), (1100, 345), (1120, 300), (1190, 270), (1230, 200), (1200, 0)]),
        dict(at=(337, 642), plate=(286, 96), cut=22, haze=62, hole=400, body=[(140, 500), (120, 640), (190, 690), (250, 715), (430, 715), (500, 690), (560, 640), (540, 500), (400, 400), (250, 400)]),
        dict(at=(1009, 642), plate=(286, 96), cut=22, haze=40, body=[(850, 560), (790, 640), (880, 660), (900, 690), (1000, 690), (1020, 660), (1040, 690), (1130, 690), (1120, 650), (1210, 640), (1150, 560), (1080, 470), (1060, 560), (960, 560), (940, 470)]))),
    eye=dict(n=4, k=.42, glow=lambda x: cold(x) | ((x[..., 1] > 190) & (x[..., 2] > 120)), pal=(20, 52), s=four(
        dict(at=(337, 262), plate=(300, 98), cut=22, haze=34, body=[(60, 305), (110, 255), (170, 130), (250, 80), (400, 50), (500, 120), (520, 200), (590, 310), (470, 300), (440, 290), (300, 296), (250, 330), (190, 290)]),
        dict(at=(1009, 262), plate=(300, 98), like=0, body=[(732, 305), (782, 255), (842, 130), (922, 80), (1072, 50), (1172, 120), (1192, 200), (1262, 310), (1142, 300), (1112, 290), (972, 296), (922, 330), (862, 290)]),
        dict(at=(337, 640), plate=(300, 98), like=0, body=[(60, 683), (110, 633), (170, 508), (250, 458), (400, 428), (500, 498), (520, 578), (590, 688), (470, 678), (440, 668), (300, 674), (250, 708), (190, 668)]),
        dict(at=(1009, 640), plate=(300, 98), cut=30, haze=56, body=[(790, 640), (842, 508), (922, 458), (1072, 428), (1172, 498), (1192, 578), (1222, 650), (1112, 664), (972, 668), (862, 660)]))),
    stag=dict(n=5, k=.5, glow=lambda x: (x[..., 1] > 170) & (x[..., 1] >= x[..., 0] * .92), pal=(22, 50), s=four(
        dict(at=(337, 302), plate=(196, 54), cut=70, haze=110, spin=1, body=[(190, 260), (200, 300), (260, 322), (420, 322), (480, 290), (510, 240), (400, 200), (250, 200)]),
        dict(at=(1009, 302), plate=(196, 54), cut=40, haze=100, spin=1, body=[(890, 200), (900, 262), (940, 262), (960, 322), (1000, 322), (1020, 300), (1085, 300), (1115, 306), (1120, 240), (1100, 160)]),
        dict(at=(337, 680), plate=(215, 56), cut=26, haze=34, hole=4000, fix=leafy, body=[(60, 690), (90, 690), (170, 700), (230, 704), (270, 700), (300, 700), (430, 694), (480, 704), (560, 690), (600, 690), (600, 400), (60, 400)]),
        dict(at=(1009, 680), plate=(196, 54), cut=56, haze=80, bits=5, body=[(930, 600), (940, 670), (960, 700), (990, 700), (1040, 670), (1100, 680), (1100, 600)]))),
    tortoise=dict(n=6, k=.42, glow=lambda x: golden(x) & (x[..., 0] > 200), pal=(12, 58), s=four(
        dict(at=(337, 282), cut=22, haze=30),
        dict(at=(1009, 282), cut=22, haze=30),
        dict(at=(337, 660), plate=(330, 98), cut=34, haze=62, body=[(120, 560), (135, 655), (200, 675), (230, 620), (300, 640), (290, 700), (420, 700), (440, 640), (470, 620), (490, 668), (550, 660), (540, 560)]),
        dict(at=(1009, 660), plate=(310, 90), cut=34, haze=56, body=[(770, 640), (800, 680), (860, 705), (1000, 690), (1030, 712), (1120, 712), (1190, 690), (1230, 660), (1200, 560), (850, 560)]))),
)
def quad(D, name):
    q = QUADS[name]; a = unstar(D, q['n']); parts, masks = {}, []
    for i, c in enumerate(q['s']):
        if not c: masks.append(None); continue
        x0, y0, x1, y1 = c['box']; p = a[y0:y1, x0:x1].copy(); h, w = p.shape[:2]; ax, ay = c['at'][0] - x0, c['at'][1] - y0; loc = lambda pts: area([(x - x0, y - y0) for x, y in pts], h, w)
        m = masks[c['like']] if 'like' in c else lit(p, c.get('cut', 24), c.get('haze', 0), c.get('hole', 60), c.get('bits', 8), c.get('gap', 110))
        if 'rag' in c: m = ragged(m, **c['rag'])
        if 'only' in c: m = m & loc(c['only'])
        for z in c.get('drop', []): m = m & ~loc(z)
        if 'fix' in c: p, m = c['fix'](p, m, ax, ay)
        masks.append(m); k = q['k'] * c.get('z', 1); size = round(w * k), round(h * k)
        def put(key, pp, mm):
            if mm.any(): parts[key] = (-round(ax * k), -round(ay * k), *shrink(pp, mm, *size))
        Y, X = np.mgrid[:h, :w]; low = ((X - ax) / c['plate'][0]) ** 2 + ((Y - ay) / c['plate'][1]) ** 2 < 1 if 'plate' in c else np.zeros((h, w), bool); low |= Y >= ay if 'plate' in c else False
        put(f'b{i}', p, m & (~low | loc(c['body'])) if 'body' in c else m & ~low)
        if 'lift' in c: low &= ~loc(c['body'])   # 선 것이 떠오르니 바닥에서는 뺀다
        if low.any(): put(f'g{i}', *(around(p, m & low, ax, ay) if c.get('spin') else (p, m & low)))
    parts = {k: (x, y, crisp(c, q.get('crisp', .4)), m) for k, (x, y, c, m) in parts.items()}; use = np.vstack([c[m] for _, _, c, m in parts.values()]); g = q['glow'](use); N, M = q['pal']; pal = np.vstack([shades(use[g], N), shades(use[~g], M)])
    save(name, pal, {k: (x, y, number(c, m, pal)) for k, (x, y, c, m) in parts.items()}, dict(hot=N)); write(name.upper(), pal, 'quadcol.js')
# 네 왕의 강림에 나오는 정령왕 넷: 정령왕 그림의 둘째 장면을 작게 줄인다. 왕마다 색을 따로 묶는다(pal의 몫)
def royals(D):
    parts, pal = {}, []
    for i, (el, k, n) in enumerate((('fire', .33, 20), ('water', .33, 20), ('wind', .32, 20), ('earth', .37, 24))):
        s, body, span, _ = F.figures(el, f'{D}/{el}.png'); x0, x1 = span[1]; y0, y1 = 130, 610; ax, ay = F.KINGS[el]['at'][1]; c, m = shrink(s[y0:y1, x0:x1], body[1][y0:y1, x0:x1], round((x1 - x0) * k), round((y1 - y0) * k)); c = crisp(c, .45); q = shades(c[m], n); parts[f'k{i}'] = (-round((ax - x0) * k), -round((ay - y0) * k), np.where(m, number(c, m, q) + sum(map(len, pal)), 0)); pal.append(q)
    save('royals', np.vstack(pal), parts, dict(hot=0)); write('ROYALS', np.vstack(pal), 'quadcol.js')
if __name__ == '__main__': royals(F.A[0]) if F.A[1] == 'royals' else quad(*F.A)
