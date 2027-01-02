"""한 손에 망치, 다른 팔에 방패를 든 성기사 2~7차를 받은 그림에서 만든다: cleric-1-front.png, cleric-1-back.png(윗줄 2·3·4차, 아랫줄 5·6·7차), 뒤의 2차만 따로 받은 cleric-1-back-2.png.
왼쪽 발을 (300, 956)에 맞춘 1024점으로 자리를 적는다. 방패와 몸은 그대로 두고, 아래팔과 손과 망치를 떼어 손의 자리와 두 각도(아래팔, 망치)로 자세를 정한다. 위팔은 새로 그린다.
python3 tools/sprites/frommace.py 그림폴더 cleric-1 [차수]  → img/n/cleric-1*.png, js/newart.js"""
from artkit import *
from fromknight import clean, bend, mir
from fromrogue import gait, stack, only, im
from fromfist import fill, box, sleeve
K, F = .127, (405, 956); XS, LX, BOT = (0, 354, 690, 1024), (118, 457, 790), ((468, 965), (465, 962))
def cell(side, t):
    b = side == 'back'; z, src = .5, 'cleric-1-back-2' if b and t == 2 else f'cleric-1-{side}'; o = Image.open(f'{D}/{src}.png').convert('RGB'); c, r = (t - 2) % 3, (t - 2) // 3
    if b and t == 2: z = 1.138; at = (405 - 300 * z, 905 - 956 * z)
    else: q = (XS[c], (0, 515)[r], XS[c + 1], (515, 1024)[r]); p = Image.new('RGB', o.size, 'white'); p.paste(o.crop(q), q[:2]); o = p; at = (LX[c] - 300 * z, BOT[b][r] - 956 * z)
    a = np.array(o.transform((1024, 1024), Image.AFFINE, (z, 0, at[0], 0, z, at[1]), Image.BICUBIC, fillcolor='white')); LOOSE[:] = []; PURE[:] = []
    if t == 7:   # 망토에 찍힌 제미나이의 흰 표시
        q = area(box(478, 800, 572, 880) if b else [(503, 800), (530, 780), (568, 830), (568, 880), (530, 880)]) & (a[..., 2] > 62) & (a.min(2) < 236); ok = area(box(440, 780, 600, 900)) & (a[..., 2] < 50) & (a[..., 0] > 84) & (a[..., 0] < 200) & (a[..., 1] < 60); ix = nd.distance_transform_edt(~ok, return_indices=True)[1]; a[q] = a[ix[0][q], ix[1][q]]
    q = area(box(440, 620, 575, 800) if b else box(296, 630, 352, 722)) | area(box(470, 560, 520, 800)) & (not b); q &= (a.min(2) > 243) & (np.ptp(a.astype(int), axis=2) < 9); l, n = nd.label(q)   # 팔과 몸 사이에 갇힌 배경
    gap = nd.binary_dilation(np.isin(l, 1 + np.where(nd.sum(q, l, range(1, n + 1)) > 60)[0]), iterations=2) & (a.min(2) > 190)
    m = mask(a.astype(float)); v = a.astype(float); k = np.where(v.min(2) > 212, (212 + (v.min(2) - 212) * 21 / 43) / np.maximum(v.min(2), 1), 1); PURE[:] = [1]; return np.where((m & ~gap)[..., None], v * k[..., None], 255).astype('uint8')
# 아래팔(손까지), 주먹, 망치의 머리, 자루의 두 끝, 손의 자리, 지금의 아래팔과 망치의 각도(아래가 +), 아래팔의 길이, 어깨
FRONT = dict(arm=[(226, 690), (236, 654), (258, 640), (284, 652), (304, 672), (320, 702), (346, 710), (350, 738), (336, 756), (300, 760), (284, 738), (256, 718), (236, 708)], fist=[(286, 724), (304, 708), (340, 704), (352, 734), (340, 754), (300, 760), (286, 746)], head=[(326, 630), (372, 596), (402, 602), (410, 628), (436, 632), (438, 658), (466, 674), (464, 700), (418, 744), (384, 726), (376, 696), (350, 674), (340, 655)], line=[(256, 776), (372, 670)], hand=(318, 732), da=44, dh=-40, n=83, at=(284, 628))
BACK = dict(arm=[(466, 690), (482, 668), (516, 668), (530, 650), (548, 682), (566, 730), (584, 766), (574, 796), (536, 794), (516, 758), (496, 728), (472, 708)], fist=[(524, 772), (548, 760), (580, 766), (578, 796), (536, 796)], head=[(572, 786), (588, 774), (602, 738), (624, 732), (688, 750), (694, 790), (676, 832), (656, 884), (636, 890), (572, 868), (568, 844), (588, 816), (574, 806)], line=[(486, 748), (600, 794)], hand=(556, 776), da=58, dh=24, n=98, at=(486, 632))
BACK2 = dict(arm=[(446, 694), (462, 672), (500, 664), (522, 712), (558, 732), (564, 764), (538, 788), (506, 772), (480, 738), (454, 712)], fist=[(512, 742), (540, 728), (562, 740), (560, 768), (536, 786), (512, 772)], head=[(534, 652), (552, 616), (592, 606), (612, 636), (628, 634), (638, 650), (630, 664), (662, 684), (658, 706), (632, 734), (588, 732), (572, 706), (558, 682), (538, 668)], line=[(497, 786), (584, 688)], hand=(532, 756), da=47, dh=-49, n=82, at=(470, 632))
# 때리는 앞모습에서는 방패를 몸 쪽으로 당겨 망치가 그 앞으로 나가게 한다
SHIELD = {2: [(566 + 72 * math.cos(i / 12 * math.pi), 698 + 116 * math.sin(i / 12 * math.pi)) for i in range(24)], 3: [(570, 566), (592, 606), (628, 608), (632, 660), (652, 698), (634, 720), (624, 788), (585, 800), (562, 840), (540, 794), (498, 782), (504, 720), (466, 698), (504, 674), (490, 620), (530, 606)], 4: [(570, 578), (602, 598), (638, 614), (636, 720), (612, 790), (568, 832), (520, 790), (490, 700), (494, 622), (535, 610)]}
for k in (5, 6, 7): SHIELD[k] = SHIELD[4]
# 손의 자리, 아래팔, 망치: 들기, 때린 뒤, 낮추기, 올려 치기, 당기기, 내밀기, 높이 들기
POSE = [((238, 582), -75, -110), ((508, 692), 10, 4), ((326, 764), 52, 34), ((464, 614), -35, -52), ((286, 706), 34, -18), ((516, 664), 0, -8), ((240, 532), -80, -98)]
POSEB = [((566, 606), -62, -84), ((606, 700), 12, 14), ((560, 784), 56, 48), ((600, 604), -34, -50), ((522, 736), 42, -16), ((618, 672), -6, -8), ((560, 560), -70, -94)]
METAL = {2: (152, 156, 172), 3: (178, 118, 54), 4: (176, 180, 198), 5: (188, 182, 174), 6: (178, 124, 52), 7: (206, 92, 34)}; PANT = {2: (60, 58, 60), 3: (150, 96, 46), 4: (150, 154, 176), 5: (66, 62, 64), 6: (156, 104, 44), 7: (176, 72, 30)}
LF = [(292, 805), (370, 798), (366, 850), (342, 885), (345, 970), (258, 970), (262, 905), (280, 885)], [(440, 800), (502, 800), (505, 870), (528, 905), (535, 945), (428, 940), (436, 880)]
LEGS = {2: ([(262, 805), (376, 795), (374, 850), (345, 885), (345, 970), (258, 970), (262, 900)], [(436, 798), (522, 806), (526, 880), (545, 930), (545, 945), (428, 940), (434, 880)])}; LEGS[5] = LEGS[2]
LB = lambda y: (box(262, y, 340, 965), [(418, y), (496, y), (503, 915), (535, 930), (535, 968), (412, 968)])
LEGSB = {2: ([(255, 805), (308, 800), (314, 850), (348, 880), (348, 935), (252, 935)], [(392, 810), (482, 800), (486, 860), (510, 930), (510, 968), (392, 968)]), 3: LB(876), 4: LB(884), 5: ([(278, 835), (334, 835), (340, 900), (342, 962), (268, 962)], [(422, 830), (508, 805), (510, 880), (540, 930), (540, 968), (425, 968)]), 6: LB(884), 7: LB(898)}
def make(tier):
    res, runs, ims = [], [], []; sm = lambda o, n: shrink(im(o), K, F, n); X = np.arange(1024)[None] + np.zeros((1024, 1)); Y = np.arange(1024)[:, None] + np.zeros((1, 1024))
    for n, back in (('idle', 0), ('back', 1)):
        x = cell('back' if back else 'front', tier); M = (BACK2 if tier == 2 else BACK) if back else FRONT; f = A4(x); m = f[..., 3] > 0; i = Image.new('L', (1024, 1024)); d = ImageDraw.Draw(i); d.line(M['line'], fill=1, width=27); e = M['line'][0]; d.ellipse((e[0] - 20, e[1] - 20, e[0] + 20, e[1] + 20), fill=1); arm = area(M['arm']) & m; fist = area(M['fist']) & m; ham = ((np.array(i) > 0) | nd.binary_dilation(area(M['head']), iterations=5)) & m & ~arm; BLADE[n] = ham
        keep = (X < (462 if tier == 2 else 494)) | (Y > 735) & (X < 490) if back else (X > 312) | (Y > 742) & (X > 286); body = fill(f, arm | ham, keep & ~area([(226, 640), (306, 640), (306, 760), (226, 760)]) if not back else keep); g = np.zeros_like(m)
        if not back:   # 가슴은 갑옷의 밝은 색만 골라 다시 편다
            h = nd.binary_dilation(arm | ham, iterations=5) & (body[..., 3] > 0) & (Y < 716); ok = nd.binary_erosion(m, iterations=6) & ~nd.binary_dilation(arm | ham, iterations=8) & (Y > 606) & (Y < 712) & (X > 320) & (X < 486) & (x.max(2) > 104) & ((np.ptp(x.astype(int), axis=2) < 46) if tier in (2, 4, 5) else (x[..., 2] < x[..., 0])); ix = nd.distance_transform_edt(~ok, return_indices=True)[1]; c = np.stack([nd.gaussian_filter(body[ix[0], ix[1], j].astype(float), 11) for j in range(3)], 2); body[h, :3] = c[h]; v = body[..., 3] > 0; body[v & ~nd.binary_opening(v, iterations=5) & area(box(205, 630, 325, 815))] = 0; g = nd.binary_dilation(area(SHIELD[tier]), iterations=5) & m & ~ham
        shield = only(f, g); body = clean(body, 1500, 0); slid = im(np.where((g & (X > 500))[..., None], 0, body)); body = im(body)
        ll, lr = [area(q) & m & ~ham for q in (LEGSB[tier] if back else LEGS.get(tier, LF))]; top = [np.where(v.any(1))[0].min() for v in (lr, ll)]; rest = f.copy(); rest[ll | lr] = 0; v = rest[..., 3] > 0; rest[v & ~nd.binary_opening(v, iterations=5) & nd.binary_dilation(ll | lr, iterations=18) & ~ham] = 0; rest = clean(rest, 600, 0); ws = only(rest, ham); rest[ham] = 0
        runs.append(gait(f, lr, ll, (475 if not back else 455, top[0] + 16), (318 if not back else 305, top[1] + 16), PANT[tier], [im(rest), ws], n, 1, sm)); h0 = M['hand']
        # 망치의 온전한 그림: 주먹에 가린 자루를 이어 그린다
        rod = np.array(limb(*[(M['line'][0][0] + (M['line'][1][0] - M['line'][0][0]) * t, M['line'][0][1] + (M['line'][1][1] - M['line'][0][1]) * t) for t in (.25, .75)], 24, tuple(int(v) for v in np.median(x[(np.array(i) > 0) & ham & (x.max(2) > 60)].reshape(-1, 3), axis=0) * .8))); full = np.where(ham[..., None], f, rod)
        def pose(name, hand, da, dh):
            far = not back and hand[0] > 500
            t = math.radians(da); el = (hand[0] - M['n'] * math.cos(t), hand[1] - M['n'] * math.sin(t)); return sm(stack(name, [slid if far else body, *([turn(shield, (560, 700), -4, (496, 708))] if far else []), sleeve(M['at'], el, 50, METAL[tier]), turn(only(f, arm & ~fist), h0, da - M['da'], hand), turn(im(full), h0, dh - M['dh'], hand), turn(only(f, fist), h0, da - M['da'], hand)], [4 if far else 3]), name)
        up, hit, lo, hi, w, t, top_ = [pose(n + str(j), *p) for j, p in enumerate(POSEB if back else POSE)]; A = (1.6, -.35, 52, 48, 8, -30); I = sm(x, n); ims.append((I, x))
        res.append(([up, shift(up, 1, -2), arc(hit.copy(), *A), arc(hit.copy(), *A, .6), hit], [bend(lo, -.05), shift(bend(lo, -.05), 1), arc(bend(hi, .05), A[1], .9, *A[2:]), arc(bend(hi, .05), A[1], .9, *A[2:], .6), hi], [bend(w, -.08), bend(w, -.1), shift(bend(t, .08), 0, 5), shift(bend(t, .08), 0, 4), shift(t, 0, 2)], top_))
    rows, moves, skill = [], [], []; I, B = ims[0][0], ims[1][0]
    for o, r, (a, b, c, up), other in ((I, runs[0], res[0], B), (B, runs[1], res[1], I)): rows += [[breathe(o, i) for i in (0, 1, 2, 1)], r, a]; moves += [b, c]; skill += [[a[0], other, mir(other), a[2], a[-1]], [o, breathe(o, 2), shift(up, -2), shift(up, -1), up]]
    end = f'-{tier - 2}' if tier > 2 else ''; game('cleric-1' + end, 'hero:cleric:1' + end.replace('-', ':'), tier + 1, rows, moves, skill, dict(down=0, spin=3, up=1, point=2, **{'raise': 4, 'shout': 4}), head(ims[0][1], 'idle', K * 1.15, (400, 590)))
if __name__ == '__main__':
    for t in range(2, 8):
        if len(sys.argv) < 4 or int(sys.argv[3]) == t: make(t)
