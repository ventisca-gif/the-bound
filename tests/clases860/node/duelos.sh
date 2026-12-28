# duelos.sh tag página
cd ~/w/arnes; export PAGE=$2 PRE=~/w/arnes/pre.js REP=1 CAP=180 CLS=guerrero,pez,asesino,mago,arquero,bardo,invocador
echo guerrero pez asesino mago arquero bardo invocador | tr ' ' '\n' | xargs -P${3:-4} -I{} sh -c "node --max-old-space-size=3000 sim.js d {} $1 > out/log_$1_d_{}.txt 2>&1"; echo ok > out/fin_d_$1
