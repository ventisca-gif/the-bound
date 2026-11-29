// Cosmetic overlays are applied to copies of finished native frames, with garment/face masks.
const BATTLE_RENDER685={ids:new WeakMap(),seq:0,frames:new Map(),max:96};
function battlePut685(q,x,y,color,a=1,allow=()=>true){x=Math.round(x);y=Math.round(y);if(x<0||y<0||x>=q.w||y>=q.h)return;const i=y*q.w+x,old=q.d[i];if(uA(old)>180&&allow(i,x,y))q.d[i]=uMix(old,color,a);}
function battlePatch685(q,x,y,rx,ry,color,a,allow){for(let yy=Math.floor(y-ry);yy<=Math.ceil(y+ry);yy++)for(let xx=Math.floor(x-rx);xx<=Math.ceil(x+rx);xx++){const r=(xx-x)**2/(rx*rx)+(yy-y)**2/(ry*ry);if(r<=1)battlePut685(q,xx,yy,color,a*(1-r*.45),allow);}}
function battleScratch685(q,x,y,len,dir,allow,metal=false){const dark=C(metal?'#444554':'#7b3443'),light=C(metal?'#c6bdb7':'#bc6b72');for(let k=0;k<len;k++){const xx=x+k*dir,yy=y+Math.floor(k*.55);battlePut685(q,xx,yy,dark,.8,allow);battlePut685(q,xx,yy-1,light,.45,allow);}}
function battleNative685(q,p,L,level){
 const M=p.meta;if(!M||!q.t)return;const sx=q.w/p.w,sy=q.h/p.h,skin=new Set((L.skin||M.sk||[]).map(c=>c>>>0)),purple=C('#684472');
 const body=(i)=>[1,2,3,4,9].includes(q.t[i]),face=(i)=>q.t[i]===5&&skin.has(q.d[i]>>>0);
 const rawFace=q.d.slice();const faceSafe=(i)=>q.t[i]===5&&skin.has(rawFace[i]>>>0);
 // Choose occupied pixels by anatomical tag so dresses, armour and future garments work without a registry.
 const candidates=[];for(let y=Math.round(M.torsoTop*sy);y<Math.min(q.h,M.base*sy);y++)for(let x=0;x<q.w;x++){const i=y*q.w+x;if(body(i)&&uA(q.d[i])>180)candidates.push([x,y,q.t[i]]);}
 const targets=[[M.tx0+M.tw*.22,M.torsoTop+M.th*.62,2],[M.tx0+M.tw*.75,M.torsoTop+M.th*.8,2],[M.cx-3,M.legTop+(M.base-M.legTop)*.55,1],[M.cx+3,M.legTop+(M.base-M.legTop)*.3,1],[M.tx0-1,M.torsoTop+M.th*.4,3],[M.tx0+M.tw+1,M.torsoTop+M.th*.55,3]];
 if(M.up)targets.unshift([M.cx,M.torsoTop+M.th*.58,4]);
 let mark=0;for(const [tx,ty,tag] of targets.slice(0,level===1?3:level===2?4:6)){
  let best=null,dist=1e9;for(const c of candidates){if(c[2]!==tag)continue;const d=(c[0]-tx*sx)**2+(c[1]-ty*sy)**2;if(d<dist){best=c;dist=d;}}
  if(!best)continue;const [x,y]=best,metal=L.top?.k==='plate'||L.bot?.k==='greaves';battleScratch685(q,x,y,level>=3?5:3,mark++%2?-1:1,body,metal);
  if(level>=2&&tag!==2)battlePatch685(q,x,y+2,2.2+(level===4?1:0),1.5,purple,.45,i=>body(i)&&skin.has(rawFace[i]>>>0));
 }
 if(!M.up){const cheekX=(M.side?M.hx+M.d*3.5:M.hx+3)*sx,cheekY=(M.hy+FACE.ey+3)*sy;
  if(level>=2)battlePatch685(q,cheekX,cheekY,2.1,1.6,purple,level===4?.65:.5,faceSafe);
  if(level>=1)battleScratch685(q,cheekX-1,cheekY-1,level>=3?4:2,M.d||1,faceSafe);
  if(level>=3){const mx=(M.side?M.hx+(M.d<0?-6:5):M.hx)*sx,my=(Math.round(M.hy)+FACE.ey+FACE.mouth)*sy,lipSafe=(i,x,y)=>faceSafe(i)||(q.t[i]===5&&Math.abs(x-mx)<=2&&Math.abs(y-my)<=1);
   for(const [dx,dy] of [[0,0],[0,1],[M.side?M.d:1,1],...(level===4?[[0,2]]:[])])battlePut685(q,mx+dx,my+dy,C(dy?'#9d3445':'#c4505b'),.9,lipSafe);
  }
 }
 return {changed:q.d.reduce((n,c,i)=>n+(c!==rawFace[i]),0),meta:M};
}
function battlePose685(q,pose,L,level){
 const M=pose.meta,[X,Y]=pose.offset,convert=([x,y])=>[(x+X)*2,(y+Y)*2],body=(i)=>uA(q.d[i])>180,purple=C('#684472');
 for(const joint of [...pose.joints.arms,...pose.joints.legs]){const a=joint.elbow||joint.knee,b=joint.hand||joint.ankle,[x,y]=convert([(a[0]+b[0])*.5,(a[1]+b[1])*.5]);battleScratch685(q,x,y,level>=3?5:3,1,body);if(level>=2)battlePatch685(q,x,y+2,2.5,1.5,purple,.42,body);}
 const head=pose.head,faceMask=new Set(),source=pose.source,skin=new Set(L.skin||M.sk||[]);
 for(let y=0;y<source.h;y++)for(let x=0;x<source.w;x++){const i=y*source.w+x;if(source.t[i]===5&&skin.has(source.d[i])){const xx=Math.round(x+(X+head.dx)*2),yy=Math.round(y+(Y+head.dy)*2);faceMask.add(yy*q.w+xx);}}
 const face=i=>faceMask.has(i),cx=(M.hx+head.dx+X)*2,ey=(M.hy+head.dy+Y+FACE.ey+3)*2;
 if(!M.up){if(level>=2)battlePatch685(q,cx+(M.side?M.d*7:6),ey,2.2,1.5,purple,.5,face);battleScratch685(q,cx+(M.side?M.d*5:4),ey-1,3,1,face);if(level>=3){battlePut685(q,cx+(M.side?M.d*8:1),ey+2,C('#b74755'),.9,face);battlePut685(q,cx+(M.side?M.d*8:2),ey+3,C('#8f2e3e'),.9,face);}}
}
function battleGeneric685(q,level){let x0=q.w,y0=q.h,x1=0,y1=0;for(let y=0;y<q.h;y++)for(let x=0;x<q.w;x++)if(uA(q.d[y*q.w+x])>180){x0=Math.min(x0,x);x1=Math.max(x1,x);y0=Math.min(y0,y);y1=Math.max(y1,y);}if(x1<=x0)return;
 const allow=()=>true;for(const [fx,fy] of [[.4,.55],[.6,.73],...(level>=2?[[.3,.66],[.65,.45]]:[])]){const x=x0+(x1-x0)*fx,y=y0+(y1-y0)*fy;battleScratch685(q,x,y,level>=3?5:3,1,allow);if(level>=2)battlePatch685(q,x,y+2,2.5,1.8,C('#684472'),.45,allow);}
}
function battleFrame685(A,dir,anim='idle',frame=0,level=1){
 if(!A?.img||!level)return null;dir=DIRS.includes(dir)?dir:'down';anim=A.idx[anim]===undefined?'idle':anim;frame=clamp(Math.floor(frame)||0,0,(A.frames?.[anim]||ANIMS[anim]?.[1]||1)-1);
 let id=BATTLE_RENDER685.ids.get(A);if(!id){id=++BATTLE_RENDER685.seq;BATTLE_RENDER685.ids.set(A,id);}const key=id+':'+dir+':'+anim+':'+frame+':'+level;
 if(BATTLE_RENDER685.frames.has(key)){const f=BATTLE_RENDER685.frames.get(key);BATTLE_RENDER685.frames.delete(key);BATTLE_RENDER685.frames.set(key,f);return f;}
 let q,p=null;const L=A.hdL;let native=false;
 if(A.injPose){const c=A.injPose.c,raw=c.getContext('2d').getImageData(0,0,c.width,c.height);q=new Pix(c.width,c.height);q.d.set(new Uint32Array(raw.data.buffer));battlePose685(q,A.injPose,A.injPose.look||{skin:A.injPose.meta.sk},level);}
 else if(L&&A.hdDraw&&A.fw===48&&A.fh===48){native=true;const mirror=dir==='right'&&L.mirror!==false;p=new Pix(A.fw,A.fh);p.t=new Uint8Array(p.w*p.h);p.tg=0;A.hdDraw(p,L,mirror?'left':dir,anim,frame);p.outline(OUTL,false);const mask=hdDetail(p,hdMats(L));hdOrn(mask,p,L);const c=mkCanvas(A.fw*2,A.fh*2),x=c.getContext('2d');x.imageSmoothingEnabled=false;hdEnsure(A,A.idx[anim]+frame,DIRI[dir],true);atlasBlit(x,A,A.idx[anim]+frame,DIRI[dir],0,0,c.width,c.height);q=new Pix(c.width,c.height);q.d.set(new Uint32Array(x.getImageData(0,0,c.width,c.height).data.buffer));if(mirror)q.flipX();q.t=mask.t;battleNative685(q,p,L,level);if(mirror)q.flipX();}
 else {const c=mkCanvas(A.fw*2,A.fh*2),x=c.getContext('2d');x.imageSmoothingEnabled=false;atlasBlit(x,A,A.idx[anim]+frame,DIRI[dir],0,0,c.width,c.height);q=new Pix(c.width,c.height);q.d.set(new Uint32Array(x.getImageData(0,0,c.width,c.height).data.buffer));battleGeneric685(q,level);}
 const c=q.canvas(),img=mkCanvas(A.fw,A.fh*4),x=img.getContext('2d');x.imageSmoothingEnabled=false;for(let row=0;row<4;row++)x.drawImage(c,0,row*A.fh,A.fw,A.fh);
 const F={...A,img,idx:{},frames:{},hdL:null,hd:null,hdX:null,hdDone:null,battle685:c,battleNative:native,blitHD(x,col,row,px,py,w,h){x.drawImage(c,0,0,c.width,c.height,px,py,w,h);}};for(const a in A.idx){F.idx[a]=0;F.frames[a]=1;}
 BATTLE_RENDER685.frames.set(key,F);while(BATTLE_RENDER685.frames.size>BATTLE_RENDER685.max)BATTLE_RENDER685.frames.delete(BATTLE_RENDER685.frames.keys().next().value);return F;
}
hookAround('drawEnt',(next,e,...args)=>{if(!e||e!==G.P&&e.type!=='remote'||e.dead||e.dying||e.downed||e.dn||e.riding||e.rd||SETTINGS.tear===false)return next(e,...args);
 const level=e===G.P?battleLevel685(e):e.battleLevel685|0,A=e.atlas;if(!level)return next(e,...args);const F=battleFrame685(A,e.dir,e.anim,e.af,level);if(!F)return next(e,...args);e.atlas=F;try{return next(e,...args);}finally{e.atlas=A;}});
hookAfter('drawEnt',(_,e,cx,cy)=>{if(!e||e!==G.P&&e.type!=='remote'||e.dead||e.dn||e.map!==G.map?.id)return;const active=e===G.P?e.buffs?.some(b=>b.id==='adrenalina685'&&b.t>0):e.ad685;if(!active)return;ctx.save();try{ctx.strokeStyle='#ffd18a';ctx.globalAlpha=.45+Math.sin(G.t*8)*.15;ctx.lineWidth=1;ctx.beginPath();ctx.ellipse(e.x-cx,e.y-cy-1,10,4,0,0,Math.PI*2);ctx.stroke();}finally{ctx.restore();}});
