"""GIF y lámina de muestra de los jefes de enemigos2.js. Uso: python3 muestra_enemigos2.py fondo_ciudad.png fondo_circo.png carpeta"""
import sys
from PIL import Image, ImageDraw, ImageFilter, ImageFont
from playwright.sync_api import sync_playwright
from hornear import A, navegador, png
FC, FD, OUT = sys.argv[1:4]; SOLO = sys.argv[4:]  # opcional: 1, 2, 3 o lamina (para lanzarlos a la vez)
F = lambda n: ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf', n)
NOM = {'aracno': 'Arácnido', 'cristal': 'Señor del Cristal', 'voltios': 'Voltios', 'chatarra': 'Chatarra · fase 1', 'chatarra2': 'Chatarra · fase 2', 'encapuchado': 'Encapuchado', 'mantis': 'Mantis', 'melena': 'Melena', 'acido': 'Ácido', 'bruto': 'Bruto'}
with sync_playwright() as p:
    b, pg, er = navegador(p)
    for q in ('enemigos1.js', 'enemigos2.js'): pg.add_script_tag(content=open(A + '/' + q).read())
    C = {}
    def cu(k, a, f, z):
        if (k, a, f, z) not in C: C[k, a, f, z] = png(pg.evaluate("([k,a,f,z])=>e2Cuadro(k,a,f,z).toDataURL('image/png').split(',')[1]", [k, a, f, z]))
        return C[k, a, f, z]
    SEQ = [('idle', i % 8) for i in range(12)] + [('golpe', i) for i in range(12)] + [('idle', i) for i in range(8)]
    def gif(nom, fondo, caja, quien, n=len(SEQ)):
        if SOLO and nom[0] not in SOLO: return
        fr = []
        for i in range(n):
            im = Image.open(fondo).convert('RGBA')
            for x, y, fn in quien:
                k, a, f, br = fn(i); s = Image.new('RGBA', im.size); ImageDraw.Draw(s).ellipse((x - 90, y - 14, x + 90, y + 18), fill=(0, 0, 0, 80)); im.alpha_composite(s)
                c = cu(k, a, f, 1.12); im.alpha_composite(c, (x - 400, y - 570)) if x >= 400 and y >= 570 else im.alpha_composite(c.crop((max(0, 400 - x), max(0, 570 - y), 800, 620)), (max(0, x - 400), max(0, y - 570)))
                if br: s = Image.new('RGBA', im.size); D = ImageDraw.Draw(s); [D.ellipse((x - r, y - 160 - r * 1.2, x + r, y - 160 + r * 1.2), fill=(255, 90 + j * 40, 50 + j * 45, int(br * 70))) for j, r in enumerate((190, 150, 110, 70))]; s = s.filter(ImageFilter.GaussianBlur(22)); im.alpha_composite(s)
            fr.append(im.crop(caja).convert('RGB'))
        # paleta: los dibujos pesan más que el fondo, para no perder sus colores
        T = [fr[0].resize((fr[0].width // 3, fr[0].height // 3), 0)] + [cu(*c, 1.12) for c in dict.fromkeys(q[2](j)[:3] for q in quien for j in (0, 5, 19, n // 3, n // 2, n - 18, n - 1))]
        m = Image.new('RGB', (800, 620 * len(T)), (47, 75, 52)); [m.paste(t, (0, k * 620), t if t.mode == 'RGBA' else None) for k, t in enumerate(T)]
        P = m.quantize(255, method=Image.Quantize.MEDIANCUT, dither=0); g = [x.quantize(palette=P, dither=0) for x in fr]
        g[0].save(f'{OUT}/{nom}.gif', save_all=True, append_images=g[1:], duration=95, loop=0, optimize=True); fr[19].save(f'{OUT}/{nom}.png')
    v = lambda k, d: lambda i: (k, *SEQ[(i + d) % len(SEQ)], 0)
    gif('1_ciudad', FC, (150, 20, 1500, 520), [(370, 395, v('aracno', 0)), (690, 385, v('cristal', 11)), (1215, 430, v('voltios', 21))])
    def fases(i):
        if i < 28: return ('chatarra', *SEQ[(i + 6) % 32 if i < 18 else i % 8], 0) if i < 24 and i >= 6 and i < 18 else ('chatarra', 'idle', i % 8, max(0, (i - 23) / 4))
        return ('chatarra2', *(('golpe', i - 38) if 38 <= i < 50 else ('idle', i % 8)), max(0, (31 - i) / 4))
    gif('2_fases_y_encapuchado', FC, (330, 20, 1530, 520), [(620, 380, fases), (1210, 430, v('encapuchado', 4))], 64)
    gif('3_circo', FD, (240, 0, 1600, 640), [(410, 420, v('mantis', 0)), (740, 400, v('melena', 9)), (1060, 400, v('acido', 18)), (1390, 420, v('bruto', 26))])
    # lámina: quieto y ataque
    o = Image.new('RGB', (2700, 2560), (30, 38, 34)); d = ImageDraw.Draw(o)
    for i, k in enumerate(NOM if not SOLO or 'lamina' in SOLO else ()):
        x, y = i % 5 * 540, i // 5 * 1280; d.rounded_rectangle((x + 10, y + 10, x + 530, y + 1270), 24, fill=(74, 92, 78)); d.text((x + 270, y + 50), NOM[k], font=F(38), fill='#fff', anchor='mm')
        for j, q in enumerate((('idle', 0), ('golpe', 7))): c = cu(k, *q, 1.7).crop((145, 20, 655, 620)); o.paste(c, (x + 15, y + 80 + j * 585), c)
    if not SOLO or 'lamina' in SOLO: o.save(f'{OUT}/lamina_jefes.png')
    print(er); b.close()
