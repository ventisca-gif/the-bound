"""8.44 · Las siete formas del Brazalete: dial (girar con el dedo, tocar una cara), técnicas con los botones reales, ⚔, caminar, muro,
otro jugador, memoria. Uso: python3 tests/transmutador/formas844.py <página> [formas separadas por comas]"""
import sys
from playwright.sync_api import sync_playwright
mal = []; SOLO = sys.argv[2].split(',') if len(sys.argv) > 2 else None
def ok(n, v): print('  ok ' if v else '  MAL', n, flush=True); None if v else mal.append(n)
with sync_playwright() as p:
    b = p.chromium.launch(executable_path='/opt/pw-browsers/chromium'); pg = b.new_context(viewport={'width': 915, 'height': 412}, has_touch=True, is_mobile=True).new_page(); errs = []
    pg.on('pageerror', lambda e: errs.append(str(e)[:300])); pg.on('console', lambda m: errs.append(m.text[:300]) if m.type in ('error', 'warning') and any(k in m.text for k in ('hook', 'gancho', 'tm_', 'tmlejos')) else None)
    pg.goto(sys.argv[1]); pg.wait_for_timeout(2500); pg.click('#tNew'); pg.wait_for_timeout(300); pg.locator('[data-c="transmutador"]').click(); pg.fill('#ccName', 'Prueba'); pg.click('#ccGo'); pg.wait_for_timeout(1500)
    pg.evaluate("""() => { try { closeModal(); closeDialog(); } catch (e) { } const P = G.P; P.lv = 700; calcStats(P); P.hp = P.S.maxhp; P.mp = P.S.maxmp; G.time = 720; const W = G.world; let best = null;
      for (let y = 20; y < W.h - 20 && !best; y += 2) for (let x = 25; x < W.w - 25; x += 2) { const i0 = W.I(x, y); if (W.ter[i0] !== T.GRASS || W.townAt[i0] >= 0) continue; let n = 0; for (let j = -7; j <= 7; j++) for (let k = -12; k <= 12; k++) { const i = W.I(x + k, y + j); if (W.ter[i] !== T.GRASS || W.lvl[i] !== W.lvl[i0]) n++; } if (!n) { best = [x, y]; break; } }
      setMap(W, best[0] * 16, best[1] * 16, 'right'); for (const o of W.objs) if (Math.abs(o.tx - best[0]) < 16 && Math.abs(o.ty - best[1]) < 11) o.hidden = true; window.B = [best[0] * 16, best[1] * 16]; P.ifr = 1e9;
      window.limpia = d => { for (const e of G.ents) if (['mob', 'npc', 'numuro'].includes(e.type)) e.remove = true; P.x = B[0]; P.y = B[1]; P.busy = 0; P._cb = null; P.cds = {}; P.buffs = []; P.atkCd = 0; P.mp = P.S.maxmp; P.dir = d; };
      window.saco = (x, y) => { const m = spawnMob('lobo', 700, P.x + x, P.y + y, 0, null); m.map = G.map.id; m.hp = m.maxhp = 1e12; m.spd = 0; m.dmg = 0; G.ents.includes(m) || G.ents.push(m); window.M = m; window.D = 0; }; hitMob = (o => function (m, d, ...a) { if (m === window.M) window.D += d; return o(m, d, ...a); })(hitMob); }""")
    TEC = pg.evaluate("Object.fromEntries(TM_FORM_IDS.map(k => [k, TM_FORMS[k].techs.map(t => t.ico)]))"); ok('siete formas', len(TEC) == 7)
    # dial: girar con el dedo y elegir una cara
    pg.locator('#tmControls [data-tm-main]').tap(); pg.wait_for_timeout(400); r = pg.locator('.core-wheel').bounding_box(); cx, cy, R = r['x'] + r['width'] / 2, r['y'] + r['height'] / 2, r['width'] * .3
    a = pg.locator('.core-index').inner_text(); pg.mouse.move(cx + R, cy); pg.mouse.down()
    for x, y in ((.92, .39), (.7, .71), (.39, .92), (0, 1)): pg.mouse.move(cx + R * x, cy + R * y); pg.wait_for_timeout(30)
    pg.mouse.up(); ok(f'el dial gira con el dedo ({a} -> {pg.locator(".core-index").inner_text()})', a != pg.locator('.core-index').inner_text()); pg.locator('.core-exit').tap(); ok('se cierra', not pg.locator('.core-side').count())
    for f in SOLO or TEC:
        pg.evaluate("() => { limpia('right'); try { closeModal(); closeDialog(); } catch (e) { } }"); pg.locator('#tmControls [data-tm-main]').tap() if not pg.evaluate("tmActive(G.P)") else pg.evaluate("tmPickOpen(true)"); pg.wait_for_timeout(450)
        c = pg.locator(f'[data-core-form="{f}"]'); q = c.bounding_box(); pg.mouse.click(q['x'] + q['width'] / 2, q['y'] + q['height'] / 2); pg.wait_for_timeout(100); ok(f + ': iconos del dial', pg.evaluate("[...document.querySelectorAll('.core-techs img')].every(i => i.complete && i.naturalWidth === 60)") and pg.locator(f'[data-core-form="{f}"]').get_attribute('aria-pressed') == 'true')
        pg.locator('.core-confirm').tap(); pg.wait_for_function("f => tmActive(G.P) && tmFormId(G.P) === f && (!TMJ[f] || TMJ[f].st === 2)", arg=f, timeout=9000)
        for i, t in enumerate(TEC[f]):
            d = ['right', 'left', 'down', 'up'][i % 4]; L = 62 if t in ('bola', 'llamarada', 'meteoro', 'esquirlas', 'embestida', 'baba', 'picada', 'plasma', 'bomba', 'voltereta', 'roca') else 40; pg.evaluate("([d, L]) => { limpia(d); const v = DIRV[d]; saco(v[0] * L, v[1] * L); }", [d, L]); pg.wait_for_timeout(80); pg.locator(f'#tmControls [data-tmt="{i}"]').tap(); pg.wait_for_timeout(1250)
            D = pg.evaluate("D"); ok(f'{f}: {t} ({d}) daño {int(D)}', D > 0 if t != 'enfoque' else pg.evaluate("G.P.buffs.some(b => b.id === 'tm_pequena_focus') && G.P.shield > 0"))
            if t == 'sobremarcha': ok('sobremarcha acelera', pg.evaluate("G.P.buffs.some(b => b.id === 'tm_cefiro_over')"))
            if t == 'muro': ok('el muro para disparos enemigos y escuda', pg.evaluate("""() => new Promise(r => { const w = G.ents.find(e => e.type === 'numuro'); M.remove = true; const q = spawnProj('m', w.x, w.y + 40, -Math.PI / 2, { spd: 120, dmg: 1, art: 'arrow', life: 2 }) || G.ents[G.ents.length - 1]; setTimeout(() => r(!!w && G.P.shield > 0 && (q.remove || !G.ents.includes(q))), 500); })"""))
        pg.evaluate("() => { limpia('right'); saco(26, 0); basicAttack(); }"); pg.wait_for_timeout(420); ok(f + ': ⚔ pega', pg.evaluate("D") > 0); pg.evaluate("() => limpia('right')")
        if pg.evaluate("f => !TMJ[f]", f): continue
        for k, d in (('ArrowRight', 'right'), ('ArrowLeft', 'left'), ('ArrowUp', 'up'), ('ArrowDown', 'down')):
            pg.keyboard.down(k); pg.wait_for_timeout(320); q = pg.evaluate("f => [G.P.dir, tmjPose(TMJ[f], G.P)[0]]", f); pg.keyboard.up(k); None if q == [d, 'walk'] else ok(f'{f} camina {d} {q}', False)
        ok(f + ': otro jugador ve la forma y los ataques', pg.evaluate("""f => new Promise(res => { const h = TMJ[f], pr = { n: 'Otro', c: 'transmutador', a: normApp({ ...G.P.app, tmForm: f }), g: {}, cs: {}, l: 500, m: G.P.map, x: G.P.x + 60, y: G.P.y, d: 'left', s: 'idle', tmf: f }; let i = 0, bien = true; const paso = () => { if (i >= h.keys.length) { const r = G.remote.get('x'); bien = bien && r.atlas.h === h; G.remote.delete('x'); return res(bien); } upsertRemote({ peer: 'x', presence: { ...pr, tma: [i, i + 7, 0, h.anims[h.keys[i]], 40] } }); const r = G.remote.get('x'); bien = bien && r._cb && r._cb.k === h.keys[i]; i++; setTimeout(paso, 260); }; paso(); })""", f))
        ok(f + ': los disparos de otro no dañan', pg.evaluate("G.ents.filter(e => e.type === 'proj' && e.owner === 'p' && !e.remove).length") == 0)
    px = pg.evaluate("Object.values(TMJ).map(h => h.px)"); ok(f'memoria con tope ({round(max(px) * 4 / 1e6)} MB)', max(px) <= 7.4e6)
    pg.evaluate("() => { if (tmActive(G.P)) tmToggle(G.P); }"); pg.wait_for_timeout(5300); pg.evaluate("() => { for (const k in TMJ) TMJ[k].lu = -99999; }"); pg.wait_for_timeout(400); ok('las hojas se sueltan', pg.evaluate("Object.values(TMJ).every(h => h.st === 0 && !h.fr.size)"))
    ok('sin errores ' + str(errs[:3]), not errs); b.close()
print('TODO OK' if not mal else 'FALLOS: ' + '; '.join(mal)); sys.exit(1 if mal else 0)
