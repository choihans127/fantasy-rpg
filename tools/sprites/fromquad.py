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
row = lambda y0, y1, w=336, n=4: [(i * w, y0, i * w + w, y1) for i in range(n)]   # 한 줄에 나란히 있는 네 장면
def four(*s, box=Q4): return [c and dict(c, box=b) for c, b in zip(s, box)]
# n 그림 번호, k 줄이는 비율, glow 빛나는 색(따로 묶어 코드가 움직인다), pal 빛나는 색과 나머지의 수, s 장면.
# one 따로 떼어 여럿 날릴 조각(네모, 윤곽, 잡는 자리, 밝기), add 작아서 묻히는 색, gain 어두운 그림을 밝히기, gz 마법진만 더 크게.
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
    chorus=dict(n=7, k=.55, glow=lambda x: x.max(-1) > 300, pal=(0, 80), s=four(
        dict(at=(168, 322), gz=1.45, plate=(130, 42), cut=70, haze=110, spin=1, body=[(106, 300), (112, 328), (168, 338), (226, 328), (236, 295), (250, 40), (90, 40)]),
        dict(at=(504, 322), gz=1.45, plate=(130, 42), cut=70, haze=110, spin=1, body=[(410, 296), (436, 326), (500, 336), (566, 328), (598, 298), (590, 40), (410, 40)]),
        dict(at=(841, 325), gz=1.45, plate=(130, 42), cut=60, haze=100, spin=1, body=[(708, 290), (730, 326), (790, 347), (860, 350), (940, 334), (972, 300), (950, 40), (700, 40)]),
        dict(at=(1177, 325), plate=(150, 46), cut=60, haze=100, body=[(1020, 290), (1050, 340), (1110, 372), (1190, 372), (1262, 356), (1330, 320), (1320, 20), (1030, 20)]), box=row(0, 378))),
    fireflies=dict(n=7, k=.62, glow=lambda x: x[..., 1] > 150, pal=(30, 34), one=dict(fly=((186, 490, 230, 534), [(190, 494), (224, 494), (224, 528), (190, 528)], (207, 512), 70)), s=four(
        *(dict(at=(x, 703), plate=(122, 42), cut=c, haze=h, bits=5, gain=1.35) for x, c, h in ((168, 46, 70), (504, 46, 70), (840, 44, 66), (1177, 46, 70))), box=row(378, 756))),
    seed=dict(n=8, k=.55, glow=lambda x: golden(x) & (x[..., 0] > 210), pal=(20, 56), s=four(
        dict(at=(168, 307), gz=1.3, plate=(158, 54), cut=64, haze=100, spin=1, body=[(85, 250), (80, 300), (120, 318), (168, 322), (220, 318), (255, 300), (250, 250), (168, 100)]),
        dict(at=(505, 307), gz=1.3, plate=(158, 54), cut=64, haze=100, spin=1, body=[(345, 260), (400, 300), (430, 322), (505, 330), (580, 322), (610, 300), (665, 260), (620, 40), (380, 40)]),
        dict(at=(842, 312), plate=(165, 52), cut=44, haze=74, body=[(680, 270), (760, 318), (842, 326), (920, 318), (1000, 270), (980, 10), (700, 10)]),
        dict(at=(1177, 312), plate=(165, 52), cut=44, haze=74, body=[(1080, 230), (1090, 318), (1180, 325), (1280, 318), (1275, 230)]), box=row(0, 378))),
    hand=dict(n=8, k=.57, glow=cold, pal=(14, 50), s=four(
        dict(at=(168, 692), plate=(156, 50), cut=40, haze=72, body=[(70, 600), (78, 690), (120, 705), (170, 716), (220, 706), (270, 690), (268, 620), (168, 480)]),
        dict(at=(503, 692), plate=(156, 50), cut=40, haze=72, body=[(430, 560), (426, 690), (460, 708), (503, 714), (560, 708), (585, 690), (580, 560)]),
        dict(at=(840, 692), plate=(156, 50), cut=40, haze=80, body=[(770, 560), (766, 690), (800, 708), (840, 714), (890, 708), (915, 690), (910, 560)]),
        dict(at=(1172, 692), plate=(156, 50), cut=40, haze=60, body=[(1110, 560), (1096, 690), (1130, 708), (1172, 712), (1230, 708), (1252, 690), (1240, 560)]), box=row(378, 756))),
    mushroom=dict(n=9, k=.6, glow=lambda x: x.max(-1) > 300, pal=(0, 82), s=four(
        dict(at=(168, 270), plate=(162, 74), cut=26, haze=44, body=[(50, 190), (50, 275), (80, 310), (130, 316), (250, 312), (300, 275), (300, 190), (168, 130)]),
        dict(at=(503, 270), plate=(162, 74), cut=26, haze=44, body=[(360, 230), (365, 262), (395, 300), (470, 306), (540, 306), (610, 300), (645, 255), (640, 130), (500, 60), (360, 150)]),
        dict(at=(840, 270), plate=(168, 76), cut=40, haze=90, hole=900, body=[(690, 260), (720, 305), (800, 318), (900, 318), (960, 300), (990, 250), (1005, 30), (690, 30)]),
        dict(at=(1175, 270), plate=(162, 74), cut=26, haze=50, body=[(1040, 190), (1050, 270), (1090, 310), (1250, 312), (1305, 270), (1305, 190), (1175, 80)]), box=row(0, 378))),
    shower=dict(n=9, k=.62, glow=cold, pal=(16, 62), one=dict(drop=((140, 510, 232, 644), [(146, 636), (176, 640), (206, 560), (226, 520), (196, 520), (150, 596)], (161, 622), 70), sprout=((420, 640, 484, 680), [(424, 642), (482, 642), (482, 676), (424, 676)], (452, 672), 60)), s=four(
        dict(at=(168, 640), plate=(162, 74), cut=26, haze=44, spin=1, drop=[[(0, 378), (336, 378), (336, 575), (0, 575)]]), None,
        dict(at=(840, 640), plate=(162, 74), cut=26, haze=44, body=[(700, 560), (706, 634), (745, 660), (770, 692), (840, 692), (925, 690), (940, 640), (985, 634), (985, 540), (840, 480)]),
        dict(at=(1175, 640), plate=(162, 74), cut=26, haze=44), box=row(378, 756))),
    shade=dict(n=10, k=.5, glow=lambda x: (x[..., 2] > 130) & (x[..., 2] > x[..., 1] * 1.4), pal=(18, 40), add=[(232, 160, 24), (255, 214, 72)], s=four(
        dict(at=(168, 305), plate=(138, 44), gain=1.3, cut=14, hole=1e6, body=[(40, 250), (60, 310), (168, 322), (280, 310), (300, 250), (168, 40)]),
        dict(at=(504, 305), plate=(138, 44), cut=26, haze=40, hole=1e6, gain=1.7, body=[(360, 250), (420, 310), (504, 312), (600, 305), (650, 250), (640, 40), (370, 40)]),
        dict(at=(840, 305), plate=(138, 44), cut=36, hole=2000, gain=1.7, body=[(690, 200), (730, 318), (840, 332), (860, 300), (930, 290), (990, 260), (1000, 40), (690, 40)]),
        dict(at=(1177, 310), plate=(150, 48), gain=1.4, cut=14, hole=400, body=[(1050, 250), (1080, 300), (1177, 312), (1270, 300), (1300, 250), (1177, 40)]), box=row(0, 378))),
    fireball=dict(n=13, k=.5, glow=hot, pal=(26, 40), one=dict(fly=((0, 0, 288, 288), [(0, 0), (288, 0), (288, 288), (0, 288)], (205, 145), 62)), s=four(None,
        dict(at=(433, 215), plate=(140, 56), cut=60, haze=96, body=[(350, 100), (375, 212), (433, 232), (495, 212), (520, 100)]),
        dict(at=(720, 215), plate=(146, 58), cut=58, haze=92, hole=1e4, rag=dict(left=10, right=10), body=[(590, 180), (630, 228), (720, 244), (815, 228), (850, 180), (850, 0), (590, 0)]),
        dict(at=(1008, 215), plate=(140, 56), cut=34, haze=52), box=row(0, 288, 288))),
    iceball=dict(n=13, k=.43, glow=lambda x: x.min(-1) > 185, pal=(12, 52), one=dict(fly=((0, 288, 288, 576), [(0, 288), (288, 288), (288, 576), (0, 576)], (195, 436), 74)), s=four(None,
        dict(at=(433, 505), plate=(140, 52), cut=44, haze=70, body=[(350, 440), (375, 500), (433, 530), (495, 500), (520, 440), (480, 380), (380, 380)]),
        dict(at=(720, 505), plate=(146, 60), cut=56, haze=100, hole=2000, rag=dict(left=10, right=10, bottom=8), body=[(580, 440), (620, 530), (720, 556), (820, 530), (862, 440), (850, 300), (590, 300)]),
        dict(at=(1008, 505), plate=(140, 52), cut=52, haze=84, body=[(920, 440), (920, 500), (1000, 512), (1110, 500), (1110, 440)]), box=row(288, 576, 288))),
    manabolt=dict(n=13, k=.43, glow=lambda x: x.max(-1) > 200, pal=(28, 24), one=dict(fly=((0, 576, 288, 864), [(0, 576), (288, 576), (288, 864), (0, 864)], (200, 722), 74)), s=four(None,
        dict(at=(433, 777), plate=(142, 62), cut=70, haze=110, spin=1, body=[(390, 700), (400, 772), (433, 790), (475, 772), (480, 700)]),
        dict(at=(720, 777), plate=(146, 62), cut=74, haze=120, rag=dict(top=40, bottom=14, left=10, right=10), body=[(580, 740), (640, 790), (720, 806), (800, 790), (860, 740), (850, 580), (590, 580)]),
        dict(at=(1008, 777), plate=(140, 56), gain=1.5, cut=46, haze=76), box=row(576, 864, 288))),
    zap=dict(n=14, k=.4, glow=lambda x: x.max(-1) > 150, pal=(24, 14), s=four(
        dict(at=(128, 196), cut=74, haze=130, rag=dict(top=70)), dict(at=(384, 190), cut=74, haze=130, rag=dict(top=70, left=34, right=34, bottom=24)),
        dict(at=(640, 196), cut=70, haze=120, rag=dict(left=14, right=14)), dict(at=(896, 196), cut=70, haze=120), box=row(0, 256, 256))),
    breath=dict(n=14, k=.38, glow=lambda x: x.max(-1) > 300, pal=(0, 84), s=four(
        dict(at=(128, 440), cut=52, haze=84, rag=dict(top=64, left=64, right=64, bottom=64)), dict(at=(384, 440), cut=52, haze=84), dict(at=(640, 440), cut=56, haze=96), dict(at=(896, 440), cut=52, haze=84), box=row(256, 512, 256))),
    icicle=dict(n=14, k=.92, glow=lambda x: x.max(-1) > 300, pal=(0, 62), s=four(
        dict(at=(128, 679), plate=(128, 80), cut=54, haze=84), dict(at=(384, 676), plate=(1, 1), cut=54, haze=84, body=[(256, 512), (512, 512), (512, 768), (256, 768)]),
        dict(at=(640, 671), plate=(1, 1), cut=54, haze=84, body=[(512, 512), (768, 512), (768, 768), (512, 768)]), dict(at=(896, 676), plate=(1, 1), cut=54, haze=90, rag=dict(left=30, right=30, bottom=30), body=[(768, 512), (1024, 512), (1024, 768), (768, 768)]), box=row(512, 768, 256))),
    dome=dict(n=14, k=.54, glow=lambda x: x.max(-1) > 150, pal=(26, 20), s=four(
        dict(at=(128, 939), plate=(124, 58), cut=54, haze=70, drop=[[(0, 768), (256, 768), (256, 892), (0, 892)]]), dict(at=(384, 945), cut=54, haze=84), dict(at=(640, 945), cut=54, haze=78), dict(at=(896, 945), cut=40, haze=58, gain=1.3), box=row(768, 1024, 256))),
    lightdeer=dict(n=10, k=.44, glow=lambda x: golden(x) | (x.min(-1) > 190), pal=(40, 20), s=four(
        dict(at=(168, 679), plate=(138, 46), cut=70, haze=110, bits=4, body=[(90, 560), (110, 660), (168, 672), (230, 660), (250, 560)]),
        dict(at=(504, 679), plate=(138, 46), cut=80, haze=120, hole=1e6, spin=1, body=[(410, 560), (424, 690), (460, 690), (520, 672), (545, 690), (580, 690), (600, 600), (590, 440), (420, 440)]),
        dict(at=(840, 679), plate=(138, 46), cut=86, haze=130, hole=3000, spin=1, rag=dict(top=40), body=[(770, 560), (780, 660), (800, 676), (826, 676), (850, 660), (864, 690), (905, 690), (910, 560), (1000, 380), (700, 380)]),
        dict(at=(1177, 679), plate=(138, 46), cut=56, haze=90, bits=3, body=[(1080, 560), (1090, 660), (1177, 672), (1260, 660), (1280, 560)]), box=row(378, 756))),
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
        p = np.clip(p * c.get('gain', 1), 0, 255); masks.append(m); k = q['k'] * c.get('z', 1); size = round(w * k), round(h * k)
        def put(key, pp, mm, z=1, o=(ax, ay)):
            if mm.any(): parts[key] = (-round(o[0] * k * z), -round(o[1] * k * z), *shrink(pp, mm, *(round(v * z) for v in size)))
        Y, X = np.mgrid[:h, :w]; low = ((X - ax) / c['plate'][0]) ** 2 + ((Y - ay) / c['plate'][1]) ** 2 < 1 if 'plate' in c else np.zeros((h, w), bool); low |= Y >= ay if 'plate' in c else False
        put(f'b{i}', p, m & (~low | loc(c['body'])) if 'body' in c else m & ~low)
        if 'lift' in c: low &= ~loc(c['body'])   # 선 것이 떠오르니 바닥에서는 뺀다
        if low.any(): put(f'g{i}', *(around(p, m & low, ax, ay) if c.get('spin') else (p, m & low)), c.get('gz', 1))
    for key, ((x0, y0, x1, y1), pts, (u, v), cut) in q.get('one', {}).items(): p = a[y0:y1, x0:x1]; w, h = x1 - x0, y1 - y0; k = q['k']; parts[key] = (-round((u - x0) * k), -round((v - y0) * k), *shrink(p, (p.max(2) > cut) & area([(x - x0, y - y0) for x, y in pts], h, w), round(w * k), round(h * k)))
    parts = {k: (x, y, crisp(c, q.get('crisp', .4)), m) for k, (x, y, c, m) in parts.items()}; use = np.vstack([c[m] for _, _, c, m in parts.values()]); g = q['glow'](use); N, M = q['pal']; pal = np.vstack([shades(use[g], N), shades(use[~g], M)] if N else [shades(use, M)])
    if 'add' in q: pal = np.vstack([pal, q['add']])
    save(name, pal, {k: (x, y, number(c, m, pal)) for k, (x, y, c, m) in parts.items()}, dict(hot=N)); write(name.upper(), pal, 'quadcol.js')
# 네 왕의 강림에 나오는 정령왕 넷: 정령왕 그림의 둘째 장면을 작게 줄인다. 왕마다 색을 따로 묶는다(pal의 몫)
def royals(D):
    parts, pal = {}, []
    for i, (el, k, n) in enumerate((('fire', .33, 20), ('water', .33, 20), ('wind', .32, 20), ('earth', .37, 24))):
        s, body, span, _ = F.figures(el, f'{D}/{el}.png'); x0, x1 = span[1]; y0, y1 = 130, 610; ax, ay = F.KINGS[el]['at'][1]; c, m = shrink(s[y0:y1, x0:x1], body[1][y0:y1, x0:x1], round((x1 - x0) * k), round((y1 - y0) * k)); c = crisp(c, .45); q = shades(c[m], n); parts[f'k{i}'] = (-round((ax - x0) * k), -round((ay - y0) * k), np.where(m, number(c, m, q) + sum(map(len, pal)), 0)); pal.append(q)
    save('royals', np.vstack(pal), parts, dict(hot=0)); write('ROYALS', np.vstack(pal), 'quadcol.js')
# 달려가는 정령과 혼령: 한 마리에 두 동작(k{번호}{동작}). 칸(네모), 발밑의 자리, 줄이는 비율, 남길 밝기
def cells(n, ys, at, k, cut, haze, m=4): return [[(n, (i * 336, y0, i * 336 + 336, y1), (i * 336 + 168, b), k, cut, haze) for (y0, y1), b in zip(ys, at)] for i in range(m)]
RUNS = dict(parade=(cells(11, [(0, 378), (378, 756)], (328, 683), .42, 44, 90), 82, 1),
    spooks=(cells(12, [(0, 378), (378, 756)], (332, 716), .4, 44, 60, 3) + [[(15, (0, 60, 660, 650), (350, 628), .21, 44, 60), (15, (680, 60, 1250, 650), (987, 628), .21, 44, 60)]], 82, 1.2))
def run(D, name):
    beasts, N, gain = RUNS[name]; parts = {}
    for i, b in enumerate(beasts):
        for j, (n, (x0, y0, x1, y1), (ax, ay), k, cut, haze) in enumerate(b): p = unstar(D, n)[y0:y1, x0:x1]; m = lit(p, cut, haze, 1e6, 12); w, h = round((x1 - x0) * k), round((y1 - y0) * k); c, m = shrink(np.clip(p * gain, 0, 255), m, w, h); parts[f'k{i}{j}'] = (-round((ax - x0) * k), -round((ay - y0) * k), crisp(c, .45), m)
    pal = shades(np.vstack([c[m] for _, _, c, m in parts.values()]), N); save(name, pal, {k: (x, y, number(c, m, pal)) for k, (x, y, c, m) in parts.items()}, dict(hot=0)); write(name.upper(), pal, 'quadcol.js')
if __name__ == '__main__': run(*F.A) if F.A[1] in RUNS else royals(F.A[0]) if F.A[1] == 'royals' else quad(*F.A)
