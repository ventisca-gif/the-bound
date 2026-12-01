// A branch of the Veil, built from the same tiles, collision and NPC systems.
const ALLA_ID = 'mas_alla', ALLA_ENTRY = [46, 71], ALLA_SHRINE = [46, 11];
function allaCenter(y) { return 46 + 26 * Math.sin((72 - y) * .14) * Math.sin(Math.PI * clamp((72 - y) / 55, 0, 1)); }

NPCS.alla_guia = {
  n: 'Lúmina', title: L2('Custodia del umbral', 'Keeper of the Threshold'),
  look: LK({hair: HAIRS.blanco, outfit: 'robe', main: P5(['#263b57','#3d6079','#54918c','#88b9ab','#d1ebcb'])}),
  lines: [L2('Enciende las tres llamas para volver. Si quieres explorar, puedo llevarte al Más Allá.', 'Light the three flames to return. If you want to explore, I can take you to the Beyond.')]
};
NPCS.alla_vigilia = {
  n: 'Narel', title: L2('Guardián de la Vigilia', 'Keeper of the Vigil'),
  look: LK({hair: HAIRS.blanco, outfit: 'robe', main: P5(['#573349','#84445c','#ae686a','#d99482','#ffcb9f'])}),
  lines: [L2('Tu aureola es el reflejo del hilo que te une al Vínculo. Cuando quieras volver, yo te guiaré.', 'Your halo reflects the thread linking you to the Bond. When you wish to return, I will guide you.')]
};
function allaKind(x,y) {
  if (Math.hypot((x-46)/13,(y-11)/8)<1) return 2;
  if (Math.hypot((x-46)/8,(y-71)/6)<1) return 2;
  for(let row=Math.max(13,y-4);row<=Math.min(72,y+4);row+=.5){
    if((x-allaCenter(row))**2+(y-row)**2<=3.5**2)return 1;
  }
  return 0;
}
function allaSanctuary(g, x, y) {
  g.save(); g.translate(x,y);
  for (const dx of [-96,96]) {
    g.fillStyle='#493f62'; g.fillRect(dx-14,-77,28,78);
    g.fillStyle='#eac8b5'; g.fillRect(dx-11,-73,22,68);
    g.fillStyle='#8e5e72'; for(let k=0;k<3;k++)g.fillRect(dx-5,-65+k*18,10,10);
    g.fillStyle='#335e66'; g.beginPath();g.moveTo(dx-20,-75);g.lineTo(dx,-103);g.lineTo(dx+20,-75);g.fill();
  }
  g.fillStyle='#513e5c';g.fillRect(-68,-78,136,78);
  g.fillStyle='#dfbcae';g.fillRect(-63,-73,126,68);
  g.fillStyle='#a46169';for(const dx of [-59,-35,35,59])g.fillRect(dx,-64,6,59);
  g.fillStyle='#345c67';g.beginPath();g.moveTo(-83,-70);g.lineTo(-52,-103);g.lineTo(-30,-114);g.lineTo(30,-114);g.lineTo(52,-103);g.lineTo(83,-70);g.fill();
  g.strokeStyle='#79ad9c';g.lineWidth=2;for(let k=-5;k<=5;k++){g.beginPath();g.moveTo(k*5,-112);g.lineTo(k*14,-72);g.stroke();}
  g.fillStyle='#e4aa62';g.fillRect(-80,-72,160,4);
  g.fillStyle='#eac8aa';g.fillRect(-31,-132,62,23);
  g.fillStyle='#314b60';g.fillRect(-8,-130,16,20);
  g.fillStyle='#4d7880';g.beginPath();g.moveTo(-43,-131);g.lineTo(-20,-153);g.lineTo(20,-153);g.lineTo(43,-131);g.fill();
  g.fillStyle='#edc476';g.fillRect(-41,-133,82,3);
  for(const dx of [-38,38]){
    g.fillStyle='#79536a';g.fillRect(dx-9,-48,18,24);
    g.fillStyle='#e5aa6d';g.fillRect(dx-6,-45,12,18);
    g.fillStyle='#a56867';g.fillRect(dx-1,-45,2,18);
  }
  g.fillStyle='#3a314f';g.beginPath();g.arc(0,-31,16,Math.PI,0);g.lineTo(16,-3);g.lineTo(-16,-3);g.fill();
  g.fillStyle='#fbd18d';g.fillRect(-64,-4,128,5);g.fillRect(-70,2,140,4);
  g.restore();
}
function makeAlla() {
  if (G.maps[ALLA_ID]) return G.maps[ALLA_ID];
  const w=92,h=80,n=w*h,I=(x,y)=>y*w+x;
  const M={id:ALLA_ID,w,h,I,ter:new Uint8Array(n),lvl:new Uint8Array(n),reg:new Uint8Array(n),flags:new Uint8Array(n),chunks:new Map(),isWorld:false,dark:0,music:'town',hudName:L2('Más Allá','The Beyond')};
  for(let y=0;y<h;y++)for(let x=0;x<w;x++)M.ter[I(x,y)]=allaKind(x,y)?T.FLOOR:T.VOID;
  prepPalettes(M);initMapObjs(M);
  M.decorate=(g,cx,cy)=>{
    const ox=cx*CHP,oy=cy*CHP;
    g.save();g.translate(-ox,-oy);
    const sky=g.createLinearGradient(0,0,0,16*h);
    sky.addColorStop(0,'#cda2c9');sky.addColorStop(.32,'#e8b46d');sky.addColorStop(1,'#eead59');
    g.fillStyle=sky;g.fillRect(ox,oy,CHP,CHP);
    for(let yy=Math.floor(oy/48)-2;yy<Math.ceil((oy+CHP)/48)+2;yy++)for(let xx=Math.floor(ox/62)-2;xx<Math.ceil((ox+CHP)/62)+2;xx++){
      const x=xx*62+hash2(xx,yy,74)*40,y=yy*48+hash2(xx,yy,66)*28;
      const cloud=g.createRadialGradient(x+8,y-8,4,x,y,47);
      cloud.addColorStop(0,'#ffe5a6');cloud.addColorStop(.5,'#f4c679');cloud.addColorStop(1,'rgba(204,126,79,0)');
      g.fillStyle=cloud;g.beginPath();g.ellipse(x,y,53,30,0,0,7);g.fill();
    }
    const drawRoad=(offset,width,color)=>{
      g.beginPath();
      for(let y=13*16;y<=73*16;y+=4){
        const x=allaCenter((y-8)/16)*16+8+offset;
        if(y===13*16)g.moveTo(x,y);else g.lineTo(x,y);
      }
      g.lineJoin='round';g.lineWidth=width;g.strokeStyle=color;g.stroke();
    };
    drawRoad(5,126,'#786f89');
    drawRoad(0,117,'#55758c');
    drawRoad(0,105,'#e9e0d1');
    drawRoad(0,99,'#c7e0e6');
    g.lineWidth=1;
    for(let y=15;y<=71;y++){
      const x=allaCenter(y)*16+8, py=y*16+8;
      if(y%2===0){
        g.strokeStyle='#b2cdd8';g.beginPath();g.moveTo(x-43,py);g.lineTo(x+43,py);g.stroke();
      }
      for(const side of [-1,1]){
        const edge=x+side*50;
        g.fillStyle='#354c67';g.beginPath();g.moveTo(edge-5,py+5);g.lineTo(edge+side*2,py-10);g.lineTo(edge+6,py+5);g.fill();
        g.fillStyle='#8eafbd';g.fillRect(edge,py-5,2,7);
      }
    }
    for(const [x,y,rx,ry] of [[46,11,13,8],[46,71,8,6]]){
      g.beginPath();g.ellipse(x*16+8,y*16+13,rx*16,ry*16,0,0,7);g.fillStyle='#76658b';g.fill();
      g.beginPath();g.ellipse(x*16+8,y*16+8,rx*16-3,ry*16-3,0,0,7);g.fillStyle='#e3c8ae';g.fill();
      g.strokeStyle='#f4dfb3';g.lineWidth=3;g.stroke();
    }
    g.restore();
  };
  M.drawMissingChunk=(g,rx,ry,cx,cy)=>{const c=storeChunk(M,ry*4096+rx,renderChunk(M,rx,ry));g.drawImage(c,rx*CHP-cx,ry*CHP-cy,CHP,CHP);};
  M.drawExtra=(cx,cy)=>{const x=46*16+8-cx,y=9*16+8-cy;if(x>-130&&x<VW+130&&y>0&&y<VH+155)allaSanctuary(ctx,x,y);};
  G.maps[ALLA_ID]=M;
  spawnNPC('alla_vigilia',ALLA_SHRINE[0]*16+8,ALLA_SHRINE[1]*16+8,ALLA_ID,{face:'down',wander:0});
  return M;
}
hookAfter('setMap',(_,M)=>{
  if(M?.spirit&&!G.ents.some(e=>e.id==='alla_guia'&&e.map===M.id&&!e.remove))
    spawnNPC('alla_guia',26*16+8,20*16+8,M.id,{face:'down',wander:0});
});
function allaTravel(enter) {
  const P=G.P;
  if(!P||P.dead||G.fading||(enter?!G.map?.spirit:G.map?.id!==ALLA_ID))return;
  closeDialog();
  transition(()=>{
    const map=enter?makeAlla():makeSpirit(), [x,y]=enter?ALLA_ENTRY:[25,22];
    P.inside=map.id;
    setMap(map,x*16+8,y*16+8,enter?'up':'down');
    if(enter)banner(L2('Más Allá','The Beyond'),L2('Calzada del Alba','Dawn Causeway'));
  });
}
DLG_HOOKS.push((npc,opts)=>{
  if(npc.id==='alla_guia')opts.unshift({label:L2('Viajar al Más Allá','Travel to the Beyond'),icon:['star'],fn:()=>allaTravel(true)});
  if(npc.id==='alla_vigilia')opts.unshift({label:L2('Volver al Mundo Espiritual','Return to the Spirit World'),icon:['star'],fn:()=>allaTravel(false)});
});
hookBefore('drawGuide',()=>{if(G.map?.spirit&&G.map.braz?.some(b=>!b.lit))return HOOK_SKIP;});
WORLD_DRAW.push((cx,cy)=>{
  const P=G.P,M=G.map;if(!M?.spirit||!M.braz||P.dead||G.fade>.05)return;
  const candle=M.braz.filter(b=>!b.lit).sort((a,b)=>dist2(a.x,a.y,P.x,P.y)-dist2(b.x,b.y,P.x,P.y))[0];
  if(!candle)return;
  if(dist2(candle.x,candle.y,P.x,P.y)>=1600)drawWpArrow(cx,cy,[(candle.x-8)/16,(candle.y-8)/16]);
  else {ctx.save();ctx.fillStyle='#ffe358';ctx.beginPath();ctx.moveTo(candle.x-cx-5,candle.y-cy-38);ctx.lineTo(candle.x-cx+5,candle.y-cy-38);ctx.lineTo(candle.x-cx,candle.y-cy-31);ctx.fill();ctx.restore();}
});
hookAfter('drawEnt',(_,e,cx,cy)=>{
  if(G.map?.id!==ALLA_ID||!(e===G.P||e.type==='remote'||e.id==='alla_vigilia')||e.dead)return;
  const y=e.y-cy-(e.z||0)-(e.atlas?.ay||42)+4+Math.sin(G.t*4);
  ctx.save();ctx.strokeStyle='#a36e39';ctx.lineWidth=3;
  ctx.beginPath();ctx.ellipse(e.x-cx,y,7,2.6,0,0,7);ctx.stroke();
  ctx.strokeStyle='#ffe693';ctx.lineWidth=1.4;ctx.stroke();ctx.restore();
});
hookBefore('basicAttack',()=>{if(G.map?.id===ALLA_ID)return HOOK_SKIP;});
hookBefore('useSkill',()=>{if(G.map?.id===ALLA_ID)return HOOK_SKIP;});
GSIS.unshift(['mas_alla',L2('Más Allá','The Beyond'),()=>[
  L2('En el Mundo Espiritual, el Velo, una flecha amarilla señala la llama apagada más cercana. Desaparece cuando enciendes las tres. Usa el portal de la plaza para volver a la vida.','In the Spirit World, the Veil, a yellow arrow points to the nearest unlit flame. It disappears after lighting all three. Use the plaza portal to return to life.'),
  L2('Habla con Lúmina en la plaza para viajar al Más Allá. Sigue la Calzada del Alba sobre las nubes hasta Narel en el Santuario de la Vigilia. Él te devuelve a la plaza sin reiniciar las llamas.','Speak to Lumina in the plaza to travel to the Beyond. Follow the Dawn Causeway above the clouds to Narel at the Vigil Sanctuary. He returns you to the plaza without resetting the flames.')
],()=>null]);

hookAround('darkness',(next)=>G.map?.id===ALLA_ID?0:next());
hookAround('drawMinimap',(next)=>{
  const P=G.P;if(G.map?.id!==ALLA_ID)return next();
  const c=$('#mm'),g=c.getContext('2d'),w=c.width,h=c.height;
  g.fillStyle='#c49358';g.fillRect(0,0,w,h);
  g.strokeStyle='#e6ece2';g.lineWidth=5;g.beginPath();
  for(let y=11;y<=71;y++){const x=allaCenter(y)/92*w,py=y/80*h;if(y===11)g.moveTo(x,py);else g.lineTo(x,py);}
  g.stroke();g.fillStyle='#6d7f8f';g.fillRect(46/92*w-5,11/80*h-4,10,7);
  g.fillStyle='#fff8be';g.fillRect(P.x/(92*16)*w-2,P.y/(80*16)*h-2,4,4);
});
