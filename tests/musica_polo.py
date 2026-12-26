"""8.42: música navideña del Polo Norte. Uso: python3 tests/musica_polo.py file://…/test.html (sirve para las dos ediciones)"""
import sys
from playwright.sync_api import sync_playwright
mal = []
def ok(c, t):
    print(('OK   ' if c else 'MAL  ') + t)
    if not c: mal.append(t)
with sync_playwright() as p:
    b = p.chromium.launch(executable_path='/opt/pw-browsers/chromium', args=['--autoplay-policy=no-user-gesture-required', '--mute-audio'])
    pg = b.new_page(viewport={'width': 900, 'height': 480}); errs = []; pg.on('pageerror', lambda e: errs.append(str(e)))
    pg.add_init_script("localStorage['thebound.xmtest']='1'"); pg.goto(sys.argv[1]); pg.wait_for_timeout(2500)
    pg.click('#tNew'); pg.wait_for_timeout(400); pg.fill('#ccName', 'Musica'); pg.click('#ccGo'); pg.wait_for_timeout(1500)
    nivel = lambda: pg.evaluate("""async () => { const a = AC.createAnalyser(); a.fftSize = 2048; mGain.connect(a); const d = new Float32Array(2048); let m = 0;
      for (let i = 0; i < 25; i++) { await new Promise(r => setTimeout(r, 60)); a.getFloatTimeDomainData(d); let s = 0; for (const v of d) s += v * v; m = Math.max(m, Math.sqrt(s / 2048)); } mGain.disconnect(a); return m; }""")
    pg.evaluate("() => { try { closeModal(); closeDialog(); } catch (e) { } audioUnlock(); SETTINGS.music = .5; applyVolumes(); G.P.lv = 300; calcStats(G.P); const S = xmS(); S.st = 8; S.kd = ''; }")
    pg.wait_for_timeout(1500); pueblo = nivel(); print('mundo', pg.evaluate('curMusic'), round(pueblo, 4))
    pg.evaluate("() => { G.time = 12 * 60; const M = xmMakePolo(), [ax, ay] = XMP.arena; setMap(M, ax * 16 + 8, ay * 16 + 8, 'up'); G.P.ifr = 9e9; }"); pg.wait_for_timeout(2600)
    try: pg.evaluate("() => { xcSkip(); }")
    except Exception: pass
    st = lambda: pg.evaluate("() => [curMusic, NAVMUS.want, NAVMUS.k, !!NAVMUS.src, Object.keys(NAVMUS.bufs).join()]")
    s = st(); n = nivel(); ok(s[0] == 'xm_polo' and s[2] == 'jingle' and s[3], f'en el Polo suena Jingle Bells {s}'); ok(.4 * pueblo < n < 4 * pueblo, f'volumen parecido al de siempre ({round(n, 4)} / {round(pueblo, 4)})')
    seq = [s[2]]
    for _ in range(4): pg.evaluate("() => NAVMUS.src.stop()"); pg.wait_for_timeout(1300); seq.append(st()[2])
    ok(seq == ['jingle', 'wish', 'deck', 'noche', 'jingle'], f'una tras otra: {seq}'); ok(',' not in st()[4], 'solo una canción en memoria')
    pg.evaluate("() => { XMK_ST.m = null; xmKrampusFight(); }"); pg.wait_for_timeout(700)
    try: pg.evaluate("() => { xcSkip(); }")
    except Exception: pass
    pg.wait_for_timeout(2600); s = st(); ok(s[1] == 'xm_krampus' and s[2] == 'krampus' and s[3], f'contra Krampus cambia {s}'); ok(nivel() > .3 * pueblo, 'Krampus se oye')
    pg.evaluate("() => { const m = XMK_ST.m; if (m) m.remove = true; showBoss(null); }"); pg.wait_for_timeout(2500); s = st(); ok(s[1] == 'xm_polo' and s[3], f'al acabar vuelve el villancico {s}')
    pg.evaluate("() => { SETTINGS.music = 0; applyVolumes(); }"); pg.wait_for_timeout(300); ok(nivel() < 1e-5, 'con la música a 0 no suena'); pg.evaluate("() => { SETTINGS.music = .5; applyVolumes(); }")
    pg.evaluate("() => { const t = G.world.towns ? G.world.towns[0] : null; setMap(G.world, (t ? t.x : 118) * 16, (t ? t.y : 154) * 16, 'down'); }"); pg.wait_for_timeout(3000); s = st()
    ok(not str(s[0]).startswith('xm_') and s[1] is None and not s[3] and pg.evaluate('!!musicTimer'), f'al salir vuelve la de siempre {s}'); ok(nivel() > .2 * pueblo, 'y se oye')
    pg.evaluate("() => { G.time = 23 * 60; const M = xmMakePolo(), [ax, ay] = XMP.arena; setMap(M, ax * 16 + 8, ay * 16 + 8, 'up'); }"); pg.wait_for_timeout(2600); s = st(); ok(s[2] == 'noche', f'de noche empieza por Noche de paz {s}')
    ok(not errs, f'sin errores {errs[:3]}'); b.close()
print('TODO OK' if not mal else f'{len(mal)} FALLOS'); sys.exit(1 if mal else 0)
