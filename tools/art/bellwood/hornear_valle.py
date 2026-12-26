"""Hornea los mapas de la 8.53 (valle, pantano y fondo del lago), sus piezas sueltas y sus interiores. Las piezas de la ciudad se reutilizan de su hoja.
python3 tools/art/bellwood/hornear_valle.py [carpeta de revisión] → src/…_v854a_valle_data.js"""
from prueba_valle import *
from concurrent.futures import ProcessPoolExecutor
SAL = os.path.join(R, 'src', '6zzzzzzzzzzzzzzzzzzzzzzzzzzzzzz_v854a_valle_data.js'); MAPAS = {'V': 'valleMapa', 'P': 'pantanoMapa', 'M': 'marMapa'}
def tro(q): return webp(paleta(q))
def trl(q): return webp(q, lossless=False, quality=88, alpha_quality=90)
def luz(q): bb = q.getbbox(); return None if not bb else (q.crop(bb), bb[0], bb[1])
if __name__ == '__main__':
    CI = ciudad(); N0 = len(CI['p']); MM = {}; S = {}; L = {}; I = {}; SO = {}
    with sync_playwright() as p:
        b = p.chromium.launch(executable_path='/opt/pw-browsers/chromium'); pg = b.new_page(); pg.on('pageerror', lambda e: print('ERROR', e)); carga(pg)
        for n, q in pg.evaluate("() => VCI").items(): assert ''.join(c for c in n if not c.isdigit()).rstrip('SMLR').replace('coche', 'coche') in CI['p'][q[0]][0] or n == 'doble', (n, CI['p'][q[0]][0])
        NP = pg.evaluate("() => Object.keys(VPR)"); PZ = [pieza(pg, n) for n in NP]
        for k in pg.evaluate("() => Object.keys(INTERIORES53)"):
            q = pg.evaluate("k => { BW.hal = null; const r = INTERIORES53[k](); return [r.c.toDataURL('image/png').split(',')[1], r.s]; }", k); I[k] = png(q[0]); SO[k] = q[1]
        for K, f in MAPAS.items():
            m = MM[K] = pg.evaluate("f => { const m = window.MM = (0, eval)(f)(); return { hal: m.hal, piezas: m.piezas, base: m.base, T: m.T, W: m.W, H: m.H }; }", f)
            for x in range(0, m['W'], TW):
                for y in range(0, m['H'], TH):
                    for d, n in ((S, 'suelo'), (L, 'luz')): d[K, y // TH, x // TW] = png(pg.evaluate("([k, x, y, w, h]) => { const c = bjLienzo(w, h); c.getContext('2d').drawImage(MM[k], -x, -y); return c.toDataURL('image/png').split(',')[1]; }", [n, x, y, min(TW, m['W'] - x), min(TH, m['H'] - y)]))
        b.close()
    if len(sys.argv) > 1: [im.save(f'{sys.argv[1]}/int_{k}.png') for k, im in I.items()]
    if len(sys.argv) > 2: sys.exit()
    D = {f'd{i}': png(q[0][0]) for i, q in enumerate(PZ)}; N = {f'l{i}': png(q[1][0]) for i, q in enumerate(PZ) if q[1]}; HD, PD = hoja(D); HL, PL = hoja(N)
    with ProcessPoolExecutor(4) as ex:
        fs = {k: ex.submit(tro, v) for k, v in S.items()}; lu = {k: luz(v) for k, v in L.items()}; fl = {k: ex.submit(trl, v[0]) for k, v in lu.items() if v}; fi = {k: ex.submit(tro, v) for k, v in I.items()}; hd = ex.submit(tro, HD); hl = ex.submit(trl, HL); out = {}
        for K, m in MM.items():
            nx, ny = -(-m['W'] // TW), -(-m['H'] // TH); g = lambda j, i: [fl[K, j, i].result(), *lu[K, j, i][1:]] if lu[K, j, i] else None
            out[K] = {'k': K, 's': [[fs[K, j, i].result() for i in range(nx)] for j in range(ny)], 'l': [[g(j, i) for i in range(nx)] for j in range(ny)], 'm': [[N0 + NP.index(q[0]) if isinstance(q[0], str) else q[0], *q[1:]] for q in m['piezas']], 'h': m['hal'], 'T': m['T'], 'b': m['base']}
        ins = {k: [v.result(), *I[k].size] for k, v in fi.items()}; hd = hd.result(); hl = hl.result()
    pz = [[NP[i], [*PD[f'd{i}'], *D[f'd{i}'].size, *q[0][1:]], [*PL[f'l{i}'], *N[f'l{i}'].size, *q[1][1:]] if q[1] else 0, q[2], '2'] for i, q in enumerate(PZ)]
    J = lambda o: json.dumps(o, ensure_ascii=False, separators=(',', ':'))
    open(SAL, 'w').write('// Hecho por tools/art/bellwood/hornear_valle.py: no editar a mano. Valle, pantano y fondo del lago de Bellwood (8.53, solo APK).\nconst BV_SRC = ' + J(out) + ';\nObject.assign(BW_SRC.i, ' + J(ins) + ');\nconst BV_SOL = ' + J(SO) + f';\nconst BV_N0 = {N0}; BW_SRC.p.push(...' + J(pz) + ');\nBW_SRC.hd2 = ' + J(hd) + '; BW_SRC.hl2 = ' + J(hl) + ';\n')
    print({K: sum(len(x) for f in o['s'] for x in f) // 1024 for K, o in out.items()}, 'hojas', len(hd) // 1024, len(hl) // 1024, HD.size, 'int', {k: len(v[0]) // 1024 for k, v in ins.items()}, 'total KB', os.path.getsize(SAL) // 1024)
