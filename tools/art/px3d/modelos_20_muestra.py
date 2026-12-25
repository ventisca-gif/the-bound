# Muestra (26 dic 2026): enemigos con lámina rehechos en el taller a la misma resolución que la lámina, para que Sergio compare. NO están en el juego.
from modelos_17_humanos4 import *
from modelos_04_bestias import morro
def U(v): v=V(*v); return v/max(float(ln(v)),1e-6)
class Hoja:   # mechón: hoja redondeada con punta, curvada; ancho r, grosor r*fl
    mat=None
    def __init__(s,p,d,n,L,r,fl=.42,cur=.12,m=.34):
        s.a=V(*p); y=U(d); n=V(*n); z=U(n-y*float(n@y)); s.R=np.stack([np.cross(y,z),y,z],1).astype(F); s.L=L; s.r=r; s.fl=fl; s.cur=cur; s.m=m; s.bc=s.a+y*L*.5; s.br=L*.5+r+abs(cur)*L
    def d(s,p):
        q=(p-s.a)@s.R; t=q[...,1]/s.L; c=np.clip(t,0,1); w=s.r*np.where(c<s.m,.62+.38*np.sin(c/s.m*np.pi/2),np.maximum(1-((c-s.m)/(1-s.m))**1.45,0)); z=q[...,2]+s.cur*s.L*c*c; x=q[...,0]
        return np.maximum((np.hypot(x,z/s.fl)-w)*s.fl*.95,np.maximum(-q[...,1]-.02,q[...,1]-s.L)*.8)
def mecha(p,d,n,L,r=.07,m=.34,fl=.42,cur=.1): return Hoja(p,d,n,L,r,fl,cur,m)
def manto(M,b,mts,c,r,filas,rg,vel=.045,lib=.5,cae=.25,tono=None):   # mechones en filas como tejas sobre un elipsoide: filas = [(z, n, L, ancho, a0, a1)] de atrás hacia delante
    for j,(z,n,L,w,a0,a1) in enumerate(filas):
        for i in range(n):
            a=a0+(a1-a0)*(i+.5*(j%2))/max(1,n-1+.5*(j%2)); g=rg.uniform(-1,1,4); u=np.sqrt(max(.05,1-z*z)); p=V(c[0]+np.sin(a)*r[0]*u,c[1]+np.cos(a)*r[1]*u,c[2]+z*r[2]); no=U((np.sin(a)/r[0]*u,np.cos(a)/r[1]*u,z/r[2]*.5))
            d=no*(lib+.1*g[0])+V(.10*g[1],-cae,-1); M.add(b,mts[0] if tono is None else mts[tono(j,i,a)],mecha(p-no*.03,d,no,L*(1+.18*g[2]),w*(1+.12*g[3])),0)
mat('lna','0a0920 151438 26255c 3a3a86 5252ae 7276cc 9ca4ea','fur'); mat('lnb','121133 24235a 3a3a84 5454ae 7276d0 959ce8 c0c8fa','fur'); mat('lnc','2e2a34 5c5660 928a92 c4bcbe ece6e2 ffffff','fur'); mat('lnk','3a2a2c 7a6458 b8a08a e6d4bc fff4e0','skin'); mat('lnn','0a0a14 14142a 20204a','skin')
mat('lng','1450d8 2890ff 60c8ff b8f0ff','glow'); mat('lnp','1c3cb0 2c6ce4 48a4ff 94dcff','fur')
@modelo('lobo_nocturno',fitdir='left',size=(124,90))
def f(M,s):
    rg=np.random.RandomState(4); cuad(M,s,.64,.3,.5); w,h=s.wind,s.hit; M.tilt=.2
    M.add('b','lna',[Ell((0,.0,-.44),(.2,.21,.23)),Ell((0,.0,-.14),(.19,.18,.3)),Ell((0,.05,.2),(.25,.28,.25))],.12,.012,12); cuatro(M,s,'lna',.22,.25,-.52,r=.092,rh=.1,alza=1.1,pie='lnc',gar='colm',pz=.12,largo=.13,r2=.068,paso=.2)
    for P in M.P:   # calcetín claro en la parte baja de cada pata
        if P.bone=='b' and len(P.pr)==2 and P.pr[1].rb==.068: P.pr[0].mat=P.pr[1].mat; q=P.pr[1]; m=q.a+(q.b-q.a)*.38; P.pr.append(Cap(tuple(m),tuple(q.b),q.ra*.95,q.rb*1.15,'lnc'))
    for k in (-1,1):
        for z,W in ((.25,.24),(-.52,.22)):
            for i in range(3): M.add('b','lna' if i%2 else 'lnb',mecha((k*(W+.03),.02-.085*i,z-.03),(k*.18,-1,-.6),(k,0,-.2),.24,.062),0)
    manto(M,'b',('lna','lnb'),(0,.0,-.44),(.2,.21,.23),[(-.75,5,.24,.066,-1.1,1.1),(-.3,6,.26,.07,-1.1,1.1),(.2,6,.27,.07,-.95,.95),(.7,6,.27,.07,-.9,.9),(1.1,6,.28,.07,-.95,.95)],rg,lib=.34,cae=.22,tono=lambda j,i,a:int(abs(a)<.45))
    manto(M,'b',('lna','lnb'),(0,.1,.24),(.3,.32,.26),[(-.8,7,.3,.08,-1.1,1.1),(-.5,9,.32,.085,-1.6,1.6),(-.15,11,.34,.088,-2.2,2.2),(.2,12,.36,.09,-2.6,2.6),(.55,12,.36,.088,-2.8,2.8),(.85,10,.33,.08,-2.9,2.9)],rg,lib=.85,cae=.5,tono=lambda j,i,a:int((i+j)%3==0 or abs(a)<.5))
    for j in range(3):
        for i,x in enumerate(np.linspace(-.17,.17,5)): M.add('b','lnb' if (i+j)%2 else 'lna',mecha((x*1.25,.08-.1*j+.03*rg.uniform(-1,1),.47-.03*j),(x*2.2,-1,.05),(x*1.2,.1,1),.27,.075),0)
    sw=.14*s.sn(0)+.1*s.st; C=lambda t:V(sw*t*t,.1+.05*np.sin(t*2.6)-.55*t*t,-.62-.52*t); M.add('b','lna',chain(lambda t:tuple(C(t)),5,.06,.03),.03)
    for i in range(9):
        t=i/8*.9; T=U(C(min(1,t+.06))-C(t-.02))
        for a in (-2.2,-1.35,-.45,.45,1.35,2.2):
            n=V(np.sin(a),np.cos(a),0); L=(.22+.2*np.sin(np.pi*min(1,t+.25)))*(1+.18*rg.uniform(-1,1)); M.add('b','lnp' if t>.7 or (t>.45 and (i+int(abs(a)>1))%2) else 'lnb' if (i+int(a>0))%2 else 'lna',mecha(C(t),T+n*(.6-.3*t)+V(0,-.1,0),n,L,.07),0)
    M.add('b','lng',[mecha(C(.9)+V(x,0,0),U(C(1)-C(.9))+V(x*4,-abs(x)*2,0),(x,1,0),.24-abs(x),.03) for x in (-.05,0,.05)],0,e=.5)
    M.bone('hd','b',(0,.25-.16*h,.5+.04*h),Rx(.14-.25*w+.22*h)@Ry(.06*s.sn(0))*1.38); ab=.8*w+1.1*h+.08; morro(M,'hd','lnb',.19,(.1,.06),-.035,.08,ab,dien='colm' if ab>.3 else None,cr=(.15,.14,.155),nar=None,ma='lnc')
    M.add('hd','lnc',[Cap((k*.05,-.055,.13),(k*.017,-.045,.3),.055,.046) for k in (-1,1)],.02,.004,12); M.add('hd','lnn',Ell((0,-.012,.352),(.036,.028,.022))); M.add('hd','lnn',[Cap((k*.012,-.09,.325),(k*.07,-.09,.13),.006,.006) for k in (-1,1)])
    M.add('hd','lnp',Hoja((0,.02,.27),(0,.5,-.62),(0,.8,.6),.24,.024,.5,-.06,.5),0); M.add('hd','lng',[mecha((k*.04,.075,.165),(k*1.,.5,-.55),(k*.3,.6,.7),.16,.018,cur=.02) for k in (-1,1)]+[mecha((0,.1,.16),(0,.8,-.5),(0,.6,.7),.1,.014)],0,e=.5)
    for k in (-1,1): M.add('hd','lnn',Ell((k*.088,.05,.142),(.046,.03,.024),None,Ry(k*.45)@Rz(k*.4))); M.add('hd','blanco',Ell((k*.09,.046,.16),(.03,.018,.014),None,Ry(k*.45)@Rz(k*.4))); M.add('hd','lng',Ell((k*.086,.046,.172),(.013,.014,.01)),0,e=.4)
    for k in (-1,1):
        for j,(y,z,L,dy) in enumerate(((.03,.03,.23,-.35),(-.04,.06,.22,-.8),(-.1,.08,.2,-1.3),(.09,-.03,.23,.05),(-.02,-.02,.27,-.6))): M.add('hd','lnb' if j%2==0 else 'lna',mecha((k*.115,y,z),(k*.75,dy,-.8),(k,0,.6),L,.05),0)
        M.add('hd','lna',Hoja((k*.1,.08,-.03),(k*.28,1,-.12),(k*.55,.1,1),.25,.075,.45,-.05,.3),0,.004,13); M.add('hd','lnk',Hoja((k*.108,.1,.008),(k*.28,1,-.12),(k*.55,.1,1),.17,.042,.35,-.05,.3),0)
    M.add('hd','lnb',[mecha((x,.12,.03-.05*j),(x*2.,.55,-1),(0,1,.4),.24,.05) for j in range(2) for x in (-.05,0,.05)],0)
    def runa(P,r=.018): M.add('b','lng',[Cap(p,q,r,r) for p,q in zip(P,P[1:])],0,e=.62)
    for k in (-1,1):
        X=k*.215; runa([(X,.0+.07*np.cos(t)*(1-t/8.5),-.22+.075*np.sin(t)*(1-t/8.5)) for t in np.linspace(0,6.6,14)]); runa([(k*(.325+.02*np.cos(t)),-.07+.055*np.cos(t),-.52+.055*np.sin(t)) for t in np.linspace(.4,5.8,11)]); runa([(k*.3,.05,-.4),(k*.29,.07,-.46),(k*.26,.12,-.5)])
        for i in range(3): M.add('b','lng' if i==1 else 'lnp',mecha((k*.3,-.16-.09*i,.25-.02*i),(k*.1,-1,-.4),(k,0,0),.22,.04),0,**({'e':.5} if i==1 else {}))
        M.add('b','lng',[mecha((k*.4,.12-.09*i,.04+.05*i),(k*.3,-.4,-.9),(k,0,0),.17,.028) for i in range(3)],0,e=.5)

# ---------- Vael: esqueleto rey en Poligonal ----------
for n,b in dict(vhu='dcc89c',vhs='a88c60',vpl='8e8488',vpd='564c50',vbr='64543e',vmo='6c3298',vmd='56247e',vro='98182e',vrd='6c1024',vor='d8982c',vod='8c5818',vpi='c8944c',vnt='2a1c26').items(): C(n,b)
mat('qvac','4a3c44 78686c a89a98 d4cac2 f4eee6 ffffff','plain')
def capote(M,s,fu,fo,tr,L,W=.62,y=.6,z=-.2,em=True):   # capa real hasta el suelo: paños con caída, forro y cenefa dorada
    c=M.bone('cpt','torso',(0,y,z),Rx(.05+.1*s.wk+.22*s.hit+.03*np.sin(s.t))); n=7
    for i in range(n):
        u=(i-(n-1)/2)/((n-1)/2); b=M.bone(f'cq{i}',c,(u*.33,-.05*abs(u),.02*abs(u)),Ry(-u*.6)@Rz(u*(.5+.16*s.hit)+.02*s.sn(i))@Rx(.17+.05*(i%2)+.02*s.sn(i*1.3))); l=L*(1.04+.17*u*u); w0,w1=.095,.235
        M.add(b,fu,Poly([(-w0,0),(w0,0),(w1,-l),(-w1,-l)],.014,(0,0,-.012),rnd=0)); M.add(b,fo,Poly([(-w0*.96,0),(w0*.96,0),(w1*.96,-l+.01),(-w1*.96,-l+.01)],.01,(0,0,.02),rnd=0)); M.add(b,tr,Poly([(-w1*.98,-l+.075),(w1*.98,-l+.075),(w1*1.03,-l-.012),(-w1*1.03,-l-.012)],.02,(0,0,-.012),rnd=0))
        abs(u)==1 and M.add(b,tr,Poly([(np.sign(u)*w0*.7,0),(np.sign(u)*w0*1.15,0),(np.sign(u)*w1*1.06,-l),(np.sign(u)*w1*.8,-l)],.03,(0,0,.0),rnd=0))
        if i%2: M.add(b,tr,[Pri((q*.05,-l+.09,-.03),(q*.02,-l+.17,-.03),.016,.012,4) for q in (-1,1)]+[Pri((0,-l+.08,-.03),(0,-l+.2,-.03),.014,.008,4)])
    if em:
        e=M.bone('cre','cq3',(0,-.44,-.075),Rx(-.02)); a=lambda p,q,r=.018: Pri((*p,0),(*q,0),r,r,4)
        M.add(e,tr,[a((0,.27),(0,-.3)),a((-.22,.02),(.22,.02))]+[Poly([(x-dx,y_-dy),(x,y_+.055 if dy else y_+.045),(x+dx,y_+dy*0),(x,y_-.055)],.02,rnd=0) for x,y_,dx,dy in ((0,.27,.045,0),(0,-.3,.045,0),(-.22,.02,.05,0),(.22,.02,.05,0))]+[a((k*.04,.16),(k*.12,.12)) for k in (-1,1)]+[a((k*.04,-.12),(k*.12,-.08)) for k in (-1,1)]+[a((k*.13,.1),(k*.15,.05)) for k in (-1,1)]+[a((k*.13,-.06),(k*.15,-.01)) for k in (-1,1)])
    return c
@hum('vael',alto=88,size=(110,90))
def f(M,s):
    M.tilt=.18; huesos(M,s,'qvhu','qvhs','qvnt','qojr',piernas_=False,hs=1.1,sx=.42,sy=.55,sp=.46,hy=.75,ls=1.36,ab=.24,lx=.17,hip=.8)
    # piernas de placas, tahalí y faldones
    piernas(M,'qvbr','qvpl','qvor',1.12); [M.add('sn'+n,'qvor',Bol((0,.03,.1),(.09,.1,.06),6)) for n in 'LR']; [M.add('th'+n,'qvpd',Pri((0,-.02,.03),(0,-.24,.03),.15,.12,6,.8)) for n in 'LR']
    M.add('root','qvbr',Pri((0,-.1,0),(0,.1,0),.24,.22,8,.72,.39)); M.add('root','qvor',[Pri((0,.06,0),(0,.13,0),.25,.24,8,.74,.39),Con((0,.09,.19),[V(1,0,0),V(-1,0,0),V(0,1,0),V(0,-1,0),V(0,0,1),V(.7,-.7,0),V(-.7,-.7,0)],[.075,.075,.06,.09,.03,.085,.085],.2)]); M.add('root','qvnt',Dia((0,.085,.225),(.03,.04,.015)))
    for i,x in enumerate((-.95,-.42,.42,.95)): c=M.bone(f'fv{i}','root',(np.sin(x)*.2,.06,np.cos(x)*.17),Ry(x)@Rx(-.22-.3*abs(s.st)*(abs(x)<.6)-.04*s.sn(i))); M.add(c,'qvpd' if abs(x)>.6 else 'qvhu',Poly([(-.09,.02),(.09,.02),(.1,-.2),(0,-.3),(-.1,-.2)] if abs(x)>.6 else [(-.045,.03),(.045,.03),(.04,-.56),(0,-.61),(-.04,-.56)],.02,rnd=0)); M.add(c,'qvor',Poly([(-.1,-.17),(0,-.27),(.1,-.17),(.1,-.21),(0,-.32),(-.1,-.21)] if abs(x)>.6 else [(-.05,-.5),(.05,-.5),(.045,-.57),(0,-.63),(-.045,-.57)],.026,rnd=0))
    # peto abierto con el costillar a la vista, cadenas y gorguera
    for k in (-1,1): M.add('torso','qvpl',Con((k*.21,.36,.0),[V(k,0,.2),V(-k,-.1,.5),V(0,1,.2),V(0,-1,0),V(0,0,1),V(0,0,-1),V(k*.6,-.6,.4)],[.075,.055,.2,.24,.12,.16,.17],.33)); M.add('torso','qvor',Pri((k*.17,.56,.13),(k*.15,.14,.13),.022,.018,4))
    M.add('torso','qvpd',Pri((0,.0,-.04),(0,.6,-.08),.2,.3,8,.4,.39)); M.add('torso','qvro',Pri((0,.5,-.1),(0,.74,-.13),.33,.24,8,.55,.39)); M.add('torso','qvpi',[Bol((np.sin(a)*.27,.66+.05*np.cos(a),-.04+np.cos(a)*.15-.03),(.1,.075,.09),6,a) for a in np.linspace(1.15,2*np.pi-1.15,8)]); M.add('torso','qvor',[Pri((k*.1,.62,.16),(k*.27,.7,.02),.028,.03,4) for k in (-1,1)])
    M.add('torso','qvnt',Pri((0,.08,.02),(0,.58,.03),.13,.17,8,.9)); [M.add('torso','qvhu',[Pri((k*.015,y+.03,.2),(k*.12,y+.035,.175),.03,.026,4),Pri((k*.12,y+.035,.175),(k*.175,y-.03,.1),.026,.02,4)]) for k in (-1,1) for y in (.2,.3,.4,.5)]; M.add('torso','qvhs',Pri((0,.16,.2),(0,.56,.185),.026,.034,4))
    # brazos: hueso con guantelete y hombreras de púas ribeteadas
    for n,k in (('L',-1),('R',1)):
        M.add('up'+n,'qvro' if k<0 else 'qvbr',Pri((0,.02,0),(0,-.24,0),.085,.07,6)); M.add('fo'+n,'qvpl',[Pri((0,.0,0),(0,-.18,0),.075,.115,6,1,.2),Pri((0,-.18,0),(0,-.28,0),.115,.09,6,1,.2)]); M.add('fo'+n,'qvor',[Pri((0,-.15,0),(0,-.19,0),.12,.125,6,1,.2),Pri((0,.03,0),(0,-.02,0),.085,.085,6,1,.2)])
        M.add('sh'+n,'qvpl',[Pri((-k*.08,.13,0),(k*.17,.05,0),.17,.21,7,1.,.5),Pri((-k*.02,.03,0),(k*.24,-.08,0),.19,.21,7,1.,.5),Pri((k*.04,-.07,0),(k*.27,-.18,0),.17,.18,7,1.,.5)]); M.add('sh'+n,'qvor',[Pri((k*(a-.014),b+.006,0),(k*(a+.016),b-.007,0),r,r,7,1.,.5) for a,b,r in ((.17,.05,.217),(.24,-.08,.217),(.27,-.18,.187))])
        M.add('sh'+n,'qvpl',[Pri((k*.2,-.13,0),(k*.345,-.235,0),.178,.12,7,1.,.5)]); M.add('sh'+n,'qvhu',[Pua((k*x,y,z),(k*(x+dx),y+dy,z*1.5),.062,4) for x,y,z,dx,dy in ((.0,.18,.09,.03,.24),(.1,.16,-.02,.16,.24),(.01,.18,-.1,.03,.24),(.2,.06,.07,.24,.15),(.2,.05,-.1,.22,.15))]); M.add('sh'+n,'qvod',[Bol((k*.12,.05,.19),(.028,.028,.02),5)])
    corona(M,'qvor','qvnt',.3,.185,9,.17); M.add('head','qvod',Pri((0,.265,0),(0,.29,0),.2,.2,8))
    capote(M,s,'qvmo','qvro','qvor',.6+M.B['root'][1][1]-.02)
    w,h=min(1,s.wind),min(1,s.hit); c=arma(M,s,(.06,-1.,.3)); M.add(c,'qvrd',Pri((0,-.24,0),(0,.05,0),.034,.034,5)); M.add(c,'qvor',[Bol((0,-.27,0),(.055,.055,.055),5),Con((0,.08,0),[V(1,0,0),V(-1,0,0),V(0,1,0),V(0,-1,0),V(0,0,1),V(0,0,-1)],[.1,.1,.055,.05,.045,.045],.13)]+[Pri((k*.08,.08,0),(k*.25,.05,0),.045,.038,4,.8,.78) for k in (-1,1)]+[Pua((k*.24,.03,0),(k*.3,.2,0),.045,4) for k in (-1,1)])
    M.add(c,'qvac',Poly([(-.135,.12),(.135,.12),(.145,.72),(0,.98),(-.145,.72)],.03,rnd=0,bev=.09)); M.add(c,'qvpd',Poly([(-.028,.12),(.028,.12),(.018,.64),(-.018,.64)],.038,rnd=0))
