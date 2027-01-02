"""격투가의 두 갈래 2~7차를 받은 그림에서 만든다: 권사 fighter-0(건틀릿), 기공사 fighter-1(두 손의 둥근 고리). 이름-front.png와 이름-back.png, 윗줄 2·3·4차, 아랫줄 5·6·7차이다.
여섯 모습의 자세가 모두 같아, 왼쪽 발을 (300, 930)쯤에 맞춘 1024점으로 자리를 한 번만 적고 다른 것만 차수마다 적는다. 두 팔뚝을 팔꿈치에서 떼어 돌리고 내밀어 주먹을 지르고, 팔이 있던 자리는 둘레의 옷 색으로 채운다. 뒤에서는 오른쪽 팔만 움직인다.
python3 tools/sprites/fromfist.py 그림폴더 fighter-0|fighter-1 [차수] (처음과 1차는 fighter, first-b의 아랫줄)  → img/n/fighter-*.png, js/newart.js"""
from artkit import *
from fromknight import clean, bend, mir
from fromrogue import gait, stack, only, im
K, F = .1193, (400, 956)
SET = {'fighter': dict(file='first-b', box=((0, 520, 512, 1024), (512, 520, 1024, 1024)), ox=(17, 529), oy=(458,), z=.56), 'fighter-0': dict(x=(0, 342, 672, 1024, 0, 322, 686, 1024), ox=(-25, 311, 647), oy=(-10, 491), z=.5), 'fighter-1': dict(x=(0, 346, 666, 1024, 0, 346, 666, 1024), ox=(6, 327, 649), oy=(24, 511), z=.47)}
def cell(who, side, t):
    s = SET[who]; src = Image.open(f'{D}/{s.get("file", who)}-{side}.png').convert('RGB'); c, r = ((t - 2) % 3, (t - 2) // 3) if t > 1 else (t, 0); b = s['box'][t] if t < 2 else (s['x'][c + 4 * r], (0, 515)[r], s['x'][c + 4 * r + 1], (515, 1024)[r]); o = Image.new('RGB', src.size, 'white'); o.paste(src.crop(b), b[:2]); z = s['z']
    a = np.array(o.transform((1024, 1024), Image.AFFINE, (z, 0, s['ox'][c], 0, z, s['oy'][r]), Image.BICUBIC, fillcolor='white')); LOOSE[:] = [1]; PURE[:] = []; gap = np.zeros((1024, 1024), bool)
    if (who, t) == ('fighter-0', 7):   # 허벅지에 찍힌 제미나이의 흰 표시를 걷는다
        q = area([(488, 800), (505, 770), (545, 790), (545, 870), (515, 870), (490, 850)]) & (a.min(2) < 236) & (a[..., 2] > 84); ok = area([(400, 780), (560, 780), (560, 880), (400, 880)]) & ~q & (a[..., 0] > 190) & (a[..., 2] < 80); ix = nd.distance_transform_edt(~ok, return_indices=True)[1]; a[q] = a[ix[0][q], ix[1][q]]
    if (who, t, side) == ('fighter-0', 4, 'back'): gap = area(box(478, 515, 565, 645)) & (a.min(2) > 196) & (np.ptp(a.astype(int), axis=2) < 14)   # 얼굴과 어깨와 주먹 사이에 갇힌 배경
    m = mask(a.astype(float)); v = a.astype(float); k = np.where(v.min(2) > 212, (212 + (v.min(2) - 212) * 21 / 43) / np.maximum(v.min(2), 1), 1); PURE[:] = [1]; return np.where((m & ~gap)[..., None], v * k[..., None], 255).astype('uint8')   # 안쪽의 밝은 곳이 배경으로 뚫리지 않게
def fill(a, hole, keep, flat=1):
    """팔을 떼어 낸 자리를 둘레의 색으로 부드럽게 채운다. keep 밖은 비운다"""
    b = a.copy(); al = b[..., 3] > 0; h = nd.binary_dilation(hole, iterations=4) & al; ok = nd.binary_erosion(al, iterations=6) & ~nd.binary_dilation(h, iterations=4); ok[:, :352 if flat > 1 else 0] = 0; ok[:, 490 if flat > 1 else 1024:] = 0; ix = nd.distance_transform_edt(~ok, sampling=(flat, 1), return_indices=True)[1]; f = np.stack([nd.gaussian_filter(b[ix[0], ix[1], c].astype(float), 4) for c in range(3)], 2); b[h, :3] = f[h]; b[h & ~keep] = 0; return b
box = lambda x0, y0, x1, y1: [(x0, y0), (x1, y0), (x1, y1), (x0, y1)]
SKIN = (228, 166, 128)
# near 앞쪽 팔뚝, lead 내민 팔뚝, rear 뒤에서 보이는 팔뚝, 모두 [자리, 팔꿈치, 어깨]. glove: 그 가운데 무기(건틀릿, 고리)인 자리. keep: 팔을 떼고도 몸이 남는 왼쪽 끝. up·upb: 앞과 뒤의 위팔 색, pant: 넓적다리 색, legs·legsb: 다리의 자리(뒤쪽, 앞쪽)
NEAR = [(240, 690), (262, 652), (300, 648), (345, 618), (405, 616), (432, 640), (432, 700), (410, 722), (350, 726), (315, 746), (265, 746), (238, 715)]
LEAD = [(516, 575), (560, 545), (605, 552), (635, 610), (632, 655), (590, 700), (570, 718), (535, 720), (500, 705), (492, 660), (515, 625), (528, 632), (516, 600)]
REAR = [(534, 575), (560, 552), (600, 548), (632, 590), (628, 640), (590, 715), (540, 725), (512, 700), (540, 650), (556, 630)]
G0 = lambda x: (box(x, 560, 470, 780), [(500, 500), (680, 500), (680, 700), (590, 735), (530, 655), (505, 640)], [(520, 530), (680, 530), (680, 700), (610, 700), (540, 655), (520, 640)])
N1 = [(266, 690), (268, 655), (283, 636), (320, 634), (345, 640), (352, 645), (395, 640), (425, 665), (428, 700), (400, 725), (385, 740), (350, 738), (300, 732), (272, 725)]
L1 = [(520, 592), (550, 558), (578, 546), (605, 548), (635, 610), (632, 655), (590, 700), (570, 718), (535, 720), (500, 705), (492, 660), (515, 625), (525, 632)]
R1_ = [(522, 590), (534, 575), (560, 552), (600, 548), (632, 590), (628, 640), (590, 715), (540, 725), (512, 700), (524, 655), (526, 634), (548, 612)]
GL = (N1, [(510, 560), (680, 520), (680, 700), (574, 700), (526, 645), (532, 600)], [(515, 560), (680, 530), (680, 700), (566, 702), (526, 640), (515, 600)])
LG = (box(240, 804, 398, 980), box(402, 804, 570, 980))
MAN = {
    0: dict(near=N1, lead=L1, rear=R1_, glove=GL, keep=300, up=SKIN, upb=SKIN, pant=(190, 184, 176), legs=LG, legsb=LG), 1: dict(near=N1, lead=L1, rear=R1_, glove=GL, keep=296, up=SKIN, upb=SKIN, pant=(48, 98, 156), legs=LG, legsb=LG),
    2: dict(near=NEAR, lead=LEAD, rear=REAR, glove=G0(308), keep=300, up=SKIN, upb=SKIN, pant=(74, 62, 62), legs=(box(255, 800, 398, 980), box(402, 800, 560, 980)), legsb=(box(255, 800, 396, 980), box(397, 800, 560, 980))),
    3: dict(near=NEAR, lead=LEAD, rear=REAR, glove=G0(278), keep=262, up=SKIN, upb=SKIN, pant=(160, 34, 44), legs=(box(262, 806, 400, 980), box(412, 806, 560, 980)), legsb=(box(262, 818, 396, 980), box(414, 806, 560, 980))),
    4: dict(near=NEAR, lead=LEAD, rear=REAR, glove=(NEAR, LEAD, REAR), keep=240, up=SKIN, upb=(96, 66, 52), pant=(196, 142, 50), legs=([(290, 805), (372, 800), (368, 850), (340, 885), (345, 975), (255, 975), (260, 905), (282, 890)], [(440, 800), (525, 800), (522, 870), (560, 925), (450, 940), (455, 880)]), legsb=(box(262, 858, 345, 980), box(460, 815, 570, 980))),
    5: dict(near=NEAR, lead=LEAD, rear=[(560, 590), (578, 562), (612, 565), (632, 620), (606, 690), (562, 728), (508, 725), (494, 700), (530, 655), (566, 630)], glove=(NEAR, LEAD, REAR), keep=250, up=(206, 128, 100), upb=(104, 66, 52), pant=(190, 140, 54), legs=(box(262, 812, 392, 980), [(472, 800), (560, 800), (560, 980), (440, 980), (440, 892), (472, 866)]), legsb=(box(255, 850, 345, 980), box(430, 850, 560, 980))),
    6: dict(near=[(250, 690), *NEAR[1:-1], (250, 715)], lead=[(524, 575), *LEAD[1:-1], (524, 600)], rear=[(528, 615), (545, 595), (578, 600), (596, 622), (612, 630), (606, 665), (580, 690), (572, 738), (545, 748), (510, 738), (478, 715), (468, 670), (500, 625)], glove=(NEAR, LEAD, [(520, 580), (640, 580), (640, 700), (588, 690), (560, 655), (540, 645)]), keep=240, up=(206, 208, 222), upb=(206, 208, 222), pant=(196, 198, 214), legs=(box(262, 838, 398, 980), [(474, 820), (560, 820), (560, 980), (440, 980), (440, 892), (474, 862)]), legsb=(box(255, 862, 386, 980), [(400, 866), (528, 850), (532, 905), (545, 980), (400, 980)])),
    7: dict(near=[(232, 640), (300, 632), (345, 618), (400, 616), (448, 640), (452, 670), (442, 738), (400, 744), (330, 744), (270, 750), (230, 720)], lead=[(516, 575), (560, 550), (590, 512), (640, 555), (658, 610), (652, 640), (612, 690), (590, 718), (545, 726), (505, 710), (492, 665), (512, 625), (526, 625), (514, 600)], rear=[(512, 612), (522, 575), (552, 555), (575, 490), (578, 440), (600, 405), (680, 405), (718, 480), (700, 560), (640, 600), (625, 660), (590, 712), (545, 718), (528, 700), (560, 650), (530, 622)], glove=(box(290, 560, 470, 780), box(510, 480, 680, 655), box(560, 380, 740, 600)), keep=262, up=(224, 118, 48), upb=(222, 116, 46), pant=(214, 108, 46), legs=(box(262, 812, 395, 980), box(434, 812, 560, 980)), legsb=(box(262, 836, 396, 980), box(408, 832, 560, 980))),
}
# ── 기공사 ── 손에 쥔 고리의 가운데와 안팎의 반지름. 뒤에서는 팔이 달, 꽃잎, 꽃가지에 가리는 차수가 있어, 움직이는 팔은 모두 2차의 온전한 팔을 그 차수의 색으로 물들여 쓴다
RING = dict(near=(385, 670), lead=(581, 598), rear=(581, 598)); R0, R1 = 54, 90
yy, xx = np.ogrid[:1024, :1024]
def disc(q, r): (X, Y) = RING[q]; return (xx - X) ** 2 + (yy - Y) ** 2 < r * r
band = lambda l, w: np.array(ImageDraw_(l, w)) > 0
def ImageDraw_(l, w): i = Image.new('L', (1024, 1024)); ImageDraw.Draw(i).line(l, fill=1, width=w, joint='curve'); return i
HANDQ = [(298, 650), (306, 622), (330, 610), (358, 612), (378, 632), (380, 656), (352, 680), (318, 680)]
LOW = [(496, 655), (512, 640), (600, 640), (604, 680), (588, 722), (560, 722), (520, 706), (498, 690)]   # 고리 아래로 보이는 소매
LOWB = [(520, 600), (600, 610), (606, 690), (590, 722), (556, 724), (520, 704), (500, 680)]
CHI = {   # ring·cuff: 고리와 소맷부리의 색, hide: 뒤에서 팔보다 앞에 있어 남길 것, y·yb: 장화의 목(왼쪽, 오른쪽)
    2: dict(ring=None, cuff=None, hide=None, y=(884, 876), yb=(884, 882)), 3: dict(ring=None, cuff=(214, 186, 120), hide=[(400, 480), (538, 480), (544, 590), (556, 690), (590, 760), (400, 760)], y=(882, 872), yb=(886, 880)),
    4: dict(ring=(128, 204, 240), cuff=(206, 156, 84), hide=[(400, 480), (540, 480), (540, 560), (540, 592), (520, 600), (545, 700), (580, 760), (400, 760)], y=(900, 893), yb=(894, 893)), 5: dict(ring=(112, 208, 180), cuff=None, hide=[(518, 676), (586, 604), (606, 608), (608, 632), (546, 692), (522, 694)], y=(886, 884), yb=(886, 884)),
    6: dict(ring=(242, 150, 186), cuff=(206, 156, 84), hide=[(480, 470), (600, 480), (648, 566), (592, 574), (572, 592), (578, 640), (562, 650), (520, 622), (480, 560)], y=(890, 880), yb=(890, 880)), 7: dict(ring=None, cuff=(206, 156, 84), hide=[(590, 655), (640, 632), (690, 680), (660, 745), (610, 735), (585, 690)], y=(896, 898), yb=(886, 890)),
}
def hidden(a, tier):
    """뒤에서 팔보다 앞에 있는 것"""
    h = CHI[tier]['hide']; k = area(h) if h else np.zeros((1024, 1024), bool)
    if tier == 5: k |= nd.binary_dilation(nd.binary_opening((a.max(2) < 104) & (a[..., 2] > a[..., 0] + 4), iterations=5), iterations=7)
    if tier == 7: k |= band([(500, 572), (560, 622), (625, 668)], 24) | band([(540, 620), (566, 655)], 40) | area([(480, 500), (700, 480), (700, 610), (640, 590), (600, 552), (560, 552), (545, 590), (480, 590)])
    return k
def dye(a, tier):
    """2차의 팔을 그 차수의 색으로"""
    o = a.astype(float); v = o[..., :3]; l = v.mean(2, keepdims=True) / 232; ring = disc('rear', R1) & ~disc('rear', R0 - 2) & (np.ptp(v, 2) < 40) & ((yy < 592) & (xx > 520) | (xx > 603)); teal = (v[..., 1] - v[..., 0] > 22) & ~ring
    for k, c in ((ring, CHI[tier]['ring']), (teal, CHI[tier]['cuff'])):
        if c: o[..., :3][k] = np.clip(l[k] * np.array(c) * (1 if c is CHI[tier]['ring'] else 1.5), 0, 255)
    return o.astype('uint8')
JOINT = dict(near=((275, 700), (272, 640)), lead=((522, 692), (494, 645)), rear=((545, 700), (480, 640)))
JOINT1 = dict(near=((340, 645), (300, 664)), lead=((520, 690), (484, 606)), rear=((535, 690), (478, 604)))
def sleeve(a, b, w, col):
    """새로 그리는 위팔: 위는 밝고 아래는 그늘진 둥근 팔"""
    o = np.array(limb(a, b, w, col)); n = (-(b[1] - a[1]), b[0] - a[0]); L = math.hypot(*n) or 1; d = ((xx - a[0]) * n[0] + (yy - a[1]) * n[1]) / L / (w / 2) * (1 if n[1] >= 0 else -1); k = np.where(d > .28, .78, np.where(d < -.3, 1.09, 1)); q = o[..., :3].max(2) > 60
    o[..., :3][q] = np.clip(o[..., :3] * k[..., None], 0, 250)[q]; return Image.fromarray(o)
def arms(who, tier, f, back):
    """움직일 팔마다 [몸에서 떼어 낼 자리, 그릴 그림, 그 자리, 그 가운데 무기]"""
    m = f[..., 3] > 0; out = {}
    if who != 'fighter-1':
        for i, q in enumerate(('near', 'lead', 'rear')):
            if (q == 'rear') == bool(back): p = area(MAN[tier][q]) & m; out[q] = p, f, p, p & area(MAN[tier]['glove'][i])
    elif back:
        d = A4(cell(who, 'back', 2)); z = lambda a: (disc('rear', R1) & (xx > 503) | area(LOWB)) & (a[..., 3] > 0); g = disc('rear', R1) & ~disc('rear', R0) & ((yy < 592) & (xx > 520) | (xx > 603)); p = z(f) & ~hidden(f[..., :3], tier); q = z(d); out['rear'] = p, dye(d, tier), q, q & g
    else:
        h = area(HANDQ) & m; r = disc('near', R1) & ~disc('near', R0) & m & ~h; r &= ~area([(296, 680), (322, 680), (322, 760), (280, 760)]); out['lead'] = (v := (disc('lead', R1) | area(LOW)) & m), f, v, v & disc('lead', R1) & ~disc('lead', R0); out['near'] = h | r, f, h | r, r
    return out
def make(who, tier):
    chi = who == 'fighter-1'; M = MAN[tier] if not chi else dict(keep=0, up=(c := (214, 214, 224) if tier < 6 else (226, 220, 208)), upb=c, pant=(50, 50, 62), **{'legs' + b: (box(255, CHI[tier]['y' + b][0], 352, 980), box(446, CHI[tier]['y' + b][1], 570, 980)) for b in ('', 'b')}); joint = JOINT1 if chi else JOINT; x, y = cell(who, 'front', tier), cell(who, 'back', tier); res, runs = [], []; sm = lambda o, n: shrink(im(o), K, F, n); X = np.arange(1024)[None] + np.zeros((1024, 1))
    for a, n, back in ((x, 'idle', 0), (y, 'back', 1)):
        f = A4(a); m = f[..., 3] > 0; names = ('rear',) if back else ('lead', 'near'); A = arms(who, tier, f, back); wp = np.any([v[0] & v[3] for v in A.values()], 0); BLADE[n] = wp; body = f
        for q in names: body = fill(body, A[q][0], dict(near=X > M['keep'], lead=X < 505, rear=X < 515)[q], 5 if tier < 2 and q == 'near' else 1)
        body = im(clean(body, 300 if chi or tier == 5 else 1500, 0)); ll, lr = [area(q) & m for q in M['legsb' if back else 'legs']]; top = [np.where(v.any(1))[0].min() for v in (lr, ll)]; rest = f.copy(); rest[ll | lr] = 0; v = rest[..., 3] > 0; rest[v & ~nd.binary_opening(v, iterations=5) & nd.binary_dilation(ll | lr, iterations=18)] = 0; rest = clean(rest, 300, 0); ws = only(rest, wp); rest[wp] = 0
        runs.append(gait(f, lr, ll, (470, top[0] + 16), (322, top[1] + 16), M['pant'], [im(rest), ws], n, 1, sm))
        def pose(name, **mv):
            """팔마다 (돌리는 각도, dx, dy)"""
            L, arms = [body], []
            for q in names:
                (_, art, P, G), (e, s) = A[q], joint[q]; deg, dx, dy = mv.get(q, (0, 0, 0)); to = (e[0] + dx, e[1] + dy)
                if (deg, dx, dy) != (0, 0, 0): L.append(sleeve(s, to, 72 if chi else 52, M['upb' if back else 'up']))
                L += [turn(only(art, P & ~G), e, deg, to), turn(only(art, G), e, deg, to)]; arms.append(len(L) - 1)
            return sm(stack(name, L, arms), name)
        if back: w1, h1, w2, h2, w3, h3, top = [pose(n + str(i), rear=(v[0], v[1] - 30, v[2]) if (who, tier) == ('fighter-0', 7) and v[1] > 40 else v) for i, v in enumerate(((-14, -36, 4), (58, 44, -26), (30, -24, 24), (-16, 42, -58), (-22, -44, -6), (40, 70, -40), (-10, 14, -70)))]
        else: w1, h1, w2, h2, w3, h3, top = [pose(n + str(i), near=v, lead=w) for i, (v, w) in enumerate((((4, -34, 6), (6, 16, -4)), ((-10, 160 if chi else 196, -36), (-8, -60, 12)), ((28, -20, 20), (4, 6, 4)), ((-74, 128, 10), (-6, -40, 6)), ((0, 10, -6), (-8, -44, 4)), ((0, -22, 4), (42, 66, -26)), ((-76, 46, -44), (-4, 20, -66))))]
        res.append(([w1, shift(w1, 0, -1), shift(bend(h1, .05), 0, 3), shift(bend(h1, .05), 0, 2), h1], [bend(w2, .04), shift(bend(w2, .04), 1), shift(bend(h2, .05), -2, 1), shift(bend(h2, .05), -1), h2], [bend(w3, -.07), bend(w3, -.09), shift(bend(h3, .08), 0, 5), shift(bend(h3, .08), 0, 4), shift(h3, 0, 2)], top))
    I, B = sm(x, 'idle'), sm(y, 'back'); rows, moves, skill = [], [], []
    for o, r, (a, b, c, up), other in ((I, runs[0], res[0], B), (B, runs[1], res[1], I)): rows += [[breathe(o, i) for i in (0, 1, 2, 1)], r, a]; moves += [b, c]; skill += [[a[0], other, mir(other), a[2], a[-1]], [o, breathe(o, 2), shift(up, -2), shift(up, -1), up]]
    game(*tag(who, tier), tier + 1, rows, moves, skill, dict(down=0, spin=3, up=1, point=2, **{'raise': 4, 'shout': 4}), head(x, 'idle', K * 1.15, (375, 575)))
if __name__ == '__main__':
    for t in (0, 1) if sys.argv[2] == 'fighter' else range(2, 8):
        if len(sys.argv) < 4 or int(sys.argv[3]) == t: make(sys.argv[2], t)
