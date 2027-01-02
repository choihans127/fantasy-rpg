"""보내 준 스킬 그림(검은 배경)을 효과의 도트로 줄여 자료로 만든다. 원본 그림은 저장소에 두지 않는다. Pillow, numpy, scipy가 있어야 한다
python3 tools/sprites/fromfx.py castle 성.png 성_네장면.png   → js/fine/art/castle.js (천년 요새: 건물 조각, 둘레의 바위, 무너진 성)
python3 tools/sprites/fromfx.py king fire 네장면.png            → js/fine/art/fire.js (불·물·바람·땅의 정령왕: fire, water, wind, earth. 모이기, 솟기, 터지기, 흩어지기와 마법진)
python3 tools/sprites/fromfx.py march 병정.png 병정_반대발.png        → js/fine/art/march.js (만군의 행군: 병정 넷의 걸음 여덟 장)
python3 tools/sprites/fromfx.py organ 오르간.png 오르간_네장면.png   → js/fine/art/organ.js (마지막 악장: 오르간, 부서지는 오르간, 바닥의 오선, 음표)
python3 tools/sprites/fromfx.py world 세계수.png 세계수_네장면.png    → js/fine/art/world.js (세계수 강림: 나무, 새싹, 흩어지는 나무, 바위와 마법진)
python3 tools/sprites/fromfx.py seasons 네계절.png               → js/fine/art/seasons.js (네 계절의 춤: 계절마다의 나무와 마법진, 겨울 얼음)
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
def shrink(x, m, w, h, how=Image.BOX):   # 남길 곳만 줄인다. 가장자리에 둘레의 어둠이 섞이지 않는다
    q = np.dstack([x * m[..., None], m * 255.]); q = np.dstack([np.array(Image.fromarray(q[..., i].astype('f')).resize((w, h), how)) for i in range(4)]); al = q[..., 3] / 255; return np.clip(q[..., :3] / np.maximum(al, .01)[..., None], 0, 255), al > .5
def write(var, pals, file='drawn.js'):   # js/fine/drawn.js(네 장면의 그림은 quadcol.js)의 색 줄을 바꾼다
    import re; f = OUT + '../' + file; t = open(f).read(); row = lambda p: '[' + ', '.join("'#%02x%02x%02x'" % tuple(int(v) for v in c) for c in p) + ']'; s = row(pals) if np.ndim(pals) == 2 else '[' + ', '.join(row(p) for p in pals) + ']'; t, n = re.subn(r'(\b' + var + r' = ).*?' + r'\]' * np.ndim(pals[0]) + r'(?=[,;])', lambda m: m[1] + s, t, count=1); assert n; open(f, 'w').write(t)
golden = lambda x: (x[..., 0] > 165) & (x[..., 0] - x[..., 2] > 75) & (x[..., 0] > x[..., 1] * 1.08) & (x[..., 1] > x[..., 0] * .5)
magic = lambda x: (x[..., 1] > 130) & (x[..., 1] > x[..., 0] * 1.3) & (x[..., 2] > x[..., 1] * .34)

def world(big, strip):
    a = np.array(Image.open(big).convert('RGB')).astype(float); s = np.array(Image.open(strip).convert('RGB')).astype(float); H, W = a.shape[:2]; lum = a.max(2); N = 256; Y, X = np.mgrid[:H, :W]
    grey = (a.max(2) - a.min(2) < 16) & (X > 872) & (X < 934) & (Y > 874) & (Y < 934)   # 그림 도구의 별 표시
    # 나무: 잎과 가지와 줄기. 땅에 누운 뿌리는 바닥 그림에 둔다
    trunk = area([(430, 440), (600, 440), (590, 520), (596, 600), (606, 650), (622, 690), (600, 722), (560, 742), (512, 748), (462, 742), (424, 722), (408, 690), (428, 650), (440, 600), (446, 520)], H, W)
    crown = (lum > 30) & (Y < 600) & area([(90, 380), (150, 170), (300, 80), (500, 40), (700, 80), (850, 190), (925, 350), (880, 500), (800, 530), (690, 548), (590, 560), (440, 560), (360, 600), (330, 592), (240, 556), (130, 480)], H, W); vine = (lum > 62) & (a[..., 2] < a[..., 1] * .62) & (a[..., 1] > a[..., 0] * .8); crown &= (Y < 486) | vine; tree = keep((crown & ((Y > 486) | nd.binary_opening(crown, np.ones((5, 5))))) | trunk, 90) & ~(nd.binary_opening(lum < 26, np.ones((5, 5))) & ~trunk); tree &= keep(tree, 700) | (Y > 486); tree |= nd.binary_closing(tree, np.ones((5, 5))) & (Y < 470)
    O, Om = shrink(a, tree, N, N)
    # 바닥: 바위와 마법진과 뿌리. 둘레의 옅은 먼지는 뺀다(코드로 피운다)
    inner = ((X - 511) / 306.) ** 2 + ((Y - 748) / 158.) ** 2 < 1; rock = (lum > 46) & ~grey & ((Y > 720) | (((X - 512) / 400.) ** 2 + ((Y - 770) / 235.) ** 2 < 1)) & ~((Y < 604) & (np.abs(X - 480) < 190)); haze = (nd.gaussian_gradient_magnitude(nd.gaussian_filter(lum, 1), 1.5) < 5) & (lum < 120) & ((X < 190) | (X > 840)); rock = keep(nd.binary_opening(rock & ~haze, np.ones((3, 3))), 400)
    G, Gm = shrink(a, (rock | inner) & ~(trunk & (Y < 690)), N, N)
    # 첫 장면: 가려지는 마법진과 새싹. 마법진의 크기를 큰 그림에 맞춘다
    sx, sy, cx, cy = 100 / 298, 53 / 152, 172.5, 554; x0, y0 = int(round(cx - 511 * sx)), int(round(cy - 748 * sy)); w, h = round(W * sx), round(H * sy); c = np.zeros((h, w, 3)); u0 = max(0, -x0); part = s[y0:y0 + h, max(0, x0):max(0, x0) + w - u0]; c[:part.shape[0], u0:u0 + part.shape[1]] = part
    B, _ = shrink(c, np.ones((h, w), bool), N, N, Image.BICUBIC); yy, xx = np.mgrid[:N, :N]; Bm = ((xx - 127.7) / 76.) ** 2 + ((yy - 187) / 39.5) ** 2 < 1
    sp = s[418:536, 128:212]; r, g, b = sp[..., 0], sp[..., 1], sp[..., 2]; sm = keep((g > np.where(np.mgrid[:118, :84][0] > 50, 150, 96)) & (g > r * 1.08) & (g > b * 1.2), 120) & area([(0, 0), (84, 0), (84, 62), (62, 66), (58, 84), (54, 112), (36, 112), (30, 96), (36, 70), (24, 54), (0, 46)], 118, 84); S, Sm = shrink(sp, sm, round(84 * .8), round(118 * .8), Image.BICUBIC)
    # 넷째 장면: 잎이 흩어진 나무
    k = .46; x1, y1 = 1170 - 165, 470 - 290; q = s[y1:y1 + 380, x1:x1 + 330]; l = q.max(2); qy, qx = np.mgrid[:q.shape[0], :q.shape[1]]; col = (q.max(2) - q.min(2)); tr = area([(128, 196), (150, 200), (168, 214), (186, 204), (206, 190), (212, 204), (198, 232), (196, 280), (200, 330), (222, 364), (165, 372), (110, 364), (134, 330), (138, 280), (138, 236)], 380, 330); qm = (((l > 78) & (col > 34)) | keep((l > 50) & (q[..., 0] > q[..., 1] * .72) & (qy < 290) | (tr & (l > 26)), 900) & (qy > 90) | ((l > 26) & tr)) & (qy < 366); qm &= ~((qy > 300) & ~area([(134, 290), (200, 290), (225, 366), (105, 366)], 380, 330)); qm = keep(qm, 4)
    R, Rm = shrink(q, qm, round(330 * .25 / .42), round(380 * .25 / k), Image.BICUBIC); ox, oy = -round(165 * .25 / .42), round((590 - 748) * .25 - 290 * .25 / k)
    O, G, B, R, S = crisp(O, .45), crisp(G, .45), crisp(B, .3), crisp(R, .3), crisp(S, .3); use = np.vstack([O[Om], G[Gm], B[Bm], R[Rm], S[Sm]]); A_, M_ = golden(use), magic(use) & ~golden(use); pal = np.vstack([shades(use[A_], 7), shades(use[M_ & (use[:, 2] > use[:, 1] * .5)], 5), shades(use[M_ & (use[:, 2] <= use[:, 1] * .5)], 5), shades(use[(use[:, 0] > 175) & (use[:, 2] > use[:, 1] * .98)], 3), shades(np.vstack([O[Om], R[Rm]])[~(golden(np.vstack([O[Om], R[Rm]])) | magic(np.vstack([O[Om], R[Rm]])))], 40), shades(G[Gm][~(golden(G[Gm]) | magic(G[Gm]))], 16)])
    save('world', pal, dict(tree=(-128, -187, number(O, Om, pal)), ground=(-128, -187, number(G, Gm, pal)), bed=(-128, -187, number(B, Bm, pal)), sprout=(-round(45 * .8), -round(112 * .8), number(S, Sm, pal)), ruin=(ox, oy, number(R, Rm, pal))), dict(gold=7, magic=17, pink=20)); write('WORLD', pal)

def seasons(strip):
    s = np.array(Image.open(strip).convert('RGB')).astype(float); CX = (171, 169, 170, 167.5); pals, sheets = [], {}; h, w = 480, 336
    half = lambda pts, dx=0: [(x / 2 + dx, y / 2) for x, y in pts]   # 아래의 자리는 계절마다 잘라 두 배로 키워 읽은 것이다
    CROWN = [(232, 58), (262, 52), (300, 48), (338, 32), (398, 38), (414, 68), (452, 72), (490, 96), (496, 136), (562, 136), (574, 185), (598, 215), (594, 262), (634, 283), (660, 330), (646, 365), (660, 395), (628, 434), (574, 436), (590, 460), (574, 490), (480, 494), (410, 492), (410, 530), (418, 560), (408, 620), (400, 660), (408, 692), (424, 722), (404, 752), (342, 764), (292, 752), (272, 726), (284, 692), (300, 650), (306, 620), (322, 580), (306, 500), (294, 470), (240, 500), (190, 506), (104, 486), (100, 440), (56, 436), (16, 405), (20, 345), (18, 300), (56, 240), (112, 226), (106, 180), (136, 150), (130, 112), (190, 96), (228, 100)]
    BARE = [(70, 140), (200, 95), (400, 80), (480, 90), (590, 180), (630, 310), (600, 420), (565, 480), (470, 520), (420, 530), (410, 560), (404, 620), (400, 660), (410, 692), (424, 722), (404, 752), (336, 764), (286, 752), (266, 726), (276, 692), (272, 640), (300, 600), (320, 570), (270, 500), (190, 560), (150, 560), (90, 470), (30, 430), (20, 270)]
    ICE = [[(58, 700), (100, 612), (200, 645), (200, 708), (140, 722)], [(460, 712), (470, 650), (530, 604), (572, 660), (570, 714), (510, 722)], [(70, 905), (110, 800), (220, 870), (215, 902), (140, 912)], [(460, 905), (480, 830), (530, 798), (590, 880), (580, 905), (520, 912)]]
    for i in range(4):
        x = s[150:150 + h, 336 * i:336 * i + w]; l = x.max(2); Y, X = np.mgrid[:h, :w]; sat = l - x.min(2); pol = area(half(BARE if i == 3 else CROWN), h, w); low = area(half([(284, 640), (400, 640), (424, 722), (404, 752), (342, 764), (292, 752), (272, 726)]), h, w)
        m = pol & (l > 34)
        if i == 3: stem = area(half([(310, 480), (404, 480), (408, 560), (402, 620), (400, 660), (420, 722), (404, 752), (342, 764), (292, 752), (272, 726), (288, 640), (308, 610), (322, 570)]), h, w); m = pol & ((l > 58) | stem) & ~((X > 212) & (Y > 236)) & ~((X < 134) & (Y > 276)); m = keep(nd.binary_opening(m, np.ones((2, 2))), 900); m |= nd.binary_dilation(m, iterations=2) & (l < 60) & pol & ~((X > 212) & (Y > 236))
        elif i == 1: m |= (Y < 296) & (Y > 200) & (x[..., 1] > x[..., 0] * 1.18) & (x[..., 1] > 64) & (sat > 30) & (X > 45) & (X < 285)
        m = keep(m | low, 700 if i != 1 else 40); O, Om = shrink(x, m, w // 2, h // 2)
        # 바닥: 안쪽은 뿌리까지 그대로, 바깥은 빛나는 줄과 꽃만
        cx, cy = CX[i], 385; r = ((X - cx) / 149.) ** 2 + ((Y - cy) / 77.) ** 2; inner = ((X - cx) / 92.) ** 2 + ((Y - cy) / 47.) ** 2 < 1; lit = (l > (150, 120, 170, 150)[i]) & (Y > 300) & (r < 1.22) & ~((X > 196) & (Y > 456) & (i == 3) & (sat < 26)); g = inner | keep(lit, 12); g &= ~((Y < 327) & (np.abs(X - cx) < 78) & (i in (0, 3))); g &= ~((Y < 335) & (np.abs(X - cx) < 36) & ~inner)
        G, Gm = shrink(x, g, w // 2, h // 2); O, G = crisp(O, .35), crisp(G, .35); gp, op = G[Gm], O[Om]; pal = np.vstack([shades(gp[gp.max(1) > 120], 14), shades(op, 38), shades(gp[gp.max(1) <= 120], 10)]); ox, oy = -round(cx / 2), -round(cy / 2); ice = {}
        if i == 3:
            for j, p in enumerate(ICE): im, mm = shrink(x, area(half(p), h, w) & (l > 120) & (x[..., 2] > 150), w // 2, h // 2); mm = keep(mm, 12); ice[f'ice{j}'] = (ox, oy, number(im, mm, pal[:14])); Gm &= ~(nd.binary_dilation(mm, iterations=2) & ~shrink(x, inner, w // 2, h // 2)[1])
        sheets.update({f'tree{i}': (ox, oy, number(O, Om, pal[14:52], 14)), f'ring{i}': (ox, oy, number(G, Gm, pal)), **ice}); pals.append(pal)
    save('seasons', np.vstack(pals)[:62], sheets); write('YEAR', pals)
    if LOOK:
        for k, (_, _, im) in sheets.items(): p = np.vstack([[90, 130, 70], pals[int(k[-1]) if 'ice' not in k else 3]]).astype('uint8'); Image.fromarray(p[im]).resize((w * 2, h * 2), 0).save(f'{LOOK}/seasons-{k}.png')
# 네 정령왕. 장면마다 가운데와 바닥의 자리(at), 남길 밝기(cut), 마법진(ring: 가운데와 반지름), 줄이는 크기(k). 단계가 낮으면 더 작게 줄인다
KINGS = dict(fire=dict(k=.5, cut=(112, 116, 112, 84), at=[(168, 501), (503, 501), (841, 520), (1177, 520)], ring=(168, 501, 147, 70)), water=dict(k=.5, cut=(128, 84, 72, 64), at=[(168, 501), (503, 501), (841, 520), (1177, 520)], ring=(168, 501, 147, 70)),
    wind=dict(k=.47, cut=(136, 92, 92, 62), at=[(169, 546), (504, 546), (840, 546), (1180, 546)], ring=(169, 546, 140, 58)), earth=dict(k=.6, cut=(54, 42, 42, 44), at=[(171, 464), (499, 487), (838, 490), (1176, 470)], ring=(171, 464, 132, 63)))
def figures(el, strip):   # 정령왕 한 장을 네 장면의 윤곽으로 나눈다. fromquad.py의 네 왕도 쓴다
    K = KINGS[el]; s = np.array(Image.open(strip).convert('RGB')).astype(float); H, W = s.shape[:2]; l = s.max(2); Y, X = np.mgrid[:H, :W]; z = lambda pts: [(x / 2 + 336, y / 2 + 140) for x, y in pts]   # 자리는 둘째 장면부터 두 배로 키워 읽은 것이다
    span = [(0, 336), (336, 662), (662, 1030) if el != 'earth' else (668, 1012), (1030, 1344)]; star = (X > 1196) & (X < 1252) & (Y > 608); cx, cy, rx, ry = K['ring']; r = ((X - cx) / rx) ** 2 + ((Y - cy) / ry) ** 2; body = []
    for i, (x0, x1) in enumerate(span):
        m = (l > K['cut'][i]) & (X >= x0) & (X < x1) & ~star
        if i == 0:   # 소용돌이: 마법진의 줄은 가늘어서 떨어져 나간다
            thick = nd.binary_opening(m, np.ones((4, 4))); lab, n = nd.label(nd.binary_dilation(thick, iterations=2) & m); m = m & nd.binary_dilation(thick, iterations=2) & ((r < .72) | (Y < cy - ry * .25) & (r < 9)) if el != 'earth' else m & ((r < .5) | (Y < cy - ry * .3) & (np.abs(X - cx) < 78) | (Y < cy - ry)); m = keep(m, 30)
        if i == 1 and el in ('fire', 'water'): m &= (Y < 437) | area(z([(85, 620), (150, 590), (165, 560), (480, 560), (560, 580), (606, 640), (530, 680), (522, 740), (450, 790), (330, 802), (190, 782), (140, 700)]), H, W)
        if i == 1 and el == 'wind': m &= (Y < 484) | area(z([(130, 640), (530, 640), (545, 700), (485, 800), (420, 832), (330, 842), (230, 828), (170, 770), (130, 700)]), H, W)
        m |= nd.binary_closing(m, np.ones((5, 5))) & (l > 14); hole = nd.binary_fill_holes(m) & ~m; m |= hole & ~keep(hole, 160); body.append(keep(m, 9))
    return s, body, span, (H, W, X, Y)
def king(el, strip):
    s, body, span, (H, W, X, Y) = figures(el, strip); K = KINGS[el]; cx, cy, rx, ry = K['ring']; z = lambda pts: [(x / 2 + 336, y / 2 + 140) for x, y in pts]; sheets = {}
    def part(m, i, k):
        x0, x1 = span[i]; y0, y1 = 130, 610; a, b = K['at'][i]; w, h = round((x1 - x0) * k), round((y1 - y0) * k); c, cm = shrink(s[y0:y1, x0:x1], m[y0:y1, x0:x1], w, h, Image.BICUBIC if k > .5 else Image.BOX); return -round((a - x0) * k), -round((b - y0) * k), crisp(c, .35), cm
    for f, q in ((0, .6), (1, .72), (2, 1)):
        k = K['k'] * q; sheets[f'gather{f}'] = part(body[0], 0, k)
        # 마법진: 앞쪽 반을 반 바퀴 돌려 가려진 뒤쪽에도 쓴다
        R = round(rx * 1.06), round(ry * 1.08); c = s[cy - R[1]:cy + R[1] + 1, cx - R[0]:cx + R[0] + 1]; yy, xx = np.mgrid[-R[1]:R[1] + 1, -R[0]:R[0] + 1]; rr = (xx / rx) ** 2 + (yy / ry) ** 2; lit = (c.max(2) > (150 if el != 'water' else 112)) & (rr > .5) & (rr < 1.1); front = yy > (2 if el != 'earth' else 6); c = np.where(front[..., None], c, c[::-1, ::-1]); lit = np.where(front, lit, lit[::-1, ::-1]); w, h = round(c.shape[1] * k), round(c.shape[0] * k); al = np.array(Image.fromarray((lit * 255.).astype('f')).resize((w, h), Image.BOX)) > 84; q2 = np.dstack([np.array(Image.fromarray((c[..., j] * lit).astype('f')).resize((w, h), Image.BOX)) for j in range(3)]) / np.maximum(np.array(Image.fromarray(lit.astype('f')).resize((w, h), Image.BOX)), .05)[..., None]; sheets[f'ring{f}'] = (-(w // 2), -(h // 2), np.clip(q2, 0, 255), al)
        if f:
            plate = [None] * 4
            if el == 'earth': plate[1] = (((X - 502) / 166.) ** 2 + ((Y - 487) / 60.) ** 2 < 1) & (Y > 448) & ~area(z([(230, 560), (430, 560), (420, 620), (340, 610), (240, 620)]), H, W); plate[2] = (((X - 838) / 172.) ** 2 + ((Y - 492) / 66.) ** 2 < 1) & (Y > 446) & ~area(z([(835, 540), (945, 540), (940, 660), (850, 660)]), H, W) & ~area(z([(1010, 560), (1120, 560), (1110, 690), (1020, 690)]), H, W) & ~area(z([(690, 500), (1310, 500), (1290, 610), (720, 610)]), H, W)
            for i, n in ((1, 'rise'), (2, 'burst'), (3, 'fade')):
                if f == 1 and i == 2: continue
                m = body[i]; sheets[n + str(f)] = part(m & ~plate[i] if plate[i] is not None else m, i, k)
                if plate[i] is not None: sheets['land' + n + str(f)] = part(m & plate[i], i, k)
    use = np.vstack([c[m] for _, _, c, m in sheets.values()]); hot = golden(use) if el == 'earth' else np.zeros(len(use), bool); pal = np.vstack([shades(use[hot], 10), shades(use[~hot], 50)]) if el == 'earth' else shades(use, 60)
    save(el, pal, {k: (x, y, number(c, m, pal)) for k, (x, y, c, m) in sheets.items()}); write(el.upper(), pal)
if __name__ == '__main__': {'castle': castle, 'march': march, 'organ': organ, 'world': world, 'seasons': seasons, 'king': king}[A[0]](*A[1:])
