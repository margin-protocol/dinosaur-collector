# 召喚蛋改版（湘 1/2）三種樣式：A 沿用原圖、B 換上世界色、C 同一款蛋殼加印記。輸出到 /tmp/summon-eggs/<A|B|C>/，選定的複製到 assets/eggs/。
import sys,os,math
import numpy as np
from PIL import Image,ImageDraw,ImageFilter,ImageChops
R=os.path.join(os.path.dirname(os.path.abspath(__file__)),'../assets/eggs/')
def load(k,l):
    return Image.open(f'{R}{k}/{l}.webp').convert('RGBA').resize((1024,1024),Image.LANCZOS)
def gmap(im,stops,keep=0.0,lo=2,hi=98):
    a=np.asarray(im).astype(float); L=a[...,:3]@[.3,.59,.11]; m=a[...,3]>40
    p,q=np.percentile(L[m],[lo,hi]); t=np.clip((L-p)/(q-p),0,1)
    xs=[s[0] for s in stops]; c=np.stack([np.interp(t,xs,[s[1][i] for s in stops]) for i in range(3)],-1)
    a[...,:3]=c*(1-keep)+a[...,:3]*keep
    return Image.fromarray(a.clip(0,255).astype('uint8'))
ROSE=[(0,(150,78,92)),(.35,(222,142,142)),(.7,(252,208,190)),(1,(255,248,232))]
RIVER=[(0,(28,70,104)),(.35,(74,140,170)),(.7,(168,214,218)),(1,(246,253,250))]
NIGHT=[(0,(14,12,44)),(.35,(52,44,120)),(.65,(124,98,190)),(.85,(226,186,130)),(1,(255,244,214))]
def emblem(kind):
    S=4; n=200*S; im=Image.new('L',(n,n),0); d=ImageDraw.Draw(im); c=n/2; w=int(5*S)
    d.ellipse([10*S,10*S,190*S,190*S],outline=255,width=int(3.5*S)); d.ellipse([19*S,19*S,181*S,181*S],outline=150,width=int(1.5*S))
    P=lambda *q:[(x*S,y*S) for x,y in q]
    def curve(f,a,b,wd=w): d.line([(f(a+(b-a)*i/80)[0]*S,f(a+(b-a)*i/80)[1]*S) for i in range(81)],fill=255,width=wd,joint='curve')
    def star(x,y,r,k=.2):
        d.polygon(P(*[(x+(r if i%2==0 else r*k)*math.sin(i*math.pi/4),y-(r if i%2==0 else r*k)*math.cos(i*math.pi/4)) for i in range(8)]),fill=255)
    if kind=='founder':   # 翻開的書＋星
        for s in(-1,1):
            curve(lambda t:(100+s*58*t,128-13*math.sin(math.pi*t)),0,1); curve(lambda t:(100+s*58*t,92-13*math.sin(math.pi*t)),0,1)
            d.line(P((100+s*58,92),(100+s*58,128)),fill=255,width=w)
            curve(lambda t:(100+s*(12+34*t),110-9*math.sin(math.pi*t)),0,1,int(2.5*S))
        d.line(P((100,92),(100,128)),fill=255,width=w); star(100,57,22)
    if kind=='qichuan':   # 河水＋橋
        curve(lambda t:(44+112*t,104-44*math.sin(math.pi*t)),0,1)
        d.line(P((40,104),(160,104)),fill=255,width=w)
        for x in(70,100,130):
            d.line(P((x,104),(x,104-44*math.sin(math.pi*(x-44)/112))),fill=255,width=int(3*S))
        for j,(x0,x1,y) in enumerate([(42,158,124),(54,146,141),(74,126,157)]):
            curve(lambda t:(x0+(x1-x0)*t,y+4*math.sin(t*math.pi*2*((x1-x0)/38))),0,1,int(4*S))
    if kind=='isekai':    # 半開的門＋星
        d.line(P((66,150),(66,84)),fill=255,width=w);d.line(P((134,150),(134,84)),fill=255,width=w)
        d.arc([66*S,50*S,134*S,118*S],180,360,fill=255,width=w); d.line(P((48,150),(152,150)),fill=255,width=w)
        star(100,108,27); star(45,72,10);star(156,78,10);star(150,122,6);star(50,118,6)
    return im.resize((200,200),Image.LANCZOS)
def stamp(shell,kind,col,dark,size,cy=None):
    m=emblem(kind).resize((size,size),Image.LANCZOS)
    b=shell.getchannel('A').point(lambda v:255 if v>128 else 0).getbbox(); cx=(b[0]+b[2])//2; cy=cy or int(b[1]+(b[3]-b[1])*.56)
    M=Image.new('L',shell.size,0); M.paste(m,(cx-size//2,cy-size//2))
    out=shell.copy(); A=shell.getchannel('A')
    disc=Image.new('L',shell.size,0); ImageDraw.Draw(disc).ellipse([cx-size*.44,cy-size*.44,cx+size*.44,cy+size*.44],fill=105)
    def put(mask,c,k):
        lay=Image.new('RGBA',shell.size,c+(0,)); lay.putalpha(ImageChops.multiply(mask.point(lambda v:int(v*k)),A)); out.alpha_composite(lay)
    put(disc.filter(ImageFilter.GaussianBlur(9)),dark,1)
    put(M.filter(ImageFilter.GaussianBlur(9)),col,.8); put(ImageChops.offset(M,2,3).filter(ImageFilter.GaussianBlur(1.5)),dark,.75); put(M,col,1)
    return out
def save(st,k,shell,glow,cracks):
    d=f'/tmp/summon-eggs/{st}/{k}'; os.makedirs(d,exist_ok=True)
    for n,i in(('shell',shell),('glow',glow),('cracks',cracks)): i.save(f'{d}/{n}.webp',quality=90,method=6)
E={k:[load(k,l) for l in('shell','glow','cracks')] for k in('origin','wish','cipher')}
E['cipher']=[ImageChops.offset(i,0,34) for i in E['cipher']] # 這張原圖偏高，對齊其他蛋的底部，蛋尖才不會被格子切掉
save('A','founder',*E['origin']); save('A','qichuan',*E['wish']); save('A','isekai',*E['cipher'])
def tint(t,st,k): 
    return (gmap(t[0],st,k[0]),gmap(t[1],[(0,st[2][1]),(1,st[-1][1])],.2),t[2])
B={'founder':tint(E['origin'],ROSE,(.3,)),'qichuan':tint(E['wish'],RIVER,(.08,)),'isekai':tint(E['cipher'],NIGHT,(.12,))}
for k,v in B.items(): save('B',k,*v)
plain={'founder':'wish','qichuan':'wish','isekai':'wish'}
COL={'founder':((255,244,214),(150,64,78)),'qichuan':((250,255,246),(20,62,96)),'isekai':((255,226,160),(12,8,40))}
ST={'founder':ROSE,'qichuan':RIVER,'isekai':NIGHT}
for k in B:
    t=tint(E['wish'],ST[k],(.06,)); save('C',k,stamp(t[0],k,*COL[k],size=250),t[1],t[2])
W=Image.new('RGB',(4*420,3*520),(245,240,232))
for r,s in enumerate('ABC'):
    for c,k in enumerate(['ordinary','founder','qichuan','isekai']):
        im=load('ordinary','shell') if k=='ordinary' else Image.open(f'/tmp/summon-eggs/{s}/{k}/shell.webp').convert('RGBA')
        b=im.getbbox(); im=im.crop((270,200,760,740)).resize((420,463)); W.paste(im,(c*420,r*520+25),im)
W.save('/tmp/summon-eggs/sheet.png')
