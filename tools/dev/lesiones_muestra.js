// Visual proposal only. Calls the live game's original drawHero and HD pipeline;
// no global overrides, injury rules, saves, stats, inputs or updater changes.
const INJURY_SAMPLE_STATES = ['sano','pierna','brazo','piernas','brazos','mixta'];
function injurySample(L,dir,state,frame=0,moving=true){
 const p=new Pix(48,48);p.t=new Uint8Array(48*48);
 const look={...L,weapon:null,back:null,head:null,scarf:null,mirror:false};
 drawHero(p,look,dir,'idle',0);
 const M=p.meta,S=L.btS||{},B={...BODYP.normal,...S},side=M.side,up=M.up,d=dir==='left'?-1:1;
 const q=hdDetail(p,hdMats(look));hdOrn(q,p,look);
 const out=new Pix(128,112),X=8,Y=4,ground=46,phase=moving?Math.sin(frame*Math.PI/2):0,crawl=state==='piernas'||state==='mixta';
 const armBroken=state==='brazo'||state==='brazos'||state==='mixta',bothArms=state==='brazos';
 const legBroken=state==='pierna';
 const scale=2,hipY=crawl?(side?37:39):M.legTop,neckY=crawl?(side?33:34):M.torsoTop;
 const hipX=crawl&&side?M.cx-d*4:M.cx;
 const shoulderX=crawl&&side?hipX+d*(M.th-1):M.cx;
 const lean=legBroken?phase*.6:0;
 const bob=crawl?(moving?Math.abs(phase)*.45:0):(legBroken?Math.max(0,phase)*.8:0);
 // Rigid torso rotation in profile. Only torso perspective changes in front/back.
 const torsoMap=(x,y)=>{
  if(!crawl)return [x+lean,y+bob];
  if(side){const a=d*Math.PI*.37,rx=x-M.cx,ry=y-M.legTop;return [hipX+Math.cos(a)*rx-Math.sin(a)*ry,hipY+Math.sin(a)*rx+Math.cos(a)*ry+bob];}
  return [x,neckY+(y-M.torsoTop)*.5+bob];
 };
 const neck=torsoMap(M.hx,M.torsoTop),headDX=neck[0]-M.hx,headDY=neck[1]-M.torsoTop;
 // Copy native head/hair pixels at an integer translation: never flatten the face.
 const copy=(tags,fn)=>{for(let y=0;y<q.h;y++)for(let x=0;x<q.w;x++){const i=y*q.w+x;if(!q.d[i]||!tags.includes(q.t[i]))continue;const [nx,ny]=fn(x/2,y/2);out.set(Math.round((nx+X)*2),Math.round((ny+Y)*2),q.d[i]);}};
 // A shaded jointed strip, using the current garment's native palette.
 const segment=(a,b,w,pal,back=false)=>{
  let vx=b[0]-a[0],vy=b[1]-a[1],len=Math.hypot(vx,vy)||1,nx=-vy/len,ny=vx/len;
  const steps=Math.ceil(len*2);
  for(let j=0;j<=steps;j++){const t=j/steps;for(let k=-w;k<=w;k+=.5){const u=(k+w)/(w*2||1),c=pal[back?1:u<.24?3:u>.76?1:2]||pal[2];
    const x=a[0]+vx*t+nx*k,y=a[1]+vy*t+ny*k;out.set(Math.round((x+X)*2),Math.round((y+Y)*2),c);
  }}
 };
 const dot=(pt,r,pal)=>{out.tg=0;out.ball((pt[0]+X)*2,(pt[1]+Y)*2,r*2,r*2,pal.slice(1));};
 const wrap=(a,b,w)=>{segment(a,b,w+0.15,P5(['#606776','#9ba7b7','#d5dde4','#eff3ed','#ffffff']));const vx=b[0]-a[0],vy=b[1]-a[1];for(const t of [.25,.6]){const z=[a[0]+vx*t,a[1]+vy*t];out.hl(Math.round((z[0]+X-w)*2),Math.round((z[1]+Y)*2),Math.max(2,Math.round(w*3)),C('#aebac6'));}};
 const skin=L.skin,cloth=L.top.m,legPal=L.bot.m,boot=L.feet.m;
 const joints={legs:[],arms:[]};
 const leg=(i,back)=>{
  const sg=i===0?-1:1,lw=(S.lw||B.lw||3),lh=(S.lh||B.lh||8),spread=Math.max(2,(M.tw-lw)/2-1);
  let hip,knee,ankle,toe;
  if(crawl&&side){hip=[hipX+sg*.6,hipY+sg*.4];knee=[hipX-d*(lh*.5),ground-4+sg*.7];ankle=[hipX-d*(lh+2),ground-2+sg*.7];toe=[ankle[0]-d*2,ground-1+sg*.7];}
  else if(crawl){const sign=up?1:-1;hip=[M.cx+sg*spread*.65,hipY];knee=[hip[0]+sg*1.5,hipY+sign*2+1];ankle=[hip[0]+sg*2.3,hipY+sign*5+2];toe=[ankle[0]+sg,ankle[1]+1];}
  else {const injured=legBroken&&i===1,step=injured?0:phase*(side?2:1)*(i===0?1:-1),x=side?M.cx+sg*.8:M.cx+sg*spread;
   hip=[x+lean,M.legTop+bob];knee=[x+(injured?(side?-d*2:sg*.7):step*.4)+lean,M.legTop+lh*.5+bob];
   ankle=[x+(injured?(side?-d*3:sg*1.3):step)+lean,ground-2-(injured?2.2:Math.max(0,step)*.35)];toe=[ankle[0]+(side?d*2:sg*.7),ankle[1]+1];
  }
  joints.legs.push({hip,knee,ankle,injured:legBroken&&i===1||crawl});
  segment(hip,knee,lw*.45,legPal,back);dot(knee,lw*.44,legPal);segment(knee,ankle,lw*.42,legPal,back);segment(ankle,toe,lw*.5,boot,back);
  if(legBroken&&i===1||crawl)wrap([knee[0]*.65+ankle[0]*.35,knee[1]*.65+ankle[1]*.35],[knee[0]*.15+ankle[0]*.85,knee[1]*.15+ankle[1]*.85],lw*.47);
 };
 const arm=(i,back)=>{
  const sg=i===0?-1:1,aw=(S.aw||B.aw||2),al=(S.al||B.al||6),injured=armBroken&&(i===1||bothArms),spread=M.tw/2+aw*.45;
  let shoulder,elbow,hand;
  if(crawl&&side){shoulder=[shoulderX+sg*.6,neckY+1+bob];elbow=[shoulder[0]+d*2,ground-6+sg*.5];hand=[shoulder[0]+d*(3+(moving?phase*sg*2:0)),ground-1+sg*.5];}
  else if(crawl){shoulder=[M.cx+sg*spread,neckY+1+bob];elbow=[shoulder[0]+sg*1.4,ground-5];hand=[shoulder[0]+sg*(1.6+phase*.7),ground-1-(up?2:0)];}
  else {shoulder=[side?M.cx+sg*.75:M.cx+sg*spread,M.torsoTop+1+bob];elbow=[shoulder[0]+(side?d:sg*.35),shoulder[1]+al*.55];hand=[shoulder[0]+(side?phase*sg*1.5:phase*sg*.5),shoulder[1]+al];}
  if(injured){elbow=[shoulder[0]+(side?-d*1.1:sg*.6),shoulder[1]+al*.55];hand=[side?shoulder[0]+d*3:M.cx-sg*1.3,shoulder[1]+al*.43];}
  joints.arms.push({shoulder,elbow,hand,injured});
  const sleeve=L.top.k==='swim'||L.top.k==='warpaint'?skin:cloth;
  segment(shoulder,elbow,aw*.48,sleeve,back);dot(elbow,aw*.48,sleeve);segment(elbow,hand,aw*.46,skin,back);dot(hand,aw*.53,skin);
  if(injured){wrap(elbow,hand,aw*.53);const sling=P5(['#384453','#626f80','#a7b7c6','#d2dfe4','#f4f4ed']);
   segment([shoulder[0],shoulder[1]-.5],[hand[0],hand[1]+1],.45,sling);segment(elbow,[hand[0],hand[1]+1],aw*.65,sling);
  }
 };
 // Rear limbs, torso, near limbs, then unchanged native head and hair.
 leg(0,side);leg(1,false);arm(0,side||up);
 copy([2],torsoMap);
 arm(1,false);
 if(!side&&!up&&state==='brazos')arm(0,false);
 copy([5,6,7],(x,y)=>[x+Math.round(headDX*2)/2,y+Math.round(headDY*2)/2]);
 out.outline(OUTL,false);
 // Native healthy reference, same offset/ground as the proposal.
 if(state==='sano'){
  const normal=new Pix(48,48);normal.t=new Uint8Array(48*48);drawHero(normal,look,dir,moving?'walk':'idle',frame%4);normal.outline(OUTL,false);
  const hd=hdDetail(normal,hdMats(look));hdOrn(hd,normal,look);out.d.fill(0);for(let y=0;y<hd.h;y++)for(let x=0;x<hd.w;x++)out.set(x+X*2,y+Y*2,hd.d[y*hd.w+x]);
 }
 return {c:out.canvas(),joints,head:{dx:Math.round(headDX*2)/2,dy:Math.round(headDY*2)/2},source:q,meta:M,offset:[X,Y]};
}
Object.assign(window,{INJURY_SAMPLE_STATES,injurySample});
