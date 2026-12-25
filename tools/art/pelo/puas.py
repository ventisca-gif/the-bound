"""Peinado «Púas rebeldes» (8.36): python3 tools/art/pelo/puas.py  → escribe src/…_v836b_pelo_puas.js
Mechones curvos con luz, a 2x, en 4 vistas. Usa el formato de src/6zz9zs_hair8_data.js (r8HD): se tiñe con cualquier color de pelo.
Los mechones se definen con (base, punta, ancho, curva) en el cuadro de 96x96 del cuerpo clásico (cabeza en 48,38)."""
import numpy as np, math, base64, json, os
W,H,OX,OY=168,164,36,40
YY,XX=np.mgrid[0:H,0:W].astype(float); XX+=.5; YY+=.5
def dil(m,n=1):
    for _ in range(n):
        q=m.copy(); q[1:]|=m[:-1]; q[:-1]|=m[1:]; q[:,1:]|=m[:,:-1]; q[:,:-1]|=m[:,1:]; m=q
    return m
def spike(img,al,b,t,w,pal,bend=0,k=.85,hl=True,glow=False):
    """mechón: de b a t, ancho w, curvado; luz arriba a la izquierda"""
    bx,by=b[0]+OX,b[1]+OY; tx,ty=t[0]+OX,t[1]+OY; dx,dy=tx-bx,ty-by; L=math.hypot(dx,dy) or 1; nx,ny=-dy/L,dx/L
    cx,cy=(bx+tx)/2+nx*bend,(by+ty)/2+ny*bend; best=np.full((H,W),1e9); T=np.zeros((H,W)); S=np.zeros((H,W)); LX=np.zeros((H,W))
    for i in range(61):
        u=i/60; px=(1-u)**2*bx+2*u*(1-u)*cx+u*u*tx; py=(1-u)**2*by+2*u*(1-u)*cy+u*u*ty
        gx=2*(1-u)*(cx-bx)+2*u*(tx-cx); gy=2*(1-u)*(cy-by)+2*u*(ty-cy); g=math.hypot(gx,gy) or 1; d=np.hypot(XX-px,YY-py); m=d<best
        best[m]=d[m]; T[m]=u; s=((XX-px)*-gy+(YY-py)*gx)/g; S[m]=s[m]; LX[m]=(-(-gy/g)*.75-(gx/g)*.66)
    hw=np.maximum(w/2*(1-T)**k,.55); M=best<=hw; M&=~((T>=1)&(best>.8)); sh=np.clip(S/hw,-1,1)*LX
    br=dil(M)&~M&al; img[br]=pal[0]
    c=np.full((H,W),2); c[sh>.28]=3; c[sh<-.35]=1; c[(sh<-.8)&(hw>2)]=0
    if hl: c[(sh>.45)&(sh<.95)&(T>.12)&(T<.55)]=4
    for q in range(5): img[M&(c==q)]=pal[q]
    al|=M
def cap(img,al,cx,cy,rx,ry,pal,cut=None):
    d=((XX-OX-cx)/rx)**2+((YY-OY-cy)/ry)**2; M=d<=1
    if cut is not None: M&=cut
    l=(XX-OX-cx)/rx*.6+(YY-OY-cy)/ry*.7; c=np.full((H,W),2); c[l<-.35]=3; c[l>.3]=1
    for q in (1,2,3): img[M&(c==q)]=pal[q]
    al|=M

# de frente: b = púas, f = flequillo (deja los dos ojos libres)
B=[((60,41),(78,46),9,2),((37,41),(18,46),9,-2),((60,37),(83,32),13,3),((37,37),(12,32),13,-3),((58,31),(79,15),15,3),((39,31),(15,16),15,-4),((53,27),(61,7),16,4),((44,28),(34,4.5),17,-4)]
F=[((37,28),(31,48),8,3),((60,28),(66,48),8,-3),((42,26),(37,39),8,2),((54,26),(60,39),8,-2),((51,25),(53,39),8,-1),((46,25),(47,44),8,1)]
SB=[((56,44),(75,54),11,3),((57,38),(85,42),14,4),((55,32),(83,21),16,5),((49,29),(71,8),17,5),((43,29),(48,4.5),15,3)]
SF=[((51,32),(47,48),10,1),((45,27),(42,39),8,1),((40,26),(33,38),8,1)]
NUCA=[((40,40),(33,58),12,-2),((56,40),(63,58),12,2),((48,40),(48,60),13,0)]
LARGO=dict(down=[((44,44),(41,72),14,-2),((52,44),(55,72),14,2),((38,42),(26,80),14,-4),((58,42),(70,80),14,4),((36,40),(20,68),11,-3),((60,40),(76,68),11,3)],left=[((52,42),(58,86),15,4),((55,42),(70,80),16,5),((57,40),(78,68),13,4)],up=[((37,42),(24,70),13,-3),((59,42),(72,70),13,3),((40,44),(31,80),15,-2),((56,44),(65,80),15,2),((48,44),(48,86),18,0)])
MED=((48,27),(49,5),13,1)                      # Play Store: una púa más en el centro (silueta propia)
PAL=[(v,)*3 for v in (14,62,122,176,232)]; OUT=(18,12,16)   # grises: el juego los cambia por los tonos del pelo elegido
def vista(d,largo,play):
    I=np.zeros((H,W,3),np.uint8); A=np.zeros((H,W),bool); xx=XX-OX; yy=YY-OY
    def dr(L):
        for b,t,w,c in L: spike(I,A,b,t,w,PAL,c)
    def borde():
        o=dil(A,2)&~A; I[o]=OUT; A[:]=A|o
    b=[MED]+B if play and d!='left' else B
    if d=='left': b=SB+([((46,28),(59,3.5),12,2)] if play else [])
    if d=='down':
        if largo: dr(LARGO[d]); borde(); A&=~((np.abs(xx-48)<13.5)&(yy>30)&(yy<62)); I[~A]=0
        cap(I,A,48,37,16.2,19,PAL,yy<31+((xx-48)/16)**2*4)
        h=np.zeros_like(I); a=np.zeros_like(A)
        for q in b: spike(h,a,*q[:3],PAL,q[3])
        a&=~((np.abs(xx-48)<14.2)&(yy>36.5+np.abs(xx-48)*.12)&(yy<60)); I[a]=h[a]; A|=a; dr(F)
    elif d=='left':
        if largo: dr(LARGO[d])
        cap(I,A,47,37,16,18.5,PAL,(yy<31)|(xx>47+(yy-31)*.18)&(yy<50)); dr(b); dr(SF)
    else:
        if largo: dr(LARGO[d])
        cap(I,A,48,38,16.5,19.5,PAL); m=lambda q:((96-q[0][0],q[0][1]),(96-q[1][0],q[1][1]),q[2],-q[3]); dr([m(q) for q in b]+NUCA+[((40,30),(37,48),9,-1),((56,30),(59,48),9,1),((48,27),(48,50),10,0)])
    hair=A.copy(); piel=np.zeros_like(A)
    if d!='up': piel=(np.abs(xx-(48 if d=='down' else 45))<(14 if d=='down' else 14))&(yy>31)&(yy<54)
    o1=dil(A)&~A; o2=dil(A,2)&~A; k=np.zeros((H,W),np.uint8); k[hair]=1; k[(I==np.array(OUT)).all(-1)&hair]=2
    q=o1&piel; I[q]=PAL[0]; k[q]=1; q=o2&~piel; I[q]=OUT; k[q]=2
    return I,k
def empaca(I,k,cx):
    ys=np.where(k.any(1))[0]; xs=np.where(k.any(0))[0]; y0,y1,x0,x1=ys[0],ys[-1]+1,xs[0],xs[-1]+1; pal=PAL+[OUT]; raw=bytearray(); n=0; pv=None
    for y in range(y0,y1):
        for x in range(x0,x1):
            v=(pal.index(tuple(int(q) for q in I[y,x])),int(k[y,x])) if k[y,x] else (0,0)
            if v==pv and n<255: n+=1
            else:
                if pv: raw+=bytes((n,*pv))
                pv,n=v,1
    raw+=bytes((n,*pv)); return dict(w=int(x1-x0),h=int(y1-y0),cx=float(cx+OX-x0),hy=float(38+OY-y0),radius=15,radiusY=16,pal=['#%02x%02x%02x'%c for c in pal],rle=base64.b64encode(raw).decode())
D={}
for nom,la,pl in (('puas',0,0),('puas_l',1,0),('puas_p',0,1),('puas_lp',1,1)):
    for i,d in enumerate(('down','up','left')): I,k=vista(d,la,pl); D[f'{nom}_{i}']=empaca(I,k,{'down':49,'up':49,'left':47}[d])
    D[f'{nom}_3']='espejo'
js="""'use strict';
// ============================================================
// 8.36 · PEINADO «PÚAS REBELDES» (pedido de Sergio, APK y Play Store). Generado con tools/art/pelo/puas.py: no editar a mano.
// Peinado detallado (r8HD, src/6zz9zt_hair8_detail.js): 4 vistas a 2x que se tiñen con el color de pelo y se ajustan a cada
// estructura de cuerpo. Corto para hombre y mujer, y largo para mujer. Play Store lleva una silueta propia (una púa más).
// Se añade al final de las listas: los peinados guardados no cambian.
// ============================================================
const PUAS_DATA = """+json.dumps({k:v for k,v in D.items() if v!='espejo'},separators=(',',':'))+""";
Object.assign(R8_HD_DATA, PUAS_DATA);
hookAround('r8HDFrame', (next, id, dir) => { if (dir !== 'right' || !/^puas/.test(id)) return next(id, dir);
  const key = id + '_3'; if (R8_HD_CACHE.has(key)) return R8_HD_CACHE.get(key); const S = next(id, 'left'); if (!S) return null;   // la derecha es el espejo de la izquierda
  const pixels = new Uint32Array(S.w * S.h), kinds = new Uint8Array(S.w * S.h); for (let y = 0; y < S.h; y++) for (let x = 0; x < S.w; x++) { const a = y * S.w + x, b = y * S.w + S.w - 1 - x; pixels[a] = S.pixels[b]; kinds[a] = S.kinds[b]; }
  const F = Object.assign({}, S, { cx: S.w - S.cx + 1, pixels, kinds }); R8_HD_CACHE.set(key, F); return F; });
{ const pl = typeof PLAY_EDITION !== 'undefined' && PLAY_EDITION ? 'p' : '', c = 'puas' + (pl && '_p'), l = 'puas_l' + pl, base = { cap: 'spiky', bang: 'messy', side: 2, back: 3 };
  const add = (T, n, id, x) => T.push(Object.assign({ n, r8HD: id, r8Base: id }, base, x));
  add(HS_M, L2('Púas rebeldes · detallado', 'Rebel spikes · detailed'), c); add(HS_F, L2('Púas rebeldes · detallado', 'Rebel spikes · detailed'), c);
  add(HS_F, L2('Púas rebeldes largas · detallado', 'Long rebel spikes · detailed'), l, { side: 4, back: 12 }); }
"""
R=os.path.join(os.path.dirname(os.path.abspath(__file__)),'../../..'); open(R+'/src/6zzzzzzzzzzzzzzzzzzzzzzzzzzzzzz_v836b_pelo_puas.js','w').write(js); print(len(js), {k:(v['w'],v['h'],v['hy']) for k,v in D.items() if v!='espejo'})
