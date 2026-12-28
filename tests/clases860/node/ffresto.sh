cd ~/w/arnes; while [ ! -f out/fin_pve ]; do sleep 2; done
export PRE=~/w/arnes/pre.js REP=1 CAP=150 STAG=n4 PAGE=~/w/n4.html T=60 CLS=guerrero,pez,asesino,mago,arquero,bardo,invocador
for f in pequena insecto cefiro ascua prisma coloso astral rastreador abisal bolido zarzal lobezno circuito espectro momia franken vigia; do echo "$f normal 60,500 fg"; echo "$f prep 60,150,300,500,700 fp"; done | xargs -P4 -L1 sh -c '[ -f out/du_$3_$0_transmutador.json ] && exit 0; FORMA=$0 PF=$1 LV=$2 node sim.js d transmutador $3_$0 > out/logd_$3_$0.txt 2>&1'
echo ok > out/fin_ffr
