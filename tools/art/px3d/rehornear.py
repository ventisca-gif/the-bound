# python3 rehornear.py carpeta ids  -> vuelve a hornear enemigos que ya están en el juego (p. ej. gesto nuevo) al mismo tamaño exacto de su hoja actual:
# mide el reposo de frente de la hoja publicada (src/*_v824a_px3_data*.js) y busca la escala que lo repite.
import sys,re,glob,io,json,base64; from hornear_todo import *
from px3d import fit
def viejo(id):
    for f in glob.glob('../../../src/*_v824a_px3_data*.js'):
        for l in open(f):
            if l.startswith(f"PX3_SRC['{id}']"):
                g=lambda k:int(re.search(r'\b'+k+r': (\d+)',l).group(1)); w,h,c=g('w'),g('h'),g('c'); a=np.array(Image.open(io.BytesIO(base64.b64decode(re.search(r" src: 'data:image/webp;base64,([^']+)'",l).group(1)))).convert('RGBA'))[...,3]>0
                k=15; r=3*(k//c); s=a[r*h:(r+1)*h,(k%c)*w:(k%c+1)*w]; y,x=np.where(s); return y.max()-y.min()+1,x.max()-x.min()+1
def mide(j): id,p=j; y,x=np.where(np.array(shot(build(id,'idle',0,4),'down',int(p*8),int(p*7),p,p*4,p*5))[...,3]>0); return y.max()-y.min()+1,x.max()-x.min()+1
if __name__=='__main__':
    out=sys.argv[1]; os.makedirs(out,exist_ok=True)
    with Pool(4) as P:
        for id in sys.argv[2].split(','):
            if os.path.exists(f'{out}/{id}.json'): continue
            H0=viejo(id); p=40.
            for _ in range(3): h=mide((id,p)); p*=H0[0]/h[0]
            cand=[p*(1+k*.004) for k in range(-3,4)]; R=P.map(mide,[(id,q) for q in cand]); ppu=min(zip(cand,R),key=lambda t:abs(t[1][0]-H0[0])*2+abs(t[1][1]-H0[1])+abs(t[0]-p)/p)[0]
            K=[(id,a,i,d) for d in ('down','left','up') for a,n in F_ for i in range(n)]; B=np.array(P.map(caja,K,4)).max(0)+.12; W=int(B[0]*ppu)*2+4; by=int(B[1]*ppu)+3; H=by+int(max(B[2],.05)*ppu)+4; R=P.map(cuadro,[(id,ppu,a,i,d,W,H,W//2,by) for id,a,i,d in K],1)
            A=np.stack(R).reshape(3,20,H,W,4); A=np.concatenate([A[:,:19],A[:,:1],A[:,19:]],1); im=Image.fromarray(A.transpose(0,2,1,3,4).reshape(3*H,21*W,4)); im2,b,q=hornear(im,W,H,W//2,by); open(f'{out}/{id}.webp','wb').write(b)
            m=io.BytesIO(); im2.crop((15*q['w'],0,16*q['w'],q['h'])).resize((q['w']//2,q['h']//2),Image.BOX).save(m,'webp',lossless=True,quality=100,method=6); open(f'{out}/{id}.mini.webp','wb').write(m.getvalue()); json.dump(q,open(f'{out}/{id}.json','w')); print(id,H0,mide((id,ppu)),round(ppu,2),q,len(b)//1024,'KB',flush=True)
