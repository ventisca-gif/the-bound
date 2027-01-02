"""8.86: hornea la CIUDAD DE ABAJO (solo APK). python3 tools/art/bellwood/hornear_subciudad886.py [carpeta de revisión [solo]] → src/…_v886a_subciudad_data.js"""
import sys, os, json; from hornear import *; from concurrent.futures import ThreadPoolExecutor
SAL = os.path.join(R, 'src', '6zzzzzzzzzzzzzzzzzzzzzzzzzzzzzz_v886a_subciudad_data.js')
JS = '\n'.join(open(os.path.join(A, f)).read() for f in ('dibujo.js', 'lugares.js', 'castillo.js', 'laboratorio.js', 'misiones.js', 'subciudad886.js', 'base886.js', 'tienda889.js'))
with sync_playwright() as p:
    b = p.chromium.launch(executable_path='/opt/pw-browsers/chromium'); pg = b.new_page(); pg.on('pageerror', lambda e: print('ERROR', e)); pg.set_content('<body>'); pg.add_script_tag(content=JS)
    F = png(pg.evaluate("() => { BW.hal = null; BW.luz = []; return lbLienzo(UC.W, UC.H, ucFondo); }")); P = {}; O = {}
    for k in pg.evaluate("() => Object.keys(UC_P)"):
        im = png(pg.evaluate("k => { BW.luz = []; return lbLienzo(520, 420, () => { BW.g.translate(260, 340); UC_P[k](); }); }", k)); im.putalpha(im.getchannel('A').point(lambda a: 0 if a < 6 else a)); bb = im.getbbox(); P[k] = im.crop(bb); O[k] = (bb[0] - 260, bb[1] - 340)
    M, T, L = pg.evaluate("() => [UC_M, ucTerreno(), UC_L]")
    BA = pg.evaluate("() => typeof ubFondo === 'function' ? [lbLienzo(UB.W, UB.H, ubFondo), UB.sol, { v: UB.v, t: UB.t, l: UB.l }] : null"); TI = pg.evaluate('() => [lbLienzo(UTI.W, UTI.H, utFondo), UTI.sol, UTI.fr]'); TI[0] = png(TI[0]); b.close()
if BA: BA[0] = png(BA[0])
if len(sys.argv) > 1:
    V = F.copy()
    for k, x, y, d in sorted(M, key=lambda q: q[2]):
        q = P[k]; ox, oy = O[k]
        if d < 0: q = q.transpose(Image.Transpose.FLIP_LEFT_RIGHT); ox = -ox - q.width
        V.alpha_composite(q, (max(0, x + ox), max(0, y + oy))) if 0 <= x + ox else V.paste(q, (x + ox, y + oy), q)
    V.convert('RGB').save(sys.argv[1] + '/sub.png'); Q = V.convert('RGB'); r = Image.new('RGB', (32, 32), (255, 0, 0)); m = Image.new('L', (32, 32), 90); [Q.paste(r, (i * 32, j * 32), m) for j, f in enumerate(T) for i, c in enumerate(f) if c == '#']; Q.resize((1536, 1152)).save(sys.argv[1] + '/sol.png')
    if BA: BA[0].convert('RGB').save(sys.argv[1] + '/base.png')
    V = TI[0].copy(); [V.alpha_composite(P[k], (int(x) + O[k][0], int(y) + O[k][1])) for k, x, y in sorted(TI[2], key=lambda q: q[2])]; V.convert('RGB').save(sys.argv[1] + '/tienda.png')
if len(sys.argv) < 3:
    TE = [k for k in P if k.startswith(('tg', 'tm'))]; H, PO = hoja({k: P[k] for k in P if k not in TE}); H4, P4 = hoja({k: P[k] for k in TE}); PO.update(P4); N = list(P)   # la tienda de té va en su hoja (hd4) para no quitar colores a la ciudad
    with ThreadPoolExecutor(4) as ex:
        S = [[ex.submit(lambda q: webp(paleta(q)), F.crop((i * 1024, j * 768, i * 1024 + 1024, j * 768 + 768))) for i in range(3)] for j in range(3)]; S = [[q.result() for q in f] for f in S]
    J = lambda o: json.dumps(o, ensure_ascii=False, separators=(',', ':')); pz = [[k, [*PO[k], *P[k].size, *O[k]], 0, [L[k]] if k in L else [], '4' if k in TE else '3'] for k in N]
    o = '// Hecho por tools/art/bellwood/hornear_subciudad886.py: no editar a mano. Ciudad de abajo y base secreta (8.86, solo APK).\nconst UC_N0 = BW_SRC.p.length, UC_NB = UC_N0 + ' + str(N.index('boca2')) + '; BW_SRC.p.push(...' + J(pz) + ');\nBW_SRC.hd3 = ' + J(webp(paleta(H))) + ';\nBW_SRC.hd4 = ' + J(webp(paleta(H4))) + ';\nconst UC_SRC = ' + J({'k': 'U', 'f': '#232e38', 's': S, 'l': [], 'm': [[N.index(k), x, y, d] for k, x, y, d in M], 'h': [], 'T': T, 'b': []}) + ';\n'
    if BA: o += 'BW_SRC.i.ub = ' + J([webp(paleta(BA[0])), *BA[0].size]) + ';\nconst UB_SOL = ' + J(BA[1]) + ', UB_G = ' + J(BA[2]) + ';\n'
    o += 'BW_SRC.i.ut = ' + J([webp(paleta(TI[0])), *TI[0].size]) + ';\nconst UT_SOL = ' + J(TI[1]) + ', UT_M = ' + J([[N.index(k), round(x), round(y)] for k, x, y in TI[2]]) + ';\n'
    open(SAL, 'w').write(o); print('KB', len(o) // 1024, 'hoja', H.size)
