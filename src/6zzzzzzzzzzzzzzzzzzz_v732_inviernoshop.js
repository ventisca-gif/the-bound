// v7.32 · Colecciones de la tienda del APK original.
const V732_SHOP_SKINS = {};
if (TBP_FREE) {
  const ramp = (...colors) => colors.map(color => C(color));
  const gold = ramp('#452522','#88502c','#bc823e','#f4c970','#ffedb1');
  const navy = ramp('#10162d','#1c294c','#2b3d68','#506290','#899fc4');
  const champagne = ramp('#71525a','#ab8279','#d7ac8d','#f3d3a4','#fff3cd');
  const ivory = ramp('#42475c','#828d9f','#bccdd6','#e0e9ea','#fff5e3');
  const violet = ramp('#21122d','#3f2059','#653c8c','#9e63ba','#dda0ec');
  const ash = ramp('#100f19','#282531','#46414a','#6b5960','#99765f');
  const ember = ramp('#42121e','#8e272b','#e74c26','#ff9d40','#fff09d');
  const berry = ramp('#340e24','#741931','#a72d43','#d84b61','#ffa4a0');
  const pine = ramp('#11282b','#194841','#27795e','#55a577','#a7dfab');

  const outfit = (k,m,s,extra={}) => ({k,m,s,r:s,cuff:s,band:s,...extra});
  const cape = (o,i,emb) => ({k:'cape',o,i,tr:i,emb});
  const wing = (o, extra={}) => ({k:'wings',o,...extra});
  const dre = (id, visual) => { COSM[id].vis = () => visual; };
  const star = (p,x,y,v) => {
    x=Math.round(x); y=Math.round(y);
    p.set(x-1,y,v[2]); p.set(x+1,y,v[2]); p.set(x,y-1,v[3]); p.set(x,y+1,v[3]); p.set(x,y,v[4]);
  };
  fitKind('head','shop_diadem',(p,A,s) => {
    const x=Math.round(A.hx), y=Math.round(A.headTop)+1;
    const width=A.side?4:6;
    for(let dx=-width;dx<=width;dx++){
      const k=Math.abs(dx), yy=y+(k>=4?1:0);
      p.set(x+dx,yy,s.m[k===width?1:3]);
      if(k===2||k===width-1) p.set(x+dx,yy-1,s.m[2]);
    }
    if(!A.up) star(p,x+(A.side?A.d*2:0),y-1,s.gem||s.m);
  });
  fitKind('head','shop_starhalo',(p,A,s) => {
    const x=Math.round(A.hx), y=Math.round(A.headTop)-2, width=A.side?4:6;
    for(let dx=-width;dx<=width;dx++){
      const edge=Math.abs(dx)>=width-1;
      p.set(x+dx,y+(edge?1:0),s.m[edge?4:3]);
      if(!edge) p.set(x+dx,y+2,s.m[2]);
    }
    star(p,x+(A.side?2*A.d:3),y-1,s.m);
  },{float:true});
  fitKind('head','shop_noel',(p,A,s) => {
    FITK.head.nv_santa.raw(p,A,s);
    star(p,A.hx+(A.side?A.d*2:0),A.headTop,gold);
  });
  fitKind('head','shop_holly',(p,A,s) => {
    FITK.head.nv_holly.raw(p,A,s);
    for(const dx of A.side?[A.d*3]:[-4,0,4]) {
      p.set(Math.round(A.hx+dx),Math.round(A.headTop),berry[4]);
      p.set(Math.round(A.hx+dx-1),Math.round(A.headTop+1),pine[4]);
    }
  });
  fitKind('head','shop_obsidian',(p,A,s) => {
    const x=Math.round(A.hx), y=Math.round(A.headTop);
    for(let dx=-6;dx<=6;dx++){
      const h=Math.abs(dx), tip=h<2?4:h<4?2:h<6?3:1;
      for(let j=0;j<tip;j++) p.set(x+dx,y-j,s.m[j===tip-1?3:1]);
      if(h===0||h===4) p.set(x+dx,y-tip+1,s.gem[3]);
    }
    star(p,x,y-2,s.gem);
  });

  dre('c_pd_gorro',{k:'shop_noel',m:gold,band:ivory,cover:'hat'});
  dre('c_pd_jersey',outfit('sweater',navy,gold,{pdStitch:'stars'}));
  dre('c_pd_abrigo',outfit('coat',ivory,gold,{pdStitch:'royal',nvd:['fur_top','fur_hem']}));
  dre('c_pd_vestido',outfit('dress',champagne,gold,{pdStitch:'gala',nvd:['fur_hem','belt']}));
  dre('c_pd_pantalon',outfit('pants',navy,gold,{nvd:['trim']}));
  dre('c_pd_falda',outfit('skirt',champagne,gold,{nvd:['fur_hem','hemchk']}));
  dre('c_pd_botas',outfit('boots',ivory,gold,{nvd:['fur_top','hemchk']}));
  dre('c_pd_capa',{...cape(navy,gold,ivory),pdStitch:'constellation'});
  dre('c_pd_halo',{k:'shop_starhalo',m:gold});
  dre('c_pd_alas',wing(champagne,{pdStitch:'angel'}));
  dre('c_pf_capa',{...cape(violet,gold,gold),pdStitch:'founder'});

  const prefix = (id,source,rows) => rows.map(([suffix,es,en,slot,visual]) => {
    const key='c_'+id+'_'+suffix;
    cosm(key,L2(es,en),slot,()=>visual,source);
    return key;
  });
  const pdFire = (id, es, en, concept) => prefix(id,PDC,[
    ['head','Aureola '+es,en+' Halo','head',{k:concept?'shop_obsidian':'nv_crimhalo',m:concept?ash:ember,gem:ember}],
    ['body','Coraza '+es,en+' Chestplate','body',outfit('plate',ash,ember,{pdStitch:concept?'lava':'motorfire'})],
    ['legs','Calzas '+es,en+' Leggings','legs',outfit('greaves',ash,ember,{pdStitch:concept?'lava':'motorfire'})],
    ['feet','Botas '+es,en+' Boots','feet',outfit('sabatons',ash,ember,{pdStitch:concept?'lava':'motorfire'})],
    ['back','Alas '+es,en+' Wings','back',wing(ash,{demon:1,pdStitch:concept?'volcano':'ember'})]
  ]);
  const pdSnow = (id, es, en, concept) => prefix(id,PDC,[
    ['head','Corona '+es,en+' Wreath','head',{k:'shop_holly',m:pine}],
    ['body','Coraza '+es,en+' Chestplate','body',outfit('plate',ivory,berry,{pdStitch:concept?'holly':'motorwinter'})],
    ['legs','Calzas '+es,en+' Leggings','legs',outfit('greaves',concept?pine:berry,ivory,{pdStitch:'ribbon'})],
    ['feet','Botas '+es,en+' Boots','feet',outfit('sabatons',berry,ivory,{pdStitch:'ribbon'})],
    ['back','Capa '+es,en+' Cape','back',{...cape(pine,berry,ivory),pdStitch:'snowflake'}]
  ]);
  const founder = prefix('pf_regalia',PFC,[
    ['head','Diadema del Fundador','Founder Diadem','head',{k:'shop_diadem',m:gold,gem:violet}],
    ['body','Túnica del Fundador','Founder Tunic','body',outfit('coat',violet,gold,{pdStitch:'royal'})],
    ['legs','Pantalón del Fundador','Founder Trousers','legs',outfit('pants',navy,gold,{nvd:['trim']})],
    ['feet','Botas del Fundador','Founder Boots','feet',outfit('boots',violet,gold,{nvd:['trim','hemchk']})]
  ]);
  const fireArt = pdFire('pd_ascua','Carmesí de Obsidiana','Obsidian Crimson',true);
  const fireMotor = pdFire('pd_brasa','Carmesí de Brasas','Ember Crimson',false);
  const snowArt = pdSnow('pd_acebo','de Acebo','Holly',true);
  const snowMotor = pdSnow('pd_caramelo','de Caramelo','Candy Cane',false);

  function drawStitch(p,A,V,slot) {
    if(!V?.pdStitch || !V.m) return;
    const top=slot==='body'?A.torsoTop:slot==='feet'?A.base-5:A.legTop;
    const bottom=slot==='body'?A.legTop-1:slot==='feet'?A.base+1:A.base-2;
    const M=w29Mask(p,A,V.m,top,bottom);
    const mask=new Set(M.map(([x,y])=>y*p.w+x));
    const at=(x,y,col)=>{if(mask.has(y*p.w+x))p.set(x,y,col);};
    const cx=Math.round(A.cx), base=Math.round(top), side=A.side||A.up;
    for(const [x,y] of M) {
      const row=y-base, dx=Math.abs(x-cx), k=V.pdStitch;
      if(k==='stars' && (x*11+y*7)%17===0) at(x,y,gold[side?2:4]);
      if(k==='royal' && (dx===2||row===Math.round(A.th)-3)) at(x,y,gold[dx===2?3:2]);
      if(k==='gala' && ((x+2*y)%9===0||row===1)) at(x,y,gold[row===1?3:2]);
      if((k==='lava'||k==='motorfire') && (row===1+Math.floor(dx*.66)||(!side&&row===4&&dx<=1))) at(x,y,ember[dx<2?4:dx<4?3:2]);
      if((k==='holly'||k==='motorwinter') && row===1+Math.floor(dx*.55)) at(x,y,berry[dx===0?4:2]);
      if(k==='ribbon' && row%3===1) at(x,y,ivory[dx%2?2:3]);
    }
    if(!side && ['holly','motorwinter'].includes(V.pdStitch)) at(cx,base+3,pine[4]);
  }
  hookAfter('drawHero',(result,p,L) => {
    const A=p.meta;
    if(!A || A.torsoTop==null) return;
    drawStitch(p,A,L.top,'body'); drawStitch(p,A,L.bot,'legs'); drawStitch(p,A,L.feet,'feet');
    const B=L.back;
    if(!B?.pdStitch || !B.o) return;
    const cx=Math.round(A.cx), top=Math.round(A.torsoTop);
    const colors=new Set(B.o), type=B.pdStitch;
    for(let y=top-5;y<=A.base+1;y++) for(let x=cx-16;x<=cx+16;x++){
      if(!colors.has(p.get(x,y))) continue;
      const dx=Math.abs(x-cx), row=y-top;
      if(type==='constellation' && (x*5+y*7)%17===0) p.set(x,y,ivory[4]);
      if(type==='founder' && A.up && ((dx===Math.abs(row-6)&&dx<5)||(dx<2&&row===8))) p.set(x,y,gold[4]);
      if(type==='snowflake' && A.up && ((dx===0&&row>=1&&row<=7)||(row===4&&dx<5)||(dx===Math.abs(row-4)&&dx<=3))) p.set(x,y,ivory[4]);
      if((type==='volcano'||type==='ember') && dx>4 && (row===Math.round(dx*.42)-3 || (type==='volcano' && row===dx%5+1))) p.set(x,y,ember[dx%3+2]);
      if(type==='angel' && dx>4 && (dx+row*2)%7===0) p.set(x,y,ivory[4]);
    }
  });

  const skin = (id,es,en,kind,source) => { V732_SHOP_SKINS[id]={n:L2(es,en),kind,source:source.src}; };
  skin(101,'Bastón Navideño','Christmas Staff','staff',PDC);
  skin(102,'Bastón de Caramelo','Candy Cane Staff','staff',PDC);
  skin(103,'Espada del Fundador','Founder Sword','sword',PFC);
  hookAfter('cleanGear',(clean,raw) => {
    const id=Number(raw?.weapon);
    if(V732_SHOP_SKINS[id]) clean.weapon=id;
  });
  hookAfter('heroLook',(L,cls,app,gear) => {
    const data=V732_SHOP_SKINS[gear?.weapon];
    if(data && L.weapon) L.weapon={...L.weapon,k:data.kind,shopSkin:gear.weapon,tier:1,ws:null,av:null};
  });
  hookBefore('drawWeapon',(p,W,hx,hy,ang) => {
    const id=W?.shopSkin;
    if(!V732_SHOP_SKINS[id]) return;
    const dot=(d,o,c)=>p.set(Math.round(hx+Math.cos(ang)*d-Math.sin(ang)*o),Math.round(hy+Math.sin(ang)*d+Math.cos(ang)*o),c);
    if(id===103){
      for(let d=2;d<=15;d++){
        dot(d,0,violet[d%4===0?4:2]); dot(d,-1,gold[4]); dot(d,1,gold[d===15?4:2]);
        if(d<13) dot(d,2,ash[0]);
      }
      dot(16,0,gold[4]);
      for(let o=-4;o<=4;o++) dot(1+Math.floor(Math.abs(o)/3),o,gold[Math.abs(o)===4?3:4]);
      for(let d=-4;d<=0;d++) dot(d,0,d===-4?gold[4]:violet[1]);
    }else{
      for(let d=-7;d<=12;d++){
        const stripe=Math.floor((d+7)/3)%2, ink=stripe?berry:ivory;
        dot(d,-1,berry[0]); dot(d,0,ink[4]); dot(d,1,id===101?ink[2]:berry[1]);
      }
      [[13,0],[14,1],[15,2],[15,3],[14,4],[13,5],[12,5],[11,5]].forEach(([d,o],i)=>{
        const ink=i%4<2?ivory:berry;
        dot(d,o+1,berry[0]); dot(d,o,ink[4]); dot(d-1,o,ink[2]);
      });
      for(const [d,o] of [[8,0],[9,-1],[9,0],[9,1],[10,0]]) dot(d,o,pine[d===9&&o===0?4:2]);
      if(id===101) for(const [d,o] of [[10,-2],[11,-1],[11,0],[11,1],[12,-1]]) dot(d,o,gold[4]);
    }
    return HOOK_SKIP;
  });

  const FX = {
    pd_brasa: ['Brasas de Obsidiana','Obsidian Embers',['#3b1526','#a0262f','#ed5024','#ffb13d','#fff0aa']],
    pd_acebo: ['Estela de Acebo','Holly Trail',['#17382f','#288165','#a5deb0','#ffcf73','#fff8df']],
    pd_caramelo: ['Copos y Caramelo','Snow and Candy',['#3d254b','#b22853','#f77b91','#b6efff','#ffffff']]
  };
  for(const [id,[es,en,c]] of Object.entries(FX)) WFX[id]={n:L2(es,en),c,pc:c.slice(2),n2:3,src:PDC.src};
  WFX.dorado.c=['#4a2d2f','#ad6940','#ffd275','#ffedba','#fffef2'];
  WFX.real.c=['#271035','#632987','#b75fff','#ffc66b','#fff6ce'];
  WFX.real.pc=['#d7a0ff','#ffd878','#fff9e6'];

  function festiveAura(id,es,en,fire,dense) {
    const color=fire?'#ffad5a':'#c5f6ff';
    COS_AURAS[id]={n:L2(es,en),d:PDC.src,pr:Infinity,source:PDC.src};
    COS_AURA_FX.themes[id]={name:es,color};
    AURA2[id]=(x,M,t) => {
      const rx=Math.max(24,M.bodyW*.7), base=M.maxY+3;
      const dot=(a,b,col,s=2)=>{x.fillStyle=col;x.fillRect(Math.round(a),Math.round(b),s,s);};
      for(let i=0;i<13;i++){
        const a=i*Math.PI*2/13+t*.85;
        dot(M.cx+Math.cos(a)*rx,base+Math.sin(a)*7,i%3===0?'#ffd879':fire?'#f26139':'#9be9c7');
      }
      for(let i=0;i<(dense?9:6);i++){
        const px=M.cx+(i%2?-1:1)*(rx+Math.sin(t*2+i)*5), py=base-((i*.187+t*.32)%1)*(M.bodyH+6);
        if(fire){dot(px,py,color);dot(px,py+2,'#cc421f',1);}
        else if(dense || i%2===0) A2flake(x,px,py,color);
        else dot(px,py,color);
      }
    };
  }
  festiveAura('pd_acebo_aura','Navidad de Acebo','Holly Christmas',false,true);
  festiveAura('pd_caramelo_aura','Nevada de Caramelo','Candy Snowfall',false,false);
  festiveAura('pd_brasa_aura','Brasas Carmesí','Crimson Embers',true,true);

  MOUNTS.pd_trineo_hd={...MOUNTS.nv_trineo,n:L2('Trineo HD','HD Sleigh'),pass2:1};
  const sleighArt=new Map();
  hookAfter('genMount',(base,id,dir,f) => {
    if(id!=='pd_trineo_hd') return;
    const key=dir+':'+f;
    if(sleighArt.has(key)) return sleighArt.get(key);
    const c=mkCanvas(base.c.width,base.c.height), x=c.getContext('2d');
    x.drawImage(base.c,0,0);
    const side=dir==='left'||dir==='right';
    const tile=(a,b,w,h,color)=>{x.fillStyle=color;x.fillRect(a,b,w,h);};
    const box=(a,b,w,h,body,ribbon)=>{
      tile(a,b+1,w,h-1,'#371827'); tile(a+1,b,w-2,h-1,body);
      tile(a+Math.floor(w/2),b,1,h,ribbon); tile(a+1,b+1,w-2,1,ribbon);
    };
    if(side){
      box(50,10,7,8,'#36734c','#f9d46a'); box(57,7,7,10,'#a63749','#fff0ad'); box(47,14,6,5,'#8473bc','#ffda81');
      tile(31,18,31,1,'#fff0a7'); tile(32,35,31,1,'#ffe481');
      for(let i=0;i<4;i++){tile(39+i*6,23,2,4,'#ffe092');tile(38+i*6,24,4,2,'#ffe092');}
      tile(28,30,2,3,'#f3bf58'); tile(26,29,3,2,'#fff0b2');
    }else{
      if(dir==='up'){box(10,6,7,8,'#5b9b5a','#ffd66e'); box(20,4,8,11,'#ab4254','#fff0ad');}
      tile(5,16,26,1,'#fff0ad');
      for(let i=0;i<3;i++){tile(10+i*7,22,2,4,'#ffe392');tile(9+i*7,23,4,2,'#ffe392');}
    }
    const art={...base,c};
    sleighArt.set(key,art);
    return art;
  });

  PD_TRACK.push(
    ...fireArt.map((id,i)=>[10+i*5,'cos',id]),
    ...snowArt.map((id,i)=>[15+i*5,'cos',id]),
    ...fireMotor.map((id,i)=>[30+i*5,'cos',id]),
    ...snowMotor.map((id,i)=>[35+i*5,'cos',id]),
    [25,'skin',101],[45,'skin',102],[30,'wfx','pd_acebo'],[35,'aura','pd_acebo_aura'],
    [50,'wfx','pd_brasa'],[55,'aura','pd_brasa_aura'],[55,'wfx','pd_caramelo'],
    [60,'aura','pd_caramelo_aura'],[60,'mnt','pd_trineo_hd']
  );
  PD_TRACK.sort((a,b)=>a[0]-b[0]);
  PF_ITEMS.splice(2,0,...founder.map(id=>['cos',id]),['skin',103]);

  function giveDigital(P,t,id) {
    const prop={cos:'wardrobe',wfx:'wfxOwn',mnt:'mounts',skin:'wskins',aura:'cosAuraOwn'}[t];
    if(!prop) return false;
    P[prop]=Array.isArray(P[prop])?P[prop]:[];
    if(P[prop].includes(id)) return false;
    if(t==='cos') giveCosmetic(id,true);
    else if(t==='wfx') wfxGive(id,true);
    else if(t==='mnt'){
      const old=P.lastMount;
      nvGiveMount(id);
      if(old) P.lastMount=old;
    }else P[prop].push(id);
    return true;
  }
  hookAround('pdGrant',(_next,upTo,quiet) => {
    const P=G.P;
    if(!P || !shopOwns('pase_dorado_invierno')) return 0;
    let n=0;
    for(const [lv,t,id] of PD_TRACK){
      if(lv>upTo || !giveDigital(P,t,id)) continue;
      n++;
      if(!quiet) banner('★ '+L2('Pase Dorado · nivel ','Golden Pass · level ')+lv,shopRewardName([t,id]));
    }
    if(n) markDirty(true);
    return n;
  });
  hookBefore('shopGive',r => {
    if(['skin','aura'].includes(r[0])){
      giveDigital(G.P,r[0],r[1]);
      return HOOK_SKIP;
    }
  });
  function restoreShopLooks(P) {
    if(P!==G.P || !(P?.shopOwn || []).length) return;
    if(shopOwns('pase_dorado_invierno')) pdGrant(pass2State().lv,true);
    if(shopOwns('pack_fundador')){
      let changed=false;
      for(const [type,id] of PF_ITEMS) if(giveDigital(P,type,id)) changed=true;
      if(changed) markDirty(true);
    }
  }
  hookAfter('startGame',() => { restoreShopLooks(G.P); });
  hookAfter('shopGrant',() => { restoreShopLooks(G.P); });
  hookBefore('tdRender',() => { restoreShopLooks(G.P); });
  hookAfter('tdRender',(_,B) => {
    for(const card of B.querySelectorAll('[data-td-pd],[data-td-pf]')){
      const r=card.dataset.tdPd==null ? PF_ITEMS[+card.dataset.tdPf] : PD_TRACK[+card.dataset.tdPd].slice(1);
      const [type,id]=r;
      if(!['cos','skin','aura','wfx'].includes(type)) continue;
      card.tabIndex=0;
      card.setAttribute('role','button');
      card.addEventListener('keydown',event=>{
        if(event.key==='Enter'||event.key===' '){event.preventDefault();card.click();}
      });
      card.addEventListener('click',()=>{
        if(type==='cos'){
          wdMode='cos'; wdSlot=COSM[id].slot; W28.sel=id; W28.sets=false;
        }else if(type==='aura'){
          wdMode='aura'; WDA.preview=id;
        }else{
          wdMode='wpn'; W30.sel=(type==='skin'?'sk:':'fx:')+id;
        }
        panelTab='wardrobe';
        renderPanel();
      });
    }
  });
  hookBefore('cosAuraBuy',id => {
    if(COS_AURAS[id]?.source && !(G.P?.cosAuraOwn||[]).includes(id)) {
      toast(COS_AURAS[id].source,'info');
      return HOOK_SKIP;
    }
  });
  hookAfter('shopRewardName',(result,[t,id]) => {
    if(t==='skin') return V732_SHOP_SKINS[id].n;
    if(t==='aura') return COS_AURAS[id].n;
  });
  hookBefore('p2Thumb',r => {
    if(r[0]==='skin'||r[0]==='aura') return HOOK_SKIP;
  });
  const shopArt=new Map();
  hookAfter('p2Thumb',(result,[t,id]) => {
    if(t==='aura') return '<span class="p2emo">'+(id==='pd_brasa_aura'?'✦':'❄')+'</span>';
    if(t!=='skin') return;
    if(!shopArt.has(id)){
      const p=new Pix(30,30);
      drawWeapon(p,{shopSkin:id},6,25,-Math.PI/4);
      shopArt.set(id,p.canvas().toDataURL());
    }
    return '<img class="p2mt" src="'+shopArt.get(id)+'" alt="">';
  });
}
