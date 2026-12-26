"""Paso 2 de las 5 formas de la 8.37: python3 linaje2.py  (en la carpeta donde cuerpos.py dejó los cuerpos) → src/…_v837a_linaje2_data.js
4 formas con 4 cuadros de pelo, y la de cuerpo gigante con su caminata a botes de 8 cuadros."""
from af import *
import io,base64,json
from multiprocessing import Pool
def png(rgb,a):
    cols,inv=np.unique(rgb[a],axis=0,return_inverse=True); assert len(cols)<256,len(cols)
    ix=np.zeros(a.shape,np.uint8); ix[a]=inv.ravel()+1; im=Image.fromarray(ix,'P'); im.putpalette([0,0,0]+cols.ravel().tolist()); b=io.BytesIO(); im.save(b,'PNG',transparency=0,optimize=True); return 'data:image/png;base64,'+base64.b64encode(b.getvalue()).decode()
def z(j): i,g,d,f=j; return g4(g,d,f,True) if i==4 else spr(g,AF[i],d,f)
def vaho(f,N=8):
    """vapor detrás y polvo al caer, a mitad de tamaño y con 4 niveles de transparencia"""
    v=vapor(f,N,False)[::2,::2]; sal,cae,h,co=paso(f); yy=YY[::2,::2]-OY; xx=XX[::2,::2]-OX
    for edad in (0,1,2):                              # polvo a los lados de los pies: sale al caer y se abre
        if (f-edad)%4==0:
            for s in (-1,1):
                for q in range(3): m=((xx-48-s*(24+edad*7+q*7))/(6.5-q*1.4))**2+((yy-107+edad*2+q*1.5)/(4.6-q))**2<=1; v[m]=(214,206,214,(.9,.65,.4)[edad])
    v[...,3]=np.round(v[...,3]*4)/4; v[v[...,3]==0]=0; r=(v[...,:3]//8*8).clip(0,255); return np.dstack([r,v[...,3]*255]).astype(np.uint8)
def png4(M): b=io.BytesIO(); Image.fromarray(M,'RGBA').save(b,'PNG',optimize=True); return 'data:image/png;base64,'+base64.b64encode(b.getvalue()).decode()
if __name__=='__main__':
    out=[]; AU=[]
    with Pool(4) as p:
        for i in range(5):
            fs=range(8) if i==4 else (0,2,4,6); n=len(fs); q=p.map(z,[(i,g,d,f) for g in 'mf' for d in ('down','left','up') for f in fs])
            I,A=[np.concatenate([np.concatenate([q[r*n+c][k] for c in range(n)],1) for r in range(6)],0) for k in (0,1)]; out.append(png(I,A))
        for i in range(4):
            M=np.concatenate([aura(AF[i][5],f,6,1.08,AF[i][0])[::2,::2] for f in range(6)],1); AU.append(png((M[...,:3]//4*4).clip(0,255).astype(np.uint8),M[...,3]>0))
        AU.append(png4(np.concatenate(p.map(vaho,range(8)),1)))
    js="'use strict';\n// 8.37 · cinco formas más del Linaje Estelar (solo APK de amigos, NUNCA en Play Store). Generado con tools/art/linaje/af/: no editar a mano.\nLINAJE_IMG.push("+json.dumps([0]*4+out[4:])[1:-1]+");\nLINAJE_AURA.push("+json.dumps(AU)[1:-1]+");\n"
    open('/home/user/the-bound/src/'+'6zzzzzzzzzzzzzzzzzzzzzzzzzzzzzz_v837a_linaje2_data.js','w').write(js); print(len(js),[len(x) for x in out],[len(x) for x in AU])
