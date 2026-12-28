// Arnés: el juego compilado dentro de Node, con reloj virtual y sin dibujar.
const fs=require('fs'),vm=require('vm');
const {parseHTML}=require('linkedom');
const SEED=+(process.env.SEED||1);
let s=SEED*7919+13; Math.random=()=>{s|=0;s=s+0x6D2B79F5|0;let t=Math.imul(s^s>>>15,1|s);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296;};
let html=fs.readFileSync(process.env.PAGE||'/home/claude/ventisca-gif/the-bound/dist/test.html','latin1');
let a=html.indexOf('<div id="errlog"');a=html.indexOf('<script>',a);{let n;while((n=html.indexOf('<script>',a+8))>0&&n-a<3000000&&html.slice(a,n).includes('</scr'+'ipt>'))a=n;}a+=8;const b=html.lastIndexOf('</script>');
const js=html.slice(a,b); let shell=html.slice(0,a-8).replace(/<style[\s\S]*?<\/style>/g,'').replace(/<script[\s\S]*?<\/script>/g,'')+'</body></html>'; html=null;
const {window,document}=parseHTML(shell);
// reloj virtual
const T0=Date.UTC(2027,0,20,15,0,0); let vt=0; const RD=Date; // fecha fija sin evento de Navidad
class VD extends RD{constructor(...a){if(a.length)super(...a);else super(T0+vt);} static now(){return T0+vt;}}
const tq=[];let tid=1;const cancelled=new Set();
function push(at,f,every){const id=tid++;const e={id,at,f,every};let i=tq.length;while(i>0&&tq[i-1].at>at)i--;tq.splice(i,0,e);return id;}
const gt=global; const realST=setTimeout;
const g2d=()=>{const st={};const grad={addColorStop(){}};return new Proxy(st,{get(t,k){if(k in t)return t[k];if(k==='getImageData'||k==='createImageData')return (x,y,w,h)=>{if(k==='createImageData'){h=y;w=x;}w=Math.max(1,w|0);h=Math.max(1,h|0);return{width:w,height:h,data:new Uint8ClampedArray(w*h*4)}};if(k==='measureText')return s=>({width:String(s).length*6,actualBoundingBoxAscent:8,actualBoundingBoxDescent:2});if(/^create/.test(k))return()=>grad;if(k==='getTransform')return()=>({a:1,b:0,c:0,d:1,e:0,f:0});if(k==='getLineDash')return()=>[];if(k==='isPointInPath')return()=>false;if(typeof k==='symbol')return undefined;return ()=>{};},set(t,k,v){t[k]=v;return true;}});};
const fixCanvas=c=>{let W=300,H=150,x=null;Object.defineProperty(c,'width',{get:()=>W,set:v=>{W=v|0},configurable:true});Object.defineProperty(c,'height',{get:()=>H,set:v=>{H=v|0},configurable:true});c.getContext=()=>{if(!x){x=g2d();x.canvas=c;}return x;};c.toDataURL=()=>'data:image/png;base64,';c.toBlob=f=>f&&f(new Blob([]));return c;};
class FakeCanvas{constructor(w,h){fixCanvas(this);this.width=w||300;this.height=h||150;this.style={};this.dataset={};this.classList={add(){},remove(){},toggle(){},contains(){return false}};}setAttribute(){}getAttribute(){return null}addEventListener(){}remove(){}transferToImageBitmap(){return this}getBoundingClientRect(){return{x:0,y:0,left:0,top:0,width:this.width,height:this.height,right:0,bottom:0}}}
const ce=document.createElement.bind(document);
document.createElement=(n,...r)=>{if(String(n).toLowerCase()==='canvas')return fixCanvas(ce('canvas'));return ce(n,...r)};
for(const c of document.querySelectorAll('canvas'))fixCanvas(c);
const EP=window.HTMLElement.prototype;
for(const [k,v] of Object.entries({clientWidth:844,clientHeight:390,offsetWidth:60,offsetHeight:30,scrollHeight:300,scrollWidth:300,offsetLeft:0,offsetTop:0}))Object.defineProperty(EP,k,{get(){return v},configurable:true});
Object.defineProperty(EP,'scrollTop',{value:0,writable:true,configurable:true});Object.defineProperty(EP,'scrollLeft',{value:0,writable:true,configurable:true});
EP.getBoundingClientRect=()=>({x:0,y:0,left:0,top:0,width:60,height:30,right:60,bottom:30});EP.scrollIntoView=EP.scrollTo=EP.setPointerCapture=EP.focus=EP.blur=function(){};EP.animate=()=>({cancel(){},finished:Promise.resolve(),addEventListener(){}});
if(!('hidden' in EP))Object.defineProperty(EP,'hidden',{get(){return this.hasAttribute('hidden')},set(v){v?this.setAttribute('hidden',''):this.removeAttribute('hidden')},configurable:true});
const store=new Map();const LS={getItem:k=>store.has(k)?store.get(k):null,setItem:(k,v)=>{store.set(k,String(v))},removeItem:k=>store.delete(k),clear:()=>store.clear(),key:i=>[...store.keys()][i],get length(){return store.size}};
LS.setItem('thebound.lang',process.env.TBLANG||'es');
class Img{constructor(){this.width=this.naturalWidth=16;this.height=this.naturalHeight=16;this.complete=true;this.style={}}set src(v){this._s=v;push(vt,()=>this.onload&&this.onload())}get src(){return this._s}decode(){return Promise.resolve()}addEventListener(k,f){if(k==='load')push(vt,f)}setAttribute(){}}
class Obs{observe(){}unobserve(){}disconnect(){}}
class DeadWorker{constructor(){throw new Error('sin worker')}}
const defs={window:globalThis,self:globalThis,document,Date:VD,performance:{now:()=>vt,mark(){},measure(){}},localStorage:LS,sessionStorage:LS,Image:Img,HTMLElement:window.HTMLElement,HTMLCanvasElement:window.HTMLCanvasElement||FakeCanvas,HTMLImageElement:Img,Element:window.Element,Node:window.Node,Event:window.Event,CustomEvent:window.CustomEvent,DOMParser:window.DOMParser,OffscreenCanvas:FakeCanvas,ResizeObserver:Obs,MutationObserver:Obs,IntersectionObserver:Obs,Worker:DeadWorker,createImageBitmap:async()=>new FakeCanvas(16,16),ImageData:class{constructor(d,w,h){if(typeof d==='number'){h=w;w=d;d=new Uint8ClampedArray(w*h*4)}this.data=d;this.width=w;this.height=h||d.length/4/w}},
Path2D:class{moveTo(){}lineTo(){}arc(){}rect(){}ellipse(){}closePath(){}addPath(){}quadraticCurveTo(){}bezierCurveTo(){}},FontFace:class{load(){return Promise.resolve(this)}},matchMedia:()=>({matches:false,addEventListener(){},addListener(){},removeEventListener(){}}),innerWidth:844,innerHeight:390,devicePixelRatio:2,scrollTo(){},screen:{width:844,height:390,orientation:{addEventListener(){}}},location:{href:'file:///test.html',protocol:'file:',search:'',hash:'',host:'',pathname:'/test.html',origin:'null',reload(){}},history:{replaceState(){},pushState(){}},
getComputedStyle:()=>({getPropertyValue:()=>'',fontSize:'16px',display:'block',color:'#fff'}),alert(){},confirm:()=>true,prompt:()=>null,fetch:()=>Promise.reject(new Error('sin red')),XMLHttpRequest:class{open(){}send(){}setRequestHeader(){}addEventListener(){}},WebSocket:class{constructor(){throw new Error('sin red')}},
setTimeout:(f,ms=0,...a)=>push(vt+(+ms||0),()=>typeof f==='function'&&f(...a)),clearTimeout:id=>cancelled.add(id),setInterval:(f,ms=0,...a)=>push(vt+Math.max(16,+ms),()=>f(...a),Math.max(16,+ms)),clearInterval:id=>cancelled.add(id),requestAnimationFrame:f=>push(vt+16,()=>f(vt)),cancelAnimationFrame:id=>cancelled.add(id),requestIdleCallback:(f)=>push(vt+50,()=>f({timeRemaining:()=>0,didTimeout:false}))};
defs.DOMTokenList=document.body.classList.constructor;for(const k of ['HTMLInputElement','HTMLSelectElement','HTMLTextAreaElement','HTMLButtonElement','KeyboardEvent','PointerEvent','MouseEvent','TouchEvent','DocumentFragment','Text','NodeList','EventTarget','CanvasRenderingContext2D','AudioContext','CSS','Audio'])if(!(k in defs))defs[k]=(k in globalThis&&k==='EventTarget')?globalThis[k]:window[k]||class{};
defs.AudioContext=undefined;const evs={};defs.addEventListener=(k,f)=>{(evs[k]=evs[k]||[]).push(f)};defs.removeEventListener=()=>{};defs.dispatchEvent=()=>true;
for(const k in defs)Object.defineProperty(globalThis,k,{value:defs[k],writable:true,configurable:true});
Object.defineProperty(globalThis,'navigator',{value:{userAgent:'node',language:'es',languages:['es'],maxTouchPoints:5,onLine:false,hardwareConcurrency:4,deviceMemory:8,vibrate(){},storage:{},clipboard:{},getGamepads:()=>[]},configurable:true,writable:true});
Object.defineProperty(document,'visibilityState',{value:'visible',configurable:true});
document.fonts={ready:Promise.resolve(),load:()=>Promise.resolve([]),add(){},check:()=>true};
let errs=new Map();const noteErr=e=>{const k=String(e&&e.stack||e).split('\n').slice(0,2).join(' | ').slice(0,260);errs.set(k,(errs.get(k)||0)+1)};
const cw=console.warn;console.warn=(...a)=>{const k=a.map(x=>x&&x.stack?x.stack.split('\n').slice(0,3).join('|'):String(x)).join(' ').slice(0,260);errs.set(k,(errs.get(k)||0)+1)};
process.on('unhandledRejection',noteErr);
// avanza el reloj hasta 'to' ejecutando temporizadores
function runTo(to){while(tq.length&&tq[0].at<=to){const e=tq.shift();if(cancelled.has(e.id)){cancelled.delete(e.id);continue}vt=Math.max(vt,e.at);try{e.f()}catch(x){noteErr(x)}if(e.every&&!cancelled.has(e.id)){let i=tq.length;const at=vt+e.every;e.at=at;while(i>0&&tq[i-1].at>at)i--;tq.splice(i,0,e)}}vt=Math.max(vt,to);}
const E=c=>vm.runInThisContext(c);
async function boot(){vm.runInThisContext(js,{filename:'game.js'});for(let i=0;i<400;i++){runTo(vt+40);await new Promise(r=>setImmediate(r));if(E('typeof G!=="undefined"&&G.P&&titleMode&&!document.getElementById("title").hidden')){if(i>30)break}}}
module.exports={boot,E,runTo,errs,now:()=>vt,adv:ms=>runTo(vt+ms),store,tick:()=>new Promise(r=>setImmediate(r))};
E; 
