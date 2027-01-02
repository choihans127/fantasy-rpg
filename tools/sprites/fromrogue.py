"""도적의 두 갈래(암살자의 쌍단검, 사냥꾼의 활) 2~7차를 받은 그림에서 만든다. thief-0-front.png·-back.png(암살자), thief-1-front.png·-back.png(사냥꾼), 윗줄 2·3·4차, 아랫줄 5·6·7차이다.
여섯 모습의 자세가 모두 같아, 왼쪽 발끝을 (232, 955)에 맞춘 1024점으로 자리를 한 번만 적는다(아래의 점은 읽기 쉽게 자른 칸의 것이고 t_와 h_가 옮긴다).
암살자: 앞으로 내민 팔뚝과 단검을 팔꿈치에서 돌리고, 허리의 단검은 주먹을 축으로 돌린다. 사냥꾼: 활과 활을 쥔 팔을 세우고, 허리의 팔 대신 시위를 당기는 팔과 화살을 그린다.
python3 tools/sprites/fromrogue.py 그림폴더 thief-0|thief-1 [차수] (처음과 1차는 thief, first-a의 윗줄)  → img/n/thief-*.png, js/newart.js"""
from artkit import *
from fromknight import clean, bend, mir
K = .1193; t_ = lambda l: [(a + 40, b + 480) for a, b in l]; h_ = lambda l: [(a + 60, b + 200) for a, b in l]
SET = {'thief-0': dict(x=(0, 350, 672, 1024), lx=(108, 443, 776), bot=((465, 966), (463, 964)), F=(360, 952)), 'thief-1': dict(x=(0, 338, 666, 1024), lx=(120, 459, 798), bot=((465, 973), (462, 970)), F=(335, 952))}
def young(back, t):
    """도적의 처음과 1차(first-a의 윗줄 둘째와 셋째)"""
    i = Image.open(f'{D}/first-a-{"back" if back else "front"}.png').convert('RGB'); b = ((360, 690)[t], 0, (690, 1024)[t], 500); o = Image.new('RGB', i.size, 'white'); o.paste(i.crop(b), b[:2]); x = np.array(o.transform((1024, 1024), Image.AFFINE, (.48, 0, (435, 760)[t] - 232 * .48, 0, .48, 446 - 955 * .48), Image.BICUBIC, fillcolor='white'))
    w = np.zeros((1024, 1024), bool); w[610:770, 215:480] = 1; w &= (x.min(2) > 205) & (np.ptp(x.astype(int), axis=2) < 26); w = nd.binary_dilation(w, iterations=2) & (x.min(2) > 150); x[w] = 255   # 팔과 몸 사이에 갇힌 배경
    LOOSE[:] = [1]; m = mask(x.astype(float)); h = nd.binary_fill_holes(m) & ~m; h[590:] = False; x[h] = np.minimum(x[h], 232); return x
def cell(who, back, t):
    s = SET[who]
    if t < 2: return young(back, t)
    im_ = Image.open(f'{D}/{who}-{"back" if back else "front"}.png').convert('RGB'); c, r = (t - 2) % 3, (t - 2) // 3; b = (s['x'][c], (0, 515)[r], s['x'][c + 1], (515, 1024)[r]); o = Image.new('RGB', im_.size, 'white'); o.paste(im_.crop(b), b[:2])
    x = np.array(o.transform((1024, 1024), Image.AFFINE, (.5, 0, s['lx'][c] - 116, 0, .5, s['bot'][back][r] - 477.5), Image.BICUBIC, fillcolor='white'))
    if (who, t, back) == ('thief-0', 7, 0):   # 뒷모습에서는 검은 두건의 늘어진 끝인데 앞모습에는 희게 칠해져 왔다
        m = area([(80 + a / 1.5, 120 + b / 1.5) for a, b in [(56, 272), (75, 252), (170, 190), (245, 177), (328, 176), (314, 208), (254, 237), (230, 285), (194, 332), (152, 350), (100, 345), (64, 318)]]); l = x[m].astype(float).mean(1, keepdims=True) / 255; x[m] = np.clip(l * np.array([92, 80, 104]), 0, 255)
    if (who, t) == ('thief-1', 7):   # 무릎에 찍힌 제미나이의 흰 표시
        q = area(h_([(368, 575), (400, 575), (400, 625), (368, 625)])); k = q & (np.ptp(x.astype(int), axis=2) < 50) & (x.min(2) > 90) & (x.min(2) < 236); ix = nd.distance_transform_edt(k, return_indices=True)[1]; x[k] = x[ix[0][k], ix[1][k]]
    # 흰 머리카락과 깃털의 빛이 배경으로 뚫리지 않게 누르고, 팔과 시위 사이에 갇힌 배경은 확실히 비운다
    if who == 'thief-1' and t == 2: w = np.zeros((1024, 1024), bool); w[690:870, 430:520] = 1; x[w & (x.min(2) > 222)] = 255
    LOOSE[:] = [1]; m = mask(x.astype(float)); h = nd.binary_fill_holes(m) & ~m
    if who == 'thief-0': h[480:] = False; h[:, :250] = h[:, 440:] = False
    else: h[480:] = False; h[:, 490:] = False; h[:] &= t != 7
    if (who, t) == ('thief-0', 7): h |= area([(80 + a / 1.5, 120 + b / 1.5) for a, b in [(366, 58), (290, 53), (188, 102), (104, 175), (56, 260), (40, 340), (44, 420), (94, 515), (118, 440), (108, 340), (135, 235), (190, 160), (270, 90), (360, 66)]])
    if (who, t) == ('thief-1', 5): h = m
    x[h] = np.minimum(x[h], 232); return x
im = lambda a: Image.fromarray(a.astype('uint8'))
only = lambda a, m: im(np.where(m[..., None], a, 0))
def stack(name, layers, arms):
    """겹쳐 그리고, 무기(arms번째들)가 보이는 자리를 name으로 적는다"""
    al = [np.array(v)[..., 3] > 0 for v in layers]; m = np.zeros((1024, 1024), bool)
    for i in arms: m |= al[i] & ~np.any(al[i + 1:] or [np.zeros_like(m)], 0)
    BLADE[name] = m; return over(*layers)
def fill(a, hole, keep, n=3):
    """떼어 낸 자리를 둘레의 색으로 채운다. keep 밖은 비운다"""
    b = a.copy(); h = nd.binary_dilation(hole, iterations=n) & (b[..., 3] > 0); ok = nd.binary_erosion(b[..., 3] > 0, iterations=5) & ~nd.binary_dilation(h, iterations=2); ix = nd.distance_transform_edt(~ok, return_indices=True)[1]; b[h] = b[ix[0][h], ix[1][h]]; b[h & ~area(keep)] = 0; return b
def gait(a, near, far, hn, hf, col, top, name, w, sm):
    """달리기 네 장: 두 다리를 엉덩이에서 돌리고 앞뒤로 바꾼다. top: 다리 위에 겹칠 몸과 무기"""
    d = (hn[0] - hf[0]) / 170; P = {1: (only(a, near), hn), 0: (only(a, far), hf)}; out = []
    for plan in (((0, 52, hf[0]), (1, -28, hn[0])), ((0, 40, hf[0] + 56 * d), (1, 6, hn[0] - 47 * d)), ((1, 50, hn[0] - 122 * d - 14), (0, -30, hf[0] + 89 * d + 34)), ((1, 46, hn[0] - 47 * d), (0, 0, hf[0] + 47 * d))):
        L = []
        for i, (k, deg, x) in enumerate(plan):
            p, h = P[k]; to = (x, h[1] - (14 if deg > 30 else 0)); leg = turn(p, h, deg, to); st = limb((x + 10 * (1 if deg > 0 else -1), h[1] - 26), to, 50, col); L += [dark(st, .82), dark(leg, .82)] if i == 0 else [st, leg]
        out.append(sm(stack(name, [*L, *top], [len(L) + w]), name))
    return [shift(out[i // 2], v) for i, v in enumerate((0, 1, -2, -3, 0, 1, -2, -3))]
def save(who, tier, I, B, runs, atk, x, at):
    """atk: 앞과 뒤마다 (준비, 친 뒤) 세 벌과 머리 위로 든 것"""
    rows, moves, skill = [], [], []
    for o, r, k, turn_ in ((I, runs[0], atk[0], B), (B, runs[1], atk[1], I)):
        a, b, c, up = k; rows += [[breathe(o, n) for n in (0, 1, 2, 1)], r, a]; moves += [b, c]; skill += [[a[0], turn_, mir(turn_), a[2], a[-1]], [o, breathe(o, 2), shift(up, -2), shift(up, -1), up]]
    game(*tag(who, tier), tier + 1, rows, moves, skill, dict(down=0, spin=3, up=1, point=2, **{'raise': 4, 'shout': 4}), head(x, 'idle', K * 1.15, at))

# ── 암살자 ──
FORE = t_([(420, 150), (448, 150), (482, 190), (492, 185), (505, 170), (720, 170), (720, 350), (500, 350), (466, 300), (462, 268), (442, 262), (428, 232), (405, 205), (402, 180)])   # 앞 팔뚝과 단검
FDAG = t_([(487, 190), (492, 185), (505, 170), (720, 170), (720, 350), (500, 350), (466, 300), (466, 262), (478, 225)])
RD = [(222, 714), (234, 710), (250, 722), (268, 745), (286, 768), (280, 780), (266, 774), (252, 772), (200, 830), (150, 862), (120, 864), (128, 838), (170, 770), (220, 738)]
def rear(t): return [(a + 8 * t, b) for a, b in RD] if t < 2 else t_([(160, 236), (190, 238), (216, 258), (236, 284), (250, 300), (248, 318), (228, 320), (212, 318), (200, 336), (150, 392), (95, 416), (74, 404), (100, 352), (146, 284), (164, 262)] if t < 6 else [(168, 232), (200, 248), (214, 262), (226, 274), (246, 296), (248, 308), (232, 318), (232, 348), (190, 372), (158, 394), (95, 416), (70, 412), (84, 360), (104, 318), (122, 300), (122, 262), (164, 262)])
FIST = t_([(208, 246), (220, 226), (256, 216), (282, 232), (278, 262), (248, 284), (224, 278)])
def assassin(tier):
    x, y = cell('thief-0', 0, tier), cell('thief-0', 1, tier); LOOSE[:] = [1]; F = SET['thief-0']['F']; sm = lambda o, n: shrink(im(o), K, F, n); E, W = (465, 655), (287, 726); SL = {0: (74, 62, 56), 1: (66, 60, 56), 2: (92, 58, 52), 3: (62, 54, 76), 4: (52, 46, 64), 5: (48, 46, 52), 6: (60, 44, 72), 7: (48, 44, 58)}[tier]; PANT = {0: (76, 66, 60), 1: (66, 64, 64), 2: (64, 48, 62), 3: (54, 48, 66), 4: (52, 46, 62), 5: (46, 46, 52), 6: (62, 46, 82), 7: (44, 42, 54)}[tier]; res = []
    for a, n, back in ((x, 'idle', 0), (y, 'back', 1)):
        f = A4(a); m = f[..., 3] > 0; fo, fd, rd = area(FORE) & m, area(FDAG) & m, area(rear(tier)) & m; fi = area(FIST) & m & ~rd
        skirt = t_([(150, 250), (300, 240), (300, 420), (200, 420)]) if tier == 4 else t_([(228, 240), (300, 240), (300, 330), (262, 350), (262, 430), (205, 430), (210, 318)])
        body = fill(f, rd, skirt); body = fill(body, fo, t_([(370, 130), (424, 140), (434, 262), (370, 262)]), 2); BLADE[n] = fd | rd
        legs = area(t_([(188, 322), (300, 322), (322, 340), (350, 322), (432, 322), (470, 440), (470, 500), (180, 500)])) if tier != 4 else area(t_([(186, 410), (262, 396), (262, 500), (180, 500)] if back else [(188, 330), (262, 330), (266, 500), (186, 500), (186, 424), (214, 400)])) | area(t_([(352, 400), (440, 396), (470, 440), (470, 500), (340, 500)] if back else [(352, 330), (434, 330), (434, 400), (470, 440), (470, 500), (340, 500)]))
        tab = area(t_([(300, 200), (385, 200), (385, 335), (352, 352), (315, 352), (300, 335)] if tier > 1 else [(300, 200), (385, 200), (385, 322), (300, 322)])); legs &= m & ~tab & ~fd & ~rd; X = np.arange(1024)[None] + np.zeros((1024, 1)); full = f.copy(); full[legs] = 0; full = clean(full, 700, 0)
        ws = np.where((fd | rd)[..., None], f, 0); nowe = full.copy(); nowe[fd | rd] = 0
        run = gait(f, legs & (X > 352), legs & (X <= 352), (445, 805), (275, 805), PANT, [im(nowe), im(ws)], n, 1, sm)
        arm, dag, off, fist, body = only(f, fo & ~fd), only(f, fd), only(f, rd), only(f, fi), im(body)
        if tier < 2 and back: fist = im(np.zeros((1024, 1024, 4)))   # 손이 주머니와 망토에 가려 있다
        def pose(name, deg, dx, dy, spin=0, o=(0, 0)):
            """앞 팔뚝을 팔꿈치에서 deg도 돌려 (dx, dy) 옮기고, 허리의 단검은 주먹에서 spin도 돌린다"""
            to = (E[0] + dx, E[1] + dy); w2 = (W[0] + o[0], W[1] + o[1]); up = limb((442, 622), (to[0] - 6, to[1]), 44, SL); far = [limb((250, 640), w2, 46, SL)] if o != (0, 0) else []
            return sm(stack(name, [body, *far, turn(off, W, spin, w2), turn(fist, W, spin if far else 0, w2), up, turn(arm, E, deg, to), turn(dag, E, deg, to)], [len(far) + 1, len(far) + 5]), name)
        A = (1.5, -.7, 50, 46, 9, -30); up, hit = pose(n + 'u', -82, 4, -24, 18), pose(n + 'h', 16, 34, 6, -14); lo, hi = pose(n + 'l', 48, -6, 10, 24), pose(n + 'k', -52, 30, -22, -20); wi, th = pose(n + 'w', -26, -34, -6, 20), pose(n + 't', -24, 74, -12, -106, (96, -14)); top = pose(n + 'p', -88, 14, -44, 30)
        res.append((run, ([up, shift(up, 1, -2), arc(hit.copy(), *A), arc(hit.copy(), *A, .6), hit], [bend(lo, -.05), shift(bend(lo, -.05), 1), arc(bend(hi, .05), A[1], A[0], *A[2:]), arc(bend(hi, .05), A[1], A[0], *A[2:], .6), hi], [bend(wi, -.08), bend(wi, -.1), shift(bend(th, .08), 0, 5), shift(bend(th, .08), 0, 4), shift(th, 0, 2)], top)))
    save('thief-0' if tier > 1 else 'thief', tier, sm(x, 'idle'), sm(y, 'back'), [r[0] for r in res], [r[1] for r in res], x, (335, 585))

# ── 사냥꾼 ──
BOW = h_([(478, 196), (560, 196), (560, 462), (453, 462), (450, 440), (452, 400), (452, 350), (462, 300), (462, 262), (466, 230)]), h_([(434, 514), (470, 512), (500, 536), (504, 560), (478, 602), (462, 634), (436, 642), (412, 632), (390, 656), (377, 682), (380, 714), (328, 714), (335, 652), (352, 630), (374, 612), (408, 578), (416, 560), (412, 540)])
LINE = h_([(462, 262), (474, 262), (362, 654), (349, 650)])
GRIP = h_([(386, 448), (438, 458), (442, 452), (494, 452), (498, 500), (478, 522), (442, 524), (432, 506), (386, 512)])
HAND = h_([(134, 440), (168, 438), (196, 470), (206, 494), (236, 494), (252, 520), (246, 552), (212, 560), (186, 546), (150, 528), (132, 490)]); PALM = h_([(194, 504), (222, 494), (246, 510), (250, 538), (224, 556), (198, 540)])
def hunter(tier):
    x, y = cell('thief-1', 0, tier), cell('thief-1', 1, tier); LOOSE[:] = []; F = SET['thief-1']['F']; sm = lambda o, n: shrink(im(o), K, F, n); res = []; C = (527, 688)
    SL = {2: (112, 70, 48), 3: (214, 214, 196), 4: (206, 212, 226), 5: (196, 210, 228), 6: (48, 50, 84), 7: (196, 192, 184)}[tier]; PANT = {2: (74, 50, 42), 3: (206, 204, 190), 4: (196, 200, 214), 5: (186, 198, 216), 6: (176, 172, 170), 7: (70, 62, 62)}[tier]; CORD = {2: (150, 176, 92), 3: (126, 214, 178), 4: (120, 176, 232), 5: (190, 226, 244), 6: (128, 132, 226), 7: (232, 190, 92)}[tier]; TIPS = h_([(468, 262), (356, 650)])
    for a, n, back in ((x, 'idle', 0), (y, 'back', 1)):
        f = A4(a); m = f[..., 3] > 0; gr = area(GRIP) & m; bw = (area(BOW[0]) | area(BOW[1])) & m & ~gr; ln = area(LINE) & m & ~bw & ~gr & (np.abs(a.astype(int) - np.array(CORD)).sum(2) < 190); wp = bw | ln; BLADE[n] = wp
        keep = h_([(290, 250), (446, 250), (446, 380), (392, 470), (390, 590), (430 if tier > 4 else 368, 600), (430 if tier > 4 else 372, 688), (394, 715), (394, 760), (290, 760)]); full = fill(f, wp, keep, 2)
        if back: low = {2: 640, 3: 662, 4: 662, 5: 682, 6: 694, 7: 692}[tier]; legs = area(h_([(168, low), (400, low), (400, 765), (165, 765)]))
        else: legs = area(h_([(180, 652), (272, 652), (270, 700), (244, 720), (244, 765), (165, 765), (172, 700)])) | area(h_([(298, 652), (376, 652), (396, 690), (398, 765), (296, 765)]))
        legs &= full[..., 3] > 0; X = np.arange(1024)[None] + np.zeros((1024, 1)); nb = full.copy(); nb[legs] = 0; nb = clean(nb, 700, 0); bow = only(f, bw); grip = only(f, gr); ws = only(f, wp)
        nb[gr] = 0; run = gait(full, legs & (X > 330), legs & (X <= 330), (402, 850), (288, 850), PANT, [im(nb), grip, ws], n, 2, sm)
        body = fill(full, gr, h_([(300, 440), (392, 440), (392, 530), (300, 530)]), 2)
        if not back: body = fill(body, area(HAND) & m, h_([(150, 436), (260, 436), (260, 565), (172, 565), (150, 530)]), 2)
        palm = only(f, area(PALM) & m); 
        if back and tier > 4: body[area(h_({5: [(374, 530), (470, 500), (470, 692), (374, 692)], 6: [(388, 530), (470, 500), (470, 700), (404, 700)], 7: [(376, 530), (470, 500), (470, 692), (376, 692)]}[tier]))] = 0   # 활 뒤에 비치던 조각
        body = im(clean(body, 7000, 0))
        def pose(name, deg, dx, dy, pull, near=0):
            """활을 쥔 손에서 deg도 돌려 옮긴다. pull: 시위를 당긴 길이(0이면 놓은 뒤)"""
            to = (C[0] + dx, C[1] + dy); r = math.radians(deg); mv = lambda p: (to[0] + math.cos(r) * (p[0] - C[0]) - math.sin(r) * (p[1] - C[1]), to[1] + math.sin(r) * (p[0] - C[0]) + math.cos(r) * (p[1] - C[1])); p, q = map(mv, TIPS); u = math.radians(deg + 17); ax = (math.cos(u), math.sin(u)); mid = ((p[0] + q[0]) / 2 - ax[0] * pull, (p[1] + q[1]) / 2 - ax[1] * pull)
            s = Image.new('RGBA', (1024, 1024)); d = ImageDraw.Draw(s); d.line([p, mid, q], fill=(*[int(v * .5) for v in CORD], 255), width=11, joint='curve'); d.line([p, mid, q], fill=(*CORD, 255), width=6, joint='curve')
            w = Image.new('RGBA', (1024, 1024)); e = ImageDraw.Draw(w)
            if pull:
                P = lambda l, v=0: (mid[0] + ax[0] * l - ax[1] * v, mid[1] + ax[1] * l + ax[0] * v); L = pull + 150
                e.line([P(0), P(L)], fill=(44, 30, 34, 255), width=18); e.line([P(0), P(L)], fill=(196, 150, 96, 255), width=8); e.polygon([P(L + 34), P(L - 8, 20), P(L - 8, -20)], fill=(44, 30, 34, 255)); e.polygon([P(L + 20), P(L - 2, 11), P(L - 2, -11)], fill=(226, 236, 244, 255)); [e.polygon([P(4), P(34), P(20, v), P(-12, v)], fill=(*CORD, 255), outline=(44, 30, 34, 255)) for v in (16, -16)]
            sh = (225, 655); hold = mid if pull else (330, 690); drawn = [limb(sh, hold, 46, SL), turn(palm, (283, 725), -20, hold)] if not back else []
            fore = limb((430, 645), (to[0] - 46, to[1]), 42, SL); g_ = turn(grip, C, deg, to); b = turn(bow, C, deg, to)
            L = [s, w, body, fore, b, g_] if back else [body, fore, s, w, b, g_, *drawn]; return sm(stack(name, L, [0, 4] if back else [2, 4]), name)
        a1, a2 = pose(n + 'a', -17, 14, -18, 120), pose(n + 'b', -19, 30, -20, 0); b1, b2 = pose(n + 'c', -40, 34, -52, 116), pose(n + 'd', -42, 44, -58, 0); c1, c2 = pose(n + 'e', -10, 18, -6, 128), pose(n + 'f', -12, 40, -8, 0)
        res.append((run, ([a1, shift(a1, 0, -1), shift(a2, 0, -2), shift(a2, 0, -1), a2], [bend(b1, -.05), bend(b1, -.07), bend(b2, -.08), bend(b2, -.05), b2], [bend(c1, -.06), bend(c1, -.08), shift(bend(c2, .05), 0, 2), bend(c2, .05), c2], b2)))
    save('thief-1', tier, sm(x, 'idle'), sm(y, 'back'), [r[0] for r in res], [r[1] for r in res], x, (322, 580))
if __name__ == '__main__':
    for t in (0, 1) if sys.argv[2] == 'thief' else range(2, 8):
        if len(sys.argv) < 4 or int(sys.argv[3]) == t: (assassin if sys.argv[2] != 'thief-1' else hunter)(t)
