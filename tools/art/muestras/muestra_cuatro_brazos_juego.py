"""Cuatro brazos dentro del juego, junto a un personaje normal: python3 muestra_cuatro_brazos_juego.py <página del APK> <carpeta>  → juego_*.png y cuatro_brazos.gif"""
import sys, os, io; from PIL import Image; from playwright.sync_api import sync_playwright
A = os.path.dirname(os.path.abspath(__file__)); out = sys.argv[2]; solo = len(sys.argv) > 3
with sync_playwright() as p:
    b = p.chromium.launch(executable_path='/opt/pw-browsers/chromium'); pg = b.new_page(viewport={'width': 1200, 'height': 660}); pg.on('pageerror', lambda e: print('ERR', str(e)[:300])); pg.goto(sys.argv[1]); pg.wait_for_timeout(2500)
    pg.click('#tNew'); pg.wait_for_timeout(400); pg.fill('#ccName', 'Sergio'); pg.click('#ccGo'); pg.wait_for_timeout(1500); pg.add_script_tag(content='(() => {' + open(A + '/muestra_cuatro_brazos.js').read() + ';Object.assign(window, { cbCuadro, cbEfecto, CB_N, CUATRO_W: CBW, CUATRO_H: CBH, CUATRO_Y: CBY }); })()')
    pg.evaluate("""() => { try { closeModal(); closeDialog(); } catch (e) { } G.time = 12 * 60; const W = G.world; let best = null;
      const [px, py] = [Math.floor(G.P.x / 16), Math.floor(G.P.y / 16)]; let bn = 1e9; const cu = new Map(); for (const o of W.objs) { const k = (o.tx >> 2) + ',' + (o.ty >> 2); cu.set(k, (cu.get(k) || 0) + 1); }
      for (let y = 16; y < W.h - 12; y += 2) for (let x = 20; x < W.w - 20; x += 2) { const i0 = W.I(x, y); if (W.ter[i0] !== T.GRASS || W.townAt[i0] >= 0) continue; let n = 0; for (let j = -7; j <= 7 && n < bn; j++) for (let k = -13; k <= 13; k++) { const i = W.I(x + k, y + j); if (W.ter[i] !== T.GRASS || W.lvl[i] !== W.lvl[i0]) { n += 99; break; } } if (n > 50) continue; for (let j = -3; j <= 3; j++) for (let k = -4; k <= 4; k++) n += cu.get(((x >> 2) + k) + ',' + ((y >> 2) + j)) || 0; if (n < bn) { bn = n; best = [x, y]; } }
      window.cbSitio = best || [px, py]; setMap(W, cbSitio[0] * 16, cbSitio[1] * 16, 'down'); G.P.ifr = 9e9; updateMob = function () { }; G.weather = null;
      for (const o of W.objs) if (Math.abs(o.tx - cbSitio[0]) < 16 && Math.abs(o.ty - cbSitio[1]) < 11) o.hidden = true; for (const c of [W.chunks]) c && c.clear && c.clear(); hookBefore('drawGuide', () => HOOK_SKIP); { const cs = [...document.querySelectorAll('canvas')], g = cs.reduce((a, b) => a.width * a.height > b.width * b.height ? a : b); for (const c of cs) if (c !== g) c.style.setProperty('display', 'none', 'important'); } window.CBF = 0; window.CBL = []; const caché = {}, q = (d, a, f, ef) => caché[d + a + f + ef] = caché[d + a + f + ef] || (ef ? cbEfecto : cbCuadro)(d, a, f);
      hookAfter('drawEnt', (r, e, cx, cy) => { if (!e || (e !== G.P && e.type !== 'player')) return; for (const [x, y, d, a] of CBL) { const f = CBF % CB_N[a], X = Math.round(e.x + x - cx - CUATRO_W / 4), Y = Math.round(e.y + y - cy - CUATRO_Y / 2); ctx.fillStyle = 'rgba(0,0,0,.25)'; ctx.beginPath(); ctx.ellipse(X + CUATRO_W / 4, Y + CUATRO_Y / 2, 21, 6, 0, 0, 7); ctx.fill(); ctx.drawImage(q(d, a, f, 0), X, Y, CUATRO_W / 2, CUATRO_H / 2); ctx.drawImage(q(d, a, f, 1), X, Y, CUATRO_W / 2, CUATRO_H / 2); } }); }""")
    pg.add_style_tag(content='body>*:not(canvas):not(#game){visibility:hidden!important} body>canvas,#game canvas{visibility:visible!important}'); pg.wait_for_timeout(1500)
    def pon(l): pg.evaluate('l => { CBL = l; for (const e of G.mobs || []) e.remove = true; if (G.ents) for (const e of G.ents) if (e !== G.P && !e.player) e.x = -999; }', l)
    pon([[52, 0, 'down', 'idle']]); pg.wait_for_timeout(500); pg.screenshot(path=out + '/juego_1.png'); print(pg.evaluate('[HOOKS_LIVE, HOOKS.drawEnt.after.length, String(HOOKS.drawEnt.base).length, G.P.type, cbSitio, innerWidth, document.querySelector("canvas").width, document.querySelector("canvas").height]'))
    if not solo:
        G1 = [[-150, -33, 'down', 'walk'], [-62, -33, 'left', 'walk'], [62, -33, 'up', 'walk'], [150, -33, 'right', 'walk'], [-112, 77, 'left', 'golpes'], [-42, 77, 'down', 'golpes'], [58, 77, 'down', 'palmada'], [122, 77, 'right', 'palmada']]
        pon(G1); F = []
        for f in range(24): pg.evaluate('f => { CBF = f; }', f); pg.wait_for_timeout(60); F.append(Image.open(io.BytesIO(pg.screenshot())).convert('RGB'))
        F[6].save(out + '/juego_2.png'); pal = Image.new('RGB', (1200, 1320)); pal.paste(F[6], (0, 0)); pal.paste(F[1], (0, 660)); q = pal.quantize(200, dither=0).getpalette()[:600]
        fijo = '4e0612 8a0f20 c01c30 e2404c ff8a86 38040e 660a18 921424 b02836 cc5058 8288a0 b4bacb e2e6ee ffffff 07070c 14141c 262632 454759 363846 5a5e70 888da2 b6bace 6ae24a e0ffd0 3a8a2a ffd42e fffbd0 7a1c08 e0641a ffc23a fff6c0 2c4a78 6fb0e8 c4e8ff 4c78b0 6a5a48 c8b494 f6d0ac ffe4c8 e0a884 c02030'.split()
        for h in fijo: q += [int(h[i:i + 2], 16) for i in (0, 2, 4)]
        pal = Image.new('P', (1, 1)); pal.putpalette(q + [0] * (768 - len(q)))
        F = [x.quantize(palette=pal, dither=0) for x in F]; F[0].save(out + '/cuatro_brazos.gif', save_all=True, append_images=F[1:], duration=95, loop=0)
    b.close()
