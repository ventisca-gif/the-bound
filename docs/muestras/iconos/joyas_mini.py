# 8.07: miniaturas de las 12 joyas HD para dibujarlas sobre el personaje (TZJ_MINI). Ejecutar después de joyas.py.
from PIL import Image
import json, base64, colorsys, os
os.chdir('/home/claude/the-bound/docs/muestras/iconos')
d=json.load(open('joyas_16.json')); out={}
rings={'rz9_tz_dunas','rz9_tz_astral','rz9_tz_umbrio','rz9_tz_fungico','rz9_tz_tormenta','rz9_tz_solar'}
prev=Image.new('RGBA',(12*110,110),(70,90,60,255))
for n,k in enumerate(d['ids']):
    im=Image.open('out_joyas/%s.png'%k).convert('RGBA'); W,H=im.size
    if k in rings: c=im; T=5
    else: c=im.crop((int(W*.18),int(H*.38),int(W*.82),H)); T=6
    bb=c.getchannel('A').point(lambda v:255 if v>60 else 0).getbbox(); c=c.crop(bb)
    r=min(T/c.width,T/c.height); w,h=max(1,round(c.width*r)),max(1,round(c.height*r)); fx,fy=c.width/w,c.height/h
    raw=bytearray(); mini=Image.new('RGBA',(w,h),(0,0,0,0)); px=c.load()
    for j in range(h):
        for i in range(w):
            acc={};n_=0;t_=0
            for y in range(int(j*fy),max(int(j*fy)+1,int((j+1)*fy))):
                for x in range(int(i*fx),max(int(i*fx)+1,int((i+1)*fx))):
                    t_+=1; R,G,B,A=px[x,y]
                    if A<110: continue
                    n_+=1; hh,ll,ss=colorsys.rgb_to_hls(R/255,G/255,B/255)
                    if ll<0.16: wgt=0.01
                    elif ll>0.9: wgt=0.3
                    else: wgt=0.6+ss
                    q=(R//24,G//24,B//24); a=acc.setdefault(q,[0,0,0,0]); a[0]+=R*wgt;a[1]+=G*wgt;a[2]+=B*wgt;a[3]+=wgt
            if acc and n_*2>=t_:
                a=max(acc.values(),key=lambda v:v[3]); best=(int(a[0]/a[3]),int(a[1]/a[3]),int(a[2]/a[3]))
                raw+=bytes(best+(255,)); mini.putpixel((i,j),best+(255,))
            else: raw+=bytes((0,0,0,0))
    out[k]=[w,h,base64.b64encode(bytes(raw)).decode()]
    prev.alpha_composite(mini.resize((w*16,h*16),Image.NEAREST),(n*110+5,5))
json.dump(out,open('joyas_mini.json','w')); prev.save('/tmp/minis.png'); print('ok')
