"""8.67 · Duplo y Tragón. Uso: python3 tests/transmutador/duplo_tragon.py <página> duplo|tragon|reglas [carpeta de capturas]
Clones (libre, los dos de «Multiplicarse», lanzar, morir, dejar la forma), tragar y escupir (también jefes, cambio de mapa y muerte), basura que se va y otro jugador que lo ve."""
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
    vivo = "DP.L.filter(e => !e.remove)"; CL = {'x': 217, 'y': 40, 'width': 480, 'height': 300}
    def usa(f, i, n, dur, d='right', x=70):
        E("([f, i, d, x]) => { limpia(d); G.P.tmEq = {}; if (i > 3) tmEquipa(G.P, f, 0, i); limpia(d); const v = DIRV[d]; saco(v[0] * x, v[1] * x * .8); qD = 0; qN = 0; qC = 0; }", [f, i, d, x]); W8(180); pg.locator(f'#tmControls [data-tmt="{0 if i > 3 else i}"]').tap()
        if FOTO:
            for j in range(9): W8(max(20, int(dur * 1000 / 9) - 75)); pg.screenshot(path=f'{FOTO}/{f}_{i}_{j}.png', clip=CL)
        else: W8(int(dur * 1000) + 500)
        r = E("[qN, qD / tmDamage(G.P, 1, true), G.fx.length]"); ok(f'{n}: {r[0]} golpes, ×{r[1]:.1f}, {r[2]} piezas', r[0] > 0 and r[2] < 60); W8(500)
    if Q == 'duplo':
        forma('duplo'); W8(1200); ok('sale con un clon libre', E(f"{vivo}.length === 1 && {vivo}[0].lib === 1")); E("saco(110, 20)"); E("qC = 0"); W8(3500); ok('el clon libre ataca solo', E("qC > 0")); 
        if FOTO: pg.screenshot(path=FOTO + '/libre.png', clip=CL)
        for i, (n, t) in enumerate([('Multiplicarse', 1.2), ('Lanzar clon', 1.5), ('Paliza a tres', 1.3), ('Cambiazo', .9), ('Torre', 2.1), ('Eco sónico', 1.4), ('Estampida', 1.9), ('¡Te tengo!', 2.2)]):
            usa('duplo', i, n, t, ['right', 'left', 'down', 'right'][i % 4])
            if i == 0: ok('uno libre y dos fijos con media vida', E(f"{vivo}.length === 3 && {vivo}.every(e => e.maxhp === Math.round(G.P.S.maxhp / 2))"))
        ok('siguen siendo tres como mucho', E(f"{vivo}.filter(e => !e.tmp).length <= 3")); E("limpia('right')"); W8(300)
        r = E("""() => { const P = G.P, L = DP.L.filter(e => !e.remove && !e.lib), h = L.map(e => e.hp); P.ifr = 0; P.hp = P.S.maxhp; const a = P.hp; hurtPlayer(3000, {}); return [a - P.hp, ...L.map((e, i) => h[i] - e.hp)]; }"""); ok(f'reparte el daño: {r}', r[0] > 0 and all(v > 0 for v in r[1:]))
        E("() => { for (const e of DP.L) if (e.lib) dpHerida(e, 1e12); }"); ok('el libre cae', E(f"!{vivo}.some(e => e.lib)")); E("DP.vuelve = 0"); W8(400); ok('y vuelve', E(f"{vivo}.some(e => e.lib)"))
        E("saco(60, 0)"); pg.locator('#tmControls [data-tmt="1"]').tap(); W8(350); ok('agarra', E(f"{vivo}.some(e => e.vue)")); E("tmApply(G.P, false)"); W8(500); ok('al dejar la forma se van todos', E("!G.ents.some(e => e.type === 'dupclon' && !e.remove)"))
    if Q == 'tragon':
        forma('tragon'); W8(900); ok('basura alrededor', E("G.fx.filter(f => f.k === 'trasto').length") >= 6); E("(() => { let n = 0; const t = setInterval(() => { G.P.x += 3; if (++n > 120) clearInterval(t); }, 16); })()"); W8(2300); n = E("G.fx.filter(f => f.k === 'trasto').length"); ok(f'la va dejando, con tope ({n})', 6 <= n <= 16)
        if FOTO: pg.screenshot(path=FOTO + '/basura.png', clip=CL)
        for i, (n, t) in enumerate([('Lanzar basura', 1.4), ('Tragar', 1.1), ('Vómito ácido', 1.6), ('Eructo', 1.2), ('Panzazo', 1.3), ('Montaña', 2.4), ('Banquete', 2.2)]):
            usa('tragon', i, n, t, ['right', 'left', 'down', 'right'][i % 4])
            if i == 1:
                ok('se lo ha tragado', E("!!G.P._tg && G.P._tg.m === M && !G.ents.includes(M)")); E("qD = 0; G.P.cds = {}"); pg.locator('#tmControls [data-tmt="1"]').tap(); W8(1100); ok('lo escupe con daño y sigue vivo', E("!G.P._tg && G.ents.includes(M) && !M.remove && qD > 0"))
                if FOTO: pg.screenshot(path=FOTO + '/escupe.png', clip=CL)
        T = '#tmControls [data-tmt="1"]'; traga = lambda o='{}': (E("o => { limpia('right'); G.P.tmEq = {}; saco(50, 0, o); }", eval(o)), W8(60), pg.locator(T).tap(), W8(1000))
        traga("{'boss': 1}"); ok('a un jefe solo lo muerde', E("!!G.P._tg && G.P._tg.m === null && G.ents.includes(M)")); E("G.P.cds = {}"); W8(200); pg.locator(T).tap(); W8(1000); ok('y escupe igual', E("!G.P._tg"))
        traga(); W8(5200); ok('si no lo escupe, sale solo', E("!G.P._tg && G.ents.includes(M)"))
        traga(); E("tmApply(G.P, false)"); W8(200); ok('al dejar la forma, lo suelta', E("!G.P._tg && G.ents.includes(M) && !M.remove")); W8(600); ok('y la basura desaparece', E("!G.fx.some(f => f.k === 'trasto')"))
        forma('tragon'); traga(); E("setMap(G.world, B[0] + 200, B[1], 'right')"); W8(300); ok('al cambiar de sitio, lo suelta', E("!G.P._tg && G.ents.includes(M)"))
    if Q == 'reglas':
        E("G.P.lv = 349; calcStats(G.P)"); ok('Duplo: con su núcleo, abierto a 349; sin él, cerrado a 700', E("(() => { const P = G.P, a = P.tmAdn, n = P.lv, v = !tmLocked(P, 'duplo'); P.tmAdn = {}; P.lv = 700; const w = tmLocked(P, 'duplo'); P.tmAdn = a; P.lv = n; return TM_FORMS.duplo.lv === 500 && v && w; })()")); ok('extras a 360-390 y 350-370', E("['duplo','tragon'].map(f => TM_FORMS[f].ex.map(t => t.lv).join()).join(' ')") == '360,370,380,390 350,360,370')
        E("G.P.lv = 400; calcStats(G.P)"); ok('ninguna técnica repite nombre', E("(() => { const L = TM_FORM_IDS.flatMap(k => tmTodas(k).map(t => t.n[0])); return new Set(L).size === L.length; })()"))
        r = E("""() => { const g = 1, L = TM_FORM_IDS.map(k => { const b = TM_FORMS[k].buff(g); return [k, b.atk || 0, b.hp || 0]; }), o = j => L.slice().sort((a, b) => b[j] - a[j]).map(a => a[0] + ' ' + a[j].toFixed(3)); return [o(1).slice(0, 7), o(2).slice(0, 7)]; }"""); print('  fuerza', r[0]); print('  vida  ', r[1])
        for f in ('duplo', 'tragon'):
            forma(f); ok(f + ' iconos', E("async f => { for (const t of tmTodas(f)) { const i = new Image(); i.src = tmIco(f, t.ico); await i.decode(); if (i.naturalWidth !== 60) return false; } return true; }", f))
        ok('altura', print('   alto', E("['duplo','tragon'].map(k => -TMJ[k].S.f.c_idle_0_0[5] / 2)")) is None)
        # otro jugador con clones
        r = E("""() => { const r = { map: G.map.id, tmf: 'duplo', L: 0, x: G.P.x, y: G.P.y, app: {} }; G.remote.set('zz', r); extraRecv(r, { dc: [[G.P.x + 30, G.P.y, 0, 1, 0, 0], [G.P.x - 30, G.P.y, 1, 7, 30, 12], 'x'] }); return r._dc.length; }"""); W8(300); ok('otro jugador: se ven sus clones', r == 2 and E("G.ents.filter(e => e.type === 'dupclon' && e.lejos).length") == 2); E("(() => { const r = G.remote.get('zz'); r.tmf = null; extraRecv(r, {}); G.remote.delete('zz'); })()"); W8(200); ok('y se quitan', E("!G.ents.some(e => e.type === 'dupclon' && e.lejos && !e.remove)"))
    ok('sin errores ' + '; '.join(errs[:4]), not errs); b.close()
print('TODO OK' if not mal else 'FALLOS: ' + ' | '.join(mal)); sys.exit(1 if mal else 0)
