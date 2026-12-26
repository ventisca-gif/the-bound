# Gestos (8.31, Sergio: «que no ataquen de la misma manera, sus poses, mano…»): cómo ataca y cómo camina cada humano y cada cuadrúpedo.
# Humanos (heroe): ATQ tajo · estoc · barrido · alza · salto · giro · doble   |   AND normal · sigilo · marcha · pesado · cojo · corre
# Cuadrúpedos (cuad): ATQ zarpa · embiste · brinco · muerde · alzado       |   AND normal · trote · acecho
G={
 # humanos: (ataque, caminata)
 'bandido':('doble','sigilo'),'ladron':('estoc','corre'),'nomada':('giro','normal'),'v76_carterista':('estoc','sigilo'),'pirata':('barrido','pesado'),'pirata_fantasma':('giro','cojo'),
 'caballero':('tajo','marcha'),'bw_caballero':('alza','marcha'),'caballero_e':('barrido','marcha'),'caballero_rosas':('estoc','marcha'),'guardia_ley':('alza','marcha'),'lancero_sepulcral':('estoc','cojo'),'gladiador':('estoc','pesado'),'campeon':('salto','pesado'),
 'hechicera_violeta':('alza','normal'),'hechicera_carmesi':('barrido','normal'),'bruja_caldera':('salto','cojo'),'morgana':('giro','normal'),'dama_violeta':('doble','normal'),'dama_carmesi':('giro','normal'),
 'acolito_velo':('alza','sigilo'),'bibliotecario_ahogado':('tajo','cojo'),'diacono_eclipse':('barrido','normal'),'obispo_hueco':('salto','marcha'),'serafin_umbrio':('alza','normal'),'ultimo_portador':('barrido','pesado'),
 'cazador_corrupto':('alza','sigilo'),'cazador_caido':('doble','corre'),'espadachin_portal':('estoc','corre'),'cazador_sombra':('giro','sigilo'),'arcangel_caido':('salto','normal'),
 'renegado':('barrido','normal'),'gruk':('salto','pesado'),'desatado':('doble','corre'),'faraon':('alza','marcha'),'seraviel':('estoc','normal'),'coloso':('tajo','pesado'),'eclipsor':('giro','normal'),
 'sv_zombi':('doble','cojo'),'sv_minero':('salto','pesado'),'sv_esqnegro':('barrido','marcha'),'cb_calaca':('giro','corre'),'cb_momia':('doble','cojo'),
 # cuadrúpedos
 'colmillo':('embiste','normal'),'lobo_glacial':('brinco','trote'),'ix_jaguar':('zarpa','acecho'),'salamandra_madre':('muerde','normal'),'ajolote_ancestral':('embiste','trote'),'lagarto_espiral':('zarpa','normal'),'grifo_joven':('alzado','trote'),
 'jabali':('embiste','trote'),'ciervo':('alzado','trote'),'hiena':('muerde','acecho'),'jaguar':('brinco','acecho'),'bestia':('zarpa','normal'),'cb_kitsune':('brinco','trote'),'cb_jaguar':('embiste','acecho'),
}
def gesto(M): return G.get(getattr(M,'id',''),('',''))
