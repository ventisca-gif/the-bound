"""8.51 · Maestría de las formas, revivir en Bellwood, drops por nivel y pistola de plasma. Uso: python3 tests/transmutador/maestria851.py <página>"""
import sys
from playwright.sync_api import sync_playwright
mal = []
def ok(n, v): print('  ok ' if v else '  MAL', n, flush=True); None if v else mal.append(n)
with sync_playwright() as p:
    b = p.chromium.launch(executable_path='/opt/pw-browsers/chromium'); pg = b.new_page(viewport={'width': 915, 'height': 412}); errs = []; E = pg.evaluate
    pg.on('pageerror', lambda e: errs.append(str(e)[:300])); pg.goto(sys.argv[1]); pg.wait_for_timeout(2500); pg.click('#tNew'); pg.wait_for_timeout(300); pg.locator('[data-c="transmutador"]').click(); pg.fill('#ccName', 'Prueba'); pg.click('#ccGo'); pg.wait_for_timeout(1500)
    E("() => { setInterval(() => { const m = document.getElementById('modal'); if (m && !m.hidden && !m.querySelector('#rev')) closeModal(); }, 100); const P = G.P; P.tmIni = 0; P.lv = 300; calcStats(P); P.hp = P.S.maxhp; G.time = 720; setMap(G.world, 118 * 16, 160 * 16, 'down'); }")
    r = E("() => { const P = G.P; tmApply(P, true, 'coloso'); const o = []; for (const x of [0, 60, 28769, 28770, 9e9, -5, NaN, 'x']) { P.tmM = { coloso: x }; calcStats(P); o.push([tmxNv(P, 'coloso'), tmDamage(P, 1, true), P.S.maxhp, tmPvpMul('coloso')]); } return o; }")
    ok(f'niveles {[q[0] for q in r]}', [q[0] for q in r] == [0, 1, 99, 100, 100, 0, 0, 0]); ok('al 100: +15 % de daño y +10 % de vida', abs(r[3][1] / r[0][1] - 1.15) < .002 and abs(r[3][2] / r[0][2] - 1.10) < .002); ok('en duelo no cuenta', abs(r[3][1] * r[3][3] - r[0][1] * r[0][3]) < 1)
    ok('otra forma no la hereda', E("() => { G.P.tmM = { coloso: 28770 }; return tmxNv(G.P, 'prisma') === 0; }")); ok('se guarda', E("JSON.stringify(serializeP(G.P)).includes('\"tmM\":{\"coloso\":28770}')"))
    h = E("() => { const P = G.P; P.tmM = {}; let s = 0; while (tmxNv(P, 'coloso') < 100 && s < 9e4) { s++; if (s % 5 === 0) tmxCubo = Math.min(6, tmxCubo + 3); const x = Math.min(1.5, tmxCubo); tmxCubo -= x; tmxGana(P, 1 + x); } return s / 3600; }"); ok(f'unas 5 horas ({h:.2f})', 4.5 < h < 5.5)
    ok('todas las formas tienen pasiva', E("TM_FORM_IDS.every(k => TM_FORMS[k].pas && TM_FORMS[k].pas[1][0])")); ok('el segundo golpe de la Ascensión sale con el Coloso', E("""async () => { const P = G.P, m = spawnMob('goblin', 300, P.x + 24, P.y, P.L, null); m.maxhp = m.hp = 1e9; m.stun = 1e4; let n = 0; const o = tmDamage; P.app.asc = 1; P.busy = 0; P.atkCd = 0; P.cds = {}; const fx = G.fx.length; tmAttack(P, -1); for (let i = 0; i < 40 && !n; i++) { await new Promise(r => setTimeout(r, 25)); n = G.fx.some(f => f.type === 'slash' && f.col === ASC.transmutador.col) ? 1 : 0; } P.app.asc = 0; m.remove = true; return !!n; }"""))
    ok('modo tanque: ⚔ dispara el cañón', E("() => { const P = G.P; P.tmAdn = { circuito: 1 }; tmApply(P, true, 'circuito'); addBuff(P, 'tm_circuito_tanque', { defP: 5 }, 20); P.busy = 0; P.atkCd = 0; P._cb = null; tmAttack(P, -1); return P._cb && P._cb.k === 'canon'; }"))
    # drops malditos por nivel
    ok('el Rey Slime no suelta malditos', E("curseLoot({ lv: 8 }).length === 0")); ok('nivel 60: solo el anillo', E("() => { const l = G.P.lv; G.P.lv = 60; const r = curseLoot({ lv: 300 }).join(); G.P.lv = l; return r === 'anillo_maldito'; }")); ok('nivel 300: los tres', E("curseLoot({ lv: 300 }).length === 3"))
    # morir
    for f in (None, 'ascua'):
        E("f => { const P = G.P; setMap(G.world, 118 * 16, 160 * 16, 'down'); P.inside = null; if (f) tmApply(P, true, f); P.veil = 0; P.dead = false; P.ifr = 0; P.hp = 0; playerDie(true); }", f); pg.wait_for_selector('#rev', timeout=12000); t = E("document.querySelector('#rev').textContent"); pg.click('#rev'); pg.wait_for_timeout(5500)
        ok(f'revive en Bellwood y no va al Velo ({f}, «{t}»)', 'Bellwood' in t and E("G.map.id === 'bellwood' && !G.P.dead && G.P.hp > 0"))
    # pistola
    E("() => { const P = G.P; if (tmActive(P)) tmApply(P, false); giveItem('w_pistola_animal', 1, true); equipFromInv(P.inv.findIndex(s => s && s.id === 'w_pistola_animal')); }"); ok('se equipa la pistola', E("G.P.equip.weapon.id === 'w_pistola_animal'"))
    ok('dispara y acierta de lejos', E("""async () => { const P = G.P, m = spawnMob('goblin', 60, P.x + 110, P.y, P.L, null); m.maxhp = m.hp = 1e7; m.stun = 1e4; P.busy = 0; P.atkCd = 0; basicAttack(); await new Promise(r => setTimeout(r, 1200)); const v = m.hp < 1e7; m.remove = true; return v; }"""))
    ok('transformado, el arma suma', E("() => { const P = G.P; tmApply(P, true, 'ascua'); const a = P.S.atk, w = P.equip.weapon; P.equip.weapon = null; calcStats(P); const b = P.S.atk; P.equip.weapon = w; calcStats(P); return a > b; }"))
    ok('sin errores ' + str(errs[:3]), not errs); b.close()
print('TODO OK' if not mal else 'FALLOS: ' + '; '.join(mal)); sys.exit(1 if mal else 0)
