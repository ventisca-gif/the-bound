// Drum keepsake and conversations aboard the Going Merry.
const DR_LUF_GIFT='c_dr_luffy_parka';
fitKind('body','drum_plaid',(p,a,s)=>{
 const {tx0,tw,torsoTop:y,th,side,up,cx}=a;
 p.rect(tx0,y,tw,th,s.m[2]);
 for(let row=1;row<th-1;row++){
  for(let col=0;col<tw;col++){
   const plaidX=side?col+a.d:col;
   const stripe=(plaidX+6)%4===1,band=row%4===1;
   if(stripe||band)p.set(tx0+col,y+row,stripe&&band?s.s[0]:s.m[stripe?1:3]);
  }
 }
 p.hl(tx0,y,tw,s.s[3]);
 p.hl(tx0,y+th-1,tw,s.s[2]);
 if(!up&&!side)for(let dy=2;dy<th-1;dy+=3)p.set(cx,y+dy,s.s[0]);
});
cosm(DR_LUF_GIFT,L2('Abrigo de Luffy · Drum','Luffy’s Drum Coat'),'body',
 ()=>({k:'drum_plaid',m:SY.oro,s:SY.crema}),{src:L2('Regalo de Luffy en el Going Merry tras vencer a Wapol','Gift from Luffy on the Going Merry after defeating Wapol')});

MB_CREW.push([DR_CH,11,8,'down',P=>!!P.drumChopper]);

const DR_MERRY_TALKS=[
 [DR_LUF,ORANGE_NAMI,L2('De vuelta del castillo','Back from the castle'),
  L2('Al bajar pensé que iba a echar de menos la nieve. Ahora echo de menos la sopa.','On the way down I thought I’d miss the snow. Now I miss the soup.'),
  L2('Gracias por llevarme hasta arriba, Luffy. La próxima vez, deja que Sanji lleve las provisiones.','Thanks for carrying me up there, Luffy. Next time, let Sanji carry the supplies.')],
 [ORANGE_NAMI,SHELLS_CAST_IDS.zoro,L2('La ruta entre la nieve','The route through the snow'),
  L2('Dibujé el sendero de Dalton aquí. ¿Ves la marca que dice «muelle»?','I drew Dalton’s trail here. See the mark that says “pier”?'),
  L2('La veo. Y en mi defensa, la otra marca también parecía un muelle.','I see it. In my defense, the other mark looked like a pier too.')],
 [SHELLS_CAST_IDS.zoro,BAR_SANJI,L2('Guardia en cubierta','Deck watch'),
  L2('Voy a vigilar a proa. Ese viento trae nieve otra vez.','I’ll watch the bow. That wind is bringing snow again.'),
  L2('Llévate esta taza antes de salir. Es caldo. Si lo llamas té, me la devuelves.','Take this cup before you go. It’s broth. Call it tea and you give it back.')],
 [BAR_SANJI,SYRUP_USOPP,L2('La sopa del Merry','The Merry’s soup'),
  L2('La olla está en la cocina. ¿Puedes llevarle una porción a Nami?','The pot is in the galley. Can you take Nami a bowl?'),
  L2('¡Una misión de alto riesgo! El capitán ya va por su tercer intento de interceptarla.','A high-risk mission! The captain is already on his third attempt to intercept it.')],
 [SYRUP_USOPP,DR_CH,L2('El botiquín de a bordo','The ship’s medicine kit'),
  L2('Te hice un cierre para el botiquín. Así no saldrán volando las vendas si el Merry se inclina.','I made a clasp for your medicine kit. The bandages won’t fly out if the Merry tilts.'),
  L2('¡Gracias! Te guardé vendas extra. Ya vi dónde dejaste las piedras del tirachinas.','Thanks! I saved you extra bandages. I saw where you left the slingshot stones.')],
 [DR_CH,DR_LUF,L2('El nuevo médico','The new doctor'),
  L2('¿Puedo poner mi botiquín cerca del comedor? Así podré atenderlos a todos.','Can I keep my medicine kit near the dining room? I’ll be able to look after everyone there.'),
  L2('¡Sí! Y cuando termines, ven a cenar con nosotros. Te guardamos un sitio.','Yes! And when you’re done, come have dinner with us. We saved you a seat.')]
];
function drMerryTalk(npc,talk){
 const [a,b,,lineA,lineB]=talk;
 const showSpeaker=id=>{
  $('#dname').textContent=NPCS[id].n;
  drawPortrait($('#dport'),npcAtlas(id));
 };
 showSpeaker(a);
 mbSay(a,lineA,lineA);
 typeText(lineA);
 setOpts([{label:L2('Escuchar a ','Listen to ')+NPCS[b].n,fn:()=>{
  showSpeaker(b);
  mbSay(b,lineB,lineB);
  typeText(lineB);
  setOpts([{label:L2('Volver','Back'),fn:()=>{showSpeaker(npc.id);dialogMenu(null,true);}}]);
 }}]);
}
DLG_HOOKS.push((npc,opts)=>{
 const P=G.P;
 if(!P.drumRuns||!(G.map?.merryBajo||npc.aboard&&dawnCrewAtHelm()))return;
 if(npc.id===DR_LUF&&!P.wardrobe?.includes(DR_LUF_GIFT))opts.unshift({
  label:L2('Pedir el abrigo de Drum','Ask for the Drum coat'),icon:['hanger'],fn:()=>{
   if(G.P!==P||!P.drumRuns||!giveCosmetic(DR_LUF_GIFT))return;
   typeText(L2('Toma. Quedará en tu Armario, en Torso. ¡Te va a hacer falta la próxima vez que nieve!','Here you go. You’ll find it under Wardrobe, in Torso. You’ll need it the next time it snows!'));
  }
 });
 const crew=new Set(DAWN_CREW.filter((_,i)=>dawnCrewAvailable(P)&(1<<i)).map(([id])=>id));
 for(const talk of DR_MERRY_TALKS){
  const [a,b,title]=talk;
  if((npc.id===a||npc.id===b)&&crew.has(a)&&crew.has(b))opts.push({
   label:title,icon:['talk'],fn:()=>drMerryTalk(npc,talk)
  });
 }
});
