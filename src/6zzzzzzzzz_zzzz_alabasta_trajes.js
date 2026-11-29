// Generated costume frames match the game's four-view atlas and preserve its actor anchors.
const AL_CREW_IMAGES={},AL_CREW_SRC_W=240,AL_CREW_SRC_H=192;
const AL_CREW_KEYS=new Map([[AL_LUF,'luffy'],[SHELLS_CAST_IDS.zoro,'zoro'],[BAR_SANJI,'sanji'],
 [SYRUP_USOPP,'usopp'],[DR_CH,'chopper'],[AL_ROBIN,'robin']]);
for(const [key,src] of Object.entries(AL_CREW_IMAGE_DEFS))a47Load(src,im=>{
 AL_CREW_IMAGES[key]=im;
 for(const e of G.ents)if(AL_CREW_KEYS.get(e.id)===key)e.alWear=null;
});
function alCrewGeneratedAtlas(id,original,painted){
 const im=AL_CREW_IMAGES[AL_CREW_KEYS.get(id)],a=original;
 if(!im||a.idx.walk===undefined||a.idx.atk===undefined)return painted;
 const {fw,fh,idx}=a,cols=a.img.width/fw;
 const hd=mkCanvas(a.img.width*2,a.img.height*2),g=hd.getContext('2d',{willReadFrequently:true});
 const W=fw*2,H=fh*2;
 g.imageSmoothingEnabled=false;
 g.drawImage(painted.hd||painted.img,0,0,hd.width,hd.height);
 const hdRow=a.hd&&a.dawnPixels?a.hd:a.img,source=mkCanvas(hdRow.width,hdRow.height),s=source.getContext('2d',{willReadFrequently:true});
 const scale=hdRow.width/a.img.width;
 s.drawImage(hdRow,0,0);
 const frames=[[idx.idle,0],[idx.idle+1,0],[idx.walk,1],[idx.walk+1,0],[idx.walk+2,2],[idx.walk+3,0]];
 for(const [pos,dir] of ['down','up','left','right'].entries()){
  const row=DIRI[dir],pixels=s.getImageData(idx.idle*fw*scale,row*fh*scale,fw*scale,fh*scale).data;
  let top=fh*scale,bottom=0;
  for(let y=0;y<fh*scale;y++)for(let x=0;x<fw*scale;x++){
   if(pixels[(y*fw*scale+x)*4+3]<127)continue;
   top=Math.min(top,y);bottom=Math.max(bottom,y);
  }
  if(bottom<=top)continue;
  const width=AL_CREW_SRC_W,height=AL_CREW_SRC_H;
  const ratio=Math.min((W-4)/width,((bottom-top)*2/scale)/164);
  const w=width*ratio,h=height*ratio;
  const x=a.ax*2-w/2,y=bottom*2/scale-(height-10)*ratio;
  for(const [col,frame] of frames){
   if(col>=cols)continue;
   const bob=col===idx.idle+1?-1:0;
   g.clearRect(col*W,row*H,W,H);
   g.save();try{
    g.beginPath();g.rect(col*W,row*H,W,H);g.clip();
    g.drawImage(im,pos*width,frame*height,width,height,
     Math.round(col*W+x),Math.round(row*H+y+bob),Math.round(w),Math.round(h));
   }finally{g.restore();}
  }
 }
 const img=mkCanvas(a.img.width,a.img.height),base=img.getContext('2d');
 base.imageSmoothingEnabled=false;base.drawImage(hd,0,0,img.width,img.height);
 return {...painted,img,hd,hdL:{},dawnPixels:true,alCrewGenerated:true};
}

const AL_CREW_ATTACK_IMAGES={},AL_CREW_ATTACK_BOUNDS=new WeakMap();
for(const [key,src] of Object.entries(AL_CREW_ATTACK_DEFS))a47Load(src,im=>{AL_CREW_ATTACK_IMAGES[key]=im;});

function alCrewAttackBounds(a,dir){
 let views=AL_CREW_ATTACK_BOUNDS.get(a);
 if(!views){views=new Map();AL_CREW_ATTACK_BOUNDS.set(a,views);}
 if(views.has(dir))return views.get(dir);
 const {fw,fh}=a,c=mkCanvas(fw,fh),g=c.getContext('2d',{willReadFrequently:true});
 g.drawImage(a.img,(a.idx.idle||0)*fw,DIRI[dir]*fh,fw,fh,0,0,fw,fh);
 const pixels=g.getImageData(0,0,fw,fh).data;
 let top=fh,bottom=0;
 for(let y=0;y<fh;y++)for(let x=0;x<fw;x++){
  if(pixels[(y*fw+x)*4+3]<127)continue;
  top=Math.min(top,y);bottom=Math.max(bottom,y);
 }
 const bounds={bottom,ratio:(bottom-top)/164};
 views.set(dir,bounds);
 return bounds;
}

function alCrewAttackFrame(e,cx,cy){
 const a=e.atlas,pose=e.crewPose,art=AL_CREW_ATTACK_IMAGES[AL_CREW_KEYS.get(e.id)];
 if(!e.alOutfit||!a||!pose||!art||e.dying||e.flash>0||e.freeze>0||
  G.t<pose.start+.16||G.t>pose.end-.12)return false;
 const dir=['down','up','left','right'].indexOf(e.dir),row=pose.index;
 const W=AL_CREW_SRC_W,H=AL_CREW_SRC_H;
 if(dir<0||row<0||(row+1)*H>art.height)return false;
 const {bottom,ratio}=alCrewAttackBounds(a,e.dir);
 if(ratio<=0)return false;
 const width=W*ratio,height=H*ratio;
 const x=e.x-cx-width/2,y=e.y-cy-(e.z||0)-a.ay+bottom-(H-10)*ratio;
 ctx.drawImage(art,dir*W,row*H,W,H,Math.round(x),Math.round(y),Math.round(width),Math.round(height));
 return true;
}
