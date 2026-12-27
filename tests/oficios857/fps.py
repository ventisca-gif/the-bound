"""Fps contra la versión anterior: python3 tests/oficios857/fps.py VIEJA.html NUEVA.html
Azar fijo, calidad automática apagada, CPU ×1/×4/×6, una página cada vez y las versiones alternadas (vieja, nueva, nueva, vieja)."""
import json, os, statistics as S, sys
from playwright.sync_api import sync_playwright
V = [os.path.abspath(x) for x in sys.argv[1:3]]; SOLO = sys.argv[3].split(',') if len(sys.argv) > 3 else None; ORDEN = (0, 1, 1, 0, 0, 1, 1, 0) if SOLO else (0, 1, 1, 0); R = {}; errs = []
SEED = "(() => { let s = 7; Math.random = () => { s = (s + 0x6D2B79F5) | 0; let t = Math.imul(s ^ (s >>> 15), 1 | s); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; })()"
MIDE = """async ms => { __ms.length = 0; const f = []; let u = 0; const t0 = performance.now(); await new Promise(r => { let l = 0; const g = t => { if (l) f.push(t - l); l = t; performance.now() - t0 < ms ? requestAnimationFrame(g) : r(); }; requestAnimationFrame(g); });
  f.sort((a, b) => a - b); return { fps: 1000 / (f.reduce((a, b) => a + b, 0) / f.length), peor: f[f.length - 1], p95: f[Math.floor(f.length * .95)], trabajo_ms: __ms.slice().sort((a, b) => a - b)[__ms.length >> 1] }; }"""
ESC = {  # pueblo con gente, bosque con cientos de árboles y la flecha puesta, Arxar (vetas y cerezos), Velo Roto, interior
 'albor': "setMap(G.world, 50*16, 150*16)", 'bosque': "(()=>{const o=G.world.objs.filter(o=>o.k==='tree'&&o.sp==='pino'&&!o.hidden)[40];setMap(G.world,o.px,o.py+20);G.P.wp=JOB_GUIDE.tala.find();})()",
 'arxar': "(()=>{setMap(G.world,149*16,33*16);G.P.wp=JOB_GUIDE.mineria.find();})()", 'velo': "(()=>{const M=makeVelo();G.P.inside='velo_roto';setMap(M,VR_ZONES[4].c[0]*16+8,VR_ZONES[4].c[1]*16+8);})()" }
with sync_playwright() as p:
    for vuelta, w in enumerate(ORDEN):
        b = p.chromium.launch(executable_path='/usr/bin/google-chrome', args=['--allow-file-access-from-files']); ctx = b.new_context(viewport={'width': 900, 'height': 420}, device_scale_factor=1, has_touch=True)
        pg = ctx.new_page(); pg.add_init_script(SEED); pg.on('pageerror', lambda e: errs.append(str(e)[:200])); pg.goto('file://' + V[w]); pg.wait_for_timeout(2500)
        pg.click('#tNew'); pg.wait_for_timeout(400); pg.fill('#ccName', 'Fps'); pg.click('#ccGo'); pg.wait_for_timeout(1500); pg.click('#introOk'); pg.wait_for_timeout(1000)
        pg.evaluate("(()=>{ a7Set('auto','0'); a7Auto = () => {}; OPT.manual = true; window.hurtPlayer = () => {}; const P = G.P; P.lv = 200; for (const i of ['hacha1','pico1','cana1']) giveItem(i, 1); P.tEq = { tala: 'hacha1', mineria: 'pico1', pesca: 'cana1' }; calcStats(P); P.hp = P.S.maxhp; return 1; })()")
        cdp = ctx.new_cdp_session(pg)
        pg.evaluate("(() => { window.__ms = []; const u = update, r = render; let a = 0; update = function () { const t = performance.now(), q = u.apply(this, arguments); a += performance.now() - t; return q; }; render = function () { const t = performance.now(), q = r.apply(this, arguments); __ms.push(a + performance.now() - t); a = 0; return q; }; return 1; })()")
        for e, js in ESC.items():
            if SOLO and e not in SOLO: continue
            cdp.send('Emulation.setCPUThrottlingRate', {'rate': 1}); pg.evaluate('(' + js + ', 1)'); pg.wait_for_timeout(4000)
            for r in (1, 4, 6):
                cdp.send('Emulation.setCPUThrottlingRate', {'rate': r}); pg.evaluate("OPT.lastIn = performance.now()"); pg.wait_for_timeout(1200)
                m = pg.evaluate(MIDE, 5000); R.setdefault((e, r), ([], []))[w].append(m)
            cdp.send('Emulation.setCPUThrottlingRate', {'rate': 4})
            m = pg.evaluate("() => { const t = [], n = 12; closeModal(); for (let i = 0; i < n; i++) { const a = performance.now(); qhOpen(); document.querySelector('#modal').offsetHeight; t.push(performance.now() - a); closeModal(); } const f = t[0]; t.sort((a, b) => a - b); const b = performance.now(); for (let i = 0; i < 300; i++) guideTarget(); return { menu1: f, menu: t[n >> 1], flecha: (performance.now() - b) / 300 }; }")
            R.setdefault(('menu ' + e, 4), ([], []))[w].append(m)
        print('vuelta', vuelta, 'lista', flush=True); b.close()
bad = []
for (e, r), (a, n) in R.items():
    print(f'{e:12} ×{r}', ' | '.join(f"{k}: {S.mean(x[k] for x in a):.1f} → {S.mean(x[k] for x in n):.1f}" for k in a[0]), '  sueltas', [(round(x.get('fps', x.get('menu', 0)), 1), round(x.get('trabajo_ms', 0), 1)) for x in a], [(round(x.get('fps', x.get('menu', 0)), 1), round(x.get('trabajo_ms', 0), 1)) for x in n])
    if 'fps' in a[0] and S.median(x['fps'] for x in n) < .85 * S.median(x['fps'] for x in a) and S.median(x['trabajo_ms'] for x in n) > 1.1 * S.median(x['trabajo_ms'] for x in a): bad.append(f'{e} ×{r}')
print('BAJAN más de 15 %:', bad, 'errores', errs[:5]); sys.exit(1 if bad or errs else 0)
