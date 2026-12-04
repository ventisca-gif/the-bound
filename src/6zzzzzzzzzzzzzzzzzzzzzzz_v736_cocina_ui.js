(()=>{
const r=ckR;
const ink='#1e171d',gold='#c79256', dark='#34242c';
const rect=(g,x,y,w,h,c)=>r(g,x,y,w,h,c);
const oldText=ckT;
ckT=function(g,s,x,y,o={}){
 if(CK.scr!==KIT_SCR)return oldText.apply(this,arguments);
 const size=o.sz||8;
 g.font=(o.b===false?'':'bold ')+size+'px "Pixelify Sans",sans-serif';
 g.textAlign=o.al||'left';g.textBaseline='middle';
 s=String(s??'');if(o.max)while(s.length>2&&g.measureText(s).width>o.max)s=s.slice(0,-2)+'…';
 if(o.sh!==false){g.fillStyle='#201218';g.fillText(s,x+1,y+1);}
 g.fillStyle=o.c||'#f9e8cb';g.fillText(s,x,y);
};
const panel=(g,x,y,w,h,c='#52353b')=>{
 r(g,x,y,w,h,ink);r(g,x+1,y+1,w-2,h-2,gold);r(g,x+2,y+2,w-4,h-4,c);
 r(g,x+3,y+3,w-6,1,'#8b5a4b');r(g,x+3,y+h-4,w-6,1,'#2c2026');
};
kitBg=function(g,W,H,dim){
 const lv=cocK(KIT.base).lv|0;
 const walls=[['#985f43','#ac7351','#bf8358'],['#53817a','#65958c','#79a59a'],['#56716e','#698680','#78948b'],['#6c5561','#806677','#947788']][lv]||['#56716e','#698680','#78948b'];
 r(g,0,0,W,H,'#3e2931');
 for(let row=0;row<7;row++)for(let x=-(row%2)*12;x<W;x+=24){
  const y=8+row*11,c=walls[(x+row*5+55)%3];
  r(g,x,y,23,10,c);r(g,x+1,y+1,21,1,'#b4ab8c');r(g,x+1,y+9,21,1,'#435252');
  r(g,x+4,y+4,4,1,walls[1]);
 }
 panel(g,13,23,56,47,'#2a4b58');
 r(g,17,27,48,38,'#80b0b1');
 for(let i=0;i<8;i++){r(g,17+i*6,48-(i%3)*4,6,16,'#527b76');r(g,18+i*6,43+(i%3)*5,4,12,'#6c9580');}
 r(g,39,27,3,38,'#845749');r(g,17,46,48,3,'#845749');
 r(g,12,68,58,4,'#a0684b');
 for(const [i,c] of ['#c08447','#9d5348','#719359','#d8bc72','#6d8f90'].entries()){
  const x=W-89+i*14,y=47-(i%2)*3;
  r(g,x,y,10,18,ink);r(g,x+1,y+2,8,15,c);r(g,x+3,y+5,1,9,'#ead7af');r(g,x+1,y,8,2,'#b98958');
  r(g,x+3,y+9,5,4,'#dfc492');
 }
 r(g,W-100,65,90,5,'#7b4940');r(g,W-98,65,86,1,'#c48a61');
 for(let i=0;i<4;i++){
  const x=W/2-44+i*23;r(g,x,45,2,14,'#c99667');r(g,x-4,57,10,8,ink);r(g,x-3,58,8,5,'#ad7650');
 }
 r(g,0,79,W,13,'#986a50');r(g,0,79,W,2,'#e3ae7d');r(g,0,91,W,4,'#37252e');
 for(let x=0;x<W;x+=49){
  panel(g,x+3,98,43,H-103,'#5e3e43');r(g,x+9,106,31,2,'#845747');r(g,x+17,112,16,2,'#c48b58');
  for(let j=0;j<5;j++)r(g,x+8,125+j*14,33-(j%3)*5,1,'#69464a');
 }
 if(dim)r(g,0,0,W,H,'rgba(31,16,24,'+(dim*.66)+')');
};
const stove=kitStove;
kitStove=function(g,W,H,st){
 stove(g,W,H,st);
 const sw=Math.min(300,W*.72),x=(W-sw)/2;
 panel(g,x,98,sw,107,'#32282d');
 r(g,x+6,104,sw-12,3,'#6a5853');
 r(g,x+6,200,sw-12,2,'#1f191f');
 for(let i=0;i<4;i++)r(g,x+12+i*7,193,3,2,'#987c67');
};
const grill=kitGrillDraw;
kitGrillDraw=function(g,W,H,st){
 grill(g,W,H,st);
 if(st.d[0]!=='anticuchos')return;
 const cx=W/2;
 panel(g,cx-94,132,188,67,'#232022');
 r(g,cx-89,138,178,52,'#2c1b24');
 for(let i=0;i<42;i++){
  const x=cx-84+(i*37)%166,y=141+(i*13)%47;
  r(g,x,y,5+(i%3)*2,2+(i%2),st.heat?['#743b32','#b85634','#e58b48','#572f31'][i%4]:'#3a2a2b');
  if(st.heat&&i%5===0)r(g,x+1,y,2,1,'#f4bd68');
 }
 for(let i=0;i<16;i++){r(g,cx-83+i*11,137,3,56,'#52484a');r(g,cx-82+i*11,137,1,56,'#887774');}
 for(const m of st.meat){
  const lift=m.toss>0?Math.sin(m.toss/.35*Math.PI)*18:0,x=m.x,y=m.y-lift;
  r(g,x-17,y-3,35,3,'#ba8956');r(g,x+14,y-3,7,1,'#e2ba83');
  for(let i=0;i<4;i++){
   const xx=x-15+i*8, yy=y-7+(i%2)*2, c=m.c[1-m.dn]>.55?'#74372c':'#a54d37';
   r(g,xx,yy,7,10,'#382027');r(g,xx+1,yy+1,5,8,c);r(g,xx+2,yy+1,3,2,'#e4985d');r(g,xx+1,yy+6,5,1,'#572d28');
  }
  r(g,x-14,y+11,28,3,'#211921');r(g,x-14,y+11,28*Math.min(1,m.c[m.dn]),2,'#c99556');
 }
};

const panDraw=kitPanDraw, potDraw=kitPotDraw, ovenDraw=kitOvenDraw, boardDraw=kitBoardDraw;
kitPanDraw=function(g,W,H,st){
 panDraw(g,W,H,st);
 const x=st.pan.x, y=160-(st.pan.grab?4:0);
 r(g,x-33,y+5,66,3,'#45404c');r(g,x-28,y+8,55,2,'#25212d');
 r(g,x-29,y-6,58,2,'#93867c');
 for(let i=0;i<13;i++){const a=x-23+i*3.5,b=y-3+(i*3)%7;r(g,a,b,4,2,['#b85d44','#ddaa58','#719358','#8e493a'][i%4]);}
};
kitPotDraw=function(g,W,H,st){
 potDraw(g,W,H,st);const x=W/2;
 r(g,x-37,157,74,2,'#dab28a');
 for(let i=0;i<12;i++)r(g,x-25+(i*13)%51,146+(i*5)%10,2,1,'#efc982');
};
kitOvenDraw=function(g,W,H,st){
 ovenDraw(g,W,H,st);const x=W/2;
 r(g,x-48,158,96,2,'#68514a');r(g,x-45,158,85,1,'#a78061');
 if(/alfajor/.test(st.d[0]))for(let i=0;i<3;i++){const a=x-27+i*19;r(g,a,143,14,10,ink);r(g,a+1,144,12,3,'#f0c586');r(g,a+1,147,12,3,'#8c4b34');r(g,a+1,150,12,2,'#c68958');}
};
kitBoardDraw=function(g,W,H,st){
 boardDraw(g,W,H,st);const x=W/2;
 for(let i=0;i<13;i++)r(g,x-58+(i*11)%104,165+i%6,3,2,['#d76d4d','#e7bd6a','#7ca359'][i%3]);
};
})();
// Los dos gráficos comparten las mismas recetas, controles y estados del oficio.
(()=>{
 const pref='thebound.cocina.graficos';
 let illustrated=false;
 try { illustrated=localStorage.getItem(pref)==='ilustrado'; } catch {}
 const plates=new Map(), originalIcons=new Map();
 for(const [id,image] of Object.entries(COC736_SPRITES)){
  const c=new Image();
  c.src=image;
  plates.set(id,c);
 }
 for(const id of COC_INGS){
  const item=ITEMS[id];
  if(item&&plates.has(id)){
   originalIcons.set(id,item.icon);
   item.icon=['coc736',id];
  }
 }
 for(const d of COC_PL()){
  for(const id of ['pl_'+d[0],'plp_'+d[0]]){
   const item=ITEMS[id];
   if(item&&plates.has('pl_'+d[0])){
    originalIcons.set(id,item.icon);
    item.icon=['coc736',id];
   }
  }
 }
 function imageId(spec){
  const [k,id]=spec||[];
  if(k==='coc736')return id.replace(/^plp_/,'pl_');
  if(k==='ofi'&&/^plp?_/.test(id||''))return id.replace(/^plp_/,'pl_');
  if(k==='ofi'&&/^fx_/.test(id||''))return id.slice(3);
 }
 function art(spec){return plates.get(imageId(spec));}
 function sprite(g,image,x,y,w,h=w){
  if(!image?.complete||!image.naturalWidth)return false;
  g.imageSmoothingEnabled=false;
  g.drawImage(image,Math.round(x),Math.round(y),Math.round(w),Math.round(h));
  return true;
 }
 const priorCanvas=ckIco;
 ckIco=function(g,s,x,y,w){
  if(!sprite(g,art(s),x,y,w))priorCanvas.call(this,g,originalIcons.get(s?.[1])||s,x,y,w);
 };
 const baseIcon=genIcon;
 genIcon=function(spec){
  return baseIcon.call(this,originalIcons.get(spec?.[1])||spec);
 };
 const htmlIcon=iconHTML;
 iconHTML=function(spec,size=32,extra=''){
  const image=art(spec);
  if(image)return '<img class="coc736-food '+esc(extra)+'" width="'+size+'" height="'+size+'" src="'+image.src+'" alt="">';
  if(spec?.[0]==='coc736'&&originalIcons.has(spec[1]))return htmlIcon.call(this,originalIcons.get(spec[1]),size,extra);
  return htmlIcon.apply(this,arguments);
 };
 const css=document.createElement('style');
 css.textContent='.coc736-food{flex:none;object-fit:contain;image-rendering:pixelated;vertical-align:middle}.coc736-modal .srow{border-color:#896241;background:#2d2428}.coc736-modal .srow .ico,.coc736-modal .coc736-food{background-color:#30232c;border-radius:4px}';
 document.head.append(css);
 const equipment=Object.fromEntries(Object.entries(COC736_TOOLS).map(([id,url])=>{ const img=new Image();img.src=url;return [id,img]; }));
 const bg=new Image();
 bg.src=COC736_KITCHEN;
 const engineStove=kitStove;
 kitStove=function(g,W,H,st){
  if(st.m==='horno'||st.m==='parrilla')return;
  if(!illustrated)return engineStove.apply(this,arguments);
  const sw=Math.min(300,W*.72),x=(W-sw)/2;
  ckR(g,x,101,sw,101,'rgba(26,19,24,.78)');
  ckR(g,x+2,102,sw-4,2,'#bd8754');
  ckR(g,x+2,199,sw-4,2,'#593b34');
  for(let i=0;i<3;i++)ckR(g,x+8,109+i*3,22-i*5,1,'#765346');
  return [x,x+sw];
 };
 const engineBg=kitBg;
 kitBg=function(g,W,H,dim){
  if(!illustrated||!sprite(g,bg,0,0,W,H))return engineBg.apply(this,arguments);
  if(dim)ckR(g,0,0,W,H,'rgba(26,14,22,'+(dim*.77)+')');
 };
 const priorBox=ckBox, priorBtn=ckBtn;
 ckBox=function(g,x,y,w,h,fill,edge){
  if(CK.scr!==KIT_SCR||!illustrated||w<18||h<13)return priorBox.apply(this,arguments);
  priorBox.call(this,g,x,y,w,h,fill&&fill.startsWith('rgba')?'#272437':fill,'#c99a5d');
  ckR(g,x+2,y+2,2,2,'#f2c982');ckR(g,x+w-4,y+2,2,2,'#f2c982');
 };
 ckBtn=function(g,x,y,w,h,label,fn,options={}){
  if(CK.scr!==KIT_SCR||!illustrated)return priorBtn.apply(this,arguments);
  const color=options.dis?'#574b4e':options.c==='#a83a2a'?'#a83a2a':options.c==='#2a8a4a'?'#4b7060':options.c==='#e0a83a'?'#af7c34':'#51435b';
  ckBox(g,x,y,w,h,color,'#b88a5d');
  ckT(g,label,x+w/2,y+h/2,{al:'center',sz:options.sz||8,c:options.dis?'#c0aeaa':'#ffedc9',max:w-4});
  ckHit(x,y,w,h,fn,{dis:!!options.dis,quiet:options.quiet});
 };
 kitTop=function(g,W,title){
  ckR(g,0,0,W,20,'#2a1d23');ckR(g,0,20,W,1,'#d1a078');
  const K=cocK(KIT.base);
  const name=title||L2('Cocina de casa','Home kitchen')+' · '+COC_TIERS[K.lv][0]+(cocOvenHas(KIT.base)?' + '+L2('horno','oven'):'');
  ckT(g,name,6,10,{sz:8,max:W-174});
  ckT(g,'♨ '+cocJl()+' · '+fmt(G.P.gold),W-118,10,{al:'right',sz:7,c:'#ffe08a',max:73});
  ckBtn(g,W-115,2,87,16,illustrated?L2('Gráficos: Ilustrado','Art: Illustrated'):L2('Gráficos: Motor','Art: Engine'),()=>{
   illustrated=!illustrated;
   try{localStorage.setItem(pref,illustrated?'ilustrado':'motor');}catch{}
  },{c:illustrated?'#416b67':'#79532e',sz:6});
  ckBtn(g,W-24,2,20,16,'✕',()=>KIT_SCR.esc(),{c:'#a83a2a'});
 };
 const grab=kitVessel;
 kitVessel=function(g,st,W){
  if(st.m==='horno')drawOvenBody(g,st.vx,st.vy-56,W,0);
  else if(st.m==='parrilla')drawGrillBody(g,W,st,st.vy-166);
  else grab(g,st,W);
  // Coloca lo que ya entró, sin tocar el arrastre ni la simulación.
  const installed=st.tok.filter(t=>t.in);
  installed.forEach((t,i)=>{
   const img=plates.get(t.id);
   sprite(g,img,st.vx-22+i*13,st.vy-9,16,13);
  });
 };
 const pan=kitPanDraw, pot=kitPotDraw, board=kitBoardDraw;
 const dish=st=>plates.get('pl_'+st.d[0]);
 kitPanDraw=function(g,W,H,st){
  pan(g,W,H,st);
  if(illustrated)sprite(g,equipment.sarten,st.pan.x-65,139-(st.pan.grab?4:0),109,41);
  if(st.B<.8)sprite(g,dish(st),st.pan.x-23,147-(st.pan.grab?4:0),46,21);
 };
 kitPotDraw=function(g,W,H,st){
  pot(g,W,H,st);
  if(illustrated)sprite(g,equipment.olla,W/2-53,130,106,57);
  if(st.B<.8)sprite(g,dish(st),W/2-24,140,48,23);
 };
 let appliances;
 function drawAppliance(g,id,x,y,w,h){
  if(!illustrated)return false;
  if(!appliances){
   appliances=Object.fromEntries(Object.entries(COC737_ART).map(([key,url])=>{
    const img=new Image();
    img.src=url;
    return [key,img];
   }));
  }
  return sprite(g,appliances[id],x,y,w,h);
 }
 function drawOvenBody(g,cx,y,W,temp){
  const w=Math.min(320,W*.78), x=cx-w/2, h=132;
  if(!drawAppliance(g,'horno',x,y,w,h)){
   ckR(g,x+12,y+120,w-24,13,'#16141a');
   ckR(g,x,y+16,w,108,'#201c23');
   ckR(g,x+4,y+13,w-8,107,'#49515a');
   ckR(g,x+12,y+9,w-24,7,'#78858b');
   ckR(g,x+9,y+22,w-18,94,'#292b33');
   ckR(g,x+26,y+40,w-52,66,'#87715c');
   ckR(g,x+30,y+43,w-60,58,'#231817');
   ckR(g,x+34,y+93,w-68,4,'#64606a');
   ckR(g,x+24,y+110,w-48,3,'#69747a');
   ckR(g,x+8,y+29,4,4,'#bf9361');
   ckR(g,x+w-12,y+29,4,4,'#bf9361');
   for(let i=0;i<5;i++)ckR(g,cx-22+i*10,y+30,5,2,'#17171d');
  }
  g.save();
  g.globalAlpha=Math.min(.5,temp/500);
  ckR(g,cx-w*.36,y+50,w*.72,42,'#e66b23');
  g.restore();
 }
 function drawGrillBody(g,W,st,dy=0){
  const cx=W/2, r=kitGrillRadius(W), x=cx-r-9, y=119+dy, w=2*r+18;
  if(drawAppliance(g,'parrilla',x,y,w,91))return;
  ckR(g,x+9,y+77,w-18,14,'#1c1720');
  ckR(g,x,y+9,w,70,'#2d2430');
  ckR(g,x+4,y+3,w-8,74,'#756861');
  ckR(g,x+10,y+7,w-20,64,'#221b20');
  for(let i=0;i<19;i++){
   const bx=x+14+i*(w-30)/18;
   const heat=kitHeatAt(st,bx);
   ckR(g,bx-3,y+56+(i%3)*3,10,6,heat>1.2?'#cc6527':heat>.1?'#83432b':'#51333a');
   ckR(g,bx,y+9,2,61,'#6a6569');
  }
  ckR(g,x+5,y+71,w-10,3,'#ad875d');
 }
 function grillFood(g,st,p){
  const up=p.c[1-p.dn], down=p.c[p.dn];
  const y=p.y-(p.toss>0?Math.sin(p.toss/.35*Math.PI)*18:0);
  const x=p.x, col=ckLerpC(p.col,'#793a21',Math.min(1,up/.9));
  ckR(g,x-17,p.y+5,34,4,'rgba(0,0,0,.48)');
  if(st.d[0]==='anticuchos'){
   ckR(g,x-21,y-2,43,3,'#d1a369');
   for(let i=0;i<4;i++){
    const xx=x-17+i*8, yy=y-7+i%2*2;
    ckR(g,xx,yy,8,11,'#3b2025');
    ckR(g,xx+1,yy+1,6,8,up>1.1?'#392729':col);
    ckR(g,xx+2,yy+2,4,1,up>.35?'#6a3323':'#e39362');
    if(up>.35)ckR(g,xx+3,yy+4,1,4,'#41251f');
   }
  }else if(up>1.12||!sprite(g,dish(st),x-18,y-12,36,23)){
   ckR(g,x-15,y-7,30,15,'#392421');
   ckR(g,x-13,y-5,26,11,up>1.12?'#302622':col);
  }
  ckR(g,x-15,p.y+13,30,5,'#221921');
  ckR(g,x-15,p.y+13,30*Math.min(1,down/1.2),2,down>1.12?'#87554a':down>=.7-st.pw&&down<=.7+st.pw?'#ffd040':'#69a048');
  ckR(g,x-15,p.y+16,30*Math.min(1,up/1.2),2,'#c8a070');
  if(down>.2&&Math.random()<.15)ckPart(x,y-4,{vy:-25,life:.8,r:2,grow:2,c:'rgba(236,213,199,.35)'});
 }
 kitGrillDraw=function(g,W,H,st){
  drawGrillBody(g,W,st);
  if(st.flare){
   for(let i=0;i<7;i++){
    const x=st.flare.x-18+i*6, h=Math.round(10+Math.sin(G.t*20+i)*5);
    ckR(g,x,185-h,5,h,['#e05224','#ffae2f','#ffe080'][i%3]);
    ckR(g,x+1,181-h,2,4,'#ffba55');
   }
  }
  for(const p of st.meat)grillFood(g,st,p);
  if(st.holding){
   const p=st.holding;
   g.strokeStyle='#c0b7aa';
   g.beginPath();
   g.moveTo(p.x+12,p.y);g.lineTo(p.x+39,p.y-14);
   g.moveTo(p.x+12,p.y+4);g.lineTo(p.x+40,p.y-10);
   g.stroke();
   ckHand(g,p.x+42,p.y-12,'grab');
  }
  if(st.fire)kitFireDraw(g,W/2,166,60,st);
  kitKnob(g,W/2-Math.min(110,W*.26),H-32,st);
  ckBtn(g,W-84,H-34,78,22,'🍽 '+L2('Emplatar','Plate up'),()=>kitFinish(),{
   dis:!st.meat.every(p=>p.c[0]>=.3&&p.c[1]>=.3)||!!st.fire,c:'#2a8a4a'
  });
 };
 kitOvenDraw=function(g,W,H,st){
  const cx=W/2, dx=cx+66, dy=84, x0=cx-91;
  drawOvenBody(g,cx,75,W,st.cur);
  ckBox(g,x0,72,184,25,illustrated?'#472a2c':'#282831','#202027');
  ckT(g,L2('Receta ','Recipe ')+st.T+'°',x0+7,79,{sz:7,c:'#ffe08a'});
  ckT(g,L2('Dentro ','Inside ')+Math.round(st.cur)+'°',x0+7,90,{
   sz:7,c:Math.abs(st.cur-st.T)<20?'#8aff8a':'#ffc890'
  });
  ckT(g,st.temp+'°',dx-14,dy,{al:'right',sz:8,c:'#ffe08a'});
  ckBtn(g,dx-76,77,16,14,'−',()=>{st.temp=Math.max(0,st.temp-10);},{c:'#5a5a66',sz:8});
  ckBtn(g,dx-58,77,16,14,'+',()=>{st.temp=Math.min(250,st.temp+10);},{c:'#5a5a66',sz:8});
  g.fillStyle=illustrated?'#d1a467':'#c2bec2';
  g.strokeStyle='#21181e';
  g.beginPath();g.arc(dx,dy,9,0,2*Math.PI);g.fill();g.stroke();
  const a=-2.36+(st.temp/250)*4.71;
  g.strokeStyle='#94382e';g.lineWidth=2;
  g.beginPath();g.moveTo(dx,dy);g.lineTo(dx+Math.cos(a)*7,dy+Math.sin(a)*7);g.stroke();
  g.lineWidth=1;
  const offset=st.turn>0?Math.sin(st.turn*4)*3:0, foodY=148;
  ckR(g,cx-40,foodY+22,80,4,illustrated?'#97674b':'#85818a');
  if(st.B>=.8||!sprite(g,dish(st),cx-30+offset,foodY-6,60,29)){
   ckR(g,cx-21+offset,foodY+8,42,12,st.B>=.8?'#332421':ckLerpC(st.cols[0],'#8a4a1a',Math.min(1,st.D)));
  }
  if(st.B>.35&&Math.random()<.3)ckPart(cx+(Math.random()-.5)*40,139,{vy:-16,life:.9,r:3,grow:2,c:'rgba(60,54,50,.5)'});
  if(st.fire)kitFireDraw(g,cx,165,36,st);
  if(st.turnT>0)ckBtn(g,cx-70,186,140,18,'↻ '+L2('¡Gira la bandeja! ','Turn the tray! ')+st.turnT.toFixed(1),()=>{
   st.turnT=0;st.turn=2;st.even=1;sfx('ui');ckFloat(cx,170,L2('¡Bien dorado!','Evenly browned!'),'#8aff8a');
  },{c:'#e0a83a'});
  if(st.fire&&!st.KB.safe)ckBtn(g,8,120,74,24,'🧯 '+L2('Extintor','Extinguisher'),()=>kitPutOut(st),{c:'#c8302a'});
  ckBtn(g,W-84,H-34,78,22,'🚪 '+L2('Abrir horno','Open oven'),()=>kitFinish(),{
   dis:st.D<.25||!!st.fire,c:'#2a8a4a'
  });
 };
 kitBoardDraw=function(g,W,H,st){
  board(g,W,H,st);
  const t=st.tok[st.ci], b=st.board;
  if(t&&b)sprite(g,plates.get(t.id),b.ix,b.iy,b.s);
 };
 for(const fn of ['bookOpen','fridgeOpen']){
  const original=globalThis[fn];
  if(typeof original==='function')globalThis[fn]=function(){
   const v=original.apply(this,arguments);
   document.querySelector('#mbody')?.classList.add('coc736-modal');
   return v;
  };
 }
 hookBefore('openModal',()=>{document.querySelector('#mbody')?.classList.remove('coc736-modal');});
})();
