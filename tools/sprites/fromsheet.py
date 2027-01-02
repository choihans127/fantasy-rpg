"""한 갈래의 여러 차수를 한 장에 받은 그림: 앞(이름-front.png)과 뒤(이름-back.png) 한 장씩. 정령술사(3, 4, 6, 7차), 원소술사와 사제(2~7차).
모두의 자세와 몸이 같아 한 번 적은 자리를 함께 쓴다(지팡이를 두 손으로 비스듬히 쥔 모습). 자리는 한 명을 떼어 정령술사의 크기로 맞춘 1024점이다. 뒤도 오른쪽을 보니 뒤집지 않는다. 동작은 frommage5.py와 같은 법으로 만든다.
python3 tools/sprites/fromsheet.py 그림폴더 mage-0|mage-1|cleric-0 [차수]  → img/n/mage-0*.png …, js/newart.js"""
from artkit import *
from nowing import nowing
K, F = .1167, (480, 980)   # K: 머리카락 끝에서 발끝까지를 88점으로
HEAD = [(630, 604), (628, 556), (650, 500), (676, 455), (700, 410), (735, 362), (900, 362), (920, 470), (900, 610), (760, 640), (700, 655), (650, 632), (632, 618)]
HOLD = lambda HEAD: [(268, 896), (283, 922), (314, 920), (450, 808), (465, 784), (510, 758), (530, 734), (590, 682), (620, 684), (646, 662), *HEAD[-2:0:-1], HEAD[0], (595, 618), (580, 642), (525, 688), (490, 710), (450, 712), (446, 688), (420, 700), (385, 755), (405, 780), (430, 778)]   # 지팡이와 두 손, 가까운 소매 끝
TORSO = [(360, 600), (440, 590), (540, 600), (600, 610), (640, 650), (635, 710), (612, 720), (620, 840), (540, 880), (330, 850), (310, 830), (370, 740)]
BOOT = [(342, 872), (385, 884), (442, 892), (442, 915), (428, 945), (428, 1000), (318, 998), (320, 950), (342, 915)], [(518, 900), (550, 872), (606, 856), (610, 890), (640, 930), (636, 965), (518, 965)]
BOOTB = [(342, 872), (400, 875), (442, 890), (442, 912), (428, 937), (428, 998), (325, 993), (327, 950), (342, 905)], [(526, 896), (550, 872), (603, 854), (612, 885), (637, 925), (633, 952), (585, 974), (518, 974)]
ARM = lambda HEAD: [(565, 625), (553, 680), (565, 717), (605, 723), (638, 702), (648, 650), *HEAD[-2:0:-1], HEAD[0], (600, 606), (588, 622)]   # 뒤: 지팡이, 손, 소매
TAIL = [(268, 880), (320, 856), (348, 870), (318, 918), (272, 918)]
TL, TR = (385, 888), (570, 882)   # 장화의 목
g = lambda a, b: (480 + (a - 513) * 1.083, 980 + (b - 910) * 1.083)   # 5차의 자리를 이 그림의 자리로

def orb(X, Y, R, wide=0):
    """지팡이의 둥근 머리와 목만 두르는 자리(곁의 머리쓰개와 고리를 피한다)"""
    return [*(((622, 592), (632, 562), (664, 528)) if wide else ((630, 604), (640, 580), (672, 552))), *[(X + R * math.cos(t / 12 * math.pi), Y + R * math.sin(t / 12 * math.pi)) for t in range(10, 29, 2)], (704, 590), (650, 632), (632, 618)]
# orb: 둥근 머리의 가운데와 크기, ring: 머리 뒤 고리의 가운데 줄과 아래 끝, loose: 떨어진 조각도 남긴다, shine: 구슬의 흰 빛이 배경으로 지워지지 않게 누르는 자리, head: HEAD에서 달리 쓰는 점
# 한 장에 받은 그림: 이름 → 차수, 나눌 자리(세로줄, 가로줄), 한 명의 크기(정령술사를 1로), 첫 명의 지팡이 끝, 옆 사람과 아랫사람까지의 거리. 몸과 자세가 같아 크기와 자리만 맞추면 나머지 자리는 모두 같다
SHEET = {
    'mage-1': dict(tiers=(3, 4, 6, 7), x=(0, 512, 1024), y=(0, 512, 1024), size=1, at=(148, 447), dx=(0, 512), dy=(0, 512)),
    'mage-0': dict(tiers=(2, 3, 4, 5, 6, 7), x=(0, 352, 678, 1024), y=(0, 515, 1024), size=.88, at=(97, 440), dx=(0, 326, 649), dy=(0, 466), loose=1, shine=lambda k: (798, 474, 42) if k == 3 else (769, 489, 32), head={1: (644, 572), 2: (672, 508), 3: (690, 464)}),
    'cleric-0': dict(tiers=(2, 3, 4, 5, 6, 7), x=(0, 356, 674, 1024), y=(0, 515, 1024), size=.89, at=(92, 440), dx=(0, 325, 655), dy=(0, 499), loose=1, orb=((761, 490, 74), (766, 490, 90), (766, 490, 90), (762, 492, 116), (766, 490, 90), (753, 487, 112)), ring={4: (467, 515)}),
    'painter-0': dict(tiers=(2, 3, 4, 5, 6, 7), x=(0, 340, 682, 1024), y=(0, 505, 1024), size=.963, at=(74, 433), dx=(0, 341, 681), dy=(0, 504), loose=1, orb=((768, 487, 80, 1),) * 6, leg=((240, 184, 146),) * 6, sleeve=((236, 230, 224), (228, 228, 238), (236, 230, 212), (232, 228, 232), (232, 228, 232), ((228, 226, 236), (108, 82, 156))), notail=(2,), keep={5: [(600, 580), (640, 556), (705, 545), (742, 745), (640, 780), (600, 700)]}, bootb={2: ([(402, 916), (468, 916), (468, 1002), (395, 1002)], [(512, 908), (560, 900), (592, 898), (614, 940), (614, 984), (508, 984)])}, boot=([(388, 898), (476, 898), (476, 1002), (388, 1002)], [(506, 886), (578, 886), (614, 935), (614, 982), (506, 982)]),
                      top={2: [(540, 560), (590, 618), (600, 660), (612, 735), (540, 780)], 5: [(480, 570), (588, 590), (594, 760), (480, 800)]}),
    'painter-1': dict(tiers=(2, 3, 4, 5, 6, 7), x=(0, 350, 672, 1024), y=(0, 515, 1024), size=.91, at=(97, 426), dx=(0, 330, 660), dy=(0, 508), loose=1, orb=((766, 485, 72, 1),) * 5 + ((772, 487, 66, 1),), white=(0, 3, 5), sleeve=((226, 226, 236), (44, 58, 110), (56, 42, 46), (226, 226, 236), (24, 108, 112), (228, 226, 232)), leg=((214, 216, 226), (40, 42, 54), (46, 38, 40), (214, 216, 226), (58, 42, 38), (52, 42, 44))),
    'mage': dict(tiers=(0, 1), x=(0, 333, 680), y=(512, 1024), size=.9, at=(83, 920), dx=(0, 332), dy=(0,), loose=1, orb=((756, 514, 80),) * 2, white=(), sleeve=((112, 66, 140), (40, 92, 170)), leg=((196, 190, 206), (70, 50, 44))),
    'cleric': dict(tiers=(0, 1), x=(0, 512, 1024), y=(0, 515), size=1.07, at=(160, 434), dx=(0, 507), dy=(0,), loose=1, orb=((768, 504, 94),) * 2, mv=(3.6, -50, -18), tail=[(270, 822), (318, 834), (330, 850), (312, 882), (266, 882)], notail=(1,), boot=([(316, 880), (396, 880), (396, 1000), (316, 1000)], [(510, 872), (560, 864), (600, 900), (600, 980), (510, 980)]), bootb={k: ([(318, 890), (338, 890), (352, 908), (394, 918), (394, 1000), (318, 1000)], [(492, 878), (596, 878), (600, 980), (492, 980)]) for k in (0, 1)}, sleeve=((232, 228, 224),) * 2, leg=((90, 60, 48),) * 2),
    'painter': dict(tiers=(0, 1), x=(0, 512, 1024), y=(0, 515), size=1.08, at=(153, 431), dx=(0, 512), dy=(0,), loose=1, orb=((768, 487, 80, 1),) * 2, mv=(3.5, 0, -21), sleeve=((206, 204, 210), (236, 232, 224)), leg=((52, 46, 54),) * 2),
}
# mv: 지팡이와 손의 자리를 자루 끝에서 돌리고 옮기는 양(도, 가로, 세로), white: 흰 옷이라 부드럽게 채울 것(적지 않으면 모두), leg·boot: 달릴 때 새로 그리는 다리의 색과 장화의 자리, sleeve: 손을 옮길 때 어깨에서 이어 그리는 소매의 색(앞과 뒤가 다르면 둘), keep: 무기를 걷어 내도 남길 자리, notail: 뒤에서 자루의 끝이 보이지 않는 것, top: 뒤에서 팔보다 앞에 있어 그대로 둘 자리(망토, 책)
FILE = {'mage': 'first-a', 'cleric': 'first-b', 'painter': 'first-c'}   # 처음과 1차는 여러 직업을 한 장에 받았다
def cell(who, side, k):
    h = SHEET[who]; im = Image.open(f'{D}/{FILE.get(who, who)}-{side}.png').convert('RGB').resize((1024, 1024), Image.LANCZOS); c, r = k % (len(h['x']) - 1), k // (len(h['x']) - 1); o = Image.new('RGB', im.size, 'white'); box = (h['x'][c], h['y'][r], h['x'][c + 1], h['y'][r + 1]); o.paste(im.crop(box), box[:2])
    z = h['size'] / 2; a = np.array(o.transform((1024, 1024), Image.AFFINE, (z, 0, h['at'][0] + h['dx'][c] - 296 * z, 0, z, h['at'][1] + h['dy'][r] - 894 * z), Image.BICUBIC, fillcolor='white'))
    a = nowing(a, who, h['tiers'][k], int(side == 'back'))
    yy, xx = np.ogrid[:1024, :1024]
    if 'shine' in h: X, Y, R = h['shine'](k); m = (xx - X) ** 2 + (yy - Y) ** 2 < R * R; a[m] = np.minimum(a[m], 232)
    if 'orb' in h:   # 흰 옷이 배경으로 뚫리지 않게 안쪽의 밝은 곳을 233 아래로 누른다
        LOOSE[:] = [1]; m = mask(a.astype(float)); v = a.astype(float); k = np.where(v.min(2) > 212, (212 + (v.min(2) - 212) * 21 / 43) / np.maximum(v.min(2), 1), 1); a = np.where(m[..., None], v * k[..., None], 255).astype('uint8')
    return a
def brushes(y):
    """묵객 5차의 등에 멘 붓 다섯 자루(오른쪽)"""
    im = Image.new('L', (1024, 1024)); d = ImageDraw.Draw(im)
    for a, b in ((697, 452), (742, 556), (742, 664), (702, 745), (646, 815)): u, v = 467 + (a - 467) * .62, 620 + (b - 620) * .62; d.line([(467, 620), (a, b)], fill=1, width=24); d.line([(u, v), (467 + (a - 467) * .93, 620 + (b - 620) * .93)], fill=1, width=46)
    return (np.array(im) > 0) & mask(y.astype(float))
def borrowed(h):
    """묵객 5차의 뒤: 팔이 등의 붓에 가려, 같은 옷인 2차의 팔을 주황빛으로 물들이고 앞모습의 갈색 붓을 쥐여 쓴다"""
    a = np.array(part(cell('painter-1', 'back', 0), ARM(h))); v = a[..., :3].astype(float); k = (v.max(2) < 100) & (np.arange(1024)[None] > 596) & nd.binary_erosion(a[..., 3] > 0, iterations=3); a[k, :3] = np.clip(v[k].mean(1, keepdims=True) * np.array([3.4, 1.7, .7]), 0, 235)
    q = [*h, (606, 642)]; a[area(q)] = 0; b = part(cell('painter-1', 'front', 3), q); o = Image.fromarray(a); o.alpha_composite(b); return o
def moved(who, l):
    d, dx, dy = SHEET[who].get('mv', (0, 0, 0)); t = math.radians(d); c, s = math.cos(t), math.sin(t); return [(296 + c * (a - 296) - s * (b - 894) + dx, 894 + s * (a - 296) + c * (b - 894) + dy) for a, b in l]
def behind(y, who):
    """뒷모습인데 자루가 등 앞으로 지나가게 온 그림: 몸 위의 자루를 둘레의 옷 색으로 덮어 몸 뒤로 보낸다"""
    (ax, ay), (bx, by) = moved(who, [(322, 870), (592, 660)]); im = Image.new('L', (1024, 1024)); ImageDraw.Draw(im).line([(ax, ay), (bx, by)], fill=1, width=46); q = np.array(im) > 0; m = mask(y.astype(float)); ok = m & ~q; ix = nd.distance_transform_edt(~ok, return_indices=True)[1]; o = y.copy(); q &= nd.binary_erosion(m, iterations=3); o[q] = y[ix[0][q], ix[1][q]]; return o
def sub(x, q, no): a = np.array(part(x, q)); a[no] = 0; return Image.fromarray(a)
def fill(x, hold, keep, drop=None, soft=None, ring=None, more=None):
    """무기와 손을 걷어 낸 자리를 둘레의 색으로 채운 몸. soft(머리의 자리): 흰 옷이라 외곽선과 자루의 색이 번져 보이니 옷의 색만 부드럽게 편다"""
    b = A4(x); keep = area(keep) | (area(more) if more else False)
    if soft:
        X, Y, R = soft[:3]; al = b[..., 3] > 0; h = nd.binary_dilation(area(hold), iterations=5) & al; ok = nd.binary_erosion(al, iterations=7) & ~nd.binary_dilation(h, iterations=4) & (b[..., :3].min(2) > 120); ix = nd.distance_transform_edt(~ok, return_indices=True)[1]; f = np.stack([nd.gaussian_filter(b[ix[0], ix[1], c].astype(float), 7) for c in range(3)], 2); b[h, :3] = f[h]; b[h & ~keep] = 0
        if drop: b[area(drop)] = 0
        l, n = nd.label(b[..., 3] > 0); yy, xx = np.ogrid[:1024, :1024]; near = (xx - X) ** 2 + (yy - Y) ** 2 < (R + 24) ** 2   # 머리를 떼고 남은 작은 조각
        for i, q in enumerate(nd.find_objects(l)):
            z = l[q] == i + 1
            if z.sum() < 2500 and near[q][z].any(): b[q][z] = 0
        if ring:   # 머리 뒤의 둥근 고리: 지팡이에 가렸던 곳을 왼쪽의 고리를 뒤집어 잇는다
            f = b[:, np.clip(2 * ring[0] - np.arange(1024), 0, 1023)]; k = ((xx - X) ** 2 + (yy - Y) ** 2 < (R + 6) ** 2) & (yy < ring[1]) & (b[..., 3] == 0) & (f[..., 3] > 0); b[k] = f[k]
        return Image.fromarray(b)
    h = nd.binary_dilation(area(hold), iterations=3) & (b[..., 3] > 0); ok = (b[..., 3] > 0) & ~h; ix = nd.distance_transform_edt(~ok, return_indices=True)[1]; b[h] = b[ix[0][h], ix[1][h]]; b[h & ~keep] = 0
    if drop: b[area(drop)] = 0
    return Image.fromarray(b)
def stride(x, boots, arm, plan, LEGC=(44, 52, 62)):
    l, r = [sub(x, q, arm) for q in boots]; body = A4(x); body[(area(boots[0]) | area(boots[1])) & ~arm] = 0; body = Image.fromarray(body); out = []
    for frame in plan:
        L = []
        for who, hip, to, deg, far in frame:
            hip, to = g(*hip), g(*to); b = turn((l, r)[who], (TL, TR)[who], deg, to); leg = limb(hip, to, 48, LEGC); L += [dark(leg, .8), dark(b, .78)] if far else [leg, b]
        o = over(*L, body); on = np.any([np.array(v)[..., 3] > 0 for v in (*L, body)], 0); lab, n = nd.label(on)
        for i, q in enumerate(nd.find_objects(lab)):   # 장화를 떼고 남은 외곽선 조각은 지운다
            if q[0].stop > 870 and q[0].start > 800 and (lab[q] == i + 1).sum() < 2500: o[lab == i + 1] = 255
        gap, n = nd.label(~on)   # 장화 사이에 갇힌 작은 흰 틈은 그늘로 메운다
        for i, q in enumerate(nd.find_objects(gap)):
            if q[0].start > 840 and q[0].stop < 1020 and (gap[q] == i + 1).sum() < 2500: o[gap == i + 1] = (40, 30, 38)
        out.append(o)
    return out
RUN = [[(0, (440, 770), (372, 800), 52, 1), (1, (570, 770), (622, 806), -22, 0)], [(0, (460, 770), (430, 800), 34, 1), (1, (540, 770), (530, 818), 0, 0)], [(1, (460, 770), (400, 796), 56, 1), (0, (550, 770), (600, 812), -26, 0)], [(1, (480, 770), (450, 800), 34, 1), (0, (530, 770), (516, 820), 0, 0)]]
def upper(a, b, w, col):
    """새로 그리는 위팔: 어깨 쪽은 몸의 옷으로 스며들고 아래쪽은 그늘진다"""
    o = np.array(limb(a, b, w, col)); yy, xx = np.ogrid[:1024, :1024]; dx, dy = b[0] - a[0], b[1] - a[1]; L = math.hypot(dx, dy) or 1; t = ((xx - a[0]) * dx + (yy - a[1]) * dy) / L; d = ((yy - a[1]) * dx - (xx - a[0]) * dy) / L * (1 if dx >= 0 else -1) / w
    q = o[..., :3].max(2) > 60; o[..., :3][q] = (o[..., :3] * np.where(d > .18, .84, 1)[..., None])[q]; o[..., 3] = (o[..., 3] * np.clip((t - w * .1) / (w * .45), 0, 1)).astype('uint8'); return Image.fromarray(o)
def poser(base, held, name, P, HEAD, tail=1, top=None, arm=None):
    def go(new, deg, dx, dy):
        """쥔 채로 지팡이를 돌려 옮긴 그림. 무기의 자리도 함께 옮겨 적는다"""
        t = math.radians(deg); c, s = math.cos(t), math.sin(t); m = lambda l: [(P[0] + dx + c * (a - P[0]) - s * (b - P[1]), P[1] + dy + s * (a - P[0]) + c * (b - P[1])) for a, b in l]
        BLADE[new] = {k: m(v) for k, v in BLADE[name].items()}
        if not tail: BLADE[new]['line'] = m(HEAD[:1]) * 2   # 뒤에서는 자루의 끝을 지웠다
        return shrink(Image.fromarray(over(base, *([upper(arm[0], m([arm[1]])[0], 46, arm[2])] if arm else []), turn(held, P, deg, (P[0] + dx, P[1] + dy)), *([top] if top else []))), K, F, new)
    return go
def bend(o, k):
    p = np.zeros_like(o)
    for r in range(H0): p[r] = np.roll(o[r], round(max(0, AY - r) * k), 0)
    return p
seq = lambda w, a, b: [w, shift(w, 1), a, shift(a, 1), b]
mir = lambda o: np.roll(o[:, ::-1], 2 * AX - W0 + 1, 1); J = lambda o, dx: shift(o, 0, dx)
rise = lambda i, t: [i, breathe(i, 2), shift(t, -3), shift(t, -2), shift(t, -1)]

def make(who, k, tier):
    s = SHEET[who]; x, y = cell(who, 'front', k), cell(who, 'back', k); LOOSE[:] = [1] if s.get('loose') else []; end = '' if tier in (0, 2) else '-t1' if tier == 1 else f'-{tier - 2}'; h = orb(*s['orb'][k]) if 'orb' in s else [s.get('head', {}).get(i, v) for i, v in enumerate(HEAD)]; V = lambda l: moved(who, l)
    if who == 'painter': y = behind(y, who)
    BLADE['idle'] = dict(line=V([(292, 896), (640, 618)]), head=V(h), grip=V([(472, 746), (616, 648)])); BLADE['back'] = dict(line=V([(292, 896), (335, 864)]), head=V(h), grip=V([(616, 648)]))
    a, b = blade(x.astype(float), 'idle'), blade(y.astype(float), 'back'); boot, bootb = [s.get('boot', v) for v in (BOOT, BOOTB)]; bootb = s.get('bootb', {}).get(k, bootb); legc = s['leg'][k] if 'leg' in s else (44, 52, 62)
    so = s['orb'][k] if 'orb' in s and k in s.get('white', range(9)) else None; so = so and (*V([so[:2]])[0], so[2]); rg = s.get('ring', {}).get(k); H, A, T = V(HOLD(h)), V(ARM(h)), s.get('top', {}).get(k); held = part(y, A); cover = None
    
    if T: T = area(T)
    if (who, k) == ('painter-1', 3): T = brushes(y)
    if T is not None: cover = A4(y); cover[~T] = 0; cover = Image.fromarray(cover); q = np.array(held); q[T] = 0; held = borrowed(h) if who == 'painter-1' else Image.fromarray(q)
    sl = s['sleeve'][k] if 'sleeve' in s else None; sl = sl if sl is None or isinstance(sl[0], tuple) else (sl, sl); up = lambda i, a, e: sl and (V([a])[0], V([e])[0], tuple(int(v * .94) for v in sl[i])); tail = [(0, 0)] * 3 if k in s.get('notail', ()) else s.get('tail') or V(TAIL)
    body = [(360, 600), (440, 590), (540, 600), (590, 612), (606, 650), (606, 720), *TORSO[7:]] if sl else TORSO
    fr = poser(fill(x, H, body, soft=so, ring=rg, more=s.get('keep', {}).get(k)), part(x, H), 'idle', V([(540, 700)])[0], V(h), arm=up(0, (572, 640), (604, 668))); bk = poser(fill(y, A, V([(547, 616), (592, 616), (592, 745), (547, 745)]), tail, so, rg), held, 'back', V([(572, 660)])[0], V(h), 0, cover, cover and up(1, (556, 650), (588, 690)))
    I, B = shrink(Image.fromarray(x), K, F, 'idle'), shrink(Image.fromarray(y), K, F, 'back'); rows = []
    for o, img, boots, arm, name, up, hit in ((I, x, boot, a, 'idle', fr('up', -13, 24, -32), fr('hit', 14, 50, -6)), (B, y, bootb, b, 'back', bk('bup', -20, 19, -15), bk('bhit', 20, 26, 6))):
        S4 = [shrink(Image.fromarray(r), K, F, name) for r in stride(img, boots, arm, RUN, legc)]
        rows += [[breathe(o, n) for n in (0, 1, 2, 1)], [shift(S4[i // 2], d) for i, d in enumerate((0, 1, -2, -3, 0, 1, -2, -3))], [up, shift(up, -1), shift(hit, 0, 2), shift(hit, 0, 1), hit]]
    lo, hi, fa, top = fr('lo', 24, 11, 22), fr('hi', -22, 28, -48), fr('far', 20, 67, -4), fr('top', -30, 24, -67); bl, bh, bf, bt = bk('bl', 26, 4, 19), bk('bh', -32, 24, -28), bk('bf', 16, 39, 2), bk('bt', -46, 26, -43)
    thrust = lambda o, f: [bend(o, -.09), bend(o, -.11), J(bend(f, .09), 5), J(bend(f, .09), 4), J(f, 2)]
    moves = [seq(bend(lo, -.06), bend(hi, .05), hi), thrust(I, fa), seq(bend(bl, -.06), bend(bh, .05), bh), thrust(B, bf)]
    skill = [rise(I, top), [I, B, mir(B), fa, fa], rise(B, bt), [B, I, mir(I), bf, bf]]
    game(who + end, 'hero:' + (who + end).replace('-', ':'), tier + 1, rows, moves, skill, dict(down=0, point=2, up=1, spin=4, **{'raise': 3, 'shout': 3}), head(x, 'idle', K * 1.25, (480, 566)))
if __name__ == '__main__':
    who = sys.argv[2]
    for k, tier in enumerate(SHEET[who]['tiers']):
        if len(sys.argv) < 4 or int(sys.argv[3]) == tier: make(who, k, tier)
