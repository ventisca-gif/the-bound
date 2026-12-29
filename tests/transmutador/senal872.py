"""8.72 · «La señal del Brazalete» y Omninivel. Uso: python3 tests/transmutador/senal872.py <página> 1..9|rep|omni|linea|ini [carpeta de capturas]
Juega el capítulo entero (viaja, salta escenas, vence a los enemigos y toca lo que haga falta), mira premio, experiencia y que repetirlo no da nada."""
import sys
from playwright.sync_api import sync_playwright
mal = []; Q = sys.argv[2]; FOTO = sys.argv[3] if len(sys.argv) > 3 else None
def ok(n, v): print('  ok ' if v else '  MAL', n, flush=True); None if v else mal.append(n)
with sync_playwright() as p:
    b = p.chromium.launch(executable_path='/opt/pw-browsers/chromium'); pg = b.new_context(viewport={'width': 915, 'height': 412}, has_touch=True, is_mobile=True, device_scale_factor=2 if FOTO else 1).new_page(); errs = []; pg.set_default_timeout(8000); E = pg.evaluate; W8 = pg.wait_for_timeout
    pg.on('pageerror', lambda e: (errs.append(str(e)[:300]), print('  ERR', str(e)[:400]))); pg.on('console', lambda m: (errs.append(m.text[:300]), print('  ERR', m.text[:500])) if m.type in ('error', 'warning') and 'ERR_' not in m.text and 'Failed to load' not in m.text and 'Canvas2D' not in m.text else None)
    if Q == 'ini': pg.add_init_script("localStorage.setItem('thebound.tmtest','1')")
    pg.goto(sys.argv[1], timeout=90000); W8(2000); pg.click('#tNew'); W8(300); pg.locator('[data-c="transmutador"]').click(); pg.fill('#ccName', 'Prueba'); pg.click('#ccGo'); W8(1200)
    foto = lambda n: FOTO and pg.screenshot(path=f'{FOTO}/{n}.png')
    # quien juega solo: en modo foto deja correr las escenas unos segundos
    E("""() => { try { bot97Tick = () => { }; } catch (e) { } window.J = { vis: [], dic: 0, err: '' }; window.juega = lento => { clearInterval(J.i); J.i = setInterval(() => { const P = G.P; try { if (J.para) return; if (P.dead) return; P.hp = P.S.maxhp; const md = document.getElementById('modal'); if (md && !md.hidden) { const q = document.querySelector('#snS2Ok'); if (q) { J.s2 = 1; if (lento) return; q.click(); } else closeModal(); return; }
      if (CINE.on) { const s = CINE.list[CINE.i].s; if (!J.vis.includes(s)) J.vis.push(s); if (CINE.t < (lento ? 4.5 : 0.1)) return; J.vis.push(...CINE.list.map(q => q.s).filter(q => !J.vis.includes(q))); if (lento) CINE.t = 99; else cineEnd(false, true); return; } if (TMC.on) { if (!lento) tmcFin(); return; }
      if (XCN.on) { J.dic++; if (XCN.cur && XCN.cur.ask && J.op !== undefined) { escPick(J.op); return; } if (lento || J.op !== undefined) { if (XCN.cur && XCN.cur.t > (lento ? 1.1 : 0.05)) { XCN.cur.walk ? XCN.cur.t = 99 : xcTap(); } } else xcSkip(); return; }
      if (SCENE || G.fading || SN.esp) return; const D = snD(); if (!D.k) return; const S = snPaso(), M = G.map; if (S.m !== M.id) { if (G.t < (J.v || 0)) return; J.v = G.t + 1.5; const N = bwDe(S.m); P.inside = S.m; setMap(N, S.at[0] * 16 + 8, S.at[1] * 16 + 8, 'up'); return; }
      if (SN.act && SN.act.clon) { const m = CL.m; if (m && !m.dying) { m.hp = 1; m.ifr = 0; m.inv = 0; if (!lento || G.t % 6 < 0.2) killMob(m); } return; } const L = SN.mobs.filter(m => !m.dying && !m.remove); if (L.length) { J.f = J.f || G.t; J.pel = (J.pel || 0) + 1; if (SN.act.inv) { if (!lento) SN.t0 = -999; return; } if (lento && G.t - J.f < 3) return; for (const m of L) { m.hp = 0; killMob(m); } J.f = 0; return; }
      const h = SN.hz.find(o => !o.ok && o.m === M.id); if (h) { P.x = h.x; P.y = h.y + 6; h.f(); return; } if (!SN.L) { const s = h6Libre(M, S.at[0], S.at[1]); P.x = s[0] * 16 + 8; P.y = s[1] * 16 + 8; } } catch (e) { J.err = e.stack; } }, 90); };
      try { closeModal(); closeDialog(); } catch (e) { } }""")
    if Q.isdigit():
        k = int(Q); E("""k => { const P = G.P; P.tmIni = 0; P.lv = SN_LV[k]; P.xp = 0; calcStats(P); P.hp = P.S.maxhp; G.time = 720; P.sn = { c: k - 1, k: 0, p: 0, el: k === 9 ? 's' : undefined, al: k === 9 ? 1 : 0 }; window.antes = { lv: P.lv, g: P.gold, a: JSON.stringify(P.tmAdn || {}) }; J.op = k === 8 ? 1 : undefined; }""", k)
        ok('empieza', E("k => snEmpieza(k)", k)); E("l => juega(l)", bool(FOTO)); ult = None
        for i in range(400 if FOTO else 300):
            W8(450 if FOTO else 200); s = E("[G.P.sn.k, G.P.sn.p, SN.a, XCN.on ? 'esc' + (XCN.cur && XCN.cur.tx || '').slice(0, 20) : CINE.on ? CINE.list[CINE.i].s + (CINE.t > 3 ? 'z' : '') : TMC.on ? 'tmc' + Math.floor(TMC.t) : SN.mobs.length ? 'pelea' : '', J.err]")
            if s[4]: ok('sin errores: ' + s[4][:500], False); break
            if FOTO and s != ult and s[3] and (s[3][0] != 's' or s[3][-1] == 'z'): foto(f'c{k}_{i:03d}_{s[1]}_{s[2]}')
            ult = s
            if not s[0]: break
        print('   ', E("[G.P.sn.p, SN.a, SN.esp, SN.fuera, G.map.id, !!SCENE, G.fading, G.paused, G.t, G.P.dead, [...document.querySelectorAll('#dialog,#modal,#panel')].map(q => q.hidden).join(), document.getElementById('modal').textContent.slice(0, 80), Math.hypot(G.P.x-SNPX(snPaso().at), G.P.y-SNPY(snPaso().at))]")) if s[0] else None; ok(f'capítulo {k} terminado', E("k => G.P.sn.c === k && !G.P.sn.k", k)); print('   ', E("J.vis.join(' ')"), 'peleas', E("J.pel || 0"))
        r = E("[G.P.lv - antes.lv, G.P.gold - antes.g, G.ents.filter(e => e.snx && !e.remove && e !== SN.ally).length, SN.mobs.length, JSON.stringify(G.P.tmAdn || {}), JSON.stringify(G.P.sn), JSON.stringify(G.P.tmBz || {})]"); print('   ', r); ok('sube 1 o 2 niveles', 1 <= r[0] <= 2); ok('no deja personajes sueltos', r[2] == 0 and r[3] == 0)
        if k == 9: ok('Grandote conseguido', E("!!G.P.tmAdn.grandote && !tmLocked(G.P, 'grandote')")); ok('Próximamente visto', E("J.s2 === 1"))
        if k == 5: ok('Tragón conseguido', E("!!(G.P.tmAdn || {}).tragon"))
        if k == 8: E("() => { const N = bwDe(BWM); G.P.inside = BWM; setMap(N, 60 * 16, 41 * 16, 'down'); }"); W8(900); foto('c8_clon'); ok('tu clon te acompaña', E("G.P.sn.el === 's' && !!SN.ally"))
        # repetir: sin premio
        E("() => { const P = G.P; clearInterval(J.i); window.antes = [P.lv, P.xp, P.gold, JSON.stringify([P.tmAdn, P.tmBz && P.tmBz.u, P.sn.el])]; }"); W8(300); ok('se puede repetir', E("k => { J.op = 0; const r = snEmpieza(k); juega(false); return r; }", k))
        for i in range(300):
            W8(200)
            if not E("G.P.sn.k"): break
        print('   ', E("[G.P.sn.p, SN.a, SN.esp, G.map.id, !!SCENE, G.fading, XCN.on, CINE.on, SN.mobs.length, SN.hz.length, H6.cola.length, J.err, G.P.dead, [...document.querySelectorAll('#dialog,#modal,#panel')].map(q => q.hidden).join()]")) if E('G.P.sn.k') else None; r = E("[!G.P.sn.k, G.P.lv === antes[0] && G.P.xp === antes[1], JSON.stringify([G.P.tmAdn, G.P.tmBz && G.P.tmBz.u, G.P.sn.el]) === antes[3], G.P.gold - antes[2]]"); print('   ', r); ok('repetir termina y no da experiencia ni premios', r[0] and r[1] and r[2]); ok('ni oro', r[3] == 0 or k == 8)
    if Q == 'rep':
        E("() => { const P = G.P; P.tmIni = 0; P.lv = 30; calcStats(P); P.hp = P.S.maxhp; }")
        ok('no salta capítulos', not E("snEmpieza(2)")); E("G.P.sn = { c: 2, k: 0, p: 0 }"); ok('pide nivel', not E("snEmpieza(3)")); ok('otra clase no', E("() => { const c = G.P.cls; G.P.cls = 'mago'; const r = snEmpieza(1); G.P.cls = c; return !r; }"))
        # pelea: salir del mapa y morir la reinician
        E("() => { G.P.lv = 60; calcStats(G.P); G.P.hp = G.P.S.maxhp; snEmpieza(3); juega(false); }"); pg.wait_for_function("G.P.sn.p === 1 && SN.mobs.length > 0 && SN.act && SN.act.p", polling=30); E("clearInterval(J.i)"); W8(300)
        n = E("SN.mobs.length"); E("() => { snLimpia; const N = bwDe('bw_max'); G.P.inside = 'bw_max'; setMap(N, 19 * 16, 24 * 16, 'up'); }"); W8(700); ok('al salir se limpia', E("SN.mobs.length === 0 && G.P.sn.k === 3")); E("() => { const N = bwDe(BWM); G.P.inside = BWM; setMap(N, 86 * 16 + 8, 108 * 16, 'up'); }"); W8(900); ok(f'al volver sale otra vez ({n})', E("SN.mobs.length") == n)
        ok('la historia no da botín', E("() => { const P = G.P, a = [P.xp, P.gold, P.inv.filter(Boolean).length]; for (const m of SN.mobs.slice(1)) killMob(m); return a[0] === P.xp && a[1] === P.gold && a[2] === P.inv.filter(Boolean).length; }")); E("playerDie()"); W8(400); ok('morir la reinicia', E("SN.mobs.length === 0 && G.P.sn.k === 3 && G.P.sn.p === 1"))
        ok('dejar el capítulo', E("() => { G.P.dead = false; G.P.hp = 99; snDeja(); return !G.P.sn.k; }"))
    if Q == 'omni':
        E("() => { const P = G.P; P.tmIni = 0; P.lv = 700; P.xp = 0; calcStats(P); P.hp = P.S.maxhp; tmApply(P, true, 'ascua'); calcStats(P); window.a0 = [P.S.atk, P.S.def, P.S.maxhp]; }"); W8(1200)
        E("gainXp(omNec(0) + 5)"); W8(200); ok('sube a 701', E("omN(G.P)") == 1); ok('se ve en la barra', '701' in E("document.querySelector('#lvtag').textContent")); E("() => { G.P.omni.n = 1300; G.P.omni.x = 0; calcStats(G.P); }"); r = E("[G.P.S.atk / a0[0], G.P.S.def / a0[1], G.P.S.maxhp / a0[2]]"); print('   ', r); ok('+65/50/65 %', abs(r[0] - 1.65) < .02 and abs(r[1] - 1.5) < .02 and abs(r[2] - 1.65) < .02)
        ok('en duelo no cuenta', E("() => { DUEL = {}; calcStats(G.P); const r = G.P.S.atk === a0[0]; DUEL = null; calcStats(G.P); return r; }")); ok('no pasa de 2000', E("() => { gainXp(1e12); return omN(G.P) === 1300 && G.P.lv === 700; }")); ok('se guarda', E("SAVEKEYS.includes('omni') && SAVEKEYS.includes('sn')"))
        E("() => { G.P.omni = { n: 420, x: 5e5, v: 1 }; tmPickOpen(true); }"); W8(900); foto('om_dial'); pg.locator('.om-b').tap(); W8(500); foto('om_panel'); ok('panel', E("!!document.querySelector('.om-p') && /1120/.test(document.querySelector('.om-p').textContent)")); pg.locator('.om-p .x').tap(); W8(200); ok('cierra solo el panel', E("!document.querySelector('.om-p') && !!document.querySelector('#tmPick')"))
        E("() => { tmPickOpen(false); G.P.lv = 300; tmPickOpen(true); }"); W8(500); pg.locator('.om-b').tap(); W8(300); ok('cerrado antes del 700', E("/400/.test(document.querySelector('.om-p').textContent)")); foto('om_no'); E("document.querySelector('.om-p').remove()"); foto('om_no2');  pg.set_viewport_size({'width': 412, 'height': 915}); W8(500); foto('om_vert'); pg.locator('.om-b').tap(); W8(300); foto('om_vert2')
    if Q == 'linea':
        E("() => { const P = G.P; P.tmIni = 0; P.lv = 130; calcStats(P); P.sn = { c: 3, k: 0, p: 0 }; snLinea(); }"); W8(2600); foto('linea'); ok('parte propia', 'Historia del Transmutador' in E("document.querySelector('.ltz[data-p=\"' + SN_PT + '\"] .ltn').textContent")); r = E("LTS.L.filter(e => e.p === SN_PT).map(e => e.st)"); ok(f'estados {r}', r == [2, 2, 2, 1, 0, 0, 0, 0, 0, 0])
        E("ltElegir('sn9')"); W8(400); foto('linea_t2'); ok('temporada 2 próximamente', 'Próximamente' in E("document.querySelector('.ltd').textContent")); E("ltElegir('sn0')"); ok('repetir sin recompensa', 'sin recompensa' in E("document.querySelector('.ltd').textContent")); E("ltElegir('sn3')"); pg.locator('[data-snb="4"]').tap(); W8(500); ok('empieza desde ahí', E("G.P.sn.k === 4 && !LTS.el"))
        W8(700); foto('tarjeta'); E("ltMisiones()"); W8(700); E("document.querySelector('[data-snq]').click()"); W8(400); foto('misiones'); ok('panel de misiones', E("!!document.querySelector('[data-sna=dej]')")); E("closePanel()")
        E("() => { const c = G.P.cls; G.P.cls = 'mago'; ltAbrir('sn0'); G.P.cls = c; }"); W8(500); ok('otra clase: bloqueada', E("LTS.L.filter(e => e.p === SN_PT).every(e => e.st === 0)")); E("ltCerrar()")
        for m, x, y, n in [('bw_base', 20, 24, 'base'), ('bw_max', 19, 16, 'max')]: E("([m, x, y]) => { const N = bwDe(m); if (m === 'bw_base') bwBm('isn_base', BW_SRC.i.sn_base[0]); G.P.inside = m; setMap(N, x * 16, y * 16, 'up'); }", [m, x, y]); W8(1500); foto(n)
        ok('Max ofrece el capítulo', E("() => { const o = []; for (const h of DLG_HOOKS) try { h({ id: 'bw_max' }, o); } catch (e) { } return o.some(q => /Dejar el/.test(q.label)); }"))
    if Q == 'ini':
        E("juega(false)"); W8(500); E("() => { J.para = 1; closeModal(); G.P.x = TMI.cr[0] * 16; G.P.y = 154 * 16; tmiAbrir(); }"); W8(2500); E("() => { closeModal(); tmPickOpen(false); }"); W8(1500); ok('el capítulo 1 empieza solo', E("G.P.sn && G.P.sn.k === 1")); E("J.para = 0")
        for i in range(200):
            W8(200)
            if E("G.P.sn.c === 1"): break
        ok('capítulo 1 desde el principio', E("G.P.sn.c === 1 && !G.P.sn.k")); W8(600); ok('después, la flecha al aeropuerto', E("tmiOn() === 2 && !G.P.dead"))
    ok(f'sin errores {errs[:3]}', not errs); b.close()
print('MAL' if mal else 'BIEN', len(mal)); sys.exit(1 if mal else 0)
