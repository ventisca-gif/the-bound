"""8.70, 8.73 y 8.74 · Fusiones y Grandote. Uso: python3 tests/transmutador/fusiones870.py <página> volcan|ciclon|arrecife|aullido|grandote|geoda|fumarola|avispon|meteoro|zarcofago|rastrueno|trifauces|argos|mec880|reglas|vida|agua|bola [carpeta de capturas]
Cada técnica golpea y no deja piezas; duración según la maestría, separación, espera, dial, bloqueos, cámara de Grandote y vida de cada forma."""
import sys
from playwright.sync_api import sync_playwright
mal = []; Q = sys.argv[2]; FOTO = sys.argv[3] if len(sys.argv) > 3 else None
def ok(n, v): print('  ok ' if v else '  MAL', n, flush=True); None if v else mal.append(n)
with sync_playwright() as p:
    b = p.chromium.launch(executable_path='/opt/pw-browsers/chromium'); pg = b.new_context(viewport={'width': 915, 'height': 412}, has_touch=True, is_mobile=True, device_scale_factor=2 if FOTO else 1).new_page(); errs = []; pg.set_default_timeout(6000); E = pg.evaluate; W8 = pg.wait_for_timeout
    pg.on('pageerror', lambda e: (errs.append(str(e)[:300]), print('  ERR', str(e)[:300]))); pg.on('console', lambda m: (errs.append(m.text[:300]), print('  ERR', m.text[:300])) if m.type in ('error', 'warning') and 'ERR_' not in m.text and 'Failed to load' not in m.text and 'Canvas2D' not in m.text else None)
    pg.goto(sys.argv[1], timeout=90000); W8(2500); pg.click('#tNew'); W8(300); pg.locator('[data-c="transmutador"]').click(); pg.fill('#ccName', 'Prueba'); pg.click('#ccGo'); W8(1200)
    E("""() => { try { closeModal(); closeDialog(); } catch (e) { } const P = G.P; P.tmIni = 0; VG_LOCO.p = 0; P.lv = 490; calcStats(P); P.hp = P.S.maxhp; P.mp = P.S.maxmp; G.time = 720; P.tmAdn = Object.fromEntries(TM_FORM_IDS.map(k => [k, 1])); const W = G.world; let best = null;
      for (let y = 20; y < W.h - 20 && !best; y += 2) for (let x = 25; x < W.w - 25; x += 2) { const i0 = W.I(x, y); if (W.ter[i0] !== T.GRASS || W.townAt[i0] >= 0) continue; let n = 0; for (let j = -7; j <= 7; j++) for (let k = -12; k <= 12; k++) { const i = W.I(x + k, y + j); if (W.ter[i] !== T.GRASS || W.lvl[i] !== W.lvl[i0]) n++; } if (!n) { best = [x, y]; break; } }
      setMap(W, best[0] * 16, best[1] * 16, 'right'); for (const o of W.objs) if (Math.abs(o.tx - best[0]) < 16 && Math.abs(o.ty - best[1]) < 11) o.hidden = true; window.B = [best[0] * 16, best[1] * 16]; setInterval(() => { const m = document.getElementById('modal'); if (m && !m.hidden) closeModal(); P.hp = Math.max(P.hp, P.S.maxhp * .6); P.mp = P.S.maxmp; }, 200);
      window.MIOS = new Set(); setInterval(() => { for (const e of G.ents) if (e.type === 'npc' || e.type === 'mob' && !MIOS.has(e)) e.remove = true; }, 60);
      window.limpia = d => { for (const e of G.ents) if (['mob', 'npc', 'numuro', 'proj'].includes(e.type)) e.remove = true; MIOS.clear(); P.tmBat = 100; P.tmBatV = 0; P.x = B[0]; P.y = B[1]; P.busy = 0; P.cds = {}; P.acts = []; P.atkCd = 0; P.dir = d; };
      window.saco = (x, y, o) => { const m = spawnMob('lobo', 300, P.x + x, P.y + y, 0, null); m.map = G.map.id; m.hp = m.maxhp = 1e12; m.spd = 0; m.dmg = 0; m.stun = 1e6; Object.assign(m, o); G.ents.includes(m) || G.ents.push(m); MIOS.add(m); return window.M = m; };
      window.qD = 0; hitMob = (o => function (m, d, s, ...a) { if (MIOS.has(m)) { qD += d; window.qN = (window.qN || 0) + 1; if (s && s.summon) window.qC = (window.qC || 0) + d; } return o(m, d, s, ...a); })(hitMob); }""")
    forma = lambda f: (E("f => { const P = G.P; limpia('right'); if (tmActive(P)) tmApply(P, false); tmApply(P, true, f); P.busy = 0; }", f), pg.wait_for_function("f => tmActive(G.P) && tmFormId(G.P) === f && TMJ[f].st === 2", arg=f, timeout=15000))
    vivo = "DP.L.filter(e => !e.remove)"; CL = {'x': 167, 'y': 0, 'width': 580, 'height': 412}
    def usa(f, i, n, dur, d='right', x=70, base=4):
        E("([f, i, d, x, B0]) => { limpia(d); G.P.tmEq = {}; if (i >= B0) tmEquipa(G.P, f, 0, i); limpia(d); const v = DIRV[d]; saco(v[0] * x, v[1] * x * .8); qD = 0; qN = 0; qC = 0; }", [f, i, d, x, base]); W8(180); pg.locator(f'#tmControls [data-tmt="{0 if i >= base else i}"]').tap()
        if FOTO:
            for j in range(9): W8(max(20, int(dur * 1000 / 9) - 75)); pg.screenshot(path=f'{FOTO}/{f}_{i}_{j}.png', clip=CL)
        else: W8(int(dur * 1000) + 500)
        r = E("[qN, qD / tmDamage(G.P, 1, true), G.fx.length]"); ok(f'{n}: {r[0]} golpes, ×{r[1]:.1f}, {r[2]} piezas', r[0] > 0 and r[2] < 60); W8(500)
    TEC = {'volcan': [1.3, 1.6, 1.8, 1.6, 2, 2.6], 'ciclon': [1.1, 2.4, 1.2, 1.3, 2.1, 1.9], 'arrecife': [1.2, 1.4, 1.5, 1.4, 2.6, 2.4], 'aullido': [1.1, 1.4, 1.3, 1.5, 1.8, 2.4], 'grandote': [1.9, 1.7, 1.8, 1.5, 2, 2.4, 2.2], 'geoda': [1.3, 2.6, 1.4, 1.4, 2.8, 2.4, 6], 'fumarola': [2.6, 1.3, 1.4, 1.5, 2.2, 2, 6.4], 'avispon': [1.6, 1.3, 1.9, 1.3, 2.4, 2, 2.2], 'meteoro': [1.5, 2.6, 2, 2.9, 2.2, 3.4], 'zarcofago': [1.7, 1.6, 2.6, 2.4], 'rastrueno': [1.8, 1.5, 1.5, 3], 'trifauces': [1.5, 1.8, 1.8, 2.4], 'argos': [1.6, 2.4, 3.2, 2.2]}
    if Q in TEC:
        forma(Q); W8(1400);
        for i, t in enumerate(TEC[Q]): usa(Q, i, E(f"tmTodas('{Q}')[{i}].n[0]"), t, ['right', 'left', 'down', 'right'][i % 4], 60, 3 if Q == 'meteoro' else 4)
        E("() => { limpia('right'); saco(28, 0); qD = 0; for (let i = 0; i < 6; i++) setTimeout(() => { G.P.atkCd = 0; G.P.busy = 0; tmAttack(G.P, -1); }, i * 300); }"); W8(2300); ok('⚔ golpea', E("qD > 0"))
        W8(9500 if Q in ('zarcofago', 'argos') else 6500); print('   vivas', E("[...NX_VIVO].map(v => v.f).map(f => f.k + ' ' + f.t.toFixed(1) + '/' + f.dur)")); ok('no queda nada vivo', E("[...NX_VIVO].map(v => v.f).filter(f => f.k !== 'diana' && f.k !== 'lazo').length === 0"))
        if Q == 'grandote':
            ok('la cámara se aleja', E("CAMZ.v > 1 && CAMZ.up > 0")); E("tmApply(G.P, false)"); W8(300); ok('y vuelve al quitártelo', E("CAMZ.v === 1 && CAMZ.up === 0"))
    elif Q == 'reglas':
        E("() => { tmApply(G.P, false); G.P.lv = 400; calcStats(G.P); }"); E("tmToggle(G.P, 'volcan')"); W8(500); ok('fusión de 30 s', E("FU.k === 'volcan' && FU.t > 28 && FU.T === 30")); ok('barra', pg.locator('#tmfus').count() == 1)
        E("() => { G.P.busy = 0; FU.t = 0.2; }"); W8(700); ok('se separa en Coloso', E("tmActive(G.P) && tmFormId(G.P) === 'coloso' && FU.k === null && FU.cd > 40")); E("() => { G.P.busy = 0; tmToggle(G.P, 'aullido'); }"); ok('hay que esperar', E("tmFormId(G.P) === 'coloso'"))
        E("() => { FU.cd = 0; G.P.tmM = { ...G.P.tmM, ciclon: tmxNec(40) + 1 }; tmToggle(G.P, 'ciclon'); }"); W8(300); ok('nivel 40 de maestría: 90 s', E("FU.T === 90")); E("() => { G.P.tmM.ciclon = TMX_MAX; }"); W8(300); ok('maestría 100: sin límite', E("FU.T === Infinity")); E("G.P.tmBat = 0.05"); W8(600); ok('acaba con la batería', E("!tmActive(G.P) && FU.k === null && FU.cd === 0"))
        for k in ('geoda', 'fumarola', 'avispon', 'meteoro', 'zarcofago', 'rastrueno', 'trifauces', 'argos'):
            E("k => { FU.cd = 0; G.P.lv = 535; calcStats(G.P); G.P.tmBat = 100; G.P.tmBatV = 0; G.P.busy = 0; G.P.tmM = { ...G.P.tmM, [k]: 0 }; tmToggle(G.P, k); }", k); W8(300); t0 = E("FU.T"); E("k => { G.P.tmM[k] = TMX_MAX; }", k); W8(300)
            ok(k + ': 30 s al principio y sin límite con maestría 100', t0 == 30 and E("k => FU.k === k && FU.T === Infinity", k)); E("G.P.tmBat = 0.05"); W8(600)
        E("() => { const P = G.P; P.tmBat = 100; P.tmBatV = 0; P.busy = 0; P.tmAdn = {}; P.lv = 420; }"); ok('Aullido, bloqueos', E("tmLocked({lv: 376, tmAdn: G.P.tmAdn}, 'aullido') && tmLocked(G.P, 'grandote')")); E("tmPickOpen(true)"); W8(500)
        NODOS = "[...document.querySelectorAll('.core-node')].map(b => b.dataset.coreForm).join()"; hojas = []
        for n in range(2):
            ids = E(NODOS); t = pg.locator('.core-hoja').inner_text(); print('   hoja', t, ids); hojas.append((t, ids)); W8(400)
            if FOTO: pg.screenshot(path=f'{FOTO}/dial_{n}.png')
            pg.locator('.core-hoja').tap(); W8(700)
        hojas.sort(key=lambda h: 'Fusiones' not in h[0]); ok('hoja de formas: todas menos las fusiones, y su botón dice Fusiones', 'Fusiones' in hojas[0][0] and E("l => l.length === new Set(l).size && l.length === TM_FORM_IDS.filter(k => !TM_FORMS[k].fus).length && l.every(k => !TM_FORMS[k].fus)", hojas[0][1].split(',')))
        ok('hoja de fusiones, y su botón dice Formas', 'Formas' in hojas[1][0] and hojas[1][1] == 'volcan,ciclon,arrecife,aullido,geoda,fumarola,avispon,zarcofago,rastrueno,meteoro,trifauces,argos'); ok('el botón va y vuelve', E(NODOS) == ids or len(hojas) == 2 and E(NODOS) in (hojas[0][1], hojas[1][1]))
        E("tmPickOpen(false)")
    elif Q == 'mec880':   # las mecánicas de cada una
        E("G.P.lv = 535"); golpe = "(m, d) => { const h = m.hp; hitMob(m, d, {}); return h - m.hp; }"
        forma('zarcofago'); W8(500); E("() => { limpia('right'); window.A = [0, 1, 2].map(i => saco(60 + i * 26, i * 20 - 20)); for (const m of A) zfAta(m, 9); }"); W8(200)
        r = E("() => { const h = A.map(m => m.hp); G.P.hp = G.P.S.maxhp * .7; const p = G.P.hp; hitMob(A[0], 5000, {}); return [...A.map((m, i) => h[i] - m.hp), G.P.hp - p]; }"); ok(f'los atados comparten el daño {r}', r[1] > 0 and r[2] > 0 and r[0] > r[1] * 2 and r[3] > 0); ok('lazos a la vista', E("G.fx.filter(f => f._lz).length") == 3)
        E("() => { limpia('right'); saco(70, 0); G.P._zfF = []; for (let i = 0; i < 3; i++) setTimeout(() => zfFlor(G.P, G.P.x + 30 * i, G.P.y + 30, 1000), i * 400); }"); W8(1900); ok('dos flores como mucho, y disparan', E("G.fx.filter(f => f.k === 'flor').length") == 2 and E("qN") > 0)
        forma('rastrueno'); W8(500); E("() => { limpia('right'); window.A = [saco(60, 0), saco(110, 20)]; rtMarca(A[0]); qN = 0; }"); W8(1600); ok('el rayo cae sobre la presa marcada', E("qN") > 0); E("() => { A[0].maxhp = A[0].hp = 10; hitMob(A[0], 1e6, {}); }"); W8(300); ok('al caer, la marca salta', E("A[1]._rt > G.t")); ok('una diana por marcado', E("G.fx.filter(f => f.k === 'diana' && f.t < f.dur - .1).length") == 1)
        E("() => { limpia('right'); window.A = [saco(30, 0)]; RT.n = 0; for (let i = 0; i < 4; i++) setTimeout(() => { G.P.atkCd = 0; G.P.busy = 0; tmAttack(G.P, -1); }, i * 320); }"); W8(1900); ok('tres golpes ⚔ marcan', E("A[0]._rt > G.t"))
        forma('trifauces'); W8(500); q = E("() => { const P = G.P, d = n => { TF8.n = n; let s = 0; for (let i = 0; i < 60; i++) { P.ifr = 0; P.shield = 0; P.hp = P.S.maxhp; const h = P.hp; hurtPlayer(9000, null); s += h - P.hp; } P.hp = P.S.maxhp; return s; }; const a = d(0), b = d(3); TF8.n = 0; return b / a; }"); ok(f'con el buche lleno aguanta más ({q:.2f})', q < .93)
        E("() => { limpia('right'); saco(50, 0); TF8.n = 3; qN = 0; G.P.cds = {}; tmAttack(G.P, 1); }"); W8(1900); ok('escupe los bocados', E("TF8.n") == 0 and E("qN") >= 4); E("() => { limpia('right'); saco(60, 0); G.P.busy = 0; tmAttack(G.P, 0); }"); W8(1500); ok('al tragar guarda', E("TF8.n") > 0)
        forma('argos'); W8(500); E("() => { limpia('right'); saco(90, 0); qN = 0; }"); W8(1800); ok('los ojos disparan solos', E("qN") >= 2); E("() => { G.P.busy = 0; tmAttack(G.P, 1); }"); W8(1500); ok('tres de guardia, dos con él', E("agLibres(G.P)") == 2 and E("G.fx.filter(f => f.k === 'torre').length") == 3); pg.wait_for_function('agLibres(G.P) === 5', timeout=16000); ok('vuelven', True)
        E("() => { limpia('right'); AG.para = 0; const e = spawnProj ? null : null; G.ents.push({ type: 'proj', owner: 'm', x: G.P.x + 60, y: G.P.y, vx: 0, vy: 0, map: G.map.id, life: 9, hit: new Set(), k: 'arrow', t: 0, r: 4, dmg: 1 }); }"); W8(250); ok('destruye un disparo', E("!G.ents.some(e => e.type === 'proj' && e.owner === 'm' && !e.remove)"))
        E("tmApply(G.P, false)"); W8(500); ok('al soltar la forma se limpia', E("AG.fuera === 0 && TF8.n === 0"))
    elif Q == 'bola':
        forma('meteoro'); W8(1300); B = pg.locator('#tmControls [data-tm-bola]'); ok('tiene su casilla', B.is_visible()); v0 = E("G.P.S.spd"); B.tap(); W8(500); ok('modo bola', E("MB.on && tmjPose(TMJ.meteoro, G.P)[0] === 'quieta'")); ok('rueda más rápido', E("calcStats(G.P).spd") > v0 * 1.2 if E("typeof calcStats(G.P)?.spd === 'number'") else E("G.P.S.spd") > v0 * 1.2)
        if FOTO: pg.screenshot(path=f'{FOTO}/bola_quieta.png', clip=CL)
        E("() => { limpia('right'); saco(60, 0); qD = 0; qN = 0; }"); pg.keyboard.down('d'); W8(450)
        if FOTO: pg.screenshot(path=f'{FOTO}/bola_rueda.png', clip=CL)
        W8(500); ok('gira al rodar', E("tmjPose(TMJ.meteoro, G.P)[0] === 'rueda'")); ok('deja llamas', E("G.fx.some(f => f.k === 'llama')")); pg.keyboard.up('d'); r = E("[qN, qD]"); ok(f'arrolla: {r[0]} golpes', r[0] > 0)
        dan = "v => { mtPon(v); const P = G.P; let n = 0; for (let i = 0; i < 40; i++) { P.ifr = 0; P.shield = 0; P.hp = P.S.maxhp; const h = P.hp; hurtPlayer(4000, null); n += h - P.hp; } P.hp = P.S.maxhp; return n; }"; a, c = E(dan, False), E(dan, True); ok(f'en bola aguanta más ({c / a:.2f})', c < a * .85); W8(700)
        B.tap(); W8(400); ok('se apaga', E("!MB.on")); B.tap(); W8(400); E("tmApply(G.P, true, 'coloso')"); W8(300); ok('al cambiar de forma se apaga y se esconde', E("!MB.on") and not B.is_visible()); W8(2500); ok('no quedan llamas', E("NX_VIVO.size === 0 && mtN === 0"))
    elif Q == 'agua':
        forma('fumarola'); W8(600); az = "() => { const c = document.createElement('canvas'); let a = 0, n = 0; const h = TMJ.fumarola; for (const [k, v] of h.fr) { if (!k.startsWith('c_')) continue; const D = v.getContext('2d').getImageData(0, 0, v.width, v.height).data; for (let i = 0; i < D.length; i += 4) if (D[i + 3] && D[i] > 200 && D[i + 1] > 90 && D[i + 1] < 215 && D[i + 2] < 90) k.endsWith('~') ? a++ : n++; } return [a, n, [...h.fr.keys()].filter(k => k.endsWith('~') || k.includes('nada')).length]; }"
        E("() => { const P = G.P, M = G.maps.bw_mar || MAPW_LIST.find(q => q.id === 'bw_mar').mk(); limpia('right'); setMap(M, (M.w / 2 | 0) * 16, (M.h / 2 | 0) * 16, 'right'); }"); W8(1500); ok('sigue transformada bajo el agua', E("tmActive(G.P) && tmFormId(G.P) === 'fumarola'")); ok('instinto del mar', E("G.P.buffs.some(b => b.id === 'tm_abisal_mar')"))
        E("() => { G.P.busy = 0; tmAttack(G.P, -1); }"); W8(120); E("() => { G.P.busy = 0; G.P.atkCd = 0; tmAttack(G.P, -1); }"); W8(500); r = E(az); print('   naranja en cuadros azules, en normales, cuadros azules:', r); ok('llamas azules', r[2] > 3 and r[0] < 60)
        if FOTO: pg.screenshot(path=f'{FOTO}/agua.png')
        E("() => { tmApply(G.P, false); G.P.busy = 0; FU.cd = 0; tmApply(G.P, true, 'ascua'); }"); W8(600); ok('Ascua sí se apaga', not E("tmActive(G.P)"))
    else:
        L = E("""() => { const P = G.P; P.lv = 500; P.tmM = {}; tmApply(P, false); calcStats(P); const h = P.S.maxhp, a = P.S.atk; return TM_FORM_IDS.map(k => { tmApply(P, true, k); return [k, Math.round((P.S.maxhp / h - 1) * 100), Math.round((P.S.atk / a - 1) * 100)]; }).sort((a, b) => b[1] - a[1]); }""")
        for x in L: print('  ', *x)
        O = [x[0] for x in L]; ok('vida: Grandote, Avispón y Meteoro', O[:3] == ['grandote', 'avispon', 'meteoro']); ok('las demás fusiones, detrás', set(O[3:9]) == {'fumarola', 'geoda', 'zarcofago', 'rastrueno', 'trifauces', 'argos'} and set(O[9:13]) == {'volcan', 'ciclon', 'arrecife', 'aullido'}); A = [x[0] for x in sorted(L, key=lambda x: -x[2])]; ok('en ataque, justo detrás de Grandote', A[0] == 'grandote' and set(A[1:9]) == {'avispon', 'meteoro', 'fumarola', 'geoda', 'zarcofago', 'rastrueno', 'trifauces', 'argos'}); ok('Meteoro, la primera en defensa', E("TM_FORM_IDS.every(k => k === 'meteoro' || TM_FORMS[k].buff(1).def < TM_FORMS.meteoro.buff(1).def && (TM_FORMS[k].armor || 0) < TM_FORMS.meteoro.armor)")); ok('todas dan al menos un 25 %', L[-1][1] >= 25)
    ok('sin errores ' + '; '.join(errs[:4]), not errs); b.close()
print('TODO OK' if not mal else 'FALLOS: ' + ' | '.join(mal)); sys.exit(1 if mal else 0)
