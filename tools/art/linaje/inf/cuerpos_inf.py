"""Muestra del SSJ infinito, paso 1 (cuerpo NORMAL, el del motor):  python3 cuerpos_inf.py <página del juego> <carpeta>   Paso 2: inf.py"""
import json,base64,sys,os; from playwright.sync_api import sync_playwright
S=os.path.join(sys.argv[2],'')
with sync_playwright() as p:
    b=p.chromium.launch(executable_path='/opt/pw-browsers/chromium'); pg=b.new_page(); pg.goto('file://'+os.path.abspath(sys.argv[1])); pg.wait_for_timeout(2300); pg.click('#tNew'); pg.fill('#ccName','Ana'); pg.click('#ccGo'); pg.wait_for_timeout(1500)
    r=pg.evaluate("""()=>{const FA=P5(['#0a1434','#16265c','#24409a','#3f66c8','#86a6f0']),BL=P5(['#5c6c86','#9fb2c8','#dbe5ee','#f6fafc','#ffffff']),BO=P5(['#06080c','#12161a','#232a2c','#3a4446','#64706e']);EYEC.lnv_blanco='#dfe6f0';
     fitKind('body','lnv_inf',(p,A,s)=>{const {tx0,tw,torsoTop:ty,th,cx,side,up,fem}=A,R=tx0+tw-1,sk=A.sk;for(let y=ty;y<ty+th;y++)for(let x=tx0;x<=R;x++){const j=y-ty;let c=sk[x===tx0?3:x>=R-1?1:2];if(fem&&j>=1&&j<=4)c=FA[j===1?4:j===4?1:x===tx0?3:x>=R-1?1:(!side&&!up&&j===2&&Math.abs(x-cx+.5)>1&&Math.abs(x-cx+.5)<3)?3:2];if(j>=th-3)c=FA[j===th-3?3:j===th-2?2:1];p.set(x,y,c)}
       if(!fem&&!up&&!side){for(const q of [-1,1]){p.set(cx+(q<0?-2:1),ty+3,sk[1]);p.set(cx+(q<0?-3:2),ty+3,sk[1])}p.set(cx-1,ty+2,sk[1]);p.set(cx,ty+2,sk[1]);p.set(cx-1,ty+5,sk[1]);p.set(cx,ty+5,sk[1])}},{skin:true});
     const out=[];for(const g of ['m','f']){const s={cls:'guerrero',app:normApp({g,skin:1,hair:'negro',hs:0,eyes:'turquesa',bt:0}),gear:{},cos:{},key:'inf'+g};
      for(const dir of ['down','left','up'])for(const [an,n] of [['idle',2],['walk',4]])for(let f=0;f<n;f++){const L=lnvLook(s,6,g,0,0);const k=L.skin;L.top={k:'lnv_inf',m:[k[0],k[0],k[1],k[2],k[3]]};L.bot={k:'baggy',m:BL};L.feet={k:'boots',m:BO};L.eyes='lnv_blanco';const r=lnvPinta(L,6,0,dir,an,f);out.push({n:g+'_inf_'+dir+'_'+an+f,png:r.c.toDataURL()})}}return out}""")
    for o in r: open(S+o['n']+'.png','wb').write(base64.b64decode(o['png'].split(',')[1]))
    print(len(r)); b.close()
