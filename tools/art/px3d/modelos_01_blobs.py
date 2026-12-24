from px3d import *
def corona(M,b,y,r,gem='rubi',z=0,h=.2,n=6,tilt=0,mt='oro',k=1):
    """corona dorada con gema, picos y perlas"""
    mat('oro','35191a 6b361f a5612a d9942f f6c74f fff0a6 fffbe0','metal'); mat('forro','6a1428','cloth')
    c=M.bone(f'{b}_co{len(M.P)}',b,(0,y,z),Rx(tilt)); M.add(c,mt,[Tor((0,0,0),r,r*.17,None,Rx(np.pi/2)),Tor((0,h*.32,0),r*.98,r*.1,None,Rx(np.pi/2))],.02); M.add(c,'forro',Ell((0,h*.1,0),(r*.88,h*.45,r*.88)))
    for i in range(n):
        a=i/n*TAU; hh=h*(1.55 if i==0 else 1.05 if i%2==0 else .75); x,zz=np.sin(a)*r,np.cos(a)*r; e=1.1
        M.add(c,mt,[Cap((x,h*.2,zz),(x*e,h*.2+hh*.62,zz*e),r*.24,r*.07)]); M.add(c,mt,Ell((x*e,h*.2+hh*.74,zz*e),(r*.15,)*3))
    M.add(c,gem,Rock((0,h*.32,r*1.08),(r*.26,r*.34,r*.16),None,3,14))
mat('rubi','d8203c','crys'); mat('esme','18a050','crys'); mat('zafi','2a60d8','crys'); mat('amat','8a3ad8','crys')
mat('tinta','0c0810 16101c 241a2c 3a2c44')
def gelbody(M,s,mt,w=1.,h=.8,bumps=((-.8,.15,.4,.24),(.8,.14,.38,.25),(-.45,.12,.66,.2),(.4,.1,.7,.17),(0,.12,-.78,.24)),**o):
    sq=.07*s.br+.13*s.st*s.wk+.24*s.wind*-1+.3*s.hit+.18*s.hurt; jump=.34*max(0,-s.st)*s.wk+.3*s.wind*(s.i==3)
    M.bone('b','w',(0,jump,.35*s.hit-.12*s.wind-.12*s.hurt),Rx(.1*s.hit-.12*s.wind)); W,H=w*(1+sq*.45),h*(1-sq*.6)
    M.add('b',mt,[Ell((0,H*.42,0),(W*.92,H*.62,W*.82)),Ell((0,H*.17,0),(W*1.02,H*.22,W*.92))]+[Ell((x*W,y,z*W),(r*W,r*.8,r*W)) for x,y,z,r in bumps],.16,**o); return W,H
@modelo('reyslime')
def f(M,s):
    mat('gel','0f3a1c 17591f 23801f 3faa24 6ccc35 a3e65a dcfa9c fbffe2','gel'); W,H=gelbody(M,s,'gel',1.,1.02)
    M.bone('c','b',(0,H*.98,0),Rx(-.08*s.wind+.12*s.hit)@Rz(.06*s.st+.04*s.br))
    for x in (-.2,.2): M.add('b','tinta',Ell((x*W,H*.55,W*.76),(.045,.12*(1-.55*s.hurt),.06)))
    # brillos de gel
    mat('luz','ffffe0 fffff0 ffffff ffffff'); M.add('b','luz',[Ell((-.5*W,H*.83,W*.38),(.12,.055,.1),None,Rz(.6)),Ell((-.68*W,H*.6,W*.36),(.035,.045,.05))])
    if s.hit>.5 or s.wind>.9: M.add('b','tinta',Ell((0,H*.36,W*.82),(.13,.09,.06)))
    else: M.add('b','tinta',[Cap((-.06,H*.4,W*.83),(0,H*.375,W*.84),.016,.016),Cap((0,H*.375,W*.84),(.06,H*.4,W*.83),.016,.016)])
    mat('burb','c8f58a e6ffc0 ffffff'); 
    for k in range(6): a=k*2.4; y=(k*.37+s.u*(s.a!='hurt'))%1; M.add('b','burb',Ell((np.cos(a)*W*.62,.12+y*H*.55,np.sin(a)*W*.62+.18),(.028,)*3))
    corona(M,'c',.05,.42,'esme',h=.36,n=6)
@modelo('slime_espora')
def f(M,s):
    mat('gelm','2a0f42 451a68 652a92 8a42b8 b065d8 d696f0 f6d4ff ffffff','gel'); mat('seta','e06a5a','wet'); mat('tallo','ead8c0','skin'); mat('lunar','fff0d8'); mat('espo','c050d8 e888f0 ffd0ff','glow')
    W,H=gelbody(M,s,'gelm',1.,.95)
    for x in (-.24,.24): M.add('b','tinta',Ell((x*W,H*.5,W*.78),(.075,.1,.06))); M.add('b','lunar',Ell((x*W-.02,H*.56,W*.85),(.025,.03,.02))); M.add('b','rubor',Ell((x*1.9*W,H*.36,W*.7),(.07,.035,.05)))
    M.add('b','tinta',[Cap((-.1,H*.34,W*.86),(-.04,H*.29,W*.87),.018,.018),Cap((-.04,H*.29,W*.87),(0,H*.33,W*.87),.018,.018),Cap((0,H*.33,W*.87),(.04,H*.29,W*.87),.018,.018),Cap((.04,H*.29,W*.87),(.1,H*.34,W*.86),.018,.018)])
    for x,y,z,r,t in ((0,.98,-.05,.27,0),(-.58,.78,-.02,.19,.5),(.58,.8,-.05,.2,-.45),(.2,.8,-.55,.17,-.2),(-.3,.82,-.5,.15,.3)):
        c=M.bone(f'm{x}','b',(x*W,H*y,z*W),Rz(t+.09*s.sn(x*3))@Rx(z*.5)); M.add(c,'tallo',Cap((0,-.05,0),(0,r*1.1,0),r*.3,r*.24)); M.add(c,'seta',[Ell((0,r*1.25,0),(r,r*.62,r))],0,spots=('lunar',1.5/r,.36,.75)); M.add(c,'tallo',Ell((0,r*1.02,0),(r*.8,r*.2,r*.8)))
    for k in range(7): a=k*2.4+s.t*.3; y=(k*.31+s.u)%1; M.add('w','espo',Ell((np.cos(a)*1.05,.3+y*.95,np.sin(a)*.8),(.05*(1-.4*y),)*3))
mat('rubor','f08ac0')
@modelo('nube_viva')
def f(M,s):
    mat('nube','4a4f86 5f69a6 8793c8 aebae4 ccd7f4 e6edfd fbfdff','cloud'); sq=.06*s.br+.05*s.st-.15*s.wind+.25*s.hit+.12*s.hurt
    M.bone('b','w',(0,.28+.06*s.sn(0)+.12*s.wind,.3*s.hit-.1*s.wind-.1*s.hurt),Rx(.12*s.hit)); W,H=1+sq*.4,1-sq*.6
    pt=[(0,.62,0,.5),(-.45,.42,.05,.38),(.46,.42,.05,.37),(-.85,.22,.1,.3),(.86,.22,.08,.3),(-.35,.2,.35,.32),(.35,.2,.35,.32),(0,.18,.4,.3),(-.55,.25,-.35,.33),(.5,.25,-.35,.33),(0,.35,-.45,.36),(-1.1,.12,.1,.18),(1.12,.14,.05,.17)]
    M.add('b','nube',[Ell((x*W,y*H+.02*s.sn(i*1.3),z),(r*W,r*H,r)) for i,(x,y,z,r) in enumerate(pt)],.05)
    for sx in (-1,1):
        M.add('b','ojon',Ell((sx*.2*W,.62*H,.47),(.065,.13*(1-.5*s.hurt),.05))); M.add('b','lunar',Ell((sx*.2*W-.015,.69*H,.51),(.025,.035,.02)))
        sp=lambda t,sx=sx:(sx*(.62*W)+np.cos(t*9+1)*(.17*(1-t*.85))*sx,.2*H+np.sin(t*9+1)*(.17*(1-t*.85)),.72); M.add('b','rizo',chain(sp,12,.045,.03))
    if s.hit>.3: M.add('b','ojon',Ell((0,.42*H,.52),(.07,.06,.04)))
    mat('chisp','5aa0ff a8e0ff ffffff','glow')
    if s.wind>.8 or s.hit>.5:
        for x in (-.4,.1,.5): M.add('b','chisp',[Cap((x,.02,.3),(x+.09,-.12,.32),.03,.025),Cap((x+.09,-.12,.32),(x-.01,-.14,.33),.025,.025),Cap((x-.01,-.14,.33),(x+.07,-.3,.33),.025,.006)])
mat('ojon','10232e 1c4450 2f7078 58b0b0'); mat('rizo','7f8cc4 98a5d6 aab6e2')
