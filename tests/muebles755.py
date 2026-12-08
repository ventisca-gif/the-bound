# Muebles y suelos nuevos (7.55). uso: python3 tests/muebles755.py file://$PWD/dist/test.html [carpeta_capturas]
import sys, json, os
from playwright.sync_api import sync_playwright
URL = sys.argv[1]; OUT = sys.argv[2] if len(sys.argv) > 2 else None
with sync_playwright() as pw:
    b = pw.chromium.launch(args=['--allow-file-access-from-files']); pg = b.new_page(viewport={'width': 1000, 'height': 560}); errs = []
    pg.on('pageerror', lambda e: errs.append(str(e)[:300]))
    pg.goto(URL); pg.wait_for_timeout(2500); pg.click('#tNew'); pg.wait_for_timeout(400); pg.fill('#ccName', 'Sergio'); pg.click('#ccGo'); pg.wait_for_timeout(1500); pg.click('#introOk'); pg.wait_for_timeout(400)
    ev = pg.evaluate; R = {}
    R['catalogo'] = ev("[BK_KEYS.filter(k=>/^m5_/.test(k)).length, BK_KEYS.filter(k=>/^fl5_/.test(k)).length, BK_KEYS.filter(k=>/^m5_|^fl5_/.test(k)).every(k=>ITEMS['bk_'+k]), FLOORS.filter(f=>/^bf:/.test(f[2]||'')).length]")
    R['casa'] = ev("""(()=>{ const P=G.P; P.gold=5e6; P.lv=100; const id=Object.keys(HOUSES).find(k=>/^casa_a/.test(k))||Object.keys(HOUSES)[0]; P.homes=P.homes||{}; P.homes[id]={f:{},lv:1}; window._hid=id;
      P.inside=id; const M=makeHome(id); setMap(M, 14*16+8, 10*16+10, 'up'); return [id, G.map.id]; })()""")
    pg.wait_for_timeout(600)
    # colocar muebles nuevos como construcciones del jugador
    R['puestos'] = ev("""(()=>{ const M=G.map, K=BK_KEYS.filter(k=>/^m5_/.test(k)); let n=0, x=5, y=4; for (const k of K) { const b=BK[k]; const w=(b.fp||[[0,0]]).reduce((a,q)=>Math.max(a,q[0]),0)+1, hh=(b.fp||[[0,0]]).reduce((a,q)=>Math.max(a,q[1]),0)+1;
        if (x+w>24) { x=5; y+=2; } if (y+hh>15) break; bldPut({m:M.id,x,y,L:1,k}); n++; x+=w+1; }
      bldSave(); bldApply(M); return n; })()""")
    pg.wait_for_timeout(500)
    for i, fl in enumerate([0, 4, 6, 9]):
        R[f'suelo{fl}'] = ev(f"(()=>{{ const fs=FLOORS.map((f,i)=>i).filter(i=>/^bf:/.test(FLOORS[i][2]||'')); const k=fs[{i}*2]; homeCfg(_hid).floor=k; rebuildHome(); return [k, FLOORS[k][2], G.map.id]; }})()")
        pg.wait_for_timeout(700)
        if OUT: os.makedirs(OUT, exist_ok=True); pg.screenshot(path=os.path.join(OUT, f'm5_{i}.png'))
    R['errores'] = errs[:5]
    print(json.dumps(R, ensure_ascii=False, indent=1)); b.close()
