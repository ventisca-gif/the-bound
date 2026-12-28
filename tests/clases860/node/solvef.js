// node solvef.js fuerzas.json : ajusta TM_PVP_NV (daño entre jugadores de cada forma, por nivel)
const fs=require('fs');const F=JSON.parse(fs.readFileSync(process.argv[2])),src='/home/claude/the-bound/src/6zzzzzzzz_transmutador_zz_v860_pvp.js';let old={};if(fs.existsSync(src))old=eval('('+/const TM_PVP_NV = (\{[\s\S]*?\});/.exec(fs.readFileSync(src,'utf8'))[1]+')');const EX=+(process.argv[3]||1);
const L=[];for(const f in F)L.push(`  ${f}: [`+Object.keys(F[f]).map(l=>{const o=(old[f]||[]).find(q=>q[0]==l);return `[${l}, ${Math.min(4,Math.max(.15,(o?o[1]:1)/Math.pow(F[f][l],EX))).toFixed(2)}]`}).join(', ')+']');
fs.writeFileSync(src,`// 8.60 (solo APK): lo que cada forma del Transmutador pega a OTROS JUGADORES cambia con el nivel. Antes el factor era fijo: a nivel 150 perdían casi
// todos los duelos y a nivel 700 ganaban casi todos. Ni la vida ni el daño a monstruos y jefes pasan por aquí. Se mide con tests/clases860/node (ffm.js, solvef.js).
const TM_PVP_NV = {
${L.join(',\n')}
};
function tmPvpNv(f, lv) { const T = TM_PVP_NV[f]; if (!T) return 1; if (lv <= T[0][0]) return T[0][1]; for (let i = 1; i < T.length; i++) if (lv <= T[i][0]) { const [a, x] = T[i - 1], [b, y] = T[i]; return x + (y - x) * (lv - a) / (b - a); } return T[T.length - 1][1]; }
hookAround('tmPvpMul', (next, f, lv) => next(f, lv) * tmPvpNv(f, lv || G.P?.lv || 1));
`);console.log(L.join('\n'));
