import sys; from motor_astado import *
mat('bark','1a1018 2f1c24 4a2d2b 6b4433 8d613d b08550 d0ab70 ecd39c')
mat('moss','0e1f20 17352a 27532f 437634 6c9a3a 9abd4c c9dc74 eef3ae')
mat('bone','33263a 5e4a5a 8b7676 b5a390 d8caa8 f0e6c6 fffbe6')
mat('gold','35191a 6b361f a5612a d9942f f6c74f fff0a6 fffbe0')
mat('claw','17141f 2a2836 454457 6c6f82 9ea6b4 dbe4ea')
mat('leaf','36101f 6c1b2b a5312c d95a2d f38f3c ffc765')
mat('dark','0a0810 120d18 1b1422 271d2c')
mat('glow','0a5a62 12938f 2cc9ae 74f0c4 c4ffe2 ffffff')
mat('cap','4a1024 85182b c02c33 e85545 ff9a78 ffe0c8')
rng=np.random.RandomState(4)
def model():
    P=[]; A=P.append
    # ---- torso ----
    A(Part('torso','bark',[Ell((0,.52,0),(.5,.42,.36)),Ell((-.27,.62,.12),(.27,.25,.25)),Ell((.27,.62,.12),(.27,.25,.25)),Ell((0,.14,0),(.31,.27,.25))],.07,1,.035,7))
    A(Part('torso','glow',[Ell((0,.5,.36),(.135,.15,.09))],0))
    ring=[]  # marco de raíces trenzadas
    for k in range(9):
        a=k/9*6.283; b=(k+1)/9*6.283; f=lambda t:(np.cos(t)*.185,.5+np.sin(t)*.2,.385-.02*abs(np.sin(t*2))); ring.append(Cap(f(a),f(b),.04,.034,'gold'))
    A(Part('torso','gold',ring,.015))
    for s in (-1,1):   # costillas de madera
        for j,y in enumerate((.36,.24)): A(Part('torso','bark',[Cap((s*.33,y+.05,.2),(s*.1,y-.03,.33-.03*j),.055,.028)],0,0,.01,14))
    # joroba y melena de musgo
    A(Part('torso','moss',[Ell((0,.86,-.1),(.43,.2,.3)),Ell((-.3,.84,.02),(.2,.15,.2)),Ell((.3,.84,.02),(.2,.15,.2)),Ell((0,.66,-.3),(.36,.32,.16))],.06,2,.09,9))
    # capa de musgo colgando por la espalda
    st=[]
    for i,x in enumerate(np.linspace(-.36,.36,8)): L=.42+.22*rng.rand(); st.append(Cap((x,.62,-.33),(x*1.12,.62-L-.1*(1-abs(x)),-.36-.03*rng.rand()),.075,.018))
    A(Part('cape','moss',st,.03,2,.05,10))
    # setas en la joroba
    for (x,y,z,r) in ((.25,1.04,-.12,.085),(.38,.98,-.02,.06),(-.12,1.06,-.24,.07)):
        A(Part('torso','bone',[Cap((x,y-.08,z),(x,y+.03,z),.03,.026)],0)); A(Part('torso','cap',[Ell((x,y+.05,z),(r,r*.62,r))],0))
    # cinturón, faldón de hojas
    A(Part('root','gold',[Tor((0,.07,0),.285,.05,None,Rx(1.5708))],0)); A(Part('root','gold',[Ell((0,.06,.3),(.1,.1,.045))],0)); A(Part('root','glow',[Ell((0,.06,.34),(.045,.045,.025))],0))
    for a in np.linspace(-1.05,1.05,7): A(Part('root','leaf' if round(a*3)%2 else 'moss',[Ell((np.sin(a)*.3,-.12-.05*np.cos(a),np.cos(a)*.27),(.085,.17,.03),None,Ry(a)@Rx(-.12))],0,3))
    for a in np.linspace(2.1,4.2,5): A(Part('root','moss',[Ell((np.sin(a)*.3,-.1,np.cos(a)*.27),(.1,.17,.03),None,Ry(a)@Rx(-.12))],0,3))
    # ---- cabeza: calavera de ciervo ----
    A(Part('head','bone',[Ell((0,.12,.02),(.205,.19,.2)),Ell((0,-.02,.17),(.125,.12,.18)),Ell((0,-.09,.27),(.092,.075,.1)),Ell((-.12,.03,.12),(.085,.06,.09)),Ell((.12,.03,.12),(.085,.06,.09)),Cap((-.15,.15,.15),(-.03,.08,.22),.045,.03),Cap((.15,.15,.15),(.03,.08,.22),.045,.03)],.035,4,.012,12))
    for s in (-1,1):
        A(Part('head','dark',[Ell((s*.108,.06,.17),(.078,.06,.075),None,Rz(s*.4))],0)); A(Part('head','glow',[Ell((s*.1,.058,.232),(.04,.034,.028))],0))
        A(Part('head','dark',[Ell((s*.036,-.085,.355),(.02,.034,.03))],0))
        A(Part('head','moss',[Cap((s*.17,.12,-.02),(s*.36,.05,-.05),.065,.02)],0,2,.03,12))   # orejas
        # cornamenta
        q=lambda x,y,z:(s*x,y,z)
        A(Part('head','bark',[Cap(q(.1,.27,0),q(.24,.45,-.03),.055,.046),Cap(q(.24,.45,-.03),q(.42,.58,-.02),.046,.038),Cap(q(.42,.58,-.02),q(.5,.8,.02),.038,.018),Cap(q(.24,.45,-.03),q(.2,.68,.05),.036,.014),Cap(q(.42,.58,-.02),q(.64,.62,.05),.03,.012),Cap(q(.46,.68,0),q(.36,.84,.04),.026,.01),Cap(q(.15,.33,0),q(.24,.3,.13),.03,.012)],.02,0,.008,16))
        for t in ((.5,.8,.02),(.2,.68,.05),(.64,.62,.05),(.36,.84,.04)): A(Part('head','glow',[Ell(q(*t),(.026,.034,.026))],0))
        for t in ((.33,.5,.02),(.27,.42,.03),(.47,.63,.02)): A(Part('head','leaf',[Ell(q(t[0],t[1]-.05,t[2]),(.04,.06,.02),None,Rz(s*.5))],0,3))
    # barba de musgo
    A(Part('head','moss',[Cap((x,-.1,.16),(x*1.1,-.22-.06*(1-abs(x)*8),.15),.045,.012) for x in (-.09,-.03,.03,.09)],.03,2,.025,12))
    # ---- brazos ----
    for n,s in (('L',-1),('R',1)):
        A(Part('sh'+n,'bark',[Ell((0,0,0),(.27,.23,.25)),Ell((s*.1,.02,.02),(.2,.2,.2))],.05,1,.045,7))
        A(Part('sh'+n,'gold',[Tor((s*.02,-.11,0),.225,.032,None,Rx(1.5708)@Ry(s*.25))],0))
        for (x,y,z) in ((.1,.2,.08),(.2,.13,-.05),(.02,.22,-.08)): A(Part('sh'+n,'bone',[Cap((s*x,y-.06,z),(s*(x+.07),y+.13,z),.05,.008)],0,4))
        A(Part('up'+n,'bark',[Cap((0,-.05,0),(0,-.38,0),.125,.105)],0,0,.02,9))
        A(Part('fo'+n,'bark',[Cap((0,-.02,0),(0,-.2,.01),.12,.18),Cap((0,-.2,.01),(0,-.44,.01),.185,.15)],.05,1,.04,7))
        A(Part('fo'+n,'gold',[Tor((0,-.4,.01),.15,.035,None,Rx(1.5708))],0))
        A(Part('fo'+n,'moss',[Cap((s*.1*np.cos(a),-.12,.12*np.sin(a)),(s*.17*np.cos(a),-.34-.05*k%.1,.17*np.sin(a)),.05,.012) for k,a in enumerate((-.9,-.2,.5))],.02,2,.03,12))
        A(Part('ha'+n,'bark',[Ell((0,-.07,.02),(.145,.13,.13))],0,0,.02,9))
        for k,x in enumerate((-.1,-.033,.033,.1)): A(Part('ha'+n,'bark',[Cap((x,-.13,.07),(x*1.15,-.23,.1),.043,.036)],0,0,.006,14)); A(Part('ha'+n,'claw',[Cap((x*1.15,-.24,.105),(x*1.1,-.36,.15),.034,.005)],0))
        A(Part('ha'+n,'claw',[Cap((-s*.14,-.08,.08),(-s*.15,-.22,.16),.042,.006)],0))
        # ---- piernas ----
        A(Part('th'+n,'bark',[Cap((0,0,0),(0,-.26,.02),.17,.14)],0,1,.03,8))
        A(Part('sn'+n,'bark',[Cap((0,0,0),(0,-.2,0),.13,.15),Ell((0,-.27,.03),(.17,.09,.2))],.05,0,.03,8))
        A(Part('sn'+n,'gold',[Ell((0,.02,.11),(.085,.1,.06))],0))
        for x in (-.1,0,.1): A(Part('sn'+n,'claw',[Cap((x,-.3,.17),(x*1.1,-.33,.28),.045,.012)],0))
    return P
def bones(q,yaw,tilt=.24):
    g=lambda k,d=0:q.get(k,d); T=Rx(tilt); B={}
    R=T@Ry(yaw); hip=V(0,.68+g('bob'),g('fz')); B['root']=(R@Ry(g('hy')),R@hip)
    def ch(par,name,off,rot): Rp,o=B[par]; B[name]=(Rp@rot,Rp@V(*off)+o)
    ch('root','torso',(0,.02,0),Ry(g('tw'))@Rx(.13+g('lean'))@Rz(g('roll'))); ch('torso','cape',(0,0,0),np.eye(3,dtype=F))
    ch('torso','cape',(0,.62,-.33),Rx(-.1+g('cape'))); Rc,o=B['cape']; B['cape']=(Rc,o-Rc@V(0,.62,-.33))
    ch('torso','head',(0,1.0,.27),Rx(-.02+g('nod'))@Ry(-g('tw')*.7+g('hd')))
    for n,s in (('L',-1),('R',1)):
        a=g('a'+n); ch('torso','sh'+n,(s*.6,.72,.02),Rx(-a*.35)@Rz(s*.12)); ch('torso','up'+n,(s*.66,.66,.02),Rx(-a)@Rz(s*(.2+g('s'+n)))); ch('up'+n,'fo'+n,(0,-.36,0),Rx(-.28-g('e'+n))@Rz(-s*.12)); ch('fo'+n,'ha'+n,(0,-.44,.01),Rx(-.1+g('w'+n)))
        l=g('l'+n); ch('root','th'+n,(s*.24,-.04,0),Rx(-l)@Rz(s*.1)); ch('th'+n,'sn'+n,(0,-.28,.02),Rx(l*.55+g('k'+n))@Rz(-s*.1))
    return B
def texture(MT,PI,LP,N,parts):
    tex=np.zeros(MT.shape,F); em=np.zeros(MT.shape,F); M=MT.copy(); bark=MID['bark']; moss=MID['moss']; glow=MID['glow']
    for i,P in enumerate(parts):
        y=np.where(PI==i)
        if not len(y[0]): continue
        p=LP[y]; m=M[y]; n=N[y]; t=np.zeros(len(p),F); e=np.zeros(len(p),F); pp=p+i*3.1
        b=m==bark
        if b.any():   # vetas verticales + grietas
            v=noise(pp*V(17,3.2,17),1); w=noise(pp*V(34,6,34),2); t=np.where(b,(v-.5)*.34+(w-.5)*.14-.3*(np.abs(v-.5)<.045),t)
            if P.moss==1:
                g=noise(pp*6,3)*.75+noise(pp*15,4)*.35; k=b&(n[:,1]*.8+g>1.0); m=np.where(k,moss,m)
                if P.bone=='torso':
                    d1,d2,_=voro(p*5.2+noise(p*9,11)[:,None]*.7,5); c=b&~k&(d2-d1<.075)&(ln((p-V(0,.5,.3))*V(1,1,.6))<.42); m=np.where(c,glow,m); e=np.where(c,.42+.3*noise(p*9,6),e)
                elif P.bone[:2] in('fo','sh'):
                    d1,d2,_=voro(pp*4.4+noise(pp*9,11)[:,None]*.8,5); c=b&~k&(d2-d1<.055)&(noise(pp*3,8)>.5); m=np.where(c,glow,m); e=np.where(c,.38,e)
        ms=m==moss
        if ms.any(): d1,d2,c=voro(pp*V(15,15,15),9); t=np.where(ms,(c-.5)*.24+(.42-d1)*.42,t)
        bo=m==MID['bone']
        if bo.any(): v=noise(pp*V(20,9,20),1); t=np.where(bo,-.1+(v-.5)*.2-.25*(np.abs(v-.47)<.02),t)
        if P.moss==3: t=t-.22*(np.abs((p-P.pr[0].c)@(P.pr[0].R[:,0] if P.pr[0].R is not None else V(1,0,0)))<.009)+.06
        gm=m==glow
        if gm.any() and P.mat=='glow':
            c=P.pr[0]; r=ln((p-c.c)/c.r); sw=noise(p*26,3); e=np.where(gm,np.where(c.r[0]>.1,np.clip(.98-1.0*np.hypot((p-c.c)[:,0]/c.r[0],(p-c.c)[:,1]/c.r[1])+(sw-.5)*.5,.12,.99),np.where(c.r[1]>.032,.5+.3*n[:,1],.75)),e)
        M[y]=m; tex[y]=t; em[y]=e
    return M,tex,em
MODEL=model(); W,H,PPU,CX,BASE=208,190,63,104,174
def frame(q,yaw,SS=3):
    B=bones(q,yaw); buf=render(MODEL,B,W,H,PPU,CX,BASE,SS); g=[]
    for b,p,r,i in (('torso',(0,.5,.46),.5,.62*(1+q.get('gl',0))),('head',(0,.05,.26),.2,.3)):
        R,o=B[b]; c=R@V(*p)+o; g.append((CX+c[0]*PPU,BASE-c[1]*PPU,c[2],r,i*(1 if (R@V(0,0,1))[2]>-.2 else 0)))
    return Image.fromarray(compose(buf,MODEL,W,H,SS,PPU,texture,g,q.get('flash',0))[0])
if __name__=='__main__':
    import time; t=time.time(); ims=[frame({},y) for y in (0,-1.05,np.pi)]; print(time.time()-t)
    o=Image.new('RGBA',(W*3,H),(110,140,80,255)); [o.alpha_composite(i,(k*W,0)) for k,i in enumerate(ims)]; o.resize((W*9,H*3),0).save('t.png')
