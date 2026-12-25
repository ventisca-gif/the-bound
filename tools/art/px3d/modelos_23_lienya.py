# Lienya, la Diosa sin Pintar (8.31): hecha entera a mano desde los dibujos de Sergio (tools/dev/lienzo_ref/diosa*.png), sin cuerpos de otros enemigos.
from comun import *
mat('zlp','07060f 100c1c 1c152c 2c2242 44345e 66508a 9478bc','skin'); mat('zlh','4a2c8c 7448bc a074e0 c49cf4 dec2ff f2e6ff ffffff','plain'); mat('zli','2a1658 45288a 6a42b4 9060d4 b48aec d0b0fa','plain'); mat('zlf','3c2478 6c48b0 a07cdc cca8f6 e6d0ff f8f0ff ffffff','plain'); mat('zlg','1c1040 341e68 543494 7a50bc a078dc c4a4f4','plain')
mat('zlb','24124e 402484 6a40b4 9c70dc d0acfa f6e8ff','metal'); mat('zlc','140c28 241640 3a2462 563888 7c58b0','cloth'); mat('zlt','2090d8 5cd0ff b4f4ff ffffff','glow'); mat('zlo','d8a8ff f4e0ff ffffff ffffff','glow'); mat('zla','7a28e0 a858ff d8a4ff ffffff','glow'); mat('zlx','6a20d0 a860ff e4c0ff ffffff ffffff','crys'); mat('zll','6a4090 9468b8 c49cdc','plain'); mat('zlm','2c1068 4c22a0 7038cc 9858f0 c08cff','plain')
H=np.pi/2
mat('zlq','8478b0 b4a8d8 dcd4f2 f4f0ff ffffff ffffff','cloth'); mat('zlk','08080e 12121c 1f1f2e 34344a 62628a b8b8e4','metal'); mat('zlr','4a2c86 7a50bc a880dc cdaef4 e6d4ff f8f2ff','cloth'); mat('zlw','4a1e9c 7a3cd0 a868f0 cc9cff e8d0ff','plain')
def mecha(s,az,p,L,a0,a1,rizo,w,ph=0,n=17,am=.16,on=.45,lat=0,vu=0,gi=0):
    """mechón: sale de p hacia el azimut az con ángulo a0, cae hasta a1 ondeando y termina en rizo (signo = hacia dónde)"""
    d=V(np.sin(az),0,np.cos(az)); t_=V(np.cos(az),0,-np.sin(az)); q=V(*p); P=[q]; st=L/n; th=a0
    for k in range(n):
        u=(k+1)/n; A=az+gi*u*u; d=V(np.sin(A),0,np.cos(A)); t_=V(np.cos(A),0,-np.sin(A)); base=a0+(a1-a0)*min(1,u*1.7)**.8+vu*u; o=on*np.sin(u*7+ph)+am*np.sin(s.t-u*4+ph)*u
        if u<.72: th=base+o; b0=th
        else: th=b0+rizo*(u-.72)*13; st=L/n*(1-.35*(u-.72)/.28)
        q=q+st*(d*np.cos(th)+V(0,1,0)*np.sin(th))+t_*st*(lat+.35*np.sin(u*6+ph*1.7)); P.append(q)
    R=lambda u: w*(.5+.5*min(1,u*5))*(1-u**2.4)**.85+.004
    out=[]; W=[1.0,-1.0,0.] if w>.035 else [0.]   # tres hebras por mechón, con puntas a distinta altura
    for i,o in enumerate(W):
        m=n-(2 if i==1 else 1 if i==0 else 0); e=.62 if len(W)>1 else 1.; g=lambda k: P[k]+t_*o*w*(.62*np.sin(np.pi*min(1,k/n*.9+.08))+.55*(k/n)**3)-d*abs(o)*w*.18
        out+=[Cap(g(k),g(k+1),R(k/m)*e,R((k+1)/m)*e) for k in range(m)]
    return out
def pluma(M,b,mt,p,az,ab,L,w,cu=.5,th=.016,giro=0):   # pluma ancha acabada en punta curva que cuelga de p
    c=M.bone(f'pl{len(M.P)}',b,p,Ry(az)@Rx(-ab)@Rz(giro)); g=cu*w
    M.add(c,mt,Poly([(-w*.45,.03),(w*.45,.03),(w*.98,-L*.3),(w*.92,-L*.52),(w*1.2+g*.3,-L*.66),(w*.62+g*.5,-L*.72),(w*.55+g*1.6,-L*1.02),(-w*.25+g*.5,-L*.84),(-w*.62,-L*.7),(-w*1.02,-L*.45),(-w*.9,-L*.25)],th,rnd=.004,bend=-1.1,by=-.12)); return c
def espiral(f,g0,g1,r0,r1,n=11,w=.0095): P=lambda t: f((r0+(r1-r0)*t)*np.cos(g0+(g1-g0)*t),(r0+(r1-r0)*t)*np.sin(g0+(g1-g0)*t)); return chain(P,n,w,w*.7)
@modelo('lienya',size=(170,228))
def f(M,s):
    M.tilt=.13; w,h=min(1.05,s.wind),s.hit; fl=.05*s.sn(0)+.05*w; sw=.10*s.wk
    M.bone('b','w',(0,.95+fl,.16*h-.1*w-.08*s.hurt),Rx(.05+sw+.16*h-.14*w-.16*s.hurt)@Rz(.03*s.st)); M.bone('to','b',(0,.02,0),Rx(.02*s.br)@Ry(.05*s.st)); M.bone('hd','to',(0,.475,.02),Rx(-.05-.14*w+.1*h+.1*s.hurt)@Rz(.035*s.sn(.6))*1.26)
    # cuerpo: cintura estrecha, caderas y pecho; corpiño con ribete y tirantes
    M.add('b','zlp',[Ell((0,-.1,-.005),(.17,.13,.135)),Ell((0,.04,.0),(.105,.13,.085))],.09); M.add('to','zlp',[Ell((0,.13,0),(.108,.12,.088)),Ell((0,.27,-.005),(.145,.13,.1)),Cap((-.13,.345,-.01),(.13,.345,-.01),.052,.052),Cap((0,.34,.0),(0,.46,.015),.05,.046)],.05)
    # traje de una pieza: negro con brillo y paneles lila; ribete claro en todo el borde para que se distinga de la piel (Sergio, 25 dic)
    M.add('to','zlk',[Ell((0,.03,0),(.122,.12,.1)),Ell((0,.14,.002),(.12,.12,.1))],.06); M.add('to','zlq',[Ell((0,.245,.02),(.156,.088,.112)),Ell((0,.21,.012),(.14,.06,.108))],.03)
    M.add('to','zlr',[Ell((k*.1,.08,.028),(.034,.1,.07),None,Rz(-k*.16)) for k in (-1,1)],.02); M.add('to','zlb',Tor((0,.155,.006),.128,.0125,None,Rx(H)),0)
    M.add('to','zlb',[chain(lambda t,k=k:(k*(.0+.15*t),.292+.03*np.sin(t*2.9),.136-.02*t-.075*t*t),7,.0145,.0135) for k in (-1,1)],0); M.add('to','zlb',Tor((0,.31,-.01),.142,.013,None,Rx(H+.12)),0)
    M.add('to','zlb',[Cap((k*.108,.315,.095),(k*.098,.388,.015),.0125,.0125) for k in (-1,1)]+[Cap((k*.098,.388,.015),(k*.1,.31,-.1),.0125,.0125) for k in (-1,1)],0)
    M.add('to','zlf',[Cap((k*.032,.125-.034*q,.124-.004*q),(-k*.032,.1-.034*q,.121-.004*q),.0065,.0065) for k in (-1,1) for q in range(3)],0)
    M.add('to','zlx',Dia((0,.288,.15),(.026,.038,.02)))
    # cinturón con la gema
    M.add('b','zlb',[Tor((0,-.015,0),.142,.022,None,Rx(H-.1)),Tor((0,-.055,0),.165,.013,None,Rx(H-.16))]); M.add('b','zlb',Dia((0,-.06,.165),(.074,.112,.035))); M.add('b','zlx',Dia((0,-.06,.185),(.046,.076,.036)),0); M.add('b','zlb',Dia((0,-.215,.17),(.022,.055,.018)))
    # piernas de puntillas flotando
    for k in (-1,1): sp=.09*s.st*k; K=(k*.085,-.42,.06+sp+.03*k); T=(k*.06,-.72,-.02+sp*1.4-.05*(k>0)-.06*s.wk); M.add('b','zlk',[Ell((k*.06,-.1,.0),(.12,.13,.137)),Cap((k*.085,-.14,0),K,.092,.058),Cap(K,T,.058,.032)],.03); M.add('b','zlp',Cap(T,(k*.055,-.83,T[2]+.045),.028,.014)); M.add('b','zlf',[Tor((k*.085,-.3,.03+sp*.5),.079,.0095,None,Rx(H-.15)),Tor((K[0],K[1]-.02,K[2]),.058,.0085,None,Rx(H))],0); M.add('b','zlb',Tor((T[0],T[1]+.03,T[2]),.036,.009,None,Rx(H)))
    # falda de plumas en tres capas, abierta por delante
    vz=lambda a,q:.1*np.sin(s.t+a*1.4+q)*(1+.6*s.wk)+.22*s.wk*max(0,-np.cos(a))+.22*h*max(0,-np.cos(a))+.12*w
    for mt,N,r,y,ab,L,wd,a0 in (('zlg',9,.11,-.1,.24,.8,.08,.95),('zlf',10,.14,-.09,.33,.66,.075,.62),('zlf',9,.15,-.06,.5,.38,.066,.72)):
        for j in range(N): a=(a0+(TAU-2*a0)*j/(N-1)) if a0 else j*TAU/N; a=a if a<np.pi else a-TAU; q=L*(1+.12*np.sin(j*2.3)); pluma(M,'b',mt,(np.sin(a)*r,y,np.cos(a)*r*.9),a,ab+vz(a,j)*.55,q,wd,.6*np.sign(a or 1))
    # brazos: abiertos con las palmas a la vista; toman impulso arriba y empujan al frente
    for k in (-1,1):
        n='L' if k<0 else 'R'; o=.06*s.sn(k*.7); A=k*(.62+o+.95*w-.35*h); B_=-.12-.35*w-1.25*h+.2*s.st*k; M.bone('ar'+n,'to',(k*.165,.345,-.01),Rx(B_)@Rz(A)); M.bone('fo'+n,'ar'+n,(0,-.235,0),Rx(-.45+.25*h-.55*w)@Rz(k*(.12+.5*w-.1*h))); M.bone('ma'+n,'fo'+n,(0,-.225,0),Rx(.25-.75*h+.3*w)@Rz(k*.28)@Ry(-k*.5))
        M.add('ar'+n,'zlp',[Ell((0,.0,0),(.062,.066,.062)),Cap((0,-.01,0),(0,-.23,0),.05,.038)],.03); M.add('fo'+n,'zlp',Cap((0,0,0),(0,-.21,0),.041,.027)); M.add('fo'+n,'zlb',Tor((0,-.205,0),.031,.012,None,Rx(H)))
        M.add('ar'+n,'zlt',espiral(lambda x,y:(k*np.sqrt(max(.0008,.0033-x*x*.6))*.55+k*.018,-.035+y,.03+.028*np.cos(x*14)+x*.0+.004) if False else (x+k*.012,-.03+y,np.sqrt(max(.0004,.066**2-x*x-(y*.8)**2))+.0),.5,7.4,.006,.052,14,.008)+chain(lambda t:(k*.02*np.sin(t*5),-.085-.1*t,.05-.006*t),5,.008,.006)); M.add('fo'+n,'zlt',chain(lambda t:(.026*np.cos(t*5.2),-.1-.03*np.sin(t*5.2)+.03*t,.034),8,.0075,.006))
        for j in range(9): a=j*TAU/9; pluma(M,'fo'+n,'zlf',(np.sin(a)*.036,-.0,np.cos(a)*.036),a,.5+.1*s.sn(j)+.25*h,.2+.035*np.sin(j*2.1),.042,.5)
        ce=.35+.5*w-.35*h; M.add('ma'+n,'zlp',[Ell((0,-.03,0),(.033,.042,.02))],0); [M.add('ma'+n,'zlp',[Cap((u*.024,-.055,0),(u*.05,-.105,.012+.02*ce),.0125,.0105),Cap((u*.05,-.105,.012+.02*ce),(u*.056,-.158,.02+.06*ce),.0105,.004)],.005) for u in (-1,-.33,.33,1)]; M.add('ma'+n,'zlp',Cap((-k*.03,-.02,.005),(-k*.07,-.07,.03),.0125,.005))
        q=max(w,h); q>.3 and M.add('ma'+n,'zla',Ell((0,-.11,.07),(.05*q,.05*q,.05*q)),0,e=.75)
    # cara: ojos almendrados de luz, cejas, nariz, labios y la cicatriz; orejas de elfa
    M.add('hd','zlp',[Ell((0,.17,.0),(.158,.17,.155)),Ell((0,.075,.045),(.098,.082,.095))],.06); M.add('hd','zlp',Ell((0,.1,.158),(.013,.02,.016)),0)
    for k in (-1,1):
        M.add('hd','zlo',Ell((k*.066,.142,.142),(.041,.0255 if not s.hurt else .01,.02),None,Rz(k*.22)@Ry(k*.38)),0,e=.93); M.add('hd','zli',Cap((k*.025,.178,.158),(k*.112,.2,.125),.0065,.005)); M.add('hd','zlp',Pri((k*.125,.13,.05),(k*.33,.24,.07),.042,.004,5,.45)); M.add('hd','zlx',Dia((k*.158,.075,.02),(.013,.03,.013)))
    M.add('hd','zll',Ell((0,.044,.137),(.026,.0095+.012*h,.01)),0); M.add('hd','zlf',[Cap((.082,.098,.13),(.118,.082,.108),.0045,.0045),Cap((.092,.108,.124),(.096,.076,.123),.004,.004),Cap((.108,.102,.112),(.112,.07,.11),.004,.004)])
    # melena: masa de atrás, mechones largos con rizo, copete y flequillo partido
    v=.35*s.wk+.3*h; M.add('hd','zli',[Ell((0,.21,-.05),(.21,.19,.18)),Ell((0,.02,-.13),(.27,.27,.13)),Ell((0,-.26,-.13),(.2,.24,.09))],.1,.03,14)
    for j,(az,L,ww) in enumerate(((2.6,1.08,.075),(-2.6,1.08,.075),(np.pi,1.12,.08),(2.05,.98,.07),(-2.05,.98,.07),(2.9,.92,.07),(-2.9,.92,.07))): M.add('hd','zli',mecha(s,az,(np.sin(az)*.12,.14,np.cos(az)*.12),L,.1,-1.42,(1 if j%2 else -1)*.55,ww,j*1.3,vu=v*.6,gi=(-1 if az>0 else 1)*(1.1 if az!=np.pi else 1.5)),0)
    T_=((1.3,.2,.66,.05,.1,-1.45),(1.55,.27,.78,.056,.35,-1.2),(1.75,.16,.86,.054,-.1,-1.3),(1.45,.08,.72,.046,-.3,-1.5),(2.05,.27,.92,.06,.35,-1.25),(2.4,.2,.98,.06,.1,-1.35),(2.8,.27,.9,.062,.3,-1.35),(1.6,.33,.52,.044,.65,-.75),(2.2,.35,.6,.048,.7,-.8),(1.9,.05,.7,.046,-.2,-1.1),(2.75,.12,.8,.054,-.2,-1.4))
    for j,(k,az,y,L,ww,a0,a1) in enumerate((k,*q) for k in (-1,1) for q in T_): M.add('hd','zlh' if (j%11) not in (3,9,10) else 'zli',mecha(s,k*az,(np.sin(k*az)*.15,y,np.cos(az)*.14-.02),L*(1+.06*k),a0,a1,(.85,-.8,.8)[(j+(k>0))%3],ww,j*.9+(k>0)*.6,on=.62,vu=v*.5*(az>1.55),gi=-k*max(0,az-1.7)*1.05),0)
    M.add('hd','zlh',Ell((0,.245,-.03),(.172,.135,.16)),0); [M.add('hd','zlh',mecha(s,az,(np.sin(az)*.03,.35,np.cos(az)*.05-.02),L,a0,a1,rz,ww,ph,12),0) for az,L,a0,a1,rz,ww,ph in ((1.9,.4,1.5,.1,-.8,.05,.4),(-1.7,.34,1.35,.2,.75,.045,1.9),(np.pi,.4,1.2,-.3,.7,.055,.9))]
    fq=lambda k,x0,x1,y1,wd,b=.0: M.add('hd','zlh',chain(lambda t:(k*(x0+(x1-x0)*t**1.2),.355-(.355-y1)*t**1.6,.09+.115*np.sin(.35+t*1.9)+b-.03*t*t+.01*s.sn(k)*t),8,0,0,rf=lambda t:wd*(.55+.8*t)*(1-t**3)+.005),0)
    fq(1,.03,.155,.115,.05); fq(1,.02,.1,.185,.045,.008); fq(1,.05,.19,.02,.042,-.03); fq(-1,.0,.045,.17,.04,.012); fq(-1,.03,.11,.165,.046,.004); fq(-1,.05,.175,.08,.046,-.02); fq(-1,.06,.195,.0,.04,-.035); fq(1,.0,.03,.225,.035,.014)
    for j,x in enumerate((-.13,-.075,-.02,.035,.09,.14)): M.add('hd','zlh',chain(lambda t:(x*(.5+1.05*np.sin(t*2.5)),.215+.18*np.cos((t-.36)*2.6),.1-.33*t),7,0,0,rf=lambda t:.03*(.5+np.sin(t*3))+.008),0)
    # aro con estrellas y humo del vacío a los pies
    c=M.bone('aro','b',(0,.72,-.3),Rz(.05*s.sn(.4))); M.add(c,'zla',Tor((0,0,0),.52,.0105),0,e=.55); 
    for j in range(9): a=j*TAU/9; big=1.35 if j==0 else 1; R_=(np.sin(a)*.52,np.cos(a)*.52,0); M.add(c,'zla',[Ell(R_,(.012,.085*big,.012),None,Rz(-a)),Ell(R_,(.038,.012,.012),None,Rz(-a)),Dia(R_,(.022,.022,.016))],0,e=.8)
    def voluta(a,r0,L,vueltas,w_,al,ph,mt):   # humo: sube girando y se cierra en caracol
        n=20; P=[]; q=V(np.sin(a)*r0,.03,np.cos(a)*r0); th=.05; A=a
        for k in range(n+1):
            P.append(q); u=k/n; th=.1+al*u+(max(0,u-.45)*vueltas*2.6)+.12*np.sin(s.t-u*5+ph); A=a+.9*u; q=q+L/n*(1-.5*u)*(V(np.sin(A),0,np.cos(A))*np.cos(th)+V(0,1,0)*np.sin(th))
        M.add('w',mt,[Cap(P[k],P[k+1],*[w_*np.sin(np.pi*min(1,max(0,u*.93+.07)))**.7+.004 for u in (k/n,(k+1)/n)]) for k in range(n)],0)
    for j in range(7): voluta(j*TAU/7+.45,.1,.5+.13*np.sin(j*2.3),2.5+.5*np.sin(j*1.7),.042 if j%2 else .032,.7+.5*np.sin(j*3.1),j*1.3,'zlm' if j%2 else 'zlw')
    for j in range(5): u=((s.u if s.a!='idle' else s.u*.5)+j*.2)%1; a=j*2.5+.6; M.add('w','zlw' if j%2 else 'zla',Dia((np.sin(a)*(.38+.1*u),.1+.75*u,np.cos(a)*.3),(.018*(1.15-u),.03*(1.15-u),.018*(1.15-u))))
    M.add('w','zlm',[Ell((0,.03,0),(.19,.03,.16)),Ell((.13,.03,.08),(.13,.026,.1)),Ell((-.14,.03,.05),(.13,.026,.11))],.05)
    M.light('b',(0,-.02,.25),.3,.3*(1+s.gl),PUR); M.light('hd',(0,.14,.25),.25,.18,(220,180,255)); [M.light('ma'+n,(0,-.11,.1),.35,.55*max(w,h),PUR) for n in 'LR']
