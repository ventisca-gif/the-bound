// fuerza en duelo = daño por segundo x aguante, relativa a la media (sin Transmutador)
const fs=require('fs');const tag=process.argv[2];const CL='guerrero,pez,asesino,mago,arquero,bardo,invocador,transmutador'.split(',');const J=(k,c)=>{try{return JSON.parse(fs.readFileSync(`out/${k}_${tag}_${c}.json`))}catch(e){return null}};
const st={},eh={};for(const c of CL){st[c]=J('st',c);eh[c]=J('eh',c)}const keys=Object.keys(st.guerrero);const d=(c,k)=>st[c][k].out.reduce((a,x)=>a+x[1],0)/(+process.env.T||60);
if(process.argv[3]==='ref'){const o={};for(const k of keys)o[k]=Math.exp(CL.slice(0,7).reduce((a,c)=>a+Math.log(d(c,k)),0)/7);fs.writeFileSync('out/ref.json',JSON.stringify(o));console.log(JSON.stringify(o));process.exit()}
const P=(s,n=10)=>String(s).padStart(n);const F={};for(const k of keys){const p=CL.map(c=>st[c]&&eh[c]?d(c,k)*eh[c][k]:0),g=Math.exp(p.slice(0,7).reduce((a,x)=>a+Math.log(x),0)/7);CL.forEach((c,i)=>(F[c]=F[c]||{})[k]=p[i]/g)}
for(const [t,f] of [['dps',(c,k)=>Math.round(d(c,k))],['aguante (s)',(c,k)=>eh[c][k].toFixed(0)],['FUERZA (1 = igualado)',(c,k)=>F[c][k].toFixed(2)]]){console.log('\n'+t);console.log(P('',13)+keys.map(k=>P(k)).join(''));for(const c of CL)if(st[c]&&eh[c])console.log(P(c,13)+keys.map(k=>P(f(c,k))).join(''))}
fs.writeFileSync(`out/fz_${tag}.json`,JSON.stringify(F));
