"""Paso 2: python3 tools/art/linaje/linaje.py carpeta_temporal  → escribe src/…_v836c_linaje_data.js
Una lámina por forma (4 columnas de pelo en movimiento; filas: hombre/mujer × frente, perfil, espalda) y otra de auras a mitad de tamaño."""
from fases import *
import io,base64,json
from multiprocessing import Pool
def png(rgb,a):
    cols,inv=np.unique(rgb[a],axis=0,return_inverse=True); assert len(cols)<256,len(cols)
    ix=np.zeros(a.shape,np.uint8); ix[a]=inv.ravel()+1; im=Image.fromarray(ix,'P'); im.putpalette([0,0,0]+cols.ravel().tolist()); b=io.BytesIO(); im.save(b,'PNG',transparency=0,optimize=True); return 'data:image/png;base64,'+base64.b64encode(b.getvalue()).decode()
def z(j): return sprite(j[1],FORM[j[0]],j[2],'idle0',j[3])
if __name__=='__main__':
    J=[(i,g,d,f) for i in range(1,9) for g in 'mf' for d in ('down','left','up') for f in (0,2,4,6)]
    with Pool(4) as p: R=p.map(z,J)
    out=[]
    for i in range(8):
        q=R[i*24:i*24+24]; I=np.concatenate([np.concatenate([q[r*4+c][0] for c in range(4)],1) for r in range(6)],0); A=np.concatenate([np.concatenate([q[r*4+c][1] for c in range(4)],1) for r in range(6)],0); out.append(png(I,A))
    # auras: 6 cuadros, a 1/2 (los bloques son de 2 px); la transparencia la pone el juego
    AU=[]
    for i in range(1,9):
        fr=[aura(FORM[i][5],f,6,1.06 if FORM[i][1]=='ss3' else 1,i)[::2,::2] for f in range(6)]; M=np.concatenate(fr,1); rgb=(M[...,:3]//4*4).clip(0,255).astype(np.uint8); AU.append(png(rgb,M[...,3]>0))
    js="'use strict';\n// 8.36 · láminas del Linaje Estelar (solo APK de amigos, NUNCA en Play Store). Generado con tools/art/linaje/: no editar a mano.\nconst LINAJE_IMG = "+json.dumps([0]*8)+";   // 8.38: el cuerpo lo dibuja el motor; el pelo y la cola están en LINAJE_CAP (capas.py)\nconst LINAJE_AURA = "+json.dumps(AU)+";\n"
    R_=os.path.join(os.path.dirname(os.path.abspath(__file__)),'../../..'); open(R_+'/src/6zzzzzzzzzzzzzzzzzzzzzzzzzzzzzz_v836c_linaje_data.js','w').write(js); print(len(js),[len(x) for x in out],[len(x) for x in AU])
