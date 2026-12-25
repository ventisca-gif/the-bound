# Tanda 5 (b), 8.30: criaturas de los portales 400-600; tenían un solo dibujo pequeño por vista y ninguna pose de ataque. Esculpido.
from comun import *
from modelos_03_bichos import arana, cangrejo, pinza, escara, ojitos
from modelos_04_bestias import morro
from modelos_05_alados import arpia, tiara
from modelos_06_mar_plantas import rana
from modelos_08_magia import espectro
H=np.pi/2
mat('wA1','06060e 10101e 1e1d36 322f56 50497e 7c74ac b8b0dc','chitin'); mat('wA2','0c5060 1c98a0 58dcd4 b8fff4 ffffff','crys'); mat('wA3','28d8d0 98fff4 ffffff','glow')
mat('wB1','0c0414 1c0c2c 341a4c 542c74 7c4aa0 ac7ccc e0c0f0','chitin'); mat('wB2','4c0c70 8c1cb4 cc50e8 f0a4ff ffe8ff ffffff','crys'); mat('wB3','6078c8 a0c0f8 e0f0ff ffffff','crys'); mat('wB4','d030f0 ff90ff ffe0ff','glow')
mat('wC1','041c28 0a3648 105c70 1a8698 3cb4bc 8ce4e0','scale'); mat('wC2','101c20 243438 3e5054 647878 94a8a4','stone')
mat('wD1','081424 10283e 1c4460 2c6886 4c94b0 88c8dc d0f4fc','scale'); mat('wD2','18688c 30a8d0 74dcf4 c8f8ff ffffff','crys'); mat('wD3','1c2c38 38505c 64808a a0b8bc','skin'); mat('wD4','f0c030 fff080 ffffff','glow')
mat('wE1','040c20 081a3e 0e2e64 184a8c 2c6cb4 5c9cd8 acd4f8','wet'); mat('wE2','284c5c 44788a 70a8b4 a4d4d8 dcf8f4','wet'); mat('wE3','a8b8bc e0eaec ffffff','plain')
mat('wF1','060e20 0e2140 183a64 28588a 4884b4 84b8dc d4eefa','chitin'); mat('wF2','28405c 507898 84b0cc c0e0f0 f8ffff','chitin')
mat('wG1','200302 460804 781206 a82408 d04410 f07c24 ffc060','chitin'); mat('wG2','0c0806 1e120c 3a2214 5c3820 865430','chitin'); mat('wG3','f08c10 ffd040 fff8b0','glow')
mat('wH1','02201f 064240 0c7470 1caca4 50dcd0 a8fcf0','cloth'); mat('wH2','60fff0 d0fffa ffffff','glow'); mat('wH3','010c10 04181c 08262a','plain')
mat('wI1','140c20 281a3a 43305c 644c84 8c70ac bca4d4 e8dcf4','feather'); mat('wI2','201630 3c2a54 5e4680 8668ac b498d0','feather'); mat('wI3','4a3830 80685c b89c88 e0c8b0 fcece0','skin'); mat('wI4','8c7c74 c4b4a4 ece0cc fffaf0','feather'); mat('wI5','1c1020 382438 5c4058','feather')
def cr(M,b,mt,L,m=.4): [M.add(b,q[3] if len(q)>3 else mt,Cry(q[0],q[1],q[2],m=m,flat=.75)) for q in L]
@modelo('arana_cristal_negro',size=(106,74))
def f(M,s):   # araña negra con el lomo de cristal turquesa
    arana(M,s,'wA1',(.42,.36,.44),.28,.42,.42,1.1,.055,(.27,.23,.25)); cr(M,'b','wA2',[((0,.44,-.18),(0,.96,-.24),.15),((-.17,.42,-.26),(-.3,.82,-.34),.11),((.17,.42,-.26),(.3,.82,-.34),.11),((-.1,.42,-.52),(-.14,.76,-.68),.11),((.1,.42,-.52),(.14,.76,-.68),.11),((-.3,.32,-.44),(-.5,.54,-.54),.08),((.3,.32,-.44),(.5,.54,-.54),.08)])
    M.add('b','wA2',[Dia((0,.22,.36),(.07,.05,.12))]); ojitos(M,'b',[(.09,.09,.55,.048),(.17,.12,.48,.03),(.04,-.0,.58,.028)],'wA3'); M.light('b',(0,.6,-.1),.6,.3*(1+s.gl),TEAL)
@modelo('reina_cristal',size=(160,130))
def f(M,s):   # jefa: racimo de cristal violeta, pinzas delante
    arana(M,s,'wB1',(.46,.4,.48),.36,.5,.52,1.12,.055,(.3,.26,.28)); cr(M,'b','wB2',[((0,.58,-.26),(0,1.36,-.34),.2),((-.2,.54,-.3),(-.38,1.12,-.42),.15),((.2,.54,-.3),(.38,1.12,-.42),.15),((-.1,.54,-.52),(-.16,1.06,-.78),.15,'wB3'),((.1,.54,-.52),(.16,1.06,-.78),.15,'wB3'),((-.34,.42,-.42),(-.66,.78,-.54),.12),((.34,.42,-.42),(.66,.78,-.54),.12),((0,.5,-.7),(0,.84,-1.08),.13),((-.12,.54,-.06),(-.2,.92,.04),.1,'wB3'),((.12,.54,-.06),(.2,.92,.04),.1,'wB3')],.45)
    for k in (-1,1): c=M.bone(f'q{k}','b',(k*.2,-.05,.48),Ry(k*(.35-.3*s.hit))@Rx(-.5*s.wind+.35*s.hit)); M.add(c,'wB1',[Cap((0,0,0),(k*.1,.04,.24),.075,.06),Cap((k*.1,.04,.24),(k*.02,-.16,.48),.06,.012)],.02); M.add(c,'wB2',Cry((k*.1,.02,.24),(k*.2,.2,.3),.05))
    cr(M,'b','wB2',[((k*.1,.24,.32),(k*.22,.52,.3),.07) for k in (-1,1)]); ojitos(M,'b',[(.1,.1,.6,.055),(.2,.14,.52,.035),(.05,-.0,.63,.032)],'wB4'); M.light('b',(0,.8,-.1),.9,.4*(1+s.gl),PUR); M.light('b',(0,.1,.75),.35,.35*(1+s.gl),PUR)
def lagarto(M,s,mt,pie,esp,vi,h=.44,g=1.,cab=1.15,r=.095):
    cuad(M,s,h,.3,.42); M.add('b',mt,[Ell((0,0,-.26),(.25*g,.24,.32)),Ell((0,.04,.2),(.28*g,.27,.3))],.1,.01,9); M.add('b',vi,Ell((0,-.12,.0),(.2*g,.16,.46)),.0,.01,9); cuatro(M,s,mt,.26*g,.28,-.36,r=r,alza=1,pie=pie,gar='colm',ex=1.25,pz=.1); M.bone('hd','b',(0,.18,.5),Rx(-.2*s.wind+.2*s.hit)*cab); j=morro(M,'hd',mt,.22,(.17,.12),-.02,.08,s.wind+s.hit,None,vi,'colm',cr=(.21,.17,.2)); return j
@modelo('lagarto_cristal',fitdir='left',size=(108,72))
def f(M,s):   # lagarto turquesa con cresta de cristal y patas de roca
    lagarto(M,s,'wC1','wC2','wA2','wC2'); ojos(M,'hd',[(.14,.07,.13,.045,.034)],'oja'); cr(M,'hd','wA2',[((0,.14,.04),(0,.44,-.1),.08),((-.1,.12,-.04),(-.24,.36,-.18),.065),((.1,.12,-.04),(.24,.36,-.18),.065)]); cr(M,'b','wA2',[((0,.24,z),(0,.24+q,z-.14),.1) for z,q in ((.32,.3),(.14,.36),(-.06,.34),(-.26,.28),(-.44,.2))]+[((k*.2,.18,z),(k*.38,.36,z-.1),.07) for k in (-1,1) for z in (.22,-.1,-.34)])
    P=cola(M,'b','wC1',(0,.0,-.5),lambda t:(.14*s.sn(t*2)*t,.02-.1*np.sin(t*2.4)+.26*t*t,-.62*t),10,.14,.03); cr(M,'b','wA2',[((P(t)[0],P(t)[1]+.06,P(t)[2]),(P(t)[0],P(t)[1]+.22-.08*t,P(t)[2]-.1),.05) for t in (.2,.5,.8)]); M.light('b',(0,.5,.1),.5,.2*(1+s.gl),TEAL)
@modelo('leviatan_hundido',fitdir='left',size=(166,118))
def f(M,s):   # jefe: bestia de las profundidades, brazos enormes y púas de hielo del morro a la cola
    cuad(M,s,.54,.3,.45); M.add('b','wD1',[Ell((0,-.02,-.36),(.27,.26,.34)),Ell((0,.1,.16),(.38,.36,.36))],.14,.012,9); M.add('b','wD3',Ell((0,-.13,.1),(.27,.2,.36)),0,.01,9)
    for sd in (-1,1): ph=0 if sd>0 else np.pi; pata(M,s,'b','wD1',(sd*.32,.06,.3),sd*.46,.42,ph,.135,-1,'wD1','colm',alza=1 if sd>0 else .6,pz=.13,largo=.18,r2=.11); pata(M,s,'b','wD1',(sd*.24,-.02,-.4),sd*.32,-.42,ph+np.pi,.12,-1,'wD1','colm',pz=.11,largo=.15); M.add('b','wD2',Cry((sd*.34,.22,.24),(sd*.56,.5,.1),.09,m=.4))
    M.bone('hd','b',(0,.14,.52),Rx(.1-.35*s.wind+.2*s.hit)*1.25); a=.22+.8*s.wind+.6*s.hit; morro(M,'hd','wD1',.3,(.19,.13),-.02,.1,a,None,'wD3',None,cr=(.23,.19,.22)); [M.add('hd','colm',Cap((k*x,-.1,z),(k*x*.95,-.2,z+.02),.028,.005)) for k in (-1,1) for x,z in ((.13,.2),(.12,.29),(.1,.38),(.05,.44))]; ojos(M,'hd',[(.17,.08,.16,.05,.03)],'wD4'); M.add('hd','wD1',[Cap((k*.2,.14,.06),(k*.1,.1,.27),.05,.035) for k in (-1,1)])
    cr(M,'hd','wD2',[((0,.14,.16),(0,.4,.02),.08),((0,.16,.0),(0,.56,-.2),.1)]+[((k*.12,.13,-.02),(k*.28,.46,-.22),.085) for k in (-1,1)]+[((k*.18,.02,-.04),(k*.4,.2,-.22),.075) for k in (-1,1)]); cr(M,'b','wD2',[((0,.4,z),(0,.4+q,z-.24),.12) for z,q in ((.36,.4),(.16,.46),(-.06,.42),(-.28,.34),(-.5,.26))]+[((k*.18,.36,z),(k*.36,.36+q,z-.2),.09) for k in (-1,1) for z,q in ((.26,.3),(.0,.32),(-.26,.24))])
    P=cola(M,'b','wD1',(0,.0,-.62),lambda t:(.22*s.sn(t*2.2)*t,-.28*np.sin(t*1.7)+.02*t,-.85*t),12,.17,.03); cr(M,'b','wD2',[((P(t)[0],P(t)[1]+.08*(1-t),P(t)[2]),(P(t)[0],P(t)[1]+.32-.16*t,P(t)[2]-.16),.075-.03*t) for t in (.12,.32,.52,.74,.95)]); M.light('b',(0,.7,.1),.8,.25*(1+s.gl),AZU)
@modelo('sapo_hundido',size=(94,72))
def f(M,s):   # sapo azul con ojos blancos saltones
    rana(M,s,'wE1','wE2','wE3'); M.add('b','wE1',[Ell((x,y,z),(r,r*.8,r)) for x,y,z,r in ((-.28,.26,-.12,.07),(.3,.22,-.14,.08),(0,.36,-.2,.07),(-.14,.3,-.34,.06),(.17,.26,-.34,.06))]); [M.add('b','wE3',Ell((k*.23,.4,.19),(.125,.13,.09))) for k in (-1,1)]; [M.add('b','tinta',Ell((k*.225,.4,.275),(.045,.06,.025))) for k in (-1,1)]; [M.add('b','wE1',Cap((k*.13,.5,.17),(k*.33,.46,.17),.055,.05)) for k in (-1,1)]
@modelo('cangrejo_hundido',size=(106,70))
def f(M,s):   # caparazón azul marino, ojos en tallos y pinzas claras
    cangrejo(M,s,'wF1','wF2'); M.add('b','wF1',[Ell((0,.08,0),(.52,.3,.4)),Ell((-.28,.1,.06),(.27,.19,.27)),Ell((.28,.1,.06),(.27,.19,.27))],.06,.015,8); M.add('b','wF2',Ell((0,-.06,.16),(.32,.2,.27)),0); M.add('b','wF1',[Cry((x,.28,z),(x*1.3,.28+q,z-.06),.07,m=.4) for x,z,q in ((-.3,-.1,.18),(.3,-.1,.18),(0,-.2,.2),(-.14,.0,.14),(.14,.0,.14))]); M.add('b','tinta',Cap((-.13,.02,.41),(.13,.02,.41),.016,.016))
    for k in (-1,1): t=.03*s.sn(k); M.add('b','wF1',Cap((k*.15,.28,.2),(k*(.18+t),.54,.24),.05,.045)); M.add('b','wE3',Ell((k*(.18+t),.6,.25),(.1,.1,.09))); M.add('b','tinta',Ell((k*(.18+t),.6,.33),(.04,.05,.025))); pinza(M,s,k,'wF1','wF2',1.12)
@modelo('escarabajo_forja',size=(94,76))
def f(M,s):   # élitros al rojo con la junta encendida
    escara(M,s,'wG1','wG2',.42,.3,(.47,.42,.52),.16,1.); M.add('b','wG3',chain(lambda t:(0,.16+.475*np.sin(.25+t*2.7),-.12+.58*np.cos(.25+t*2.7)),9,.024,.024),0,e=.75); M.add('b','wG3',[chain(lambda t,k=k,z=z:(k*(.12+.32*t),.16+.44*np.sqrt(max(0,1-((.12+.32*t)/.52)**2-(z/.6)**2)),z-.12-.06*t),4,.016,.01) for k in (-1,1) for z in (-.22,.12)],0,e=.55); M.light('b',(0,.7,-.05),.6,.4*(1+s.gl),(255,150,50))
    M.add('b','wG1',Ell((0,.12,.3),(.36,.22,.2)),0,.01,8); M.add('b','wG2',Ell((0,.03,.5),(.24,.18,.18)),0,.01,8); M.add('b','wG2',chain(lambda t:(0,.14+.42*t,.62+.2*np.sin(t*2.4)),6,.065,.014),.02); [M.add('b','wG2',Cap((k*.1,-.06,.62),(k*(.05-.03*s.hit),-.1,.8),.045,.01)) for k in (-1,1)]; ojitos(M,'b',[(.14,.08,.62,.045)],'wG3')
@modelo('espectro_hundido',size=(92,88))
def f(M,s):   # sudario empapado con la cara hueca y brazos que gotean
    espectro(M,s,'wH1','wH2',TEAL,.32,10,None,'wH3',ab='wH1'); M.add('hd','wH1',[Cap((k*.17,.2,.02),(k*.23,-.12,.03),.075,.05) for k in (-1,1)],.03); [M.add('hd','wH3',Ell((0,-.02,.17),(.09,.05+.05*s.hit,.06)),0)]; [M.add('hd','wH2',Ell((k*.075,.1,.235),(.045,.034,.022),None,Rz(-k*.35)),0,e=.85) for k in (-1,1)]
    for i in range(5): t=((s.u if s.a!='idle' else s.u*.5)+i*.2)%1; a=i*2.4; M.add('b','wH2' if i%2 else 'wH1',Ell((np.sin(a)*.44,.42-.6*t,np.cos(a)*.34),(.026*(1.2-t),.045*(1.2-t),.026*(1.2-t)))) 
@modelo('arpia_trono',size=(124,96))
def f(M,s):   # guardia del trono: alas moradas, pecho claro y corona de cuernos dorados
    arpia(M,s,'wI1','wI2','wI5','wI4','wI5','wI3','ojv',1.18); tiara(M,'hd','oro','amat',.29,.16,5,.15); M.add('hd','oro',[Cap((k*.15,.28,-.02),(k*.27,.46,-.08),.04,.008) for k in (-1,1)]); M.add('b','oro',[Tor((0,.27,.02),.13,.025,None,Rx(H-.2)),Cap((-.15,-.1,.12),(.15,-.1,.12),.026,.026)]); [M.add('b','wI2',Poly([(-.07,0),(.07,0),(.09,-.3),(0,-.22),(-.09,-.3)],.02,(k*.1,-.12,.13),Rx(-.15+.2*s.hit)@Rz(k*.1))) for k in (-1,1)]
