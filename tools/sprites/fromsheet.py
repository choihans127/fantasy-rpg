"""한 갈래의 여러 차수를 한 장에 받은 그림: 앞(이름-front.png)과 뒤(이름-back.png) 한 장씩. 정령술사(3, 4, 6, 7차), 원소술사와 사제(2~7차).
모두의 자세와 몸이 같아 한 번 적은 자리를 함께 쓴다(지팡이를 두 손으로 비스듬히 쥔 모습). 자리는 한 명을 떼어 정령술사의 크기로 맞춘 1024점이다. 뒤도 오른쪽을 보니 뒤집지 않는다. 동작은 frommage5.py와 같은 법으로 만든다.
python3 tools/sprites/fromsheet.py 그림폴더 mage-0|mage-1|cleric-0 [차수]  → img/n/mage-0*.png …, js/newart.js"""
from artkit import *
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

def orb(X, Y, R):
    """지팡이의 둥근 머리와 목만 두르는 자리(곁의 머리쓰개와 고리를 피한다)"""
    return [(630, 604), (640, 580), (672, 552), *[(X + R * math.cos(t / 12 * math.pi), Y + R * math.sin(t / 12 * math.pi)) for t in range(10, 29, 2)], (704, 590), (650, 632), (632, 618)]
# orb: 둥근 머리의 가운데와 크기, ring: 머리 뒤 고리의 가운데 줄과 아래 끝, loose: 떨어진 조각도 남긴다, shine: 구슬의 흰 빛이 배경으로 지워지지 않게 누르는 자리, head: HEAD에서 달리 쓰는 점
# 한 장에 받은 그림: 이름 → 차수, 나눌 자리(세로줄, 가로줄), 한 명의 크기(정령술사를 1로), 첫 명의 지팡이 끝, 옆 사람과 아랫사람까지의 거리. 몸과 자세가 같아 크기와 자리만 맞추면 나머지 자리는 모두 같다
SHEET = {
    'mage-1': dict(tiers=(3, 4, 6, 7), x=(0, 512, 1024), y=(0, 512, 1024), size=1, at=(148, 447), dx=(0, 512), dy=(0, 512)),
    'mage-0': dict(tiers=(2, 3, 4, 5, 6, 7), x=(0, 352, 678, 1024), y=(0, 515, 1024), size=.88, at=(97, 440), dx=(0, 326, 649), dy=(0, 466), loose=1, shine=lambda k: (798, 474, 42) if k == 3 else (769, 489, 32), head={1: (644, 572), 2: (672, 508), 3: (690, 464)}),
    'cleric-0': dict(tiers=(2, 3, 4, 5, 6, 7), x=(0, 356, 674, 1024), y=(0, 515, 1024), size=.89, at=(92, 440), dx=(0, 325, 655), dy=(0, 499), loose=1, orb=((761, 490, 74), (766, 490, 90), (766, 490, 90), (762, 492, 116), (766, 490, 90), (753, 487, 112)), ring={4: (467, 515)}),
}
def cell(who, side, k):
    h = SHEET[who]; im = Image.open(f'{D}/{who}-{side}.png').convert('RGB').resize((1024, 1024), Image.LANCZOS); c, r = k % (len(h['x']) - 1), k // (len(h['x']) - 1); o = Image.new('RGB', im.size, 'white'); box = (h['x'][c], h['y'][r], h['x'][c + 1], h['y'][r + 1]); o.paste(im.crop(box), box[:2])
    z = h['size'] / 2; a = np.array(o.transform((1024, 1024), Image.AFFINE, (z, 0, h['at'][0] + h['dx'][c] - 296 * z, 0, z, h['at'][1] + h['dy'][r] - 894 * z), Image.BICUBIC, fillcolor='white'))
    yy, xx = np.ogrid[:1024, :1024]
    if 'shine' in h: X, Y, R = h['shine'](k); m = (xx - X) ** 2 + (yy - Y) ** 2 < R * R; a[m] = np.minimum(a[m], 232)
    if 'orb' in h:   # 흰 옷이 배경으로 뚫리지 않게 안쪽의 밝은 곳을 233 아래로 누른다
        LOOSE[:] = [1]; m = mask(a.astype(float)); v = a.astype(float); k = np.where(v.min(2) > 212, (212 + (v.min(2) - 212) * 21 / 43) / np.maximum(v.min(2), 1), 1); a = np.where(m[..., None], v * k[..., None], 255).astype('uint8')
    return a
def sub(x, q, no): a = np.array(part(x, q)); a[no] = 0; return Image.fromarray(a)
def fill(x, hold, keep, drop=None, soft=None, ring=None):
    """무기와 손을 걷어 낸 자리를 둘레의 색으로 채운 몸. soft(머리의 자리): 흰 옷이라 외곽선과 자루의 색이 번져 보이니 옷의 색만 부드럽게 편다"""
    b = A4(x)
    if soft:
        X, Y, R = soft; al = b[..., 3] > 0; h = nd.binary_dilation(area(hold), iterations=5) & al; ok = nd.binary_erosion(al, iterations=7) & ~nd.binary_dilation(h, iterations=4) & (b[..., :3].min(2) > 120); ix = nd.distance_transform_edt(~ok, return_indices=True)[1]; f = np.stack([nd.gaussian_filter(b[ix[0], ix[1], c].astype(float), 7) for c in range(3)], 2); b[h, :3] = f[h]; b[h & ~area(keep)] = 0
        if drop: b[area(drop)] = 0
        l, n = nd.label(b[..., 3] > 0); yy, xx = np.ogrid[:1024, :1024]; near = (xx - X) ** 2 + (yy - Y) ** 2 < (R + 24) ** 2   # 머리를 떼고 남은 작은 조각
        for i, q in enumerate(nd.find_objects(l)):
            z = l[q] == i + 1
            if z.sum() < 2500 and near[q][z].any(): b[q][z] = 0
        if ring:   # 머리 뒤의 둥근 고리: 지팡이에 가렸던 곳을 왼쪽의 고리를 뒤집어 잇는다
            f = b[:, np.clip(2 * ring[0] - np.arange(1024), 0, 1023)]; k = ((xx - X) ** 2 + (yy - Y) ** 2 < (R + 6) ** 2) & (yy < ring[1]) & (b[..., 3] == 0) & (f[..., 3] > 0); b[k] = f[k]
        return Image.fromarray(b)
    h = nd.binary_dilation(area(hold), iterations=3) & (b[..., 3] > 0); ok = (b[..., 3] > 0) & ~h; ix = nd.distance_transform_edt(~ok, return_indices=True)[1]; b[h] = b[ix[0][h], ix[1][h]]; b[h & ~area(keep)] = 0
    if drop: b[area(drop)] = 0
    return Image.fromarray(b)
def stride(x, boots, arm, plan):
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
LEGC = (44, 52, 62)
RUN = [[(0, (440, 770), (372, 800), 52, 1), (1, (570, 770), (622, 806), -22, 0)], [(0, (460, 770), (430, 800), 34, 1), (1, (540, 770), (530, 818), 0, 0)], [(1, (460, 770), (400, 796), 56, 1), (0, (550, 770), (600, 812), -26, 0)], [(1, (480, 770), (450, 800), 34, 1), (0, (530, 770), (516, 820), 0, 0)]]
def poser(base, held, name, P, HEAD, tail=1):
    def go(new, deg, dx, dy):
        """쥔 채로 지팡이를 돌려 옮긴 그림. 무기의 자리도 함께 옮겨 적는다"""
        t = math.radians(deg); c, s = math.cos(t), math.sin(t); m = lambda l: [(P[0] + dx + c * (a - P[0]) - s * (b - P[1]), P[1] + dy + s * (a - P[0]) + c * (b - P[1])) for a, b in l]
        BLADE[new] = {k: m(v) for k, v in BLADE[name].items()}
        if not tail: BLADE[new]['line'] = m(HEAD[:1]) * 2   # 뒤에서는 자루의 끝을 지웠다
        return shrink(Image.fromarray(over(base, turn(held, P, deg, (P[0] + dx, P[1] + dy)))), K, F, new)
    return go
def bend(o, k):
    p = np.zeros_like(o)
    for r in range(H0): p[r] = np.roll(o[r], round(max(0, AY - r) * k), 0)
    return p
seq = lambda w, a, b: [w, shift(w, 1), a, shift(a, 1), b]
mir = lambda o: np.roll(o[:, ::-1], 2 * AX - W0 + 1, 1); J = lambda o, dx: shift(o, 0, dx)
rise = lambda i, t: [i, breathe(i, 2), shift(t, -3), shift(t, -2), shift(t, -1)]

def make(who, k, tier):
    x, y = cell(who, 'front', k), cell(who, 'back', k); LOOSE[:] = [1] if SHEET[who].get('loose') else []; end = f'-{tier - 2}' if tier > 2 else ''; h = orb(*SHEET[who]['orb'][k]) if 'orb' in SHEET[who] else [SHEET[who].get('head', {}).get(i, v) for i, v in enumerate(HEAD)]
    BLADE['idle'] = dict(line=[(292, 896), (640, 618)], head=h, grip=[(472, 746), (616, 648)]); BLADE['back'] = dict(line=[(292, 896), (335, 864)], head=h, grip=[(616, 648)])
    a, b = blade(x.astype(float), 'idle'), blade(y.astype(float), 'back')
    so = SHEET[who]['orb'][k] if 'orb' in SHEET[who] else None; rg = SHEET[who].get('ring', {}).get(k); fr = poser(fill(x, HOLD(h), TORSO, soft=so, ring=rg), part(x, HOLD(h)), 'idle', (540, 700), h); bk = poser(fill(y, ARM(h), [(547, 616), (592, 616), (592, 745), (547, 745)], TAIL, so, rg), part(y, ARM(h)), 'back', (572, 660), h, 0)
    I, B = shrink(Image.fromarray(x), K, F, 'idle'), shrink(Image.fromarray(y), K, F, 'back'); rows = []
    for o, img, boots, arm, name, up, hit in ((I, x, BOOT, a, 'idle', fr('up', -13, 24, -32), fr('hit', 14, 50, -6)), (B, y, BOOTB, b, 'back', bk('bup', -20, 19, -15), bk('bhit', 20, 26, 6))):
        S4 = [shrink(Image.fromarray(r), K, F, name) for r in stride(img, boots, arm, RUN)]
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
