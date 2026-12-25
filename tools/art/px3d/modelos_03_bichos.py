from px3d import *
from modelos_01_blobs import corona
AMB=(255,190,60); PUR=(190,90,255); AZU=(90,190,255); TEAL=(70,255,205)
def patas(M,s,b,mt,L,r=.05,pie=None,sg=1,up=0):   # L: (cadera, rodilla, pie) lado derecho; se refleja; paso alterno
    for i,(h,k,f) in enumerate(L):
        for sd in (-1,1):
            ph=np.pi*((i+(sd>0))%2); lift=max(0,np.sin(s.t+ph))*.13*s.wk; dz=-.13*np.cos(s.t+ph)*s.wk; m=lambda v:(sd*v[0],v[1],v[2]); q=up if i==0 else 0
            H=m(h); K=m((k[0],k[1]+lift*.7+.25*q,k[2]+dz*.5+.1*q)); E=m((f[0]-.05*q,f[1]+lift+.55*q,f[2]+dz+.25*q))
            M.add(b,mt,[Cap(H,K,r*1.15,r)],.0,.008,12); M.add(b,mt,Ell(K,(r*1.25,)*3)); M.add(b,pie or mt,[Cap(K,E,r*.95,r*.2)],.0,.006,12)
def ojitos(M,b,L,mt='ojr',mir=True):
    for x,y,z,r in L:
        for k in ((-1,1) if mir and x else (1,)): M.add(b,mt,Ell((k*x,y,z),(r,r,r*.7)),0,e=.6)
mat('ojr','8a1010 e02828 ff8070 ffe0d0','glow'); mat('ojv','5a28b8 b070ff f0d8ff ffffff','glow'); mat('ojg','1a6ac8 3cb0f8 a0ecff ffffff','glow')
def cuerpo(M,s,h=.42,rear=.35,z=.3): M.bone('b','w',(0,h+.02*s.br+.02*s.s2+.12*s.wind,z*s.hit-.1*s.wind-.1*s.hurt),Rx(-rear*s.wind+.12*s.hit-.15*s.hurt)@Rz(.04*s.st))
# ---- cangrejos ----
def pinza(M,s,k,mt,cl,sz=1.,ab=.35,pal=None):
    g=.25*s.wind+.05*s.br-.3*s.hit*(1); c=M.bone(f'pz{k}','b',(k*.62,.02+.42*s.wind-.12*s.hit,.22+.25*s.hit),Ry(-k*(.35+.75*s.hit))@Rx(-.2*s.wind+.35*s.hit)@Rz(k*(-.15+.1*s.st))*sz)
    M.add('b',mt,[Cap((k*.42,-.02,.12),(k*.62,.0+.4*s.wind-.1*s.hit,.2+.22*s.hit),.075,.07)],0)
    op=ab*(1+1.3*s.wind-.9*s.hit)
    M.add(c,cl,[Ell((k*.06,.15,.02),(.19,.2,.16)),Ell((k*.12,.32,.03),(.17,.2,.14))],.06,.015,8)
    for q,L,ra in ((1,.4,.15),(-1,.34,.12)):   # dedo grande y pulgar
        f=lambda t,q=q,L=L:(k*(.07+q*(.1+.13*np.sin(t*2.9)*1.0+op*.22*t)),.34+t*L,.03+.06*t); M.add(c,cl,chain(f,6,ra,.014),.03,.01,8)
def cangrejo(M,s,mt,vi,L=None):
    cuerpo(M,s,.4,.2,.3); patas(M,s,'b',mt,[((.4,-.08,.2),(.66,.06,.3),(.74,-.38,.38)),((.42,-.08,.02),(.72,.08,.02),(.84,-.38,.02)),((.38,-.08,-.18),(.64,.06,-.3),(.74,-.38,-.4))],.085)
@modelo('kragg')
def f(M,s):
    mat('cang','2e0a14 5e1618 9a2a1c cf4a26 ee7440 ffa66a ffdcae','chitin'); mat('vien','6a2a12 a44c18 dc7c28 f8a848 ffd488','chitin'); cangrejo(M,s,'cang','vien'); M.add('b','cang',[Ell((0,.1,0),(.56,.36,.42)),Ell((-.3,.12,.08),(.28,.2,.28)),Ell((.3,.12,.08),(.28,.2,.28))],.06,.015,8)
    M.add('b','vien',[Ell((0,-.04,.16),(.34,.24,.28))],0); M.add('b','tinta',[Cap((-.14,.03,.43),(0,.07,.445),.016,.016),Cap((0,.07,.445),(.14,.03,.43),.016,.016)]); [M.add('b','vien',Tor((0,-.1-.06*i,.2),.24-.05*i,.018,None,Rx(np.pi/2))) for i in range(2)]
    for k in (-1,1): M.add('b','cang',Cap((k*.17,.28,.2),(k*.18,.4,.26),.07,.09)); M.add('b','tinta',Ell((k*.18,.41,.31),(.085,.1,.07))); M.add('b','blanco',Ell((k*.18-.02,.45,.365),(.03,.035,.02))); pinza(M,s,k,'cang','cang',1.15)
    corona(M,'b',.4,.26,'esme',z=-.03,h=.25)
@modelo('rey_cangrejo')
def f(M,s):
    mat('capa','14302e 24504a 3d7464 62987c 90ba98 c2d8b4 eef2d8','chitin'); mat('coral','3e0e20 6e1a2c a8304a d2586a ec8c8e ffc4b4 fff0dc','chitin'); mat('coralc','d88a96','moss'); cangrejo(M,s,'coral','capa')
    M.add('b','capa',[Ell((0,.12,0),(.62,.26,.42)),Ell((0,.2,-.05),(.42,.24,.32))],.05,.03,8,spots=('coral',6,.3,.45)); M.add('b','coral',Ell((0,-.05,.12),(.42,.2,.3))); M.add('b','colm',Box((0,-.06,.39),(.13,.09,.05),.03)); [M.add('b','colm',Cap((x,.02,.44),(x*1.1,-.14,.47),.035,.006)) for x in (-.13,.13)]
    for k in (-1,1): M.add('b','tinta',Ell((k*.19,.2,.35),(.06,.07,.05))); M.add('b','blanco',Ell((k*.19-.015,.23,.39),(.02,.024,.015))); M.add('b','coralc',[Ell((k*x,y,z),(r,r,r)) for x,y,z,r in ((.5,.32,.0,.14),(.62,.2,.08,.12),(.42,.38,-.12,.12),(.6,.3,-.12,.13),(.7,.12,-.02,.1))],.02,.03,12); pinza(M,s,k,'coral','coral',1.3)
    corona(M,'b',.42,.2,'esme',z=-.02,h=.2)
# ---- escorpiones ----
def escorpion(M,s,mt,hz,gem,tail,ojo):
    cuerpo(M,s,.42,.25,.3); patas(M,s,'b',mt,[((.35,-.05,.12),(.62,.2,.2),(.78,-.4,.28)),((.37,-.05,-.05),(.7,.22,-.08),(.88,-.4,-.12)),((.33,-.05,-.2),(.62,.2,-.35),(.76,-.4,-.5))],.06)
    M.add('b',mt,[Ell((0,.05,.0),(.44,.24,.38)),Ell((0,.0,-.3),(.34,.2,.25))],.05,.02,8,seam=(0,4.5,0)); M.add('b',mt,[Ell((0,.16,.06),(.5,.13,.36))],0,.02,8); M.add('b',hz,Ell((0,-.05,.34),(.1,.17,.07))); ojitos(M,'b',[(.2,.1,.36,.035)],ojo)
    h=s.hit; w=s.wind; q=np.array([0,.08,-.4]); th=2.55+.12*w; sw=.05*s.sn(0)   # cola: sale atrás, sube y se dobla hacia delante
    for i in range(7):
        L=.25-.008*i; d=np.array([sw*i*.5,np.sin(th),np.cos(th)]); d=d/ln(d); e=q+d*L*(1+.25*h); M.add('b',tail,Ell(tuple((q+e)/2),(.14-.01*i,L*.68,.14-.01*i),None,look(d)),0,.01,9); q=e
        th-=(.4+.02*i)*(1+.22*h*(i<4)-.3*h*(i>3)-.15*w)+.03*s.br
    M.add('b',hz,Ell(tuple(q),(.13,.14,.15))); M.add('b',hz,chain(lambda t:tuple(q+np.array([0,-.3*t-.04,.16*np.sin(t*2.7)+.1*h*t])),6,.08,.008),.02)
    for k in (-1,1):
        c=M.bone(f'g{k}','b',(k*.66,.02+.3*w,.28+.2*h),Ry(-k*(.2+.7*h))@Rx(-.5*w+.25*h)@Rz(k*(.12+.05*s.br))); M.add('b',mt,Cap((k*.38,.0,.15),(k*.64,.06+.3*w,.26+.18*h),.07,.06)); M.add(c,mt,Ell((k*.03,.05,0),(.12,.13,.11)))
        M.add(c,hz,Poly([(k*x,y) for x,y in ((-.03,.12),(.06,.32),(.2,.52),(.23,.3),(.22,.02),(.12,-.24),(-.02,-.42),(.0,-.2),(-.06,-.04))],.075,(0,0,.06),None,None,0,-.2,.012,.12))
    corona(M,'b',.26,.24,gem,z=.02,h=.22)
@modelo('sahrak')
def f(M,s): mat('esc','260a10 4c1618 7a2a1e a8432a cf6638 ee9450 ffd092','chitin'); mat('hoz','4a2210 86481a c07c28 e8ac40 fcd672 fff2b4','horn'); escorpion(M,s,'esc','hoz','rubi','esc','brasa')
@modelo('escorp_rey')
def f(M,s): mat('escz','0a1026 142240 1e3e66 2e6490 4a92b8 86c8dc d0f4f4','chitin'); mat('hozz','10203e 1c3a66 2c5e92 4c8cbc 88c4e0 daf4fa','horn'); escorpion(M,s,'escz','hozz','zafi','escz','ojg')
mat('brasa','c8a040 ffe080 fff8d0','glow')
# ---- arañas ----
def arana(M,s,mt,ab=(.46,.44,.48),aby=.3,h=.42,alto=.42,ancho=1.,r=.05,cab=(.26,.23,.25),pata=None,**o):
    cuerpo(M,s,h,.38,.35); pata=pata or mt; q=s.wind+.35*s.hit
    patas(M,s,'b',pata,[((.12,0,.22),(.4*ancho,alto*.7,.5),(.52*ancho,-h,.74)),((.16,0,.12),(.56*ancho,alto*.85,.24),(.8*ancho,-h,.36)),((.16,0,0),(.58*ancho,alto*.85,-.12),(.84*ancho,-h,-.18)),((.12,0,-.1),(.46*ancho,alto*.8,-.4),(.62*ancho,-h,-.66))],r*1.35,None,1,q)
    M.add('b',mt,Ell((0,0,.05),(.2,.16,.24)),0,.01,9); o.setdefault('seam',(0,3.4,.2)); M.add('b',mt,Ell((0,aby,-.38),tuple(1.1*np.array(ab))),0,.012,8,**o); M.add('b',mt,Ell((0,.04,.33),cab),0,.01,9)
    for k in (-1,1): M.add('b',mt,Cap((k*.08,-.04,.48),(k*.1,-.2,.56+.06*s.hit),.05,.012))
@modelo('reina_aracnida')
def f(M,s):
    mat('ara','0e0818 1c0f30 321852 502878 7644a4 a678d0 e0c4f4','chitin'); mat('arap','1a0c20 3a1636 662444 963a52 c06468','chitin'); mat('espir','b040e8 e880ff ffd8ff','glow'); arana(M,s,'ara',(.42,.43,.42),.36,.44,.5,1.05,.05,pata='arap')
    f_=lambda t:(np.cos(t*11)*.17*t,.58+np.sin(t*11)*.17*t,.045-.16*(np.sin(t*11)*.17*t+.1)); M.add('b','espir',chain(f_,18,.022,.02),0,e=.6); M.light('b',(0,.45,.25),.45,.4*(1+s.gl),PUR); [M.add('b','ara',Cap((k*.09,-.02,.5),(k*.16,-.22,.62),.045,.01)) for k in (-1,1)]
    ojitos(M,'b',[(.09,.08,.52,.04),(.17,.12,.46,.025),(.04,.15,.51,.022)],'ojv'); corona(M,'b',.2,.17,'amat',z=.33,h=.2); corona(M,'b',.76,.24,'amat',z=-.4,h=.22)
@modelo('araña_mastil')
def f(M,s):
    mat('hier','141c22 26343c 3e5058 5e747a 8a9c9c c2ccc4','metal'); mat('barril','3a1c14 663420 95522c bc7840 dca464 f4d09a','wood'); arana(M,s,'hier',(.1,.1,.1),.2,.42,.4,1.05,.06,(.17,.15,.17),pata='barril')
    M.add('b','barril',Ell((0,.22,-.38),(.44,.38,.46))); [M.add('b','hier',Tor((0,.22,z),r,.03)) for z,r in ((-.62,.33),(-.38,.44),(-.14,.33))]; M.add('b','barril',[Cap((0,.5,-.4),(.06,.95,-.45),.04,.025),Cap((-.14,.78,-.42),(.22,.82,-.44),.022,.018)]); M.add('b','musg',Ell((.18,.52,-.3),(.14,.07,.14)),0,.03,14); ojitos(M,'b',[(.07,.08,.48,.035),(.03,.0,.5,.025)],'ojverde')
mat('musg','6c9a3a','moss'); mat('ojverde','20a040 60f070 d0ffc8','glow')
@modelo('ix_arana')
def f(M,s):
    mat('obs','0a0a12 181824 2a2a3a 434358 65657e 9494ac d0d0e0','stone'); arana(M,s,'obs',(.42,.36,.42),.24,.42,.42,1.05,.06); [M.add('b','amatc',Cry((x,.4,z),(x*1.7,.4+h,z-.1),r,m=.5)) for x,z,h,r in ((0,-.35,.62,.14),(-.2,-.3,.36,.09),(.2,-.3,.36,.09),(-.14,-.6,.32,.09),(.14,-.6,.32,.09))]; ojitos(M,'b',[(.1,.1,.54,.06),(.05,-.01,.57,.035)],'ojv'); M.light('b',(0,.1,.6),.3,.3*(1+s.gl),PUR)
mat('amatc','2a1a5a 4c34a0 7c62dc ae9cf8 dcd6ff ffffff','crys')
@modelo('arana_vertigo')
def f(M,s):
    mat('hueso','2e2224 564440 846e60 b09882 d2bea2 ece0c6 fffaea','bone'); arana(M,s,'hueso',(.46,.36,.42),.3,.42,.46,1.2,.05,(.34,.3,.28),spots=('sang',4.2,.34,.6)); [M.add('b','hueso',[Cap((k*.4,.5,-.5),(k*.62,.56,-.5),.08,.06),Ell((k*.64,.6,-.5),(.09,.08,.08))],.03) for k in (-1,1)]; ojitos(M,'b',[(.15,.12,.57,.075),(.09,-.03,.61,.055)],'ojr'); M.light('b',(0,.1,.75),.35,.25*(1+s.gl),(255,60,50))
mat('sang','a02820')
@modelo('arana_hilo')
def f(M,s):
    mat('dorad','2a140c 5a3012 8c561a bc8428 e4b044 f8d87c fff4bc','chitin'); mat('hebra','fff0b0','plain'); arana(M,s,'dorad',(.42,.42,.42),.36,.4,.42,1.1,.045,spots=('hebra',5,.16,.5)); [M.add('b','hebra',Tor((0,.36,-.38+z),.455*np.sqrt(1-(z/.5)**2)+.012,.014)) for z in (-.24,-.08,.08,.24)]; [M.add('b','oro',Cap((k*.05,.75,-.45),(k*.12,.95,-.42),.04,.012)) for k in (-1,1)]; M.add('b','dorad',Tor((0,.36,-.42),.42,.025,None,Rx(.3))); ojitos(M,'b',[(.08,.09,.55,.045),(.03,.0,.58,.025)],'ojr')
# ---- escarabajos ----
def escara(M,s,mt,pt,h=.44,rear=.3,capR=(.5,.38,.6),cy=.16,ancho=1.):
    cuerpo(M,s,h,rear,.35); patas(M,s,'b',pt,[((.28,-.05,.3),(.56*ancho,.16,.5),(.68*ancho,-h,.66)),((.34,-.05,.02),(.68*ancho,.18,.05),(.82*ancho,-h,.06)),((.28,-.05,-.28),(.56*ancho,.16,-.42),(.7*ancho,-h,-.6))],.095,None,1,.5*s.wind)
    M.add('b',pt,Ell((0,-.02,0),(.4,.18,.5)),0,.01,8); M.add('b',mt,Ell((0,cy,-.12),tuple(1.1*np.array(capR))),0,.01,7,seam=(.018,0 if mt in('ambar','hielo') else 3.2,.3))
@modelo('escarabajo_ambar')
def f(M,s):
    mat('ambar','4a1c06 823806 bc5e08 e88c14 fdb93c ffe07c fff6cc','crys'); mat('pard','24100c 4c2412 7e421a b06a26 dc983e f8cc78','chitin'); escara(M,s,'ambar','pard'); M.add('b','pard',[Tor((0,.16,-.12),.5,.03,None,Ry(np.pi/2)@Rz(.0))]); [M.add('b','ambar',Cry((x,.38,z),(x*1.5,.38+hh,z-.18),.15,m=.4)) for x,z,hh in ((-.14,-.02,.5),(.2,-.3,.5),(-.15,-.45,.3))]
    M.add('b','pard',[Ell((0,.05,.5),(.26,.22,.2))],0,.01,8); [M.add('b','pard',chain(lambda t,k=k:(k*(.08+.12*np.sin(t*3)),.1+.42*t,.62+.18*np.sin(t*2)),5,.055,.012),.02) for k in (-1,1)]; ojitos(M,'b',[(.15,.1,.64,.04)],'brasa')
@modelo('escarabajo_reloj')
def f(M,s):
    mat('hielo','12305a 1f5490 3a84c8 66b2ea a0daf8 d8f4ff ffffff','crys'); mat('azup','101c3e 1c3466 2e5896 4c86c4 82b8e6 c8e8fa','chitin'); escara(M,s,'hielo','azup'); M.add('b','azup',Ell((0,.1,.26),(.46,.3,.2)),0,.01,8); [M.add('b','hielo',Cry((x,.36,z),(x*1.6,.36+hh,z-.12),r,m=.4)) for x,z,hh,r in ((0,-.1,.62,.15),(.24,-.4,.5,.13),(-.24,-.4,.5,.13),(-.26,-.05,.34,.1),(.26,-.05,.34,.1),(0,-.6,.36,.12))]
    M.add('b','hielo',[Rock((0,.04,.5),(.27,.22,.2),None,3)]); [M.add('b','azup',chain(lambda t,k=k:(k*(.12+.08*np.sin(t*3)),-.08-.18*t,.62+.12*np.sin(t*2)),4,.05,.012),.02) for k in (-1,1)]; [M.add('b','azup',Cap((k*.12,.2,.5),(k*.2,.46,.56),.035,.008)) for k in (-1,1)]; ojitos(M,'b',[(.12,.07,.67,.05)],'ojg'); M.light('b',(0,.07,.75),.3,.35*(1+s.gl),AZU)
def ala_insecto(M,s,b,k,mt,p,am=.5,L=.62,A=.24,base=.5,ny=.2):
    fl=np.sin(s.t*2)*am; c=M.bone(f'al{k}{len(M.P)}',b,p,Rz(k*(base+fl))@Ry(k*ny)); return M.add(c,mt,[Ell((k*L*.62,.0,0),(L*.62,.03,A)),Ell((k*L*.5,-.01,-A*.9),(L*.42,.025,A*.7))],.02)
@modelo('escarabajo_cielo')
def f(M,s):
    mat('cielo','101a4a 1c3282 3258be 5a88ea 98bcff dcecff','chitin'); escara(M,s,'cielo','oro',.44,.3,(.44,.34,.5),.16); M.add('b','oro',[Tor((0,.16,-.12),.42,.026,None,Rx(np.pi/2)),Cap((0,.49,.1),(0,.36,-.52),.03,.03),Cap((-.36,.3,.18),(.36,.3,.18),.03,.03)],.01); M.add('b','oro',Ell((0,.08,.46),(.2,.17,.16))); M.add('b','oro',[Cap((0,.18,.52),(0,.5,.6),.05,.012)]); [M.add('b','oro',chain(lambda t,k=k:(k*(.1+.12*np.sin(t*3)),.12+.3*t,.55),4,.035,.012),.01) for k in (-1,1)]; ojitos(M,'b',[(.12,.1,.58,.035)],'ojg')
    [ala_insecto(M,s,'b',k,'cielo',(k*.3,.36,-.05),.35,.6,.17,.45) for k in (-1,1)]
@modelo('ix_escarabajo')
def f(M,s):
    mat('maya','0c2a30 144a4c 20746a 34a088 66cca4 b0f0c8','chitin'); escara(M,s,'maya','oro',.5,.3,(.46,.36,.5),.16); M.add('b','oro',[Cap((0,.52,.0),(0,.4,-.5),.028,.028),Cap((-.38,.32,.16),(.38,.32,.16),.03,.03)]); M.add('b','solm',Ell((0,.54,-.08),(.1,.05,.1)),0,e=.7); M.add('b','oro',Ell((0,.1,.44),(.2,.17,.16))); ojitos(M,'b',[(.1,.12,.57,.03)],'tinta')
    c=M.bone('sol','b',(0,.86+.03*s.sn(0),.05),Rz(.15*s.sn(0))); M.add(c,'solm',Ell((0,0,0),(.21,.21,.12)),0,e=.62); M.add(c,'oro',Tor((0,0,0),.24,.04)); [M.add(c,'oro',Cap((np.cos(a)*.26,np.sin(a)*.26,0),(np.cos(a)*(.44+.04*(i%2)),np.sin(a)*(.44+.04*(i%2)),0),.055,.008)) for i in range(10) for a in (i/10*TAU,)]; M.light(c,(0,0,.2),.7,.35*(1+s.gl),AMB)
mat('solm','d88a10 ffc030 ffe878 fffde0','glow')
