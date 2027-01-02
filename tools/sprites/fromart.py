"""큰 그림(흰 배경, 한 장에 한 자세)을 게임 크기의 도트로 줄여 한 장으로 모은다. 견본(hero3.html)에서만 쓴다.
python3 tools/sprites/fromart.py 그림폴더  → img/trial/warrior.png 와 js/trialart.js
그림폴더: 앞 idle.png(서기), run2.png(달리기), up.png(치켜들기), hit.png(내려친 뒤), 뒤 back.png, back-run.png, back-up.png, back-hit.png"""
import sys, json, math
import numpy as np
from PIL import Image, ImageDraw
from scipy import ndimage as nd
D = sys.argv[1]; H = 100; W0, H0, AX, AY = 176, 132, 80, 124   # H: 머리끝부터 발끝까지의 점 수, 나머지는 칸과 발 위치

# 칼날의 자리(그림의 너비를 1024로 본 점: 날밑 쪽 둘, 칼끝 쪽 둘, 칼끝). 칼날만 따로 떼어 warrior-arm.png에 두면 무기 속성의 빛, 의상의 색, 레이드 장식이 게임의 다른 무기처럼 입혀진다
BLADE = dict(idle=[(557, 600), (603, 643), (829, 456), (856, 381), (781, 400)], up=[(587, 273), (539, 320), (339, 127), (315, 53), (389, 76)], hit=[(647, 700), (617, 750), (848, 903), (923, 905), (885, 843)],
             run2=[(563, 609), (600, 649), (829, 456), (856, 383), (779, 403)], back=[(678, 570), (728, 605), (896, 362), (904, 288), (836, 325)],
             **{'back-run': [(687, 520), (736, 567), (887, 324), (891, 251), (829, 288)], 'back-hit': [(680, 683), (659, 736), (867, 840), (929, 833), (889, 783)], 'back-up': [(649, 329), (616, 372), (340, 160), (308, 88), (387, 108)]})
def blade(x, name):
    """칼날의 점. 자리를 조금 넓게 잡고 금빛 날밑과 머리카락은 색으로 가려낸다"""
    S = x.shape[1] / 1024; im = Image.new('L', (x.shape[1], x.shape[0])); d = ImageDraw.Draw(im); q = [(a * S, b * S) for a, b in BLADE[name]]
    d.polygon(q, fill=1); d.line(q + q[:1], fill=1, width=round(14 * S)); return (np.array(im) > 0) & (x[..., 2] >= x[..., 0] - 4)

def mask(x):
    """바깥의 흰 배경과, 다리 사이처럼 갇힌 새하얀 자리를 지운다(칼날의 흰 빛은 남긴다)"""
    S = x.shape[0]; bg = x.min(2) > 234; n = max(1, round(S / 340)); lab, k = nd.label(nd.binary_dilation(nd.binary_erosion(bg, iterations=n, border_value=1), iterations=n) & bg);   # 바깥선의 작은 틈으로 배경이 새어 들지 않게
    edge = set(np.unique(np.r_[lab[0], lab[-1], lab[:, 0], lab[:, -1]])) - {0}
    area = nd.sum(np.ones_like(lab), lab, range(1, k + 1)); dark = nd.mean(x.min(2), lab, range(1, k + 1)) if k else []
    out = edge | {i + 1 for i in range(k) if area[i] > (S / 60) ** 2 and dark[i] > 249}
    for i, b in enumerate(nd.find_objects(lab)):   # 머리카락과 머리띠 사이의 작은 틈: 둘레가 금빛이나 붉은빛이면 배경이다(갑옷과 칼날의 흰 빛은 둘레가 푸르다)
        if i + 1 in out or area[i] < (S / 200) ** 2 or dark[i] < 247: continue
        b = tuple(slice(max(0, v.start - 9 * n), v.stop + 9 * n) for v in b); z = lab[b] == i + 1; ring = nd.binary_dilation(z, iterations=7 * n) & ~nd.binary_dilation(z, iterations=3 * n); c = x[b][ring]
        if len(c) and (c[:, 0] - c[:, 2]).mean() > 75: out.add(i + 1)
    m = ~np.isin(lab, list(out)); l, k = nd.label(m); return l == 1 + np.argmax(nd.sum(m, l, range(1, k + 1)))

def shrink(im, k, foot, name):
    """k배로 줄인다. foot: 원래 그림에서 발의 자리 → 칸의 (AX, AY)"""
    x = np.array(im.convert('RGB')).astype(float); m = mask(x); w, h = round(x.shape[1] * k), round(x.shape[0] * k)
    a = np.dstack([x * m[..., None], m * 255.0]); cut = np.array(Image.fromarray((blade(x, name) * m * 255.0).astype('f')).resize((w, h), Image.BOX)); ch = [np.array(Image.fromarray(a[..., i].astype('f')).resize((w, h), Image.BOX)) for i in range(4)]
    al = np.maximum(ch[3], 1); c = np.clip(np.dstack([v * 255 / al for v in ch[:3]]), 0, 255); on = ch[3] > 118
    blur = np.dstack([nd.gaussian_filter(c[..., i], .8) for i in range(3)]); c = np.clip(c + (c - blur) * .7, 0, 255)   # 줄이며 흐려진 것을 또렷하게
    rim = on & ~nd.binary_erosion(on); c[rim] = c[rim] * .42 + np.array([22, 12, 24]) * .3   # 바깥선
    o = np.zeros((H0, W0, 4), 'uint8'); fx, fy = round(foot[0] * k), round(foot[1] * k)
    for y in range(h):
        for xx in range(w):
            X, Y = xx - fx + AX, y - fy + AY
            if on[y, xx] and 0 <= X < W0 and 0 <= Y < H0: o[Y, X, :3] = c[y, xx]; o[Y, X, 3] = 254 if cut[y, xx] > ch[3][y, xx] * .5 else 255   # 254: 칼날
    return o

def stand(im, tall):
    """머리끝에서 발끝까지가 tall인 자리를 재어 배율과 발의 자리를 낸다. 칼이 머리보다 높은 그림은 tall을 따로 준다"""
    m = mask(np.array(im.convert('RGB')).astype(float)); ys, xs = np.where(m); y1 = ys.max(); low = m[int(y1 - (y1 - ys.min()) * .1):]; fx = np.where(low.any(0))[0]
    return ys.min(), y1, (fx.min() + fx.max()) / 2

def shift(o, dy, dx=0): return np.roll(np.roll(o, dy, 0), dx, 1)
def arc(o, a0, a1, r0, r1, cx, cy, start=0):
    """휘두른 자국: 몸 뒤에 깔리는 초승달"""
    C = [(214, 96, 64), (248, 176, 84), (255, 232, 160), (255, 255, 255)]
    for y in range(H0):
        for x in range(W0):
            if o[y, x, 3]: continue
            dx, dy = x - AX - cx, (AY + cy - y); a = math.atan2(dy, dx); t = (a - a0) / (a1 - a0)
            if not start <= t <= 1: continue
            r = r0 + (r1 - r0) * t
            d = math.hypot(dx, dy); w = 20 * ((t - start) / (1 - start)) ** .8
            if r - w < d < r: v = t * .75 + (d - r + w) / max(w, 1) * .3; o[y, x] = (*C[min(3, int(v * 4))], 255)
    return o

# 여러 장을 맞추는 일은 큰 그림에서 한다(1024점으로 본 자리)
def load(n): return np.array(Image.open(f'{D}/{n}.png').convert('RGB').resize((1024, 1024), Image.LANCZOS if n == 'idle' else Image.NEAREST))
def area(q): im = Image.new('L', (1024, 1024)); ImageDraw.Draw(im).polygon(q, fill=1); return np.array(im) > 0
def cutout(x, q): m = area(q) & mask(x.astype(float)); return x, m
def put(x, part, dx=0, dy=0, dark=1.0):
    """떼어 낸 조각을 옮겨 그린다"""
    c, m = part; ys, xs = np.where(m); Y, X = ys + dy, xs + dx; k = (Y >= 0) & (Y < 1024) & (X >= 0) & (X < 1024); x[Y[k], X[k]] = np.clip(c[ys[k], xs[k]] * dark, 0, 233 if dark < 1 else 255)
def patch(x, q, src, dx, dy, low=1024):
    """자리 q를 다른 그림 src의 같은 곳으로 바꾼다(목도리의 긴 자락을 걷고 그 밑의 어깨를 채운다)"""
    a = area(q); s2 = np.full_like(x, 255); put(s2, (src, mask(src.astype(float))), dx, dy); s2[low:] = 255; x[a] = s2[a]
# 달리기: 받은 그림은 한쪽 다리가 앞인 순간뿐이라, 다리 둘(뒤로 접은 것, 앞으로 뻗은 것)을 떼어 자리를 바꾸고, 서기 그림의 곧은 다리로 사이의 장면을 만든다
LEG = dict(run2=dict(rear=[(300, 753), (349, 753), (380, 736), (458, 747), (458, 780), (437, 827), (373, 827), (367, 868), (300, 868)], fore=[(540, 738), (616, 731), (640, 747), (647, 827), (694, 846), (694, 880), (594, 908), (573, 853), (540, 800)],
                     stand=('idle', [(540, 725), (640, 720), (660, 780), (662, 884), (555, 884), (555, 800)], [(375, 765), (475, 770), (465, 840), (448, 916), (366, 916), (380, 830)]), swap=(-34, 40), pas=((-62, 14, 50, -6), (62, 0, 120, -6))),
           **{'back-run': dict(rear=[(252, 766), (320, 746), (350, 733), (413, 747), (407, 800), (393, 827), (320, 820), (313, 884), (256, 884)], fore=[(504, 746), (573, 727), (607, 740), (607, 800), (662, 815), (662, 856), (587, 898), (558, 888), (526, 800)],
                     stand=('back', [(545, 770), (632, 755), (640, 800), (664, 914), (548, 914), (535, 830)], [(375, 770), (440, 790), (440, 888), (356, 890), (365, 830)]), swap=(-34, 40), pas=((-70, -18, 60, -6), (70, 2, 130, -6)))})
def strides(x, name):
    """[앞다리, 모으기, 뒷다리, 모으기] 네 장"""
    L = LEG[name]; rear, fore = cutout(x, L['rear']), cutout(x, L['fore']); body = (x, mask(x.astype(float)) & ~rear[1] & ~fore[1]); src = load(L['stand'][0]); near, far = [cutout(src, q) for q in L['stand'][1:]]; out = []
    for parts in ([(rear, 0, 0, 1), (fore, 0, 0, 1)], [(rear, L['pas'][0][2], L['pas'][0][3], .8), (near, *L['pas'][0][:2], 1)], [(rear, L['swap'][1], 0, .78), (fore, L['swap'][0], 0, 1)], [(rear, L['pas'][1][2], L['pas'][1][3], .8), (far, *L['pas'][1][:2], 1)]):
        o = np.full_like(x, 255)
        for c, dx, dy, k in parts: put(o, c, dx, dy, k)
        put(o, body); out.append(o)
    return out

hit, bhit = load('hit'), load('back-hit'); y0, y1, fx = stand(Image.fromarray(hit), 0); K = H / (y1 - y0)   # 모두 같은 크기로 그려진 그림이라 배율이 같다
def foot(x): _, b, c = stand(Image.fromarray(x), 0); return [c, b]
def small(x, name, f): return shrink(Image.fromarray(x), K, f, name)
still = Image.open(f'{D}/idle.png'); a, b, c = stand(still, 0); I = shrink(still, H / (b - a), [c, b], 'idle')
Up, Hit, back = small(load('up'), 'up', [fx, y1]), small(hit, 'hit', [fx, y1]), load('back'); B = small(back, 'back', foot(back))
brun, bup = load('back-run'), load('back-up')
patch(brun, [(400, 496), (436, 520), (425, 590), (313, 670), (170, 610), (170, 525), (360, 520)], bhit, 31, -11); patch(bup, [(400, 545), (440, 570), (410, 640), (345, 738), (225, 738), (225, 610), (385, 590)], bhit, 40, 16, 655)
BUp, BHit = small(bup, 'back-up', foot(bup)), small(bhit, 'back-hit', foot(bhit))
def breathe(o, n, waist=AY - 42):
    """허리 위를 n점 내린다(허리의 줄을 n개 지운다)"""
    if not n: return o
    p = o.copy(); p[n:waist] = o[:waist - n]; p[:n] = 0; return p
def run(x, name, f): S4 = [small(o, name, f) for o in strides(x, name)]; return [shift(S4[i // 2], d) for i, d in enumerate((0, 1, -2, -3, 0, 1, -2, -3))]
r2 = load('run2')
rows = [[breathe(I, n) for n in (0, 1, 2, 1)], run(r2, 'run2', [483, foot(r2)[1]]), [Up, shift(Up, 1, -2), arc(Hit.copy(), 1.97, -.56, 82, 52, -8, -32), arc(Hit.copy(), 1.97, -.56, 82, 52, -8, -32, .6), Hit],
        [breathe(B, n) for n in (0, 1, 2, 1)], run(brun, 'back-run', [480, foot(brun)[1]]), [BUp, shift(BUp, 1, -2), arc(BHit.copy(), 2.2, -.4, 82, 56, -6, -36), arc(BHit.copy(), 2.2, -.4, 82, 56, -6, -36, .6), BHit]]
n = max(map(len, rows)); S = np.zeros((H0 * len(rows), W0 * n, 4), 'uint8')
for j, r in enumerate(rows):
    for i, o in enumerate(r): S[j * H0:(j + 1) * H0, i * W0:(i + 1) * W0] = o
import os; os.makedirs('img/trial', exist_ok=True); arm = S[..., 3] == 254; S[arm, 3] = 255
rgb = Image.fromarray(S).convert('RGB').quantize(160, kmeans=1, dither=0).convert('RGB')
for name, on in (('warrior', (S[..., 3] > 0) & ~arm), ('warrior-arm', arm)): Image.fromarray(np.dstack([np.array(rgb) * on[..., None], on * 255]).astype('uint8')).save(f'img/trial/{name}.png', optimize=True)
info = dict(src='img/trial/warrior.png', arm='img/trial/warrior-arm.png', w=W0, h=H0, ax=AX, ay=AY, k=.25, n=[len(r) for r in rows], face=[AX - 30, AY - 92, 60, 60], full=[AX - 50, AY - 116, 100, 128])
open('js/trialart.js', 'w').write('// tools/sprites/fromart.py가 만든 파일. 견본(hero3.html)에서만 쓴다\nexport const ART = ' + json.dumps(info) + ';\n'); print(info)
