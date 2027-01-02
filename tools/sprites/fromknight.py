"""칼을 두 손으로 쥔 모습(기사와 광전사 2~7차)을 받은 그림에서 만든다. 몸과 자세가 모두 같아, 칼끝을 (700, 412)에 맞춘 1024점으로 자리를 한 번만 적는다. 저마다 다른 것은 방패(SHIELD)와 칼의 모양(BROAD)뿐이다.
기사 2차는 warrior-0-front-wings.png·warrior-0-back-wings.png의 첫 모습, 3~7차는 warrior-0-no-wings.png(윗줄 앞, 아랫줄 뒤). 광전사는 warrior-1-front.png·warrior-1-back.png(윗줄 2·3·4차, 아랫줄 5·6·7차)이다.
칼은 방패에 가린 곳을 날의 결을 따라 이어 그려 통째로 만들고, 그 칼과 두 손을 돌려 공격의 자세를 만든다. 뒤에서는 칼이 몸 뒤로 간다.
python3 tools/sprites/fromknight.py 그림폴더 warrior-0|warrior-1 [차수] (전사 1차는 warrior, first-a의 첫 모습)  → img/n/warrior-*.png, js/newart.js"""
from artkit import *
K, F = .1193, (385, 952)
def cell(file, box, tip, size):
    im = Image.open(f'{D}/{file}.png').convert('RGB'); o = Image.new('RGB', im.size, 'white'); o.paste(im.crop(box), box[:2]); z = size / 2
    return np.array(o.transform((1024, 1024), Image.AFFINE, (z, 0, tip[0] - 700 * z, 0, z, tip[1] - 412 * z), Image.BICUBIC, fillcolor='white'))
COL = [((0, 280), 256), ((280, 548), 524), ((548, 812), 799), ((812, 1077), 1063), ((1077, 1344), 1327)]
TIP = [(337, 204), (670, 204), (997, 204), (337, 709.5), (668, 705), (997, 701)]
def pair(who, t):
    if who == 'warrior': return [cell(f'first-a-{s}', (0, 0, 360, 500), p, .926) for s, p in (('front', (332, 195)), ('back', (331, 190)))]
    if who == 'warrior-1': c, r = (t - 2) % 3, (t - 2) // 3; b = ((0, 352, 690)[c], (0, 515)[r], (352, 690, 1024)[c], (515, 1024)[r]); o = [cell(f'warrior-1-{s}', b, TIP[t - 2], 1) for s in ('front', 'back')]
    elif t == 2: o = [cell(f'warrior-0-{s}-wings', (0, 0, 352, 520), (334, 206), 1) for s in ('front', 'back')]
    else: (a, b), v = COL[t - 3]; o = [cell('warrior-0-no-wings', (a, y0, b, y1), (v, ty), .765) for y0, y1, ty in ((0, 388, 162), (388, 756, 518))]
    for x in o if who == 'warrior-0' else ():   # 투구와 흉갑의 흰 빛이 배경으로 뚫리지 않게 누른다
        m = mask(x.astype(float)); h = nd.binary_fill_holes(m) & ~m; h[:, 480:] &= False; h[780:880] = False; x[h] = np.minimum(x[h], 232)
    if who == 'warrior-1' and t in (3, 4, 6):   # 턱과 어깨와 칼 사이에 갇힌 배경
        for x in o: w = np.zeros((1024, 1024), bool); w[470:640, 200:540] = 1; w &= x.min(2) > 222; x[w] = 255
    if (who, t) == ('warrior-1', 7):   # 무릎에 찍힌 제미나이의 흰 표시: 바깥은 비우고 안은 둘레의 색으로
        for x in o: q = area([(478, 786), (512, 776), (518, 840), (480, 838)]); k = q & (np.ptp(x.astype(int), axis=2) < 60) & (x.min(2) > 95); ix = nd.distance_transform_edt(k, return_indices=True)[1]; x[k] = x[ix[0][k], ix[1][k]]
    return o
SHIELD = {2: [(576 + 79 * math.cos(i / 12 * math.pi), 680 + 117 * math.sin(i / 12 * math.pi)) for i in range(24)],
          3: [(507, 592), (552, 586), (607, 548), (635, 572), (680, 580), (676, 680), (646, 772), (592, 833), (531, 764), (507, 680)], 4: [(497, 580), (552, 577), (601, 546), (635, 572), (677, 564), (675, 680), (638, 779), (590, 834), (527, 764), (498, 680)],
          5: [(470, 586), (519, 592), (569, 549), (649, 571), (647, 680), (623, 772), (571, 833), (501, 749), (474, 642)], 6: [(474, 669), (486, 625), (498, 586), (534, 579), (553, 547), (600, 547), (653, 580), (668, 680), (649, 779), (596, 814), (553, 814), (500, 791), (471, 699)],
          7: [(496, 572), (552, 592), (594, 553), (627, 594), (672, 553), (668, 680), (638, 779), (590, 837), (519, 757), (499, 650)]}
o_ = lambda l: [(a + 100, b + 350) for a, b in l]
BROAD = {6: dict(blade=o_([(606, 50), (592, 112), (580, 182), (535, 225), (490, 255), (440, 302), (398, 290), (360, 318), (350, 345), (305, 290), (345, 224), (388, 196), (424, 140), (470, 90), (518, 58)]), back=o_([(403, 222), (428, 158), (470, 136), (468, 92), (518, 58), (606, 50), (592, 112), (580, 182), (535, 225), (490, 255), (440, 302), (410, 300)]),
                 hilt=o_([(255, 262), (280, 262), (320, 300), (352, 345), (395, 352), (395, 372), (368, 378), (352, 418), (332, 415), (328, 372), (300, 365), (298, 395), (270, 410), (240, 410), (205, 440), (198, 470), (160, 478), (148, 450), (165, 435), (215, 395), (218, 350), (250, 335), (285, 345), (278, 310), (258, 290)])),
         7: dict(blade=o_([(606, 42), (598, 110), (550, 222), (494, 255), (452, 302), (402, 302), (366, 318), (345, 362), (292, 312), (328, 254), (362, 234), (404, 174), (454, 124), (522, 82)]), back=o_([(416, 200), (416, 176), (454, 124), (522, 82), (606, 42), (598, 110), (550, 222), (494, 255), (452, 302), (400, 300), (420, 250)]),
                 hilt=o_([(245, 278), (275, 282), (310, 318), (340, 365), (365, 395), (365, 405), (330, 395), (300, 385), (290, 400), (255, 415), (200, 450), (168, 470), (165, 490), (138, 492), (132, 460), (150, 452), (215, 400), (225, 360), (260, 345), (285, 350), (275, 320), (255, 305)]))}
FIRST = dict(   # 전사 1차(first-a의 첫 모습)
    blade=[(712, 398), (696, 492), (600, 585), (455, 692), (440, 685), (438, 652), (396, 640), (392, 628), (480, 545), (620, 418)], back=[(478, 606), (490, 592), (626, 424), (710, 398), (690, 490), (560, 625), (520, 668), (540, 704), (520, 720), (500, 706), (470, 662), (462, 648), (484, 632)],
    hilt=[(350, 612), (362, 606), (382, 612), (402, 636), (444, 634), (438, 680), (466, 712), (470, 735), (444, 742), (424, 716), (410, 724), (392, 738), (366, 752), (330, 770), (316, 790), (300, 798), (278, 786), (280, 764), (306, 744), (318, 738), (306, 712), (320, 690), (348, 682), (366, 676), (366, 662), (384, 656), (350, 628)])
def edge(who, tier):
    """칼날의 자리"""
    if who == 'warrior': return FIRST['blade']
    if who == 'warrior-1' and tier in BROAD: return BROAD[tier]['blade']
    w = 24 if tier == 6 else 10 if tier == 5 or who == 'warrior-1' else 3; return [(710, 400), (688 + w / 2, 496 + w / 2), (600, 572 + w), (466, 694), (440, 668), (416, 640), (500 if w > 9 else 502, 552 - w), (626 - w, 428 - w)]
def hands(who, tier):
    """자루와 두 손"""
    if who == 'warrior': return FIRST['hilt']
    if who == 'warrior-1' and tier in BROAD: return BROAD[tier]['hilt']
    w = 8 if who == 'warrior-0' and tier > 5 else 0; return [(374 - w, 608), (388, 606 - w), (402, 608 - w), (428, 640), (466 + w, 634 - w), (460, 676), (492 + w, 708), (492 + w, 740 + w), (462, 742), (442, 712), (428, 720), (404, 738), (382, 750), (352, 756), (338, 774), (322, 790), (304, 786), (300, 764), (328, 742), (348, 740), (334, 712), (344, 690), (372, 682), (388, 680), (388, 666), (404, 656), (372 - w, 626)]
def behind(who, tier):
    """뒤에서 보이는 칼날과 날밑"""
    if who == 'warrior': return FIRST['back']
    if who == 'warrior-0': return [(a - 14 * (b < 600), b - 12 * (b < 600)) if (a, b) in SEEN[:3] else (a + 6, b) for a, b in SEEN] if tier == 5 else SEEN
    return BROAD[tier]['back'] if tier in BROAD else o_({2: [(396, 196)], 3: [(398, 192), (404, 214), (418, 224), (402, 236)], 4: [(428, 168), (430, 222), (442, 232), (418, 262), (412, 285)], 5: [(432, 156), (416, 186), (400, 226)]}[tier] + [(400, 285), (396, 296), (402, 326), (424, 332), (434, 314), (410, 290), (566, 158), (592, 124), (606, 50), (524, 68)])
TORSO = [(300, 560), (480, 540), (500, 560), (500, 760), (440, 800), (350, 830), (290, 850), (262, 800), (264, 745), (290, 660)]
def legs_of(a, front, d=0):
    """두 다리: 아래쪽에서 앞치마(가운데 천)가 아닌 것을 가운데에서 나눈다. 다리 사이의 어두운 선까지 모두 다리를 따라간다"""
    area = lambda l: globals()['area']([(x + d, y) for x, y in l])
    lo = nd.binary_dilation(area([(262, 786), (350, 800), (430, 808), (444, 790), (508, 770), (545, 800), (560, 980), (200, 980), (232, 850)] if front else [(258, 796), (290, 832), (345, 850), (420, 812), (440, 822), (495, 822), (510, 786), (545, 800), (560, 980), (200, 980), (230, 850)]), iterations=1)
    tab = area([(345, 700), (436, 700), (436, 852), (392, 888), (345, 852)] if front else [(300, 700), (412, 700), (412, 850), (380, 880), (340, 888), (300, 852)]); x = np.arange(1024)[None] + np.zeros((1024, 1)); m = lo & ~tab; c = (392 if front else 356) + d
    return m & (x >= c), m & (x < c)
def clean(a, n=9000, left=230):
    """떼고 남은 작은 조각을 지운다(몸 왼쪽에 떠 있는 별은 남긴다)"""
    l, k = nd.label(a[..., 3] > 0)
    for i, b in enumerate(nd.find_objects(l)):
        z = l[b] == i + 1
        if z.sum() < n and b[1].start > left: a[b][z] = 0
    return a
SEEN = [(506, 554), (500, 540), (626, 426), (708, 404), (686, 496), (600, 575), (540, 600), (520, 600)]   # 뒤에서 보이는 칼날
DIR = (.74, -.672)
def cut(a, m): a = a.copy(); a[m] = 0; return a
def im(a): return Image.fromarray(a)
def whole(x, seen, poly, open):
    """가린 곳까지 이어 그린 칼날: 빈 점은 칼끝 쪽으로 가며 처음 만나는 보이는 점의 색을 쓴다"""
    o = np.where(seen[..., None], A4(x), 0); need = area(poly) & ~seen & ~open; ys, xs = np.where(need); done = np.zeros(len(ys), bool)
    for t in range(6, 420, 3):
        Y, X = np.clip((ys + DIR[1] * t).astype(int), 0, 1023), np.clip((xs + DIR[0] * t).astype(int), 0, 1023); k = ~done & seen[Y, X] & nd.binary_erosion(seen, iterations=1)[Y, X] if t < 300 else ~done & seen[Y, X]; o[ys[k], xs[k]] = o[Y[k], X[k]]; done |= k
        if done.all(): break
    return o
def fill(a, hole, keep, strip=None):
    """칼과 손이 있던 자리를 둘레의 갑옷 색으로 부드럽게 채운다"""
    b = a.copy(); al = b[..., 3] > 0; h = nd.binary_dilation(nd.binary_closing(hole, iterations=14), iterations=7) & al; ok = nd.binary_erosion(al, iterations=12) & ~nd.binary_dilation(h, iterations=5) & area([(290, 560), (500, 540), (500, 760), (290, 780)])
    x = np.arange(1024)[None] + np.zeros((1024, 1)); red = (x > strip[0]) & (x < strip[1]) & (np.arange(1024)[:, None] > 722) if strip else np.zeros_like(h)   # 앞치마는 앞치마의 색으로만 채운다
    for z in (red, ~red) if strip else (~red,):
        ix = nd.distance_transform_edt(~(ok & z), return_indices=True)[1]; f = np.stack([nd.gaussian_filter(b[ix[0], ix[1], c].astype(float), 9) for c in range(3)], 2); b[h & z, :3] = f[h & z]
    b[h & ~area(keep)] = 0; return b
def stack(name, layers, w):
    """겹쳐 그리고, 무기(w번째)가 보이는 자리를 name으로 적는다"""
    al = [np.array(v)[..., 3] > 0 for v in layers]; BLADE[name] = al[w] & ~np.any(al[w + 1:] or [np.zeros_like(al[0])], 0); return over(*layers)
bend = lambda o, k: np.array([np.roll(o[r], round(max(0, AY - r) * k), 0) for r in range(H0)])
mir = lambda o: np.roll(o[:, ::-1], 2 * AX - W0 + 1, 1)

METAL = {'warrior': {1: (146, 150, 172)}, 'warrior-0': {2: (150, 154, 176), 3: (140, 144, 168), 4: (190, 168, 128), 5: (186, 190, 206), 6: (62, 62, 108), 7: (140, 176, 212)}, 'warrior-1': {2: (136, 150, 176), 3: (74, 72, 84), 4: (150, 40, 46), 5: (70, 78, 100), 6: (64, 62, 76), 7: (84, 58, 56)}}   # 새로 그리는 팔과 넓적다리의 색
def make(who, tier):
    D1 = -24 if who == 'warrior' else 0; LIMB = METAL[who][tier]; tidy = lambda a: clean(a, left=230 if who == 'warrior-0' else 0); E, x, y = edge(who, tier), *pair(who, tier); sh = area(SHIELD[tier]) if who == 'warrior-0' else np.zeros((1024, 1024), bool); m = mask(x.astype(float)); hd = area(hands(who, tier)) & m; seen = area(E) & m & ~sh & ~hd; face = A4(x)
    sword, grip = whole(x, seen, E, np.zeros_like(sh) if who == 'warrior-0' else ~hd), np.where(hd[..., None], face, 0).astype('uint8'); body = tidy(fill(face, seen | hd, TORSO, (328, 412) if who == 'warrior' else None)); body[sh & m] = 0; shield = np.where((sh & m)[..., None], face, 0).astype('uint8')
    my = mask(y.astype(float)); sb = area(behind(who, tier)) & my & ~sh; backw = whole(y, sb, E, np.zeros_like(sh) if who == 'warrior-0' else area(behind(who, tier))); rear = A4(y); bodyb = tidy(cut(rear, sb)); P = (405, 700); sm = lambda o, n: shrink(im(o), K, F, n)
    def front(n, deg, dx, dy): to = (P[0] + dx, P[1] + dy); arm = ((472, 590), (560, 670)) if who == 'warrior-0' else ((476, 590), (to[0] + 26, to[1] - 14)); return sm(stack(n, [im(body), limb(*arm, 50, LIMB), im(shield), limb((300, 690), (to[0] - 30, to[1] + 6), 46, LIMB), turn(im(sword), P, deg, to), turn(im(grip), P, deg, to)], 4), n)
    def back(n, deg, dx, dy):
        if who == 'warrior-0': return sm(stack(n, [turn(im(backw), P, deg, (P[0] + dx, P[1] + dy)), im(bodyb)], 0), n)
        to = (P[0] + dx * .55, P[1] + dy); return sm(stack(n, [turn(im(backw), P, deg, to), limb((468, 640), (to[0] + 24, to[1] - 6), 50, LIMB), im(bodyb)], 0), n)   # 방패가 없으면 칼이 떨어져 보이니 팔을 이어 그린다
    BLADE['idle'], BLADE['back'] = seen, sb; I, B = sm(x, 'idle'), sm(y, 'back'); rows = []
    def legs(a, n, f, hn, hf, an, af, order=1, dn=(0, 0), df=(0, 0)):
        N = turn(im(np.where(n[..., None], A4(a), 0).astype('uint8')), hn, an, (hn[0] + dn[0], hn[1] + dn[1])); Q = dark(turn(im(np.where(f[..., None], A4(a), 0).astype('uint8')), hf, af, (hf[0] + df[0], hf[1] + df[1])), .84); return (Q, N) if order else (N, Q)
    hit, hitb = front('hit', 64, 44, 4), back('bhit', 62, 60, 10); up, upb = front('up', -40, 74, -34), back('bup', -22, 110, -30)
    A, Ab = (1.5, -.5, 54, 50, 7, -30), (1.5, -.5, 54, 50, 9, -29)
    for a, q, o, n, f, hn, hf, u, h, arcs in ((x, 'idle', I, *legs_of(x, 1, D1), (475, 790), (305, 800), up, hit, A), (y, 'back', B, *legs_of(y, 0, D1), (462, 815), (300, 825), upb, hitb, Ab)):
        n, f = n & ~BLADE[q] & ~sh, f & ~BLADE[q] & ~sh; b = im(tidy(cut(A4(a), n | f))); st = [limb((hf[0] + 25, hf[1] - 15), (hf[0] - 5, hf[1] + 15), 58, LIMB), limb((hn[0] - 15, hn[1] - 15), (hn[0] + 8, hn[1] + 10), 58, LIMB)]
        R = [over(*st, *legs(a, n, f, hn, hf, -28, 52), b), over(*legs(a, n, f, hn, hf, 6, 40, 1, (-47, 0), (56, -19)), b), over(*st, *legs(a, f, n, hf, hn, -32, 50, 1, (89, -19), (-122, 9)), b), over(*legs(a, f, n, hf, hn, 0, 46, 1, (47, -15), (-47, -15)), b)]
        S4 = [sm(r, q) for r in R]; rows += [[breathe(o, i) for i in (0, 1, 2, 1)], [shift(S4[i // 2], d) for i, d in enumerate((0, 1, -2, -3, 0, 1, -2, -3))], [u, shift(u, 1, -2), arc(h.copy(), *arcs), arc(h.copy(), *arcs, .6), h]]
    wf, tf, wb, tb = front('wf', 20, -14, 0), front('tf', 36, 84, -4), back('wb', 14, 0, 0), back('tb', 34, 96, 4)
    lift = lambda h, u, a: [bend(h, -.06), shift(bend(h, -.06), 1), arc(bend(u, .05), a[1], a[0], *a[2:]), arc(bend(u, .05), a[1], a[0], *a[2:], .6), u]
    push = lambda w, t: [bend(w, -.09), bend(w, -.11), shift(bend(t, .09), 0, 5), shift(bend(t, .09), 0, 4), shift(t, 0, 2)]
    SA = (1.9, -.5, 54, 50, 7, -30, .5); turnf = [bend(up, -.06), shift(hitb, 0, 2), mir(hitb), arc(hit.copy(), *SA), hit]; turnb = [bend(upb, -.06), shift(hit, 0, 2), mir(hit), arc(hitb.copy(), *SA), hitb]
    rise = lambda i, u: [i, breathe(i, 2), shift(u, -2), shift(u, -1), u]
    game(*tag(who, tier), tier + 1, rows, [lift(hit, up, A), push(wf, tf), lift(hitb, upb, Ab), push(wb, tb)], [turnf, rise(I, up), turnb, rise(B, upb)], dict(down=0, spin=3, up=1, point=2, **{'raise': 4, 'shout': 4}), head(x, 'idle', K * 1.15, (365, 560)))
if __name__ == '__main__':
    for t in (1,) if sys.argv[2] == 'warrior' else range(2, 8):
        if len(sys.argv) < 4 or int(sys.argv[3]) == t: make(sys.argv[2], t)
