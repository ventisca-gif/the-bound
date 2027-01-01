# Muestra de la cinemática de Cataclismo (necesita abre() de las pruebas y la hoja horneada; rutas de la sesión)
import sys,base64,io,os; sys.path.insert(0,'.'); from base import *; from PIL import Image
S='/tmp/claude-0/s/923868480975/scratchpad/h885/'; todo=len(sys.argv)>1
with sync_playwright() as p:
    b,pg=abre(p); pg.add_script_tag(content=open(S+'r/src/6zzzzzzzz_transmutador_zz_nucleos_hoja_cataclismo.js').read()); pg.add_script_tag(content=open('/home/user/the-bound/tools/art/nucleos/muestra_cine17.js').read())
    pg.evaluate("()=>{P=G.P;P.inside=BWM;setMap(bwDe(BWM),896,2010,'up');for(const k of ['cataclismo','coloso','ascua','prisma'])tmjLoad(TMJ[k])}"); pg.wait_for_timeout(3000)
    print(pg.evaluate("()=>{const P=G.P;update=()=>{};render=()=>{};G.cam.x=P.x-VW/2;G.cam.y=P.y-VH/2;TMC.t4=7.9;TMC.fin=8.9;tmcAbre(P,'cataclismo',true);return [TMC.on,TMC.W,TMC.c.width,TMC.c.height,!!TMJ.cataclismo.bm,TMJ.cataclismo.hgt,MUT.coloso.fondo,MUT.ascua.fondo,MUT.prisma.fondo]}"))
    N=178; L=range(0,N) if todo else [8,30,42,46,52,58,62,68,74,80,86,92,100,106,112,113,116,120,126,134,142,150,156,162,172]
    fr=[]; 
    for n in L:
        d=pg.evaluate("n=>{TMC.t=n/20;TMC.i=n;TMC.P===G.P||(TMC.P=G.P);tmcPinta();return TMC.c.toDataURL('image/jpeg',.95)}",n); fr.append(Image.open(io.BytesIO(base64.b64decode(d.split(',')[1]))).convert('RGB'))
    print(pg.errs[:5]); b.close()
if todo:
    os.makedirs(S+'cf',exist_ok=True); [f.resize((720,round(720*f.height/f.width)),Image.LANCZOS).save(S+f'cf/{i:03}.png') for i,f in enumerate(fr)]
    os.system(f"ffmpeg -y -loglevel error -framerate 20 -i {S}cf/%03d.png -vf 'split[a][b];[a]palettegen=max_colors=256:stats_mode=full[p];[b][p]paletteuse=dither=bayer:bayer_scale=4:diff_mode=rectangle' {S}cine_cataclismo.gif || echo sinffmpeg"); print(os.path.getsize(S+'cine_cataclismo.gif')/1e6)
else:
    w,h=457,206; o=Image.new('RGB',(w*4,h*((len(fr)+3)//4))); [o.paste(f.resize((w,h)),(i%4*w,i//4*h)) for i,f in enumerate(fr)]; o.save(S+'cine.png')
