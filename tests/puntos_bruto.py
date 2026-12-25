# Intenta duplicar o perder puntos de estadísticas (8.32): python3 tests/puntos_bruto.py URL semilla [acciones]
# Cientos de acciones al azar (toques dobles y a la vez, subir de nivel, guardar y recargar, cambiar de modo…) y tras cada una la cuenta debe cuadrar.
import sys, json, random; from playwright.sync_api import sync_playwright
url = sys.argv[1]; R = random.Random(int(sys.argv[2]) if len(sys.argv) > 2 else 1); mal = []
CU = """(()=>{const P=G.P,b=rpBase(P.cls,P.lv),K=['str','int','dex','vit'],s=K.reduce((n,k)=>n+P.attr[k],0)+P.apts,e=K.reduce((n,k)=>n+b.A[k],0)+3*(P.lv-1);
  return {bien:s===e&&P.apts>=0&&Number.isInteger(P.apts)&&K.every(k=>Number.isInteger(P.attr[k])&&P.attr[k]>=b.A[k]),s,e,lv:P.lv,p:P.apts,g:P.gold,a:Object.assign({},P.attr)}})()"""
with sync_playwright() as p:
    b = p.chromium.launch(executable_path='/opt/pw-browsers/chromium'); pg = b.new_page(viewport={'width': 1000, 'height': 560}); er = []; pg.on('pageerror', lambda e: er.append(str(e)[:200]))
    pg.goto(url); pg.wait_for_timeout(1500); pg.click('#tNew'); pg.wait_for_timeout(300); pg.fill('#ccName', 'Ana'); pg.click('#ccGo'); pg.wait_for_timeout(2500)
    ini = "()=>{try{closeModal();closeDialog()}catch(e){};const P=G.P;%s}"; pg.evaluate(ini % "let n=0;while(P.lv<40&&n++<900)gainXp(xpToNext(P.lv)-P.xp);P.gold=5e7")
    # window.T: toca de verdad los botones que hay en pantalla, varias veces en el mismo instante (dos dedos)
    TOCA = "window.TQZ=(s,n)=>{let c=0;for(let i=0;i<n;i++){const L=[...document.querySelectorAll(s)];if(!L.length)break;const x=L[(i*7)%L.length];x.click();x.dispatchEvent(new MouseEvent('click',{bubbles:true}));c++}return c}"; pg.evaluate(TOCA)
    ops = {'mas': "()=>TQZ('.plus,.uplus',%d)", 'multi': "()=>TQZ('[data-rpn]',%d)", 'rest': "()=>TQZ('[data-rp]',%d)", 'viejo': "()=>{const x=[...document.querySelectorAll('.plus,.uplus,[data-rp]')];for(let i=0;i<%d;i++)for(const y of x)y.click()}",   # botones que ya se redibujaron
           'nivel': "()=>{for(let i=0;i<%d%%4;i++)gainXp(xpToNext(G.P.lv)-G.P.xp)}", 'mezcla': "()=>{TQZ('[data-rp]',1);gainXp(xpToNext(G.P.lv)-G.P.xp);TQZ('[data-rp]',1);TQZ('.plus',%d)}", 'do': "()=>{for(let i=0;i<%d;i++)rpDo()}",
           'panel': "()=>{closePanel();const f=document.getElementById('uitFicha');if(f)f.remove();const a=%d%%2;uitSet(a?'dofus':'clasica');openPanel(a?'inv':'char')}", 'poco': "()=>{const g=G.P.gold;G.P.gold=%d*9000;rpDo();rpDo();G.P.gold+=g}", 'guarda': "()=>{saveGame(true);const o=JSON.parse(JSON.stringify(serializeP(G.P)));return %d}"}
    n = res = 0; g0 = pg.evaluate(CU); assert g0['bien'], g0; pg.evaluate("openPanel('char')")
    for i in range(int(sys.argv[3]) if len(sys.argv) > 3 else 110):
        k = R.choice(['mas', 'mas', 'mas', 'multi', 'rest', 'rest', 'viejo', 'nivel', 'mezcla', 'do', 'panel', 'poco', 'guarda']); m = R.randint(1, 9); a = pg.evaluate(CU); pg.evaluate(ops[k] % m); c = pg.evaluate(CU); n += 1
        if not c['bien']: mal.append([i, k, m, a, c]); break
        if k not in ('poco',):
            d = a['g'] - c['g']; res += d // 100000
            if d % 100000 or d < 0: mal.append(['oro raro', i, k, m, a, c]); break
        if i % 50 == 49:   # guardar, cerrar y volver a abrir la partida
            a = pg.evaluate("()=>{closePanel();saveGame(true);return 1}"); a = pg.evaluate(CU); pg.reload(); pg.wait_for_timeout(2200)
            for _ in range(8):
                pg.evaluate("()=>{try{closeModal()}catch(e){}}")
                try: pg.click('[data-slot]', timeout=2500); break
                except Exception: pg.wait_for_timeout(300)
            pg.wait_for_function('typeof G!=="undefined"&&G.P&&G.P.S&&G.map&&!titleMode', timeout=20000); pg.wait_for_timeout(500); pg.evaluate(ini % ''); pg.evaluate(TOCA); c = pg.evaluate(CU); pg.evaluate("openPanel('char')")
            if not c['bien'] or c['a'] != a['a'] or c['p'] != a['p'] or c['lv'] != a['lv']: mal.append(['recarga', i, a, c]); break
    # ir a Supervivencia y volver: allí no sale y al volver todo sigue igual
    if not mal:
        a = pg.evaluate("()=>{closePanel();return %s}" % CU); pg.evaluate("()=>{localStorage['thebound.sv300']='1';gmSwitch('sv',{seed:7})}"); pg.wait_for_timeout(1500); pg.wait_for_function('typeof G!=="undefined"&&G.P&&G.P.S&&G.map&&!titleMode', timeout=20000); pg.wait_for_timeout(500); sv = pg.evaluate("()=>{const r=[svOn(),rpDo(),G.P.lv];try{openPanel('char')}catch(e){};r.push(document.querySelectorAll('[data-rp]').length);closePanel();return r}")
        pg.evaluate("()=>gmSwitch('normal')"); pg.wait_for_timeout(1500); pg.wait_for_function('typeof G!=="undefined"&&G.P&&G.P.S&&G.map&&!titleMode', timeout=20000); pg.wait_for_timeout(500); v = pg.evaluate('svOn()'); c = pg.evaluate(CU); print('Supervivencia', sv, 'vuelta', not v)
        if sv[0] is not True or sv[1] or sv[3] or v or not c['bien'] or c['a'] != a['a'] or c['p'] != a['p']: mal.append(['modo', sv, v, a, c])
    if er: mal.append(er)
    print(n, 'acciones,', res, 'veces restablecido, nivel', pg.evaluate('G.P.lv')); b.close()
print('MAL: ' + json.dumps(mal, ensure_ascii=False)[:1500] if mal else 'TODO OK'); sys.exit(bool(mal))
