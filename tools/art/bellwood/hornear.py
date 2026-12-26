"""Hornea la ciudad nueva (8.45, solo APK): suelo y edificios en trozos de 1024×768 px, luces de noche, piezas sueltas e interiores.
Uso: python3 tools/art/bellwood/hornear.py [carpeta para las imágenes de revisión]  → src/6zzzzzzzzzzzzzzzzzzzzzzzzzzzzzz_v845a_ciudad_data.js"""
import base64, io, json, os, sys
from concurrent.futures import ThreadPoolExecutor
from PIL import Image
from playwright.sync_api import sync_playwright
A = os.path.dirname(os.path.abspath(__file__)); R = os.path.join(A, '..', '..', '..'); U = 'data:image/webp;base64,'
SAL = os.path.join(R, 'src', '6zzzzzzzzzzzzzzzzzzzzzzzzzzzzzz_v845a_ciudad_data.js'); TW, TH = 1024, 768
def png(s): return Image.open(io.BytesIO(base64.b64decode(s))).convert('RGBA')
def webp(im, **k): b = io.BytesIO(); im.save(b, 'WEBP', method=6, **({'lossless': True, 'quality': 100} | k)); return U + base64.b64encode(b.getvalue()).decode()
def paleta(im, n=256):   # menos colores sin tramado: mismo dibujo, mitad de peso
    a = im.getchannel('A'); r = im.convert('RGB').quantize(n, method=Image.Quantize.FASTOCTREE if n > 256 else Image.Quantize.MEDIANCUT, dither=0).convert('RGBA'); r.putalpha(a); return r
def hoja(ims):   # empaqueta recortes por alturas
    x = y = alto = 0; P = {}
    for k in sorted(ims, key=lambda k: -ims[k].height):
        q = ims[k]
        if x + q.width > 2048: x, y, alto = 0, y + alto + 1, 0
        P[k] = (x, y); x += q.width + 1; alto = max(alto, q.height)
    H = Image.new('RGBA', (2048, y + alto)); [H.paste(ims[k], P[k]) for k in ims]; return H, P
if __name__ == '__main__':
    with sync_playwright() as p:
        b = p.chromium.launch(executable_path='/opt/pw-browsers/chromium'); pg = b.new_page(); er = []; pg.on('pageerror', lambda e: er.append(str(e))); pg.set_content('<body>')
        pg.add_script_tag(content=''.join(open(os.path.join(A, f)).read() + '\n' for f in ('dibujo.js', 'lugares.js', 'bosque.js', 'castillo.js', 'desierto.js', 'laboratorio.js', 'circo.js', 'juego.js'))); print(er)
        M = pg.evaluate("() => { const m = window.MM = bjMapa(); return { hal: m.hal, piezas: m.piezas, trafico: m.trafico, base: m.base, T: m.T, n: Object.keys(BJ.tipos).length, tipos: Object.values(BJ.tipos).map(t => [t.n, t.z]) }; }")
        trozo = lambda k, x, y: png(pg.evaluate("([k, x, y, w, h]) => { const c = bjLienzo(w, h); c.getContext('2d').drawImage(MM[k], -x, -y); return c.toDataURL('image/png').split(',')[1]; }", [k, x, y, min(TW, 3584 - x), TH]))
        S = {(i, j): trozo('suelo', i * TW, j * TH) for j in range(11) for i in range(4)}; L = {(i, j): trozo('luz', i * TW, j * TH) for j in range(11) for i in range(4)}
        pg.evaluate('() => { MM.suelo.width = MM.luz.width = 1; }')
        PZ = [pg.evaluate("i => bjPieza(Object.values(BJ.tipos)[i])", i) for i in range(M['n'])]
        HF = [pg.evaluate("f => bjPieza({ n: 'hoguera', a: [f], z: 1 })", f) for f in range(4)]
        RO = [pg.evaluate("f => bjPieza({ n: 'rodadora', a: [f], z: 1 })", f) for f in range(4)]
        HF.append(pg.evaluate("() => bjPieza({ n: 'pilar', a: [], z: 1 })"))
        IN = {k: png(pg.evaluate(f"() => {{ BW.hal = null; for (const n in BJ_ORI) globalThis[n] = BJ_ORI[n]; return {f}().toDataURL('image/png').split(',')[1]; }}")) for k, f in (('max', 'bwPlomeria'), ('bat', 'bwBatidosDentro'), ('cas', 'bwCastilloDentro'))}
        print(er); b.close()
    PZ += HF + RO; D = {f'd{i}': png(q[0][0]) for i, q in enumerate(PZ)}; N = {f'l{i}': png(q[1][0]) for i, q in enumerate(PZ) if q[1]}
    HD, PD = hoja(D); HL, PL = hoja(N)
    if len(sys.argv) > 1:
        T = Image.new('RGB', (3584, 8448)); [T.paste(S[i, j].convert('RGB'), (i * TW, j * TH)) for i, j in S]
        for i, x, y, m in sorted(M['piezas'], key=lambda q: q[2]):
            q = D[f'd{i}']; ox, oy = PZ[i][0][1:]
            if m < 0: q = q.transpose(Image.Transpose.FLIP_LEFT_RIGHT); ox = -ox - q.width
            T.paste(q, (x + ox, y + oy), q)
        T.save(sys.argv[1] + '/ciudad.png'); HD.save(sys.argv[1] + '/piezas.png'); HL.save(sys.argv[1] + '/luces.png'); [im.save(f'{sys.argv[1]}/int_{k}.png') for k, im in IN.items()]
        V = T.copy(); g = Image.new('RGB', (32, 32), (255, 0, 0)); m = Image.new('L', (32, 32), 90); [V.paste(g, (i * 32, j * 32), m) for j, f in enumerate(M['T']) for i, c in enumerate(f) if c in '#w']; b2 = Image.new('RGB', (32, 32), (255, 255, 0)); [V.paste(b2, (i * 32, y * 32), m) for a, z, y in M['base'] for i in range(a, z + 1)]; V.resize((1792, 4224)).save(sys.argv[1] + '/solidos.png')
    def luz(q): bb = q.getbbox(); return None if not bb else [webp(q.crop(bb), lossless=False, quality=88, alpha_quality=90), bb[0], bb[1]]
    with ThreadPoolExecutor(4) as ex:
        fs = {k: ex.submit(lambda q: webp(paleta(q)), v) for k, v in S.items()}; fl = {k: ex.submit(luz, v) for k, v in L.items()}; fi = {k: ex.submit(lambda q: webp(paleta(q)), v) for k, v in IN.items()}; hd = ex.submit(lambda: webp(paleta(HD))); hl = ex.submit(lambda: webp(HL, lossless=False, quality=88, alpha_quality=90))
        out = {'s': [[fs[i, j].result() for i in range(4)] for j in range(11)], 'l': [[fl[i, j].result() for i in range(4)] for j in range(11)], 'i': {k: [v.result(), *IN[k].size] for k, v in fi.items()}, 'hd': hd.result(), 'hl': hl.result()}
    out['p'] = [[M['tipos'][i][0] if i < M['n'] else 'hoguera' if i < M['n'] + 4 else 'pilar' if i < M['n'] + 5 else 'rodadora', [*PD[f'd{i}'], *D[f'd{i}'].size, *q[0][1:]], [*PL[f'l{i}'], *N[f'l{i}'].size, *q[1][1:]] if q[1] else 0, q[2]] for i, q in enumerate(PZ)]
    out['m'] = M['piezas']; out['t'] = M['trafico']; out['h'] = M['hal']; out['T'] = M['T']; out['b'] = M['base']; out['fuego'] = M['n']
    open(SAL, 'w').write('// Hecho por tools/art/bellwood/hornear.py: no editar a mano. Ciudad nueva (8.45, solo APK).\nconst BW_SRC = ' + json.dumps(out, ensure_ascii=False, separators=(',', ':')) + ';\n')
    kb = lambda s: len(s) // 1024
    print('suelo', sum(kb(x) for f in out['s'] for x in f), 'luces', sum(kb(x[0]) for f in out['l'] for x in f if x), 'piezas', kb(out['hd']), kb(out['hl']), HD.size, HL.size, 'interiores', [kb(v[0]) for v in out['i'].values()], 'total KB', os.path.getsize(SAL) // 1024, 'piezas', len(M['piezas']), 'tipos', M['n'], 'halos', len(M['hal']))
