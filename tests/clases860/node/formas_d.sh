# formas_d.sh TAG(clases) PAGINA : cada forma contra cada clase, en los dos sentidos
cd ~/w/arnes; export PRE=~/w/arnes/pre.js REP=1 CAP=150 STAG=$1 PAGE=$2 LV=${LV:-150,300,700} PF=${PF:-normal,prep}
F="pequena insecto cefiro ascua prisma coloso astral rastreador abisal bolido zarzal lobezno circuito espectro momia franken vigia"
D=$(for f in $F; do case $f in insecto|espectro|momia) echo -n "f_$f/50,";; *) echo -n "f_$f/22,";; esac; done | sed 's/,$//')
( for f in humano $F; do echo "F $f"; done; for c in guerrero pez asesino mago arquero bardo invocador; do echo "C $c"; done ) | xargs -P4 -L1 sh -c 'if [ $0 = F ]; then f=$1; [ $f = humano ] && f=; T=60 FORMA=$f CLS=guerrero,pez,asesino,mago,arquero,bardo,invocador node sim.js d transmutador ff_$1 > out/logd_ff_$1.txt 2>&1; else T=30 CLS='$D' node sim.js d $1 vf > out/logd_vf_$1.txt 2>&1; fi'
echo ok > out/fin_ff
