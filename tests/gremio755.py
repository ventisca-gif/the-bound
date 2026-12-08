# Prueba de Gremios 2.0 (7.55) con un servidor simulado en el navegador (no toca el Firebase real).
# uso: python3 tests/gremio755.py file://$PWD/dist/test.html [carpeta_capturas]
import sys, json, os
from playwright.sync_api import sync_playwright
URL = sys.argv[1]; OUT = sys.argv[2] if len(sys.argv) > 2 else None
MOCK = r"""(()=>{ const DB = window._DB = {}; const sp = p => p.split('/').filter(Boolean);
 const get = p => sp(p).reduce((o, k) => o && o[k], DB);
 const set = (p, v) => { const ks = sp(p); let o = DB; for (let i = 0; i < ks.length - 1; i++) { o[ks[i]] = o[ks[i]] || {}; o = o[ks[i]]; } if (v === null) delete o[ks[ks.length - 1]]; else o[ks[ks.length - 1]] = v; };
 const fix = v => { if (v && typeof v === 'object') { if (v['.sv']) return Date.now(); for (const k in v) v[k] = fix(v[k]); } return v; };
 window.fetch = (url, o) => { const u = new URL(url), p = decodeURIComponent(u.pathname.replace(/\.json$/, '')), m = (o && o.method) || 'GET'; let r = null;
  if (!/firebaseio/.test(u.host)) return Promise.reject(new Error('net'));
  if (m === 'GET') { r = get(p); if (r && u.searchParams.get('shallow')) { const s = {}; for (const k in r) s[k] = true; r = s; } const eq = u.searchParams.get('equalTo'); if (r && eq) { const want = JSON.parse(eq), s = {}; for (const k in r) if (r[k] && r[k].n === want) s[k] = r[k]; r = s; } r = r === undefined ? null : JSON.parse(JSON.stringify(r)); }
  else if (m === 'PUT') { set(p, fix(JSON.parse(o.body))); r = JSON.parse(o.body); }
  else if (m === 'PATCH') { const b = fix(JSON.parse(o.body)); for (const k in b) set(p + '/' + k, b[k]); r = b; }
  else if (m === 'DELETE') set(p, null);
  return Promise.resolve({ ok: true, status: 200, json: () => Promise.resolve(r) }); };
 return 1; })()"""
with sync_playwright() as pw:
    b = pw.chromium.launch(args=['--allow-file-access-from-files']); pg = b.new_page(viewport={'width': 1000, 'height': 560}); errs = []
    pg.on('pageerror', lambda e: errs.append(str(e)[:200]))
    pg.goto(URL); pg.wait_for_timeout(2500); pg.click('#tNew'); pg.wait_for_timeout(400); pg.fill('#ccName', 'Sergio'); pg.click('#ccGo'); pg.wait_for_timeout(1500); pg.click('#introOk'); pg.wait_for_timeout(400)
    pg.evaluate(MOCK); pg.evaluate("G.P.gold = 5e6; G.P.lv = 120; window.confirm = () => true; saveGame(true); 1"); pg.wait_for_timeout(800)  # el id del invitado sale de la partida guardada
    R = {}
    def ev(js): return pg.evaluate(js)
    def shot(n):
        if OUT: os.makedirs(OUT, exist_ok=True); pg.screenshot(path=os.path.join(OUT, n + '.png'))
    ev("clanShow(), 1"); pg.wait_for_timeout(500)
    ev("document.querySelector('[data-g5c=\"bc:5\"]').click(), document.querySelector('[data-g5e=\"🕷\"]').click(), document.querySelector('[data-g5c=\"ec:8\"]').click(), 1")
    pg.fill('#g5N', 'Genei Ryodan'); pg.fill('#g5T', 'GR'); pg.fill('#g5D', 'Yoooo <3'); shot('g1_fundar')
    pg.click('#g5C'); pg.wait_for_timeout(1500)
    R["creado"] = ev("(()=>{const c=G.P.clan, I=_DB.cl[c.id]; return [c.n, c.own, I.bc, I.ec, I.ic, I.ds, _DB.cm[c.id][clanMe()].r]})()")
    cid = ev("G.P.clan.id")
    now = ev("Date.now()")
    ev(f"""(()=>{{ const M=_DB.cm['{cid}']; M.p2={{n:'Ana',lv:90,c:'mago',r:'miembro',t:{now}-120000}}; M.p3={{n:'Bruno',lv:80,c:'arquero',r:'miembro',t:{now}-7200000}}; M.p4={{n:'Carla',lv:70,c:'guerrero',r:'miembro',t:{now}-3*864e5}}; _DB.cl['{cid}'].m=4; return 1}})()""")
    ev("CLAN.at=0; CLAN.tab='mem'; clanLoad(), 1"); pg.wait_for_timeout(700); shot('g2_miembros')
    R['ultima_conexion'] = ev("[...document.querySelectorAll('#modal .g5seen')].map(e=>e.textContent)")
    ev("g5SetRole('p2','oficial'), 1"); pg.wait_for_timeout(500); ev("g5SetRole('p3','oficial'), 1"); pg.wait_for_timeout(500); ev("g5SetRole('p4','oficial'), 1"); pg.wait_for_timeout(500)
    R['oficiales'] = ev(f"Object.entries(_DB.cm['{cid}']).filter(([k,m])=>m.r==='oficial').map(([k])=>k)")
    ev("g5Kick('p4'), 1"); pg.wait_for_timeout(300); R['pregunta_expulsar'] = ev("(()=>{ const b=document.querySelector('#modal [data-xb=\"0\"]'); const t=document.querySelector('#modal').textContent.slice(0,60); b&&b.click(); return t; })()"); pg.wait_for_timeout(700)
    R['expulsado'] = ev(f"[!_DB.cm['{cid}'].p4, _DB.cl['{cid}'].m]")
    R['rango_se_conserva'] = ev(f"(CLAN.at=0, clanLoad(), new Promise(r=>setTimeout(()=>r([_DB.cm['{cid}'][clanMe()].r, _DB.cm['{cid}'].p2.r]),700)))")
    ev("CLAN.tab='vote'; g5Open(), 1"); pg.wait_for_timeout(300)
    pg.fill('#g5Q', '¿Guerra este sábado?'); pg.fill('.g5opt >> nth=0', 'Sí'); pg.fill('.g5opt >> nth=1', 'No'); pg.click('#g5Pn'); pg.wait_for_timeout(800)
    ev("document.querySelector('[data-g5v]').click(), 1"); pg.wait_for_timeout(500); shot('g3_votacion')
    R['votacion'] = ev(f"Object.values(_DB.cv['{cid}']).map(p=>[p.q,p.o,JSON.stringify(p.v)])")
    ev("CLAN.tab='set'; g5Open(), 1"); pg.wait_for_timeout(300); ev("document.querySelector('#g5Op').checked=true; document.querySelector('#g5Sv').click(), 1"); pg.wait_for_timeout(50); ev("(()=>{ const b=document.querySelector('#g5Sv'); b&&b.click(); b&&b.click(); return 1; })()"); pg.wait_for_timeout(700)
    ev(f"_DB.cr={{'{cid}':{{p9:{{n:'Diego',lv:55,c:'mago',t:Date.now()}}}}}}; CLAN.at=0; CLAN.tab='req'; clanLoad(), 1"); pg.wait_for_timeout(900); shot('g4_solicitudes')
    ev("g5Accept('p9', true), 1"); pg.wait_for_timeout(800)
    R['solicitud'] = ev(f"[_DB.cl['{cid}'].op, !!_DB.cm['{cid}'].p9, !(_DB.cr['{cid}']||{{}}).p9]")
    ev("_DB.cl[G.P.clan.id].xp = 5000*100; CLAN.at=0; CLAN.tab='info'; clanLoad(), 1"); pg.wait_for_timeout(800); shot('g5_info')
    ev("closeModal(); sedeGo(), 1"); pg.wait_for_timeout(1800); shot('g6_sede')
    R['sede'] = ev("[G.map.id, G.map.w, G.map.h, G.map.objs.filter(o=>o.xact==='cgslot').length]")
    ev("G.P.x = 18*16+8; G.P.y = 9*16+10; 1"); pg.wait_for_timeout(300)
    R['cofre'] = ev("(()=>{const g=G.P.gold; XACT.g5chest[2](); return G.P.gold-g})()")
    ev("G.P.x = 22*16+8; G.P.y = 14*16+10; G.P.dir='up'; 1"); pg.wait_for_timeout(500); shot('g7_salon')
    R['errores'] = errs[:5]
    print(json.dumps(R, ensure_ascii=False, indent=1)); b.close()
