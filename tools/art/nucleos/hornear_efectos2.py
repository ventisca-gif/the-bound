"""Hornea los efectos de efectos_enemigos2.js → src/…_v883a_efectos2_data.js (python3 tools/art/nucleos/hornear_efectos2.py)."""
import io, os, base64; from hornear import A, R, navegador, png; from PIL import Image; from playwright.sync_api import sync_playwright
with sync_playwright() as p:
    b, pg, er = navegador(p); pg.add_script_tag(content=open(os.path.join(A, 'enemigos1.js')).read()); pg.add_script_tag(content=open(os.path.join(A, 'enemigos2.js')).read()); pg.add_script_tag(content=open(os.path.join(A, 'efectos_enemigos2.js')).read())
    im = png(pg.evaluate("e2Fx().toDataURL('image/png').split(',')[1]")); b.close()
al = im.getchannel('A').point(lambda v: 255 if v > 127 else 0); S = im.convert('RGB').quantize(128, method=Image.Quantize.MEDIANCUT, dither=0).convert('RGBA'); S.putalpha(al); S.paste((0, 0, 0, 0), mask=al.point(lambda v: 255 - v)); o = io.BytesIO(); S.save(o, 'WEBP', lossless=True, quality=100, method=6)
open(os.path.join(R, 'src/6zzzzzzzzzzzzzzzzzzzzzzzzzzzzzz_v883a_efectos2_data.js'), 'w').write("// Hecho por tools/art/nucleos/hornear_efectos2.py: no editar a mano. Efectos de los diez jefes de la 8.83 (12×6 celdas de 200×200, pies en 100,150; solo APK).\nconst E6_SRC = 'data:image/webp;base64,%s';\n" % base64.b64encode(o.getvalue()).decode())
f = Image.new('RGB', S.size, (120, 140, 110)); f.paste(S, (0, 0), S); f.save(os.environ.get('VER', '/dev/null') if os.environ.get('VER') else io.BytesIO(), 'PNG'); print(S.size, len(o.getvalue()) // 1024, 'KB', er)
