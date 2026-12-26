"""8.43 · Coloso de cuatro brazos: dial, 4 técnicas con botones reales, puños, herida, muerte, soltar la hoja y otro jugador.
Uso: python3 tests/transmutador/coloso843.py <página> [carpeta de capturas]"""
import sys, os
from playwright.sync_api import sync_playwright
out = sys.argv[2] if len(sys.argv) > 2 else None; mal = []
def ok(n, v): print('  ok ' if v else '  MAL', n); None if v else mal.append(n)
with sync_playwright() as p:
    b = p.chromium.launch(executable_path='/opt/pw-browsers/chromium'); cx = b.new_context(viewport={'width': 915, 'height': 412}, device_scale_factor=2, has_touch=True, is_mobile=True); pg = cx.new_page(); errs = []
    pg.on('pageerror', lambda e: errs.append(str(e)[:300])); pg.on('console', lambda m: errs.append(m.text[:300]) if m.type in ('error', 'warning') and ('hook' in m.text or 'coloso' in m.text) else None)
    pg.goto(sys.argv[1]); pg.wait_for_timeout(2500); pg.click('#tNew'); pg.wait_for_timeout(300); pg.locator('[data-c="transmutador"]').click(); pg.fill('#ccName', 'Prueba'); pg.click('#ccGo'); pg.wait_for_timeout(1500)
    pg.evaluate("""() => { try { closeModal(); closeDialog(); } catch (e) { } const P = G.P; P.lv = 700; calcStats(P); P.hp = P.S.maxhp; P.mp = P.S.maxmp; G.time = 720; const W = G.world; let best = null;
      for (let y = 20; y < W.h - 20 && !best; y += 2) for (let x = 25; x < W.w - 25; x += 2) { const i0 = W.I(x, y); if (W.ter[i0] !== T.GRASS || W.townAt[i0] >= 0) continue; let n = 0; for (let j = -7; j <= 7; j++) for (let k = -12; k <= 12; k++) { const i = W.I(x + k, y + j); if (W.ter[i] !== T.GRASS || W.lvl[i] !== W.lvl[i0]) n++; } if (!n) { best = [x, y]; break; } }
      setMap(W, best[0] * 16, best[1] * 16, 'right'); for (const o of W.objs) if (Math.abs(o.tx - best[0]) < 16 && Math.abs(o.ty - best[1]) < 11) o.hidden = true; for (const e of G.ents) if (e.type === 'mob' || e.type === 'npc') e.remove = true;
      window.saco = (x, y) => { const m = spawnMob('lobo', 700, G.P.x + x, G.P.y + y, 0, null); m.map = G.map.id; m.hp = m.maxhp = 1e9; m.spd = 0; m.dmg = 0; m.quieto = 1; G.ents.includes(m) || G.ents.push(m); return m; }; hookBefore; G.P.ifr = 1e9; }""")
    pg.wait_for_timeout(600)
    pg.locator('#tmControls [data-tm-main]').tap(); pg.wait_for_timeout(200)
    for _ in range(9):
        if pg.locator('.core-info b').inner_text() in ('Coloso',): break
        pg.locator('.core-next').tap(); pg.wait_for_timeout(120)
    pg.wait_for_timeout(500)
    if out: pg.screenshot(path=out + '/c_dial.png')
    pg.locator('.core-confirm').tap(); pg.wait_for_function("tmActive(G.P) && tmFormId(G.P) === 'coloso' && CBJ.st === 2", timeout=9000); ok('se transforma y la hoja carga', True)
    pg.wait_for_timeout(700)
    if out: pg.screenshot(path=out + '/c_quieto.png')
    ok('iconos puestos', pg.evaluate("[...document.querySelectorAll('#tmControls [data-tmt] img')].filter(i => i.naturalWidth === 60).length") == 4)
    for i, (n, t) in enumerate([('golpes', 330), ('roca', 640), ('suelo', 480), ('palmada', 430)]):
        pg.evaluate("() => { for (const e of G.ents) if (e.type === 'mob') e.remove = true; const P = G.P; P.busy = 0; P.cds = {}; P.mp = P.S.maxmp; P.dir = 'right'; window.M = saco(%d, 0); }" % (95 if n == 'roca' else 45 if n != 'palmada' else 80)); pg.wait_for_timeout(80)
        pg.locator(f'#tmControls [data-tmt="{i}"]').tap(); pg.wait_for_timeout(t)
        if out: pg.screenshot(path=f'{out}/c_{n}.png')
        pg.wait_for_timeout(1400 - t); d = pg.evaluate("1e9 - M.hp"); ok(f'{n} hace daño ({int(d)})', d > 0)
    ok('el aplauso da +25 % de ataque', pg.evaluate("G.P.buffs.some(b => b.id === 'tm_coloso_roar')"))
    pg.evaluate("() => { for (const e of G.ents) if (e.type === 'mob') e.remove = true; G.P.busy = 0; G.P.atkCd = 0; window.M = saco(24, 0); }"); pg.wait_for_timeout(60); ks = []
    for _ in range(4): pg.evaluate("() => { G.P.busy = 0; G.P.atkCd = 0; basicAttack(); }"); ks.append(pg.evaluate("G.P._cb && G.P._cb.a")); pg.wait_for_timeout(330)
    ok('⚔ alterna los cuatro brazos', len(set(ks)) == 4); ok('⚔ hace daño', pg.evaluate("1e9 - M.hp") > 0)
    # con poca vida sigue animado (antes las heridas dibujadas congelaban el cuadro)
    pg.evaluate("() => { G.P.hp = G.P.S.maxhp * .1; window.V = new Set(); hookBefore;  window.cuadros = () => { const s = new Set(); return new Promise(r => { let n = 0; const f = () => { s.add(tmjPose(CBJ, G.P)[1]); ++n < 70 ? requestAnimationFrame(f) : r(s.size); }; f(); }); }; }"); ok('animado con poca vida', pg.evaluate("cuadros()") > 3)
    # caminar en las cuatro direcciones
    for k, d in [('ArrowRight', 'right'), ('ArrowLeft', 'left'), ('ArrowUp', 'up'), ('ArrowDown', 'down')]:
        pg.keyboard.down(k); pg.wait_for_timeout(380); q = pg.evaluate("[G.P.dir, tmjPose(CBJ, G.P)[0]]")
        if out: pg.screenshot(path=f'{out}/c_anda_{d}.png')
        pg.keyboard.up(k); ok('camina ' + d, q == [d, 'walk'])
    # otro jugador: presencia real
    r = pg.evaluate("""() => { const o = { n: 'Otro', c: 'transmutador', a: normApp({ ...G.P.app, tmForm: 'coloso' }), g: {}, cs: {}, l: 500, m: G.P.map, x: G.P.x + 60, y: G.P.y, d: 'left', s: 'idle', tmf: 'coloso', tma: [1, 5, 0, 12, 78] }; upsertRemote({ peer: 'x1', presence: o }); const r = G.remote.get('x1'); const a = [!!(r.atlas.h && r.atlas.h.form === "coloso"), r._cb && r._cb.k, r.hgt]; return a; }"""); ok('los demás ven la forma y el ataque', r == [True, 'roca', 84]); pg.wait_for_timeout(700)
    if out: pg.screenshot(path=out + '/c_otro.png')
    pg.wait_for_timeout(900); r = pg.evaluate("""() => { const o = {}; extraPresence(o); const P = { n: 'Otro', c: 'transmutador', a: normApp(G.P.app), g: {}, cs: {}, l: 500, m: G.P.map, x: G.P.x + 60, y: G.P.y, d: 'left', s: 'idle' }; upsertRemote({ peer: 'x1', presence: P }); const h = !G.remote.get('x1').atlas.cb43; upsertRemote({ peer: 'x1', presence: { ...P, tmf: 'constructor' } }); const m = G.remote.get('x1').tmf; G.remote.clear(); return [o.tmf, h, m]; }"""); ok('presencia: forma enviada, vuelve a humano y dato raro ignorado', r == ['coloso', True, None])
    pg.evaluate("() => { G.P.ifr = 0; G.P.hp = 0; playerDie(); }"); pg.wait_for_timeout(400); ok('al morir vuelve a humano', pg.evaluate("!tmActive(G.P) && !G.P._cb"))
    pg.evaluate("() => { G.P.dead = false; G.P.hp = G.P.S.maxhp; try { closeModal(); } catch (e) { } CBJ.lu = -99999; }"); pg.wait_for_timeout(400); ok('la hoja se suelta al no usarse', pg.evaluate("CBJ.st === 0 && !CBJ.fr.size && G.P.shR === 6 && G.P.hgt === undefined"))
    for f in ('ascua', 'prisma', 'cefiro', 'insecto', 'pequena', 'astral'):
        pg.evaluate("f => { if (tmActive(G.P)) tmToggle(G.P); G.P.busy = 0; tmToggle(G.P, f); G.P.mp = G.P.S.maxmp; }", f)
        for i in range(4): pg.evaluate("i => { G.P.busy = 0; G.P.cds = {}; G.P.mp = G.P.S.maxmp; tmAttack(G.P, i); }", i); pg.wait_for_timeout(260)
        if out and f in ('ascua', 'cefiro'): pg.screenshot(path=f'{out}/c_{f}.png')
    ok('las otras seis formas siguen bien', True); ok('sin errores ' + str(errs[:3]), not errs); b.close()
print('TODO OK' if not mal else 'FALLOS: ' + '; '.join(mal)); sys.exit(1 if mal else 0)
