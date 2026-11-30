// Match each wearable set to the boss sprite, with native layers and body anchors.
const SKYJ_HENNA=pal(['#35190b','#59311c','#795238','#a47750','#d6a76c']);
const SKYJ_WING=pal(['#657088','#8b97a9','#b9c6d5','#e1eafa','#fffaff']);
const SKYJ_LOOKS=[
 ['bellamy','head','of_headwrap',SY.oro,SY.marino,'Banda de Bellamy','Bellamy’s headband'],
 ['bellamy','body','vest',SY.marino,SY.rojo,'Chaleco abierto de Bellamy','Bellamy’s open vest'],
 ['bellamy','legs','wraps',SY.gris,SY.blanco,'Pantalón de Bellamy','Bellamy’s trousers'],
 ['satori','head','ranger',SY.oro,SY.rojo,'Sombrero de Satori','Satori’s hat'],
 ['satori','body','skyj_satori_robe',SY.blanco,SY.oro,'Túnica de los orbes de Satori','Satori’s orb robe'],
 ['satori','legs','baggy',SY.blanco,SY.crema,'Bombachos de Satori','Satori’s trousers'],
 ['satori','feet','sandals',SY.oro,SY.crema,'Sandalias de Satori','Satori’s sandals'],
 ['shura','head','hood',SKYJ_HENNA,SY.crema,'Gorro de aviador de Shura','Shura’s flight cap'],
 ['shura','body','coat',SKYJ_HENNA,SY.crema,'Chaqueta de aviador de Shura','Shura’s flight jacket'],
 ['shura','legs','baggy',SY.oliva,SKYJ_HENNA,'Bombachos de Shura','Shura’s trousers'],
 ['gedatsu','head','circlet',SY.negro,SY.morado,'Diadema de Gedatsu','Gedatsu’s circlet'],
 ['gedatsu','body','coat',SY.morado,SY.celeste,'Chaqueta violeta de Gedatsu','Gedatsu’s violet jacket'],
 ['gedatsu','legs','rm_pantalon',SY.morado,SY.marino,'Pantalón de Gedatsu','Gedatsu’s trousers'],
 ['gedatsu','feet','boots',SY.morado,SY.negro,'Botas de Gedatsu','Gedatsu’s boots'],
 ['ohm','head','shades',SY.negro,SY.gris,'Gafas oscuras de Ohm','Ohm’s dark glasses'],
 ['ohm','body','warpaint',SY.crema,SY.oliva,'Torso y brazales de Ohm','Ohm’s top and bracers'],
 ['ohm','legs','baggy',SY.gris,SY.oliva,'Bombachos de Ohm','Ohm’s trousers'],
 ['wyper','head','of_headwrap',SKYJ_HENNA,SY.rojo,'Cinta de Wyper','Wyper’s headband'],
 ['wyper','body','warpaint',SY.crema,SY.rojo,'Pintura de guerra de Wyper','Wyper’s war paint'],
 ['wyper','legs','skyj_wyper_fringe',SKYJ_HENNA,SY.crema,'Faldellín de Wyper','Wyper’s fringe skirt'],
 ['satori','back','wings',SKYJ_WING,SY.blanco,'Alas de Satori','Satori’s wings'],
 ['shura','back','wings',SKYJ_WING,SY.crema,'Alas de Shura','Shura’s wings'],
 ['gedatsu','back','wings',SKYJ_WING,SY.morado,'Alas de Gedatsu','Gedatsu’s wings'],
 ['ohm','back','wings',SKYJ_WING,SY.gris,'Alas de Ohm','Ohm’s wings'],
 ['wyper','back','wings',SKYJ_WING,SY.crema,'Alas shandianas de Wyper','Wyper’s Shandian wings']
];
fitKind('body','skyj_satori_robe',(p,a,s)=>{
 const y0=Math.round(a.torsoTop),end=Math.min(Math.round(a.base)-3,Math.round(a.legTop)+5);
 for(let y=y0+1;y<=end;y++){
  const flare=Math.round(Math.sin((y-y0)/(end-y0)*Math.PI)*(a.side?2:3));
  const x0=a.tx0-flare;
  p.hl(x0,y,a.tw+flare*2,y===end?s.m[1]:s.m[3]);
  if(!a.up&&(y-y0)%4===2){
   p.ell(a.cx+(a.side?a.d*2:0),y,1.5,1.5,s.s[2]);p.set(a.cx+(a.side?a.d*2:0),y,s.s[4]);
  }
 }
});
fitKind('legs','skyj_wyper_fringe',(p,a,s)=>{
 const top=Math.round(a.legTop),last=Math.min(Math.round(a.base)-3,top+5),w=Math.round(a.tw)+2,x=Math.round(a.cx-w/2);
 p.hl(x,top,w,s.s[2]);
 for(let j=0;j<w;j++)for(let y=top+1;y<=last-j%3;y++)p.set(x+j,y,s.m[j%3+1]);
},{skin:true});
for(const [id,slot,k,m,s,es,en] of SKYJ_LOOKS){
 const cover=k==='hood'?'hood':k==='shades'?null:slot==='head'?'hat':undefined;
 skyjCosmeticFit(id,slot,k,m,s,{label:L2(es,en),cover,o:m,i:s,tr:s,nopaint:id==='ohm',
  ...(id==='wyper'&&slot==='body'?{l:[C('#7f1c1e'),C('#bd3e37')]}:{})});
}
