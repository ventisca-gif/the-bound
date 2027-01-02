// 6.81: ten cosmetic auras in the existing wardrobe/gold/ownership/presence system.
const AURA681_NATIVE=['a681_marea','a681_reloj','a681_aurora','a681_lava','a681_festival'];
const AURA681_ART_IDS=['a681_dragon','a681_zorro','a681_serafin','a681_sakura','a681_abismo'];
const AURA681_IDS=[...AURA681_NATIVE,...AURA681_ART_IDS];
const AURA681_DATA=[
 ['a681_marea','Marea de Jade','Jade Tide','Burbujas y olas de jade que suben a tu alrededor.','Jade bubbles and waves rising around you.',55000,'#54ead0'],
 ['a681_reloj','Relojería Arcana','Arcane Clockwork','Engranajes de cobre y manecillas de luz en movimiento.','Copper gears and moving hands of light.',85000,'#edb876'],
 ['a681_aurora','Aurora Boreal','Northern Lights','Cortinas luminosas verdes, azules y rosadas.','Shimmering green, blue and pink curtains.',75000,'#8ff5dc'],
 ['a681_lava','Corazón de Lava','Lava Heart','Rocas de basalto con grietas incandescentes y brasas.','Basalt rocks with glowing cracks and embers.',95000,'#ff8245'],
 ['a681_festival','Cintas de Festival','Festival Ribbons','Farolillos, cintas y confeti que celebran tus pasos.','Lanterns, ribbons and confetti celebrating your steps.',65000,'#ffd26d'],
 ['a681_dragon','Dragón Celeste','Azure Dragon','Un espíritu de dragón azul entre llamas de energía.','A blue dragon spirit among energy flames.',160000,'#71dcff'],
 ['a681_zorro','Despertar del Zorro','Fox Awakening','Colas de fuego naranja con un resplandor de anime.','Orange flame tails with an anime glow.',150000,'#ff9a4a'],
 ['a681_serafin','Alas de Serafín','Seraph Wings','Plumas blancas y doradas con un halo luminoso.','White and golden feathers with a luminous halo.',170000,'#fff0b7'],
 ['a681_sakura','Susurro Sakura','Sakura Whisper','Ramas de cerezo encantadas y pétalos rosados.','Enchanted cherry branches and pink petals.',125000,'#ffa8d5'],
 ['a681_abismo','Reino Abisal','Abyssal Realm','Un arco oscuro con ojos espectrales y fragmentos violetas.','A dark arch with spectral eyes and violet fragments.',180000,'#ce86ff']
];
for(const [id,es,en,des,den,pr,color] of AURA681_DATA){
 COS_AURAS[id]={n:L2(es,en),d:L2(des,den),pr};
 COS_AURA_FX.themes[id]={name:es,color};
}
const A681_TAU=Math.PI*2;
function a681Orbit(g,cx,cy,rx,ry,t,col,width=2){
 const pts=[];for(let j=0;j<=32;j++){const a=j/32*A681_TAU+t;pts.push([cx+Math.cos(a)*rx,cy+Math.sin(a)*ry]);}A2line(g,pts,col,width);
}
Object.assign(AURA2,{
 a681_marea(g,M,t){
  const w=Math.max(26,M.bodyW*.6+10),h=M.bodyH+18,base=M.maxY+3;
  a681Orbit(g,M.cx,base,w,6,t,'#45c9be',2);
  for(const side of [-1,1]){
   const pts=[];for(let j=0;j<=22;j++){const p=j/22;pts.push([M.cx+side*(w*.75+Math.sin(p*7+t*2)*5),base-p*h]);}
   A2line(g,pts,'#258e9f',5);A2line(g,pts,'#8bf7db',2);
  }
  for(let j=0;j<10;j++){const p=(t*.27+j*.1)%1,x=M.cx+(j%2?1:-1)*(w*.65+Math.sin(t+j)*7),y=base-p*h,r=2+j%3;
   g.strokeStyle=j%2?'#baffed':'#52d9e7';g.lineWidth=1;g.beginPath();g.arc(x,y,r,0,A681_TAU);g.stroke();g.fillStyle='#efffff';g.fillRect(Math.round(x)-1,Math.round(y)-r,1,1);
  }
 },
 a681_reloj(g,M,t){
  const cx=M.cx,cy=(M.minY+M.maxY)/2,r=Math.max(28,M.bodyW*.6+14);
  a681Orbit(g,cx,cy,r,r*.85,-t*.3,'#6a4934',4);a681Orbit(g,cx,cy,r-3,r*.85-3,-t*.3,'#f0ba7a',1);
  for(let j=0;j<12;j++){const a=j/12*A681_TAU+t*.3;A2line(g,[[cx+Math.cos(a)*(r-3),cy+Math.sin(a)*(r*.85-3)],[cx+Math.cos(a)*(r+3),cy+Math.sin(a)*(r*.85+3)]],j%3?'#b47c46':'#eafff7',2);}
  A2line(g,[[cx,cy],[cx+Math.cos(t)*r*.68,cy+Math.sin(t)*r*.58]],'#c7fcf2',2);
  A2line(g,[[cx,cy],[cx+Math.cos(-t*.2)*r*.45,cy+Math.sin(-t*.2)*r*.38]],'#edb373',2);
  for(const [side,phase] of [[-1,0],[1,Math.PI]]){const x=cx+side*(r+3),y=cy+Math.sin(t*.6+phase)*15;
   a681Orbit(g,x,y,7,7,t,'#d49b58',2);for(let j=0;j<6;j++){const a=t*side+j/6*A681_TAU;A2line(g,[[x+Math.cos(a)*5,y+Math.sin(a)*5],[x+Math.cos(a)*10,y+Math.sin(a)*10]],'#ffd493',2);}
  }
 },
 a681_aurora(g,M,t){
  const w=Math.max(28,M.bodyW*.65+10),base=M.maxY+3,h=M.bodyH+22,cols=['#62e7c4','#5ebef4','#dd8beb','#9ff5dd'];
  for(let j=0;j<7;j++){
   const pts=[],side=j%2?1:-1;
   for(let k=0;k<=20;k++){const p=k/20;pts.push([M.cx+side*(w*(.5+(j%3)*.2)+Math.sin(p*5+t*1.4+j)*6),base-p*h]);}
   g.globalAlpha=.25;A2line(g,pts,cols[j%4],7);g.globalAlpha=.8;A2line(g,pts,cols[(j+1)%4],2);
  }g.globalAlpha=1;
  for(let j=0;j<6;j++){const a=t*.3+j*A681_TAU/6;A2flake(g,M.cx+Math.cos(a)*(w+4),M.minY+Math.sin(a)*10,cols[j%4]);}
 },
 a681_lava(g,M,t){
  const w=Math.max(28,M.bodyW*.6+12),base=M.maxY+3;
  a681Orbit(g,M.cx,base,w,7,t*.3,'#b13726',3);a681Orbit(g,M.cx,base,w*.8,4,-t*.3,'#ffc364',1);
  for(let j=0;j<8;j++){
   const a=t*.4+j*A681_TAU/8,x=M.cx+Math.cos(a)*w,y=(M.minY+M.maxY)/2+Math.sin(a)*(M.bodyH*.5+7),r=4+j%3;
   A2poly(g,[[x-r,y-2],[x-2,y-r],[x+r,y-2],[x+r-1,y+r],[x-r+1,y+r-1]],'#21232c');
   A2line(g,[[x-r,y],[x-1,y+1],[x+1,y-r+2],[x+r-1,y-2]],j%2?'#ff6c34':'#ffc263',2);
  }
  for(let j=0;j<9;j++){const p=(t*.38+j/9)%1;g.fillStyle=j%2?'#ffb359':'#ff5334';g.fillRect(Math.round(M.cx+(j%2?1:-1)*(w*.5+j%4*3)),Math.round(base-p*(M.bodyH+22)),1,3);}
 },
 a681_festival(g,M,t){
  const w=Math.max(30,M.bodyW*.6+14),base=M.maxY+4,h=M.bodyH+20,cols=['#f67679','#6de6d6','#ffd17a','#c7adff'];
  for(const side of [-1,1]){
   const pts=[];for(let j=0;j<=20;j++){const p=j/20;pts.push([M.cx+side*(w+Math.sin(t*2+p*8)*4),base-p*h]);}A2line(g,pts,side<0?'#f67679':'#6de6d6',2);
   const x=M.cx+side*(w-3),y=M.minY+6+Math.sin(t*1.5+side)*3;
   A2poly(g,[[x-4,y-5],[x+4,y-5],[x+6,y],[x+4,y+6],[x-4,y+6],[x-6,y]],'#d44e67');A2line(g,[[x-3,y-4],[x-3,y+5]],'#ffd17a',2);g.fillStyle='#ffd17a';g.fillRect(Math.round(x)-1,Math.round(y)+7,2,5);
  }
  for(let j=0;j<12;j++){const p=(t*.22+j/12)%1,x=M.cx+Math.sin(j*2.3+t)*(w+3),y=M.minY-12+p*(h+15);g.fillStyle=cols[j%4];g.fillRect(Math.round(x),Math.round(y),j%2?2:3,j%2?4:2);}
 }
});
const AURA681_ART={dragon:AURA681_DRAGON,zorro:AURA681_ZORRO,serafin:AURA681_SERAFIN,sakura:AURA681_SAKURA,abismo:AURA681_ABISMO};
for(const [key,img] of Object.entries(AURA681_ART)){
 const paint=function(g,M,t){
  if(!img.naturalWidth)return;
  const frame=Math.floor(t*(OPT.on?4:6))%4,cols=2,sx=Math.round(frame%cols*img.naturalWidth/2),sy=Math.round(Math.floor(frame/cols)*img.naturalHeight/2),sw=Math.round((frame%cols+1)*img.naturalWidth/2)-sx,sh=Math.round((Math.floor(frame/cols)+1)*img.naturalHeight/2)-sy;
  const pulse=1+Math.sin(t*2)*.012,w=Math.min(158,Math.max(92,M.bodyW+58))*pulse,h=Math.min(162,Math.max(92,M.bodyH+35))*pulse;
  g.imageSmoothingEnabled=true;g.globalAlpha=.92;
  g.drawImage(img,sx,sy,sw,sh,M.cx-w/2,M.maxY+12-h,w,h);
 };
 paint.hd=true;AURA2['a681_'+key]=paint;
 img.addEventListener('load',()=>WDA.effects.clear());
 if(img.pk)pkImg(img);
}
if(typeof GSIS!=='undefined')GSIS.unshift(['auras681','✦ '+L2('Diez auras nuevas en el Armario','Ten new Wardrobe auras'),()=>[
 L2('Armario › Auras: cinco efectos dibujados por el motor y cinco con arte animado de inspiración anime y fantasía. Se compran con el oro existente y se equipa una a la vez.','Wardrobe › Auras: five engine-drawn effects and five animated anime/fantasy-inspired artworks. Buy with existing gold and equip one at a time.'),
 ...AURA681_IDS.map(id=>COS_AURAS[id].n+' · '+fmt(COS_AURAS[id].pr)+' '+L2('oro','gold')),
 L2('Son cosméticos: no dan daño, defensa, vida ni bonos. La compra queda guardada por personaje y el aura se muestra en multijugador. «Ver» no cobra oro.','Cosmetic only: no damage, defence, health or bonuses. Purchases are saved per character and auras appear in multiplayer. Preview costs no gold.')
],()=>null]);
