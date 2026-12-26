"""8.38 · capas de pelo y cola de las 12 formas del Linaje Estelar (el cuerpo lo dibuja el motor en el juego, con cualquier ropa).
  1) python3 tools/art/linaje/cuerpos.py dist/test.html B1    2) python3 tools/art/linaje/af/cuerpos.py dist/test.html B2
  3) python3 tools/art/linaje/capas.py B1 B2   -> src/…_v838a_linaje_capas_data.js
Por forma: una lámina con filas de 4 cuadros recortadas a lo justo (las filas iguales se comparten) y sus medidas:
  r[capa][genero*3+vista] = [fila, y, ancho, alto, dx, dy]   capa 0 = detrás del cuerpo, 1 = delante, 2 = cola (sin género)."""
import sys,os,io,json,base64,importlib.util
from multiprocessing import Pool
B1,B2=[os.path.join(os.path.abspath(q),'') for q in sys.argv[1:3]]; AQ=os.path.dirname(os.path.abspath(__file__))
def modulo(n,ruta):
    s=importlib.util.spec_from_file_location(n,ruta); m=importlib.util.module_from_spec(s); sys.modules[n]=m; s.loader.exec_module(m); return m
import numpy as np, math
from PIL import Image
A1=modulo('fases1',AQ+'/fases.py'); A1.D=B1
modulo('fases',AQ+'/af/fases.py'); A2=modulo('af',AQ+'/af/af.py'); A2.Q.D=B2; A2.D=B2
VI=('down','left','up')
def capas(j):
    i,g,d,f=j; M=A1 if i<8 else A2; fm=A1.FORM[i+1] if i<8 else A2.AF[i-8]; hk,pk,lk=fm[1],fm[2],fm[4]; pal=M.PAL[pk]; H,W,OX,OY=M.H,M.W,M.OX,M.OY; N=lambda:(np.zeros((H,W,3),np.uint8),np.zeros((H,W),bool))
    B=M.body(g,lk,d,'idle0'); dil,spike,cap=M.dil,M.spike,M.cap; yy=M.YY-OY; xx=M.XX-OX; F,SD=M.F,M.SD
    def edge(I,A): o=dil(A,2)&~A; I[o]=M.OUT; A|=o
    lento=.7 if pk=='negro' else 1.6
    def dr(L,I,A,amp=1.):
        for q_,q in enumerate(L):
            b,t,w,c=q[:4]; p_=M.PAL[q[4]] if len(q)>4 else pal; jy=lento*math.sin(f*math.pi/4+q_*1.3)*amp; spike(I,A,b,(t[0]+jy*.5,t[1]+jy),w,p_,c)
    bi,ba=N(); hi,ha=N(); ti,ta=N(); mir=lambda q:((96-q[0][0],q[0][1]),(96-q[1][0],q[1][1]),q[2],-q[3],*q[4:])
    # cola
    tl='piel' if lk=='fur' else (fm[7] if i>=8 else None)
    if tl: old=M.PAL['piel']; M.PAL['piel']=M.PAL[tl]; M.tail(ti,ta,d,f); edge(ti,ta); M.PAL['piel']=old
    if i<8:
        hs={'down':F,'left':SD}.get(d,{}).get(hk) or M.back(hk)
        if hk in('ss3','ss4') and d=='down': dr(hs['a'],bi,ba); edge(bi,ba)
        if g=='f' and d=='down' and hk not in('ss3','ss4'): dr(M.FEM['down'],bi,ba); edge(bi,ba)
        if g=='f' and d!='down': dr(M.FEM[d],hi,ha)
        if d=='down': cap(hi,ha,48,37,16.2,16.5,pal,(yy<31+((xx-48)/16)**2*4))
        elif d=='left': cap(hi,ha,47,37,16,16.5,pal,(yy<31)|(xx>47+(yy-31)*.18)&(yy<50))
        else: cap(hi,ha,48,38,16.5,17,pal)
        dr(hs['b'],hi,ha)
        if d=='down': ha&=~((np.abs(xx-48)<14.2)&(yy>36.5+np.abs(xx-48)*.12)&(yy<60))
        if d=='up':
            dr(hs['b'][-3:],hi,ha)
            for q in ([((40,30),(37,48),9,-1),((56,30),(59,48),9,1),((48,27),(48,50),10,0)]): dr([q],hi,ha)
        else: dr(hs['f'],hi,ha,.5)
        fino=pal[0] if pk!='plata' else (92,84,104)
    else:
        ORO='oro'; hs={'down':F,'left':SD}.get(d,{}).get(hk)
        if d=='up':
            b=[mir(q) for q in F[hk]['a']+F[hk]['b']]+[((48,44),(48,106),20,0),((41,42),(36,92),13,-2),((55,42),(60,92),13,2)]
            if hk=='ss8': b+=[((41,24),(37,46),11,-2,ORO),((55,24),(59,46),11,2,ORO),((48,22),(48,52),12,0,ORO)]
            hs=dict(b=b,f=[])
        if d=='down': dr(hs['a'],bi,ba); edge(bi,ba)
        up_=M.PAL[ORO] if hk=='ss8' else pal; alto=1 if hs.get('frente') else 0
        if d=='down': cap(hi,ha,48,37,16.2,16.5,up_,(yy<(28 if alto else 31)+((xx-48)/16)**2*(6 if alto else 4)))
        elif d=='left': cap(hi,ha,47,37,16,16.5,up_,(yy<(27 if alto else 31))&(xx>(36 if alto else 0))|(xx>(48 if alto else 47)+(yy-31)*.18)&(yy<50))
        else: cap(hi,ha,48,38,16.5,17,up_)
        dr(hs['b'],hi,ha)
        if d=='down': ha&=~((np.abs(xx-48)<14.2)&(yy>(33 if alto else 36.5)+np.abs(xx-48)*.12)&(yy<60))
        dr(hs['f'],hi,ha,.5)
        if hs.get('ant'): dr(hs['ant'],hi,ha,1.4)
        hx=M.hx
        if hs.get('coletas'):
            ro=M.PALV['ro']
            for (x,y,r) in ([(30,64,4),(66,64,4)] if d=='down' else [(46.5,65,4)]): q=(np.abs(yy-y)<2)&(np.abs(xx-x)<r)&ha; hi[q]=ro[2]; hi[q&(yy>y)]=ro[1]; hi[q&(xx<x-1)]=ro[3]
        if hk=='ss6' and d!='up':
            c0=(48,35.5) if d=='down' else (34.5,35.5); e=((xx-c0[0])/(4 if d=='down' else 2.4))**2+((yy-c0[1])/4)**2; q=e<=1; hi[q]=hx('#7a4a08'); hi[e<=.62]=hx('#f2b828'); hi[(e<=.3)&(xx<c0[0])]=hx('#ffeb96'); hi[(np.abs(xx-c0[0]-.2)<.8)&(np.abs(yy-c0[1]-.4)<.8)]=hx('#c8281c'); ha|=q
            if d=='down':
                for x in (40,55): q=(np.abs(xx-x-.5)<1)&(np.abs(yy-36)<2.4); hi[q]=hx('#c8281c'); ha|=q
        fino=pal[0]
    # contorno: 2 px fuera, 1 px fino sobre la cara
    al=ba.copy(); al[OY:OY+96,OX:OX+96]|=B[...,3]>0; face=np.zeros_like(al); face[OY+22:OY+54,OX+34:OX+62]=True; b_=al&face
    o1=dil(ha)&~ha; o2=dil(ha,2)&~ha; q=o2&~b_; hi[o1&b_]=fino; hi[q]=M.OUT; ha=ha|q|(o1&b_)
    return (bi,ba),(hi,ha),(ti,ta)
def lamina(R):   # R[capa][k] = 4 cuadros
    ya={}; filas=[]; rec=[[],[],[]]; y=0
    for c in range(3):
        for fr in R[c]:
            u=np.any([a for _,a in fr],0)
            if not u.any(): rec[c].append(0); continue
            r=np.where(u.any(1))[0]; k=np.where(u.any(0))[0]; y0,y1,x0,x1=r[0],r[-1]+1,k[0],k[-1]+1
            I=np.concatenate([i[y0:y1,x0:x1] for i,_ in fr],1); A=np.concatenate([a[y0:y1,x0:x1] for _,a in fr],1); I=I*A[...,None]; key=I.tobytes()+A.tobytes()
            if key not in ya: ya[key]=y; filas.append((I,A)); y+=y1-y0
            rec[c].append([int(ya[key]),int(x1-x0),int(y1-y0),int(x0),int(y0)])
    w=max(i.shape[1] for i,_ in filas); I=np.zeros((y,w,3),np.uint8); A=np.zeros((y,w),bool); q=0
    for i,a in filas: I[q:q+len(i),:i.shape[1]]=i; A[q:q+len(i),:i.shape[1]]=a; q+=len(i)
    cols,inv=np.unique(I[A],axis=0,return_inverse=True); assert len(cols)<256; ix=np.zeros(A.shape,np.uint8); ix[A]=inv.ravel()+1; im=Image.fromarray(ix,'P'); im.putpalette([0,0,0]+cols.ravel().tolist()); b=io.BytesIO(); im.save(b,'PNG',transparency=0,optimize=True)
    return dict(s='data:image/png;base64,'+base64.b64encode(b.getvalue()).decode(),r=rec),(w,y)
if __name__=='__main__':
    J=[(i,g,d,f) for i in range(12) for g in 'mf' for d in VI for f in (0,2,4,6)]
    with Pool(4) as p: Q=p.map(capas,J)
    out=[]; tam=[]
    for i in range(12):
        q=Q[i*24:i*24+24]; g4=lambda c,n:[[q[k*4+f][c] for f in range(4)] for k in range(n)]; o,t=lamina([g4(0,6),g4(1,6),g4(2,3)]); out.append(o); tam.append((*t,len(o['s'])//1000))
    js="'use strict';\n// 8.38 · capas de pelo y cola del Linaje Estelar (solo APK de amigos, NUNCA en Play Store). Generado con tools/art/linaje/capas.py: no editar a mano.\nconst LINAJE_CAP = "+json.dumps(out,separators=(',',':'))+";\n"
    open(AQ+'/../../../src/6zzzzzzzzzzzzzzzzzzzzzzzzzzzzzz_v838a_linaje_capas_data.js','w').write(js); print(len(js),tam)
