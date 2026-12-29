"""8.69 · alcantarillas, alarmas, fama, nave, carrera y marchas de Céfiro. Uso: python3 tests/bellwood869.py <página> cloaca|heroe|nave|carrera [carpeta de capturas]"""
import sys
from playwright.sync_api import sync_playwright
mal, errs = [], []; Q = sys.argv[2]; FOTO = sys.argv[3] if len(sys.argv) > 3 else None
def ok(n, v): print('  ok ' if v else '  MAL', n, flush=True); None if v else mal.append(n)
with sync_playwright() as p:
    b = p.chromium.launch(executable_path='/opt/pw-browsers/chromium'); pg = b.new_context(viewport={'width': 915, 'height': 412}, has_touch=True, is_mobile=True, device_scale_factor=2 if FOTO else 1).new_page(); E = pg.evaluate; W8 = pg.wait_for_timeout
    pg.on('pageerror', lambda e: errs.append(str(e)[:300])); pg.on('console', lambda m: errs.append(m.text[:300]) if m.type == 'error' and 'net::' not in m.text and 'Failed to load' not in m.text else None)
    pg.goto(sys.argv[1]); W8(2500); pg.click('#tNew'); W8(300); pg.locator('[data-c="transmutador"]').click(); pg.fill('#ccName', 'Prueba'); pg.click('#ccGo'); W8(1200)
    E("""() => { try { closeModal(); closeDialog(); } catch (e) { } BOT97.cap = 0; bot97Tick = () => {}; const P = G.P; P.tmIni = 0; P.lv = 400; calcStats(P); P.hp = P.S.maxhp; P.mp = P.S.maxmp; G.time = 720; P.tmAdn = Object.fromEntries(Object.keys(TM_ADN).filter(k => k !== 'tragon').map(k => [k, 1])); AL.sig = 1e9; setInterval(() => { P.ifr = 9; P.hp = P.S.maxhp; P.tmBat = 100; }, 100);
      window.va = (x, y) => { P.x = x; P.y = y; P.busy = 0; }; window.usa = () => { const t = interactTarget(); if (t && t.kind === 'xact') { t.o.f ? t.o.f() : XACT[t.o.xact][2](t.o); return typeof t.label === 'function' ? t.label() : t.label; } return ''; }; }""")
    foto = lambda n: pg.screenshot(path=f'{FOTO}/{n}.png') if FOTO else None
    forma = lambda f: (E("f => { const P = G.P; P.tmBat = 100; P.busy = 0; if (tmActive(P)) tmApply(P, false); tmApply(P, true, f); P.busy = 0; }", f), pg.wait_for_function("f => tmActive(G.P) && tmFormId(G.P) === f", arg=f), W8(300))
    E("goBellwood()")
    W8(2500); ok('en Bellwood ' + E("G.map.id"), E("G.map.id === 'bellwood'")); E("AL.sig = 1e9")
    if Q == 'cloaca':
        print(E("CV.L.map(o => [o.x >> 4, o.y >> 4])")); E("va(CV.L.find(o => /\\u{1F573}/u.test(o.l() || '')).x, CV.L.find(o => /\\u{1F573}/u.test(o.l() || '')).y + 10)"); W8(500); foto('boca'); ok('baja', E("usa()")); W8(2500); ok('dentro', E("G.map.id === 'bw_cloaca'")); foto('clo0')
        E("va(19 * 16 + 8, 34 * 16 + 20)"); W8(200); ok('recoge ' + E("usa()"), E("countItem('bolsa_basura') > 0")); W8(200); ok('ya no está', 'ecoger' not in E("usa()"))
        E("va(24 * 16, 26 * 16 + 8)"); W8(700); foto('clo1')
        r = E("""() => { const P = G.P; giveItem('bolsa_basura', 200, true); const n0 = countItem('bolsa_basura'); for (let i = 0; i < 60; i++) bolsaBusca(1); const a = countItem('adn_tragon'); bolsaBusca(500); return [n0, a, countItem('adn_tragon'), countItem('bolsa_basura')]; }"""); print('  ', r); ok('ADN con tope de 100', 20 < r[1] <= 100 and r[2] == 100 and r[3] == 0)
        E("G.P.lv = 339"); E("tmAdnActiva('tragon')"); ok('pide nivel 340', E("!G.P.tmAdn.tragon")); E("G.P.lv = 340"); E("tmAdnActiva('tragon')"); ok('activado', E("!!G.P.tmAdn.tragon && !tmLocked(G.P, 'tragon')")); ok('se gasta', E("countItem('adn_tragon') === 0"))
        E("giveItem('bolsa_basura', 3, true)"); E("va(8 * 16, 30 * 16 + 28)") ; W8(300); ok('tapón cerrado', E("G.map.solidO[G.map.I(8, 30)] === 1")); E("usa()"); W8(300); ok('sin Tragón no', E("G.map.solidO[G.map.I(8, 30)] === 1")); forma('tragon'); E("va(8 * 16, 29 * 16 - 12)"); W8(400); foto('tapon'); E("usa()"); W8(1300); ok('Tragón lo abre', E("G.map.solidO[G.map.I(8, 30)] === 0")); foto('tapon2')
        E("va(8 * 16, 35 * 16 + 24)"); W8(300); foto('cofre'); n = E("G.P.gold"); E("usa()"); W8(300); ok('cofre', E("G.P.gold") > n); E("G.P.x = 24 * 16; G.P.y = 30 * 16"); W8(1500); ok('lodos', E("MIX.mobs.length") > 0); foto('lodos')
        E("exitInterior()"); W8(1800); ok('sale', E("G.map.id === 'bellwood'"))
        forma('cefiro'); W8(500); v0 = E("G.P.S.spd"); L = []
        for i in range(5): pg.locator('[data-tm-marcha]').tap(); W8(150); L.append(round(E("G.P.S.spd") / v0, 2))
        ok(f'cinco marchas {L} (base {v0:.0f})', len(set(L)) == 5 and L == sorted(L)); E("G.P.anim = 'walk'"); foto('marcha'); E("(() => { const m = spawnMob('lobo', 20, G.P.x + 20, G.P.y, 0, null); m.map = G.map.id; hitMob(m, 5, {}); })()"); W8(200); ok('al pegar se apaga', abs(E("G.P.S.spd") - v0) < 1 and E("CF.m") == 0); pg.locator('[data-tm-marcha]').tap(); ok('espera 3 s', E("CF.m") == 0); W8(3200); pg.locator('[data-tm-marcha]').tap(); ok('y vuelve', E("CF.m") == 1); E("CF.m = 5; calcStats(G.P)"); pg.keyboard.down('ArrowRight'); W8(600); foto('estela'); pg.keyboard.up('ArrowRight')
    if Q == 'heroe':
        for k, f in [('fuego', 'abisal'), ('derrumbe', 'coloso'), ('gato', 'insecto'), ('robot', 'circuito'), ('robo', 'cefiro')]:
            E("va(60 * 16, 42 * 16)"); forma(f); E("k => { AL.c = null; alEmpieza(k); }", k); W8(200); ok(k + ' sale', E("!!AL.c")); f0 = E("cfaF()")
            E("(() => { const q = alPos(AL.c); va(q.x + 30, q.y + 26); AL.c.a = 0; })()"); W8(700); foto('al_' + k); W8(500)
            for i in range(14):
                if not E("!!AL.c"): break
                E("(() => { const c = AL.c, o = c.o.find(o => o.v > 0) || alPos(c); va(o.x + (c.k === 'robo' ? 3 : 12), o.y + 10); if (c.k !== 'robo') usa(); })()"); W8(420)
            ok(f'{k} resuelto, fama {f0} → {E("cfaF()")}', not E("!!AL.c") and E("cfaF()") >= f0 + 9 - (f0 > 91) * 9); W8(300)
        E("tmApply(G.P, false)"); W8(200); E("va(CIO.t[1].x, CIO.t[1].y + 14)"); W8(200); foto('hidrante0'); f0 = E("cfaF()"); E("hitCircle(G.P.x, G.P.y, 40, 5, {})"); W8(700); foto('hidrante1'); ok('romper baja la fama', E("cfaF()") == f0 - 4)
        E("ciD().f = 80"); E("va(CIO.est[0] + 6, CIO.est[1] + 22)"); W8(900); foto('estatua'); n = E("G.P.gold"); E("usa()"); W8(200); ok('regalo de la estatua', E("G.P.gold") > n); E("ciD().f = -50"); W8(500); foto('obra'); E("va(CIO.car[0][0] + 24, CIO.car[0][1] + 16)"); W8(1500); foto('cartel')
        E("AL.c = null; alEmpieza('gato'); AL.c.t0 = G.t - 200"); W8(300); ok('caduca', not E("!!AL.c"))
    if Q == 'nave':
        print('  sitio', E("[NVE.x / 16, NVE.y / 16]")); ok('de día no', E("NVE.on === 0")); E("va(NVE.x + 10, NVE.y + 60)"); E("G.time = 21 * 60"); W8(700); foto('cae'); W8(1800); foto('nave'); ok('cae de noche', E("NVE.on === 1")); E("va(NVE.x, NVE.y + 8)"); W8(200); E("usa()"); W8(2500); ok('sala 1', E("G.map.id === 'bw_nave1'"))
        for i in range(1, 6):
            W8(600); foto(f'sala{i}'); forma(['pequena', 'insecto', 'cefiro', 'ascua', 'coloso'][i - 1]); W8(200)
            if i == 2: E("va(304, 210)")
            for j in range(40):
                h = E("""i => { const S = MIX.s; if (!S || S.ok) return 'fin'; const P = G.P; if (i === 3) { const o = S.p.find(o => !(o.v > S.t)); if (!o) return 'fin'; va(o.x, o.y); return 'a'; } for (const o of S.obj) { const l = o.l ? (typeof o.l === 'function' ? o.l() : o.l) : ''; if (!l || /Puerta/.test(l)) continue; va(o.x, o.y); usa(); return l; } return 'fin'; }""", i); W8(450)
                if h == 'fin' or i == 5 and E("countItem('adn_estelar')"): break
            foto(f'sala{i}b'); print('  ', i, h, E("miN('nav')"))
            if i < 5: ok(f'sala {i} hecha', E("miN('nav')") >= i); W8(2200); E("va(304, 128)"); W8(300); E("usa()"); W8(2600); ok(f'pasa a la {i + 1}', E(f"G.map.id === 'bw_nave{i + 1}'"))
        ok('ADN estelar', E("countItem('adn_estelar') === 2")); a = E("countItem('adn_tragon')"); E("nvEstelar()"); ok('da 15 de ADN', E("countItem('adn_tragon')") == a + 15); E("exitInterior()"); W8(2000); ok('sale', E("G.map.id === 'bellwood'")); E("va(900, 700); G.time = 720"); W8(400); ok('se va de día', E("NVE.on === 0"))
    if Q == 'carrera':
        print('  ', E("[[CAR.x >> 4, CAR.y >> 4], ...CAR.P.map(o => [o.k, o.x >> 4, o.y >> 4])]")); E("va(CAR.x, CAR.y + 12)"); W8(700); foto('salida'); E("usa()"); W8(4200); ok('en marcha', E("CAR.on && CAR.cu <= 0 && CAR.t > 0"))
        k0 = ''
        for i in range(12):
            k = E("CAR.on && CAR.P[CAR.i].k")
            if not k: break
            if k != 'meta' and k != k0: forma({'corre': 'cefiro', 'nada': 'abisal', 'vuela': 'insecto', 'trepa': 'rastreador'}[k]); k0 = k
            E("(() => { const o = CAR.P[CAR.i]; va(o.x - (o.k === 'trepa' ? 0 : 90), o.y + (o.k === 'trepa' ? 6 : 0)); })()"); W8(350); foto(f'tramo{i}_{k}'); E("(() => { const o = CAR.P[CAR.i]; if (o.k === 'trepa') usa(); else va(o.x, o.y); })()"); W8(300)
            if k == 'trepa': W8(400); foto('trepa'); W8(900)
        W8(300); foto('meta'); ok('acaba y guarda', not E("CAR.on") and E("ciD().ca > 0"))
    ok('sin errores ' + ' | '.join(errs[:5]), not errs); b.close()
print('TODO OK' if not mal else 'FALLOS: ' + ' | '.join(mal)); sys.exit(1 if mal else 0)
