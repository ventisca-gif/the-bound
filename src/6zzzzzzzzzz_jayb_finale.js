const SKYJ_FINALE_AT=[365,93], SKYJ_GORO='df683_goro';
skyjLoot('enelFinal',SKYJ_GORO,.12,10);

function skyjStoryCrew(p,run){
 const mask=dawnCrewMask(p);
 if(run?.map!==G.map)return mask;
 const wanted=run.stage===4?2:run.stage===6?24:run.stage===7?1:0;
 let result=wanted&dawnCrewAvailable(p);
 if(!result)return mask;
 for(let i=0;i<DAWN_CREW.length&&dawnCrewCount(result)<CREW_LANDING_LIMIT;i++)if(mask&(1<<i))result|=1<<i;
 return result;
}
SKYJ_SCENES.ohm=['Ohm',L2('Zoro: Su espada se alarga como una nube. Cúbreme mientras busco un hueco entre las púas.','Zoro: His sword extends like cloud. Cover me while I find a gap in the spikes.')];
SKYJ_SCENES.rematch[1]=L2('Enel encierra el brazo de Luffy en una bola de oro y lo derriba del Maxim. Usopp y Sanji cubren la salida de Nami. Luffy vuelve arrastrando el oro, mientras Enel se convierte en Amaru.','Enel traps Luffy’s arm in a gold ball and knocks him off the Maxim. Usopp and Sanji cover Nami’s escape. Luffy comes back dragging the gold as Enel assumes Amaru form.');
SKYJ_SCENES.bell[1]=L2('Luffy estira el brazo y lanza la bola de oro. El golpe vence a Enel y hace sonar la campana de Shandora. Abajo, Cricket escucha.','Luffy stretches his arm and swings the gold ball. The blow defeats Enel and rings Shandora’s bell. Far below, Cricket hears it.');
function skyjCanFinish(run=SKYJ_RUN.active){
 if(!run?.finish||run.closing||run.owner!==G.P||run.map!==G.map||G.P.dead||CINE.on)return false;
 return dist2(G.P.x,G.P.y,...dawnPx(SKYJ_FINALE_AT))<105**2;
}
XACT.skyj_gold_finish=[L2('Dar la señal a Luffy · Rifle Dorado','Signal Luffy · Golden Rifle'),'sword',()=>{
 const run=SKYJ_RUN.active;
 if(!skyjCanFinish(run))return;
 run.closing=true;
 skyjCine('bell',()=>{
  if(SKYJ_RUN.active!==run||run.owner!==G.P||run.map!==G.map)return;
  run.committing=true;killMob(run.boss);
 });
}];
hookAround('interactTarget',(next,...args)=>skyjCanFinish()
 ?{kind:'xact',label:XACT.skyj_gold_finish[0],icon:'sword',o:{xact:'skyj_gold_finish'}}:next(...args));
hookBefore('killMob',m=>{
 const run=SKYJ_RUN.active;
 if(run?.boss!==m||m.mid!==skyjBoss('enelFinal')||run.committing)return;
 if(!run.finish){
  run.finish=true;m.hp=1;m.busyT=1e5;m.stun=1e5;m.skyjStrikeAt=0;setAnim(m,'hurt');
  G.P.target=null;showBoss(null);
  setWp({m:SKYJ_ID,loc:SKYJ_FINALE_AT,t:L2('Campana de Shandora','Shandora’s Bell')});
  G.P.wp.skyj=true;
  banner(L2('Amaru derrotado','Amaru defeated'),L2('Acércate a la campana y da la señal a Luffy.','Approach the bell and signal Luffy.'));
 }
 return HOOK_SKIP;
});
hookBefore('hitMob',m=>SKYJ_RUN.active?.finish&&SKYJ_RUN.active.boss===m?HOOK_SKIP:undefined);
function skyjNativeCrew(g,id,dir,x,y,w,anim='idle',frame=0){
 const a=npcAtlas(id),h=w*a.fh/a.fw,col=(a.idx[anim]??a.idx.idle)+frame;
 atlasBlit(g,a,col,DIRI[dir],x-w/2,y-h,w,h);
}
function skyjProp(g,key,x,y,w){
 const im=SKYJ_IMAGES[key];
 if(!im)return;
 const h=w*im.height/im.width;
 g.drawImage(im,x-w/2,y-h,w,h);
}
function skyjMaximScene(g,t,key){
 const climax=key==='bell';
 cnR(g,climax?'#83c9e9':'#263758',0,0,256,144);
 for(let i=0;i<15;i++){
  const x=((i*39-t*(3+i%4))%284+284)%284-16,y=22+i*17%107;
  cnR(g,climax?'#d7f5ff':'#5d7599',x,y,30+i%5*4,5);
 }
 cnR(g,'#73573f',14,111,234,20);cnR(g,'#bb9565',14,111,234,4);
 for(let i=0;i<17;i++)cnR(g,'#8e6c50',17+i*14,116,1,13);
 if(key==='ohm'){
  const im=SKYJ_IMAGES.ohm;
  if(im)g.drawImage(im,384,576,192,192,137,31,94,94);
  skyjNativeCrew(g,SHELLS_CAST_IDS.zoro,'right',89,119,67,'atk',2);
  cnR(g,'#bfd7e4',106,85,42,2);return;
 }
 if(climax){
  const p=clamp((t-.8)/2,0,1),x=69+p*121,y=87-Math.sin(p*Math.PI)*23;
  skyjProp(g,'shandoraBell',206,115,91);
  g.save();g.translate(71,87);g.rotate(Math.atan2(y-87,x-71));
  cnR(g,'#eab382',0,-2,Math.hypot(x-71,y-87),4);g.restore();
  skyjNativeCrew(g,SHELLS_CAST_IDS.luffy,'right',61,119,74,'atk',2);
  skyjProp(g,'goldBall',x,y+18,40);
  const amaru=SKYJ_IMAGES.amaru;
  if(amaru&&p<.98){g.save();g.globalAlpha=1-p*.72;g.drawImage(amaru,384,0,192,192,112,16,105,105);g.restore();}
  if(p>.87)cnR(g,'#fff1ad',187,79,36,3);
  return;
 }
 const amaru=SKYJ_IMAGES.amaru;
 if(amaru)g.drawImage(amaru,384,0,192,192,124,12,116,116);
 skyjNativeCrew(g,SHELLS_CAST_IDS.luffy,'right',64,117,72,'atk',1);
 skyjProp(g,'goldBall',83,109,42);
 if(G.P?.syrupUsopp)skyjNativeCrew(g,SYRUP_USOPP,'right',29,112,50,'atk',1);
 if(G.P?.baratieSanji)skyjNativeCrew(g,BAR_SANJI,'right',101,120,53,'atk',1);
}
for(const key of ['ohm','rematch','bell'])CN_SC['skyj_'+key]=(g,t)=>skyjMaximScene(g,t,key);
WORLD_DRAW.push((cx,cy)=>{
 if(!G.map?.skypiea)return;
 const [x,y]=dawnPx(SKYJ_FINALE_AT);
 if(x<cx-130||x>cx+VW+130||y<cy-120||y>cy+VH+120)return;
 skyjProp(ctx,'shandoraBell',x-cx,y-cy,128);
});
hookAfter('drawEnt',(_,e,cx,cy)=>{
 if(e.id!==SHELLS_CAST_IDS.luffy||!e.dawnCrew||!G.map?.skypiea||SKYJ_RUN.active?.stage!==7)return;
 const [dx,dy]=DIRV[e.dir]||DIRV.down,x=e.x-cx+dx*17,y=e.y-cy-9+dy*7;
 skyjProp(ctx,'goldBall',x,y,26);
});
hookAround('df683Sprite',(next,c,id,frame,x,y,w,h,alpha,phase)=>{
 const d=DF683_IDS[id],im=SKYJ_IMAGES.goroFx;
 if(d?.kind!=='goro'||!im)return next(c,id,frame,x,y,w,h,alpha,phase);
 const pulse=[.78,.92,1,.88][clamp(frame|0,0,3)];
 c.save();c.globalAlpha*=((alpha??1)*pulse);c.imageSmoothingEnabled=false;
 const ww=w*pulse,hh=h*pulse;
 c.drawImage(im,d.row*192,0,192,192,x-ww/2,y-hh/2,ww,hh);
 c.restore();return true;
});
hookAround('iconHTML',(next,spec,size=32,extra='')=>{
 if(spec[0]!==SKYJ_GORO||!SKYJ_IMAGES.goroFruit)return next(spec,size,extra);
 return '<img class="ico '+esc(extra)+'" src="'+SKYJ_BITMAPS.goroFruit+'" width="'+size+'" height="'+size+'" alt="">';
});
hookAround('dfTabHow',(next,kind)=>{
 const info=next(kind);
 if(kind!=='goro'||!info)return info;
 return {...info,where:info.where+' '+L2('También la suelta Enel en Skypiea.','Enel also drops it in Skypiea.'),
 chance:info.chance+' '+L2('Amaru: 12 % por victoria, garantía en la décima.','Amaru: 12% per win, guaranteed by the tenth.')};
});

hookAround('drawEnt',(next,e,cx,cy)=>{
 if(e.mid!==skyjBoss('enelFinal')||!e.atlas?.frames?.cast||e.anim!=='atk'||e.skyjMove==='amaruPalm'||!e.skyjStrikeAt||G.t>e.skyjStrikeAt+.22)return next(e,cx,cy);
 const original=e.anim,frame=e.af;
 e.anim='cast';e.af=G.t>=e.skyjStrikeAt-.08?1:0;
 try{return next(e,cx,cy);}finally{e.anim=original;e.af=frame;}
});
