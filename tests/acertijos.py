"""8.53: acertijos, Leviacoraza, ropa de robot y escáner de Bellwood. python3 tests/acertijos.py file://$PWD/dist/test.html [acertijos|jefe]"""
import sys
from playwright.sync_api import sync_playwright
url = sys.argv[1]; que = sys.argv[2] if len(sys.argv) > 2 else 'acertijos,jefe'; mal = []
def ok(n, v, d=''):
    print(('ok  ' if v else 'MAL ') + n, d, flush=True)
    if not v: mal.append(n)
with sync_playwright() as p:
    b = p.chromium.launch(executable_path='/opt/pw-browsers/chromium'); pg = b.new_page(viewport={'width': 915, 'height': 412})
    er = []; pg.on('pageerror', lambda e: er.append(str(e)[:200])); pg.on('console', lambda m: er.append(m.text[:200]) if m.type == 'error' and 'load resource' not in m.text else None)
    q = pg.evaluate; w = pg.wait_for_timeout
    pg.goto(url); w(2500); pg.click('#tNew'); pg.fill('#ccName', 'Ana'); pg.click('#ccGo'); w(1200)
    q("()=>{closeModal();const P=G.P;P.cls='transmutador';P.lv=400;P.tmIni=2;calcStats(P);P.hp=P.S.maxhp;P.ifr=1e9}")
    ir = lambda i, x, y: (q("([i,x,y])=>{G.P.inside=i;setMap(bwDe(i),x,y,'down');G.P.ifr=1e9;closeModal()}", [i, x, y]), w(700))
    if 'acertijos' in que:
        ora = lambda: q("()=>G.P.gold"); D = q("()=>Object.fromEntries(Object.entries(AJ_DEF).map(([k,d])=>[k,[d.m,d.x/2,d.y/2]]))"); usa = lambda k, i: q("([k,i])=>XACT[`aj_${k}_${i}`][2]({})", [k, i])
        def fin(k, g):
            ok('premio ' + k, q("k=>ajHecho(k)&&ajS(k).on", k) and ora() > g, ora() - g); g = ora()
            if k == 'losas': q("()=>{G.P.x=AJ_DEF.losas.x/2;G.P.y=AJ_DEF.losas.y/2}"); w(300)
            else: usa(k, 0)
            q("k=>ajPremio(k)", k); ok('no se cobra dos veces ' + k, ora() == g)
        for k in ['piedras', 'cristales', 'losas', 'totems', 'mosaico']:
            m, x, y = D[k]; ir(m, x, y + 130)
            if k != 'losas': ok('hay objetos ' + k, q("k=>G.map.objs.filter(o=>(o.xact||'').startsWith('aj_'+k)).length", k) == q("k=>AJ_DEF[k].p.length", k))
            g = ora()
            if k == 'piedras':
                usa(k, 0); w(200); q("()=>{G.P.inside='bw_valle';setMap(bwDe('bw_valle'),bwDe('bw_valle').spawn.x,bwDe('bw_valle').spawn.y,'down')}"); w(2600); ir(m, x, y + 130); q("()=>{const S=ajS('piedras');ajToca('piedras',(S.sec?S.sec[S.i]:0)+1)}"); w(200); ok('piedras: irse a medias o fallar no la traba', q("()=>!(ajS('piedras').mu>G.t+4)")); q("()=>{ajS('piedras').sec=null;ajS('piedras').mu=0}"); usa(k, 0)
                for n in (3, 4, 5):
                    pg.wait_for_function("n=>{const S=ajS('piedras');return S.sec&&S.sec.length===n&&!(S.mu>G.t)}", arg=n, timeout=9000)
                    for j in range(n): usa(k, q("()=>ajS('piedras').sec[ajS('piedras').i]"))
            if k == 'cristales':
                r = q("()=>{const S=ajS('cristales');return S.r.map((v,i)=>(v-S.v[i]+4)%4)}"); usa(k, 4); ok('cristales: a medias no paga', ora() == g)
                for i, n in enumerate(r):
                    for _ in range(n): usa(k, i)
                usa(k, 4)
            if k == 'losas':
                # se busca qué losas pisar y se pisan una a una desde fuera
                L = q("()=>{const S=ajS('losas');for(let m=0;m<512;m++){const X={v:S.v.slice()};for(let i=0;i<9;i++)if(m>>i&1)ajLosa(X,i);if(X.v.every(x=>x))return [...Array(9).keys()].filter(i=>m>>i&1)}return null}"); ok('losas: siempre tiene solución', bool(L), L)
                for i in L: q("()=>{G.P.y=AJ_DEF.losas.y/2+100}"); w(120); q("i=>{const D=AJ_DEF.losas;G.P.x=D.x/2+(i%3-1)*50;G.P.y=D.y/2+((i/3|0)-1)*34}", i); w(120)
            if k == 'totems':
                L = q("()=>{const S=ajS('totems');for(let m=0;m<256;m++){const n=[m&3,m>>2&3,m>>4&3,m>>6&3];if(S.v.every((v,i)=>(v+n[i]+n[(i+3)%4])%4===0))return n}return null}"); ok('tótems: tiene solución', bool(L), L)
                for i, n in enumerate(L):
                    for _ in range(n): usa(k, i) if not q("()=>ajS('totems').on") else None
            if k == 'mosaico':
                V = q("()=>ajS('mosaico').v"); a, c = 0, next(i for i in range(8) if V[i] != V[0]); usa(k, a); usa(k, c); w(1000); ok('mosaico: las distintas se tapan', q("()=>ajS('mosaico').ab.every(x=>!x)"))
                for v in range(4):
                    for i in range(8):
                        if V[i] == v: usa(k, i)
            w(200); fin(k, g)
        ok('premio de los cinco', q("()=>G.P.acj.todo===ajHoy()")); q("()=>saveGame(true)"); pg.reload(); w(2500); pg.locator('[data-slot]').first.click(); w(1500); ok('se guarda', q("()=>Object.keys(AJ_DEF).every(k=>ajHecho(k)&&ajS(k).on)"))
        q("()=>{const f=ajHoy();for(const k in AJ_DEF)G.P.acj[k].d='ayer';for(const k in AJ)AJ[k].dia='ayer'}"); ok('al día siguiente hay otro', q("()=>Object.keys(AJ_DEF).every(k=>!ajS(k).on)"))
    if 'jefe' in que:
        ir('bw_mar', 820, 560); w(1500); ok('aparece el jefe', q("()=>!!LV.jefe&&LV.jefe.lv===50"))
        for mv in ['lv_azote', 'lv_burbujas', 'lv_carga', 'lv_remolino', 'lv_marea']:
            q("m=>{const e=LV.jefe,P=G.P;P.x=820;P.y=650;e.x=820;e.y=725;e.state='fight';e.ia={};e.hp=e.maxhp;e.busyT=0;P.ifr=0;P.hp=P.S.maxhp;window._h=P.hp;LV_MV[m](e)}", mv); w(3400); ok('ataque ' + mv, q("()=>!G.P.dead&&!(LV.jefe.ia.act&&LV.jefe.ia.act.t>4)"), q("()=>Math.round((1-G.P.hp/G.P.S.maxhp)*100)+' % quitado a nivel 400'"))
        q("()=>{G.P.ifr=1e9}"); ir('bw_valle', *q("()=>[bwDe('bw_valle').spawn.x,bwDe('bw_valle').spawn.y]")); ok('al salir se limpia', q("()=>!LV.jefe&&!LV.bur.length&&!LV.ol.length&&!G.bossBar")); ir('bw_mar', 820, 560); w(800); ok('vuelve al entrar', q("()=>!!LV.jefe"))
        q("()=>{const m=LV.jefe;m.hp=0;killMob(m)}"); w(2500); pg.evaluate("()=>[...document.querySelectorAll('button')].filter(b=>b.textContent.trim()==='¡OK!'&&b.offsetHeight).forEach(b=>b.click())"); w(500); ok('muere y no sale enseguida', q("()=>!LV.jefe&&LV.sig>G.t+280")); q("()=>{LV.sig=G.t}"); w(900); ok('reaparece', q("()=>!!LV.jefe"))
        r = q("()=>{const P=G.P,R=Math.random,o=[];P.wardrobe=(P.wardrobe||[]).filter(c=>!RB_SET.includes(c));let n=0;const mata=()=>{const m=spawnMob('bw_droncito',20,P.x+60,P.y,0,null);m.map=G.map.id;m.hp=0;killMob(m)};let s=7;Math.random=()=>(s=(s*16807)%2147483647)/2147483647;for(let i=0;i<400&&rbFalta(P).length;i++){const a=rbFalta(P).length;mata();n++;if(rbFalta(P).length<a)o.push(n)}Math.random=R;G.ents=G.ents.filter(e=>e.mid!=='bw_droncito');return [n,o,rbFalta(P).length]}"); ok('robots sueltan las 4 piezas sin repetir', len(r[1]) == 4 and not r[2] and 20 < r[0] < 300, r)
        ir('bw_pantano', 700, 400); w(1500); q("()=>{if(tmActive(G.P))tmApply(G.P,false);SCN.t=-99;scnBarre()}"); w(2600); ok('escáner: abre la ficha de lo cercano', q("()=>!!document.querySelector('.scn-f h4')&&SCN.ids.some(i=>i[0]==='bw_amasijo')"), q("()=>document.querySelector('.scn-f h4')?.textContent"))
        pg.fill('.scn input', 'leviacoraza'); w(400); ok('escáner: busca por nombre', 'Leviacoraza' in q("()=>document.querySelector('.scn-f h4').textContent"))
        ok('escáner: ficha de todos sin fallos', q("()=>scnTodos().filter(e=>{try{return !scnFicha(e).includes('NaN')?0:1}catch(x){return 1}}).map(e=>e.id)") == []); q("()=>tmPickOpen(false)"); w(300); ok('se cierra', q("()=>!document.querySelector('.scn')||document.getElementById('tmPick').style.display==='none'"))
    ok('sin errores', not er, er[:4]); b.close()
print('MAL: ' + ', '.join(mal) if mal else 'TODO OK'); sys.exit(1 if mal else 0)
