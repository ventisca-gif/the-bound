// 6.78: generated HD effects, separate from body sprites and gameplay hitboxes.
function tmSkillFx678(row,x,y,size,ang=0,dur=0.45,opts={}) {
  addFx({type:'tm678',row,x,y,size,ang,dur,...opts});
}
function tmPaintFx678(c,row,col,x,y,size,angle=0,alpha=1) {
  if(!TM_VFX678_SHEET.naturalWidth)return false;
  const s=TM_VFX678_FRAMES[row]?.[clamp(col,0,3)];if(!s)return false;
  c.save();c.translate(x,y);c.rotate(angle);c.globalAlpha*=alpha;
  c.imageSmoothingEnabled=true;
  c.drawImage(TM_VFX678_SHEET,...s,-size/2,-size*s[3]/s[2]/2,size,size*s[3]/s[2]);
  c.restore();return true;
}
hookAround('drawFx',(next,f,cx,cy)=>{
  if(f.type!=='tm678')return next(f,cx,cy);
  const P=f.follow;
  // Persistent wing/shield layers disappear as soon as their actual buff ends.
  if(P&&(!tmActive(P)||P.dead||tmFormId(P)!==f.form||!P.buffs?.some(b=>b.id===f.buff&&b.t>0))){f.done=true;return;}
  const k=clamp(f.t/f.dur,0,0.999),phase=f.loop?(f.t*10)%4:k*4;
  const x=P?P.x:f.x,y=P?P.y+(f.oy||0):f.y;
  const col=Math.floor(phase),fade=f.loop?0.55:Math.min(1,(1-k)*4);
  // Directional effects face the attack; ground/pulse effects keep the map plane.
  tmPaintFx678(ctx,f.row,col,x-cx,y-cy,f.size,f.ang||0,fade);
});
hookAround('drawProj',(next,e,cx,cy)=>{
  if(e.art!=='tmspit'||!TM_VFX678_SHEET.naturalWidth)return next(e,cx,cy);
  tmPaintFx678(ctx,0,Math.floor(e.t*16)%3,e.x-cx,e.y-cy-e.z,38,e.ang);
});
// Eight different icons now match the eight actual effects.
const TM_VFX678_ICONS=new Map();
function tmVfxIcon678(row,col) {
  const key=row+':'+col;if(TM_VFX678_ICONS.has(key))return TM_VFX678_ICONS.get(key);
  if(!TM_VFX678_SHEET.naturalWidth)return '';
  const cv=mkCanvas(40,40);tmPaintFx678(cv.getContext('2d'),row,col,20,20,40);
  const url=cv.toDataURL();TM_VFX678_ICONS.set(key,url);return url;
}

// Also release persistent effects offscreen, without depending on rendering.
function tmCleanFx678() {
  for(const f of G.fx)if(f.type==='tm678'&&f.follow){
    const P=f.follow;
    if(P!==G.P||P.dead||!tmActive(P)||tmFormId(P)!==f.form||!P.buffs?.some(b=>b.id===f.buff&&b.t>0))f.done=true;
  }
}
hookAfter('tmToggle',tmCleanFx678);
hookAfter('updatePlayer',tmCleanFx678);
