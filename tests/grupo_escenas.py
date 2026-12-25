# Escenas de los jefes en grupo: dos jugadores ven la misma, a la vez, con una sola respuesta y saltando por votos.
import sys, json; from playwright.sync_api import sync_playwright
url = sys.argv[1]; out = sys.argv[2] if len(sys.argv) > 2 else None; mal = []
def ok(n, c, x=''): print(('OK  ' if c else 'MAL ') + n, x); c or mal.append(n)
with sync_playwright() as p:
    b = p.chromium.launch(executable_path='/opt/pw-browsers/chromium', args=['--disable-renderer-backgrounding', '--disable-background-timer-throttling', '--disable-backgrounding-occluded-windows']); er = []; pg = []
    for i in (0, 1):
        q = b.new_context(viewport={'width': 760, 'height': 420}).new_page(); q.on('pageerror', lambda e: er.append(str(e)[:200])); q.on('console', lambda m: er.append(m.text[:200]) if m.type in ('error', 'warning') and 'net::' not in m.text and 'irebase' not in m.text and 'Canvas2D' not in m.text else None)
        pg.append(q); q.goto(url); q.evaluate("localStorage['thebound.aq']='0'"); q.wait_for_timeout(1800); q.click('#tNew'); q.wait_for_timeout(300); q.fill('#ccName', 'Ana' if i == 0 else 'Beto'); q.click('#ccGo'); q.wait_for_timeout(1800)
        q.evaluate("()=>{try{closeModal();closeDialog()}catch(e){} const P=G.P; P.lv=60;calcStats(P);P.hp=P.S.maxhp; window.COLA=[]; hurtPlayer=()=>0; G.world.camps.length=0; G.world.bosses.length=0; G.ents=G.ents.filter(e=>e.type!=='mob'); const W=G.world; let q=null; for(let y=100;y<W.h-12&&!q;y+=3)for(let x=30;x<W.w-14&&!q;x+=3){let b=0; for(let j=-4;j<=4&&!b;j++)for(let i=-6;i<=6&&!b;i++)if(blockedFor(W,x+i,y+j,W.lvl[W.I(x,y)])||(W.flags[W.I(x+i,y+j)]&4))b=1; if(!b)q=[x,y];} setMap(W,q[0]*16,q[1]*16,'down'); window.SITIO=q}")
    for i in (0, 1): pg[i].evaluate("h=>{RTC.role=h?'host':'guest'; const L={open:true,ids:new Set(),pc:{}}; RTC.links.push(L); const dc={send:s=>COLA.push(s)}; bindDc(L,dc); window.DC=dc; dc.onopen()}", i == 0)
    def puente(ms):
        for _ in range(max(1, ms // 60)):
            for i in (0, 1):
                c = pg[i].evaluate("COLA.splice(0)")
                if c: pg[1 - i].evaluate("c=>{for(const s of c)DC.onmessage({data:s})}", c[-3:])
            pg[0].wait_for_timeout(40)
    puente(1500); print('sitio',pg[0].evaluate('SITIO')); ids = [q.evaluate("[PARTY.id,NET.myId,G.remote.size]") for q in pg]; ok('mismo grupo', ids[0][0] == ids[1][0] == ids[0][1], ids)
    ST = "[XCN.on, ESG.sid, XCN.el?XCN.el.querySelector('.xctx').textContent.slice(0,30):'', XCN.el?XCN.el.querySelector('.xcn').textContent:'', XCN.el?XCN.el.querySelector('.xcskip').textContent:'', !!document.querySelector('.xcop'), M.state]"
    for q in pg: q.evaluate("()=>{storage.set('thebound.escj','2'); window.TXG=[]; hookAfter('xcStart',(r,s)=>{if(s.say!==undefined&&s.tx)TXG.push(s.tx.slice(0,40))})}")
    def nace(k, quien, dos=0):
        for i in (0, 1): pg[i].evaluate("([k,c])=>{const P=G.P; for(const e of G.ents)if(e.type==='mob')e.remove=true; TXG=[]; ESG.fin={}; for(const r of G.remote.values())r.jkN=undefined; const m=spawnMob(k,60,SITIO[0]*16+80,SITIO[1]*16,P.L,null,true); m.map=P.map; m.aggroR=-99; m.maxhp=m.hp=1e6; if(!G.ents.includes(m))G.ents.push(m); window.M=m; if(c)m.state='chase'}", [k, dos or i == quien])
    for n, (k, quien, dos) in enumerate([('desatado', 1, 0), ('reyslime', 0, 1)]):
        nace(k, quien, dos); puente(3500); a, c = [q.evaluate(ST) for q in pg]; ok(f'{k}: los dos en la misma escena', a[0] and c[0] and a[1] == c[1] and a[1] != '', (a, c))
        if out: [q.screenshot(path=f'{out}/escg_{k}_{i}.png') for i, q in enumerate(pg)]
        res = 0
        for t in range(60):
            puente(700); st = [q.evaluate(ST) for q in pg]
            for i in (0, 1):
                if st[i][5] and not res:
                    res = 1; ok(k + ': contesta solo quien la empezó', not st[1 - i][5], (i, st[1 - i][2:4])); 
                    if out: [q.screenshot(path=f'{out}/escg_{k}_r{z}.png') for z, q in enumerate(pg)]
                    pg[i].click('.xcop button:nth-child(2)')
            if not any(x[0] for x in st): break
        puente(1200); T = [q.evaluate('TXG') for q in pg]; ok(k + ': mismas frases', T[0] == T[1] and len(T[0]) > 2, (len(T[0]), len(T[1]))); T[0] != T[1] and print(T); st = [q.evaluate(ST) for q in pg]; ok(k + ': termina en los dos y pelean', not st[0][0] and not st[1][0] and st[0][6] == st[1][6] == 'fight', (st[0][6], st[1][6]))
    # saltar por votos
    nace('desatado', 0); puente(3500); v = [q.evaluate('[escIn().length, Math.max(...[...G.remote.values()].map(r => performance.now() - r.esT))]') for q in pg]; ok('en plena escena siguen viéndose', all(x[0] == 1 and x[1] < 2500 for x in v), v); pg[1].click('#xmCine .xcskip'); puente(700); a, c = [q.evaluate(ST) for q in pg]; ok('un voto no la quita', a[0] and c[0], (a[4], c[4])); pg[0].click('#xmCine .xcskip'); puente(1200); a, c = [q.evaluate(ST) for q in pg]; ok('dos votos la quitan', not a[0] and not c[0])
    # quien llega tarde no la ve
    pg[1].evaluate("()=>{M.escD=0; M.state='chase'}"); puente(1200); ok('llegar tarde: directo a pelear', not pg[1].evaluate('XCN.on'))
    ok('sin errores', not er, er[:4]); b.close()
print('MAL:' if mal else 'TODO OK', mal)
