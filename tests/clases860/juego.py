"""Las mecánicas de clase de la 8.60 en Chrome, con capturas: python3 tests/clases860/juego.py PAGINA.html CARPETA [VIEJA.html]
Cada clase pelea de verdad (⚔, esquiva y habilidades) y se mira que su mecánica salte; luego idiomas, partida guardada y un duelo entre dos páginas
(la presencia real de una pasa a la otra). Con VIEJA, también un duelo entre la versión nueva y la vieja."""
import json, os, sys
from playwright.sync_api import sync_playwright
url = 'file://' + os.path.abspath(sys.argv[1]); out = sys.argv[2]; old = 'file://' + os.path.abspath(sys.argv[3]) if len(sys.argv) > 3 else None; os.makedirs(out, exist_ok=True); errs = []; mal = []
def ok(n, c, x=''): print(('OK  ' if c else 'MAL ') + n, x, flush=True); c or mal.append(n)
def abre(b, u, cls, lang='es', dsf=2):
    ctx = b.new_context(viewport={'width': 900, 'height': 420}, device_scale_factor=dsf, has_touch=True); pg = ctx.new_page(); pg.on('pageerror', lambda e: errs.append(cls + ' ' + str(e)[:300])); pg.on('console', lambda m: ('hook ' in m.text or m.type == 'error' and 'ERR_' not in m.text) and errs.append(cls + ' ' + m.text[:300]))
    pg.add_init_script("localStorage.getItem('thebound.lang')||localStorage.setItem('thebound.lang','%s')" % lang); pg.goto(u); pg.wait_for_timeout(2500); pg.evaluate("localStorage.setItem('thebound.seen', String(GAME_BUILD))")
    pg.evaluate("c => { CC.cls = c; startGame(null, true, 'Prueba'); }", cls); pg.wait_for_timeout(1500); pg.evaluate("() => { const b = document.getElementById('introOk'); b && b.onclick && b.onclick(); }"); pg.wait_for_timeout(500)
    pg.evaluate(PREP); pg.wait_for_timeout(2500); return pg
PREP = """() => { const P = G.P; let g = 900; while (P.lv < 300 && g--) gainXp(xpToNext(P.lv) - P.xp); P.quests.active = {}; P.apts = 0; P.spts = 0; for (const s of Object.values(SK)) if (s.cls === P.cls && s.req <= 300) P.skills[s.id] = Math.min(8, s.max || 8);
  const W = Object.values(ITEMS).filter(i => i.slot === 'weapon' && i.cls === P.cls && (i.lv || 1) <= 300 && /^w_/.test(i.id)).sort((a, b) => b.atk - a.atk)[0]; if (W) P.equip.weapon = { id: W.id, up: 5 }; for (const s of ['head', 'body', 'legs', 'feet']) { const A = Object.values(ITEMS).filter(i => i.slot === s && i.t === 'armor' && (i.lv || 1) <= 300 && /^[hblf]_\\d+$/.test(i.id)).sort((a, b) => b.def - a.def)[0]; if (A) P.equip[s] = { id: A.id, up: 5 }; }
  P.slots = { pez: ['z1', 'z2', 'z9', 'z13'], asesino: ['s1', 's13', 's9', 's12'], mago: ['m1', 'm5', 'm6', 'm13'], arquero: ['a1', 'a10', 'a3', 'a5'] }[P.cls] || P.slots; calcStats(P); P.hp = P.S.maxhp; P.mp = P.S.maxmp; refreshLook(); G.time = 12 * 60;
  let best = null; const M = G.world; for (let y = 60; y < M.h - 20 && !best; y += 3) for (let x = 30; x < M.w - 30; x += 3) { if (M.flags[M.I(x, y)] & 4) continue; let k = 1; const L = M.lvl[tileAt(M, x, y)]; for (let j = -6; j <= 6 && k; j++) for (let i = -10; i <= 10; i++) if (blockedFor(M, x + i, y + j, L) || M.flags[M.I(x + i, y + j)] & 4 || M.lvl[tileAt(M, x + i, y + j)] !== L) { k = 0; break; } if (k) { best = [x, y]; break; } }
  G.world.camps.length = 0; { const st = document.createElement('style'); st.textContent = '#toasts,.toast,#hint,#tip,#questTrack,.qtrack,#banner,.banner{opacity:0!important}'; document.head.appendChild(st); }
  window.__at = best || [118, 160]; setMap(G.world, __at[0] * 16 + 8, __at[1] * 16 + 8); document.querySelectorAll('#modal:not([hidden])').forEach(() => closeModal()); G.paused = false; window.__per = setInterval(() => { P.mp = P.S.maxmp; if (P.hp < P.S.maxhp * .3) P.hp = P.S.maxhp; }, 200); }"""
MOB = """d => { const P = G.P; G.ents = G.ents.filter(e => e.type !== 'mob' && e.type !== 'npc'); const m = spawnMob(['bandido', 'ogro', 'lobo'].find(k => MOBS[k]), 300, P.x + d, P.y, P.L); m.map = G.map.id; m.maxhp = m.hp = 1e9; m.atk = P.S.maxhp * .05; m.state = 'chase'; m.noSafe = 1; window.__m = m; clearInterval(window.__ch); window.__ch = setInterval(() => { if (m.state === 'idle' || m.state === 'return') m.state = 'chase'; m.stuck = 0; }, 100); P.target = m; P.combatT = G.t; P.cmSeen = 1; return !!m; }"""
LUCHA = {'pez': "() => { basicAttack(); }", 'arquero': "() => { const P = G.P, w = CM.wk; if (w && !cmAtSpot(P, w)) { if (window.__ir) { P.x = w.m.x + Math.cos(CM_Q[w.q]) * 70; P.y = w.m.y + Math.sin(CM_Q[w.q]) * 55; } } __m.root = 9; basicAttack(); }",
  'asesino': "() => { if (cmThreat() && !(G.P.dashCd > 0) && G.t > CM.shCd) dodgeRoll(); else basicAttack(); }", 'mago': "() => { const P = G.P; __m.root = 9; for (let i = 0; i < 4; i++) if (P.slots[i] && !(P.cds[P.slots[i]] > 0) && P.busy <= 0 && CM.circ) { useSkill(i); return; } basicAttack(); }"}
def pelea(pg, cls): pg.evaluate("f => { clearInterval(window.__l); window.__l = setInterval(eval('(' + f + ')'), 60); }", LUCHA[cls])
def foto(pg, n): pg.screenshot(path=os.path.join(out, n + '.png'))
def espera(pg, js, t=25000):
    try: pg.wait_for_function(js, timeout=t, polling=16); return True
    except Exception as e: print('  sin llegar:', js, pg.evaluate("JSON.stringify([CM.n, G.P.x|0, G.P.y|0, __m.x|0, __m.y|0, __m.state, G.paused, G.P.lv])")); return False
with sync_playwright() as p:
    b = p.chromium.launch(executable_path='/usr/bin/google-chrome', args=['--allow-file-access-from-files'])
    for cls in ('pez', 'asesino', 'mago', 'arquero'):
        pg = abre(b, url, cls); print(cls, pg.evaluate("GAME_VER + ' ' + GAME_BUILD")); pg.evaluate(MOB, {'pez': 20, 'asesino': 20, 'mago': 85, 'arquero': 85}[cls]); pelea(pg, cls)
        if cls == 'pez':
            ok('pez: 5 gotas', espera(pg, "__m._cb && __m._cb.n >= 4")); foto(pg, '1-pez-gotas'); ok('pez: devora y cura', espera(pg, "CM.n.devora >= 1")); pg.wait_for_timeout(190); foto(pg, '1-pez-devora'); ok('pez: boton encendido', espera(pg, "document.querySelector('#bAtk').classList.contains('cmDev')")); foto(pg, '1-pez-listo')
        if cls == 'asesino':
            ok('asesino: sombra', espera(pg, "CM.n.sombra >= 1")); pg.wait_for_timeout(120); foto(pg, '2-asesino-sombra'); ok('asesino: golpe de sombra', espera(pg, "CM.n.sombraHit >= 1")); pg.wait_for_timeout(60); foto(pg, '2-asesino-golpe')
        if cls == 'mago':
            ok('mago: circulo', espera(pg, "CM.circ && CM.circ.ru.length >= 2")); pg.wait_for_timeout(200); foto(pg, '3-mago-circulo'); ok('mago: estallido', espera(pg, "CM.n.estallo >= 1")); pg.wait_for_timeout(90); foto(pg, '3-mago-estallido')
            pg.evaluate("clearInterval(window.__l)"); pg.evaluate("G.P.x += 90"); ok('mago: el circulo se apaga al irse', espera(pg, "!CM.circ || Math.abs(CM.circ.x - G.P.x) < 5", 6000))
        if cls == 'arquero':
            ok('arquero: marca', espera(pg, "CM.wk")); pg.wait_for_timeout(500); foto(pg, '4-arquero-marca'); pg.evaluate("window.__ir = 1"); ok('arquero: punto debil', espera(pg, "CM.n.debil >= 1")); pg.wait_for_timeout(90); foto(pg, '4-arquero-golpe'); ok('arquero: vuelve a salir', espera(pg, "CM.n.debil >= 3"))
        pg.evaluate("clearInterval(window.__l)")
        # recursos: nada queda encendido al matar al enemigo
        pg.evaluate("__m.remove = true"); pg.wait_for_timeout(1500); ok(cls + ': limpio al acabar', pg.evaluate("CM.bl.length === 0 && !(CM.wk && CM.wk.m === __m)"))
        pg.evaluate("openPanel('char')"); pg.wait_for_timeout(500); ok(cls + ': se explica en Personaje', pg.evaluate("!!document.querySelector('.cmst')"), pg.evaluate("(document.querySelector('.cmst')||{}).textContent")); foto(pg, '5-personaje-' + cls); pg.evaluate("closePanel()")
        r = pg.evaluate("() => { saveGame(true); return [G.P.cmSeen, !!localStorage.length]; }"); ok(cls + ': guarda', r[0] == 1 and r[1]); pg.context.close()
    # textos en los 7 idiomas
    for l in ('en', 'pt', 'ja', 'tr', 'fr', 'de'):
        pg = abre(b, url, 'pez', l, 1); t = pg.evaluate("CM_N.pez.slice(0, 2).join(' | ') + ' || ' + CM_N.mago[0]"); ok('idioma ' + l, 'gota' not in t or l == 'pt', t[:150]); pg.context.close()
    # duelo: presencias reales de una pagina a la otra
    def duelo(ua, ub, ca, cb, nom):
        A, B = abre(b, ua, ca, dsf=1), abre(b, ub, cb, dsf=2); at = A.evaluate("__at")
        for P_, i in ((A, 'aa'), (B, 'bb')): P_.evaluate("([i, at, dx]) => { G.ents = G.ents.filter(e => e.type !== 'mob'); G.world.camps.length = 0; NET.myId = i; NET.room = { presence: o => { window.__pr = JSON.stringify(o); return Promise.resolve(); } }; PVP.on = true; setMap(G.world, at[0] * 16 + dx, at[1] * 16); clearInterval(__per); G.P.hp = G.P.S.maxhp; window.__h0 = G.P.hp; }", [i, at, 0 if i == 'aa' else 24])
        A.wait_for_timeout(2500); A.evaluate("() => { window.__l = setInterval(() => { const P = G.P; P.mp = P.S.maxmp; for (let i = 0; i < 4; i++) if (P.slots[i] && !(P.cds[P.slots[i]] > 0) && P.busy <= 0) { useSkill(i); if (P.cds[P.slots[i]] > 0) return; } P.dir = 'right'; basicAttack(); }, 90); window.__sq = PVP.seq; }"); fo = 0; dmg = 0; h = B.evaluate("G.P.hp"); h1 = h
        for k in range(120):
            a = A.evaluate("window.__pr"); c = B.evaluate("window.__pr")
            if a: B.evaluate("o => upsertRemote({ peer: 'pa', presence: Object.assign(JSON.parse(o), { id: 'aa' }) })", a)
            if c: A.evaluate("o => upsertRemote({ peer: 'pb', presence: Object.assign(JSON.parse(o), { id: 'bb' }) })", c)
            A.wait_for_timeout(60); h1 = B.evaluate("G.P.hp")
            if h1 < h and not fo: fo = 1; foto(A, '6-duelo-' + nom)
        ok('duelo ' + nom, A.evaluate("PVP.seq > __sq") and h1 < h, 'vida del rival %d -> %d, golpes %d' % (h, h1, A.evaluate("PVP.seq - __sq")))
        if ca == 'asesino' and ua == url: ok('  Golpe Sombrio apunta al rival', A.evaluate("G.P.cds.s1 !== undefined && G.P.cds.s1 >= 0 && Math.hypot(G.P.x - [...G.remote.values()][0].x, G.P.y - [...G.remote.values()][0].y) < 40"))
        A.context.close(); B.context.close()
    duelo(url, url, 'asesino', 'mago', 'asesino-mago'); duelo(url, url, 'pez', 'guerrero', 'pez-guerrero'); duelo(url, url, 'arquero', 'pez', 'arquero-pez')
    if old: duelo(url, old, 'mago', 'guerrero', 'nueva-contra-vieja'); duelo(old, url, 'arquero', 'asesino', 'vieja-contra-nueva')
    b.close()
print('errores', len(errs), errs[:8]); print('MAL' if mal or errs else 'TODO BIEN', mal); sys.exit(1 if mal or errs else 0)
