"""새 전사의 게임 그림: 받은 그림 아홉 장(fromart.py)에, 서 있는 앞뒤 그림의 칼 든 손을 떼어 돌려 붙인 둘째, 셋째 공격 동작과 스킬의 동작을 더한다.
python3 tools/sprites/fromtwo.py 그림폴더  → img/n/warrior*.png, js/newart.js"""
import math
from fromart import *
idle, bk = load('idle'), load('back')
def fill(x,q,keep=None):
    """떼어 낸 자리를 둘레의 색으로 메운다"""
    a=A4(x); hole=area(q)&(a[...,3]>0); ok=(a[...,3]>0)&~hole; idx=nd.distance_transform_edt(~ok,return_indices=True)[1]; f=a.copy(); f[hole]=a[idx[0][hole],idx[1][hole]]
    for c in range(3): b=nd.gaussian_filter(f[...,c].astype(float),5); f[...,c][hole]=b[hole]
    if keep is not None: f[hole&~area(keep)]=0
    return Image.fromarray(f)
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
BLADE.update(tF=spin('idle',hand,34,(600,648)),wF=spin('idle',hand,12,(520,668)),tB=spin('back',hb,46,(712,636)),wB=spin('back',hb,10,(650,648)))
def sm(x,f,name): return shrink(Image.fromarray(x),K,f,name)
fF,fB=[513,foot(idle)[1]],foot(bk); FX=[fx,y1]
def tilt(x,name,k,f): return sm(lean(x,name,name+str(k),k,f[1]),f,name+str(k))
# 둘째: 내려친 자리에서 올려 벤다. 셋째: 칼을 당겼다가 앞으로 찌른다
UA=(-.56,1.97,52,82,-8,-32); UB=(-.4,2.2,56,82,-6,-36)
up=lambda h,hk,u,uk,A: [tilt(*h[:2],hk,h[2]),shift(tilt(*h[:2],hk,h[2]),1),arc(tilt(*u[:2],uk,u[2]),*A),arc(tilt(*u[:2],uk,u[2]),*A,.6),sm(*[u[0],u[2],u[1]])]
thr=lambda w,t,g,wn,tn,f: (lambda a,b: [a,shift(a,0,-1),shift(b,0,6),shift(b,0,5),shift(b,0,2)])(tilt(w,wn,-.1,f),tilt(t,tn,.1,f))
wF=swing(NB,S,FAp,hand,elbow,(405,570),(600,560),(520,668),12,-4,(424,634)); tF=swing(NB,S,FAp,hand,elbow,(405,570),(600,560),(600,648),34,0,(446,630))
wB=over(cb,turn(Sb,hb,10,(650,648)),turn(Fb,eb,-4,(590,644))); tB=over(cb,turn(Sb,hb,46,(712,636)),turn(Fb,eb,8,(610,640)))
h1,u1,h2,u2=(hit,'hit',FX),(load('up'),'up',FX),(bhit,'back-hit',foot(bhit)),(bup,'back-up',foot(bup))
T,TB=thr(wF,tF,0,'wF','tF',fF),thr(wB,tB,0,'wB','tB',fB); moves=[up(h1,-.08,u1,.06,UA),T,up(h2,-.08,u2,.06,UB),TB]
# 스킬: 돌며 베기(앞뒤를 번갈아 보인다), 치켜들기
mir=lambda o:np.roll(o[:,::-1],2*AX-W0+1,1)
SA=(1.97,-.56,82,52,-8,-32,.5)
spinF=[tilt(*u1[:2],-.06,FX),shift(BHit,0,2),mir(BHit),arc(Hit.copy(),*SA),Hit]; spinB=[tilt(*u2[:2],-.06,u2[2]),shift(Hit,0,2),mir(Hit),arc(BHit.copy(),2.2,-.4,82,56,-6,-36,.5),BHit]
rise=lambda i,u: [i,breathe(i,2),shift(u,-2),shift(u,-1),u]
if __name__ == '__main__': game('warrior','hero:warrior',1,rows,moves,[spinF,rise(I,Up),spinB,rise(B,BUp)],dict(down=0,spin=3,up=1,point=2,**{'raise':4,'shout':4}),head(idle,'idle',K*1.12,(500,552)))
