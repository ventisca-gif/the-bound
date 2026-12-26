import sys,os; sys.path[:0]=[os.path.dirname(__file__),os.path.join(os.path.dirname(__file__),'..','af')]
from s10 import *
from hojas import BG,lab,FB,FS
from multiprocessing import Pool
NM=list(FORMAS)
def z(j): g,n,d,f,au,an=j; return celda10(g,n,d,f,8,BG,au,an)
def fila(R,k): return Image.fromarray(np.concatenate(R,1)).resize((W*len(R)*k,H*k),0)
if __name__=='__main__':
    p=Pool(4); modo=sys.argv[2] if len(sys.argv)>2 else 'fijo'
    R=p.map(z,[(g,n,'down',2,True,False) for n in NM for g in 'mf']); S=Image.new('RGB',(W*4+W*4+30,H*2*2+30),(12,10,18)); 
    cw,ch=W*4,H*2
    S=Image.new('RGB',(cw+12,(ch+6)*3+6),(12,10,18))
    for i,n in enumerate(NM): c=fila(R[i*2:i*2+2],2); lab(c,n,(12,8),FB); S.paste(c,(6,6+i*(ch+6)))
    S.save('s10_1_frente.png')
    R=p.map(z,[(g,n,d,2,False,False) for n in NM for g,d in (('m','left'),('f','left'),('m','up'),('f','up'))]); S=Image.new('RGB',(W*8+12,(ch+6)*3+6),(12,10,18))
    for i,n in enumerate(NM): c=fila(R[i*4:i*4+4],2); lab(c,n,(12,8),FB); S.paste(c,(6,6+i*(ch+6)))
    S.save('s10_2_perfil_y_espalda.png')
    # caminata
    R=p.map(z,[(g,n,d,f,False,True) for n in NM for g,d in (('m','down'),('f','left')) for f in range(8)]); S=Image.new('RGB',(W*8,H*6))
    for i in range(6): S.paste(fila(R[i*8:i*8+8],1),(0,i*H))
    S.save('s10_caminata.png')
    pl=[('down',f%8,True,False) for f in range(12)]+[('down',f%8,True,True) for f in range(16)]+[('left',f%8,True,True) for f in range(16)]+[('up',f%8,True,True) for f in range(8)]
    J=sorted(set((g,n,*q) for q in pl for g in 'mf' for n in NM)); D=dict(zip(J,p.map(z,J))); fr=[]
    for q in pl:
        a=np.concatenate([np.concatenate([D[(g,n,*q)] for n in NM],1) for g in 'mf'],0); im=Image.fromarray(a).resize((W*6,H*4),0)
        for i,n in enumerate(NM): lab(im,n,(i*W*2+12,8),FB)
        fr.append(im)
    pq=Image.fromarray(np.concatenate([np.array(fr[i]) for i in (0,20,34,48)],0)).quantize(200,dither=0); fr=[i.quantize(palette=pq,dither=0) for i in fr]
    fr[0].save('s10_3_animado.gif',save_all=True,append_images=fr[1:],duration=100,loop=0); print(os.path.getsize('s10_3_animado.gif')/1e6)
