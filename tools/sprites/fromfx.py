"""보내 준 스킬 그림(검은 배경)을 효과의 도트로 줄여 자료로 만든다. 원본 그림은 저장소에 두지 않는다. Pillow, numpy, scipy가 있어야 한다
python3 tools/sprites/fromfx.py castle 성.png 성_네장면.png   → js/fine/art/castle.js (천년 요새: 건물 조각, 둘레의 바위, 무너진 성)
python3 tools/sprites/fromfx.py blaze 불_네장면.png           → js/fine/art/blaze.js (불의 정령: 소용돌이, 불기둥, 터지는 불, 불씨)
python3 tools/sprites/fromfx.py march 병정.png 병정_반대발.png        → js/fine/art/march.js (만군의 행군: 병정 넷의 걸음 여덟 장)
python3 tools/sprites/fromfx.py organ 오르간.png 오르간_네장면.png   → js/fine/art/organ.js (마지막 악장: 오르간, 부서지는 오르간, 바닥의 오선, 음표)
--look 폴더를 붙이면 조각마다의 그림을 그 폴더에 둔다. 자료의 모양은 js/fine/art.js에 있다"""
import sys, zlib, base64, json
import numpy as np
from PIL import Image, ImageDraw
from scipy import ndimage as nd
A = sys.argv[1:]; LOOK = A.pop(A.index('--look') + 1) if '--look' in A else None; A = [a for a in A if a != '--look']
OUT = __file__.rsplit('/tools/', 1)[0] + '/js/fine/art/' if '/tools/' in __file__ else 'js/fine/art/'

def save(name, pal, sheets, more={}):
    """sheets: 이름 → (x, y, 색 번호 그림). 빈 가장자리를 잘라 한 줄로 이어 압축한다"""
    meta, raw = {}, b''
    for k, (x, y, im) in sheets.items():
        ys, xs = np.where(im > 0); y0, y1, x0, x1 = ys.min(), ys.max() + 1, xs.min(), xs.max() + 1; c = im[y0:y1, x0:x1].astype('uint8'); meta[k] = [int(x + x0), int(y + y0), int(x1 - x0), int(y1 - y0)]; raw += c.tobytes()
        if LOOK: P = np.vstack([[255, 0, 255], np.array(pal)]).astype('uint8'); Image.fromarray(P[np.minimum(c, len(pal))]).resize(((x1 - x0) * 2, (y1 - y0) * 2), 0).save(f'{LOOK}/{name}-{k}.png')
    var = dict(castle='STONE', march='BAND', organ='PIPES').get(name)
    if var: import re; f = OUT + '../drawn.js'; t = open(f).read(); open(f, 'w').write(re.sub(var + r' = \[.*?\]', var + ' = [' + ', '.join("'#%02x%02x%02x'" % tuple(int(v) for v in c) for c in pal) + ']', t, count=1))
    z = zlib.compressobj(9, zlib.DEFLATED, -15); b = base64.b64encode(z.compress(raw) + z.flush()).decode()
    open(OUT + name + '.js', 'w').write(f'// tools/sprites/fromfx.py가 만든 파일. 손으로 고치지 않는다\nexport default {{ sheets: {json.dumps(meta)}, more: {json.dumps(more)}, data: \'{b}\' }};\n'); print(name, len(b) // 1024, 'KB', meta)

def castle(big, strip):
    a = np.array(Image.open(big).convert('RGB').resize((576, 432), Image.BOX)).astype(float); W, H = 576, 432
    V = lambda pts: [(x / 3 + 40, y / 3) for x, y in pts]   # 아래의 자리는 그림을 x 40부터 세 배로 키워 읽은 것이다
    def poly(pts): m = Image.new('L', (W, H)); ImageDraw.Draw(m).polygon(V(pts), fill=1); return np.array(m) > 0
    # 건물 조각: 뒤에서 앞으로. [윤곽, 땅에 닿는 줄의 두 끝]. 솟을 때 이 줄 아래는 땅속이다
    PARTS = [[[(405, 560), (545, 540), (545, 712), (405, 772)], (405, 768, 540, 708)], [[(940, 540), (1085, 565), (1085, 772), (940, 712)], (945, 708, 1085, 768)],
        [[(308, 495), (432, 495), (430, 600), (412, 640), (412, 775), (322, 775), (325, 600), (308, 580)], (0, 772, 1500, 772)], [[(1100, 380), (1135, 380), (1190, 555), (1166, 600), (1168, 765), (1078, 775), (1068, 590), (1050, 555)], (0, 772, 1500, 772)],
        [[(725, 30), (760, 30), (830, 255), (862, 290), (862, 430), (862, 832), (628, 832), (628, 290), (665, 250)], (0, 832, 1500, 832)],
        [[(575, 200), (610, 200), (697, 235), (697, 285), (606, 292), (676, 465), (664, 500), (642, 550), (636, 836), (520, 836), (522, 765), (540, 560), (522, 500), (507, 468), (576, 290)], (0, 834, 1500, 834)], [[(880, 200), (910, 200), (1003, 235), (1003, 292), (912, 292), (982, 465), (966, 500), (948, 550), (962, 765), (966, 836), (848, 836), (856, 550), (832, 500), (813, 468), (884, 290)], (0, 834, 1500, 834)],
        [[(386, 842), (548, 900), (552, 1125), (386, 1040)], (386, 1020, 552, 1100)], [[(1104, 830), (942, 895), (940, 1125), (1104, 1040)], (940, 1100, 1104, 1020)], [[(636, 890), (856, 890), (856, 1125), (636, 1125)], (0, 1122, 1500, 1122)],
        [[(355, 625), (382, 625), (436, 790), (420, 825), (394, 860), (394, 1040), (306, 1040), (326, 825), (302, 790)], (0, 1030, 1500, 1030)], [[(1058, 740), (1180, 740), (1178, 820), (1164, 850), (1178, 1040), (1098, 1040), (1098, 845), (1060, 820)], (0, 1030, 1500, 1030)],
        [[(530, 842), (648, 842), (648, 915), (634, 950), (642, 1125), (536, 1125), (550, 950), (532, 910)], (0, 1120, 1500, 1120)], [[(884, 730), (914, 730), (967, 885), (946, 935), (948, 1125), (846, 1125), (858, 930), (830, 885)], (0, 1120, 1500, 1120)]]
    FRONT = [(0, 985), (312, 985), (350, 988), (388, 1005), (425, 1003), (460, 996), (475, 1040), (482, 1068), (515, 1068), (532, 1108), (640, 1112), (655, 1098), (690, 1116), (800, 1116), (815, 1096), (855, 1104), (940, 1110), (958, 1082), (1008, 1068), (1022, 1024), (1060, 1022), (1095, 988), (1180, 985), (1500, 985)]
    rocks = poly(FRONT + [(1500, 1300), (0, 1300)]); lum = a.max(2)
    part = np.zeros((H, W), 'uint8')
    for i, (p, _) in enumerate(PARTS): part[poly(p) & ~rocks] = i + 1
    sky = (lum < 26); lab, n = nd.label(sky); size = nd.sum(sky, lab, range(1, n + 1)); sky = np.isin(lab, [i + 1 for i in range(n) if size[i] > 300])   # 둘레의 어둠
    part[sky] = 0
    for i in range(1, len(PARTS) + 1):   # 떨어져 나온 부스러기는 버린다
        l, n = nd.label(part == i); s = nd.sum(part == i, l, range(1, n + 1)); part[np.isin(l, [j + 1 for j in range(n) if s[j] < 30])] = 0
    # 깃발은 따로 떼어 나부끼게 하고, 가려졌던 지붕은 반대쪽을 비춰 메운다
    gold = a[..., 0] - a[..., 2] > 30; flag = {}
    for k, p in (('flagL', [(597, 226), (697, 226), (697, 292), (597, 285)]), ('flagR', [(904, 226), (1005, 226), (1005, 292), (904, 285)])):
        m = poly(p) & (gold | (part > 0)) & ~((a[..., 2] - a[..., 0] > 22)); flag[k] = (0, 0, m)
    whole = a.copy()
    for k in flag:
        for y, x in zip(*np.where(nd.binary_dilation(flag[k][2]) & poly([(597, 224), (700, 224), (700, 294), (597, 290), (597, 250)] if k == 'flagL' else [(904, 224), (1008, 224), (1008, 296), (904, 290)]))):
            mx = round(2 * 287.5 - x); ok = k == 'flagL' and x > 262 and part[y, mx] == 5; part[y, x] = 5 if ok else 0
            if ok: a[y, x] = a[y, mx]
    brown = (a[..., 0] - a[..., 2] > 26) & (a[..., 0] > a[..., 1]) & (lum < 150); part[brown & ((part == 3) | (part == 4) | (part == 11) | (part == 12)) & ~nd.binary_erosion(part > 0, iterations=3)] = 0
    yard = poly([(405, 770), (540, 700), (945, 700), (1085, 770), (1085, 860), (850, 905), (640, 905), (400, 860)]) & (part == 0)
    # 둘레의 바위와 먼지. 떠 있는 돌은 빼고(코드로 날린다) 가장자리의 옅은 먼지는 점을 섞어 끊는다
    Y, X = np.mgrid[:H, :W]; dith = ((X + Y * 2) % 4) * 7; ring = (part == 0) & ~yard & (lum > 44 + dith); l, n = nd.label(nd.binary_closing(ring | (part > 0) | yard)); s = nd.sum(ring, l, range(1, n + 1)); ring &= l == 1 + np.argmax(s)
    ring &= ~((Y < 262) & ((X < 148) | (X > 428))) | (Y > 262); ring &= ~((Y < 285) & (X < 122)); ring[(Y < 236)] = False
    # 무너진 성: 네 장면의 넷째. 게임의 점과 크기가 꼭 같다
    b = np.array(Image.open(strip).convert('RGB')).astype(float); R = np.zeros_like(a); y0, x0 = 170, 1009 - 119; R[:, :] = 0; h = min(H, b.shape[0] - y0); w = min(W, b.shape[1] - x0); R[:h, :w] = b[y0:y0 + h, x0:x0 + w]
    M = Image.new('L', (W, H)); ImageDraw.Draw(M).polygon([(x / 3 + 119, y / 3 + 156 - 170) for x, y in [(66, 830), (66, 790), (120, 750), (128, 690), (180, 715), (192, 650), (345, 610), (345, 520), (380, 505), (480, 505), (560, 565), (655, 555), (657, 620), (745, 685), (770, 660), (888, 680), (884, 800), (928, 790), (935, 1015), (860, 1040), (855, 1100), (790, 1150), (720, 1165), (610, 1165), (500, 1180), (430, 1195), (380, 1180), (300, 1140), (230, 1085), (150, 1055), (72, 1035)]], fill=1)
    ruin = (np.array(M) > 0) & (R.max(2) > 20); ruin = nd.binary_fill_holes(ruin)
    # 솟기 전의 땅: 앞쪽 바위의 결을 되풀이한다
    bed = poly([(330, 800), (520, 700), (950, 700), (1160, 800), (1170, 990), (950, 1110), (540, 1110), (320, 990)]); px = np.zeros_like(a); tx0, ty0 = 40 + 580 // 3, 1122 // 3; tw, th = 100, 31
    u = np.abs((X * 1 % (tw * 2)) - tw).clip(0, tw - 1); v = np.abs((Y % (th * 2)) - th).clip(0, th - 1); px = a[ty0 + v, tx0 + u] * .8
    # 색: 빛나는 금빛은 따로 묶어 식을 때 바꾼다
    def hot(x): return (x[..., 0] > 175) & (x[..., 0] - x[..., 2] > 75) & (x[..., 1] > 105)
    def kmeans(d, k, it=18):
        d = d[np.random.default_rng(1).permutation(len(d))[:30000]]; c = d[np.argsort(d.sum(1))][np.linspace(0, len(d) - 1, k).astype(int)].copy()
        for _ in range(it):
            i = ((d[:, None] - c[None]) ** 2).sum(2).argmin(1)
            for j in range(k):
                if (i == j).any(): c[j] = d[i == j].mean(0)
                else: c[j] = d[((d[:, None] - c[None]) ** 2).sum(2).min(1).argmax()]
        return c
    def sharp(x): bl = nd.gaussian_filter(x, (.9, .9, 0)); return np.clip(x + (x - bl) * .55, 0, 255)
    a, R, whole = sharp(a), sharp(R), sharp(whole); blue = lambda x: x[..., 2] - x[..., 0] > 22
    use = np.vstack([a[(part > 0) | yard | ring], R[ruin]]); B = use[blue(use)]; G = use[hot(use)]; rest = use[~blue(use) & ~hot(use)]
    pal = np.vstack([kmeans(G, 9), kmeans(B, 12), kmeans(rest, 42)]); order = np.r_[np.argsort(pal[:9].sum(1)), 9 + np.argsort(pal[9:21].sum(1)), 21 + np.argsort(pal[21:].sum(1))]; pal = pal[order]
    def index(x, m):
        o = np.zeros((H, W), 'uint8'); d = x[m]; W3 = np.array([.9, 1.2, .8]); o[m] = (((d[:, None] - pal[None]) * W3) ** 2).sum(2).argmin(1) + 1
        for _ in range(2):   # 혼자 튀는 점을 이웃의 색으로(줄여 적을 때 작아지고 깨끗해진다)
            q = pal[np.maximum(o, 1) - 1].sum(2); L, Rr = np.roll(o, 1, 1), np.roll(o, -1, 1); ql = np.roll(q, 1, 1); near = (np.abs(q - ql) < 34) & (L > 0) & (o > 0) & m & (o > 9) & (L > 9); odd = near & (X % 2 == _); o[odd] = L[odd]
        return o
    save('castle', pal, dict(part=(0, 0, part), fort=(0, 0, index(a, part > 0)), yard=(0, 0, index(a, yard)), bed=(0, 0, index(px, bed & (px.max(2) > 0))), ring=(0, 0, index(a, ring)), ruin=(0, 0, index(R, ruin)), **{k: (0, 0, index(whole, m)) for k, (_, _, m) in flag.items()}), dict(base=[[x0 / 3 + 40, y0 / 3, x1 / 3 + 40, y1 / 3] for _, (x0, y0, x1, y1) in PARTS], hot=9))

def blaze(strip):
    b = np.array(Image.open(strip).convert('RGB')).astype(float); k = .62
    pal = np.array([(58, 10, 14), (110, 16, 16), (172, 28, 16), (224, 68, 20), (246, 130, 30), (255, 190, 56), (255, 240, 150)])   # 어두운 빨강부터 밝은 노랑까지 일곱
    def cut(x0, y0, x1, y1, smoke=False):
        c = b[y0:y1, x0:x1]; w, h = round((x1 - x0) * k), round((y1 - y0) * k); s = np.dstack([np.array(Image.fromarray(c[..., i].astype('f')).resize((w, h), Image.BOX)) for i in range(3)])
        o = ((s[:, :, None] - pal[None, None]) ** 2).sum(3).argmin(2) + 1; o[s[..., 0] < 42] = 0; o[(s[..., 0] - s[..., 2] < 24)] = 0; return o.astype('uint8')
    save('blaze', pal, dict(swirl=(0, 0, cut(8, 220, 330, 522)), pillar=(0, 0, cut(344, 112, 666, 540)), burst=(0, 0, cut(679, 255, 1001, 582)), ember=(0, 0, cut(1016, 320, 1334, 520))), dict(k=k))
# 아래 둘이 함께 쓰는 것: 색 묶기, 다각형, 색 번호로 바꾸기
def shades(d, k, it=20):
    d = d[np.random.default_rng(1).permutation(len(d))[:30000]]; c = d[np.argsort(d.sum(1))][np.linspace(0, len(d) - 1, k).astype(int)].copy()
    for _ in range(it):
        i = ((d[:, None] - c[None]) ** 2).sum(2).argmin(1)
        for j in range(k): c[j] = d[i == j].mean(0) if (i == j).any() else d[((d[:, None] - c[None]) ** 2).sum(2).min(1).argmax()]
    return c[np.argsort(c.sum(1))]
def area(pts, h, w): m = Image.new('L', (w, h)); ImageDraw.Draw(m).polygon([tuple(p) for p in pts], fill=1); return np.array(m) > 0
def number(x, m, pal, first=0): o = np.zeros(m.shape, 'uint8'); d = x[m]; o[m] = (((d[:, None] - pal[None]) * np.array([.9, 1.2, .8])) ** 2).sum(2).argmin(1) + 1 + first; return o
def crisp(x, k=.5): return np.clip(x + (x - nd.gaussian_filter(x, (.9, .9, 0))) * k, 0, 255)
def keep(m, n): l, c = nd.label(m); s = nd.sum(m, l, range(1, c + 1)); return np.isin(l, [i + 1 for i in range(c) if s[i] >= n])

def march(one, two):
    K, N = 5, 8; A, B = [np.array(Image.open(f).convert('RGB')).astype(float) for f in (one, two)]; H, W = A.shape[:2]
    def cut(a):   # 둘레의 은은한 금빛은 빼고 사람만 남긴다. 금빛은 아래에서 점 하나짜리 테두리로 다시 두른다
        r, g, b = a[..., 0], a[..., 1], a[..., 2]; top = a.max(2); glow = (top < 12) | ((top < 165) & (r >= g - 2) & (g > r * .66) & (g < r * .9) & (b < r * .55)); glow = nd.binary_dilation(keep(nd.binary_opening(glow, np.ones((5, 5))), 120), iterations=2) & glow; return keep(~glow, 3000)
    ma, mb = cut(A), cut(B); rgba = lambda a, m: np.dstack([a * m[..., None], m * 255.]).astype('uint8')
    def piece(a, m, pts, dx=0): return Image.fromarray(rgba(a, m & area([(x + dx, y) for x, y in pts], H, W))[500:680, 430:640])   # 다리는 창병의 것을 모두 함께 쓴다
    P = dict(Anear=piece(A, ma, [(1066, 541), (1120, 541), (1127, 552), (1136, 568), (1146, 590), (1160, 620), (1197, 610), (1197, 672), (1138, 672), (1114, 613), (1104, 610), (1101, 590), (1078, 560)], -589), Bnear=piece(B, mb, [(474, 541), (521, 541), (523, 558), (513, 587), (503, 603), (488, 628), (503, 645), (503, 662), (468, 662), (446, 640), (464, 590), (472, 570)]),
        Afar=piece(A, ma, [(1078, 561), (1101, 590), (1103, 602), (1080, 625), (1094, 642), (1094, 662), (1062, 662), (1040, 640), (1064, 585)], -589), Bfar=piece(B, mb, [(523, 552), (540, 541), (566, 541), (580, 590), (586, 622), (618, 626), (618, 668), (556, 668), (534, 606), (534, 585)]))
    NH, FH, KN = (506 - 430, 530 - 500), (542 - 430, 530 - 500), dict(Anear=(540, 598), Bnear=(492, 592), Afar=(498, 590), Bfar=(558, 592))
    def leg(k, a, lift):   # 엉덩이를 축으로 돌리고, 디딘 발은 땅에 붙인다. 가려져 없는 허벅지는 바지 색으로 메운다
        hip = NH if 'near' in k else FH; im = Image.new('RGBA', P[k].size); d = ImageDraw.Draw(im); kn = (KN[k][0] - 430, KN[k][1] - 500); out, mid = (28, 30, 48, 255), (60, 72, 108, 255) if 'near' in k else (50, 58, 90, 255)
        for w, c in ((19, out), (16, mid)): d.line([hip, kn], fill=c, width=w * 2); d.ellipse([hip[0] - w, hip[1] - w, hip[0] + w, hip[1] + w], fill=c)
        im.alpha_composite(P[k]); im = im.rotate(a, Image.BICUBIC, center=hip); low = np.where(np.array(im)[..., 3] > 128)[0].max(); o = Image.new('RGBA', im.size); o.paste(im, (0, 162 - lift - low)); return o
    STEP = [[('Anear', 0, 0), ('Afar', 0, 2)], [('Anear', -14, 0), ('Afar', 16, 8)], [('Anear', -28, 0), ('Afar', 32, 16)], [('Bnear', 13, 0), ('Bfar', -10, 12)], [('Bnear', 0, 2), ('Bfar', 0, 0)], [('Bnear', 16, 8), ('Bfar', -14, 0)], [('Bnear', 32, 16), ('Bfar', -26, 0)], [('Anear', -10, 12), ('Afar', 13, 0)]]; BOB = [0, 7, 14, 7] * 2
    WHO = dict(flag=(229, 40, 385), spear=(521, 385, 725), drum=(829, 735, 958), horn=(1110, 1015, 1290)); out = {}
    hat = area([(147, 270), (165, 255), (215, 245), (206, 190), (218, 182), (236, 196), (254, 222), (253, 243), (275, 250), (279, 300), (278, 322), (289, 338), (275, 350), (168, 352), (160, 325), (155, 305)], H, W); fl = area([(50, 384), (40, 215), (90, 200), (138, 196), (145, 165), (200, 145), (352, 134), (319, 304), (270, 314), (270, 348), (152, 346), (140, 358)], H, W)
    flag = fl & ma & ~hat; i = nd.distance_transform_edt(~flag, return_distances=False, return_indices=True); cloth = A[i[0], i[1]]; cm = flag | (fl & hat & (np.mgrid[:H, :W][0] < 308)); Y, X = np.mgrid[:H, :W]
    for who, (cx, x0, x1) in WHO.items():
        inside = ma & (X >= x0) & (X < x1); legs = (Y > 541) & (X > cx - 75) & (X < cx + 90); prop = dict(flag=area([(258, 530), (276, 530), (274, 562), (256, 562)], H, W), spear=area([(385, 620), (385, 590), (470, 520), (490, 530)], H, W), drum=area([(832, 480), (960, 480), (960, 590), (870, 585), (846, 566)], H, W), horn=X < 0)[who]; body = inside & (~legs | prop)
        for n in range(N):
            a, m = A.copy(), body.copy(); im = Image.new('RGBA', (W + 80, H)); shift = cx - 521
            near, far = STEP[n]; im.alpha_composite(leg(*far), (430 + shift, 500)); im.alpha_composite(leg(*near), (430 + shift, 500)); top = Image.new('RGBA', im.size)
            if who == 'flag':   # 깃발은 깃대에서 멀수록 크게 물결친다
                m &= ~flag; s = np.sin(X / 24 + n / N * 2 * np.pi) * 10 * np.clip((345 - X) / 190, 0, 1); yy = np.clip(Y - s, 0, H - 1).round().astype(int); top.alpha_composite(Image.fromarray(rgba(cloth[yy, X], cm[yy, X])))
            sticks = []
            if who == 'drum':   # 북채를 번갈아 든다
                R = area([(906, 432), (935, 409), (944, 413), (938, 437), (938, 470), (922, 475), (916, 456), (899, 493), (886, 499), (882, 487), (903, 454)], H, W) & m; L = area([(828, 488), (868, 494), (882, 496), (882, 509), (866, 507), (828, 498)], H, W) & m
                for S, k, o in ((R, (0, .6, 1, .6, 0, 0, 0, 0)[n], 9), (L, (0, 0, 0, 0, 0, .6, 1, .6)[n], 11)):
                    if k: q = Image.fromarray(rgba(A, S)); sticks.append(q.transform(q.size, Image.AFFINE, (1, 0, 0, 0, 1, o * k)) if S is R else q.rotate(o * k, Image.BICUBIC, center=(828, 493))); a[S & (Y > 474)] = (244, 226, 186)
            top.alpha_composite(Image.fromarray(rgba(a, m))); [top.alpha_composite(q) for q in sticks]; im.alpha_composite(top, (0, 0)) if not BOB[n] else im.alpha_composite(top.transform(top.size, Image.AFFINE, (1, 0, 0, 0, 1, BOB[n])))
            z = np.array(im).astype(float); ox, oy = cx - 200, 664 - 620; z = z[oy:oy + 660, max(0, ox):max(0, ox) + 440]; z = np.pad(z, ((0, 660 - z.shape[0]), (max(0, -ox), 440), (0, 0)))[:, :440]
            q = z.reshape(132, K, 88, K, 4).mean((1, 3)); al = q[..., 3] / 255; c = q[..., :3] / np.maximum(al, .01)[..., None]; out[f'{who}{n}'] = (c, al > .46)
    allc = np.vstack([c[m] for c, m in out.values()]); pal = np.vstack([[(104, 74, 24), (206, 156, 56)], shades(allc, 54)]); sheets = {}
    for k, (c, m) in out.items(): o = number(crisp(np.where(m[..., None], c, 0), .25), m, pal[2:], 2); rim = nd.binary_dilation(m) & ~m; o[rim] = 2; far = nd.binary_dilation(rim | m) & ~m & ~rim; o[far & (sum(np.mgrid[:132, :88]) % 2 == 0)] = 1; sheets[k] = (-40, -124, o)
    save('march', pal, sheets)

def organ(big, strip):
    a = np.array(Image.open(big).convert('RGB')).astype(float); s = np.array(Image.open(strip).convert('RGB')).astype(float); H, W = a.shape[:2]; gold = lambda x: (x[..., 0] - x[..., 2] > 50) & (x[..., 1] > x[..., 0] * .6)
    # 오르간. 윤곽 안만 쓰고 둘레의 불티와 바닥의 오선은 뺀다
    body = area([(203, 310), (222, 296), (230, 232), (242, 290), (262, 288), (278, 284), (316, 272), (322, 250), (330, 205), (345, 202), (364, 202), (388, 226), (398, 212), (400, 180), (408, 178), (416, 220), (442, 222), (450, 190), (456, 138), (466, 168), (488, 158), (434, 90), (428, 40), (486, 90), (510, 92), (536, 90), (612, 58), (614, 90), (586, 130), (546, 160), (566, 155), (574, 172), (618, 180), (625, 136), (634, 180), (640, 190), (634, 258), (656, 262), (680, 280), (736, 284), (743, 242), (752, 284), (757, 292), (752, 378), (792, 394), (800, 336), (812, 394), (852, 400), (846, 500), (842, 720), (852, 760), (850, 838), (808, 858), (776, 842), (694, 900), (616, 880), (562, 910), (500, 884), (478, 906), (272, 850), (270, 818), (242, 808), (242, 792), (186, 770), (186, 712), (206, 700), (212, 360)], H, W)
    lum = a.max(2); m = body & ~keep((lum < 24) & ~nd.binary_erosion(body, iterations=26), 40); m &= ~(keep((lum < 120) & (a[..., 0] >= a[..., 1]) & (a[..., 1] > a[..., 0] * .62) & (a[..., 2] < a[..., 0] * .62), 30) & (np.mgrid[:H, :W][0] < 168)); m = keep(m, 4000)
    def down(x, m, w, h): q = np.dstack([x * m[..., None], m * 255.]); q = np.dstack([np.array(Image.fromarray(q[..., i].astype('f')).resize((w, h), Image.BOX)) for i in range(4)]); al = q[..., 3] / 255; return q[..., :3] / np.maximum(al, .01)[..., None], al > .5
    O, Om = down(a, m, W // 4, H // 4)
    # 부서지는 오르간(네 장면의 넷째). 폭과 높이의 비율이 조금 달라 큰 그림에 맞춘다
    sx, bx, sy, by = .3632, 984, .449, 178; X0, Y0 = int(bx - 60 * sx), int(by - 60 * sy); w, h = int((W + 120) * sx), int((820 + 260) * sy); c = s[Y0:Y0 + h, X0:X0 + w]; c = np.pad(c, ((0, h - c.shape[0]), (0, w - c.shape[1]), (0, 0)))
    yy, xx = np.mgrid[:h, :w]; by0 = yy + Y0; l = c.max(2); ring = ((xx + X0 - 1172) / 153.) ** 2 + ((by0 - 535) / 82.) ** 2; solidm = (l > 30) & ~((by0 > 490) & ~area([(x * sx + bx - X0, y * sy + by - Y0) for x, y in [(186, 690), (186, 772), (242, 810), (272, 850), (478, 908), (500, 886), (562, 912), (616, 882), (694, 902), (776, 844), (808, 860), (852, 838), (852, 690)]], h, w)); solidm &= (by0 < 600) & (xx + X0 > 1020) & ~keep((l < 150) & (c[..., 1] > c[..., 0] * .66) & (c[..., 2] < c[..., 0] * .5) & (nd.gaussian_gradient_magnitude(l, 1) < 16), 14); solidm = keep(solidm, 5)
    tw, th = round((W + 120) / 4), round(1080 / 4); q = np.dstack([c, solidm * 255.]); q = np.dstack([np.array(Image.fromarray(q[..., i].astype('f')).resize((tw, th), Image.BICUBIC)) for i in range(4)]); R, Rm = np.clip(q[..., :3], 0, 255), (q[..., 3] > 120)
    # 바닥의 오선: 첫 장면. 뒤쪽은 오르간에 가려 앞쪽을 반 바퀴 돌려 쓴다
    cx, cy = 173, 535; r = s[cy - 90:cy + 91, cx - 160:cx + 161]; ry, rx = np.mgrid[-90:91, -160:161]; lit = (r.max(2) > np.where((rx / 149.) ** 2 + (ry / 80.) ** 2 < .52, 205, 118)) & gold(r); front = (ry > 0) & ~((np.abs(rx) < 97) & (ry < 31)); flip = r[::-1, ::-1]; fm = (lit & front)[::-1, ::-1]; side = (np.abs(rx) > 100) & ((rx / 149.) ** 2 + (ry / 80.) ** 2 > .42) & (ry > -40); G = np.where((front | side)[..., None], r, flip); Gm = np.where(front | side, lit, fm)
    # 음표 일곱: 셋째 장면의 절정에서
    NOTE = [(719, 232, 740, 268), (770, 180, 790, 212), (903, 180, 924, 212), (929, 218, 950, 262), (939, 264, 969, 294), (957, 299, 982, 332), (688, 314, 710, 348), (697, 378, 722, 408)]; notes = [s[y0:y1, x0:x1] for x0, y0, x1, y1 in NOTE]
    O, R = crisp(O, .5), crisp(R, .3); g1 = np.vstack([G[Gm]] + [n[(n.max(2) > 150) & gold(n)] for n in notes]); band = (rx / 149.) ** 2 + (ry / 80.) ** 2; Gm &= band > .5; use = np.vstack([O[Om], R[Rm]]); hot = gold(use) & (use[:, 0] > 120)
    gem = O[24:42, 121:136].reshape(-1, 3); gem = gem[(gem[:, 2] > gem[:, 1] + 6) & (gem[:, 0] > 90)]; pal = np.vstack([shades(g1, 6), shades(use[hot], 14), shades(use[~hot], 42), shades(gem, 4)])
    lines = Image.new('L', (642, 362)); d = ImageDraw.Draw(lines); P = lambda f, q: (321 + np.cos(q) * 298 * f, 181 + np.sin(q) * 160 * f)
    for f, w in ((.66, 3), (.61, 2), (.34, 2)): d.line([P(f, q) for q in np.linspace(0, 2 * np.pi, 200)], fill=255, width=w)
    for o in (0, np.pi / 3): d.line([P(.61, np.pi / 2 + o + q * 2 * np.pi / 3) for q in (0, 1, 2, 0)], fill=255, width=2)
    inner = np.array(lines.resize((321, 181), Image.BOX)) > 90; star = number(G, Gm, pal[:6]); star[inner & (star == 0)] = 3   # 안쪽의 별과 고리는 새로 긋는다
    sh = dict(organ=(-128, -194, number(O, Om, pal[6:], 6)), ruin=(-128 - 15, -194 - 15, number(R, Rm, pal[6:], 6)), ring=(-160, -90, star))
    for i, n in enumerate(notes): v = keep((n.max(2) > 150) & gold(n), 30); sh[f'note{i}'] = (-n.shape[1] // 2, -n.shape[0] // 2, number(n, v, pal[:6]))
    save('organ', pal, sh, dict(gold=6, hot=20))
{'castle': castle, 'blaze': blaze, 'march': march, 'organ': organ}[A[0]](*A[1:])
