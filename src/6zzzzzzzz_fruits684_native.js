// Native fruit preview: all artwork is drawn by the game's Pix primitives, never image assets.
const DF684_CACHE=new Map(),DF684_SIZE=192,DF684_STEPS=12,DF684_LIMIT=64;
function df684Rand(n){const v=Math.sin(n*127.17+31.73)*43758.5453;return v-Math.floor(v);}
function df684Line(p,x,y,xx,yy,w,c){const dx=xx-x,dy=yy-y,l=Math.hypot(dx,dy)||1;for(let i=-w/2;i<=w/2;i++)p.line(x-dy/l*i,y+dx/l*i,xx-dy/l*i,yy+dx/l*i,c);if(w>2){p.ell(x,y,w/2,w/2,c);p.ell(xx,yy,w/2,w/2,c);}}
function df684Path(p,pts,w,c){for(let i=1;i<pts.length;i++)df684Line(p,...pts[i-1],...pts[i],w,c);}
function df684Arc(p,cx,cy,rx,ry,start,end,w,c,n=40){let prev=null;for(let i=0;i<=n;i++){const a=start+(end-start)*i/n,pt=[cx+Math.cos(a)*rx,cy+Math.sin(a)*ry];if(prev)df684Line(p,...prev,...pt,w,c);prev=pt;}}
function df684Curve(p,a,b,c,d,w,col){let prev=a;for(let i=1;i<=24;i++){const t=i/24,q=1-t,pt=[q*q*q*a[0]+3*q*q*t*b[0]+3*q*t*t*c[0]+t*t*t*d[0],q*q*q*a[1]+3*q*q*t*b[1]+3*q*t*t*c[1]+t*t*t*d[1]];df684Line(p,...prev,...pt,w,col);prev=pt;}}
function df684Star(p,x,y,r,c){p.line(x-r,y,x+r,y,c);p.line(x,y-r,x,y+r,c);p.set(x-1,y-1,c);p.set(x+1,y+1,c);}
function df684Dust(p,t,colors,n=35,rx=80,ry=65){for(let i=0;i<n;i++){const seed=i*5+17,a=df684Rand(seed)*6.283,r=(.2+((df684Rand(seed+1)+t*.6)%1)*.8),x=96+Math.cos(a)*rx*r,y=98+Math.sin(a)*ry*r,s=1+Math.floor(df684Rand(seed+2)*2);p.ell(x,y,s,s*.65,C(colors[i%colors.length]));}}
function df684Crystal(p,x,y,w,h,lean=0){const pts=[[x-w*.55,y],[x-w*.35+lean,y-h*.72],[x+lean,y-h],[x+w*.42+lean,y-h*.68],[x+w*.55,y]];p.poly(pts,C('#245273'));p.poly([[x-w*.4,y-2],[x-w*.23+lean,y-h*.71],[x+lean,y-h+2],[x+w*.3+lean,y-h*.66],[x+w*.4,y-2]],C('#71cdec'));p.poly([[x+lean,y-h+3],[x+w*.3+lean,y-h*.66],[x+w*.2,y-4],[x,y-2]],C('#b2effb'));p.line(x+lean,y-h+3,x-1,y-4,C('#effeff'));p.line(x-w*.23+lean,y-h*.71,x+w*.3+lean,y-h*.66,C('#c5f6ff'));p.line(x-w*.3,y-3,x+w*.3,y-3,C('#3d85b1'));}
function df684Bolt(p,pts,w=6){df684Path(p,pts,w+7,C('#242c63'));df684Path(p,pts,w+3,C('#4967d4'));df684Path(p,pts,w,C('#31bded'));df684Path(p,pts,Math.max(1,w*.4),C('#e6ffff'));}
function df684Lightning(p,a,b,seed,t,w=4){const pts=[a],dx=b[0]-a[0],dy=b[1]-a[1],len=Math.hypot(dx,dy)||1;for(let i=1;i<8;i++){const z=(df684Rand(seed+i+Math.floor(t*12)*37)-.5)*20;pts.push([a[0]+dx*i/8-dy/len*z,a[1]+dy*i/8+dx/len*z]);}pts.push(b);df684Bolt(p,pts,w);return pts;}
function df684Paw(p,x,y,s,t=0){const dark=C('#563f77'),mid=C('#b795dc'),edge=C('#eedbfb'),white=C('#fff4fc');p.ell(x,y+5*s,20*s,17*s,dark);p.ell(x,y+3*s,18*s,16*s,mid);p.ell(x-2*s,y+1*s,15*s,13*s,edge);p.ell(x-6*s,y+7*s,9*s,8*s,white);p.ell(x+6*s,y+7*s,9*s,8*s,white);p.ell(x,y+1*s,9*s,10*s,white);for(let i=0;i<4;i++){const a=(i-1.5)*.55,px=x+Math.sin(a)*22*s,py=y-18*s-Math.cos(a)*6*s;p.ell(px,py,7*s,9*s,dark);p.ell(px-1*s,py-1*s,5.5*s,7*s,edge);p.ell(px-2*s,py-3*s,2*s,3*s,white);}df684Arc(p,x,y,29*s,33*s,.2+t,.9+Math.PI*1.5+t,2*s,C('#75d3ee'));}
function df684Rock(p,x,y,s,tint=0){const cs=['#745139','#a47343','#d4a365','#f2cf8f'];p.poly([[x-s,y],[x-s*.6,y-s*.7],[x+s*.3,y-s],[x+s,y-s*.2],[x+s*.7,y+s*.5],[x-s*.3,y+s*.7]],C(cs[0]));p.poly([[x-s*.6,y-s*.7],[x+s*.3,y-s],[x+s*.7,y-s*.1],[x,y+s*.2]],C(cs[2]));p.poly([[x,y+s*.2],[x+s*.7,y-s*.1],[x+s*.7,y+s*.5],[x-s*.3,y+s*.7]],C(cs[1]));p.line(x-s*.5,y-s*.65,x+s*.25,y-s*.9,C(cs[3]));}
function df684Crescent(p,t,sand=false){const outer=[],inner=[];for(let i=0;i<=32;i++){const q=i/32,a=-1.32+q*2.64,x=78+Math.cos(a)*73,y=96+Math.sin(a)*70;outer.push([x,y]);inner.unshift([x-29*Math.sin(q*Math.PI),y]);}p.poly([...outer,...inner],C(sand?'#9b683e':'#3d83ae'));const middle=outer.map(([x,y],i)=>[x-3*Math.sin(i/32*Math.PI),y]);const back=outer.map(([x,y],i)=>[x-23*Math.sin(i/32*Math.PI),y]).reverse();p.poly([...middle,...back],C(sand?'#d6a46a':'#91dff4'));df684Path(p,outer,2,C(sand?'#f4d69b':'#e9fcff'));for(let i=0;i<9;i++){const a=-1.1+i*.26,x=78+Math.cos(a)*71,y=96+Math.sin(a)*68;p.poly([[x-4,y-3],[x-14,y+8],[x-5,y+13]],C(sand?'#bd8b54':'#68b8d8'));}if(!sand)for(let i=0;i<5;i++)df684Crystal(p,43+i*8,124-i*8,6,12,4);}
function df684Glow(p,kind){const color=C({doru:'#d4c9ed',hie:'#86d7ed',goro:'#5d8ce7',suna:'#d3a369',nikyu:'#d7a3e7',ito:'#e9a7cc'}[kind]);for(let y=-75;y<=75;y++)for(let x=-82;x<=82;x++){const r=x*x/(82*82)+y*y/(75*75);if(r>=1)continue;const alpha=Math.round((1-r)*(1-r)*(kind==='goro'?29:16));if(alpha)p.set(96+x,96+y,((color&0xffffff)|(alpha<<24))>>>0);}}
function df684Paint(id,t){const p=new Pix(192,192),D=DF683_IDS[id],k=D.kind,row=D.row,PI=Math.PI,s=Math.sin(t*PI),grow=.65+.35*s;df684Glow(p,k);
 if(k==='doru'){
  const dark=C('#79749a'),wax=C('#d9cfec'),light=C('#fff4e0');
  if(row===0||row===3){
   df684Path(p,[[25,101],[69,89],[126,102]],row===3?16:9,dark);
   p.ball(131,101,row===3?31:21,row===3?24:13,[dark,wax,light]);
  }else{
   const width=row===2?100:55,x=96-width/2;
   p.ell(96,133,65,15,dark);p.rect(x,82-s*20,width,47+s*20,wax);
   for(let n=0;n<5;n++)p.ell(x+width*(n+.5)/5,88-s*20,6,12+n%3*4,light);
   if(row===1)p.ball(96,53,10,17,[C('#df713b'),C('#ffd05d'),light]);
  }
  df684Dust(p,t,['#d2c6e8','#fff4dc','#9b91b4'],24);
 }
 if(k==='hie'){
  const ice=C('#91e7fa'),white=C('#edfeff'),blue=C('#3c86b7');
  if(row===0)df684Crescent(p,t);
  if(row===1){p.poly([[39,99],[87,77],[136,88],[170,95],[137,103],[90,113]],blue);p.poly([[43,98],[93,87],[135,91],[162,95],[129,98],[92,106]],ice);for(const side of [-1,1])for(let i=0;i<8;i++){const x=103-i*7,y=94+side*(8+i*1.3),tip=side*(32+Math.sin(t*6.283+i*.23)*7+(7-i)*3);p.poly([[x+15,y],[x-35-i*1.5,y+tip],[x-9,y+side*7]],blue);p.poly([[x+11,y],[x-30-i,y+tip*.9],[x-5,y+side*4]],ice);p.line(x+8,y,x-26-i,y+tip*.83,white);}df684Crystal(p,132,99,12,25,6);p.poly([[136,88],[155,94],[136,96]],white);p.ell(138,89,5,4,ice);p.poly([[141,88],[154,92],[141,93]],white);p.set(139,88,C('#173850'));p.line(118,101,123,110,blue);p.line(123,110,130,109,white);p.line(113,103,116,113,blue);p.line(116,113,123,114,white);for(let i=0;i<3;i++)df684Curve(p,[82,99],[65,100+i*2],[42,109+i*4],[25,117+i*5],2,ice);}
  if(row===2){df684Arc(p,96,132,63,16,0,PI*2,3,blue);for(let i=0;i<9;i++){const a=i/9*PI*2;df684Crystal(p,96+Math.cos(a)*54,126+Math.sin(a)*13,14,28+(i%3)*16+20*s,Math.cos(a)*9);}df684Crystal(p,96,133,25,75*grow,-5);df684Crystal(p,74,136,18,49*grow,-9);df684Crystal(p,117,136,19,55*grow,9);}
  if(row===3){for(let r=68;r>8;r-=12)df684Arc(p,96,111,r,r*.49,0,PI*2,r===68?4:2,r===68?ice:blue);for(let i=0;i<12;i++){const a=i/12*PI*2,x=96+Math.cos(a)*68,y=111+Math.sin(a)*34;const pts=[[96,111],[96+Math.cos(a+.16)*34,111+Math.sin(a+.16)*17],[x,y]];df684Path(p,pts,2,white);if(i%2===0)df684Crystal(p,x,y,12,22+15*s,Math.cos(a)*4);}for(let i=0;i<8;i++)df684Crystal(p,48+i*14,118+Math.sin(i)*10,10,18+(i%3)*8,5);}
  df684Dust(p,t,['#edfeff','#4e8eac','#91d7e9'],28);for(let i=0;i<6;i++)df684Star(p,36+df684Rand(i)*120,40+df684Rand(i+8)*106,2+i%2,white);
 }
 if(k==='goro'){
  if(row===0){const pts=df684Lightning(p,[25,97],[165,96],3,t,7);for(let i=2;i<7;i+=2){const a=pts[i];df684Lightning(p,a,[a[0]+22,a[1]+(i%4?-39:42)],20+i,t,2);}df684Star(p,159,96,12,C('#efffff'));}
  if(row===1){for(let i=0;i<3;i++)df684Lightning(p,[82+i*14,22],[96,135],30+i,t,4);for(let i=0;i<7;i++){const a=i/7*PI*2;df684Lightning(p,[96,132],[96+Math.cos(a)*65,132+Math.sin(a)*27],60+i,t,2);}df684Arc(p,96,137,59,20,0,PI*2,2,C('#92f1ff'));}
  if(row===2){const pts=[];for(let i=0;i<28;i++){const x=28+i*4.4,y=100+Math.sin(i*.24-t*3)*27;pts.push([x,y]);}df684Bolt(p,pts,12);for(let i=4;i<26;i+=3){const [x,y]=pts[i];df684Bolt(p,[[x-9,y-4],[x-8,y-19],[x+6,y-5]],2);}const [x,y]=pts[27];p.poly([[x-7,y-8],[x+15,y-18],[x+12,y-5],[x+30,y],[x+10,y+9],[x-9,y+7]],C('#4c77d6'));p.poly([[x-5,y-5],[x+11,y-11],[x+8,y-2],[x+23,y],[x+7,y+4],[x-6,y+3]],C('#d4fbff'));p.set(x+8,y-4,C('#ffed9a'));p.rect(x+12,y+3,13,3,C('#263468'));p.poly([[x+14,y+2],[x+17,y+2],[x+15,y+8]],C('#f2ffff'));p.poly([[x+21,y+2],[x+24,y+2],[x+22,y+7]],C('#f2ffff'));df684Bolt(p,[[x+4,y-12],[x-4,y-30],[x+1,y-23]],2);for(let i=0;i<3;i++){const q=pts[10+i*5];df684Lightning(p,q,[q[0]-5,q[1]+29],80+i,t,2);}}
  if(row===3){const r=34+27*s;p.ball(96,96,r,r,[C('#101c42'),C('#23326c'),C('#3446a5'),C('#5166d7')]);for(let i=0;i<5;i++){const a=i*1.27+t*2;df684Lightning(p,[96+Math.cos(a)*r*.8,96+Math.sin(a)*r*.8],[96+Math.cos(a+2)*r*.9,96+Math.sin(a+2)*r*.9],100+i,t,2);}for(let i=0;i<9;i++){const a=i/9*PI*2+t*.4;df684Lightning(p,[96+Math.cos(a)*r,96+Math.sin(a)*r],[96+Math.cos(a)*82,96+Math.sin(a)*78],120+i,t,2);}df684Arc(p,96,96,r+4,r+4,t,t+PI*1.65,3,C('#9aebff'));}
  df684Dust(p,t,['#54cbea','#95eeff','#5862b5'],22,79,73);
 }
 if(k==='suna'){
  if(row===0){df684Crescent(p,t,true);for(let i=0;i<16;i++){const x=24+df684Rand(i+1)*65,y=70+df684Rand(i+2)*65;p.line(x,y,x+16,y-5,C('#b38450'));}}
  if(row===1){for(let i=0;i<14;i++){const y=151-i*8,r=9+i*3.3;df684Arc(p,96+Math.sin(i*.4+t*6.283)*5,y,r,r*.26,0,PI*2,8,C('#805837'));df684Arc(p,96+Math.sin(i*.4+t*6.283)*5,y-2,r,r*.26,t*7+i*.5,t*7+i*.5+PI*1.3,5,C('#d4a164'));df684Arc(p,96+Math.sin(i*.4+t*6.283)*5,y-3,r-1,r*.22,t*7+i*.5,t*7+i*.5+PI*.7,2,C('#f2d292'));}for(let i=0;i<7;i++)df684Rock(p,36+df684Rand(i+6)*120,69+df684Rand(i+2)*85,2+i%4);}
  if(row===2){p.ell(96,116,69,35,C('#73503a'));for(let i=8;i>=0;i--){const r=9+i*7;df684Arc(p,96,116,r,r*.49,0,PI*2,5,C(i%2?'#ae7a46':'#d5a366'));df684Arc(p,96,113,r,r*.48,t*6.283+i*.4,t*6.283+i*.4+PI*.9,2,C('#f3d08c'));}p.ell(96,116,13,6,C('#4e382d'));for(let i=0;i<6;i++)df684Rock(p,35+df684Rand(i+4)*121,107+df684Rand(i+10)*45,3+i%3);}
  if(row===3){const spread=38+30*s;for(let i=0;i<12;i++){const a=i/12*PI*2,r=spread*(.6+df684Rand(i)*.5),x=96+Math.cos(a)*r,y=115+Math.sin(a)*r*.5;df684Rock(p,x,y,10+df684Rand(i+9)*9);df684Line(p,96,116,x,y,2,C('#64462d'));if(i%2===0)df684Rock(p,x+Math.cos(a)*12,y-18-22*s,4+i%4);}for(let i=0;i<7;i++){const a=i*.9;df684Arc(p,96,115,spread+8,spread*.48,a,a+.35,3,C('#ecd399'));}}
  df684Dust(p,t,['#926437','#c99759','#edcc8e','#f3dfb3'],60,83,69);
 }
 if(k==='nikyu'){
  const violet=C('#a87cca'),pink=C('#e8b8df'),light=C('#fbf1ff');
  if(row===0){for(let i=0;i<4;i++){const x=38+i*18;df684Arc(p,x,98,12+i*3,18+i*4,-1.5,1.5,3,i%2?pink:violet);}for(let i=0;i<8;i++)p.hl(23+i%3*9,68+i*8,40-i%3*9,C(i%2?'#7688b9':'#c5c3eb'));df684Paw(p,130,100,1.08,t);}
  if(row===1){for(let i=0;i<6;i++){const x=55+(i%2)*69,y=52+Math.floor(i/2)*42;for(let j=0;j<3;j++)p.hl(x-28-j*5,y+j*5,25, j===1?light:violet);df684Paw(p,x+10,y,.45+.08*Math.sin(t*6.283+i),t);}}
  if(row===2){const y=134,rx=65,ry=80;for(let i=0;i<5;i++)df684Arc(p,96,y,rx-i,ry-i,PI,PI*2,1,i===0?violet:i===4?light:pink);df684Arc(p,96,y,rx,18,0,PI*2,3,pink);for(let i=1;i<4;i++){const x=96+(i-2)*31;df684Curve(p,[x,y-2],[x-20,55],[x+20,55],[x,y-78],1,light);}for(let j=1;j<4;j++){const h=j*19,rr=rx*Math.sqrt(1-(h/ry)**2);df684Arc(p,96,y-h,rr,rr*.18,PI,PI*2,1,violet);}for(let i=0;i<3;i++)df684Paw(p,55+i*41,132,.32,t);df684Star(p,96,56,6,light);}
  if(row===3){const r=38+25*s;for(let i=0;i<3;i++)df684Arc(p,96,97,r+i*8,(r+i*8)*.93,0,PI*2,3,i===1?light:violet);for(let i=0;i<12;i++){const a=i/12*PI*2;df684Line(p,96+Math.cos(a)*(r-2),97+Math.sin(a)*(r-2),96+Math.cos(a)*83,97+Math.sin(a)*83,2,i%2?pink:light);}df684Paw(p,96,102,.8+.33*s,t);for(let i=0;i<10;i++){const a=i/10*PI*2,x=96+Math.cos(a)*(r+10),y=101+Math.sin(a)*(r+10)*.9;p.ball(x,y,8+i%3,5+i%3,[violet,pink,light]);}}
  df684Dust(p,t,['#bda6dc','#f4e1f0','#78c4dc'],20);
 }
 if(k==='ito'){
  const dark=C('#683950'),pink=C('#d988b9'),light=C('#ffe7f3'),palette=['#f5cb8d','#acd6e2','#e8a2bb','#b9b0e3','#e0d8be'];
  if(row===0){for(let i=0;i<5;i++){const a=[24,96+(i-2)*2],b=[65,22+i*31+Math.sin(t*6.283)*8],c=[112,33+i*31],d=[169,67+i*14];df684Curve(p,a,b,c,d,4,dark);df684Curve(p,a,b,c,d,2,C(palette[i]));df684Star(p,...d,4,light);}df684Star(p,25,96,8,light);}
  if(row===1){for(let i=0;i<7;i++){const y=96+(i-3)*3;df684Curve(p,[20,y],[65,64+i*9+Math.sin(t*6.283)*9],[110,119-i*5],[159,96],i%2?2:3,i%2?pink:dark);}df684Curve(p,[20,96],[66,75],[108,115],[166,96],2,light);p.poly([[145,82],[177,96],[145,110],[154,96]],C('#f6bd8e'));p.line(154,96,177,96,light);df684Star(p,168,96,9,light);}
  if(row===2){const top=[96,33];for(let i=0;i<7;i++){const a=i/7*PI*2,x=96+Math.cos(a)*63,y=133+Math.sin(a)*19;df684Curve(p,top,[x,45],[x+Math.sin(t*6.283+i)*5,90],[x,y],2,i%2?pink:light);df684Star(p,x,y,3,light);}for(let r=0;r<4;r++){const y=66+r*21,rx=22+r*13;df684Arc(p,96,y,rx,rx*.22,0,PI*2,1,pink);}df684Star(p,...top,7,light);}
  if(row===3){for(let i=0;i<16;i++){const a=i/16*PI*2,rx=70,ry=34,ox=96+Math.cos(a)*rx,oy=83+Math.sin(a)*ry-18,sway=Math.sin(t*6.283+i)*9;df684Curve(p,[ox,oy],[ox+sway,oy+30],[96+Math.cos(a+1)*22,115],[96,140],3,dark);df684Curve(p,[ox,oy],[ox+sway,oy+30],[96+Math.cos(a+1)*22,115],[96,140],i%3?1:2,i%3?pink:light);p.poly([[ox,oy-8],[ox+3,oy+2],[ox,oy+6],[ox-3,oy+2]],light);}df684Arc(p,96,142,58,14,0,PI*2,2,pink);df684Star(p,96,140,12,light);}
  df684Dust(p,t,['#aa648d','#efbad6','#fae6ed'],19,77,64);
 }
 return p;
}
function df684Frame(id,phase){const i=((Math.floor(phase*DF684_STEPS)%DF684_STEPS)+DF684_STEPS)%DF684_STEPS,key=id+':'+i;if(DF684_CACHE.has(key)){const c=DF684_CACHE.get(key);DF684_CACHE.delete(key);DF684_CACHE.set(key,c);return c;}const c=df684Paint(id,i/(DF684_STEPS-1)).canvas();DF684_CACHE.set(key,c);while(DF684_CACHE.size>DF684_LIMIT)DF684_CACHE.delete(DF684_CACHE.keys().next().value);return c;}
