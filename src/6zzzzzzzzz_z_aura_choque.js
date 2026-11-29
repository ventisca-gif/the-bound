// Simultaneous casts use presence on both transports. Only the winner sends a normal PvP hit.
const CQ_WINDOW686=1.4, CQ_DURATION686=3, CQ_FINISH686=2;
const CQ_UI686={cast:null,match:null,fx:null,button:null};
function cqEligible686(r) {
  const p=G.P;
  return p&&r&&pvpOn()&&r.pvp&&r.map===p.map&&r.id&&!r.dead&&!r.dn&&!p.dead&&!p.downed&&!p.ghost
    && !G.map?.spirit && G.map?.id!==ALLA_ID && !G.map?.tortuga
    && dist2(p.x,p.y,r.x,r.y)<=cqRadius(volRank())**2;
}
function cqBegin686(r, remoteCast, boss) {
  const p=G.P;
  const cast=CQ_UI686.cast;
  if(!cast||cast.used||cast.map!==p.map||G.t-cast.time>CQ_WINDOW686||CQ_UI686.match)return;
  if(!boss&&!cqEligible686(r))return;
  cast.used=true;
  const id=boss?'shanks': [NET.myId+':'+cast.id,r.id+':'+remoteCast].sort().join('|');
  CQ_UI686.match={id,peer:r?.id,map:p.map,boss,start:G.t,score:0,other:0,lastTap:-Infinity,cast:cast.id,remoteCast,finished:false,otherFinished:false};
  CQ_UI686.fx={map:p.map,x:(r.x+p.x)/2,y:(r.y+p.y)/2,until:G.t+CQ_DURATION686};
  netPresence(true);
}
function cqShanks686(m) {
  m.clashAura686=G.t+1.4;
  const p=G.P;
  if(p&&!p.dead&&m.map===p.map&&dist2(p.x,p.y,m.x,m.y)<=210**2) cqBegin686(m,null,m);
}
function cqCast686() {
  const p=G.P;
  if(!p||p.dead||p.downed||p.ghost)return;
  CQ_UI686.cast={id:Date.now(),time:G.t,map:p.map,used:false};
  const boss=G.ents.find(e=> e.mid===SH_BOSS&&e.map===p.map&&!e.dying&&e.clashAura686>=G.t&&dist2(e.x,e.y,p.x,p.y)<=210**2);
  if(boss){cqBegin686(boss,null,boss);return;}
  const remote=[...G.remote.values()].filter(r=>cqEligible686(r)&&r.cast686&&G.t-r.cast686.time<=CQ_WINDOW686)
    .sort((a,b)=>a.cast686.time-b.cast686.time||a.id.localeCompare(b.id))[0];
  if(remote)cqBegin686(remote,remote.cast686.id);
  netPresence(true);
}
hookAfter('cqCast',()=>cqCast686());
hookAfter('extraPresence',(_,o)=>{
  const c=CQ_UI686.cast,m=CQ_UI686.match;
  if(c&&c.map===G.P?.map&&G.t-c.time<=CQ_WINDOW686)o.cc686=c.id;
  if(m&&!m.boss&&m.map===G.P?.map)o.cm686=[m.id,m.score,m.finished?1:0];
  const f=CQ_UI686.fx;if(f&&f.until>G.t&&f.map===G.P?.map)o.cf686=[f.x,f.y];
});
// PvP flags are assigned by socialRecv after extraRecv, so use the native packet flag.
hookAfter('extraRecv',(_,r,pr)=>{
  if(!Number.isSafeInteger(pr.cc686)||pr.cc686<=0){if(r.cast686&&G.t-r.cast686.time>CQ_WINDOW686)r.cast686=null;}
  else if(r.lastCast686!==pr.cc686){r.lastCast686=pr.cc686;r.cast686={id:pr.cc686,time:G.t};}
  if(pr.pvp&&r.cast686&&G.t-r.cast686.time<=CQ_WINDOW686){
    const old=r.pvp;r.pvp=true;
    try{cqBegin686(r,r.cast686.id);}finally{r.pvp=old;}
  }
  const m=CQ_UI686.match,s=pr.cm686;
  if(m&&!m.boss&&r.id===m.peer&&Array.isArray(s)&&s.length===3&&s[0]===m.id&&Number.isInteger(s[1])&&s[1]>=m.other&&s[1]<=30&&(s[2]===0||s[2]===1)&&!m.otherFinished){
    m.other=s[1];m.otherFinished=s[2]===1;
  }
  const f=pr.cf686;
  if(Array.isArray(f)&&f.length===2&&f.every(Number.isFinite)&&dist2(f[0],f[1],r.x,r.y)<=210**2)
    r.clashFx686={x:f[0],y:f[1],until:G.t+.45};
  else r.clashFx686=null;
});
function cqTap686() {
  const m=CQ_UI686.match;
  if(!m||G.paused||m.finished||G.t-m.start>=CQ_DURATION686||G.t-m.lastTap<.10)return;
  m.score=Math.min(30,m.score+1);m.lastTap=G.t;netPresence(true);
}
function cqResult686(m) {
  const p=G.P;
  const opponent=m.boss||[...G.remote.values()].find(r=>r.id===m.peer);
  const enemy=m.boss?Math.min(18,9+Math.floor(volRank()/2)):m.other;
  if(m.score>enemy&&opponent) {
    if(m.boss){if(!opponent.dying)hitMob(opponent,p.S.atk*2.5,{stun:1});}
    else if(cqEligible686(opponent)){PVP.lastHit.delete(opponent.id);pvpHit(opponent,p.S.atk*2);}
  }else if(m.boss&&m.score<enemy&&!opponent.dying)hurtPlayer(opponent.atk*.6,{lv:opponent.lv});
  const label=m.score===enemy?L2('Empate','Tie'):m.score>enemy?L2('Ganaste el choque','You won the clash'):L2('Perdiste el choque','You lost the clash');
  banner(label,m.score+' · '+enemy);
}
V33_TICKS.push(()=>{
  const m=CQ_UI686.match,b=CQ_UI686.button,p=G.P;
  if(!m)return;
  if(!p||m.map!==p.map||p.dead||p.downed||(!m.boss&&!pvpOn())){
    CQ_UI686.match=null;if(b)b.hidden=true;return;
  }
  const elapsed=G.t-m.start;
  if(!m.finished&&elapsed>=CQ_DURATION686){m.finished=true;netPresence(true);}
  if(!m.resolved&&m.finished&&(m.boss||m.otherFinished)){
    m.resolved=true;cqResult686(m);
  }
  // Keep publishing the final count briefly so a slightly later peer can finish too.
  if(elapsed>=CQ_DURATION686+CQ_FINISH686){
    if(!m.resolved)toast(L2('Choque cancelado: falta el resultado del rival.','Clash canceled: missing opponent result.'),'info');
    CQ_UI686.match=null;if(b)b.hidden=true;netPresence(true);return;
  }
  if(!CQ_UI686.button){
    const button=document.createElement('button');button.id='cqClash686';button.className='btn gold';
    button.style.cssText='position:absolute;z-index:12;bottom:24%;left:50%;transform:translateX(-50%);pointer-events:auto;touch-action:manipulation';
    button.onclick=cqTap686;$('#hud').appendChild(button);CQ_UI686.button=button;
  }
  const button=CQ_UI686.button;
  button.hidden=m.finished||G.paused;
  button.textContent=L2('¡Empuja!','Push!')+' '+m.score+' · '+Math.max(1,Math.ceil(CQ_DURATION686-elapsed))+' s';
});
function cqDraw686(f,cx,cy){
  const x=f.x-cx,y=f.y-cy-12,t=G.t;
  ctx.save();
  ctx.strokeStyle='#f9ad81';ctx.lineWidth=2;
  for(let i=0;i<3;i++){ctx.beginPath();ctx.ellipse(x,y,10+i*8+Math.sin(t*10)*3,5+i*5,0,0,7);ctx.stroke();}
  for(let i=0;i<8;i++){cqBolt(x,y,i*Math.PI/4+t*2,24+Math.sin(t*13+i)*12,i*9+Math.floor(t*13));ctx.strokeStyle=i%2?'#ff6254':'#b0bbff';ctx.lineWidth=3;ctx.stroke();ctx.strokeStyle='#25192a';ctx.lineWidth=1;ctx.stroke();}
  ctx.restore();
}
WORLD_DRAW.push((cx,cy)=>{
  const f=CQ_UI686.fx;
  if(f&&f.map===G.map?.id&&f.until>G.t)cqDraw686(f,cx,cy);
  else {
    const r=[...G.remote.values()].find(e=>e.map===G.map?.id&&e.clashFx686?.until>G.t);
    if(r)cqDraw686(r.clashFx686,cx,cy);
  }
});
GSIS.unshift(['choque686',L2('Choque del Conquistador','Conqueror Clash'),()=>[
  L2('Activa el Aura del Conquistador cerca de Shanks mientras prepara la suya, o cerca de otro jugador con PvP activo en ambos. Tienes un margen de 1,4 segundos.','Cast Conqueror’s Aura near Shanks as he prepares his, or near another player with PvP enabled on both sides. The overlap window is 1.4 seconds.'),
  L2('Pulsa Empuja durante tres segundos. Gana quien consiga más pulsaciones. En empate no hay daño. Funciona en salas online y por WiFi local.','Tap Push for three seconds. Whoever lands more taps wins. Ties deal no damage. Works in online rooms and over local WiFi.')
],()=>null]);
