"""Hornea el Centro de pruebas del Brazalete (8.62, solo APK): edificio, cuatro salas y los objetos de las pruebas (pincel de las formas).
python3 tools/art/bellwood/hornear_pruebas.py [carpeta de revisión] → src/…_v862a_pruebas_data.js"""
import sys, os, json; from hornear import *
from concurrent.futures import ThreadPoolExecutor
SAL = os.path.join(R, 'src', '6zzzzzzzzzzzzzzzzzzzzzzzzzzzzzz_v862a_pruebas_data.js'); N = os.path.join(A, '..', 'nucleos')
OBJ = r"""() => { const z = (F) => { const c = cbLienzo(); F(c.getContext('2d', { willReadFrequently: true })); return c.toDataURL('image/png').split(',')[1]; }, X = CBX, Y = CBY, O = {};
  const pie = (n, f) => O[n] = z(f), P = (g, F) => nuPieza(g, F, [14, 12, 20]);
  pie('muro', g => PR.muro(g, X, Y)); pie('muro2', g => { PR.muro(g, X, Y); P(g, p => { p.lin([-14, -116, 2, -84, -10, -56, 12, -20], 5, '#241614'); p.lin([2, -84, 18, -70], 4, '#241614'); p.lin([-10, -56, -20, -40], 4, '#241614'); }); }); pie('cascote', g => P(g, p => { for (const [x, y, r, c] of [[-24, -4, 11, '#94584a'], [-4, -8, 13, '#a86a54'], [18, -4, 11, '#94584a'], [4, 0, 9, '#d09a7c'], [30, 0, 6, '#a86a54'], [-34, 1, 6, '#d09a7c']]) p.poly([x - r, y + r * .5, x - r * .7, y - r * .6, x + r * .3, y - r * .8, x + r, y, x + r * .5, y + r * .7], c); }));
  pie('hueco', g => P(g, p => { p.el(0, -4, 42, 22, '#3a4250'); p.el(0, -6, 38, 19, '#7c8698'); p.el(0, -4, 31, 15, '#2a2e3a'); p.el(0, -3, 27, 12, '#06060c'); for (let i = 0; i < 12; i++) { const a = i / 12 * 6.283; p.el(Math.cos(a) * 35, -5 + Math.sin(a) * 17, 3.2, 2.6, '#a8b2c4'); } for (const k of [-1, 1]) p.lin([k * 7, -1, k * 7, 6], 2.4, '#8a94a8'); p.lin([-7, 3, 7, 3], 2.4, '#8a94a8'); }));
  for (const a of [0, 1]) pie('cofre' + a, g => PR.cofre(g, X, Y, a)); pie('antorcha', g => PR.antorcha(g, X, Y, -1)); for (let i = 0; i < 4; i++) for (const [n, c] of [['v', '#48d850'], ['r', '#f0484c'], ['g', '#8a94a8']]) pie('ban_' + n + i, g => PR.bandera(g, X, Y, i, c));
  pie('roca', g => PR.roca(g, X, Y, 34, 0)); pie('rocag', g => PR.roca(g, X, Y, 46, .4)); pie('roca2', g => PR.roca(g, X, Y, 22, 1));
  pie('bobina0', g => PR.bobina(g, X, Y, -1)); { const l = lazo; O.bobina1 = z(g => { try { PR.bobina(g, X, Y, 0); } catch (e) { } }); }
  for (const a of [0, 1]) { pie('aro' + a, g => { PR.aro(g, X, Y, a, 0); PR.aro(g, X, Y, a, 1); }); pie('luz' + a, g => PR.luz(g, X, Y, a)); pie('placa' + a, g => PR.placa(g, X, Y, a)); pie('diana' + a, g => PR.diana(g, X, Y, a)); pie('palanca' + a, g => PR.palanca(g, X, Y, a)); }
  pie('bolo', g => PR.bolo(g, X, Y)); pie('cristal', g => PR.cristal(g, X, Y, 78)); pie('cristalg', g => PR.cristal(g, X, Y, 108)); pie('emisor', g => PR.emisor(g, X, Y)); pie('zarza', g => { PR.zarza(g, X - 20, Y); PR.zarza(g, X + 22, Y + 4); });
  pie('peana', g => P(g, p => { p.el(0, -2, 56, 25, '#16202a'); p.el(0, -6, 52, 22, '#53707e'); p.el(-3, -8, 47, 19, '#88a6b0'); p.el(0, -7, 40, 16, '#16202a'); p.el(0, -7, 35, 13.4, '#249a2c'); p.el(0, -7, 28, 10, '#5ce84c'); p.el(-3, -8, 16, 5, '#c4ffa8'); }));
  pie('bomba', g => P(g, p => { p.el(0, -17, 19, 19, '#10131c'); p.el(-2, -19, 16, 16, '#343c50'); p.el(-7, -25, 5, 5, '#a8b4cc'); p.poly([-6, -40, 6, -40, 6, -33, -6, -33], '#6a7488'); p.lin([0, -40, 6, -48, 14, -48], 3, '#b88848'); p.el(3, -14, 7, 6, '#3a0a0c'); p.el(3, -14, 5, 4, '#ff4a40'); }));
  pie('monton', g => P(g, p => { p.el(0, -2, 34, 14, '#3a2814'); p.masa([-28, 0, -18, -14, 0, -20, 18, -13, 28, 0], '#7a5630'); p.masa([-20, -4, -12, -12, 0, -16, 10, -11, 8, -4], '#a87c48'); p.el(12, -6, 5, 4, '#5a3c1e'); })); pie('huella', g => P(g, p => { p.el(0, 0, 9, 6, '#8cf23c'); for (const k of [-1, 0, 1]) p.el(k * 7, -9 + Math.abs(k) * 2, 3.4, 4, '#8cf23c'); }));
  for (const a of [0, 1]) pie('robot' + a, g => P(g, p => { const E = a ? '#6a7488' : '#ff4a40'; for (const k of [-1, 1]) { p.lin([k * 10, -14, k * 13, -2], 7, '#2c3240'); p.el(k * 14, -1, 8, 4, '#53607a'); p.lin([k * 20, -34, k * 28, -20], 6, '#53607a'); p.el(k * 29, -18, 5, 5, '#a8b2c4'); } p.poly([-20, -46, 20, -46, 17, -13, -17, -13], '#2c3240'); p.poly([-17, -43, 17, -43, 14, -16, -14, -16], '#7a869c'); p.poly([-17, -43, -4, -43, -6, -16, -14, -16], '#b4becf'); p.poly([-15, -70, 15, -70, 18, -49, -18, -49], '#2c3240'); p.poly([-12, -67, 12, -67, 15, -52, -15, -52], '#94a0b4'); p.lin([-10, -60, 10, -60], 7, '#10131c'); for (const k of [-1, 1]) p.el(k * 6, -60, 3.4, 3, E); p.lin([0, -70, 0, -79], 2.6, '#53607a'); p.el(0, -81, 4, 4, E); }));
  pie('raices', g => P(g, p => { for (let i = 0; i < 6; i++) { const x = -26 + i * 10.4, k = i % 2 ? 1 : -1, Q = [x, 4, x + k * 9, -18, x - k * 8, -36, x + k * 5, -54]; p.lin(Q, 9, '#16341c'); p.lin(Q, 6, i % 3 ? '#4a9a3c' : '#36802e'); p.lin(Q.map(v => v - 1.6), 1.8, '#a8e878'); } p.lin([-30, -20, 0, -14, 30, -22], 8, '#16341c'); p.lin([-30, -20, 0, -14, 30, -22], 5, '#4a9a3c'); }));
  for (const a of [0, 1]) pie('consola' + a, g => P(g, p => { p.poly([-30, 4, 30, 4, 25, -26, -25, -26], '#16202a'); p.poly([-26, 1, 26, 1, 22, -24, -22, -24], '#53707e'); p.poly([-26, 1, -14, 1, -12, -24, -22, -24], '#88a6b0'); p.poly([-32, -64, 32, -64, 27, -26, -27, -26], '#16202a'); p.poly([-27, -60, 27, -60, 23, -31, -23, -31], a ? '#249a2c' : '#a81c30'); p.lin([-20, -45, -10, -45, -4, -54, 4, -36, 10, -45, 20, -45], 3, a ? '#c4ffa8' : '#ffc0b0'); for (const k of [-12, 0, 12]) p.el(k, -14, 4, 3.4, k ? '#ffd860' : a ? '#5ce84c' : '#ff4a50'); }));
  pie('poste', g => P(g, p => { p.poly([-20, 4, 20, 4, 14, -10, -14, -10], '#5a3a1a'); p.poly([-9, -8, 9, -8, 7, -70, -7, -70], '#8a5e2c'); p.lin([-4, -66, -5, -10], 3, '#dcb068'); for (let i = 0; i < 4; i++) p.lin([-10, -24 - i * 11, 10, -28 - i * 11], 7, i % 2 ? '#e2dabe' : '#b8ae90'); p.el(0, -76, 11, 11, '#a06a10'); p.el(-1, -77, 8, 8, '#ffd860'); }));
  pie('meta', g => P(g, p => { p.el(0, -2, 50, 22, '#16202a'); p.el(0, -4, 44, 18, '#249a2c'); p.el(0, -4, 34, 13, '#5ce84c'); p.el(0, -4, 20, 7, '#ffffff'); }));
  return [O, X, Y]; }"""
if __name__ == '__main__':
    with sync_playwright() as p:
        b = p.chromium.launch(executable_path='/opt/pw-browsers/chromium'); pg = b.new_page(); er = []; pg.on('pageerror', lambda e: er.append(str(e))); pg.set_content('<body>')
        pg.add_script_tag(content='\n'.join(open(os.path.join(A, f)).read() for f in ('dibujo.js', 'lugares.js', 'castillo.js', 'laboratorio.js', 'misiones.js', 'pruebas.js')))
        K = pg.evaluate("() => Object.keys(PB_SALAS)"); S = {}; SOL = {}
        for k in K: S[k] = png(pg.evaluate("k => { BW.hal = null; const s = PB_SALAS[k]; return lbLienzo(s.W, s.H, () => s.f()); }", k)); SOL[k] = pg.evaluate("k => PB_SALAS[k].sol.map(q => q.map(Math.round))", k)
        F = png(pg.evaluate("() => lbLienzo(560, 432, () => pbFuera())"))
        pg = b.new_page(); pg.on('pageerror', lambda e: er.append(str(e))); pg.set_content('<body>'); mu = open(os.path.join(N, 'muestra_escenas.js')).read(); i = mu.index('const PR = {'); j = mu.index('function rayo('); q = [l for l in mu.split('\n') if l.startswith(('const obj', 'const lazo', 'const K =', 'function fx('))]
        print([x[:40] for x in q])
        pg.add_script_tag(content='\n'.join(open(os.path.join(N, f)).read() for f in ('../coloso/dibujo.js', 'dibujo.js', 'efectos.js', 'formas2.js', 'formas3.js', 'formas4.js', 'formas5.js', 'formas6.js', 'iconos.js', 'formas7.js', 'formas8.js')) + '\nconst KK_ = new Map(), K = (k, f) => KK_.get(k) || (KK_.set(k, f()), KK_.get(k)), lazo = () => {}, fx = () => {};\n' + [x for x in q if x.startswith('const obj')][0] + '\n' + mu[i:j])
        O, X, Y = pg.evaluate(OBJ); b.close(); print(er)
    I = {k: png(v) for k, v in O.items()}; D = {}; C = {}
    for k, im in I.items(): q = im.getbbox(); C[k] = im.crop(q); D[k] = [q[0] - X, q[1] - Y]
    H, P = Image.new('RGBA', (1024, 2048)), {}; x = y = al = 0
    for k in sorted(C, key=lambda k: -C[k].height):
        c = C[k]
        if x + c.width > 1024: x, y, al = 0, y + al + 1, 0
        H.paste(c, (x, y)); P[k] = [x, y, c.width, c.height, *D[k]]; x += c.width + 1; al = max(al, c.height)
    H = H.crop((0, 0, 1024, y + al))
    if len(sys.argv) > 1:
        for k, im in {**S, 'fuera': F, 'obj': H}.items(): o = Image.new('RGBA', im.size, (90, 130, 80, 255)); o.alpha_composite(im); o.save(f'{sys.argv[1]}/pb_{k}.png')
    T = {**S, 'fuera': F, 'obj': H}
    with ThreadPoolExecutor(4) as E: W = dict(zip(T, E.map(lambda im: webp(paleta(im)), T.values())))
    o = "// Hecho por tools/art/bellwood/hornear_pruebas.py: no editar a mano. Centro de pruebas del Brazalete (8.62, solo APK).\n"
    o += ''.join(f"BW_SRC.i.pb_{k} = {json.dumps([W[k], *S[k].size])};\n" for k in S) + "const PB_FUERA = " + json.dumps([W['fuera'], *F.size]) + ", PB_OBJ = " + json.dumps({'src': W['obj'], 'f': P}, separators=(',', ':')) + ", PB_SOL = " + json.dumps(SOL, separators=(',', ':')) + ";\n"
    open(SAL, 'w').write(o); print('KB', len(o) // 1024, {k: len(W[k]) // 1024 for k in W})
