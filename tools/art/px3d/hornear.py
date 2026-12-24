# Hoja de fotogramas (N columnas x filas abajo/izquierda/[derecha]/arriba, celdas W x H; columnas = idle 4, walk 8, atk 8, hurt 1) -> recorte común, 3 filas y webp sin pérdida en un JS del juego.
# python3 hornear.py hoja.png W H cx base id salida.js   (cx, base = punto del suelo dentro de la celda)
import sys,io,base64; import numpy as np; from PIL import Image
# orden en el juego: walk 0-7, atk 8-14 + reposo 0 (15), idle 15-18, hurt 19 = 20 columnas (menos de 4096 px de ancho)
ORD=[*range(4,12),*range(12,19),0,1,2,3,20]
def hornear(img,W,H,cx,base):
    a=np.array(img.convert('RGBA')); rows=a.shape[0]//H; pick=[0,1,rows-1]; N=len(ORD); f=np.stack([[a[r*H:(r+1)*H,k*W:(k+1)*W] for k in ORD] for r in pick]); f[f[...,3]==0]=0
    m=f[...,3].any((0,1)); xs=np.where(m.any(0))[0]; ys=np.where(m.any(1))[0]; h=int(max(cx-xs[0],xs[-1]+1-cx))+1; h+=h&1; y0=int(ys[0])-1; y0-=(base-y0)&1; y1=int(ys[-1])+2; y1+=(y1-y0)&1   # simétrico en x: la fila derecha es el espejo
    o=np.zeros((3,N,y1-y0,2*h,4),np.uint8); sx0,sx1=max(0,cx-h),min(W,cx+h); sy0,sy1=max(0,y0),min(H,y1); o[:,:,sy0-y0:sy1-y0,sx0-(cx-h):sx1-(cx-h)]=f[:,:,sy0:sy1,sx0:sx1]
    im=Image.fromarray(o.transpose(0,2,1,3,4).reshape(3*(y1-y0),N*2*h,4)); b=io.BytesIO(); im.save(b,'webp',lossless=True,quality=100,method=6); return im,b.getvalue(),dict(w=2*h,h=y1-y0,ay=base-y0,n=N)
if __name__=='__main__':
    p,W,H,cx,base,id,out=sys.argv[1:]; im,b,q=hornear(Image.open(p),*map(int,(W,H,cx,base))); B=lambda b:'data:image/webp;base64,'+base64.b64encode(b).decode(); src=B(b)
    m=io.BytesIO(); im.crop((15*q['w'],0,16*q['w'],q['h'])).resize((q['w']//2,q['h']//2),Image.BOX).save(m,'webp',lossless=True,quality=100,method=6); mini=B(m.getvalue())   # reposo de frente a media resolución: bestiario, mapa y mientras carga la hoja
    open(out,'w').write(f"// Hecho con tools/art/px3d/hornear.py: {id} esculpido en 3D y pasado a pixel art. Filas: abajo, izquierda, arriba (la derecha es el espejo).\n// columnas: walk 0-7, atk 8-15, idle 15-18, hurt 19\nconst PX3_SRC = {{}};\nPX3_SRC.{id} = {{ w: {q['w']}, h: {q['h']}, ay: {q['ay']}, mini: '{mini}', src: '{src}' }};\n"); print(q,im.size,len(b))
