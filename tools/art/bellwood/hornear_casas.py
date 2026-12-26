"""Hornea el barrio residencial y los interiores de casas (8.53, solo APK). Las piezas sueltas son las de la hoja de la ciudad.
python3 tools/art/bellwood/hornear_casas.py [carpeta de revisión] → src/…_v853a_barrio_data.js"""
import sys, os, json, glob; from hornear import *
SAL = os.path.join(R, 'src', '6zzzzzzzzzzzzzzzzzzzzzzzzzzzzzz_v853a_barrio_data.js'); W, H = 3072, 2304
s = open(glob.glob(os.path.join(R, 'src', '*_v845a_ciudad_data.js'))[0]).read(); CI = json.loads(s[s.index('const BW_SRC = ') + 15:].rstrip().rstrip(';'))
with sync_playwright() as p:
    b = p.chromium.launch(executable_path='/opt/pw-browsers/chromium'); pg = b.new_page(); pg.on('pageerror', lambda e: print('ERROR', e)); pg.set_content('<body>')
    pg.add_script_tag(content='\n'.join(open(os.path.join(A, f)).read() for f in ('dibujo.js', 'lugares.js', 'bosque.js', 'castillo.js', 'desierto.js', 'laboratorio.js', 'circo.js', 'juego.js', 'casas.js', 'interiores.js', 'barrio.js')))
    I = {}; SO = {}
    for k in pg.evaluate("() => Object.keys(INTERIORES)"):
        q = pg.evaluate("k => { BW.hal = null; const r = INTERIORES[k](); return [r.c.toDataURL('image/png').split(',')[1], r.s]; }", k); I[k] = png(q[0]); SO[k] = q[1]
    M = pg.evaluate("() => { const m = window.MM = brMapa(); return { hal: m.hal, piezas: m.piezas, base: m.base, T: m.T, puertas: m.puertas }; }")
    for n, L in pg.evaluate("() => BR_P").items():
        for i in L: assert CI['p'][i][0] == ('arbol' if n.startswith('arbol') else n), (n, i, CI['p'][i][0])
    tr = lambda k, x, y: png(pg.evaluate("([k, x, y]) => { const c = bjLienzo(1024, 768); c.getContext('2d').drawImage(MM[k], -x, -y); return c.toDataURL('image/png').split(',')[1]; }", [k, x, y]))
    S = {(i, j): tr('suelo', i * TW, j * TH) for j in range(3) for i in range(3)}; L = {(i, j): tr('luz', i * TW, j * TH) for j in range(3) for i in range(3)}; b.close()
if len(sys.argv) > 1:
    T = Image.new('RGB', (W, H)); [T.paste(S[i, j].convert('RGB'), (i * TW, j * TH)) for i, j in S]; HD = Image.open(io.BytesIO(base64.b64decode(CI['hd'].split(',')[1]))).convert('RGBA')
    for i, x, y, m in sorted(M['piezas'], key=lambda q: q[2]):
        a, c, w, h, ox, oy = CI['p'][i][1]; q = HD.crop((a, c, a + w, c + h)); T.paste(q, (x + ox, y + oy), q)
    T.save(sys.argv[1] + '/barrio.png'); V = T.copy(); m = Image.new('L', (32, 32), 110); r = Image.new('RGB', (32, 32), (255, 0, 0)); am = Image.new('RGB', (32, 32), (255, 255, 0))
    [V.paste(r, (i * 32, j * 32), m) for j, f in enumerate(M['T']) for i, c in enumerate(f) if c == '#']; [V.paste(am, (i * 32, y * 32), m) for a, z, y in M['base'] for i in range(a, z + 1)]; V.save(sys.argv[1] + '/barrio_sol.png')
def luz(q): bb = q.getbbox(); return None if not bb else [webp(q.crop(bb), lossless=False, quality=88, alpha_quality=90), bb[0], bb[1]]
with ThreadPoolExecutor(4) as ex:
    fs = {k: ex.submit(lambda q: webp(paleta(q)), v) for k, v in S.items()}; fl = {k: ex.submit(luz, v) for k, v in L.items()}; fi = {k: ex.submit(lambda q: webp(paleta(q)), v) for k, v in I.items()}
    out = {'k': 'B', 's': [[fs[i, j].result() for i in range(3)] for j in range(3)], 'l': [[fl[i, j].result() for i in range(3)] for j in range(3)], 'm': M['piezas'], 'h': M['hal'], 'T': M['T'], 'b': M['base'], 'pu': M['puertas']}; ins = {k: [v.result(), *I[k].size] for k, v in fi.items()}
J = lambda o: json.dumps(o, ensure_ascii=False, separators=(',', ':'))
open(SAL, 'w').write('// Hecho por tools/art/bellwood/hornear_casas.py: no editar a mano. Barrio residencial e interiores de casas (8.53, solo APK).\nconst BBR_SRC = ' + J(out) + ';\nObject.assign(BW_SRC.i, ' + J(ins) + ');\nconst BBR_SOL = ' + J(SO) + ';\n')
kb = lambda s: len(s) // 1024; print('suelo', [kb(x) for f in out['s'] for x in f], 'luces', [kb(x[0]) for f in out['l'] for x in f if x], 'interiores', {k: kb(v[0]) for k, v in ins.items()}, 'total KB', os.path.getsize(SAL) // 1024, M['puertas'])
