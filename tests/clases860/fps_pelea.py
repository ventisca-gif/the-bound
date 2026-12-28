"""Fps en plena pelea contra la versión anterior: python3 tests/clases860/fps_pelea.py VIEJA.html NUEVA.html [clases]
Una clase pegando a 6 enemigos con su mecánica saltando sin parar. CPU ×1/×4/×6, versiones alternadas."""
import os, statistics as S, sys
from playwright.sync_api import sync_playwright
sys.argv, args = sys.argv[:1] + ['x', 'y'], sys.argv; H = open(os.path.join(os.path.dirname(os.path.abspath(__file__)), 'juego.py'), encoding='utf-8').read(); ns = {}; exec('PREP = ' + H.split('\nPREP = ')[1].split('\nMOB = ')[0], ns)
SEED = "(() => { let s = 7; Math.random = () => { s = (s + 0x6D2B79F5) | 0; let t = Math.imul(s ^ (s >>> 15), 1 | s); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; })()"
V = [os.path.abspath(x) for x in args[1:3]]; CL = (args[3] if len(args) > 3 else 'pez,asesino,mago,arquero').split(','); R = {}; errs = []
ARMA = """() => { const P = G.P; a7Set('auto', '0'); a7Auto = () => {}; OPT.manual = true; G.world.camps.length = 0; G.ents = G.ents.filter(e => e.type !== 'mob'); const mel = CLASSES[P.cls].range < 60, D = mel ? 18 : 80;
  for (let i = 0; i < 6; i++) { const a = i * 1.05, m = spawnMob('bandido', 300, P.x + Math.cos(a) * D, P.y + Math.sin(a) * D * .7, P.L); m.map = G.map.id; m.maxhp = m.hp = 1e9; m.atk = 1; m.state = 'chase'; m.root = 1e9; }
  window.__ms = []; if (!window.__w) { window.__w = 1; const u = update, r = render; let a = 0; update = function () { const t = performance.now(), q = u.apply(this, arguments); a += performance.now() - t; return q; }; render = function () { const t = performance.now(), q = r.apply(this, arguments); __ms.push(a + performance.now() - t); a = 0; return q; }; }
  setInterval(() => { P.hp = P.S.maxhp; P.mp = P.S.maxmp; const c = typeof CM !== 'undefined'; if (P.cls === 'asesino') { if (c && !(CM.shT > G.t) && Math.random() < .1) { CM.shCd = 0; cmShadow(); } } if (c && P.cls === 'arquero' && CM.wk && Math.random() < .1) CM.wk.q = cmQuad(P.x - CM.wk.m.x, P.y - CM.wk.m.y); for (let i = 0; i < 4; i++) if (P.slots[i] && !(P.cds[P.slots[i]] > 0) && P.busy <= 0 && !/dash|blink/.test(SK[P.slots[i]].eff.k)) { useSkill(i); return; } basicAttack(); }, 60); }"""
MIDE = """async ms => { __ms.length = 0; const f = []; const t0 = performance.now(); await new Promise(r => { let l = 0; const g = t => { if (l) f.push(t - l); l = t; performance.now() - t0 < ms ? requestAnimationFrame(g) : r(); }; requestAnimationFrame(g); }); f.sort((a, b) => a - b); const w = __ms.slice().sort((a, b) => a - b); return { fps: 1000 / (f.reduce((a, b) => a + b, 0) / f.length), p95: f[Math.floor(f.length * .95)], ms: w[w.length >> 1], ms95: w[Math.floor(w.length * .95)] }; }"""
with sync_playwright() as p:
    for cls in CL:
        for v in (0, 1, 1, 0, 0, 1) * int(os.environ.get('VUELTAS', 1)):
            b = p.chromium.launch(executable_path='/usr/bin/google-chrome', args=['--allow-file-access-from-files']); ctx = b.new_context(viewport={'width': 900, 'height': 420}, device_scale_factor=1, has_touch=True); pg = ctx.new_page(); pg.add_init_script(SEED); pg.on('pageerror', lambda e: errs.append(str(e)[:200])); pg.goto('file://' + V[v] + '?lang=es'); pg.wait_for_timeout(2500)
            pg.evaluate("c => { CC.cls = c; startGame(null, true, 'Fps'); }", cls); pg.wait_for_timeout(1500); pg.evaluate("() => { const b = document.getElementById('introOk'); b && b.onclick && b.onclick(); }"); pg.wait_for_timeout(400); pg.evaluate(ns['PREP']); pg.wait_for_timeout(2500); pg.evaluate(ARMA); pg.evaluate('() => { SETTINGS.weather = false; setInterval(() => { G.time = 720; }, 300); }'); cdp = ctx.new_cdp_session(pg); v and os.environ.get('QUITA') and pg.evaluate('() => { %s }' % os.environ['QUITA']); pg.wait_for_timeout(1500)
            for r in map(int, os.environ.get('CPU', '1,4,6').split(',')): cdp.send('Emulation.setCPUThrottlingRate', {'rate': r}); pg.wait_for_timeout(1000); R.setdefault((cls, r), ([], []))[v].append(pg.evaluate(MIDE, 5000))
            if os.environ.get('PERFIL'):   # en qué se va el tiempo: funciones con más tiempo propio
                cdp.send('Profiler.enable'); cdp.send('Profiler.setSamplingInterval', {'interval': 500}); cdp.send('Profiler.start'); pg.wait_for_timeout(8000); pr = cdp.send('Profiler.stop')['profile']; T = {}; N = {n['id']: n for n in pr['nodes']}
                for i, d in zip(pr['samples'], pr['timeDeltas']): f = N[i]['callFrame']; T[f['functionName'] + ':' + str(f['lineNumber'])] = T.get(f['functionName'] + ':' + str(f['lineNumber']), 0) + d
                print('PERFIL', v, ' '.join('%s=%.0f' % (k, x / 8000) for k, x in sorted(T.items(), key=lambda q: -q[1])[:45]), flush=True)
            if v: print(cls, 'mecánica', pg.evaluate("typeof CM === 'undefined' ? '-' : JSON.stringify(CM.n)"), flush=True)
            b.close()
print('%-9s cpu   fps vieja > nueva    ms por fotograma     ms peor 5 %%' % 'clase')
for (c, r), (a, b_) in R.items():
    q = lambda L, k: S.median(x[k] for x in L); print('%-9s x%d   %5.1f > %5.1f      %5.2f > %5.2f       %5.2f > %5.2f' % (c, r, q(a, 'fps'), q(b_, 'fps'), q(a, 'ms'), q(b_, 'ms'), q(a, 'ms95'), q(b_, 'ms95')))
print('errores', errs[:5]); sys.exit(1 if errs else 0)
