"""Nombre del top (8.35): python3 tests/nombre_top.py file://$PWD/dist/test.html [captura.png]
Con un servidor simulado: un correo nunca se enseña ni se manda, elegir nombre no duplica la fila ni toca cuenta, contraseña, partidas o nube."""
import json, sys
from playwright.sync_api import sync_playwright
MAIL = 'prueba.larga77@gmail.com'
JS = r"""async (MAIL)=>{ const o={},ok=(k,v)=>{o[k]=!!v}; const DB={top:{},lk:{}}, puts=[];
 window.fetch=async(u,q={})=>{u=String(u);const m=u.match(/\/(top|lk)(?:\/([^.?]+))?\.json/);if(!m)throw new Error('sin red');const id=m[2]&&decodeURIComponent(m[2]);let r=null;
   if(q.method==='PUT'){DB[m[1]][id]=Object.assign({},DB[m[1]][id],JSON.parse(q.body));puts.push([m[1],id,JSON.parse(q.body).n]);r={}}else r=id?DB[m[1]][id]||null:DB[m[1]];return{ok:true,json:async()=>JSON.parse(JSON.stringify(r))}};
 const N=MAIL.slice(0,20),L=accList(),id=accId(N),h=accHash('clave1','sal9');L[id]={n:N,h,s:'sal9',at:1};accSave(L);
 accSetSlots(N,[JSON.stringify({name:'Mari',cls:'invocador',lv:6,playT:4400})]);storage.set(hrsKey(N),'4440');const antes=JSON.stringify([accSlots(N),storage.get('thebound.nube.'+id)]);
 // fila vieja con el correo, como la subió la versión anterior
 accLogin(N);const clave=topKey(hrsCurrent());DB.top[clave]={n:N,h:74,lv:6,c:'invocador',t:1};DB.top['a:otra_cuenta:zz1']={n:'otra.persona@hotmai',h:90,lv:9,c:'mago',t:1};DB.top['a:bien:zz2']={n:'Andre@Rey',h:80,lv:9,c:'mago',t:1};
 const w=()=>new Promise(r=>setTimeout(r,350)); hrsOpenTop();await w();hrsTopRefresh();
 const lis=()=>[...document.querySelectorAll('#hrsTop ol li')].map(l=>l.textContent), txt=()=>document.querySelector('#hrsTop').textContent;
 ok('no sale el correo',!/gmail|hotmai|@g|@h/.test(txt()));ok('nombre propio sin tocar',txt().includes('Andre@Rey'));ok('tú una sola vez',document.querySelectorAll('#hrsTop li.me').length===1);const n1=lis().length;o.auto=nmtName(N);
 document.getElementById('nmtEd').onclick();const inp=document.getElementById('nmtIn');inp.value='yo@gmail.com';document.getElementById('nmtOk').onclick();ok('no deja poner correo',document.getElementById('nmtMsg').textContent&&!accList()[id].tn);
 inp.value='Marian';hrsTopRefresh();ok('no borra lo escrito',document.getElementById('nmtIn')&&document.getElementById('nmtIn').value==='Marian');document.getElementById('nmtOk').onclick();await w();
 ok('sale el nombre nuevo',lis().some(t=>t.includes('Marian')));ok('misma cantidad de filas',lis().length===n1);ok('una sola fila en el servidor',Object.keys(DB.top).length===3&&DB.top[clave].n==='Marian');ok('horas intactas',DB.top[clave].h>=74);ok('moda igual',!DB.lk[clave]||DB.lk[clave].n==='Marian');
 ok('nunca se manda el correo',puts.length>0&&puts.every(p=>!/@/.test(p[2])));
 // la misma lista vista por el otro reparto (online): no se añade otra
 hrsMerge([[hrsCurrent(),N,80,6,'invocador',0]]);hrsMerge([['w:'+clave,N,80,6,'invocador',0]]);hrsList()['w:'+clave]={n:N,h:4800,lv:6,c:'invocador',t:1};hrsTopRefresh();ok('no se duplica por el online',lis().length===n1&&document.querySelectorAll('#hrsTop li.me').length===1);
 ok('partidas y nube iguales',JSON.stringify([accSlots(N),storage.get('thebound.nube.'+id)])===antes);ok('cuenta y clave iguales',accList()[id].n===N&&accList()[id].h===h&&ACC===N);
 closeModal();accLogin('');accUI='login';refreshTitle();document.getElementById('accN').value=N;document.getElementById('accP').value='clave1';document.getElementById('accGo').onclick();ok('entra igual',ACC===N);
 accLogin('');accUI='new';refreshTitle();document.getElementById('accN').value='otra@gmail.com';document.getElementById('accP').value=document.getElementById('accP2').value='abcd';document.getElementById('accGo').onclick();ok('cuenta nueva sin correo',!accList()[accId('otra@gmail.com')]);
 document.getElementById('accN').value='Mirlo';document.getElementById('accGo').onclick();ok('cuenta nueva normal',!!accList()[accId('Mirlo')]);
 o.falsos=['m@rio','Andre@Rey','venti','x@y','Lu@Live'].filter(nmtMail);ok('sin falsos avisos',!o.falsos.length);ok('correos cortados',['marcelina777777@','marcelina7777@gm','a.b.cdefg12@outlook.','pepe@correo.es','a@gmail.com'].every(nmtMail));
 accLogin(N);hrsOpenTop();return o }"""
if __name__ == '__main__':
    with sync_playwright() as p:
        b = p.chromium.launch(executable_path='/opt/pw-browsers/chromium'); pg = b.new_page(viewport={'width': 1000, 'height': 450}, device_scale_factor=2); E = []; pg.on('pageerror', lambda e: E.append(str(e)[:200])); pg.on('console', lambda m: 'hook' in m.text and E.append(m.text[:200]))
        pg.goto(sys.argv[1]); pg.wait_for_timeout(2500); r = pg.evaluate(JS, MAIL); pg.wait_for_timeout(900)
        if len(sys.argv) > 2: pg.screenshot(path=sys.argv[2])
        b.close(); mal = [k for k, v in r.items() if v is False]; print(json.dumps(r, ensure_ascii=False)); print('errores', E); print('TODO OK' if not mal and not E else 'FALLO ' + str(mal))
