# vfg.sh g pagina : cuánto aguanta cada clase contra cada forma (flujos st_g_*)
cd ~/w/arnes; while [ ! -f out/fin_vg ]; do sleep 2; done
export PRE=~/w/arnes/pre.js REP=1 CAP=150 PAGE=$2 T=30
D=$(for f in pequena insecto cefiro ascua prisma coloso astral rastreador abisal bolido zarzal lobezno circuito espectro momia franken vigia; do case $f in insecto|espectro|momia) echo -n "$1_$f/50,";; *) echo -n "$1_$f/22,";; esac; done | sed 's/,$//'); export CLS=$D
for c in guerrero pez asesino mago arquero bardo invocador; do for l in 60,150 300,500 700; do echo "$c $l"; done; done | xargs -P4 -L1 sh -c 'LV=$1 node sim.js d $0 v'$1'$(echo $1|tr -d ,) > out/logd_v'$1'_$0_$1.txt 2>&1'
echo ok > out/fin_v$1
