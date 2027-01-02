"""큰 그림(흰 배경, 한 장에 한 자세)을 게임 크기의 도트로 줄이는 부품. 캐릭터마다의 파일(fromart.py 전사, frommage.py 정령술사)이 함께 쓴다.
한 모습에 아홉 장: 앞 idle(서기), up(들기), hit(때린 뒤), run2(달리기), 뒤 back, back-up, back-hit, back-run. 자리는 모두 그림의 너비를 1024로 본 점이다"""
import sys, os, json, math, hashlib, fcntl
import numpy as np
from PIL import Image, ImageDraw
from scipy import ndimage as nd
D = sys.argv[1]; H = 100; W0, H0, AX, AY = 176, 132, 80, 124   # H: 머리끝부터 발끝까지의 점 수, 나머지는 칸과 발 위치

PURE = []   # 비어 있지 않으면 새하얀 점(255)은 아무리 작아도 배경으로 본다(안쪽의 밝은 곳을 미리 눌러 둔 그림만)
LOOSE = []   # 비어 있지 않으면 몸에서 떨어진 조각(모자 곁의 별, 지팡이 둘레의 구슬)도 남긴다
BLADE, LEG = {}, {}   # 캐릭터의 파일이 채운다: 그림마다 무기의 자리, 달리는 그림의 다리의 자리
def blade(x, name):
    """무기의 점. 자리를 조금 넓게 잡고 나머지는 색으로 가려낸다. 목록이면 칼날(금빛 날밑과 머리카락은 뺀다), dict면 지팡이(line 자루의 두 끝, head 머리, 살갗과 금빛은 뺀다)"""
    S = x.shape[1] / 1024; im = Image.new('L', (x.shape[1], x.shape[0])); d = ImageDraw.Draw(im); b = BLADE[name]
    if isinstance(b, np.ndarray): return b   # 겹친 순서에서 바로 잰 무기의 점(fromknight.py)
    z = lambda l: [(a * S, c * S) for a, c in l]
    if isinstance(b, dict) and 'grip' in b:   # 여러 명을 한 장에 받은 그림: 자루의 색이 저마다 달라 색 대신 자리로만 가려낸다(grip: 손가락이 덮은 자리)
        d.line(z(b['line']), fill=1, width=round(30 * S)); [d.ellipse((a - 36 * S, c - 36 * S, a + 36 * S, c + 36 * S), fill=0) for a, c in z(b['grip'])]; d.polygon(z(b['head']), fill=1); return np.array(im) > 0
    if isinstance(b, dict):
        d.line(z(b['line']), fill=1, width=round(27 * S)); d.polygon(z(b['head']), fill=2); m = np.array(im); R_, G_, B_ = x[..., 0], x[..., 1], x[..., 2]; wood = (R_ > B_ + 6) & (R_ >= G_) & (R_ < 176) | (R_ + G_ + B_ < 150)
        return (m == 2) & ((np.ptp(x[..., :3], 2) > 16) | (x[..., 0] < 110)) | (m == 1) & wood
    q = z(b); d.polygon(q, fill=1); d.line(q + q[:1], fill=1, width=round(14 * S)); return (np.array(im) > 0) & (x[..., 2] >= x[..., 0] - 4)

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
    m = ~np.isin(lab, list(out)) & ~((x.min(2) > 253) & bool(PURE)); l, k = nd.label(m); n = nd.sum(m, l, range(1, k + 1)); return np.isin(l, 1 + np.where(n > (S / 90) ** 2)[0]) if LOOSE else l == 1 + np.argmax(n)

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
def strides(x, name):
    """[앞다리, 모으기, 뒷다리, 모으기] 네 장"""
    L = LEG[name]; arm = blade(x.astype(float), name); rear, fore = [(x, cutout(x, L[q])[1] & ~arm) for q in ('rear', 'fore')]; body = (x, mask(x.astype(float)) & ~rear[1] & ~fore[1]); src = load(L['stand'][0]); near, far = [cutout(src, q) for q in L['stand'][1:]]; out = []
    if 'clean' in L:   # 이 높이 아래에 남은 흰 배경의 부스러기와, 다리를 떼고 남은 외곽선 조각을 지운다
        pale = lambda v: (v.min(2) > 165) & (np.ptp(v.astype(int), 2) < 32) & (np.arange(1024)[:, None] > L['clean'])
        rear, fore, near, far, body = [(v, m & ~pale(v)) for v, m in (rear, fore, near, far, body)]
        l, k = nd.label(body[1]); size = nd.sum(body[1], l, range(1, k + 1)); body = (x, np.isin(l, 1 + np.where(size > 400)[0]))
    for parts in ([(rear, 0, 0, 1), (fore, 0, 0, 1)], [(rear, L['pas'][0][2], L['pas'][0][3], .8), (near, *L['pas'][0][:2], 1)], [(rear, L['swap'][1], 0, .78), (fore, L['swap'][0], 0, 1)], [(rear, L['pas'][1][2], L['pas'][1][3], .8), (far, *L['pas'][1][:2], 1)]):
        o = np.full_like(x, 255)
        for c, dx, dy, k in parts: put(o, c, dx, dy, k)
        put(o, body); out.append(o)
    return out

def breathe(o, n, waist=AY - 42):
    """허리 위를 n점 내린다(허리의 줄을 n개 지운다)"""
    if not n: return o
    p = o.copy(); p[n:waist] = o[:waist - n]; p[:n] = 0; return p
def run(x, name, f, K): S4 = [shrink(Image.fromarray(o), K, f, name) for o in strides(x, name)]; return [shift(S4[i // 2], d) for i, d in enumerate((0, 1, -2, -3, 0, 1, -2, -3))]
def foot(x): _, b, c = stand(Image.fromarray(x), 0); return [c, b]
# 그림이 모자랄 때: 조각을 떼어 돌려 붙인다(fromtwo.py, frommage5.py)
A4=lambda x:np.dstack([x,mask(x.astype(float))*255]).astype('uint8')
def part(x,q): a=A4(x); a[~area(q)]=0; return Image.fromarray(a)
def turn(im,p,deg,to=None,sc=1):
    """p를 축으로 deg도(시계 방향 +) 돌려 to로 옮긴다"""
    to=to or p; t=math.radians(deg); c,s=math.cos(t)/sc,math.sin(t)/sc
    return im.transform((1024,1024),Image.AFFINE,(c,s,p[0]-c*to[0]-s*to[1],-s,c,p[1]+s*to[0]-c*to[1]),Image.NEAREST)
def dark(im,k): a=np.array(im).astype(float); a[...,:3]*=k; return Image.fromarray(a.astype('uint8'))
def over(*L):
    o=Image.new('RGBA',(1024,1024),(255,255,255,255))
    for l in L: o.alpha_composite(l)
    return np.array(o.convert('RGB'))
def limb(a,b,w,col=(66,64,78)):
    im=Image.new('RGBA',(1024,1024)); d=ImageDraw.Draw(im)
    for ww,c in ((w,(30,22,32,255)),(w-14,(*col,255))): d.line([a,b],fill=c,width=ww); [d.ellipse([p[0]-ww/2,p[1]-ww/2,p[0]+ww/2,p[1]+ww/2],fill=c) for p in (a,b)]
    return im
def lean(x, name, new, k, fy, foot=None):
    """발을 둔 채 몸을 기울인 그림(k: 한 점 올라갈 때마다 옆으로 가는 점, +는 앞으로). 무기의 자리도 new라는 이름으로 함께 적는다"""
    Y = np.arange(1024); d = np.round(np.clip(fy - Y, 0, None) * k).astype(int); o = np.full_like(x, 255)
    for y in Y: s = d[y]; r = x[y]; o[y] = np.r_[np.full((s, 3), 255, x.dtype), r[:1024 - s]] if s > 0 else np.r_[r[-s:], np.full((-s, 3), 255, x.dtype)] if s else r
    m = lambda l: [(a + max(0, fy - b) * k, b) for a, b in l]; b = BLADE[name]; BLADE[new] = {q: m(v) for q, v in b.items()} if isinstance(b, dict) else m(b); return o
def head(x, name, k, at, n=60):
    """캐릭터 판에 쓰는 얼굴(n칸 네모). at: 칸의 아래쪽 가운데가 될 자리"""
    o = shrink(Image.fromarray(x), k, at, name)[AY - n:AY, AX - n // 2:AX + n // 2].copy(); o[o[..., 3] == 254] = 0; return o   # 무기 조각은 뺀다

def tag(who, tier):
    """그림의 이름과 게임의 이름(처음과 1차는 갈래가 없다)"""
    n = who + (f'-{tier - 2}' if tier > 2 else '-t1' if tier == 1 else ''); return n, 'hero:' + n.replace('-', ':')
def game(name, key, design, rows, moves, skill, words, face):
    """게임에 쓰는 그림: img/n/에 몸과 무기를 나눠 쓰고 js/newart.js의 그 이름을 고친다. moves: 둘째와 셋째 공격 동작(앞 둘, 뒤 둘), skill: 스킬의 동작(앞, 뒤), words: 낱말마다의 동작 번호(0~2는 공격 동작)"""
    sets = {'': rows, '-m': moves, '-s': skill}; flat = np.concatenate([o.reshape(-1, 4) for r in sets.values() for l in r for o in l] + [face.reshape(-1, 4)])
    on = flat[:, 3] > 0; q = Image.fromarray(flat[on][None, :, :3]).quantize(200, kmeans=1, dither=0).convert('RGB'); flat[on, :3] = np.array(q)[0]; at = 0; out = {}   # 모든 동작이 같은 색을 쓴다
    os.makedirs('img/n', exist_ok=True)
    def write(f, a): Image.fromarray(a).save(f'img/n/{f}.png', optimize=True); return f'img/n/{f}.png?v=' + hashlib.md5(open(f'img/n/{f}.png', 'rb').read()).hexdigest()[:8]
    for s, r in sets.items():
        n = [len(l) for l in r]; S = np.zeros((len(r), max(n), H0, W0, 4), 'uint8')
        for j, l in enumerate(r):
            for i in range(len(l)): S[j, i] = flat[at:at + H0 * W0].reshape(H0, W0, 4); at += H0 * W0
        for tail, pick in (('', S[..., 3] == 255), ('-w', S[..., 3] == 254)):
            a = np.where(pick[..., None], S, 0); a[pick, 3] = 255; ys, xs = np.where(pick.any((0, 1))); x0, x1, y0, y1 = max(0, xs.min() - 1), min(W0, xs.max() + 2), max(0, ys.min() - 1), min(H0, ys.max() + 2); a = a[:, :, y0:y1, x0:x1]; h, w = y1 - y0, x1 - x0
            out[s + tail] = dict(src=write(name + s + tail, a.transpose(0, 2, 1, 3, 4).reshape(h * len(r), w * max(n), 4)), w=int(w), h=int(h), ax=int(AX - x0), ay=int(AY - y0), n=n)
    b, arm = out[''], lambda s: {design: [out[s + '-w'][v] for v in ('src', 'w', 'h', 'ax', 'ay')]}
    info = {**b, 'k': .25, 'own': 1, 'face': [b['ax'] - 30, b['ay'] - 92, 60, 60], 'full': [b['ax'] - 50, b['ay'] - 116, 100, 128], 'f': write(name + '-face', flat[at:].reshape(face.shape)), 'm': {**out['-m'], 'k': .25}, 's': {**out['-s'], 'k': .25, 'pose': words}}
    lock = open('/tmp/newart.lock', 'w'); fcntl.flock(lock, fcntl.LOCK_EX)   # 여러 개를 함께 만들 때 목록이 덮이지 않게
    p = 'js/newart.js'; old = json.loads(open(p).read().split('ART = ')[1].split(';\n')[0]) if os.path.exists(p) else {}; old[key] = dict(body=info, arm=arm(''), move=arm('-m'), pose=arm('-s'))
    open(p, 'w').write("""// tools/sprites/artkit.py가 쓰는 파일. 직접 고치지 않는다.
// 사용자가 보내 준 그림으로 바꾼 캐릭터(img/n/). js/sheets.js가 끝에서 불러 모형으로 만든 그림의 자리를 이것으로 바꾼다.
// body: SHEETS, arm: WEAPONS, move: MOVE_ARMS, pose: POSE_ARMS에 들어갈 것. own: 1이면 무기를 직업의 색으로 물들이지 않는다(속성을 입혔을 때만 물든다)
export const ART = """ + '{\n' + ',\n'.join(f' {json.dumps(k)}: {json.dumps(v)}' for k, v in old.items()) + """
};
export function renew(S, W, M, P) { for (const [k, a] of Object.entries(ART)) { S[k] = a.body; W[k] = a.arm; M[k] = a.move; P[k] = a.pose; delete S['bare:' + k]; } }   // 새 그림의 옷에는 날개가 없어 날개를 뺀 몸이 따로 필요 없다
""")
