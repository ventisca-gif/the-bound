from astado import *; from multiprocessing import Pool; import os
S=np.sin; TAU=2*np.pi
def lerpk(keys,t):
    n=len(keys)-1; ks=sorted({k for q in keys for k in q}); i=min(int(t*n),n-1); f=t*n-i; f=f*f*(3-2*f); return {k:keys[i].get(k,0)*(1-f)+keys[i+1].get(k,0)*f for k in ks}
def pose(a,i,n):
    if a=='idle':
        c=S(i/n*TAU); q=dict(lean=.02*c,nod=.03*S(i/n*TAU+1),aL=.05*c,aR=.05*c,sL=.03*c,sR=.03*c,eL=.08*c,eR=.08*c,cape=.04*c,gl=.35*c,lL=0,lR=0,crouch=.012*(1+c))
    elif a=='walk':
        u=i/n*TAU; s=S(u); c=np.cos(u); q=dict(lL=.62*s,lR=-.62*s,kL=.75*max(0,c),kR=.75*max(0,-c),aL=-.5*s,aR=.5*s,eL=.18-.15*s,eR=.18+.15*s,tw=.16*s,hy=-.1*s,lean=.07,roll=.045*c,nod=.05*S(2*u),cape=.12+.08*S(2*u+1),gl=.15)
    elif a=='atk':   # levanta los dos brazos y golpea el suelo
        K=[{},dict(aL=1.6,aR=1.6,eL=.7,eR=.7,lean=-.12,nod=-.1,gl=.5,cape=.1),dict(aL=2.75,aR=2.75,eL=.6,eR=.6,sL=-.1,sR=-.1,lean=-.24,nod=-.14,lL=.15,lR=-.1,gl=1.4,cape=.2),dict(aL=2.85,aR=2.85,eL=.65,eR=.65,lean=-.28,nod=-.15,lL=.2,lR=-.1,gl=1.8,cape=.24),dict(aL=1.15,aR=1.15,eL=.1,eR=.1,sL=-.2,sR=-.2,lean=.42,nod=-.3,lL=.4,lR=-.25,kL=.3,fz=.1,gl=.8,cape=-.2),dict(aL=.75,aR=.75,eL=.05,eR=.05,sL=-.22,sR=-.22,lean=.55,nod=-.4,lL=.45,lR=-.3,kL=.4,fz=.12,crouch=.05,gl=.4,cape=.35),dict(aL=.7,aR=.7,eL=.1,eR=.1,sL=-.2,sR=-.2,lean=.5,nod=-.35,lL=.42,lR=-.28,kL=.36,fz=.1,crouch=.04,cape=.2),dict(aL=.3,aR=.3,eL=.15,eR=.15,lean=.2,lL=.2,lR=-.12,fz=.04)]; q=dict(K[i])
    else: q=dict([dict(lean=-.3,nod=-.25,aL=.5,aR=.35,sL=.35,sR=.35,eL=.3,eR=.3,lL=.3,lR=-.15,fz=-.08,flash=.5,cape=.3),dict(lean=-.18,nod=-.1,aL=.3,aR=.2,sL=.2,sR=.2,eL=.2,lL=.2,lR=-.1,fz=-.05,cape=.15)][i])
    B=bones({**q,'bob':0},0,0); low=min((B['sn'+k][0]@V(0,-.36,z)+B['sn'+k][1])[1] for k in 'LR' for z in (-.1,.2)); q['bob']=float(-low-q.get('crouch',0)*0)
    return q
AN=[('idle',4),('walk',8),('atk',8),('hurt',1)]; YAW={'down':0,'left':-1.05,'up':np.pi}
def job(j): d,a,i,n=j; f=f'fr21/{d}_{a}_{i}.png'; frame(pose(a,i,n),YAW[d]).save(f)
if __name__=='__main__':
    os.makedirs('fr21',exist_ok=True); J=[(d,a,i,n) for d in YAW for a,n in AN for i in range(n)]
    with Pool(4) as p: p.map(job,J,1)
    c=24; o=Image.new('RGBA',(W*c,H*4),(0,0,0,0)); 
    for r,d in enumerate(('down','left','right','up')):
        k=0
        for a,n in AN:
            for i in range(n):
                im=Image.open(f"fr21/{'left' if d=='right' else d}_{a}_{i}.png")
                if d=='right': im=im.transpose(0)
                o.paste(im,(k*W,r*H)); k+=1
    o.save('atlas21.png'); a=np.array(o)[...,3]>0; print('px en bordes:',[int(a[r*H:(r+1)*H,k*W:(k+1)*W][[0,-1],:].sum()+a[r*H:(r+1)*H,k*W:(k+1)*W][:,[0,-1]].sum()) for r in range(4) for k in range(c)])
    s=Image.new('RGBA',(W*8,H*4),(110,140,80,255))
    for r,(d,a) in enumerate((('left','walk'),('left','atk'),('down','atk'),('up','walk'))):
        for i in range(8): s.alpha_composite(Image.open(f'fr21/{d}_{a}_{i}.png'),(i*W,r*H))
    s.save('chk.png')
