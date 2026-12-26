"""8.40 · datos del Infinito (forma 16 del Linaje Estelar): melena, cuerpo musculoso y efectos.
Dentro de la carpeta de los cuerpos: python3 <repo>/tools/art/linaje/inf/datos_inf.py -> src/…_v840a_infinito_data.js
LINAJE_INF[g] = { s, B[vista], N[vista], M[vista], C[vista], y[vista][col] }: B melena de detrás con su resplandor, N/M pelo de delante para el cuerpo normal / musculoso (6 cuadros), C cuerpo musculoso (27 columnas, sin pelo), O sus brazos en alto sueltos (esfera ×2 y salto), y cuánto baja la cabeza en cada una. Cada tira = [fila, ancho, alto, dx, dy].
LINAJE_SOMBRA = hoja pequeña con solo la silueta (hombre arriba, mujer abajo; 6 cuadros): lo único que carga el menú.
LINAJE_FX = { s, k: { nombre: [fila, ancho, alto, cuadros] } }."""
import sys,os; AQ=os.path.dirname(os.path.abspath(__file__)); sys.path[:0]=[AQ]
from inf import *; import fx,io,base64,json
NF=6; VI=('down','left','up'); COL=[(f,True,None) for f in range(8)]+[(f*2,False,None) for f in range(4)]+[(2,False,q) for q in ('ma0','ma1','ma2','ma3','kc0','kc1','kf0','kf1','gu0','gu1','gt0','gt1','gr0','gr1','tp0')]
fh=lambda k:k*8/NF
def dy0(g,d,mu): return mus(g,'INFINITO',d,0)[2] if mu else 22
def zb(j):
    g,d,k=j; f=fh(k); I,A=melena(d,g,f)
    for mu in (0,1): a=delante(g,d,f,dy0(g,d,mu))[1]; A|=a if not mu else np.zeros_like(a)
    R=np.zeros((H2,W2,4),np.uint8); I2,A2=melena(d,g,f); D=distance_transform_edt(~A); p=.5+.5*math.sin(2*math.pi*k/NF)
    for n,c,al in ((10+2*p,(214,120,20),66),(5.5+p,(250,176,40),112),(2.3,(255,232,130),184)): R[D<=n]=(*c,al)
    R[A&~A2]=(*CT[1],255); R[A2,:3]=I2[A2]; R[A2,3]=255; return R
def zf(j): g,d,k,mu=j; I,A=delante(g,d,fh(k),dy0(g,d,mu)); R=np.zeros((H2,W2,4),np.uint8); R[A,:3]=I[A]; R[A,3]=255; return R
def zc(j): g,d,c=j; f,an,po=COL[c]; I,A,dy=mus(g,'INFINITO',d,f,an,-1,po); R=np.zeros((H,W,4),np.uint8); R[A,:3]=I[A]; R[A,3]=255; return R,dy-dy0(g,d,1)
def zs(j):
    """silueta: negra con un filo de luz violeta; dentro, la del cuerpo apenas más clara para que se entienda que es una persona"""
    g,k=j; f=fh(k); I,A=melena('down',g,f); A=A|delante(g,'down',f,22)[1]|base(g,'down',2,False,False)[1]; fl=round(5+2*math.sin(2*math.pi*k/NF)); A=np.roll(A,-fl,0); D=distance_transform_edt(~A); R=np.zeros((H2,W2,4),np.uint8)
    for n,c,al in ((9,(96,60,190),70),(5,(150,104,240),120),(2,(214,186,255),220)): R[D<=n]=(*c,al)
    R[A]=(8,6,14,255); b=np.roll(base(g,'down',2,False,False)[1]&~delante(g,'down',f,22)[1],-fl,0); R[b]=(66,48,118,255); R[b&~dil(~b)]=(26,19,44,255); return R
def zo(j): g,d,q=j; dy=mus(g,'INFINITO',d,2,False,-1,q)[2]; I,A=mus.sobre; R=np.zeros((H,W,4),np.uint8); R[A,:3]=I[A]; R[A,3]=255; return R
def png(M):
    m=M[...,3]>0; cols,inv=np.unique(M[m],axis=0,return_inverse=True); assert len(cols)<256,len(cols); ix=np.zeros(m.shape,np.uint8); ix[m]=inv.ravel()+1; im=Image.fromarray(ix,'P'); im.putpalette([0,0,0]+cols[:,:3].ravel().tolist()); b=io.BytesIO(); im.save(b,'PNG',transparency=bytes([0]+cols[:,3].tolist()),optimize=True); return 'data:image/png;base64,'+base64.b64encode(b.getvalue()).decode()
def tiras(T):
    """T: lista de tiras (cuadros iguales) -> hoja y [fila, ancho, alto, dx, dy]"""
    F=[]; R=[]; y=0
    for fr in T:
        u=np.any([a[...,3]>0 for a in fr],0); r=np.where(u.any(1))[0]; k=np.where(u.any(0))[0]; I=np.concatenate([a[r[0]:r[-1]+1,k[0]:k[-1]+1] for a in fr],1); F.append(I); R.append([y,int(k[-1]-k[0]+1),int(r[-1]-r[0]+1),int(k[0]),int(r[0])]); y+=len(I)
    M=np.zeros((y,max(i.shape[1] for i in F),4),np.uint8); q=0
    for i in F: M[q:q+len(i),:i.shape[1]]=i; q+=len(i)
    return M,R
if __name__=='__main__':
    p=Pool(4); G={}
    jb=[(g,d,k) for g in 'mf' for d in VI for k in range(NF)]; jf=[(g,d,k,mu) for g in 'mf' for mu in (0,1) for d in VI for k in range(NF)]; jc=[(g,d,c) for g in 'mf' for d in VI for c in range(len(COL))]
    B=dict(zip(jb,p.map(zb,jb,2))); F=dict(zip(jf,p.map(zf,jf,2))); C=dict(zip(jc,p.map(zc,jc,4))); jo=[(g,d,q) for g in 'mf' for d in VI for q in ('gu0','gu1','tp0')]; O=dict(zip(jo,p.map(zo,jo)))
    for g in 'mf':
        M,R=tiras([[B[(g,d,k)] for k in range(NF)] for d in VI]+[[F[(g,d,k,mu)] for k in range(NF)] for mu in (0,1) for d in VI]); M2,R2=tiras([[C[(g,d,c)][0] for c in range(len(COL))] for d in VI]+[[O[(g,d,q)] for q in ('gu0','gu1','tp0')] for d in VI]); s,t=png(M),png(M2)
        G[g]=dict(s=s,t=t,B=R[:3],N=R[3:6],M=R[6:9],C=R2[:3],O=R2[3:],y=[[int(C[(g,d,c)][1]) for c in range(len(COL))] for d in VI]); print(g,M.shape,len(s)//1000,M2.shape,len(t)//1000,G[g]['y'])
    T=fx.todos(); y=0; K={}; FI=[]
    for k,fr in T.items(): I=np.concatenate(fr,1); K[k]=[y,fr[0].shape[1],fr[0].shape[0],len(fr)]; FI.append(I); y+=len(I)
    M=np.zeros((y,max(i.shape[1] for i in FI),4),np.uint8); q=0
    for i in FI: M[q:q+len(i),:i.shape[1]]=i; q+=len(i)
    SO=p.map(zs,[(g,k) for g in 'mf' for k in range(NF)]); so=png(np.concatenate([np.concatenate(SO[:NF],1),np.concatenate(SO[NF:],1)],0)); print('sombra',len(so)//1000)
    s=png(M); print('fx',M.shape,len(s)//1000)
    js="'use strict';\n// 8.40 · INFINITO (forma 16 del Linaje Estelar; solo APK de amigos, NUNCA en Play Store). Generado con tools/art/linaje/inf/datos_inf.py: no editar a mano.\nconst LINAJE_INF = "+json.dumps(G,separators=(',',':'))+";\nconst LINAJE_FX = "+json.dumps(dict(s=s,k=K),separators=(',',':'))+";\nconst LINAJE_SOMBRA = "+json.dumps(so)+";\nLINAJE_IMG.push(0); LINAJE_AURA.push(0);\n"
    open(AQ+'/../../../../src/6zzzzzzzzzzzzzzzzzzzzzzzzzzzzzz_v840a_infinito_data.js','w').write(js); print(len(js))
