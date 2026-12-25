# python3 empaquetar.py carpeta anchos.json salida.js  -> junta los .webp de hornear_todo.py en un JS del juego.
# Las hojas de más de 4096 px de ancho (límite de textura de muchos teléfonos) van en dos bancos de 10 columnas (c: 10).
# anchos.json = {id: [[mob, jefe, fw, fh, vuela, _]]} con las medidas del dibujo anterior: `cw` conserva alcance, radio y sombra del enemigo.
import sys,json,glob,os,io,base64; import numpy as np; from PIL import Image
B=lambda b:'data:image/webp;base64,'+base64.b64encode(b).decode()
def uno(f):
    id=os.path.basename(f)[:-5]; q=json.load(open(f)); b=open(f[:-5]+'.webp','rb').read(); a=np.array(Image.open(io.BytesIO(b)).convert('RGBA')); w,h=q['w'],q['h']; c=20
    vis=np.where(a[:h,15*w:16*w,3].any(1))[0]; vh=(q['ay']-int(vis[0]))//2   # altura del reposo de frente: barra de vida y números
    if 20*w>4096:
        c=10; g=f[:-5]+'.b10.webp'   # se guarda: comprimir las grandes tarda
        if not os.path.exists(g) or os.path.getmtime(g)<os.path.getmtime(f): a=np.concatenate([np.concatenate([a[r*h:(r+1)*h,k*10*w:(k+1)*10*w] for r in range(3)]) for k in range(2)]); Image.fromarray(a).save(g,'webp',lossless=True,quality=100,method=6)
        b=open(g,'rb').read()
    return id,w,h,q['ay'],c,vh,b,open(f[:-5]+'.mini.webp','rb').read()
if __name__=='__main__':
    from multiprocessing import Pool
    src,anchos,out=sys.argv[1:]; W=json.load(open(anchos)); L=[]; tot=0
    with Pool(4) as P: R=P.map(uno,sorted(glob.glob(src+'/*.json')),1)
    for id,w,h,ay,c,vh,b,m in R: tot+=len(b)+len(m); L.append(f"PX3_SRC['{id}'] = {{ w: {w}, h: {h}, ay: {ay}, c: {c}, vh: {vh}, cw: {W[id][0][2]}, pf: 1, mini: '{B(m)}', src: '{B(b)}' }};")
    open(out,'w').write("// 8.24: enemigos esculpidos en 3D y pasados a pixel art (tools/art/px3d: modelos_*.py -> hornear_todo.py -> empaquetar.py). No editar a mano.\n// 3 filas (abajo, izquierda, arriba; la derecha es el espejo) x 20 columnas (walk 0-7, atk 8-14, idle 15-18, hurt 19); c: 10 = en dos bancos de 10 columnas\n"+'\n'.join(L)+'\n'); print(len(L),'enemigos',tot,'bytes')
