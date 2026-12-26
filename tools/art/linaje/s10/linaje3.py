"""8.39 · datos de Colmillo Blanco (13), Colmillo Dorado (14) y Titán de Ceniza (15) del Linaje Estelar.
Dentro de la carpeta donde af/cuerpos.py dejó los cuerpos:  python3 <repo>/tools/art/linaje/s10/linaje3.py  -> src/…_v839a_linaje3_data.js
  LINAJE_CAP[13/14]: pelo y cola para el cuerpo del jugador (igual que capas.py).
  LINAJE_HOJA[13/14/15]: cuerpo musculoso; r[genero*3+vista] = [fila, ancho, alto, dx, dy]; 16 cuadros: 0-7 camina, 8-11 pega, 12-15 respira."""
import sys,os,io,json,base64; AQ=os.path.dirname(os.path.abspath(__file__)); sys.path[:0]=[AQ,AQ+'/../af']
from s10 import *
from multiprocessing import Pool
VI=('down','left','up'); NM=list(FORMAS)
def zc(j): n,g,d,f=j; return capas9(g,n,d,f)
def zh(j):
    n,g,d,c=j; f,an,at=(c,True,-1) if c<8 else ((c-8)*2,False,c-8) if c<12 else ((c-12)*2,False,-1); I,A,dy=mus(g,n,d,f,an,at)
    R=np.zeros((H,W,4),np.uint8); R[A,:3]=I[A]; R[A,3]=255
    if FORMAS[n]['k']=='s10': R=brillo(I,A,d,f,dy)
    if at>=0:   # el cuerpo se echa atrás y se lanza hacia donde pega
        e=(-2,4,5,1)[at]; R=np.roll(R,{'down':(e,0),'left':(0,-e),'up':(-e,0)}[d],(0,1)); q=R[...,3]>0; assert not (q[0].any() and q[-1].any()) and not (q[:,0].any() and q[:,-1].any()),(n,g,d,at)
    return R
def png(M):   # RGBA con paleta de 255 colores
    m=M[...,3]>0; cols,inv=np.unique(M[m],axis=0,return_inverse=True); assert len(cols)<256,len(cols); ix=np.zeros(m.shape,np.uint8); ix[m]=inv.ravel()+1; im=Image.fromarray(ix,'P'); im.putpalette([0,0,0]+cols[:,:3].ravel().tolist()); b=io.BytesIO(); im.save(b,'PNG',transparency=bytes([0]+cols[:,3].tolist()),optimize=True); return 'data:image/png;base64,'+base64.b64encode(b.getvalue()).decode()
def rgba(p): R=np.zeros((H,W,4),np.uint8); R[p[1],:3]=p[0][p[1]]; R[p[1],3]=255; return R
def lamina(G):   # G[capa][k] = cuadros RGBA
    ya={}; filas=[]; rec=[]; y=0
    for c in G:
        rr=[]
        for fr in c:
            u=np.any([a[...,3]>0 for a in fr],0)
            if not u.any(): rr.append(0); continue
            r=np.where(u.any(1))[0]; k=np.where(u.any(0))[0]; y0,y1,x0,x1=r[0],r[-1]+1,k[0],k[-1]+1; I=np.concatenate([a[y0:y1,x0:x1] for a in fr],1); key=I.tobytes()
            if key not in ya: ya[key]=y; filas.append(I); y+=int(y1-y0)
            rr.append([ya[key],int(x1-x0),int(y1-y0),int(x0),int(y0)])
        rec.append(rr)
    w=max(i.shape[1] for i in filas); M=np.zeros((y,w,4),np.uint8); q=0
    for i in filas: M[q:q+len(i),:i.shape[1]]=i; q+=len(i)
    return png(M),rec,(w,y)
if __name__=='__main__':
    p=Pool(4); cap_=[]; ho=[]; au=[]; inf=[]
    for n in NM[:2]:
        Q=p.map(zc,[(n,g,d,f) for g in 'mf' for d in VI for f in (0,2,4,6)]); g4=lambda c,k_:[[rgba(Q[k*4+f][c]) for f in range(4)] for k in range(k_)]; s,r,t=lamina([g4(0,6),g4(1,6),g4(2,3)]); cap_.append(dict(s=s,r=r)); inf.append((*t,len(s)//1000))
    for n in NM:
        Q=p.map(zh,[(n,g,d,c) for g in 'mf' for d in VI for c in range(16)],4); s,r,t=lamina([[Q[k*16:k*16+16] for k in range(6)]]); ho.append(dict(s=s,r=r[0])); inf.append((*t,len(s)//1000))
        S=FORMAS[n]; M=np.concatenate([aura(S['aura'],f,6,1.34 if S['k']=='s10' else 1.1,n)[::2,::2] for f in range(6)],1); q=M[...,3]>0; R=np.zeros((*q.shape,4),np.uint8); R[q,:3]=(M[q][:,:3]//4*4).clip(0,255); R[q,3]=255; au.append(png(R))
    js="'use strict';\n// 8.39 · tres formas más del Linaje Estelar (solo APK de amigos, NUNCA en Play Store). Generado con tools/art/linaje/s10/linaje3.py: no editar a mano.\nLINAJE_IMG.push(0, 0, 0);\nLINAJE_AURA.push("+json.dumps(au)[1:-1]+");\n"+''.join(f"LINAJE_CAP[{13+i}] = {json.dumps(c,separators=(',',':'))};\n" for i,c in enumerate(cap_))+"const LINAJE_HOJA = [];\n"+''.join(f"LINAJE_HOJA[{13+i}] = {json.dumps(c,separators=(',',':'))};\n" for i,c in enumerate(ho))
    open(AQ+'/../../../../src/6zzzzzzzzzzzzzzzzzzzzzzzzzzzzzz_v839a_linaje3_data.js','w').write(js); print(len(js),inf,[len(a) for a in au])
    # muestra del ataque y de las capas
    S_=Image.new('RGB',(W*8,H*6),(60,66,84))
    for i,n in enumerate(NM):
        for k,(g,d) in enumerate((('m','up'),('f','left'))):
            for c in range(4): R=Image.fromarray(zh((n,g,d,8+c))); S_.paste(R,((c+4*k)*W,i*H),R)
        for c,d in enumerate(VI):
            R=Image.fromarray(zh((n,'m',d,10))); S_.paste(R,(c*W,(3+i)*H),R)
    S_.save('s10_ataque.png')
