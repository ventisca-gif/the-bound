"""8.70 · Fusiones y Grandote. Uso: python3 tests/transmutador/fusiones870.py <página> volcan|ciclon|arrecife|aullido|grandote|reglas|vida [carpeta de capturas]
Cada técnica golpea y no deja piezas; duración según la maestría, separación, espera, dial, bloqueos, cámara de Grandote y vida de cada forma."""
import sys
from playwright.sync_api import sync_playwright
mal = []; Q = sys.argv[2]; FOTO = sys.argv[3] if len(sys.argv) > 3 else None
def ok(n, v): print('  ok ' if v else '  MAL', n, flush=True); None if v else mal.append(n)
with sync_playwright() as p:
    b = p.chromium.launch(executable_path='/opt/pw-browsers/chromium'); pg = b.new_context(viewport={'width': 915, 'height': 412}, has_touch=True, is_mobile=True, device_scale_factor=2 if FOTO else 1).new_page(); errs = []; pg.set_default_timeout(6000); E = pg.evaluate; W8 = pg.wait_for_timeout
    pg.on('pageerror', lambda e: (errs.append(str(e)[:300]), print('  ERR', str(e)[:300]))); pg.on('console', lambda m: (errs.append(m.text[:300]), print('  ERR', m.text[:300])) if m.type in ('error', 'warning') and 'ERR_' not in m.text and 'Failed to load' not in m.text and 'Canvas2D' not in m.text else None)
    pg.goto(sys.argv[1], timeout=90000); W8(2500); pg.click('#tNew'); W8(300); pg.locator('[data-c="transmutador"]').click(); pg.fill('#ccName', 'Prueba'); pg.click('#ccGo'); W8(1200)
    E("""() => { try { closeModal(); closeDialog(); } catch (e) { } const P = G.P; P.tmIni = 0; P.lv = 400; calcStats(P); P.hp = P.S.maxhp; P.mp = P.S.maxmp; G.time = 720; P.tmAdn = Object.fromEntries(TM_FORM_IDS.map(k => [k, 1])); const W = G.world; let best = null;
      for (let y = 20; y < W.h - 20 && !best; y += 2) for (let x = 25; x < W.w - 25; x += 2) { const i0 = W.I(x, y); if (W.ter[i0] !== T.GRASS || W.townAt[i0] >= 0) continue; let n = 0; for (let j = -7; j <= 7; j++) for (let k = -12; k <= 12; k++) { const i = W.I(x + k, y + j); if (W.ter[i] !== T.GRASS || W.lvl[i] !== W.lvl[i0]) n++; } if (!n) { best = [x, y]; break; } }
      setMap(W, best[0] * 16, best[1] * 16, 'right'); for (const o of W.objs) if (Math.abs(o.tx - best[0]) < 16 && Math.abs(o.ty - best[1]) < 11) o.hidden = true; window.B = [best[0] * 16, best[1] * 16]; setInterval(() => { const m = document.getElementById('modal'); if (m && !m.hidden) closeModal(); P.hp = Math.max(P.hp, P.S.maxhp * .6); P.mp = P.S.maxmp; }, 200);
      window.MIOS = new Set(); setInterval(() => { for (const e of G.ents) if (e.type === 'npc' || e.type === 'mob' && !MIOS.has(e)) e.remove = true; }, 60);
      window.limpia = d => { for (const e of G.ents) if (['mob', 'npc', 'numuro', 'proj'].includes(e.type)) e.remove = true; MIOS.clear(); P.tmBat = 100; P.tmBatV = 0; P.x = B[0]; P.y = B[1]; P.busy = 0; P.cds = {}; P.acts = []; P.atkCd = 0; P.dir = d; };
      window.saco = (x, y, o) => { const m = spawnMob('lobo', 300, P.x + x, P.y + y, 0, null); m.map = G.map.id; m.hp = m.maxhp = 1e12; m.spd = 0; m.dmg = 0; m.stun = 1e6; Object.assign(m, o); G.ents.includes(m) || G.ents.push(m); MIOS.add(m); return window.M = m; };
      window.qD = 0; hitMob = (o => function (m, d, s, ...a) { if (MIOS.has(m)) { qD += d; window.qN = (window.qN || 0) + 1; if (s && s.summon) window.qC = (window.qC || 0) + d; } return o(m, d, s, ...a); })(hitMob); }""")
    forma = lambda f: (E("f => { const P = G.P; limpia('right'); if (tmActive(P)) tmApply(P, false); tmApply(P, true, f); P.busy = 0; }", f), pg.wait_for_function("f => tmActive(G.P) && tmFormId(G.P) === f && TMJ[f].st === 2", arg=f, timeout=15000))
    vivo = "DP.L.filter(e => !e.remove)"; CL = {'x': 167, 'y': 0, 'width': 580, 'height': 412}
    def usa(f, i, n, dur, d='right', x=70):
        E("([f, i, d, x]) => { limpia(d); G.P.tmEq = {}; if (i > 3) tmEquipa(G.P, f, 0, i); limpia(d); const v = DIRV[d]; saco(v[0] * x, v[1] * x * .8); qD = 0; qN = 0; qC = 0; }", [f, i, d, x]); W8(180); pg.locator(f'#tmControls [data-tmt="{0 if i > 3 else i}"]').tap()
        if FOTO:
            for j in range(9): W8(max(20, int(dur * 1000 / 9) - 75)); pg.screenshot(path=f'{FOTO}/{f}_{i}_{j}.png', clip=CL)
        else: W8(int(dur * 1000) + 500)
        r = E("[qN, qD / tmDamage(G.P, 1, true), G.fx.length]"); ok(f'{n}: {r[0]} golpes, ×{r[1]:.1f}, {r[2]} piezas', r[0] > 0 and r[2] < 60); W8(500)
    TEC = {'volcan': [1.3, 1.6, 1.8, 1.6, 2, 2.6], 'ciclon': [1.1, 2.4, 1.2, 1.3, 2.1, 1.9], 'arrecife': [1.2, 1.4, 1.5, 1.4, 2.6, 2.4], 'aullido': [1.1, 1.4, 1.3, 1.5, 1.8, 2.4], 'grandote': [1.9, 1.7, 1.8, 1.5, 2, 2.4, 2.2]}
    if Q in TEC:
        forma(Q); W8(1400);
        for i, t in enumerate(TEC[Q]): usa(Q, i, E(f"tmTodas('{Q}')[{i}].n[0]"), t, ['right', 'left', 'down', 'right'][i % 4], 60)
        E("() => { limpia('right'); saco(28, 0); qD = 0; for (let i = 0; i < 6; i++) setTimeout(() => { G.P.atkCd = 0; G.P.busy = 0; tmAttack(G.P, -1); }, i * 300); }"); W8(2300); ok('⚔ golpea', E("qD > 0"))
        W8(6500); ok('no queda nada vivo', E("NX_VIVO.size === 0"))
        if Q == 'grandote':
            ok('la cámara se aleja', E("CAMZ.v > 1 && CAMZ.up > 0")); E("tmApply(G.P, false)"); W8(300); ok('y vuelve al quitártelo', E("CAMZ.v === 1 && CAMZ.up === 0"))
    elif Q == 'reglas':
        E("() => { tmApply(G.P, false); G.P.lv = 400; calcStats(G.P); }"); E("tmToggle(G.P, 'volcan')"); W8(500); ok('fusión de 30 s', E("FU.k === 'volcan' && FU.t > 28 && FU.T === 30")); ok('barra', pg.locator('#tmfus').count() == 1)
        E("() => { G.P.busy = 0; FU.t = 0.2; }"); W8(700); ok('se separa en Coloso', E("tmActive(G.P) && tmFormId(G.P) === 'coloso' && FU.k === null && FU.cd > 40")); E("() => { G.P.busy = 0; tmToggle(G.P, 'aullido'); }"); ok('hay que esperar', E("tmFormId(G.P) === 'coloso'"))
        E("() => { FU.cd = 0; G.P.tmM = { ...G.P.tmM, ciclon: tmxNec(40) + 1 }; tmToggle(G.P, 'ciclon'); }"); W8(300); ok('nivel 40 de maestría: 90 s', E("FU.T === 90")); E("() => { G.P.tmM.ciclon = TMX_MAX; }"); W8(300); ok('maestría 100: sin límite', E("FU.T === Infinity")); E("G.P.tmBat = 0.05"); W8(600); ok('acaba con la batería', E("!tmActive(G.P) && FU.k === null && FU.cd === 0"))
        E("() => { const P = G.P; P.tmBat = 100; P.tmBatV = 0; P.busy = 0; P.tmAdn = {}; P.lv = 420; }"); ok('Aullido, bloqueos', E("tmLocked({lv: 376, tmAdn: G.P.tmAdn}, 'aullido') && tmLocked(G.P, 'grandote')")); E("tmPickOpen(true)"); W8(500)
        for n in range(3): 
            pg.locator('.core-hoja').tap(); W8(700); ids = E("[...document.querySelectorAll('.core-node')].map(b => b.dataset.coreForm).join()"); print('   página', ids)
            if FOTO: pg.screenshot(path=f'{FOTO}/dial_{n}.png')
            if 'volcan' in ids: ok('página de fusiones', ids == 'volcan,ciclon,arrecife,aullido')
        E("tmPickOpen(false)")
    else:
        L = E("""() => { const P = G.P; P.lv = 500; P.tmM = {}; tmApply(P, false); calcStats(P); const h = P.S.maxhp, a = P.S.atk; return TM_FORM_IDS.map(k => { tmApply(P, true, k); return [k, Math.round((P.S.maxhp / h - 1) * 100), Math.round((P.S.atk / a - 1) * 100)]; }).sort((a, b) => b[1] - a[1]); }""")
        for x in L: print('  ', *x)
        ok('Grandote, el primero en vida', L[0][0] == 'grandote'); ok('las cuatro fusiones, detrás', {x[0] for x in L[1:5]} == {'volcan', 'ciclon', 'arrecife', 'aullido'}); ok('todas dan al menos un 25 %', L[-1][1] >= 25)
    ok('sin errores ' + '; '.join(errs[:4]), not errs); b.close()
print('TODO OK' if not mal else 'FALLOS: ' + ' | '.join(mal)); sys.exit(1 if mal else 0)
