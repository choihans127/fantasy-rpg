"""시험: 앞(서기)과 뒤 두 장만으로 달리기와 공격을 만든다. 팔다리와 칼을 떼어 돌려 붙이고 드러난 몸은 둘레의 색으로 메운다.
python3 tools/sprites/fromtwo.py 그림폴더  → img/trial/warrior2.png, warrior2-arm.png. 견본(hero3.html)에서만 쓴다"""
import sys, math, os
src=open(os.path.join(os.path.dirname(__file__),'fromart.py')).read(); i=src.index('r2 = load(')
exec(src[:i])
idle, bk = load('idle'), load('back')
A4=lambda x:np.dstack([x,mask(x.astype(float))*255]).astype('uint8')
def part(x,q): a=A4(x); a[~area(q)]=0; return Image.fromarray(a)
def turn(im,p,deg,to=None,sc=1):
    """p를 축으로 deg도(시계 방향 +) 돌려 to로 옮긴다"""
    to=to or p; t=math.radians(deg); c,s=math.cos(t)/sc,math.sin(t)/sc
    return im.transform((1024,1024),Image.AFFINE,(c,s,p[0]-c*to[0]-s*to[1],-s,c,p[1]+s*to[0]-c*to[1]),Image.NEAREST)
def dark(im,k): a=np.array(im).astype(float); a[...,:3]*=k; return Image.fromarray(a.astype('uint8'))
def fill(x,q,keep=None):
    """떼어 낸 자리를 둘레의 색으로 메운다"""
    a=A4(x); hole=area(q)&(a[...,3]>0); ok=(a[...,3]>0)&~hole; idx=nd.distance_transform_edt(~ok,return_indices=True)[1]; f=a.copy(); f[hole]=a[idx[0][hole],idx[1][hole]]
    for c in range(3): b=nd.gaussian_filter(f[...,c].astype(float),5); f[...,c][hole]=b[hole]
    if keep is not None: f[hole&~area(keep)]=0
    return Image.fromarray(f)
def over(*L):
    o=Image.new('RGBA',(1024,1024),(255,255,255,255))
    for l in L: o.alpha_composite(l)
    return np.array(o.convert('RGB'))
def limb(a,b,w):
    im=Image.new('RGBA',(1024,1024)); d=ImageDraw.Draw(im)
    for ww,c in ((w,(30,22,32,255)),(w-14,(66,64,78,255))): d.line([a,b],fill=c,width=ww); [d.ellipse([p[0]-ww/2,p[1]-ww/2,p[0]+ww/2,p[1]+ww/2],fill=c) for p in (a,b)]
    return im
# 앞
q=lambda *p:[(a/.75,b/.75) for a,b in p]
LN=[(540,725),(640,720),(660,780),(662,884),(555,884),(555,800)]; LF=[(375,765),(475,770),(465,840),(448,916),(366,916),(380,830)]
SW=q((384,432),(402,430),(425,455),(580,298),(645,283),(628,345),(458,490),(470,515),(460,524),(440,505),(428,515),(392,535),(372,548),(345,562),(328,552),(335,538),(365,530),(388,508),(390,480),(410,472))
FA=q((312,468),(345,462),(385,488),(392,505),(378,534),(355,526),(318,505))
body=lambda x,*cut:(lambda a:(a.__setitem__((np.any([area(c) for c in cut],0)),0),Image.fromarray(a))[1])(A4(x))
def legs(x,n,f,hn,hf,an,af,order=1,dn=(0,0),df=(0,0)):
    N=turn(part(x,n),hn,an,(hn[0]+dn[0],hn[1]+dn[1])); Fx=dark(turn(part(x,f),hf,af,(hf[0]+df[0],hf[1]+df[1])),.84); return (Fx,N) if order else (N,Fx)
HN,HF=(600,725),(430,760)
B0=body(idle,LN,LF)
stub=[limb((455,745),(425,775),62),limb((585,735),(608,755),62)]
runF=[over(*stub,*legs(idle,LN,LF,HN,HF,-28,52),B0), over(*legs(idle,LN,LF,HN,HF,6,40,1,(-50,0),(60,-20)),B0), over(*stub,*legs(idle,LF,LN,HF,HN,-32,50,1,(95,-20),(-130,10)),B0), over(*legs(idle,LF,LN,HF,HN,0,46,1,(50,-16),(-50,-16)),B0)]
chest=fill(idle,SW+[],None); cut=body(idle,SW,FA); 
def armsout(x,sw,fa,keep): a=np.array(fill(x,sw)); return a
TORSO=q((300,380),(480,380),(492,470),(478,545),(290,560),(290,470))
nb=A4(idle); h=nd.binary_dilation(area(SW)|area(FA),iterations=9); ok=(nb[...,3]>0)&~h; ix=nd.distance_transform_edt(~ok,return_indices=True)[1]; hh=h&(nb[...,3]>0); nb[hh]=nb[ix[0][hh],ix[1][hh]]; nb[hh&~area(TORSO)]=0; NB=Image.fromarray(nb)
S,FAp=part(idle,SW),part(idle,FA); hand=(545,665); elbow=(428,635)
def swing(body,S,FAp,hand,elbow,sh,sh2,to,deg,fdeg,eto):
    return over(body,limb(sh2,to,44),turn(S,hand,deg,to),limb(sh,eto,46),turn(FAp,elbow,fdeg,eto))
hitF=swing(NB,S,FAp,hand,elbow,(405,570),(600,560),(585,680),72,4,(440,640))
gF=swing(NB,S,FAp,hand,elbow,(405,570),(600,560),(548,632),-58,-14,(430,628))
# 뒤
LBN=[(545,770),(632,755),(640,800),(664,914),(548,914),(535,830)]; LBF=[(375,770),(440,790),(440,888),(356,890),(365,830)]
BB=body(bk,LBN,LBF); HBN,HBF=(590,755),(410,765); st=[limb((420,740),(405,775),56),limb((580,740),(595,765),60)]
runB=[over(*st,*legs(bk,LBN,LBF,HBN,HBF,-26,50),BB), over(*legs(bk,LBN,LBF,HBN,HBF,4,40,1,(-50,0),(60,-20)),BB), over(*st,*legs(bk,LBF,LBN,HBF,HBN,-30,48,1,(95,-10),(-130,5)),BB), over(*legs(bk,LBF,LBN,HBF,HBN,0,44,1,(50,-16),(-50,-16)),BB)]
SB=[(640,548),(655,545),(678,566),(828,314),(916,272),(906,368),(730,608),(762,625),(750,645),(715,632),(706,660),(670,680),(648,722),(618,715),(622,695),(650,668),(655,600),(672,596),(680,590)]
FB=[(575,628),(600,640),(640,606),(665,612),(672,668),(630,676),(590,665)]
cb=body(bk,SB,FB); Sb,Fb=part(bk,SB),part(bk,FB); hb=(685,635); eb=(600,640)
gB=over(cb,turn(Sb,hb,-52,(690,612)),turn(Fb,eb,-16,(602,640))); hitB=over(cb,turn(Sb,hb,86,(640,690)),turn(Fb,eb,34,(586,640)))
def spin(name,p,deg,to): t=math.radians(deg); c,k=math.cos(t),math.sin(t); return [(to[0]+c*(x-p[0])-k*(y-p[1]),to[1]+k*(x-p[0])+c*(y-p[1])) for x,y in BLADE[name]]   # 돌린 칼날의 자리
BLADE.update(gF=spin('idle',hand,-58,(548,632)),hitF=spin('idle',hand,72,(585,680)),gB=spin('back',hb,-52,(690,612)),hitB=spin('back',hb,86,(640,690)))
def sm(x,f,name): return shrink(Image.fromarray(x),K,f,name)
def steps(l): return [shift(l[i//2],d) for i,d in enumerate((0,1,-2,-3,0,1,-2,-3))]
def hits(g,h,*a): return [g,shift(g,1,-2),arc(h.copy(),*a),arc(h.copy(),*a,.6),h]
fF,fB=[513,foot(idle)[1]],foot(bk); idles=lambda o:[breathe(o,n) for n in (0,1,2,1)]
rows=[idles(sm(idle,fF,'idle')),steps([sm(o,fF,'idle') for o in runF]),hits(sm(gF,fF,'gF'),sm(hitF,fF,'hitF'),1.6,-.5,78,54,-6,-36),
      idles(B),steps([sm(o,fB,'back') for o in runB]),hits(sm(gB,fB,'gB'),sm(hitB,fB,'hitB'),1.5,-.3,78,58,4,-36)]
exec(src[src.index("n = max(map(len, rows))"):src.index('info = dict(')].replace("'warrior'","'warrior2'").replace("'warrior-arm'","'warrior2-arm'"))
