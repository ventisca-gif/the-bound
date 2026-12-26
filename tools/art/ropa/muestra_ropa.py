# python3 muestra_ropa.py URL ropa.js salida.png "app en JS" '{"head":...}' [cuerpos] : un personaje con el motor real en HD (frente, perfil, espalda, caminata) y el traje en varias estructuras
import sys; from playwright.sync_api import sync_playwright
U,JSF,OUT,APP,COS=sys.argv[1:6]; BT=sys.argv[6] if len(sys.argv)>6 else '[0]'
J=r"""async ([APP,COS,BT])=>{ const Z=5, FW=120, FH=128, app0=eval('('+APP+')'), cos=JSON.parse(COS), c=document.createElement('canvas'), V=[['idle','down',0],['idle','left',0],['idle','right',0],['idle','up',0],['walk','down',1],['walk','left',1],['walk','up',1]]; c.width=FW*7*2; c.height=FH*BT.length*2; const x=c.getContext('2d'); x.fillStyle='#6e8c50'; x.fillRect(0,0,c.width,c.height); x.imageSmoothingEnabled=false; HDS=2;
 for(let r=0;r<BT.length;r++){ const L=heroLook('guerrero',{...app0,...BT[r]},{},cos,{}); L.weapon=window.ARMA||{k:'axe',tier:3}; if(L.cape&&!cos.back)L.cape=null; if(L.back&&!cos.back)L.back=null; const A=buildHeroAtlas(L); for(let k=0;k<V.length;k++){ const [a,d,f]=V[k]; const w=A.fw*2*2,h=A.fh*2*2; hdEnsure(A,A.idx[a]+f,DIRS.indexOf(d),true); atlasBlit(x,A,A.idx[a]+f,DIRS.indexOf(d),k*FW*2+(FW*2-w)/2,r*FH*2+FH*2-h+10,w,h); } }
 return c.toDataURL().split(',')[1]; }"""
with sync_playwright() as p:
    b=p.chromium.launch(executable_path='/opt/pw-browsers/chromium',args=['--allow-file-access-from-files']); g=b.new_page(viewport={'width':900,'height':600}); g.on('pageerror',lambda e:print('ERR',e)); g.goto(U); g.wait_for_timeout(2500); g.add_script_tag(content=open(JSF).read())
    import base64; open(OUT,'wb').write(base64.b64decode(g.evaluate(J,[APP,COS,eval(BT.replace('true','True'))]))); b.close()
