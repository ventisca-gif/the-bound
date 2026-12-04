// 7.33 · Píxeles de la lámina de invierno y vistas de las recompensas.
{   // desde la 7.35 vale para las dos ediciones (antes solo APK original)
  const decoded=new Map(), icons=new Map(), sledFrames=new Map();
  const art=id=>{
    if(!WINTER_PX[id]) return null;
    if(!decoded.has(id)){
      const [w,h,packed]=WINTER_PX[id], bytes=Uint8ClampedArray.from(atob(packed),c=>c.charCodeAt(0));
      const c=mkCanvas(w,h);
      c.getContext('2d').putImageData(new ImageData(bytes,w,h),0,0);
      decoded.set(id,{w,h,bytes,c});
    }
    return decoded.get(id);
  };
  const paintedId=(id,dir=0)=>{
    if(!id?.startsWith('c_pd_ascua_')&&!id?.startsWith('c_pd_acebo_')) return id;
    return id.slice(2)+'_'+dir;
  };
  const premium=k=>typeof k==='string'&&(/^c_p[fd]_/.test(k));
  // Keep the original per-frame fit and shape. Map the illustrated pixels over the
  // actual tinted cloth/metal, so skin and hair retain their original pixels.
  for(const [id,D] of Object.entries(COSM)){
    if(!premium(id)||!art(paintedId(id)))continue;
    const old=D.vis;
    D.vis=function(app){return {...old(app),winterArt:id};};
  }
  hookAfter('drawHero',(_,p,L)=>{
    const A=p.meta;
    if(!A||!L)return;
    const dir=DIRI[A.dir]||0;
    for(const [slot,V] of [['body',L.top],['legs',L.bot],['feet',L.feet],['back',L.back]]){
      if(!V?.winterArt)continue;
      // Large back motifs are already anchored to the engine's cape and wings.
      // Keep those silhouettes and apply the palette only in the garment pixels.
      const sprite=art(paintedId(V.winterArt,dir));
      const palette=slot==='back'?V.o:V.m;
      if(!sprite||!palette?.length)continue;
      const top=slot==='back'?A.torsoTop-4:slot==='body'?A.torsoTop:slot==='legs'?A.legTop:A.base-5;
      const base=slot==='body'?A.legTop-1:slot==='legs'?A.base-2:A.base;
      const M=w29Mask(p,A,palette,top,base);
      if(!M.length)continue;
      const left=Math.min(...M.map(q=>q[0])), right=Math.max(...M.map(q=>q[0]));
      const y0=Math.min(...M.map(q=>q[1])), y1=Math.max(...M.map(q=>q[1]));
      for(const [x,y] of M){
        const u=Math.round((x-left)/Math.max(1,right-left)*(sprite.w-1));
        const v=Math.round((y-y0)/Math.max(1,y1-y0)*(sprite.h-1));
        const i=(v*sprite.w+u)*4;
        const [r,g,b,a]=sprite.bytes.subarray(i,i+4);
        if(a<120)continue;
        // Reject skin from the illustration where a crop includes part of a hand.
        if(r>180&&g>125&&r-g>27&&g-b>15&&b>90)continue;
        p.set(x,y,uMix(p.get(x,y),rgbU(r,g,b,255),.78));
      }
    }
  });
  function isolatedCosmetic(id){
    const D=COSM[id];
    const {slot}=D;
    const item={kind:'cos',slot,id};
    const a=fitDraw(fitLook(item,'m',0,true),slot==='back'?'up':'down','idle',0);
    const b=fitDraw(fitLook(item,'m',0,false),slot==='back'?'up':'down','idle',0);
    for(let i=0;i<a.d.length;i++)if(a.d[i]===b.d[i])a.d[i]=0;
    return a.canvas();
  }
  function thumb(id){
    if(!icons.has(id)){
      const c=art(paintedId(id))?.c || isolatedCosmetic(id);
      const g=c.getContext('2d'), rgba=g.getImageData(0,0,c.width,c.height).data;
      let x0=c.width,y0=c.height,x1=-1,y1=-1;
      for(let y=0;y<c.height;y++)for(let x=0;x<c.width;x++)if(rgba[(y*c.width+x)*4+3]>55){
        x0=Math.min(x0,x);x1=Math.max(x1,x);y0=Math.min(y0,y);y1=Math.max(y1,y);
      }
      const out=mkCanvas(Math.max(1,x1-x0+1),Math.max(1,y1-y0+1));
      if(x1>=x0)out.getContext('2d').drawImage(c,-x0,-y0);
      icons.set(id,out.toDataURL());
    }
    return icons.get(id);
  }
  const thumbTag=id=>'<img class="tdpx" alt="" src="'+thumb(id)+'">';
  hookAround('w28Thumb',(next,slot,id)=>premium(id)&&COSM[id]?.slot===slot ? thumb(id) : next(slot,id));
  hookAround('p2Thumb',(next,r)=>{
    const [type,id]=r;
    if(type==='cos'&&premium(id))return thumbTag(id);
    if(type==='skin'&&art(String(id)))return thumbTag(String(id));
    if(type==='aura'&&COS_AURAS[id]){
      return '<canvas class="tdpx tdMiniAura" width="192" height="176" data-td-aura="'+id+'" aria-label="'+esc(COS_AURAS[id].n)+'"></canvas>';
    }
    if(type==='mnt'&&id==='pd_trineo_hd'){
      return '<img class="tdpx tdSleigh" alt="" data-td-sleigh src="'+genMount(id,'left',0).c.toDataURL()+'">';
    }
    return next(r);
  });

  const bobs=[0,-1,0,1];
  hookAfter('genMount',(base,id,dir,f)=>{
    if(id!=='pd_trineo_hd')return;
    const key=dir+':'+f;
    if(sledFrames.has(key))return sledFrames.get(key);
    const side=dir==='left'||dir==='right', up=dir==='up';
    const image=art(side?'sled0':up?'sled2':'sled1');
    if(!image)return base;
    const c=mkCanvas(side?73:37,side?43:52);
    const g=c.getContext('2d');
    g.imageSmoothingEnabled=false;
    const bob=bobs[f%4]||0;
    const ax=side?49:18, ay=side?45:48;
    if(side){
      const p=new Pix(36,40);
      nvReindeerSide(p,5,13+bob,f,false);
      p.outline(OUTL);
      g.drawImage(p.canvas(),0,0);
      g.strokeStyle='#dd9c4f';g.lineWidth=1;
      g.beginPath();g.moveTo(23,22+bob);g.lineTo(35,28+bob);g.stroke();
      g.drawImage(image.c,32,12+bob);
    }else{
      if(!up){
        const p=new Pix(37,52);
        nvReindeerFront(p,18,35+bob,f,false,false);
        p.outline(OUTL);g.drawImage(p.canvas(),0,0);
      }
      g.drawImage(image.c,5,12+bob);
    }
    const lightX=side?65:25, lightY=up?16:19;
    g.fillStyle=['#c77e3a','#fff0b0','#e8aa52','#fff8ca'][f%4];
    g.fillRect(lightX,lightY+bob,1,1);
    const foreground=mkCanvas(c.width,c.height);
    const fg=foreground.getContext('2d');
    const belt=(side?27:up?24:29)+bob;
    const lx=side?32:5;
    fg.drawImage(c,lx,belt,image.w,c.height-belt,lx,belt,image.w,c.height-belt);
    const out={c,ax,ay,foreground,rideZ:6-bob};
    sledFrames.set(key,out);
    return out;
  });
  const style=document.createElement('style');
  style.textContent='.tdpx{display:block;image-rendering:pixelated;width:52px;height:48px;object-fit:contain;margin:auto}.tdSleigh{width:100%;max-width:104px}.tdMiniAura{width:62px;height:54px}.tdtrack .p2th{display:grid;place-items:center}';
  document.head.append(style);
  let prevLoop=0;
  hookAfter('tdRender',(_,B)=>{
    cancelAnimationFrame(prevLoop);
    const shop=B.querySelector('.tdw');
    const sled=B.querySelector('[data-td-sleigh]');
    const auras=[...B.querySelectorAll('[data-td-aura]')];
    if(!shop||(!sled&&!auras.length))return;
    const P=G.P,L=heroLook(P.cls,normApp(P.app),{},{
      head:'base',body:'c_pd_acebo_body',legs:'c_pd_acebo_legs',feet:'c_pd_acebo_feet'
    },{hideHelm:1});
    L.weapon=null;L.back=null;
    const A=buildAtlas(L,['walk'],drawHero);
    const frames=Array.from({length:4},(_,i)=>genMount('pd_trineo_hd','left',i).c.toDataURL());
    let last=-1;
    const draw=t=>{
      if(!shop.isConnected)return;
      const tick=Math.floor(t/145);
      if(tick!==last){
        if(sled)sled.src=frames[tick%4];
        for(const cv of auras)if(!cv.checkVisibility||cv.checkVisibility())cosAuraPaintPreview(cv,A,cv.dataset.tdAura,t/1000,'down');
        last=tick;
      }
      prevLoop=requestAnimationFrame(draw);
    };
    prevLoop=requestAnimationFrame(draw);
  });
}
