# python3 muestra.py salida [ids]  -> lámina de los enemigos «Clásico»: antes, frente, perfil, espalda y ataque (PNG) y animación (GIF)
import sys,os,io,base64; from playwright.sync_api import sync_playwright; from PIL import Image,ImageDraw
A=os.path.dirname(os.path.abspath(__file__)); out=sys.argv[1]; ids=(sys.argv[2] if len(sys.argv)>2 else 'goblin,orco,esqueleto,lobo').split(','); HO=os.environ.get('HOY','')
with sync_playwright() as p:
    b=p.chromium.launch(executable_path='/opt/pw-browsers/chromium'); g=b.new_page(); g.set_content('<body></body>'); g.add_script_tag(content=open(A+'/clasico.js').read())
    def c(i,d,a,f,n): return Image.open(io.BytesIO(base64.b64decode(g.evaluate('([i,d,a,f,n])=>claCuadro(i,d,a,f,n).toDataURL().split(",")[1]',[i,d,a,f,n])))).convert('RGBA')
    W,H=224,168; Z=2; V=[('down','idle',0,4),('left','idle',0,4),('up','idle',0,4),('left','walk',2,8),('left','atk',4,8),('down','atk',4,8)]; o=Image.new('RGBA',((len(V)+1)*W*Z//1,len(ids)*H*Z),(110,140,80,255))
    def hoy(o,i,x,y):
        q=f'{HO}/{i}.png'
        if HO and os.path.exists(q): m=Image.open(q).convert('RGBA'); m=m.resize((m.width*Z,m.height*Z),0); o.alpha_composite(m,(x+(W*Z-m.width)//2,y+(150+4)*Z-m.height))
    for r,i in enumerate(ids):
        ImageDraw.Draw(o).rectangle((0,r*H*Z,W*Z-2,(r+1)*H*Z-2),fill=(88,114,64)); hoy(o,i,0,r*H*Z)
        for k,v in enumerate(V): o.alpha_composite(c(i,*v).resize((W*Z,H*Z),0),((k+1)*W*Z,r*H*Z))
    o.convert('RGB').save(out+'.png'); F=[]
    fr={(i,d,a):[c(i,d,a,f,8) for f in range(8)] for i in ids for d,a in (('down','walk'),('left','walk'),('up','walk'),('left','atk'),('down','atk'))}
    for f in range(16):
        o=Image.new('RGBA',(5*W,len(ids)*H),(110,140,80,255))
        for r,i in enumerate(ids):
            for k,(d,a) in enumerate((('down','walk'),('left','walk'),('up','walk'),('left','atk'),('down','atk'))): o.alpha_composite(fr[i,d,a][f%8],(k*W,r*H))
        F.append(o.convert('RGB').quantize(255,dither=0))
    F[0].save(out+'.gif',save_all=True,append_images=F[1:],duration=100,loop=0); b.close()
