"""8.89 (APK): la tienda de té de Tokmar en la ciudad de abajo. python3 tests/tienda889.py file://$PWD/dist/test.html [carpeta de capturas]"""
import sys; from playwright.sync_api import sync_playwright
U=sys.argv[1]; S=sys.argv[2] if len(sys.argv)>2 else ''; mal=[]
def ok(n,v,d=''):
    print(('ok  ' if v else 'MAL ')+n,d if not v else '',flush=True); v or mal.append(n)
with sync_playwright() as p:
    b=p.chromium.launch(executable_path='/opt/pw-browsers/chromium'); pg=b.new_page(viewport={'width':915,'height':412},device_scale_factor=2 if S else 1); er=[]
    pg.on('pageerror',lambda e:er.append(str(e)[:300])); pg.on('console',lambda m:er.append(m.text[:300]) if m.type=='error' and 'net::' not in m.text and 'load resource' not in m.text else None)
    w=pg.wait_for_timeout; q=pg.evaluate; foto=lambda n: S and pg.screenshot(path=f'{S}/{n}.png')
    pg.goto(U); w(2300); pg.click('#tNew'); w(300); pg.locator('[data-c="transmutador"]').click(); pg.fill('#ccName','Ana'); pg.click('#ccGo'); w(1300)
    q("()=>{closeModal();BOT97.cap=0;bot97Tick=()=>{};G.P.tmIni=0;G.P.lv=300;calcStats(G.P);G.P.hp=G.P.S.maxhp;G.time=720;G.P.ifr=1e9;G.P.gold=50000}")
    q("()=>{window.anda=(M,x,y)=>{const V=new Uint8Array(M.w*M.h),c=[[x>>4,y>>4]];V[(y>>4)*M.w+(x>>4)]=1;while(c.length){const [a,b]=c.pop();for(const [i,j] of [[1,0],[-1,0],[0,1],[0,-1]]){const X=a+i,Y=b+j;if(X>=0&&Y>=0&&X<M.w&&Y<M.h&&h6Libre(M,X,Y)&&!V[Y*M.w+X]){V[Y*M.w+X]=1;c.push([X,Y])}}}return (X,Y)=>!!V[(Y>>4)*M.w+(X>>4)]}}")
    q("()=>{ucCarga();const M=ucMake();G.P.inside=UCM;setMap(M,327,372,'up')}"); w(1500); foto('fuera')
    ok('se llega andando desde la plaza',q("()=>{const f=anda(G.map,768,400);return f(327,356)}")); q("()=>{G.P.y=356}"); w(120)
    l=q("()=>{const t=interactTarget();return t&&t.label}"); ok('la puerta se ofrece',l and 'Tokmar' in l,l); q("()=>doInteract()"); w(1700); ok('se entra',q("()=>G.map.id")=='bw_te',q("()=>G.map.id")); foto('dentro_entrada')
    ok('Tokmar está en su sitio',q("()=>{const e=utTok();return !!e&&!!TMJ.tokmar.bm}"))
    r=q("()=>{const f=anda(G.map,G.P.x,G.P.y),m=[];for(const o of UCO[UTM]){let v=0;for(let x=-32;x<=32;x+=8)for(let y=-32;y<=32;y+=8)if(Math.hypot(x,y)<o.r&&f(o.x+x,o.y+y))v=1;if(!v)m.push(o.l())}return m}"); ok('todo se alcanza',not r,r)
    q("()=>{G.P.x=272;G.P.y=236;G.P.dir='up'}"); w(700); q("()=>doInteract()"); w(700); foto('dentro_hablar'); t=q("()=>document.body.innerText"); ok('vende cinco tés y la taza gratis',all(k in t for k in ('Té rojo','Té azul','Té dorado','Té verde','Té de la casa','gratis')))
    ok('Tokmar se dibuja nítido, con su hoja',q("()=>{let n=0;const o=ctx.drawImage,F=()=>[...TMJ.tokmar.fr.values()];ctx.drawImage=function(i,...a){if(F().includes(i))n++;return o.call(this,i,...a)};utHace('sirve',2);render();delete ctx.drawImage;return n>0}"))
    q("()=>{const B=[...document.querySelectorAll('#dialog button,#dlg button,button')].find(b=>/taza de hoy/.test(b.textContent));window.n0=countItem('bw_utcasa');B.click()}"); w(300); ok('la taza gratis, una al día',q("()=>countItem('bw_utcasa')===n0+1&&ucD().te===ajHoy()")); w(300); foto('sirve')
    q("()=>closeDialog()"); w(200)
    r=q("()=>{const P=G.P,a0=P.S.atk,d0=P.S.def;for(const k of ['bw_utbrasa','bw_utluna','bw_utoro'])giveItem(k,1);const u=k=>useItem(P.inv.findIndex(s=>s&&s.id===k));u('bw_utbrasa');const a=P.S.atk/a0;u('bw_utluna');return [a,P.S.atk/a0,P.S.def/d0,P.buffs.filter(b=>UT_TE.includes(b.id)).length]}"); ok('los tés suben y solo cuenta uno',r[0]>1.05 and abs(r[1]-1)<.01 and r[2]>1.05 and r[3]==1,r)
    q("()=>{const P=G.P;P.hp=5;P.x=107;P.y=384}"); w(80); q("()=>UCO[UTM][1].f()"); ok('la mesita cura',q("()=>G.P.hp===G.P.S.maxhp")); foto('mesa')
    q("()=>{G.P.x=272;G.P.y=240;G.P.anim='atk'}"); q("()=>{window.iv=setInterval(()=>{G.P.anim='atk'},10)}"); w(900); foto('susto'); ok('se asusta si peleas dentro',q("()=>{clearInterval(iv);G.P.anim='idle';return utTok()._sus>0}"))
    w(1500); q("()=>exitInterior()"); w(1500); ok('al salir vuelves a la puerta',q("()=>G.map.id==='bw_abajo'&&Math.hypot(G.P.x-327,G.P.y-356)<20"),q("()=>[G.map.id,G.P.x,G.P.y]"))
    ok('sale en el mapa',q("()=>otherPOI(G.map).some(o=>/Tokmar/.test(o.t))")); q("()=>{telAbre('omni');opIr('#te',1)}"); w(400); ok('Omnipedia con cómo llegar',q("()=>/pancarta/.test(document.querySelector('.op-ar').textContent)&&!!document.querySelector('.op-ar .uc-mi')")); foto('omni'); q("()=>{G.P.x=900;G.P.y=520;document.querySelector('.op-ar [data-uc]').click()}"); ok('«Llévame» va a la tienda',q("()=>G.P.wp&&G.P.wp.m===UCM&&JSON.stringify(G.P.wp).includes('Tokmar')"),q("()=>JSON.stringify(G.P.wp)"))
    ok('los dibujos de los tés',q("()=>UT_TE.every(k=>ITEMS[k]&&comiCanvas(ITEMS[k].icon[1]))")); ok('sin errores',not er,er[:4]); b.close()
print('RESULTADO:','todo bien' if not mal else mal); sys.exit(bool(mal))
