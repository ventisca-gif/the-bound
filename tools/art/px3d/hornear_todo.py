# python3 hornear_todo.py carpeta [ids]  -> hornea cada enemigo: carpeta/<id>.webp + <id>.json (20 columnas × 3 filas; ver hornear.py)
import sys,json,os,io; from prueba import *
from hornear import hornear
F_=[('idle',4),('walk',8),('atk',7),('hurt',1)]
def cuadro(j): id,ppu,a,i,d,W,H,cx,by=j; return np.array(shot(build(id,a,i,dict(AN)[a]),d,W,H,ppu,cx,by))
def caja(j):   # contorno del cuadro en unidades, a baja resolución
    id,a,i,d=j; q=20; y,x=np.where(np.array(shot(build(id,a,i,dict(AN)[a]),d,q*8,q*7,q,q*4,q*5,1))[...,3]>0); return max(q*4-x.min(),x.max()+1-q*4)/q,(q*5-y.min())/q,(y.max()+1-q*5)/q
NO={'reyslime','slime_espora','nube_viva','dawn_alvida','renegado_il'}
PPU=dict(bw_dron=62,bw_droncito=52,bw_doctor=46,bw_hamster=70,bw_sapo=74,bw_cacatua=70,bw_leviacoraza=84,bw_amasijo=62,bw_momia_roja=80)   # 8.49: tamaño de la muestra que aprobó Ventisca
if __name__=='__main__':
    out=sys.argv[1]; os.makedirs(out,exist_ok=True); ids=sys.argv[2].split(',') if len(sys.argv)>2 else [i for i in REG if i not in NO]
    with Pool(4) as P:
        for id in ids:
            if len(sys.argv)<3 and os.path.exists(f'{out}/{id}.json'): continue
            ppu=PPU.get(id) or fit(id,*[v*esc(id) for v in size(id)]); K=[(id,a,i,d) for d in ('down','left','up') for a,n in F_ for i in range(n)]; B=np.array(P.map(caja,K,4)).max(0)+.12; W=int(B[0]*ppu)*2+4; by=int(B[1]*ppu)+3; H=by+int(max(B[2],.05)*ppu)+4; R=P.map(cuadro,[(id,ppu,a,i,d,W,H,W//2,by) for _,a,i,d in K],1)
            A=np.stack(R).reshape(3,20,H,W,4); A=np.concatenate([A[:,:19],A[:,:1],A[:,19:]],1); im=Image.fromarray(A.transpose(0,2,1,3,4).reshape(3*H,21*W,4)); im2,b,q=hornear(im,W,H,W//2,by); open(f'{out}/{id}.webp','wb').write(b)
            m=io.BytesIO(); im2.crop((15*q['w'],0,16*q['w'],q['h'])).resize((q['w']//2,q['h']//2),Image.BOX).save(m,'webp',lossless=True,quality=100,method=6); open(f'{out}/{id}.mini.webp','wb').write(m.getvalue()); json.dump(q,open(f'{out}/{id}.json','w')); print(id,q,len(b),len(m.getvalue()),flush=True)
