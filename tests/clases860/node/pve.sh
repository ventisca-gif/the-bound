cd ~/w/arnes; while [ ! -f out/fin_d_n3 ]; do sleep 2; done
for c in pez asesino mago arquero; do echo "$c old b"; echo "$c n3 n"; done | TMAX=150 REP=2 PF=normal LV=60,150,300,500,700 xargs -P4 -L1 sh -c 'PRE=~/w/arnes/pre.js PAGE=~/w/$1.html node sim.js pve $0 pv$2 > out/log_pve_$2_$0.txt 2>&1'
echo ok > out/fin_pve
