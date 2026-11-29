// Full-resolution lossless sheets, separate from every native character/body atlas.
const DF683_ART={hie:DF683_ART_HIE,goro:DF683_ART_GORO,suna:DF683_ART_SUNA,nikyu:DF683_ART_NIKYU,ito:DF683_ART_ITO};
function df683Sprite(c,id,frame,x,y,w,h,alpha=1){
 const D=DF683_IDS[id],im=D&&DF683_ART[D.kind];if(!im?.naturalWidth)return false;
 frame=clamp(frame|0,0,3);const bounds=D.kind==='nikyu'?[0,314,610,880,1254]:null;
 const sx=Math.round(frame*im.naturalWidth/4),sy=bounds?bounds[D.row]:Math.round(D.row*im.naturalHeight/4),ex=Math.round((frame+1)*im.naturalWidth/4),ey=bounds?bounds[D.row+1]:Math.round((D.row+1)*im.naturalHeight/4);
 c.save();try{c.globalAlpha*=alpha;c.imageSmoothingEnabled=true;c.drawImage(im,sx,sy,ex-sx,ey-sy,x-w/2,y-h/2,w,h);}finally{c.restore();}return true;
}
function df683Draw(c,f,cx,cy){
 const D=DF683_IDS[f.id];if(!D)return;const theme=DF683[D.kind],p=clamp(f.t/f.dur,0,1),delay=f.delay||0;
 let x=f.x-cx,y=f.y-cy;
 if(f.follow){const e=f.follow;if(e.dead||e.dying||e.dn||e.map!==G.map.id||(e===G.P?e.fruit!==D.kind:e.df683!==D.kind))return;
  if(e===G.P?(!(e.df683GuardHP>0)||e.df683GuardUntil<=G.t):!e.df683g)return;x=e.x-cx;y=e.y-cy;
 }
 c.save();try{
  const fade=p>.86?(1-p)/.14:1;c.globalAlpha*=Math.max(0,fade);
  if(f.mode==='line'||f.mode==='volley'){
   const length=f.length||140,cycle=f.mode==='volley'?(f.t*4)%1:p,travel=Math.min(length,12+cycle*length*1.45),frame=cycle<.18?0:cycle<.42?1:cycle<.86?2:3;
   c.translate(x,y-13);c.rotate(f.angle||0);
   const width=D.kind==='ito'?104:D.kind==='nikyu'?74:92,height=D.kind==='ito'?54:D.kind==='suna'?50:64;
   if(!df683Sprite(c,f.id,frame,travel,0,width,height)){
    c.strokeStyle=theme.color;c.lineWidth=4;c.beginPath();c.moveTo(0,0);c.lineTo(travel,0);c.stroke();
   }
  }else{
   const r=f.r||45,charge=delay>0&&f.t<delay,progress=charge?f.t/delay:1;
   c.strokeStyle=theme.color;c.globalAlpha*=charge?.35+.45*progress:.55;c.lineWidth=1.2;c.beginPath();c.ellipse(x,y,r,r/1.22,0,0,Math.PI*2);c.stroke();c.globalAlpha/=charge?.35+.45*progress:.55;
   let frame=charge?Math.min(1,Math.floor(progress*2)):p>.86?3:f.dur>1.6?1+Math.floor(f.t*7)%2:2;
   if(f.mode==='guard')frame=p<.1?0:p>.92?3:1+Math.floor(f.t*5)%2;
   const guard=f.mode==='guard',w=guard?77:r*2.55,h=guard?70:r*2.15;
   if(!df683Sprite(c,f.id,frame,x,y-(guard?20:12),w,h,guard?.82:1)){
    c.fillStyle=theme.color;c.globalAlpha*=.25;c.beginPath();c.ellipse(x,y,r*.8,r*.6,0,0,7);c.fill();
   }
  }
 }finally{c.restore();}
}
hookAround('drawFx',(next,f,cx,cy)=>f?.type==='df683'?df683Draw(ctx,f,cx,cy):next(f,cx,cy));
// Native 16px icons match the existing inventory and skill bar, with unique item keys for map caches.
hookAround('genIcon',(next,spec)=>{
 const fruit=DF683_KEYS.find(k=>DF683[k].item===spec[0]),skill=spec[0]==='df683skill'&&DF683_IDS[spec[1]],kind=fruit||skill?.kind;if(!kind)return next(spec);
 const D=DF683[kind],p=new Pix(16,16),dark=C(D.shade),mid=C(D.color),light=C(D.light),ink=C('#282334');
 if(fruit){
  p.ell(8,10,5.5,5,mid);p.ell(6,8,3.3,3.3,light);p.ell(10,12,3.7,2.3,dark);p.vl(8,1,4,C('#416a37'));p.line(8,2,12,1,C('#72a75a'));
  for(const [x,y] of [[5,7],[9,6],[7,11],[11,10]]){p.line(x,y,x+2,y,dark);p.set(x+2,y+1,dark);p.set(x+1,y+2,dark);}
  if(kind==='nikyu'){p.ell(8,11,2.3,1.7,light);for(const x of [4,7,10,12])p.ell(x,8,1,1.3,light);}
  if(kind==='goro'){p.line(9,5,6,10,light);p.line(6,10,10,9,light);p.line(10,9,7,14,light);}
  if(kind==='hie')for(const [dx,dy] of [[-1,0],[0,1],[1,1]])p.line(8-dx*4,10-dy*4,8+dx*4,10+dy*4,light);
 }else{
  const row=skill.row;p.ell(8,8,6,6,ink);
  if(row===0){p.line(3,12,12,3,mid);p.line(4,12,13,3,light);p.line(4,11,5,14,dark);}
  if(row===1){p.line(2,8,12,8,mid);p.line(9,4,14,8,light);p.line(14,8,9,12,light);p.line(1,6,6,6,dark);}
  if(row===2){p.ell(8,9,5,4,dark);p.ell(8,8,4,3,mid);p.line(4,12,4,4,light);p.line(12,12,12,4,light);p.line(4,4,12,4,light);}
  if(row===3){for(let i=0;i<8;i++){const a=i*Math.PI/4;p.line(8,8,8+Math.cos(a)*6,8+Math.sin(a)*6,mid);}p.ball(8,8,3,3,[dark,mid,light]);}
  if(kind==='nikyu'){p.ell(8,9,2.3,2,light);p.set(5,6,light);p.set(8,5,light);p.set(11,6,light);}
 }
 p.outline(OUTL,false);return p;
});
