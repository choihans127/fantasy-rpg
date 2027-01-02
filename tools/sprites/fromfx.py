"""보내 준 스킬 그림(검은 배경)을 효과의 도트로 줄여 자료로 만든다. 원본 그림은 저장소에 두지 않는다. Pillow, numpy, scipy가 있어야 한다
python3 tools/sprites/fromfx.py castle 성.png 성_네장면.png   → js/fine/art/castle.js (천년 요새: 건물 조각, 둘레의 바위, 무너진 성)
python3 tools/sprites/fromfx.py blaze 불_네장면.png           → js/fine/art/blaze.js (불의 정령: 소용돌이, 불기둥, 터지는 불, 불씨)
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
    if name == 'castle': import re; f = OUT + '../drawn.js'; t = open(f).read(); open(f, 'w').write(re.sub(r'const STONE = \[.*?\]', 'const STONE = [' + ', '.join("'#%02x%02x%02x'" % tuple(int(v) for v in c) for c in pal) + ']', t, count=1))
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
{'castle': castle, 'blaze': blaze}[A[0]](*A[1:])
