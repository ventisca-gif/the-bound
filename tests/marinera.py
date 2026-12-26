"""Traje de colegiala marinera (8.41): python3 tests/marinera.py file://$PWD/dist/test.html [captura.png]   (sirve también con dist/play_test.html)
Se compra con cascabeles en las dos tiendas del Polo Norte, una vez, solo cuerpo de mujer; se dibuja en todas las estructuras y animaciones."""
import json, sys
from playwright.sync_api import sync_playwright
JS = r"""async()=>{const o={},P=G.P,ok=(k,v)=>{o[k]=!!v},n=()=>countItem('xm_cascabel');closeModal();takeItem('xm_cascabel',n());
 const caro=()=>Math.max(...[...document.querySelectorAll('#modal button b')].map(b=>+b.textContent.replace(/[^0-9]/g,'')));
 for(const [k,f] of [['santa',xmSantaShop],['noel',xmShop]]){f();const b=document.querySelector('.marb');ok(k+': sale arriba',b&&!b.previousElementSibling?.matches('button'));ok(k+': es lo más caro',caro()===MAR.precio);ok(k+': una sola fila',document.querySelectorAll('.marb').length===1);b.click();ok(k+': vista previa',document.querySelector('#marCv').getContext('2d').getImageData(0,0,288,96).data.some(v=>v));ok(k+': sin cascabeles no se compra',document.querySelector('#marBuy').disabled);document.querySelector('#marBack').click();ok(k+': vuelve',document.querySelector('.marb'))}
 {const v=new Set();for(const hs of [1,2,6]){P.app.hs=hs;marOpen(xmSantaShop);v.add(document.querySelector('#marCv').toDataURL())}ok('la vista previa usa tu peinado',v.size===3)}
 P.app.g='m';giveItem('xm_cascabel',1300,true);xmSantaShop();document.querySelector('.marb').click();ok('hombre: no se vende',document.querySelector('#marBuy').disabled);
 P.app.g='f';xmSantaShop();document.querySelector('.marb').click();document.querySelector('#marBuy').click();ok('comprado',n()===100&&countItem(MAR.id)===1);ok('no se compra dos veces',document.querySelector('#marBuy').disabled);closeModal();
 ok('no sale en regalos al azar',!XM_UNI.includes(MAR.id)&&!xmCarShop().some(r=>r[0]===MAR.id));
 const ix=()=>P.inv.findIndex(s=>s&&s.id===MAR.id);P.app.g='m';useItem(ix());ok('hombre: no se gasta',ix()>=0);P.app.g='f';useItem(ix());ok('al armario',MAR_IDS.every(c=>P.wardrobe.includes(c))&&ix()<0);
 for(const [s,c] of [['body',0],['legs',1],['feet',2]]){wdSlot=s;w28Wear(P,MAR_IDS[c])}const look=()=>heroLook(P.cls,P.app,{},P.cos,{});ok('puesto',look().top.k==='mar_top'&&look().bot.mar&&look().feet.mar);P.app.g='m';ok('hombre: no se ve',look().top.k!=='mar_top'&&!look().bot.mar);P.app.g='f';
 const mal=[],w0=console.warn;console.warn=(...a)=>mal.push(a.map(x=>x&&x.stack||x).join(' ').slice(0,200));let d=0,tz=0;
 for(let bt=0;bt<BODY_T.f.length;bt++)for(const hs of [1,79%HS_F.length]){const L=heroLook('guerrero',normApp({g:'f',bt,skin:bt%5,hair:'negro',hs,eyes:'cafe'}),{},P.cos,{}),A=buildHeroAtlas(L),N=A.img.width/A.fw,t=performance.now();for(let c=bt%3;c<N;c+=3)for(let r=0;r<4;r++){hdEnsure(A,c,r,true);d++}tz+=performance.now()-t;if(!A.hdL)mal.push('HD falla '+bt);
  const X=A.hdX.getImageData(0,0,A.hd.width,96).data;let azul=0;for(let i=0;i<X.length;i+=4)if(X[i]===35&&X[i+1]===64&&X[i+2]===160)azul++;if(azul<20)mal.push('sin falda '+bt)}
 console.warn=w0;o.cuadros=d;o.ms_cuadro=+(tz/d).toFixed(2);o.fallos=mal.slice(0,4);ok('dibujos sin fallos',!mal.length);
 saveGame(true);ok('se guarda',MAR_IDS.every(c=>JSON.parse(localStorage.getItem(slotKey(SLOT))).wardrobe.includes(c)));ok('lupa',LUPA_CIU.find(e=>e[0]==='navidad')[2]().some(t=>t.includes(MAR.n)));return o}"""
if __name__ == '__main__':
    with sync_playwright() as p:
        b = p.chromium.launch(executable_path='/opt/pw-browsers/chromium'); pg = b.new_page(viewport={'width': 1000, 'height': 450}, device_scale_factor=2); E = []; pg.on('pageerror', lambda e: E.append(str(e)[:200])); pg.on('console', lambda m: ('hook' in m.text or 'fit:' in m.text) and E.append(m.text[:300]))
        pg.add_init_script("localStorage['thebound.xmtest']='1'"); pg.goto(sys.argv[1]); pg.wait_for_timeout(2000); pg.click('#tNew'); pg.fill('#ccName', 'Ana'); pg.click('#ccGo'); pg.wait_for_timeout(2000); r = pg.evaluate(JS)
        if len(sys.argv) > 2:
            pg.evaluate("()=>{const P=G.P;closeModal();P.app.hs=5;P.app.hair='castano';P.app.skin=0;refreshLook();giveItem('xm_cascabel',1200,true);P.wardrobe=P.wardrobe.filter(c=>!MAR_IDS.includes(c));xmSantaShop()}"); pg.wait_for_timeout(900); pg.screenshot(path=sys.argv[2]); pg.evaluate("()=>document.querySelector('.marb').click()"); pg.wait_for_timeout(500); pg.screenshot(path=sys.argv[2].replace('.png', '_2.png'))
            pg.evaluate("()=>{closeModal();const P=G.P;setMap(xmMakePolo(),32*16+8,30*16,'down')}"); pg.wait_for_timeout(2500); pg.screenshot(path=sys.argv[2].replace('.png', '_3.png'))
        b.close(); mal = [k for k, v in r.items() if v is False]; print(json.dumps(r, ensure_ascii=False)); print('errores', E[:4]); print('TODO OK' if not mal and not E else 'FALLO ' + str(mal))
