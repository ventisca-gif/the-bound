from comun import *
from modelos_07_gente import capa as _c, arma
from modelos_02_golems import golem,dedos,ojos as ojosg
from modelos_05_alados import cara,pelo,membrana
mat('hielo','12305a 1f5490 3a84c8 66b2ea a0daf8 d8f4ff ffffff','crys'); mat('mader2','2a180e 4c2e1a 74492a 9c6c42 c89868','wood')
# ---- muñecos de nieve ----
def nieve(M,s,mt,boton,ojm,nar,bra,som,cinta,bufanda,esp,ref=1.):
    sq=.05*s.br+.1*abs(s.st)*s.wk+.12*s.wind-.12*s.hit; M.bone('b','w',(0,.1*max(0,s.st)*s.wk+.1*s.wind*(s.i==3),.35*s.hit-.1*s.wind-.1*s.hurt),Rx(-.15*s.wind+.25*s.hit-.15*s.hurt)@Rz(.09*s.st)); M.add('b',mt,Ell((0,.36,0),(.46*(1+sq*.4),.38*(1-sq*.4),.43*(1+sq*.4))),0,.012,9); [M.add('b',boton,Ell((0,y,z),(.045,.045,.035))) for y,z in ((.5,.4),(.32,.43))]
    M.bone('hd','b',(0,.7*(1-sq*.4),.02),Rx(.15*s.hit)@Rz(.05*s.sn(0))); M.add('hd',mt,Ell((0,.12,0),(.28,.26,.26)),0,.01,9); ojos(M,'hd',[(.1,.16,.23,.035,.042)],ojm,.75); M.add('hd',nar,Cap((0,.1,.22),(0,.07,.48),.045,.008)); M.add('hd','tinta',[Ell((np.sin(a)*.13,.03-.035*np.cos(a*2),.235-.05*abs(a)),(.015,.015,.015)) for a in np.linspace(-.8,.8,5)])
    if som: M.add('hd',som,[Cone((0,.3,0),(0,.33,0),.36,.36),Cone((0,.3,-.01),(0,.68,-.03),.2,.23)]); M.add('hd',cinta,Tor((0,.38,0),.205,.045,None,Rx(np.pi/2))); M.add('hd','oro',Box((0,.38,.22),(.045,.05,.03),.01))
    if bufanda: M.add('b',bufanda,[Tor((0,.68,0),.23,.075,None,Rx(np.pi/2)),Cap((.14,.64,.24),(.2,.3,.4),.075,.07)],.02,.015,12)
    for k in (-1,1):
        a=.35+1.3*s.wind-.1*s.hit+.12*s.sn(k); d=V(k*np.cos(a),np.sin(a),.15+1.1*s.hit); d=d/ln(d); o=V(k*.38,.48,0); e=o+d*.42; M.add('b',bra,[Cap(tuple(o),tuple(e),.05,.035)]+[Cap(tuple(e),tuple(e+(d+V(k*x,y,z))*.14*1.),.032,.008) for x,y,z in ((0,.9,0),(.4,.1,.5),(0,-.6,.1))],0,.008,12)
    if esp: [M.add('w','hielo',Cry((np.sin(a)*.4,.0,np.cos(a)*.36),(np.sin(a)*(.6+.1*(i%2)),.3*ref+.14*(i%3)*ref,np.cos(a)*(.52+.1*(i%2))),.08)) for i,a in enumerate(np.linspace(0,TAU,13)[:-1]) if abs(np.sin(a))>.25 or np.cos(a)<0]
@modelo('muneco_nieve')
def f(M,s): mat('niev','3c4a80 6072ae 8ca2d4 b8ccec deeafa ffffff','plain'); mat('copa','15131f 28243a 403a58 625a7c 9088aa','cloth'); mat('buf','4a0c24 7a183a b03050 d85c6c f4989c','cloth'); nieve(M,s,'niev','tinta','oja','picoo','hielo','copa','rubi','buf',True)
@modelo('muneco_oscuro')
def f(M,s): mat('nosc','0c0e1c 181c30 282e48 3e4664 5c6684 8a94ae','plain'); mat('copo','0a0c18 161a2c 262c44 3c4460 5c6684','cloth'); nieve(M,s,'nosc','tinta','ojg','hielo','hielo','copo','ojg','',True,1.5); M.light('hd',(0,.15,.35),.4,.35*(1+s.gl),AZU)
mat('picoo','4a2410 80481a b8781e e8ac34 fcd864 fff4b8','horn')
@modelo('rey_invierno')
def f(M,s):
    mat('niev','3c4a80 6072ae 8ca2d4 b8ccec deeafa ffffff','plain'); mat('capr','0e1430 1a2654 2c3e80 4a62ac 7c94d0','cloth'); mat('piel_','8a7c70 c0b0a0 e8dccc fffaf0','fur'); nieve(M,s,'niev','capr','tinta','picoo','mader2','','oro','',False)
    M.add('hd','capr',[Cone((0,.27,0),(0,.3,0),.34,.34),Cone((0,.27,0),(0,.42,0),.22,.22)]); corona(M,'hd',.45,.23,'zafi',h=.18); M.add('b','capr',Tor((0,.68,0),.24,.08,None,Rx(np.pi/2)),0,.01,9); M.add('b','piel_',[Tor((0,.62,-.02),.35,.1,None,Rx(np.pi/2+.1))],0,.05,13)
    M.add('b','capr',[Cone((0,-.0,-.14),(0,.62,-.06),.6,.32,None,.03,7,s.t*0)],0,.01,8,front=('niev',lambda p:p[:,1]>9)); P=M.P[-1]; P.pr[0].c=V(0,0,0)
    # abre la capa por delante
    o=P.pr[0]; d0=o.d; o.d=lambda p:np.maximum(d0(p),(p[...,2]+.02+np.abs(p[...,0])*-.55)*.8); M.add('b','piel_',[Cap((np.sin(a)*.6,.02,-.14+np.cos(a)*.6),(np.sin(a+.32)*.6,.02,-.14+np.cos(a+.32)*.6),.08,.08) for a in np.arange(1.25,4.9,.32)],.02,.05,13)
    a=.5*s.wind-.75*s.hit; c=M.bone('ba','b',(.62,.6+.15*s.wind,.12+.3*s.hit),Rx(-a)@Rz(-.05)); M.add(c,'mader2',Cap((0,-.62,0),(0,.55,0),.03,.03),0,.01,12); M.add(c,'hielo',[Cap((0,.78,0),(np.cos(q)*.26,.78+np.sin(q)*.26,0),.032,.02) for q in np.arange(0,TAU,TAU/6)]+[Cap((np.cos(q)*.17,.78+np.sin(q)*.17,0),(np.cos(q+g)*.26,.78+np.sin(q+g)*.26,0),.02,.014) for q in np.arange(0,TAU,TAU/6) for g in (-.42,.42)]); M.light(c,(0,.78,.1),.7,.3+.7*s.gl,AZU)
# ---- fantasmas encapuchados ----
def espectro(M,s,mt,ojm,col,h=.35,jir=9,cad=None,osc='tinta',L=.8,w=.36,ab=False):
    M.bone('b','w',(0,h+.05*s.sn(0)+.1*s.wind,.55*s.hit-.12*s.wind-.1*s.hurt),Rx(-.2*s.wind+.35*s.hit-.2*s.hurt)@Rz(.04*s.sn(0))); M.add('b',mt,[Cone((0,.0,0),(0,.62,0),w,.2,None,.03,6,s.t),Ell((0,.6,0),(.27,.17,.2))],.06,.015,9)
    for i in range(jir): a=i/jir*TAU; r=w*.93; M.add('b',mt,chain(lambda t,a=a,i=i:(np.sin(a)*(r+.09*t+.05*np.sin(t*4+s.t+i)),.04-(.26+.12*(i%3))*t,np.cos(a)*(r*.92+.05*t)-.12*t*s.hit),4,.085,.012),.02)
    M.bone('hd','b',(0,.72,.03),Rx(.05-.15*s.wind+.2*s.hit)@Ry(.06*s.sn(0))*1.12); M.add('hd',mt,[Ell((0,.1,-.03),(.245,.25,.235)),Cap((0,.28,-.05),(0,.4,-.16),.1,.02)],.07,.012,9); M.add('hd',osc,Ell((0,.075,.1),(.165,.18,.13))); ojosg(M,'hd',.085,.065,.215,ojm,(.036,.028,.022),.3,False); M.light('hd',(0,.08,.34),.4,.4*(1+s.gl),col)
    for k in (-1,1):
        a=.15+1.5*s.wind+.55*s.hit; o=V(k*.24,.58,0); e=o+V(k*(.2-.08*s.hit),-.16+.42*np.sin(a-.15),.2+.3*s.hit); M.add('b',mt,[Cap(tuple(o),tuple(e),.095,.12)],0,.015,9); [M.add('b','garra' if not ab else ab,Cap(tuple(e),tuple(e+V(k*x,-.1+.1*s.wind,.13)),.035,.008)) for x in (-.07,0,.07)]
@modelo('espectro_arena')
def f(M,s):
    mat('aren','4a2c10 7c5220 b0803a d8ae5c f2d48c fff2c4','cloth'); espectro(M,s,'aren','oja',AMB,.36,9); [M.add('b','aren',chain(lambda t,q=q:(np.cos(t*3.4+q+s.t)*(.5+.08*t),.05+.2*np.sin(q*2)+.2*t,np.sin(t*3.4+q+s.t)*(.45+.08*t)),8,.05,.01),.01,.02,14) for q in (0,2.1,4.2)]
@modelo('espectro_niebla')
def f(M,s): mat('nieb','16202e 283a50 42597a 6880a2 9cb2cc d4e2ee','cloth'); espectro(M,s,'nieb','ojg',AZU,.4,10,ab='nieb'); [M.add('b','nieb',chain(lambda t,q=q:(np.sign(np.cos(q))*(.32+.3*t+.04*np.sin(t*5+s.t+q)),.55-.2*np.sin(q)+.14*np.sin(t*4+s.t+q),-.1-.1*t),5,.05,.01)) for q in (.3,1.2,2.2,3.4)]
@modelo('sombra_tejida')
def f(M,s):
    mat('teji','0c0a16 1a1628 2c2642 443c62 665c8a 9c92bc','cloth'); mat('hilo','5a4c86 9080c0 ccc0f0','plain'); espectro(M,s,'teji','ojv',PUR,.32,11,w=.42); [M.add('b','hilo',Cap((np.sin(a)*.47,.05,np.cos(a)*.45),(np.sin(a+.5)*.27,.56,np.cos(a+.5)*.235),.012,.012)) for a in np.linspace(0,TAU,9)[:-1]]; [M.add('b','hilo',Cap((np.sin(a)*.47,.05,np.cos(a)*.45),(np.sin(a-.5)*.27,.56,np.cos(a-.5)*.235),.012,.012)) for a in np.linspace(0,TAU,9)[:-1]]
def fuego(M,s,b,mt,c=(0,0,0),r=.3,H=.6,n=7,e=.45,par=1): 
    for i in range(n): a=i/n*TAU; q=np.sin(s.t+i*2.1); M.add(b,mt,chain(lambda t:(c[0]+np.sin(a)*r*(1-.75*t)+.09*np.sin(t*4+s.t+i)*t,c[1]+H*(.8+.2*q)*t,c[2]+np.cos(a)*r*(1-.75*t)),4,r*.42,.015),.02,e=e)
@modelo('ix_alma')
def f(M,s):
    mat('alma','3a1478 6a30c0 a068f0 d4a8ff f8ecff','glow'); M.bone('b','w',(0,.62+.06*s.sn(0)+.1*s.wind,.5*s.hit-.1*s.wind),Rx(.3*s.hit-.2*s.wind)@Rz(.05*s.sn(1))); M.bone('hd','b',(0,.12,.05),I3*1.1); M.add('hd','colm',[Ell((0,.06,0),(.22,.21,.2)),Box((0,-.1,.06),(.12,.07,.09),.03)],.06); [M.add('hd','tinta',Ell((k*.085,.05,.17),(.055,.065,.05))) for k in (-1,1)]; ojos(M,'hd',[(.085,.05,.215,.02)],'ojv',.9); M.add('hd','tinta',[Ell((0,-.03,.2),(.02,.028,.02))]+[Cap((x,-.09,.16),(x,-.15,.155),.009,.009) for x in (-.06,-.02,.02,.06)])
    fuego(M,s,'b','alma',(0,.18,-.08),.24,.62,8,.38); M.add('b','alma',Ell((0,.16,-.12),(.26,.26,.2)),0,e=.3); M.add('b','oro',Tor((0,-.13,.02),.21,.05,None,Rx(np.pi/2))); [M.add('b','rubi',Ell((np.sin(a)*.21,-.13,.02+np.cos(a)*.21+.04),(.03,.03,.02))) for a in (-.9,0,.9)]
    for i,k in enumerate((-1,1,-1,1)): z=.1 if i<2 else -.12; M.add('b','alma',chain(lambda t:(k*(.12+.55*np.sin(t*1.9)),-.16-.42*t+.5*t*t+(.4*s.wind+.05*s.sn(i))*t,z+.12*np.sin(t*5+s.t+i)+.55*s.hit*t),8,.075,.015),.01,e=.34)
    M.add('b','alma',Cry((0,-.12,0),(0,-.5,0),.13),0,e=.35); M.light('b',(0,.1,.4),.6,.3*(1+s.gl),PUR)
@modelo('eco_nihil')
def f(M,s):
    mat('nihi','14081e 2a1040 4c1c74 8034b8 c068f0','glow'); mat('ojr2','e070d0 ffb0f0 fff0ff','glow'); M.bone('b','w',(0,.5+.06*s.sn(0)+.12*s.wind,.6*s.hit-.15*s.wind),Rx(.35*s.hit-.2*s.wind)); M.add('b','nihi',Ell((0,0,.06),(.35,.33,.33)),0,.03,8,e=.0); fuego(M,s,'b','nihi',(0,-.02,-.2),.36,.62,9,.42); [M.add('b','ojr2',Ell((k*.12,.0,.37),(.045,.085,.05)),0,e=.85) for k in (-1,1)]
    M.add('b','nihi',chain(lambda t:(.24*np.sin(t*5.5+s.t)*(.3+t),.3+1.15*t,-.12),12,.13,.02),.02,e=.36); [M.add('b','nihi',Cap((x,-.26,z),(x*1.1,-.46-.06*i,z),.07,.01),0,e=.4) for i,(x,z) in enumerate(((-.2,.08),(0,.15),(.18,.02)))]; [M.add('b','amat',Dia((np.cos(a+s.t*.0+.12*s.sn(i))*.6,.12+.18*np.sin(i*2.3)+.05*s.sn(i),np.sin(a)*.5),(.06,.14,.05))) for i,a in enumerate(np.linspace(0,TAU,6)[:-1])]; M.light('b',(0,0,.45),.6,.3*(1+s.gl),PUR)
# ---- orbes y ojos ----
def flota(M,s,h=.8): return M.bone('b','w',(0,h+.05*s.sn(0)+.08*s.wind,.55*s.hit-.14*s.wind-.1*s.hurt),Rx(-.2*s.wind+.2*s.hit)@Ry(.12*s.sn(0)))
@modelo('diana_celeste')
def f(M,s):
    flota(M,s,.85); mat('irisa','0c2a70 1a62c8 40b0f8 a8ecff ffffff','orb'); r=M.bone('ar','b',(0,0,0),Rz((s.u*TAU/4)*(1 if s.a in('walk','atk') else .15))); M.add(r,'oro',Tor((0,0,0),.42,.055)); M.add(r,'oro',Tor((0,0,0),.24,.035)); [M.add(r,'oro',[Cap((np.cos(a)*.24,np.sin(a)*.24,0),(np.cos(a)*.42,np.sin(a)*.42,0),.03,.03),Cry((np.cos(a)*.44,np.sin(a)*.44,0),(np.cos(a)*.84,np.sin(a)*.84,0),.12,m=.25,flat=.6)]) for a in np.arange(0,TAU,TAU/4)]; [M.add(r,'zafi',Dia((np.cos(a)*.42,np.sin(a)*.42,.05),(.05,.05,.04))) for a in np.arange(.785,TAU,TAU/4)]
    M.add('b','blanco',Ell((0,0,0),(.21,.21,.2))); M.add('b','irisa',Ell((0,0,.1),(.145,.145,.13))); M.add('b','tinta',Ell((0,0,.2),(.05,.07,.045))); M.add('b','blanco',Ell((-.05,.06,.23),(.025,.025,.015))); M.light('b',(0,0,.35),.6,.35*(1+s.gl),AZU)
def globo(M,s,mt,iris,rend,R=.36): M.add('b',mt,Ell((0,0,0),(R,R,R*.95))); M.add('b',iris,Ell((0,0,R*.62),(R*.66,R*.66,R*.46)),0); M.add('b','tinta',Ell((0,0,R*1.02),(R*(.11-.04*s.wind+.12*s.hit),R*.42,R*.14))); M.add('b',rend,Ell((0,0,R*1.1),(R*.035,R*.3,R*.09)),0,e=.9); M.add('b',mt,Tor((0,0,R*.66),R*.68,R*.07)); M.add('b','blanco',Ell((-R*.3,R*.35,R*.88),(R*.1,R*.1,R*.06)))
@modelo('ojo_vacio')
def f(M,s):
    mat('vacp','1a0c30 34185c 5a2c94 8a4cd0 c08cf4 ecd4ff','wet'); mat('irisv','3a0c78 7a2ce0 c070ff f4d0ff ffffff','orb'); flota(M,s,.75); globo(M,s,'vacp','irisv','ojr2',.42); [M.add('b',m,Ell((0,k*.12,.05),(.43,.36,.4),None,Rx(-k*(.75-.3*s.wind+.35*s.hit))),0,0) for k,m in ()]
    for i in range(12): a=i/12*TAU+s.u*TAU/12*(s.a!='hurt'); q=1+.18*s.wind+.1*s.sn(i); c=V(np.cos(a)*.6*q,np.sin(a)*.56*q,-.08+.12*np.sin(i*2)); t=V(-np.sin(a),np.cos(a),0); M.add('b','amatz',Cry(tuple(c-t*(.1+.05*(i%3))),tuple(c+t*(.1+.06*(i%3))),.045+.012*(i%2),m=.45,flat=.6))
    M.light('b',(0,0,.6),.5,.35*(1+s.gl),PUR)
mat('amatz','2a0c50 5a20a0 9048e0 c894ff f4e0ff','crys')
@modelo('eco_peldano')
def f(M,s):
    mat('vacp','1a0c30 34185c 5a2c94 8a4cd0 c08cf4 ecd4ff','wet'); mat('parp','14081e 2c1448 4c2478 7440ac a878dc e0c4f8','wet'); mat('irisp','1c0838 3c1470 6a30b0 b080f0 fff0ff','orb'); flota(M,s,.7); ab=.5-.25*s.wind+.25*s.hit; M.add('b','parp',Ell((0,0,-.04),(.54,.38,.3))); M.add('b','tinta',Ell((0,0,.06),(.44,.25,.24))); M.add('b','irisp',Ell((0,0,.12),(.3,.22,.22))); M.add('b','ojr2',Ell((0,0,.31),(.04,.16,.04)),0,e=.85)
    [M.add('b','parp',chain(lambda t:(.56*np.cos(np.pi*t),k*(.02+(.17+.1*ab)*np.sin(np.pi*t)),.1+.24*np.sin(np.pi*t)),9,.07,.07,rf=lambda t:.035+.06*np.sin(np.pi*t)),.02) for k in (-1,1)]; [M.add('b','parp',Cap((k*.48,0,.04),(k*.76,.03,-.03),.09,.01)) for k in (-1,1)]
    for i in range(12): a=i/12*TAU+.15*s.sn(i); M.add('b','amatz',Cry((np.cos(a)*.52,np.sin(a)*.36,-.05),(np.cos(a+.3)*(.74+.05*s.sn(i)),np.sin(a+.3)*(.54+.05*s.sn(i)),-.05),.07,flat=.5))
    M.light('b',(0,0,.5),.4,.35*(1+s.gl),PUR)
mat('ojr2','e070d0 ffb0f0 fff0ff','glow')
@modelo('ix_espiritu')
def f(M,s):
    mat('orbo','0c0618 1c0e34 341a58 5a3088 9060c4 d8b0f8','wet'); mat('coro','a82c10 f07020 ffb840 ffec90 fffff0','glow'); flota(M,s,.8); r=M.bone('ar','b',(0,0,0),Rz(s.u*TAU/12*(s.a!='hurt'))); [M.add(r,'coro',Cry((np.cos(a)*.34,np.sin(a)*.34,-.05),(np.cos(a)*(.82 if i%2 else .62),np.sin(a)*(.82 if i%2 else .62),-.05),.075,m=.12,flat=.6),0,e=.34+.2*(i%2)) for i,a in enumerate(np.linspace(0,TAU,13)[:-1])]; M.add(r,'amat',Tor((0,0,.02),.37,.05)); M.add('b','orbo',Ell((0,0,0),(.35,.35,.33))); M.add('b','ojv',Ell((0,0,.31),(.05,.12,.05)),0,e=.85); [M.add('b','ojv',Ell((np.cos(a)*.22,np.sin(a)*.22,.25),(.018,)*3),0,e=.8) for a in np.linspace(.4,TAU+.4,7)[:-1]]; M.light('b',(0,0,.5),.7,.35*(1+s.gl),(255,170,80))
@modelo('escarabajo_sagrado')
def f(M,s):
    mat('vfue','4a10a0 8a30e8 c070ff f0c8ff ffffff','glow'); mat('vidr','1a0638 4a14a0 9a40f0 e0a0ff ffffff','orb'); flota(M,s,.85); M.add('b','vidr',Ell((0,0,0),(.29,.31,.16))); M.add('b','oro',Tor((0,0,.02),.32,.06)); [M.add('b','oro',Cry((0,k*.32,.02),(0,k*.58,.02),.13,m=.2,flat=.5)) for k in (-1,1)]; [M.add('b','oro',Ell((k*.34,0,.04),(.06,.08,.06))) for k in (-1,1)]
    fuego(M,s,'b','vfue',(0,.34,-.02),.16,.5,5,.42); M.add('b','vfue',Cry((0,-.5,0),(0,-.86+.04*s.sn(0),0),.1),0,e=.4); [M.add('b','vfue',chain(lambda t:(k*(.36+.13*np.sin(t*3)),-.16+.52*t,-.04+.03*np.sin(t*4+s.t)),5,.085,.012),.01,e=.4) for k in (-1,1)]; M.add('b','vfue',chain(lambda t:(.05*np.sin(t*9+s.t),-.2+.4*t,.155-.02*abs(t-.5)),6,.035,.012),0,e=.75); M.light('b',(0,0,.35),.6,.4*(1+s.gl),PUR); [M.add('b','vfue',Dia((np.cos(i*2.1)*.55,.12*np.sin(s.t+i)+.45*np.sin(i*2.1),.05),(.03,.045,.03)),0,e=.5) for i in range(5)]
@modelo('senor_elemental')
def f(M,s):
    mat('tierra','221610 3a281c 57402c 775a3c 987a52 b99c70 dcc79c','stone'); mat('ambg','c86a0a f59a1c ffc84c ffee9c ffffe8','glow'); mat('eagu','0c3a7a 1c78d0 58b8f8 b0ecff ffffff','crys'); mat('efue','a81c08 f05010 ff9c28 ffe070 ffffe0','crys'); mat('ehoj','0c4a14 24902c 60cc4c b4f088 f4ffd8','crys'); flota(M,s,.95); M.add('b','tierra',[Rock((0,0,0),(.34,.36,.26),None,4),Rock((0,-.26,.02),(.2,.2,.18),None,6)],.03,.01); M.add('b','ambg',Dia((0,.02,.27),(.12,.17,.08)),0,e=.6); M.add('b','oro',Poly([(0,-.23),(.17,0),(0,.23),(-.17,0)],.03,(0,.02,.25))); ojosg(M,'b',.2,.13,.235,'ambg',(.045,.022,.03),.3)
    [M.add('b','oro',chain(lambda t:(k*(.24+.42*np.sin(t*1.6)),.2+.06*np.sin(t*3)+.42*t**2.2,.0),6,.085,.015),.01) for k in (-1,1)]; q=1+.25*s.wind-.1*s.hit; gota=lambda p,mt,col:(M.add('b',mt,[Ell(p,(.175,.175,.14)),Cap((p[0],p[1]+.05,p[2]),(p[0],p[1]+.37,p[2]),.14,.01)],.04),M.light('b',(p[0],p[1],p[2]+.15),.4,.35*(1+s.gl),col)); z=.65*s.hit
    gota((0,.62*q+.03*s.sn(1),.02+z),'eagu',AZU); gota((-.72*q,-.02+.03*s.sn(2.5)+.3*s.wind,.05+z),'ehoj',VER); gota((.72*q,-.02+.03*s.sn(4)+.3*s.wind,.05+z),'efue',(255,130,40))
    for k in (-1,1): M.add('b','tierra',[Rock((k*.5,-.52+.04*s.sn(k),.06+.5*s.hit),(.17,.2,.14),None,8+k)],0,.01)
    M.add('b','tierra',Rock((0,-.72+.04*s.sn(2),0),(.2,.24,.17),None,12),0,.01)
# ---- viento ----
def torbellino(M,s,mt,osc,ojm,H=1.2,R=.6,n=7,col=AZU):
    M.bone('b','w',(0,0,.5*s.hit-.12*s.wind),Rx(.12*s.hit-.12*s.wind)@Rz(.05*s.sn(0))); c=lambda y:(.09*np.sin(y*4-s.t)*(1-.4*y/H),.08+y,.06*np.cos(y*4-s.t)); w=lambda t:R*(.13+.87*t**1.25)*(1+.12*s.wind-.06*s.hit)
    for i in range(n):
        t=i/(n-1); x,y,z=c(H*t*.86); r=w(t); tl=.16*np.sin(s.t+i*1.1); M.add('b',mt,[Tor((x,y,z),r*.86,r*.2+.03,None,Rx(np.pi/2+.1+tl*.5)@Ry(tl*.4))],0,.02,8); M.add('b',osc,Ell((x,y,z),(r*.85,.07+.05*t,r*.85)))
    for i in range(5): q=i*1.3+s.u*TAU; yy=H*(.12+.2*i); r0=w(yy/H)*1.25+.06; M.add('b',mt,chain(lambda t:(np.cos(q+t*1.9)*r0*(1+.12*t),yy+.12+.07*t,np.sin(q+t*1.9)*r0*(1+.12*t)),6,.04,.008,rf=lambda t:.008+.038*np.sin(t*np.pi)),0)
    return c,w
@modelo('tifon')
def f(M,s):
    mat('vien2','34466e 566e9c 84a0c8 b4cce6 dceaf8 ffffff','cloud'); mat('vosc','101c38 1c3058 2e4c80 4a6ea4','cloud'); mat('ojbl','a0e0ff e8faff ffffff','glow'); c,w=torbellino(M,s,'vien2','vosc','ojbl',1.25,.72,7); y=.86; M.add('b','vosc',Ell((0,y,.34),(.42,.17,.22)),.0); ojosg(M,'b',y+.02,.17,.55,'ojbl',(.1,.042,.035),.35,False); M.light('b',(0,y,.75),.5,.3*(1+s.gl),AZU)
    for i in range(7): a=i/7*TAU+.2; q=.72+.1*(i%2); M.add('b','vien2',[Ell((np.cos(a+.2*j)*q,.1+.03*np.sin(s.t+i+j)+(.05 if j==1 else 0),np.sin(a+.2*j)*q*.8),(.13-.03*abs(j-1),)*3) for j in range(3)],.03,.01)
@modelo('elemental_viento')
def f(M,s):
    mat('vien3','1c4c70 3480a4 64b4cc a4dce4 dcf8f8 ffffff','cloud'); mat('vosc3','0c2440 164468 2a6c94 4c9cc0','cloud'); mat('ojbl','a0e0ff e8faff ffffff','glow'); c,w=torbellino(M,s,'vien3','vosc3','ojbl',1.0,.46,6); M.add('b','vosc3',Ell((0,.66,.2),(.33,.24,.24))); M.add('b','ojbl',Ell((0,.67,.42),(.16,.12,.05)),0,e=.75); M.add('b','tinta',Ell((0,.67,.47),(.045,.08,.025))); M.light('b',(0,.67,.6),.4,.3*(1+s.gl),AZU)
# ---- jefes de la torre ----
def capas_fant(M,b,mt,s,L,w,k,p,borde=None): c=M.bone(f'cf{len(M.P)}',b,p,Rx(.15+.25*s.wk+.3*s.hit+.06*np.sin(s.t+k))@Rz(k*(.35+.05*s.sn(k)))); pts=[(-w*.5,0),(w*.5,0),(w*.95,-L*.7),(w*.8,-L*.95),(w*.5,-L*.8),(w*.25,-L*1.05),(-w*.1,-L*.84),(-w*.4,-L*1.),(-w*.6,-L*.7)]; M.add(c,mt,Poly(pts,.02,None or (0,0,0),None,None,.25,0,.01),0,.015,7); borde and M.add(c,borde,[Cap((-w*.5,0,0),(-w*.6,-L*.7,.06),.022,.018),Cap((w*.5,0,.0),(w*.95,-L*.7,.2),.022,.018)])
@modelo('arquitecto_torre',sc=1.02)
def f(M,s):
    T=dict(w=1.,sx=.72,hy=1.0,hz=0,hip=.34,arm=.72,fs=1.15,sp=.42,lx=.24,hs=1.15); golem(M,s,T); mat('silla','1e1c26 35323f 52505e 75737f 9d9ba4 c8c6ca efedec','brick'); mat('silal','2a2833 4a4754 6e6c78 9896a0 c4c2c8 eeecec','stone'); mat('estan','280c50 45208a 6a3cc0 9268e4 b898fa','cloth'); mat('luzv','f0a020 ffd860 fff8c8','glow')
    M.add('torso','silla',Ell((0,.44,0),(.72,.52,.62)),0,.006,9); M.add('torso','silal',Tor((0,.62,0),.655,.03,None,Rx(np.pi/2))); alm=lambda b,y,r,n,h=.09,q=.085: ([M.add(b,'silal',Cone((0,y-.08,0),(0,y,0),r*1.02,r*1.05))],[M.add(b,'silal',Box((np.sin(a)*r*.92,y+h*.6,np.cos(a)*r*.92),(q,h*.8,.055),.015,None,Ry(a))) for a in np.linspace(0,TAU,n+1)[:-1]]); alm('torso',.92,.42,10)
    c=M.bone('es','torso',(0,.72,.66),Rx(-.03)); M.add(c,'estan',Poly([(-.2,.02),(.2,.02),(.2,-.52),(0,-.68),(-.2,-.52)],.018,(0,0,.02),None,None,-.3,.0),0,.004,8); M.add(c,'oro',[Cap((-.24,.03,.03),(.24,.03,.03),.028,.028),Cap((-.2,.0,.03),(-.2,-.52,.03),.016,.016),Cap((.2,0,.03),(.2,-.52,.03),.016,.016),Cap((-.2,-.52,.03),(0,-.68,.04),.016,.016),Cap((.2,-.52,.03),(0,-.68,.04),.016,.016)]); M.add(c,'oro',[Box((0,-.3,.045),(.055,.1,.02),.008),Box((0,-.42,.045),(.09,.025,.02),.008)]+[Box((x,-.17,.045),(.022,.035,.02),.005) for x in (-.06,0,.06)])
    M.bone('hd','head',(0,.0,0),I3); M.add('hd','silla',Cone((0,-.02,0),(0,.3,0),.29,.27),0,.004,9); alm('hd',.36,.28,8,.08,.065); [M.add('hd','luzv',Ell((k*.11,.13,.27),(.05,.035,.03)),0,e=.75) for k in (-1,1)]; M.light('hd',(0,.13,.4),.35,.35*(1+s.gl),AMB); [M.add('torso','luzv',Box((x,.1,np.sqrt(max(.01,.6**2-x*x))*.83),(.05,.045,.04),.01),0,e=.6) for x in (-.22,-.07,.07,.22)]
    fl=lambda t:(.42*t,.0+.03*np.sin(t*7-s.t*2)); M.add('hd','oro',Cap((0,.36,0),(0,.98,0),.022,.018)); M.add('hd','oro',Ell((0,1.0,0),(.035,.035,.035))); M.add('hd','estan',[Cap((x0,.86+.035*np.sin(x0*12-s.t*2)-.08*q,0),(x0+.1,.86+.035*np.sin((x0+.1)*12-s.t*2)-.08*q*(1-.0),0),.05,.05) for x0 in (.04,.14,.24,.34) for q in (0,1)],.02)
    for n,k in (('L',-1),('R',1)):
        M.add('sh'+n,'silla',Ell((k*.02,-.05,0),(.24,.24,.24))); alm('sh'+n,.2,.2,7,.07,.05); M.add('up'+n,'silal',Cap((0,-.05,0),(0,-.25,0),.12,.11)); M.add('fo'+n,'silla',Ell((0,-.12,0),(.22,.24,.22))); M.add('fo'+n,'estan',Tor((0,-.12,0),.205,.055,None,Rx(np.pi/2))); M.add('fo'+n,'oro',[Tor((0,-.04,0),.205,.02,None,Rx(np.pi/2)),Tor((0,-.2,0),.2,.02,None,Rx(np.pi/2))]); M.add('ha'+n,'silal',Ell((0,-.02,.0),(.15,.12,.14))); dedos(M,'ha'+n,'silal',k,1.2,None,3); M.add('th'+n,'silal',Cap((0,0,0),(0,-.2,0),.13,.13)); M.add('sn'+n,'silla',Ell((0,-.18,.04),(.23,.2,.27)))
@modelo('monarca_vacio',sc=1.02)
def f(M,s):
    T=dict(w=1.,sx=.7,hy=.92,hz=.04,hip=.5,arm=.75,fs=1.2,sp=.45,lx=.22,hs=1.1); golem(M,s,T); mat('obsi','08060e 14101e 241c34 3a3050 5a4c78 8a7cac c8bce0','wet'); mat('capm','12061e 260c3e 44146c 6c28a4 9c50d4 d098f4','cloth'); mat('port','1a0430 6a18a0 e050f0 ffb0ff ffffff','orb'); mat('rosg','e060d0 ffa0f0 ffe8ff','glow'); M.add('torso','obsi',[Ell((0,.42,0),(.58,.42,.5)),Ell((0,.12,0),(.36,.24,.32))],.08); M.add('torso','port',Ell((0,.46,.42),(.2,.2,.12))); M.add('torso','rosg',chain(lambda t:(.17*(1-t)*np.cos(t*8+s.t),.46+.17*(1-t)*np.sin(t*8+s.t),.54+.02*t),12,.024,.008),0,e=.6); M.add('torso','oro',[Tor((0,.46,.46),.235,.035)]+[Cap((np.cos(a)*.24,.46+np.sin(a)*.24,.45),(np.cos(a)*.35,.46+np.sin(a)*.35,.38),.05,.008) for a in np.arange(0,TAU,TAU/4)]); M.light('torso',(0,.46,.7),.7,.45*(1+s.gl),(230,90,255))
    M.add('torso','oro',[Cap((k*.5,.6,.26),(k*.24,.2,.44),.026,.026) for k in (-1,1)]); 
    for k,x,z in ((-1,-.42,-.2),(1,.42,-.2),(-.4,-.16,-.34),(.4,.16,-.34)): capas_fant(M,'torso','capm',s,1.15,.34,k,(x,.78,z),'oro')
    M.add('head','obsi',Ell((0,.06,0),(.2,.19,.18))); ojosg(M,'head',.07,.08,.165,'rosg',(.045,.028,.03),.3); M.add('head','capm',Tor((0,-.08,.0),.24,.09,None,Rx(np.pi/2)),0,.02,8); corona(M,'head',.2,.24,'amat',h=.28,n=8); r=M.bone('an','head',(0,.5,0),Rx(.25)@Ry(s.u*TAU/3)); M.add(r,'rosg',[Cap((np.cos(a)*.46,0,np.sin(a)*.46),(np.cos(a+.28)*.46,0,np.sin(a+.28)*.46),.02,.02) for q in range(3) for a in np.arange(q*TAU/3,q*TAU/3+1.4,.28)],0,e=.5)
    for n,k in (('L',-1),('R',1)): M.add('sh'+n,'obsi',Ell((k*.02,.0,0),(.25,.22,.25))); M.add('sh'+n,'oro',[Tor((k*.02,.08,0),.235,.03,None,Rx(np.pi/2)@Ry(k*.25))]+[Cry((np.sin(a)*.2+k*.02,.12,np.cos(a)*.2),(np.sin(a)*.26+k*.02,.32,np.cos(a)*.26),.05) for a in np.linspace(0,TAU,7)[:-1]]); M.add('up'+n,'capm',Cap((0,0,0),(0,-.24,0),.13,.11)); M.add('fo'+n,'obsi',Ell((0,-.15,0),(.19,.24,.19))); M.add('fo'+n,'oro',Tor((0,-.05,0),.17,.025,None,Rx(np.pi/2))); M.add('ha'+n,'obsi',Ell((0,-.02,0),(.13,.1,.12))); dedos(M,'ha'+n,'obsi',k,1.15,'amat',3); M.add('th'+n,'obsi',Cap((0,0,0),(0,-.2,0),.12,.1)); M.add('sn'+n,'obsi',Cry((0,.1,0),(0,-.38,.02),.2,m=.35)); M.add('sn'+n,'oro',Tor((0,-.04,0),.17,.022,None,Rx(np.pi/2)))
    [M.add('torso','capm',chain(lambda t:(k*(.75+.18*np.sin(t*4+s.t)),.2+.9*t,-.25),7,.07,.01),.01) for k in (-1,1)]
@modelo('telar_viviente',sc=1.02)
def f(M,s):
    T=dict(w=.95,sx=.74,hy=.86,hz=.04,hip=.42,arm=.72,fs=1.15,sp=.4,lx=.2,hs=1.2); golem(M,s,T); mat('paja','4a2c10 7c5220 b0803a d8ae5c f2d48c fff2c4','wrap'); mat('cana','5a3010 945c1c cc9030 f0c050 ffe694','wood'); mat('lila','4a2c70 7a54a4 b088d8 dcb8f4 f8e8ff','cloth'); mat('hilos','d8ccc0 f4ecdc ffffff','wrap'); mat('rosg','e060d0 ffa0f0 ffe8ff','glow')
    M.add('torso','paja',Ell((0,.36,0),(.56,.46,.5))); tj=lambda p:((np.floor((p[:,0]+p[:,1])*16)+np.floor((p[:,0]-p[:,1])*16))%2)<1; M.add('torso','lila',Ell((0,.4,.36),(.27,.27,.19)),0,0,9,front=('hilos',tj)); M.add('torso','oro',Tor((0,.4,.44),.27,.035)); M.light('torso',(0,.4,.65),.5,.25*(1+s.gl),PUR)
    for y0 in (.72,.62): M.add('torso','lila',[Ell((np.sin(a)*.56*np.cos(a*.0),y0-.34*np.cos(a)**2*(1 if abs(a)<1.5 else .1)+.0,.12+.5*np.cos(a)),(.045,.045,.045)) for a in np.linspace(-1.5,1.5,13)],0)
    M.add('head','paja',[Ell((0,.12,0),(.27,.22,.24))]); [M.add('head','rosg',Ell((k*.1,.12,.215),(.05,.045,.035)),0,e=.7) for k in (-1,1)]; M.add('head','oro',Tor((0,.0,0),.24,.035,None,Rx(np.pi/2)))
    f_=M.bone('mar','torso',(0,.8,-.18),Rx(-.03)); M.add(f_,'cana',[Cap((k*.62,-.1,0),(k*.62,.74,0),.045,.045) for k in (-1,1)]+[Cap((-.74,.66,0),(.74,.66,0),.045,.045)],0,.005,12); M.add(f_,'oro',[Ell((k*x,y,0),(.06,.06,.06)) for k in (-1,1) for x,y in ((.62,.78),(.78,.66))]); M.add(f_,'hilos',[Cap((x,.64,0),(x,.02,.02),.012,.012) for x in np.linspace(-.5,.5,13)]); rm=lambda p:((np.floor((p[:,0]*1.6+p[:,1])*11)+np.floor((p[:,0]*1.6-p[:,1])*11))%2)<1; M.add(f_,'lila',Box((0,.42,.03),(.17,.27,.02),.008),0,0,9,front=('hilos',rm))
    for k in (-1,1): c=M.bone(f'pa{k}',f_,(k*.56,.66,.07),Rx(.05+.1*s.wk)@Rz(k*.08+.06*s.sn(k))); M.add(c,'lila',Poly([(-.13,0),(.13,0),(.14,-.42),(-.14,-.42)],.018,(0,0,0)),0,0,9,front=('hilos',rm)); M.add(c,'hilos',[Cap((x,-.42,0),(x*1.1,-.56,.01),.015,.008) for x in np.linspace(-.12,.12,6)])
    for n,k in (('L',-1),('R',1)):
        M.add('sh'+n,'paja',Ell((0,-.05,0),(.15,.15,.15))); M.add('up'+n,'cana',Cap((0,0,0),(0,-.24,0),.07,.07)); M.add('fo'+n,'hilos',Cone((0,-.32,0),(0,.02,0),.15,.15)); M.add('fo'+n,'cana',[Cone((0,-.37,0),(0,-.31,0),.21,.21),Cone((0,.01,0),(0,.07,0),.21,.21)]); d=M.bone(f'te{n}','fo'+n,(k*.1,-.34,.04),Rx(.1+.2*s.sn(k)*.5)); M.add(d,'lila',Poly([(-.13,0),(.13,0),(.15,-.42),(-.15,-.42)],.018),0,0,9,front=('hilos',rm)); M.add(d,'hilos',[Cap((x,-.42,0),(x*1.1,-.54,0),.015,.008) for x in np.linspace(-.13,.13,6)]); M.add('th'+n,'cana',Cap((0,0,0),(0,-.24,0),.08,.08)); M.add('sn'+n,'paja',Ell((0,-.2,.03),(.18,.2,.2))); M.add('sn'+n,'oro',Tor((0,-.06,0),.14,.025,None,Rx(np.pi/2)))
@modelo('reina_vertigo',sc=1.02)
def f(M,s):
    mat('marf','4a3438 84625a b8947c e4c8a4 f8ecd0 fffcf2','bone'); mat('vest','1a0c2c 32184e 542a80 8048b4 b07ce0 e0c0f8','cloth'); mat('abal','4a2084 7a40c0 aa74ec d4acff f6ecff','skin'); mat('abao','1e0a3a 3a1868 5e30a0','skin'); mat('rosg','e060d0 ffa0f0 ffe8ff','glow'); w,h=s.wind,s.hit; M.bone('b','w',(0,.86+.05*s.sn(0)+.1*w,.5*h-.12*w-.1*s.hurt),Rx(-.15*w+.25*h-.15*s.hurt)@Rz(.03*s.sn(0)))
    M.add('b','vest',[Cone((0,-.62,0),(0,-.0,0),.05,.23),Ell((0,.14,0),(.21,.22,.17)),Ell((0,-.02,0),(.22,.16,.19))],.06,.006,9); M.add('b','oro',[Cap((-.17,.3,.06),(0,-.06,.2),.02,.02),Cap((.17,.3,.06),(0,-.06,.2),.02,.02),Cap((0,-.06,.2),(0,-.5,.1),.018,.012),Tor((0,-.04,0),.21,.022,None,Rx(np.pi/2))]); M.add('b','rosg',Ell((0,.14,.17),(.08,.08,.03)),0,e=.7); M.add('b','oro',Tor((0,.14,.165),.09,.02)); M.add('b','picoo',[Cap((k*.06,-.55,0),(k*.1,-.84,.02+.05*s.sn(k)),.03,.012) for k in (-1,1)])
    M.add('b','marf',Cap((0,.3,0),(0,.42,.01),.055,.055)); M.bone('hd','b',(0,.46,.02),Rx(.1*h)@Rz(.04*s.sn(1))*1.25); M.add('hd','marf',Ell((0,.09,0),(.17,.17,.165))); [M.add('hd','blanco',Ell((k*.07,.09,.145),(.032,.038,.025))) for k in (-1,1)]; [M.add('hd','rosg',Ell((k*.07,.09,.165),(.015,.02,.012)),0,e=.7) for k in (-1,1)]; M.add('hd','abao',[Ell((0,.2,-.02),(.2,.11,.18))]); corona(M,'hd',.21,.19,'amat',h=.17,n=7); r=M.bone('an','hd',(0,.4,0),Rx(.2)@Ry(s.u*TAU/2)); M.add(r,'rosg',[Cap((np.cos(a)*.42,0,np.sin(a)*.42),(np.cos(a+.26)*.42,0,np.sin(a+.26)*.42),.017,.017) for q in range(2) for a in np.arange(q*np.pi,q*np.pi+2.,.26)],0,e=.5)
    M.add('b','rosg',chain(lambda t:(np.cos(t*9+s.t)*(.42-.18*t),-.25-.34*t,np.sin(t*9+s.t)*(.4-.18*t)),18,.018,.012),0,e=.5)
    for k in (-1,1):
        a=.42+.12*s.sn(k)+.7*w-.75*h; c=M.bone(f'ab{k}','b',(k*.18,.22,.02),Ry(-k*(.12+.5*h))@Rz(k*(a-.42))); q=lambda *p:[(k*x,y) for x,y in p]; M.add(c,'abal',Poly(q((0,0),(.2,.3),(.5,.52),(.86,.62),(.78,.2),(.8,-.2),(.5,-.24),(.2,-.2)),.02,rnd=.01)); M.add(c,'abao',[Poly(q(*[(x0+ (np.cos(b)*r0),y0+np.sin(b)*r0) for b in np.linspace(0,TAU,13)[:-1]]+[(x0+np.cos(b)*r1,y0+np.sin(b)*r1) for b in np.linspace(TAU,0,13)]),.032,rnd=.006) for x0,y0 in ((.5,.12),) for r0,r1 in ((.29,.22),(.14,.07))]); M.add(c,'oro',[Cap((0,0,0),(k*.2,.3,0),.03,.026),Cap((k*.2,.3,0),(k*.5,.52,0),.026,.022),Cap((k*.5,.52,0),(k*.86,.62,0),.022,.02),Cap((k*.86,.62,0),(k*.78,.2,0),.02,.018),Cap((k*.78,.2,0),(k*.8,-.2,0),.018,.02),Cap((0,0,0),(k*.2,-.2,0),.02,.018),Cap((k*.2,-.2,0),(k*.5,-.24,0),.018,.018),Cap((k*.5,-.24,0),(k*.8,-.2,0),.018,.018),Cap((0,0,0),(k*.8,-.2,0),.012,.012)]); [M.add(c,'amat',Dia((k*x,y-.1+.02*s.sn(x*9),0),(.045,.09,.04))) for x,y in ((.8,-.22),(.5,-.26),(.2,-.22))]; M.add(c,'marf',Ell((k*.18,.02,.06),(.05,.05,.05)))
