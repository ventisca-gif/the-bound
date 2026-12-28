// lo que haría una persona con la mecánica nueva: el arquero va hacia la marca (tarda en reaccionar), el mago se queda quieto
CMBOT=function(o,dt){const P=G.P;if(typeof CM==='undefined')return;
 if(P.cls==='arquero'&&CM.wk&&!(P.dashT>0)){const w=CM.wk;if(G.t-w.t<.35)return;if(!cmAtSpot(P,w)){const m=w.m,a=Math.atan2(P.y-m.y,P.x-m.x),d=angDiff(CM_Q[w.q],a),R=Math.max(50,Math.min(90,Math.hypot(P.x-m.x,P.y-m.y))),b=a+Math.sign(d)*Math.min(Math.abs(d),.5),x=m.x+Math.cos(b)*R-P.x,y=m.y+Math.sin(b)*R-P.y,l=Math.hypot(x,y)||1;inp.jx=x/l;inp.jy=y/l}}
};
