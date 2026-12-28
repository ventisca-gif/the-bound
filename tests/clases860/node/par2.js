// fuerza por duelos por parejas (sin transmutador): node par2.js tag [solve]
const fs=require('fs');const tag=process.argv[2];const CL='guerrero,pez,asesino,mago,arquero,bardo,invocador'.split(',');const J=c=>JSON.parse(fs.readFileSync(`out/du_${tag}_${c}.json`));const D={};for(const c of CL)D[c]=J(c);
const keys=[];for(const l of (process.env.LV||'60,150,300,500,700').split(','))for(const p of ['normal','prep'])keys.push(l+p);const F={};
for(const c of CL){F[c]={};for(const k of keys){let g=0,n=0;for(const b of CL)if(b!==c&&D[c][b+'|'+k]&&D[b][c+'|'+k]){g+=Math.log(D[c][b+'|'+k]/D[b][c+'|'+k]);n++}F[c][k]=n?Math.exp(g/n):NaN}}
console.log(' '.repeat(11)+keys.map(k=>k.padStart(10)).join(''));for(const c of CL)console.log(c.padEnd(11)+keys.map(k=>F[c][k].toFixed(2).padStart(10)).join(''));
if(process.env.M)for(const k of process.env.M.split(',')){console.log(k);for(const a of CL)console.log(a.padEnd(11)+CL.map(b=>(D[a][b+'|'+k]/D[b][a+'|'+k]).toFixed(2).padStart(7)).join('')+'  vive '+CL.map(b=>D[a][b+'|'+k].toFixed(0)).join(' '))}
fs.writeFileSync(`out/pz_${tag}.json`,JSON.stringify(F));
