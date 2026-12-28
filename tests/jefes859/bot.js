// Corre dentro del juego. Juega con las funciones propias del juego (moverse, basicAttack, useSkill, pociones, misiones…).
var BOT={extra:0,log:[],why:{},gear:[],deaths:[],lvT:{1:0},lvK:{1:0},lvG:{1:0},off:1,safeLv:0,zone:null,camp:null,ready:new Map(),black:new WeakMap(),mode:'hunt',q:null,stuckT:0,path:null,pi:0,buyT:0,fails:{},qpost:{},matSec:0,travSec:0,townSec:0,questSec:0,gate:{},potUsed:0,react:0,fight:{},seen:{}};
var $$orig=document.querySelector.bind(document);
{ // DOM ligero: el juego no necesita la página para jugar, solo que sus elementos existan
 const M=new Map();const CL=()=>{const s=new Set();return{add:(...a)=>a.forEach(x=>s.add(x)),remove:(...a)=>a.forEach(x=>s.delete(x)),toggle:(x,f)=>{const v=f===undefined?!s.has(x):!!f;v?s.add(x):s.delete(x);return v},contains:x=>s.has(x),replace(){}}};
 class FE{constructor(tag,id){this.tagName=(tag||'DIV').toUpperCase();this.nodeName=this.tagName;this.id=id||'';this.hidden=false;this.style=new Proxy({setProperty(){},removeProperty(){},getPropertyValue(){return ''}},{get:(t,k)=>k in t?t[k]:'',set:(t,k,v)=>(t[k]=v,true)});this.classList=CL();this.dataset={};this.children=[];this.childNodes=[];this._h='';this.textContent='';this.value='';this.className='';this.isConnected=true;this.parentNode=null;this.clientWidth=300;this.clientHeight=200;this.offsetWidth=60;this.offsetHeight=30;this.scrollTop=0;this.scrollHeight=100;this.width=64;this.height=64;this.own=[];this.attrs={}}
  set innerHTML(v){for(const k of this.own)M.delete(k);this.own=[];this._h='';this._ids(String(v))}get innerHTML(){return this._h}
  _ids(v){for(const m of v.matchAll(/\bid="([\w-]+)"/g)){M.set(m[1],new FE('div',m[1]));this.own.push(m[1])}}
  insertAdjacentHTML(p,v){this._ids(String(v))}insertAdjacentElement(p,e){return this.appendChild(e)}
  appendChild(e){if(e){e.parentNode=this;e.isConnected=true;if(e.id&&!M.has(e.id))M.set(e.id,e)}return e}append(...a){a.forEach(e=>e&&typeof e==='object'&&this.appendChild(e))}prepend(...a){this.append(...a)}insertBefore(e){return this.appendChild(e)}replaceChildren(...a){this.innerHTML='';this.append(...a)}replaceWith(){}before(...a){this.append(...a)}after(...a){this.append(...a)}
  remove(){this.isConnected=false;if(this.id&&M.get(this.id)===this)M.delete(this.id)}removeChild(e){e&&e.remove&&e.remove()}
  querySelector(s){const m=/^#([\w-]+)$/.exec(s);return m?M.get(m[1])||null:new FE('div')}querySelectorAll(){return[]}getElementsByClassName(){return[]}getElementsByTagName(){return[]}closest(){return null}matches(){return false}contains(){return false}
  setAttribute(k,v){this.attrs[k]=v;if(k==='hidden')this.hidden=true}getAttribute(k){return k in this.attrs?this.attrs[k]:null}removeAttribute(k){delete this.attrs[k];if(k==='hidden')this.hidden=false}hasAttribute(k){return k in this.attrs}toggleAttribute(){}
  addEventListener(){}removeEventListener(){}dispatchEvent(){return true}click(){this.onclick&&this.onclick({stopPropagation(){},preventDefault(){}})}focus(){}blur(){}animate(){return{cancel(){},finished:Promise.resolve()}}scrollTo(){}scrollIntoView(){}setPointerCapture(){}getBoundingClientRect(){return{x:0,y:0,left:0,top:0,right:60,bottom:30,width:60,height:30}}cloneNode(){return new FE(this.tagName)}getContext(){return this._c||(this._c=document.__cv(8,8).getContext('2d'))}get firstChild(){return null}get lastChild(){return null}get firstElementChild(){return null}get nextElementSibling(){return null}get parentElement(){return this.parentNode}get options(){return[]}}
 for(const e of document.querySelectorAll('[id]')){const f=new FE(e.tagName,e.id);f.hidden=e.hasAttribute('hidden');M.set(e.id,f)}
 const cv=document.createElement.bind(document);document.__cv=(w,h)=>new OffscreenCanvas(w,h);const body=new FE('body');Object.defineProperty(document,'body',{value:body,configurable:true});
 document.createElement=t=>String(t).toLowerCase()==='canvas'?new OffscreenCanvas(300,150):new FE(t);document.createElementNS=(n,t)=>new FE(t);document.createTextNode=()=>new FE('#text');
 document.getElementById=i=>M.get(i)||null;document.querySelector=s=>{const m=/^#([\w-]+)$/.exec(s);if(m)return M.get(m[1])||null;if(s==='body')return body;const c=/^#([\w-]+)[ .>:[]/.exec(s);return c&&M.has(c[1])?M.get(c[1]).querySelector('x'):null};document.querySelectorAll=()=>[];document.getElementsByClassName=()=>[];document.addEventListener=()=>{};
}
const bT=()=>G.t+BOT.extra;
function bChg(k,s){BOT.extra+=s;BOT[k]+=s;}
function bNote(m){BOT.log.push([Math.round(bT()),G.P.lv,m]);}
// ---- caminos
let bfQ=new Int32Array(1),bfP=new Int32Array(1);
function bPath(tx,ty,max){const M=G.map,P=G.P,W=M.w,N=W*M.h;if(bfP.length<N){bfQ=new Int32Array(N);bfP=new Int32Array(N);}bfP.fill(-1,0,N);
 const sx=Math.floor(P.x/16),sy=Math.floor(P.y/16),s=sy*W+sx,g=ty*W+tx;let a=0,b=0;bfQ[b++]=s;bfP[s]=s;const Lm=new Int8Array(0);
 const lvlOf=i=>(M.ter[i]===T.STAIRS||(M.rail&&M.rail[i]))?-1:M.lvl[i];let best=s,bd=1e9;
 while(a<b){const c=bfQ[a++];if(c===g){best=g;break}const cx=c%W,cy=(c/W)|0,d=Math.abs(cx-tx)+Math.abs(cy-ty);if(d<bd){bd=d;best=c}if(max&&a>max)break;const L=c===s?P.L:lvlOf(c);
  for(const [dx,dy] of B4){const nx=cx+dx,ny=cy+dy;if(nx<0||ny<0||nx>=W||ny>=M.h)continue;const n=ny*W+nx;if(bfP[n]!==-1)continue;if(blockedFor(M,nx,ny,L))continue;bfP[n]=c;bfQ[b++]=n;}}
 const out=[];let c=best;while(c!==s){out.push(c);c=bfP[c]}out.reverse();out.hit=best===g||bd<=2;return out;}
const B4=[[1,0],[-1,0],[0,1],[0,-1]];
function bGo(tx,ty){const p=bPath(tx,ty);BOT.path=p;BOT.pi=0;BOT.goal=[tx,ty];return p.hit;}
function bMove(x,y){const P=G.P,dx=x-P.x,dy=y-P.y,l=Math.hypot(dx,dy);if(l<1){inp.jx=inp.jy=0;return}inp.jx=dx/l;inp.jy=dy/l;}
function bFollow(dt){const P=G.P,p=BOT.path;if(!p||BOT.pi>=p.length){inp.jx=inp.jy=0;return true}const W=G.map.w,c=p[BOT.pi],x=(c%W)*16+8,y=((c/W)|0)*16+9;if(Math.hypot(x-P.x,y-P.y)<5){BOT.pi++;BOT.stuckT=0;return bFollow(dt)}
 bMove(x,y);BOT.stuckT+=dt;if(BOT.stuckT>2){BOT.stuckT=0;BOT.nst=(BOT.nst||0)+1;if(BOT.nst%3===0){P.x=x;P.y=y;const i=tileAt(G.map,c%W,(c/W)|0);P.L=G.map.ter[i]===T.STAIRS?-1:G.map.lvl[i];BOT.pi++}else{const g=BOT.goal;bGo(g[0],g[1]);}}return false;}
// ---- equipo
const bSc=(id,up)=>{const i=ITEMS[id];if(!i)return-1;const k=1+.08*(up||0);return(i.atk||0)*k*2+(i.def||0)*k*1.5+(i.hpB||0)*k/8+(i.crit||0)*4};
const bPot=(id,up,cu)=>bSc(id,Math.max(up||0,(cu||0)-2));
function bEquip(town){const P=G.P;let ch=0;for(let i=P.inv.length-1;i>=0;i--){const s=P.inv[i],it=s&&ITEMS[s.id];if(!it||!it.slot||!['weapon','head','body','legs','feet','acc','neck'].includes(it.slot)||it.t==='cos')continue;if(canEquip(s.id))continue;const cur=P.equip[it.slot];if(town?(bSc(s.id)>(cur?bSc(cur.id):-1)&&bPot(s.id,s.up,cur&&cur.up)>(cur?bSc(cur.id,cur.up):-1)):bSc(s.id,s.up)>(cur?bSc(cur.id,cur.up):-1)){const id=s.id;try{equipFromInv(i)}catch(e){}ch=1;if(P.equip[it.slot]&&P.equip[it.slot].id===id)BOT.gear.push([Math.round(bT()),P.lv,it.slot,id,it.lv||1]);}}return ch;}
const MOBDROP=new Set();for(const k in MOBS)if(!MOBS[k].svOnly)for(const d of MOBS[k].drops||[])MOBDROP.add(d[0]);
const BOSSDROP={};for(const k in BOSSES)for(const d of BOSSES[k].drops||[])if(!MOBDROP.has(d[0]))BOSSDROP[d[0]]=Math.max(BOSSDROP[d[0]]||0,(d[1]||0)*(d[2]||1));
const NODE_S=6; // segundos por árbol o veta (caminar + picar): estimación
function bMatCost(id,n,dry){const P=G.P,m=/^(ore|log)(\d+)$/.exec(id);if(!m){if(id==='rubi'||id==='zafiro'||id==='esmeralda'||id==='piedra1'||id==='piedra2'||id==='diamante'){const pr=ITEMS[id].price*n;if(P.gold<pr*1.2)return null;return{s:0,g:pr}}if(MOBDROP.has(id))return null;if(BOSSDROP[id])return{s:Math.ceil(n/BOSSDROP[id])*150,g:0};return{s:n*NODE_S,g:0}}
 const job=m[1]==='ore'?'mineria':'tala',t=+m[2],need=RESLV[t]===undefined?1:RESLV[t];let s=0;const J=P.jobs[job];if(J.lv<need){let lv=J.lv,xp=J.xp;while(lv<need&&s<40000){let bt=1;for(let k=1;k<RESLV.length;k++)if(RESLV[k]!==undefined&&RESLV[k]<=lv)bt=k;xp+=(10+bt*11)*JOB_XPMUL;s+=NODE_S;while(xp>=jobXpToNext(lv)){xp-=jobXpToNext(lv);lv++}}if(!dry){J.lv=lv;J.xp=xp}}
 return{s:s+n/1.4*NODE_S,g:0,job:s};}
const GRT={};function bRecs(){if(GRT.r)return GRT.r;const P=G.P,o={};for(const r of RECIPES){const i=ITEMS[r.out];if(!i||!['weapon','head','body','legs','feet','acc','neck'].includes(i.slot)||i.t==='cos')continue;if(i.cls&&i.cls!==P.cls)continue;if(!/^(w_|[hblf]_\d+$)/.test(r.out)&&i.slot!=='acc'&&i.slot!=='neck')continue;if(r.job!=='herreria')continue;(o[i.slot]=o[i.slot]||[]).push(r)}for(const k in o)o[k].sort((a,b)=>bSc(b.out)-bSc(a.out));return GRT.r=o;}
const SHOPG=[];for(const [k,v] of Object.entries(SHOPS))for(const t in v)if(Array.isArray(v[t]))for(const id of v[t]){const i=ITEMS[id];if(i&&['weapon','armor','acc'].includes(i.t)&&!SHOPG.includes(id))SHOPG.push(id)}
BOT.want=new Set();
function bShop(){const P=G.P;bEquip(1);bUp();BOT.want.clear();let did=0;
 const order=['weapon','body','head','legs','feet','neck','acc'];
 for(const sl of order){const cur=P.equip[sl],cu=cur&&cur.up||0,cs=cur?bSc(cur.id,cur.up):0;let best=null;
  for(const r of(bRecs()[sl]||[])){const i=ITEMS[r.out];if((i.lv||1)>P.lv||r.lv>P.lv||bPot(r.out,0,cu)<=cs*1.05)continue;const jl=r.jlv>P.jobs.herreria.lv;if(jl)continue;if(BOT.mine&&P.lv>=500&&cur&&(i.lv||1)<(ITEMS[cur.id].lv||1)+60)continue;let sec=0,g=r.gold,miss=[];for(const [id,n] of matsFor(r)){const d=n-countItem(id);if(d>0){const c=bMatCost(id,d,true);if(!c){miss.push(id)}else{sec+=c.s;g+=c.g}}}
   const o={r,sec,g,miss,sc:bSc(r.out)};if(miss.length||P.gold<g){if(!BOT.gate[r.out])BOT.gate[r.out]=[Math.round(bT()),P.lv,P.gold<g?'oro '+Math.round(P.gold)+'/'+g:'',miss.join('+')];for(const x of miss)BOT.want.add(x);continue}
   if(sec>2400)continue;best=o;break;}
  let sb=null;for(const id of SHOPG){const i=ITEMS[id];if(i.slot!==sl||canEquip(id)||bPot(id,0,cu)<=cs*1.05||P.gold<i.price)continue;if(!sb||bSc(id)>bSc(sb))sb=id}
  if(sb&&(!best||bSc(sb)>best.sc)){P.gold-=ITEMS[sb].price;giveItem(sb,1,true);did=1}
  else if(best){for(const [id,n] of matsFor(best.r)){const d=n-countItem(id);if(d>0){const c=bMatCost(id,d,false);bChg('matSec',c.s);P.gold-=c.g;giveItem(id,d,true)}}if(!craftCheck(best.r)){doCraft(best.r);did=1}else bNote('no pude forjar '+best.r.out+': '+craftCheck(best.r))}
  bEquip(1);bUp();}
 if(BOT.mine&&P.lv>=500){const RATE=2e6;let bb=null;
  for(const sl of ['weapon','body','legs','head','feet']){const cur=P.equip[sl],cl=cur?(ITEMS[cur.id].lv||1):0,cu=cur&&cur.up||0,cs=cur?bSc(cur.id,cur.up):0;
   for(const r of(bRecs()[sl]||[])){const i=ITEMS[r.out];if((i.lv||1)>P.lv||r.lv>P.lv||r.jlv>P.jobs.herreria.lv||(i.lv||1)<cl+60||bPot(r.out,0,cu)<=cs*1.05)continue;let sec=0,g=r.gold,ok=1;for(const [id,n] of matsFor(r)){const d=n-countItem(id);if(d>0){const c=bMatCost(id,d,true);if(!c){ok=0;BOT.want.add(id)}else{sec+=c.s;g+=c.g}}}if(!ok||sec>5400)continue;if(!bb||sl==='weapon'&&bb.sl!=='weapon'){if(!bb)bb={sl,r,g}}break}}
  if(bb&&P.gold>=bb.g*.5){let falta=bb.g*1.05-P.gold;if(!BOT.tools){BOT.tools=1;falta+=1.2e6}if(falta>0){const s=falta/RATE*3600;bChg('matSec',s);BOT.minS=(BOT.minS||0)+s;P.gold+=falta;if(BOT.tools===1){BOT.tools=2;P.gold-=1.2e6}}
   const o=bb.r;for(const [id,n] of matsFor(o)){const d=n-countItem(id);if(d>0){const c=bMatCost(id,d,false);bChg('matSec',c.s);P.gold-=c.g;giveItem(id,d,true)}}if(!craftCheck(o)){doCraft(o);BOT.comp=(BOT.comp||[]);BOT.comp.push([Math.round(bT()),P.lv,o.out,Math.round(Math.max(0,falta))])}else bNote('no forja '+o.out+' '+craftCheck(o));bEquip(1);bUp()}}
 // ventas de botín sobrante
 for(let i=P.inv.length-1;i>=0;i--){const s=P.inv[i],it=s&&ITEMS[s.id];if(!it||it.t==='quest'||it.t==='tool'||it.t==='cons'||it.t==='cos')continue;if(it.slot){if(it.leg)continue;if((it.price||0)*.4>8000&&(it.lv||1)>P.lv+40)bNote('vende '+s.id+' por '+Math.floor(it.price*.4));P.gold+=Math.max(1,Math.floor((it.price||0)*.4));P.inv.splice(i,1);continue}const keep=it.lv>P.lv?99:24;if((s.q||1)>keep&&it.price*.4*(s.q-keep)>8000+P.lv*200)bNote('vende '+s.id+' x'+(s.q-keep)+' por '+Math.floor(it.price*.4)*(s.q-keep));if((s.q||1)>keep&&it.price){{const v=Math.floor(it.price*.4)*(s.q-keep);P.gold+=v;BOT.sold=(BOT.sold||0)+v}s.q=keep}}
 // pociones
 const pid=['pocion5','pocion4','pocion3','pocion2','pocion1'].find(x=>ITEMS[x]&&(ITEMS[x].lv||1)<=P.lv&&ITEMS[x].price*8<P.gold*.35)||'pocion1';P.potion=pid;let n=countItem(pid);while(n<15&&P.gold>ITEMS[pid].price*2){P.gold-=ITEMS[pid].price;giveItem(pid,1,true);n++}
 return did;}
function bUp(){const P=G.P;let g=120;const o=['weapon','body','legs','head','feet'];for(let lvl=0;lvl<10;lvl++)for(const sl of o){const e=P.equip[sl],it=e&&ITEMS[e.id];if(!it||(e.up||0)!==lvl||g--<0)continue;if((it.lv||1)<P.lv-60&&lvl>=7)continue;const c=upCost(it,lvl),miss=Math.max(0,c.n-countItem(c.stone)),pr=(c.gold+miss*(ITEMS[c.stone].price||300))*100/(UP_CHANCE[lvl]||50);if(pr>P.gold*.3||(lvl>=7&&P.lv<150)||(lvl>=4&&P.lv<60))continue;takeItem(c.stone,c.n-miss);P.gold-=pr;e.up=lvl+1;BOT.ups=(BOT.ups||0)+1}calcStats(P)}
function bTown(){bChg('townSec',75);BOT.trips=(BOT.trips||0)+1;const P=G.P;P.hp=P.S.maxhp;P.mp=P.S.maxmp;bShop();bUp();bPts();BOT.buyT=bT();BOT.gold0=P.gold;P.poison=P.burn=0;}
// ---- puntos y habilidades
function bPts(){const P=G.P,m=CLASSES[P.cls].main;while(P.apts>0){P.attr[(P.lv+P.apts)%3===0?'vit':m]++;P.apts--}
 const L=Object.values(SK).filter(s=>s.cls===P.cls);let g=300;while(P.spts>0&&g--){const can=L.filter(s=>!canLearn(s.id));if(!can.length)break;const f=can.find(s=>!P.skills[s.id]&&s.type==='act')||can.find(s=>s.type==='pas'&&s.pas&&(s.pas.atkP||s.pas.crit||s.pas.critD||s.pas.fireP||s.pas.vsPoison))||can.find(s=>P.slots.includes(s.id))||can.find(s=>s.type==='pas')||can[0];const b=P.spts;learnSkill(f.id);if(P.spts>=b)break}
 const val=s=>{const e=s.eff,r=P.skills[s.id]||0;if(!r||!e)return-1;const mm=(e.m||0)+(e.mr||0)*(r-1);const hits=e.hits||(e.k==='rain'?e.n*.5:e.k==='field'||e.k==='vortex'?e.ticks*.7:e.k==='proj'?Math.min(3,e.n||1):1)*1;if(['slash','spin','slam','proj','rain','nova','field','flurry','leap','meteor','vortex','skyfall','beams','shadow','mark','dash','concert','grab'].includes(e.k))return(mm||2)*hits*(/spin|slam|rain|nova|field|vortex|skyfall|leap|meteor/.test(e.k)?1.6:1)/(s.cd+.4);return-1};
 const act=L.filter(s=>s.type==='act'&&P.skills[s.id]&&s.eff);const dmg=act.filter(s=>val(s)>0&&s.eff.k!=='dash').sort((a,b)=>val(b)-val(a)),heal=act.filter(s=>s.eff.k==='heal'||s.eff.k==='shield').sort((a,b)=>b.req-a.req),buff=act.filter(s=>s.eff.k==='buff'&&(s.eff.st.atkP||s.eff.st.aspdP)).sort((a,b)=>b.req-a.req),sum=act.filter(s=>['summon','army','kingsoul'].includes(s.eff.k)).sort((a,b)=>b.req-a.req);
 const want=[];if(sum[0])want.push(sum[0]);if(heal[0])want.push(heal[0]);else if(buff[0])want.push(buff[0]);for(const s of dmg)if(want.length<4)want.push(s);P.slots=want.map(s=>s.id).slice(0,4);while(P.slots.length<4)P.slots.push(null);calcStats(P);}
// ---- combate
function bTele(){const P=G.P;for(const f of G.fx){if(f.type!=='tele')continue;if(f.t<.28)continue;const d=Math.hypot(P.x-f.x,P.y-f.y);if(f.shape==='circle'?d<f.r:f.shape==='line'?d<(f.len||100)&&Math.abs((P.x-f.x)*Math.sin(f.ang)-(P.y-f.y)*Math.cos(f.ang))<(f.w||16):f.shape==='cone'&&d<f.r){if(f._b===undefined)f._b=Math.random()<.6;if(f._b)return f}}return null;}
function bFight(m,dt){const P=G.P,C=CLASSES[P.cls],mel=C.range<60,d=Math.hypot(m.x-P.x,m.y-P.y),reach=mel?C.range*.8:BOT.clo>0?45:C.range*.85;BOT.clo=(BOT.clo||0)-dt;if(BOT.hm!==m||m.hp<BOT.hh){BOT.hm=m;BOT.hh=m.hp;BOT.ht=0}else if(d<reach+20){BOT.ht+=dt;if(BOT.ht>3.5){BOT.ht=0;BOT.clo=6;if(mel){bGo(Math.floor(m.x/16),Math.floor(m.y/16));BOT.fpT=2}}}
 const t=bTele();if(t&&!(P.dashT>0)){const a=t.shape==='line'?t.ang+1.57:Math.atan2(P.y-t.y,P.x-t.x);inp.jx=Math.cos(a);inp.jy=Math.sin(a);if(!(P.dashCd>0)&&!(P.busy>0))dodgeRoll();return}
 const near=d<=reach+(m.rad||8)*.5;
 if(d>reach){if(BOT.path&&BOT.fpT>0){BOT.fpT-=dt;bFollow(dt)}else{bMove(m.x,m.y);const mv=Math.hypot(P.x-(BOT.lx||0),P.y-(BOT.ly||0));BOT.cT=(BOT.cT||0)+dt;if(BOT.cT>.6){BOT.cT=0;if(mv<8){bGo(Math.floor(m.x/16),Math.floor(m.y/16));BOT.fpT=3}BOT.lx=P.x;BOT.ly=P.y}}}
 else{BOT.path=null;if(!mel&&d<45&&!m.boss){bMove(P.x*2-m.x,P.y*2-m.y)}else inp.jx=inp.jy=0;}
 if(P.busy>0||P.job)return;
 BOT.sk=(BOT.sk||0)-dt;if(BOT.sk<=0&&d<(mel?C.range+22:C.range)){for(let i=0;i<4;i++){const id=P.slots[i];if(!id||P.cds[id]>0)continue;const s=SK[id];if(P.mp<s.mp)continue;const k=s.eff.k;if((k==='heal'||k==='shield')&&P.hp>P.S.maxhp*.6)continue;if(k==='buff'&&!(m.boss||m.hp>P.S.atk*4))continue;if(['summon','army','kingsoul'].includes(k)&&(!(P.souls&&(P.souls.length||Object.keys(P.souls).length))||SUMMONS.length>=3)&&k!=='army')continue;if(!m.boss&&m.hp<P.S.atk*.8&&!/heal|shield|summon/.test(k))continue;useSkill(i);BOT.sk=.45;return}BOT.sk=.12}
 if(near&&!(P.atkCd>0))basicAttack();}
function bPotion(){const P=G.P;if(P.hp<P.S.maxhp*.5&&!(P.potCd>0)&&!P.dead){BOT.react+=1/20;if(BOT.react>.25){const h=P.hp;if(['pocion5','pocion4','pocion3','pocion2','pocion1','elixir'].some(x=>countItem(x))){quickPotion();if(P.hp>h)BOT.potUsed++}BOT.react=0}}}
// ---- zonas
const bMk={archipielago:()=>makeArchi(),cielo:()=>makeSky(),reino_celeste:()=>makeCeleste(),velo_roto:()=>makeVelo(),sin_pintar:()=>makeSinPintar(),ln_desierto:()=>makeCombat('ln_desierto'),jp_osore:()=>makeCombat('jp_osore'),mx_desierto:()=>makeCombat('mx_desierto')};
const bRg=[['archipielago',156,200],['cielo',198,250],['reino_celeste',240,254],['velo_roto',258,350],['sin_pintar',300,402],['ln_desierto',400,448],['jp_osore',410,468],['mx_desierto',460,502]];
function bCampLv(c){return c.lv}
function bPick(){const P=G.P,L=P.lv+BOT.off;let cand=[];const add=(M)=>{for(const c of M.camps){if(!MOBS[c.mob]||c.boss||c.once)continue;const dl=c.lv-L;if(dl<-7||dl>4)continue;const D=MOBS[c.mob];let s=Math.abs(dl)*3;if((c.lv-P.lv)<-4)s+=6;if((D.drops||[]).some(d=>BOT.want.has(d[0])))s-=14;if(D.ai==='ranged')s+=1;const k=M.id+c.x+','+c.y,bl=BOT.badCamp&&BOT.badCamp[k]||0;s+=bl*20;if(M===G.world&&c.lv<P.lv+20){if(c._pel===undefined)c._pel=Math.max(0,...G.world.camps.filter(z=>Math.abs(z.x-c.x)+Math.abs(z.y-c.y)<22).map(z=>z.lv));if(c._pel>P.lv+30)s+=30}{const W0=M.bossAt||M.bosses||[];for(const b of W0)if(BOSSES[b.id]&&BOSSES[b.id].lv>P.lv-15&&Math.abs(b.x-c.x)+Math.abs(b.y-c.y)<18)s+=8}for(const z of BOT.dang||[])if(z[2]>P.lv+20&&z[3]===M.id&&Math.abs(z[0]-c.x)+Math.abs(z[1]-c.y)<34)s+=40;cand.push({M,c,s,k})}};
 add(G.world);for(const [id,a,b] of bRg)if(P.lv>=a-(P.lv>=250&&P.lv<262&&id==='velo_roto'?9:2)&&P.lv<=b+4&&!(id==='velo_roto'&&P.lv<250)){add(bMk[id]())}
 if(!cand.length){for(const [id,a,b] of bRg){if(P.lv<a-14||P.lv>b+40)continue;const M=bMk[id]();for(const c of M.camps)cand.push({M,c,s:Math.abs(c.lv-L)*3,k:M.id+c.x+','+c.y})}for(const c of G.world.camps)if(Math.abs(c.lv-L)<60)cand.push({M:G.world,c,s:Math.abs(c.lv-L)*3,k:'world'+c.x+','+c.y})}
 // agrupar: nota del campamento + vecinos + si ya estoy en ese mapa + distancia
 const px=P.x/16,py=P.y/16;for(const o of cand){const same=o.M===G.map;o.d=same?Math.hypot(o.c.x-px,o.c.y-py):90;const rd=(BOT.ready.get(o.k)||0)-bT();o.w=Math.max(0,rd-o.d/4.6);const nb=o.nb===undefined?0:o.nb;o.v=o.s+o.d*.22+o.w*.9+(same?0:14)}
 cand.sort((a,b)=>a.v-b.v);return cand[0];}
function bFree(M,x,y){for(let r=0;r<14;r++)for(let k=0;k<24;k++){const a=k/24*6.28,tx=Math.round(x+Math.cos(a)*r),ty=Math.round(y+Math.sin(a)*r);const i=tileAt(M,tx,ty);if(i<0)continue;const L=M.ter[i]===T.STAIRS?-1:M.lvl[i];if(!blockedFor(M,tx,ty,L)&&!(M.sky&&(M.ter[i]===T.DEEP||M.ter[i]===T.VOID)))return[tx,ty]}return[Math.round(x),Math.round(y)];}
function bWarp(M,x,y,sec){const f=bFree(M,x,y);G.ents=G.ents.filter(e=>!(e.type==='mob'&&e.map===G.map.id&&!e.boss));for(const c of G.map.camps||[])if(c.alive)c.alive=[];for(const b of (G.map.bosses||[]))if(b.ent){b.ent.remove=true;b.ent=null}G.P.inside=M.isWorld?null:M.id;setMap(M,f[0]*16+8,f[1]*16+9,'down');bChg('travSec',sec);BOT.path=null;}
function bWs(){let b=null,bd=1e9;return 0}
function bToCamp(o){BOT.camp=o;BOT.campT=bT();if(o.M!==G.map){bWarp(o.M,o.c.x+7,o.c.y+4,o.M.isWorld?60:90);bGo(o.c.x,o.c.y);return}
 if(o.d>70){ // lejos en el mismo mapa: piedra de viaje + caminar
  bWarp(o.M,o.c.x+7,o.c.y+4,Math.min(75,o.d*1.4/(G.P.S.spd/16)));}
 const hit=bGo(o.c.x,o.c.y);if(!hit){BOT.badCamp=BOT.badCamp||{};BOT.nh=(BOT.nh||0)+1;bWarp(o.M,o.c.x+3,o.c.y+2,Math.min(75,o.d*1.6/(G.P.S.spd/16)));if(!bGo(o.c.x,o.c.y))BOT.badCamp[o.k]=(BOT.badCamp[o.k]||0)+1}}
function bMobs(r){const P=G.P;let b=null,bd=r*r;for(const m of G.ents){if(m.type!=='mob'||m.dying||m.remove||m.map!==G.map.id||m.tpDummy||m.rz9side||m.friendly)continue;const bl=BOT.black.get(m);if(bl&&bl>G.t)continue;if((m.aihSrc||m.pvp)&&(m.state==='idle'||m.lv>P.lv+8))continue;if(m.boss&&BOT.mode!=='boss'&&m.state!=='fight')continue;if(m.regime||m.ev)continue;if(BOT.mode==='qkill'&&m.state!=='chase'&&m.state!=='windup'){const k=BOT.kq;if(!(k.m?m.mid===k.m:m.def.fam===k.fam)&&m.lv>P.lv-4)continue}if(m.lv>P.lv+9&&m.state!=='chase')continue;let d=dist2(m.x,m.y,P.x,P.y);if(m.state==='chase'||m.state==='windup')d*=.4;if(d<bd){bd=d;b=m}}return b;}
// ---- misiones de la historia
const bQs=()=>Object.values(QUESTS).filter(q=>(q.main||/^asc|^evo_/.test(q.id)||(BOT.side&&(q.obj||[]).every(o=>o.t==='kill'||o.t==='boss')&&!/^(s_aldara|cq_)/.test(q.id)))&&(!q.cls||q.cls===G.P.cls)&&!/transmutador/.test(q.id));
function bNextQ(){const P=G.P;for(const q of BOT.QL){if(P.quests.done[q.id])continue;if(P.lv<Math.max(q.lv,BOT.qpost[q.id]||0))continue;{const b=q.obj.find(o=>o.t==='boss');if(b&&BOSSES[b.b]&&P.lv<Math.min(MAXLV,BOSSES[b.b].lv+1))continue}const pre=q.pre;if(pre&&!P.quests.done[pre])continue;if(q.obj.some(o=>o.t==='level'&&P.lv<o.n&&o.n>P.lv+0)&&q.obj.every(o=>o.t==='level'))continue;return q}return null;}
function bBossSpot(b){const w=G.world.bosses.find(x=>x.id===b);if(w)return{M:G.world,x:w.x,y:w.y,w};for(const id in G.maps){const M=G.maps[id];if(M&&M.bossAt){const s=M.bossAt.find(x=>x.id===b);if(s)return{M,x:s.x,y:s.y,w:s}}}return null;}
function bQuestStart(q){const P=G.P;if(!P.quests.active[q.id])acceptQuest(q.id);BOT.q=q;BOT.mode='quest';bChg('questSec',45);}
function bQuestStep(){const P=G.P,q=BOT.q,A=P.quests.active[q.id];if(!A){BOT.q=null;BOT.mode='hunt';return}
 if(questReady(q.id)){const l=P.lv;bChg('questSec',45);completeQuest(q.id);bNote('misión '+q.id+' (+'+(P.lv-l)+' nv)');BOT.q=null;BOT.mode='hunt';BOT.camp=null;bPts();return}
 for(let i=0;i<q.obj.length;i++){const o=q.obj[i],n=o.n||1;if(objCount(q,i)>=n)continue;
  if(o.t==='kill'){BOT.kq=o;BOT.mode='qkill';BOT.camp=null;return}
  if(o.t==='boss'){bBoss(o.b);return}
  if(o.t==='level'){BOT.mode='hunt';BOT.q=null;return}
  if(o.t==='item'){const d=n-countItem(o.it);bChg('questSec',Math.max(60,d*25));giveItem(o.it,d,true);return}
  if(o.t==='talk'){bChg('questSec',45);A.p[i]=n;return}
  if(o.t==='job'){bChg('questSec',Math.max(30,n*9));gainJobXp(o.job,n*20);A.p[i]=n;return}
  if(o.t==='craft'){bChg('questSec',150);const id=o.it==='weapon2'?'w_'+P.cls+'_2':o.it;giveItem(id,1,true);bEquip();A.p[i]=n;return}
  bChg('questSec',240);A.p[i]=n;return;}}
function bBoss(id){const P=G.P,B=BOSSES[id];if(!B){P.quests.active[BOT.q.id].p.fill(1);return}bTown();const sp=bBossSpot(id);BOT.mode='boss';BOT.boss=id;BOT.bossT=bT();BOT.bhp=0;
 if(sp){bWarp(sp.M,sp.x+9,sp.y+5,90);if(sp.w.ent&&sp.w.ent.remove)sp.w.ent=null;sp.w.respawn=0;sp.w.hpLeft=0;BOT.bm=null;bGo(sp.x,sp.y)}
 else{bWarp(G.map,P.x/16,P.y/16,90);BOT.bm=null;BOT.sueltos=(BOT.sueltos||0)+1}
 BOT.bw=0;}
function bSea(id){const P=G.P;if(BOT.mi%4===1)bTown();bChg('travSec',60);if(G.map.id!=='dawn')bWarp(makeDawn(),470,216,30);P.hp=P.S.maxhp;P.mp=P.S.maxmp;BOT.mode='boss';BOT.boss=id;BOT.bossT=bT();BOT.bm=null;BOT.bw=5.9;BOT.camp=null;for(const e of G.ents)if(e.type==='mob'&&e.map==='dawn')e.remove=true;}
// ---- paso por fotograma
function bStep(dt){const P=G.P;inp.jx=inp.jy=0;
 if(P.dead){BOT.dT=(BOT.dT||0)+dt;if(BOT.dT>4){BOT.dT=0;const at=BOT.mode==='boss'?BOT.boss:(P.lastKiller||(()=>{const hl=BOT.hl&&BOT.hl[BOT.hl.length-1];if(hl&&hl[3])return hl[3];let b=null,bd=1e9;for(const m of G.ents)if(m.type==='mob'&&!m.dying&&m.map===P.map&&m.state!=='idle'){const d=dist2(m.x,m.y,P.x,P.y);if(d<bd){bd=d;b=m}}return b?b.mid+b.lv:'?'})());BOT.deaths.push([Math.round(bT()),P.lv,at]);{const lv=+(/(\d+)$/.exec(at)||[0,0])[1];if(BOT.mode!=='boss'&&lv<999&&lv>P.lv+20)(BOT.dang=BOT.dang||[]).push([P.x/16,P.y/16,lv,G.map.id])}(BOT.dh=BOT.dh||[]).push([P.lv,at,G.map.id,P.x>>4,P.y>>4,P.S.maxhp,BOT.hl]);BOT.hl=[];
   try{closeModal()}catch(e){}P.downed=null;P.dead=false;P.stats.deaths=(P.stats.deaths||0);const loss=Math.floor(P.xp*.1);P.xp-=loss;P.hp=P.S.maxhp;P.mp=P.S.maxmp;P.poison=P.burn=0;setAnim(P,'idle');for(const m of G.ents)if(m.type==='mob'){m.state=m.boss?'idle':'return';m.remove=true}for(const b of G.world.bosses)b.ent=null;for(const id in G.maps)if(G.maps[id]&&G.maps[id].bossAt)for(const b of G.maps[id].bossAt)b.ent=null;for(const id in G.maps)if(G.maps[id]&&G.maps[id].camps)for(const c of G.maps[id].camps)c.alive=[];
   try{if(typeof showBoss==='function')showBoss(null)}catch(e){}
   if(BOT.mode!=='boss'&&BOT.camp){BOT.badCamp=BOT.badCamp||{};const c=BOT.camp.c,M=BOT.camp.M;for(const z of M.camps)if(Math.abs(z.x-c.x)+Math.abs(z.y-c.y)<16){const k=M.id+z.x+','+z.y;BOT.badCamp[k]=(BOT.badCamp[k]||0)+.5}}if(BOT.mode==='boss'){const q=BOT.q;BOT.fails[BOT.boss]=(BOT.fails[BOT.boss]||0)+1;if(q){if(BOT.fails[BOT.boss]%2===0){BOT.qpost[q.id]=P.lv+Math.max(3,Math.round(P.lv*.06));BOT.q=null;BOT.mode='hunt'}else BOT.mode='quest'}else BOT.mode='hunt';}
   else{BOT.off=Math.max(BOT.deaths.length>4&&bT()-BOT.deaths[BOT.deaths.length-4][0]<900?-4:-2,BOT.off-(+(/(\d+)$/.exec(at)||[0,0])[1]<P.lv+15?1:0));BOT.safeLv=P.lv}
   {const w=WAYSTONES.find(w=>w.k==='albor');bWarp(G.world,w.x+(BOT.deaths.length%5)*4-8,w.y+4,45)}bTown();BOT.camp=null;}return}
 if(P.lv!==BOT.pl){for(let l=(BOT.pl||1)+1;l<=P.lv;l++){BOT.lvT[l]=Math.round(bT());BOT.lvK[l]=P.stats.kills||0;BOT.lvG[l]=Math.round(P.gold)}BOT.pl=P.lv;bPts();bEquip();if(P.lv-BOT.safeLv>=4&&BOT.off<2){BOT.off++;BOT.safeLv=P.lv}if(P.lv%6===0)for(const k in BOT.badCamp||{})BOT.badCamp[k]*=.5}
 bPotion();if(P.gold>(BOT.gp||0)+15000+P.lv*100)bNote('oro +'+Math.round(P.gold-(BOT.gp||0))+' ('+BOT.mode+' '+BOT.lastM+')');BOT.gp=P.gold;
 BOT.chk=(BOT.chk||0)-dt;if(BOT.chk<=0)for(const m of G.ents)if(m.type==='mob'&&(m.regime||m.ev))m.remove=true;
 if(BOT.mode==='boss')return bBossStep(dt);
 if(BOT.mode==='quest')return bQuestStep();
 if(BOT.mode==='hunt'&&P.lv>=(BOT.mar||600)&&P.lv<MAXLV&&!P.dead){const row=MARITIME_STORY.find(r=>P.lv>=r[0]&&P.lv<r[1]);if(row){BOT.q=null;BOT.mi=(BOT.mi||0)+1;let ids=row[2].filter(b=>(BOT.fails[b]||0)<4);if(!ids.length)ids=row[2];bSea(ids[BOT.mi%ids.length]);return}}
 const m=bMobs(BOT.mode==='qkill'?190:200);
 if(m){BOT.lastM=m.mid;if(BOT.tm!==m){BOT.tm=m;BOT.tmT=0;BOT.tmH=m.hp}BOT.tmT+=dt;if(BOT.tmT>12){if(m.hp>=BOT.tmH*.97){BOT.black.set(m,G.t+60);BOT.bl=(BOT.bl||0)+1}BOT.tmT=0;BOT.tmH=m.hp}bFight(m,dt);BOT.idle=0;return}
 // fuera de combate
 const combat=G.t-P.lastHurt<2;
 if(!combat&&BOT.chk<=0){BOT.chk=1;
  const pots=['pocion1','pocion2','pocion3','pocion4','pocion5'].reduce((a,x)=>a+countItem(x),0);
  const age=bT()-BOT.buyT;if(age>600||(pots<2&&P.gold>200&&age>150)){bTown();return}
  if(BOT.mode==='hunt'){const q=bNextQ();if(q&&!BOT.noq){bQuestStart(q);return}}
  if(BOT.mode==='qkill'){const i=BOT.q.obj.indexOf(BOT.kq);if(objCount(BOT.q,i)>=BOT.kq.n){BOT.mode='quest';return}}}
 if(P.hp<P.S.maxhp*.55&&!combat){inp.jx=inp.jy=0;return}
 if(!BOT.camp||BOT.camp.M!==G.map){let o=null;
  if(BOT.mode==='qkill'){const k=BOT.kq;let cs=[];for(const id in bMk)if(['archipielago','cielo'].includes(id)&&P.lv>=150){const M=bMk[id]();for(const c of M.camps)cs.push({M,c})}for(const c of G.world.camps)cs.push({M:G.world,c});cs=cs.filter(o=>MOBS[o.c.mob]&&(k.m?o.c.mob===k.m:MOBS[o.c.mob].fam===k.fam));if(!cs.length){bChg('questSec',(k.n||1)*20);G.P.quests.active[BOT.q.id].p[BOT.q.obj.indexOf(k)]=k.n;BOT.forced=(BOT.forced||0)+1;BOT.mode='quest';return}
   for(const o of cs){o.k=o.M.id+o.c.x+','+o.c.y;o.d=o.M===G.map?Math.hypot(o.c.x-P.x/16,o.c.y-P.y/16):90;o.v=o.d+Math.max(0,(BOT.ready.get(o.k)||0)-bT())*4+Math.max(0,o.c.lv-P.lv)*3}cs.sort((a,b)=>a.v-b.v);o=cs[0];}
  else o=bPick();
  if(!o){bNote('sin zona');BOT.extra+=60;return}bToCamp(o);return}
 // caminando al campamento
 const o=BOT.camp,far=Math.hypot(o.c.x-P.x/16,o.c.y-P.y/16);
 if(bFollow(dt)||far<3){BOT.idle=(BOT.idle||0)+dt;if(BOT.idle>1.2){BOT.idle=0;BOT.ready.set(o.k,bT()+36);BOT.camp=null;BOT.vac=(BOT.vac||0)+1}}
 else if(bT()-BOT.campT>90){BOT.ready.set(o.k,bT()+60);BOT.camp=null}}
function bBossStep(dt){const P=G.P;let m=null;for(const e of G.ents)if(e.type==='mob'&&e.boss&&e.mid===BOT.boss&&!e.remove&&e.map===G.map.id){m=e;break}
 if(m&&m.dying){const f=BOT.fight[BOT.boss]=BOT.fight[BOT.boss]||[];f.push([P.lv,Math.round(bT()-BOT.bossT-(BOT.b0||0))]);BOT.mode=BOT.q?'quest':'hunt';BOT.camp=null;BOT.bw=0;BOT.chkQ=1;
  if(BOT.q){const i=BOT.q.obj.findIndex(o=>o.t==='boss'&&o.b===BOT.boss);if(i>=0){const A=P.quests.active[BOT.q.id];if(A&&!(A.p[i]>0))A.p[i]=1}}return}
 if(!m){BOT.bw+=dt;if(BOT.bw>6){const B=BOSSES[BOT.boss];const f=bFree(G.map,P.x/16+5,P.y/16);m=spawnMob(BOT.boss,B.lv,f[0]*16+8,f[1]*16+8,P.L,null,true);m.map=G.map.id;BOT.bw=0;BOT.suelto=(BOT.suelto||0)+1}else{if(BOT.path)bFollow(dt)}return}
 const add=bMobs(70);const tgt=add&&!add.boss&&P.hp>0&&add.hp<P.S.atk*4?add:m;
 if(BOT.bm!==m){BOT.bm=m;BOT.bmT=G.t;BOT.b0=bT()-BOT.bossT}
 if(G.t-BOT.bmT>600){BOT.fails[BOT.boss]=(BOT.fails[BOT.boss]||0)+1;bNote('jefe '+BOT.boss+' no cae en 10 min');m.remove=true;if(BOT.q)BOT.qpost[BOT.q.id]=P.lv+6;BOT.q=null;BOT.mode='hunt';BOT.camp=null;return}
 bFight(tgt,dt);}
function bRun(n,dt,sync){for(let i=0;i<n;i++){sync(dt);G.frame++;if(SCENE){BOT.scT=(BOT.scT||0)+1;if(BOT.scT>10){BOT.scT=0;BOT.scN=(BOT.scN||0)+1;BOT.extra+=6;try{if(typeof XCN!=='undefined'&&XCN.on)xcEnd()}catch(e){}if(SCENE&&SCENE.kind==='xm')SCENE=null}}else BOT.scT=0;if(G.paused){BOT.pz=(BOT.pz||0)+1;if(BOT.pz>4){BOT.pz=0;try{closeModal()}catch(e){}try{if(!document.getElementById('dialog').hidden)closeDialog()}catch(e){}try{closePanel()}catch(e){}if(G.paused){BOT.pp=(BOT.pp||0)+1;G.paused=false}}}
 try{bStep(dt)}catch(e){const k='BOT '+String(e.stack).split('\n').slice(0,3).join('|').slice(0,220);BOT.why[k]=(BOT.why[k]||0)+1}
 const g0=G.P.gold;try{update(dt);if(G.P.lv>=500&&G.P.gold>g0)BOT.earn=(BOT.earn||0)+G.P.gold-g0}catch(e){const k='UPD '+String(e.stack).split('\n').slice(0,3).join('|').slice(0,220);BOT.why[k]=(BOT.why[k]||0)+1}}}

// jugador listo para pelear: o={lv,gear(niveles por debajo),up,asc,evo,spec,trz,sr,srF,srX,fus,fus2,titan,titanM,jobs,books,...}
function JSETUP(o){const P=G.P,N=o.lv;for(const id in QUESTS)if(QUESTS[id].lv<=N-3)P.quests.done[id]=1;let g=2000;while(P.lv<N&&g--)gainXp(xpToNext(P.lv)-P.xp);
 P.app.asc=o.asc?1:0;P.evo=o.evo?P.cls:null;P.spec=o.spec?SPECS[P.cls][o.spec-1][0]:null;bPts();
 for(const j in P.jobs)P.jobs[j].lv=1;for(const j in (o.jobs||{}))if(j==='*')for(const k in P.jobs)P.jobs[k].lv=o.jobs[j];else if(P.jobs[j])P.jobs[j].lv=o.jobs[j];
 for(const sl of ['weapon','body','head','legs','feet','neck','acc']){let b=null;for(const id in ITEMS){const i=ITEMS[id];if(i.slot!==sl||i.t==='cos'||canEquip(id)||(i.lv||1)>N-(o.gear||0)||/^(sv_|rz|wc_|lw_|wv_|wlz|av_)/.test(id)||!(sl==='acc'||sl==='neck'||/^(w_|[hblf]_|al_|dr_|skyj_staff_)/.test(id)))continue;if(!b||bSc(id)>bSc(b))b=id}if(b)P.equip[sl]={id:b,up:/acc|neck/.test(sl)?0:(o.up===undefined?8:o.up)}}
 {let bw=null,ba=-1;for(const id in ITEMS){const i=ITEMS[id];if(i.slot!=='weapon'||canEquip(id)||(i.lv||1)>N-(o.gear||0)||(i.lv||1)<Math.min(500,N-200)||!/^(w_|al_|dr_|skyj_staff_)/.test(id))continue;P.equip.weapon={id,up:o.up===undefined?8:o.up};calcStats(P);if(P.S.atk>ba){ba=P.S.atk;bw=id}}P.equip.weapon={id:bw,up:o.up===undefined?8:o.up}}
 P.trz=o.trz?{lv:o.trz,xp:0}:null;P.books={};for(const b of TBOOKS.slice(0,0))P.books[b[0]]=1;if(o.books)for(const b of TBOOKS)P.books[b[0]]=1;
 P.srOwn=Object.keys(SR);P.srXs={dragon:9999,hielo:9999,eco:9999,alado:9999,fantasma:9999};P._slots0=P._slots0||P.slots.slice();P.srF=0;P.sr=null;P.fus=0;P.fus2=null;P.titanOn=0;
 if(o.sr){P.sr=o.sr;P.srX=o.srX===undefined?9999:o.srX;if(o.fus)P.fus=1;if(o.fus2)P.fus2=o.fus2;if(o.srF){if(o.srF===3)srSet(3);else{srSet(o.srF)}}if(o.miskills){P.slots=P._slots0.slice()}}
 P.titanOwn=true;P.titanM=o.titanM||0;if(o.titan){P.titanOn=o.titan;P.titanT=1e9}
 calcStats(P);P.hp=P.S.maxhp;P.mp=P.S.maxmp;P.dead=false;return P.S}
