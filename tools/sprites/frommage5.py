"""새 정령술사(5차): 서 있는 앞(idle.png)과 뒤(back.png) 두 장만 있다. 달리기와 공격은 장화와, 지팡이를 쥔 손을 떼어 옮겨 만든다.
python3 tools/sprites/frommage5.py 그림폴더  → img/n/mage-1-3*.png, js/newart.js"""
from artkit import *
x = load('idle'); K = .1265; F = (513, 910)   # K: 머리 위의 나무를 빼고 머리카락 끝에서 발끝까지를 2차와 같게 맞춘 값
HEAD = [(652, 520), (676, 478), (702, 440), (728, 388), (792, 383), (846, 396), (850, 500), (806, 546), (740, 568), (698, 592), (668, 582), (668, 556)]
GEM = [(742, 440), (790, 398), (848, 396), (836, 450), (800, 496), (752, 480)]
x[(x.min(2) > 205) & (np.ptp(x.astype(int), 2) < 26) & area(HEAD) & ~area(GEM) & mask(x.astype(float))] = (62, 58, 40)   # 덩굴 사이에 갇힌 흰 배경
BLADE['idle'] = dict(line=[(342, 824), (700, 545)], head=HEAD)
arm = blade(x.astype(float), 'idle')
# 지팡이와 두 손, 가까운 소매 끝
HOLD = [(322, 812), (335, 842), (362, 840), (500, 722), (545, 708), (560, 672), (612, 626), (650, 624), (672, 592), *HEAD[-3:-13:-1], (640, 556), (606, 578), (600, 606), (528, 658), (492, 652), (470, 640), (440, 650), (428, 700), (446, 716)]
L = [(372, 820), (392, 806), (470, 822), (466, 850), (450, 916), (366, 916)]; R = [(556, 806), (600, 790), (634, 798), (660, 850), (660, 886), (558, 886)]   # 장화
def sub(q, no=None): a = np.array(part(x, q)); a[no if no is not None else np.zeros(x.shape[:2], bool)] = 0; return Image.fromarray(a)
left, right = sub(L, arm), sub(R, arm); body = A4(x); body[(area(L) | area(R)) & ~arm] = 0; body = Image.fromarray(body)
leg = lambda a, b: limb(a, b, 46, (44, 52, 62))
def step(boot, hip, top, to, deg, far): b = turn(boot, top, deg, to); g = leg(hip, to); return [dark(g, .8), dark(b, .78)] if far else [g, b]
TL, TR = (425, 826), (598, 806)   # 장화의 목
RUN = [over(*step(left, (440, 770), TL, (372, 800), 52, 1), *step(right, (570, 770), TR, (622, 806), -22, 0), body),
       over(*step(left, (460, 770), TL, (430, 800), 34, 1), *step(right, (540, 770), TR, (530, 818), 0, 0), body),
       over(*step(right, (460, 770), TR, (400, 796), 56, 1), *step(left, (550, 770), TL, (600, 812), -26, 0), body),
       over(*step(right, (480, 770), TR, (450, 800), 34, 1), *step(left, (530, 770), TL, (516, 820), 0, 0), body)]
hold = part(x, HOLD); bare = A4(x); h = nd.binary_dilation(area(HOLD), iterations=3) & (bare[..., 3] > 0); ok = (bare[..., 3] > 0) & ~h
TORSO = [(392, 590), (430, 575), (600, 560), (655, 600), (655, 655), (640, 770), (560, 830), (400, 800), (365, 770), (400, 700)]
ix = nd.distance_transform_edt(~ok, return_indices=True)[1]; bare[h] = bare[ix[0][h], ix[1][h]]; bare[h & ~area(TORSO)] = 0; bare = Image.fromarray(bare)
P = (560, 650)   # 두 손의 가운데
def strike(name, deg, dx, dy):
    """쥔 채로 지팡이를 돌려 옮긴 그림. 무기의 자리도 함께 옮겨 적는다"""
    t = math.radians(deg); c, s = math.cos(t), math.sin(t); m = lambda l: [(P[0] + dx + c * (a - P[0]) - s * (b - P[1]), P[1] + dy + s * (a - P[0]) + c * (b - P[1])) for a, b in l]
    BLADE[name] = {k: m(v) for k, v in BLADE['idle'].items()}; return shrink(Image.fromarray(over(bare, turn(hold, P, deg, (P[0] + dx, P[1] + dy)))), K, F, name)
I = shrink(Image.fromarray(x), K, F, 'idle'); S4 = [shrink(Image.fromarray(o), K, F, 'idle') for o in RUN]; Up, Hit = strike('up', -13, 22, -30), strike('hit', 14, 46, -6)
front = [[breathe(I, n) for n in (0, 1, 2, 1)], [shift(S4[i // 2], d) for i, d in enumerate((0, 1, -2, -3, 0, 1, -2, -3))], [Up, shift(Up, -1), shift(Hit, 0, 2), shift(Hit, 0, 1), Hit]]

# 뒤: 받은 그림은 왼쪽을 보니 뒤집는다. 자리는 받은 그림의 것을 적고 f로 뒤집는다
f = lambda *l: [(1023 - a, b) for a, b in l]
y = load('back')[:, ::-1].copy(); FB = (515, 905)
HB = f((382, 578), (352, 510), (338, 478), (320, 445), (290, 390), (230, 386), (170, 400), (170, 502), (210, 552), (270, 572), (318, 594), (348, 592), (366, 590))
y[(y.min(2) > 205) & (np.ptp(y.astype(int), 2) < 26) & area(HB) & ~area(f((176, 400), (232, 394), (278, 440), (278, 492), (240, 494), (188, 470))) & mask(y.astype(float))] = (62, 58, 40)
BLADE['back'] = dict(line=f((690, 830), (656, 804)), head=HB); armB = blade(y.astype(float), 'back')
def subB(q): a = np.array(part(y, q)); a[armB] = 0; return Image.fromarray(a)
LB, RB = f((396, 814), (474, 814), (464, 850), (464, 912), (364, 912), (364, 866), (396, 845)), f((561, 820), (642, 806), (642, 850), (650, 900), (574, 900), (578, 850), (561, 838))
lb, rb = subB(LB), subB(RB); body = A4(y); body[(area(LB) | area(RB)) & ~armB] = 0; body = Image.fromarray(body); TL, TR = f((432, 822), (602, 826))
RUNB = [over(*step(rb, (440, 775), TR, (384, 806), 50, 1), *step(lb, (570, 775), TL, (618, 812), -22, 0), body),
        over(*step(rb, (460, 775), TR, (440, 806), 32, 1), *step(lb, (540, 775), TL, (536, 824), 0, 0), body),
        over(*step(lb, (460, 775), TL, (404, 802), 54, 1), *step(rb, (560, 775), TR, (604, 814), -26, 0), body),
        over(*step(lb, (480, 775), TL, (456, 804), 32, 1), *step(rb, (530, 775), TR, (520, 828), 0, 0), body)]
ARM = f((432, 584), (440, 640), (440, 664), (404, 674), (366, 660), (370, 622), (352, 600)) + HB[-2:0:-1] + f((384, 566), (404, 580))   # 지팡이, 손, 소매
TAIL = f((648, 796), (664, 792), (698, 816), (694, 836), (676, 836), (654, 818)); holdB = part(y, ARM); b2 = A4(y); hole = nd.binary_dilation(area(ARM), iterations=3) & (b2[..., 3] > 0); ok = (b2[..., 3] > 0) & ~hole
ix = nd.distance_transform_edt(~ok, return_indices=True)[1]; b2[hole] = b2[ix[0][hole], ix[1][hole]]; b2[hole & ~area(f((446, 570), (446, 690), (404, 690), (404, 600), (420, 575)))] = 0; b2[area(TAIL)] = 0; b2 = Image.fromarray(b2); SH = f((426, 612))[0]   # 어깨
def reach(name, deg, dx, dy):
    t = math.radians(deg); c, s = math.cos(t), math.sin(t); m = lambda l: [(SH[0] + dx + c * (a - SH[0]) - s * (b - SH[1]), SH[1] + dy + s * (a - SH[0]) + c * (b - SH[1])) for a, b in l]
    BLADE[name] = dict(line=m(HB[:2])[:1] * 2, head=m(HB)); return shrink(Image.fromarray(over(b2, turn(holdB, SH, deg, (SH[0] + dx, SH[1] + dy)))), K, FB, name)
IB = shrink(Image.fromarray(y), K, FB, 'back'); S4 = [shrink(Image.fromarray(o), K, FB, 'back') for o in RUNB]; UB, HtB = reach('bup', -20, 18, -14), reach('bhit', 20, 24, 6)
rows = front + [[breathe(IB, n) for n in (0, 1, 2, 1)], [shift(S4[i // 2], d) for i, d in enumerate((0, 1, -2, -3, 0, 1, -2, -3))], [UB, shift(UB, -1), shift(HtB, 0, 2), shift(HtB, 0, 1), HtB]]
def seq(w, a, b): return [w, shift(w, 1), a, shift(a, 1), b]
mir = lambda o: np.roll(o[:, ::-1], 2 * AX - W0 + 1, 1); J = lambda o, dx: shift(o, 0, dx)
def bend(o, k):
    """줄인 그림을 통째로 기울인다"""
    p = np.zeros_like(o)
    for r in range(H0): p[r] = np.roll(o[r], round(max(0, AY - r) * k), 0)
    return p
lo, hi, far_, top = strike('lo', 24, 10, 20), strike('hi', -22, 26, -44), strike('far', 20, 62, -4), strike('top', -30, 22, -62); bl, bh, bf, bt = reach('bl', 26, 4, 18), reach('bh', -32, 22, -26), reach('bf', 16, 36, 2), reach('bt', -46, 24, -40)
moves = [seq(bend(lo, -.06), bend(hi, .05), hi), [bend(I, -.09), bend(I, -.11), J(bend(far_, .09), 5), J(bend(far_, .09), 4), J(far_, 2)], seq(bend(bl, -.06), bend(bh, .05), bh), [bend(IB, -.09), bend(IB, -.11), J(bend(bf, .09), 5), J(bend(bf, .09), 4), J(bf, 2)]]
rise = lambda i, t: [i, breathe(i, 2), shift(t, -3), shift(t, -2), shift(t, -1)]
skill = [rise(I, top), [I, IB, mir(IB), far_, far_], rise(IB, bt), [IB, I, mir(I), bf, bf]]
if __name__ == '__main__': game('mage-1-3', 'hero:mage:1:3', 6, rows, moves, skill, dict(down=0, point=2, up=1, spin=4, **{'raise': 3, 'shout': 3}), head(x, 'idle', K * 1.25, (512, 528)))
