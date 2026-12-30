"""8.84 (APK): «Dónde salen» en el teléfono del Transmutador y en el escáner del dial.
python3 tests/donde884.py file://$PWD/dist/test.html"""
import sys; from playwright.sync_api import sync_playwright
U=sys.argv[1]; mal=[]
def ok(n,v,d=''):
    print(('ok  ' if v else 'MAL ')+n,d if not v else '',flush=True); v or mal.append(n)
with sync_playwright() as p:
    b=p.chromium.launch(executable_path='/opt/pw-browsers/chromium'); pg=b.new_page(viewport={'width':915,'height':412}); er=[]
    pg.on('pageerror',lambda e:er.append(str(e)[:200])); pg.on('console',lambda m:er.append(m.text[:300]) if m.type=='error' and 'net::' not in m.text and 'load resource' not in m.text else None)
    w=pg.wait_for_timeout; q=pg.evaluate
    pg.goto(U); w(2300); pg.click('#tNew'); w(300); pg.locator('[data-c="transmutador"]').click(); pg.fill('#ccName','Ana'); pg.click('#ccGo'); w(1300)
    q("()=>{closeModal();BOT97.cap=0;bot97Tick=()=>{};G.P.tmIni=0;G.P.lv=300;calcStats(G.P);G.P.hp=G.P.S.maxhp;G.time=720;setMap(bwDe(BWM),896,2010,'up');G.P.inside=BWM}"); w(600)
    r=q("()=>Object.keys(OPE).filter(k=>!dsLista().some(o=>o.id===k&&o.w.t))"); ok('todos los enemigos de Bellwood tienen sitio y texto',not r,r)
    r=q("()=>dsLista().filter(({w})=>{const M=bwDe(w.m);return !(w.loc[0]>0&&w.loc[0]<M.w&&w.loc[1]>0&&w.loc[1]<M.h)}).map(o=>o.id)"); ok('los puntos caen dentro de su mapa',not r,r)
    q("()=>telAbre('')"); w(300); ok('la app está en el teléfono',pg.locator('[data-ap=donde]').count()==1); pg.click('[data-ap=donde]'); w(900)
    ok('se elige solo uno de tu nivel',q("()=>Math.abs(dsDif(opeEnt(DS.sel)))<=10"),q("()=>DS.sel"))
    r=q("()=>{const m=[];for(const o of dsLista()){document.querySelector(`.ds-li [data-k=${o.id}]`).click();const M=document.querySelector('.ds-m'),b=M.querySelector('button.on'),i=M.querySelector('img');if(DS.sel!==o.id||!b||!b.dataset.g.split(' ').includes(o.id)||b.querySelector('canvas').dataset.k!==o.id||i.getAttribute('src')!==DS_MAP[o.w.m]||!document.querySelector('.ds-f h3').textContent)m.push(o.id)}return m}"); ok('cada uno se marca en su mapa',not r,r)
    q("()=>document.querySelector('.ds-li [data-k=bw_mantis]').click()"); w(700); n=q("()=>{const L=[];for(let i=0;i<5;i++){document.querySelector('.ds-m button.on').click();L.push(DS.sel)}return new Set(L).size}"); ok('tocar el punto del circo pasa por los cinco',n==5,n)
    pg.click('.ds [data-f="1"]'); w(300); ok('«Para mi nivel» filtra',q("()=>{const L=[...document.querySelectorAll('.ds-li button')];return L.length>0&&L.length<dsLista().length&&L.every(b=>dsApto(opeEnt(b.dataset.k)))}"))
    pg.click('.ds [data-f="0"]')
    for k in ['encapuchado','aracno','cristal','voltios','chatarra']:
        q("k=>{G.P.wp=null;telAbre('donde');document.querySelector(`.ds-li [data-k=bw_${k}]`).click();document.querySelector('.ds-ir').click()}",k); ok(k+': «Llévame» pone la flecha en su sitio',q("k=>{const W=G.P.wp,J=E5_J['bw_'+k];return !TEL.on&&!!W&&Math.hypot(W.x-J.x,W.y-J.y)<25}",k),q("()=>G.P.wp&&[G.P.wp.x,G.P.wp.y]"))
    q("()=>{scnAbre('jefes')}"); w(500); pg.click('[data-ds]'); w(500); ok('el escáner tiene la pestaña Mapa',pg.locator('.scn .ds').count()==1); q("()=>document.querySelector('.scn .ds-li [data-k=bw_melena]').click()"); pg.click('.scn .ds-ot'); w(300)
    ok('y vuelve a su ficha',q("()=>!document.querySelector('.scn .ds')&&SCN.sel.id==='bw_melena'")); pg.click('[data-dsv]'); w(300); ok('de la ficha al mapa',q("()=>!!document.querySelector('.scn .ds')&&DS.sel==='bw_melena'")); pg.click('.scn .ds-t button'); pg.click('.scn-x')
    q("()=>{tmPickOpen(false);telAbre('omni');opIr('@bw_aracno',1)}"); w(400); ok('la Omnipedia cerrada tiene «Llévame» y mapa',q("()=>!!document.querySelector('.op-ar [data-sigue]')&&[...document.querySelectorAll('.op-ar .op-bt')].length>1"))
    for lv in (1,700):
        r=q("lv=>{G.P.lv=lv;const m=[];for(const k of Object.keys(OPE)){opIr('@'+k,1);const A=document.querySelector('.op-ar');if(!A.querySelector('.ds-mini i')||!A.querySelector('.ds-ps li')||!A.querySelector('[data-sigue]')||A.querySelector('h2').textContent!==opeEnt(k).d.n)m.push(k)}return m}",lv); ok(f'nivel {lv}: cada artículo de la Omnipedia dice cómo llegar',not r,r)
    r=q("()=>{const o={};for(const [n,m] of [['mundo','world'],['ciudad',BWM],['pantano',BVP]]){const M=m==='world'?G.maps.world:bwDe(m);setMap(M,M.w*8,M.h*8,'up');o[n]=dsPasos('bw_medusa',scnDonde(opeEnt('bw_medusa')))}return o}"); ok('los pasos dependen de dónde estás',[len(r[k]) for k in ('mundo','ciudad','pantano')]==[4,3,3],r); print(r)
    ok('sin errores',not er,er[:4]); b.close()
print('RESULTADO:','todo bien' if not mal else mal); sys.exit(bool(mal))
