"""8.84 (solo APK): saca la imagen de los seis mapas de Bellwood con el propio juego (6 px por casilla) para «Dónde salen».
python3 tools/art/mapas/hornear_bellwood.py dist/test.html [carpeta|'' [mapa]]   → src/…_v884a_mapas_data.js
Vuelve a pasarlo si cambia el dibujo de un mapa de Bellwood."""
import sys, os, io, json, base64
from concurrent.futures import ThreadPoolExecutor
from playwright.sync_api import sync_playwright
from PIL import Image
K = 6; U = 'file://' + os.path.abspath(sys.argv[1]); MUE = sys.argv[2] if len(sys.argv) > 2 else ''
SAL = 'src/6zzzzzzzzzzzzzzzzzzzzzzzzzzzzzz_v884a_mapas_data.js'
TR = [('bellwood', 0, 3), ('bellwood', 1, 3), ('bellwood', 2, 3), ('bw_barrio', 0, 1), ('bw_valle', 0, 1), ('bw_pantano', 0, 1), ('bw_mar', 0, 1), ('bw_abajo', 0, 1)]
if len(sys.argv) > 3: TR = [t for t in TR if t[0] == sys.argv[3]]   # solo un mapa: los demás se quedan como estaban
def uno(a):
    m, i, n = a
    with sync_playwright() as p:
        b = p.chromium.launch(executable_path='/opt/pw-browsers/chromium'); pg = b.new_page(viewport={'width': 915, 'height': 412})
        pg.goto(U); pg.wait_for_timeout(2500); pg.click('#tNew'); pg.fill('#ccName', 'Mapa'); pg.click('#ccGo'); pg.wait_for_timeout(1200)
        W, H = pg.evaluate("""m => { closeModal(); BOT97.cap = 0; G.time = 720; G.P.lv = 1; const M = bwDe(m); G.P.inside = m; setMap(M, M.w * 8, M.h * 8, 'up'); window.HMB = [0, 0]; WORLD_DRAW.length = 0;
          const r = render; render = function () { G.time = 720; G.cam.x = HMB[0]; G.cam.y = HMB[1]; G.fade = 0; G.shake = 0; G.P.x = HMB[0] - 900; G.ents = []; for (const k of ['parts', 'fx', 'floats', 'texts']) if (Array.isArray(G[k])) G[k].length = 0; G.map = M; return r.apply(this, arguments); }; return [M.w, M.h]; }""", m)
        im = Image.new('RGB', (W * K, H * K)); vw, vh = pg.evaluate('()=>[VW,VH]'); y0 = H * 16 * i // n; y1 = H * 16 * (i + 1) // n; pw, ph = int(vw), int(vh); y = y0
        while y < y1:
            x = 0
            while x < W * 16:
                X, Y = max(0, min(x, W * 16 - pw)), max(0, min(y, H * 16 - ph)); pg.evaluate('q=>{HMB=q}', [X, Y]); pg.wait_for_timeout(420)
                d = pg.evaluate("K=>{render();const s=K/16,c=mkCanvas(Math.round(VW*s),Math.round(VH*s)),g=c.getContext('2d');g.imageSmoothingQuality='high';g.drawImage(ctx.canvas,0,0,c.width,c.height);return c.toDataURL('image/png')}", K)
                im.paste(Image.open(io.BytesIO(base64.b64decode(d.split(',')[1]))).convert('RGB'), (round(X * K / 16), round(Y * K / 16))); x += pw
            y += ph
        b.close()
    return m, im.crop((0, y0 * K // 16, W * K, y1 * K // 16))
with ThreadPoolExecutor(4) as ex: R = list(ex.map(uno, TR))
out = json.loads(open(SAL).read().split('const DS_MAP = ')[1].rstrip().rstrip(';')) if len(sys.argv) > 3 else {}
for m in dict.fromkeys(a[0] for a in TR):
    P = [im for q, im in R if q == m]; T = Image.new('RGB', (P[0].width, sum(q.height for q in P))); y = 0
    for q in P: T.paste(q, (0, y)); y += q.height
    f = io.BytesIO(); T.save(f, 'WEBP', quality=82, method=6); out[m] = 'data:image/webp;base64,' + base64.b64encode(f.getvalue()).decode(); print(m, T.size, len(f.getvalue()) // 1024, 'KB')
    if MUE: T.save(f'{MUE}/mapa_{m}.png')
open(SAL, 'w').write(f'// Hecho por tools/art/mapas/hornear_bellwood.py: no editar a mano. Los seis mapas de Bellwood vistos desde arriba, {K} px por casilla (solo APK).\nconst DS_MAP = ' + json.dumps(out) + ';\n')
