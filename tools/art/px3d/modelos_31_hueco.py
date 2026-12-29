# 8.68: el Hueco del Telar, jefe final de «El hilo que despierta» (Tierras Tejidas, nivel 600). Esculpido.
# Un bastidor roto que sostiene, con los hilos del mundo, un vacío con la forma del héroe: el sitio que dejó en el Telar el hilo vacío.
from comun import *
mat('zqm','120810 26121c 40202a 5e3436 845048 b47c64','wood'); mat('zqo','4a2c0c 8c5c18 cc9430 f4cc64 fff4c0','metal'); mat('zqv','040208 07040e 0a0614 0e081c 140c28','plain'); mat('zql','9040f0 c888ff f0d8ff ffffff','glow'); mat('zqd','1a0838 2c1058 44207c 5c30a0','plain'); mat('zqe','3a1470 6a2cc0 9c58f0','glow'); mat('zqw','ffffff ffffff ffffff','glow')
mat('zqr','501838 8c2c5c cc5488 f48cb8 ffd0e4','cloth'); mat('zqa','142c5c 24549c 4488d8 84c0f8 d0ecff','cloth'); mat('zqg','6c3c08 b06c14 e8a430 ffd470 fff4c8','cloth'); mat('zqc','6c6058 a0948c d0c8bc f0ece0 ffffff','cloth'); mat('zqn','2c1c48 4a3074 6c4ca4 9874d0 c8acf0','cloth')
mat('zqp','3c4454 68748c 9cacc4 d4e0f0 ffffff','metal'); HI=('zqr','zqa','zqg','zqc','zqn')
@modelo('tj_hueco',size=(214,224))
def f(M,s):
    M.tilt=.1; w,h=min(1.05,s.wind),s.hit; k7=s.wk; fl=.045*s.sn(0)+.1*w
    M.bone('b','w',(0,1.42+fl-.1*h,.2*h-.14*w-.12*s.hurt),Rx(.05*k7+.2*h-.16*w-.2*s.hurt)@Rz(.03*s.sn(.4)+.03*s.st*k7)); R_=.8; pt=lambda a,r,z=0:(np.sin(a)*r,np.cos(a)*r,z)
    # bastidor: dos aros de madera con clavijas de oro; roto arriba a la derecha
    st=.157; an=[a for a in np.arange(.72,TAU+.36,st)]
    for z,r,g in ((.15,R_,.07),(-.15,R_*.97,.062)): M.add('b','zqm',[Cap(pt(a,r,z),pt(a+st,r,z),g,g) for a in an],.0,.012,12)
    M.add('b','zqm',[Cone(pt(.72,R_,.15),pt(.56,R_+.03,.13),.075,.01),Cone(pt(TAU+.36,R_,.15),pt(TAU+.5,R_-.03,.17),.075,.01)],0); M.add('b','zqo',[Cap(pt(a,R_,-.22),pt(a,R_,.235),.034,.034) for a in np.arange(.9,TAU+.3,TAU/12)],0)
    M.add('b','zqo',[Cap(pt(a,R_+.0,.17),pt(a+.1,R_,.17),.084,.084) for a in (1.52,3.09,4.66)],0)
    # corona de husos
    for j,a in enumerate((-.92,-.46,0,.3,1.05)): L=.34+.12*(j==2); q=.02*s.sn(j); M.add('b','zqm',Cap(pt(a,R_),pt(a+q,R_+L),.022,.016)); M.add('b',HI[j],[Ell(pt(a+q*.6,R_+L*.55),(.062,.062,.062)),Ell(pt(a+q*.7,R_+L*.7),(.045,.045,.045)),Ell(pt(a+q*.5,R_+L*.4),(.045,.045,.045))],.03); M.add('b','zqp',Cone(pt(a+q,R_+L-.02),pt(a+q,R_+L+.13),.022,.002))
    # el desgarrón: un agujero oscuro con espirales de luz y, dentro, la silueta que dejó el héroe
    M.add('b','zqd',[Ell((0,-.02,-.05),(.5,.54,.07))]+[Cone(pt(a,.4,-.04),pt(a,.66+.09*np.sin(j*2.3)+.02*s.sn(j),-.02),.1,.012) for j,a in enumerate(np.arange(0,TAU,TAU/13))],.03)
    M.add('b','zqe',[chain(lambda t,j=j:pt(j*TAU/4+t*2.1+.25*s.t*(s.a=='idle'),.5-.17*t,.035),9,.017,.006) for j in range(4)],0,e=.35)
    def heroe(mt,g,z,**o):
        M.add('b',mt,[Ell((0,.19,z),(.2+g,.19+g,.07)),Cone((-.1,.3,z),(-.24,.44,z),.1+g,.015+g),Cone((.02,.33,z),(-.05,.53,z),.11+g,.015+g),Cone((.1,.3,z),(.19,.48,z),.1+g,.015+g),Cone((.16,.24,z),(.28,.3,z),.07+g,.012+g),Cap((0,.0,z),(0,-.2,z),.105+g,.13+g),Cap((-.09,-.04,z),(-.25-.03*w,-.23+.14*w,z),.05+g,.045+g),Cap((.09,-.04,z),(.25+.03*w,-.23+.14*w,z),.05+g,.045+g),Cap((-.07,-.22,z),(-.095,-.47,z),.062+g,.056+g),Cap((.07,-.22,z),(.095,-.47,z),.062+g,.056+g)],.015,**o)
    heroe('zql',.03,.04,e=.8); heroe('zqv',0,.085); M.light('b',(0,.05,.5),.7,.4*(1+s.gl),(170,90,255))
    M.add('b','zqw',[Cap((k*.085,.13,.155),(k*.08,.205,.152),.024,.024) for k in (-1,1)],0,e=1.)
    # la urdimbre: hilos de todos los colores que tiran del borde de la silueta hacia el aro
    for j in range(24): a=j*TAU/24+.05; M.add('b',HI[j%5],Cap(pt(a,R_-.02,.05*(1-2*(j%2))),pt(a+.04*np.sin(j*3),.44,.0),.019,.015),0)
    # detrás, el nudo ciego que lo ata todo
    M.add('b','zqn',chain(lambda t:(.27*np.sin(t*TAU*3+.2*s.sn(0))*(1-.35*t),.02+.27*np.cos(t*TAU*2),-.27-.09*np.sin(t*TAU*5)-.1*t),46,.075,.06),.0,.012,16); M.add('b','zqr',chain(lambda t:(.24*np.cos(t*TAU*2),.0+.25*np.sin(t*TAU*3),-.3-.09*np.cos(t*TAU*4)),34,.045,.04),.0,.01,16)
    # brazos trenzados que salen del aro y acaban en agujas
    for k in (-1,1):
        n='L' if k<0 else 'R'; o=.05*s.sn(k*.8); M.bone('ar'+n,'b',(k*.82,.16,.06),Rx(-.3-.75*w-.95*h)@Rz(k*(.52+o+.75*w-.35*h))); M.bone('fo'+n,'ar'+n,(0,-.5,0),Rx(-.75-.55*w+.35*h)@Rz(-k*(.55-.35*w)))
        for u in range(3):
            tr=lambda t,L,r,u=u:(np.sin(t*9+u*TAU/3)*r,-L*t,np.cos(t*9+u*TAU/3)*r); M.add('ar'+n,HI[(u+(k>0)*2)%5],chain(lambda t:tr(t,.5,.052),11,.05,.046),.0); M.add('fo'+n,HI[(u+(k>0)*2)%5],chain(lambda t:tr(t,.46,.044),11,.044,.036),.0)
        M.add('ar'+n,'zqo',Ell((0,-.0,0),(.1,.1,.1))); M.add('fo'+n,'zqo',Ell((0,0,0),(.082,.082,.082))); M.add('fo'+n,'zqo',Tor((0,-.46,0),.055,.03))
        ab=.3+.5*w-.22*h
        for u in (-1,0,1): D=V(np.sin(u*ab),-np.cos(u*ab),.18*(u==0)); P=V(0,-.47,0); M.add('fo'+n,'zqp',Cone(tuple(P),tuple(P+D*(.42 if u else .52)),.034,.003),0); M.add('fo'+n,HI[(u+3)%5],Cap(tuple(P+D*.06),tuple(P+D*.1+V(0,-.02,.03)),.03,.026),0)
        if h>.3 or w>.6: M.light('fo'+n,(0,-.8,.1),.4,.5*max(w,h),(220,190,255))
    # flecos: el mundo deshilachado que arrastra
    for j in range(17):
        a=np.pi+(j-8)*.155; L=(.62+.24*np.sin(j*2.4))*(1-.03*abs(j-8)); p=V(*pt(a,R_,.13 if j%2 else -.14)); M.add('b',HI[(j*3)%5],chain(lambda t,j=j,L=L,p=p:tuple(p+V(.07*np.sin(t*5+s.t+j)*t+(j-8)*.012*t,-L*t,(.05*np.cos(t*4+s.t+j)-.32*k7+.26*w-.3*h)*t)),8,.03,.007),.0,.008,14)
    for j in range(7): a=j*TAU/7+.12*np.sin(s.t+j); r=1.06+.1*np.sin(j*2.7); M.add('b','zql' if j%2 else HI[j%5],Dia((np.sin(a)*r,np.cos(a)*r*.9+.02*s.sn(j),.12*np.cos(j*2)),(.022,.04,.02)),0)
