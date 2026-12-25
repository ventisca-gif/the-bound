# Dos jugadores en grupo por el protocolo del multijugador local (el online usa la misma presencia): mismos enemigos, aspecto, jefe, vida, ataques y muerte.
# python3 tests/grupo_sincro.py file://$PWD/dist/test.html [carpeta de capturas]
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
    # a) enemigos normales con dos aspectos
    pg[0].evaluate("()=>{const P=G.P; for(let i=0;i<8;i++){const m=spawnMob(['golem','golem_rojo','lobo_nocturno','golemcristal'][i%4],60,P.x+(i%4-1.5)*50,P.y+(i<4?-60:60),P.L,null,false); m.map=P.map; m.state='dormido'; m.home={x:m.x,y:m.y}; if(!G.ents.includes(m))G.ents.push(m)}}"); puente(1500)
    J = "()=>Object.fromEntries(G.ents.filter(m=>m.type==='mob'&&!m.boss&&m.nid).map(m=>[m.nid,[m.mid,m.atlas.px3?2:1,Math.round(m.x),Math.round(m.y)]]))"
    A, B = [q.evaluate(J) for q in pg]; ok('8 enemigos en los dos', len(A) == len(B) == 8, (len(A), len(B))); ok('mismo aspecto', all(k in B and A[k][:2] == B[k][:2] for k in A), [v[1] for v in A.values()]); ok('misma posición', all(k in B and abs(A[k][2] - B[k][2]) + abs(A[k][3] - B[k][3]) < 30 for k in A))
    for q in pg: q.evaluate("()=>{for(const e of G.ents)if(e.type==='mob')e.remove=true}")
    puente(500)
    # b) jefe: cada uno tiene el suyo en un sitio distinto
    for k in ('golemhielo', 'reyslime'):
        for i in (0, 1): pg[i].evaluate("([k,i])=>{const P=G.P; window.MV=[]; const m=spawnMob(k,60,P.x+(i?-90:80),P.y-(i?40:-20),P.L,null,true); m.map=P.map; m.state='idle'; m.maxhp=m.hp=1e6; if(!G.ents.includes(m))G.ents.push(m); window.M=m; if(!window.HK){window.HK=1; const b=bossMove; bossMove=function(m,mv){MV.push(mv);return b.apply(this,arguments)}} if(!i)m.state='chase'}", [k, i])
        puente(2500); pg[0].evaluate("()=>{M.hp=M.maxhp*.62}"); puente(5500)
        a, c = [q.evaluate("[Math.round(M.x),Math.round(M.y),Math.round(M.hp/M.maxhp*100),M.state,M.atlas.px3?2:1,MV,M.jfN,M.mech||0]") for q in pg]
        ok(k + ': los dos pelean', a[3] == c[3] == 'fight', (a[3], c[3])); ok(k + ': misma vida', abs(a[2] - c[2]) <= 2, (a[2], c[2])); ok(k + ': mismo aspecto', a[4] == c[4], a[4]); ok(k + ': mismo sitio', abs(a[0] - c[0]) + abs(a[1] - c[1]) < 70, (a[:2], c[:2])); ok(k + ': mismos ataques', abs((a[6] or 0) - (c[6] or 0)) <= 1 and (a[5][:len(c[5])] == c[5] or a[5][-2:] == c[5][-2:]), (a[5], c[5])); ok(k + ': misma mecánica', min(abs(a[7] - c[7]), 7 - abs(a[7] - c[7])) < 1.2, (round(a[7], 1), round(c[7], 1)))
        v0 = pg[0].evaluate('M.hp/M.maxhp'); d = pg[1].evaluate('()=>{const h=M.hp; for(let i=0;i<9&&M.hp>M.maxhp*.3;i++)hitMob(M,1e5,{}); return (h-M.hp)/M.maxhp}'); puente(2600); a, c = [q.evaluate("M.hp/M.maxhp") for q in pg]; ok(k + ': el golpe del amigo le baja la vida', d > .001 and v0 - a > d * .7 and abs(a - c) < .03, (round(v0, 3), round(d, 3), round(a, 3), round(c, 3)))
        if out: [q.screenshot(path=f'{out}/sincro_{k}_{i}.png') for i, q in enumerate(pg)]
        pg[1].evaluate("()=>{M.hp=1;M.predT=G.t+9}"); pg[0].evaluate("()=>{M.hp=M.maxhp*.1}"); pg[1].evaluate("()=>killMob(M)"); puente(1500); ok(k + ': cae para los dos', all(q.evaluate("!!(M.dying||M.remove)") for q in pg))
    ok('sin errores', not er, er[:4]); b.close()
print('MAL:' if mal else 'TODO OK', mal)
