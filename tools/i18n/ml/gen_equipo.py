#!/usr/bin/env python3
"""7.53: arma los nombres de equipo compuestos («Copper Sword», «Helm of the Legacy»…) en los 5 idiomas nuevos.
Uso: python3 tools/i18n/ml/gen_equipo.py lista.json  → escribe in/b122.txt y out/b122.tsv (xN desde XSTART)."""
import json, re, sys
LS = ['pt', 'ja', 'tr', 'fr', 'de']
# tipo: pt (texto, género m/f, plural), ja, tr (normal, posesivo), fr (texto, g, pl), de (texto, raíz para compuesto o None)
T = {
 'Sword': (('Espada','f',0),'剣',('Kılıç','Kılıcı'),('Épée','f',0),('Schwert','schwert')),
 'Staff': (('Cajado','m',0),'杖',('Asa','Asası'),('Bâton','m',0),('Stab','stab')),
 'Bow': (('Arco','m',0),'弓',('Yay','Yayı'),('Arc','m',0),('Bogen','bogen')),
 'Daggers': (('Adagas','f',1),'ダガー',('Hançerler','Hançerleri'),('Dagues','f',1),('Dolche','dolche')),
 'Lute': (('Alaúde','m',0),'リュート',('Ut','Udu'),('Luth','m',0),('Laute','laute')),
 'Scythe': (('Foice','f',0),'大鎌',('Tırpan','Tırpanı'),('Faux','f',0),('Sense','sense')),
 'Combat Fins': (('Nadadeiras de Combate','f',1),'戦闘用ヒレ',('Savaş Yüzgeçleri','Savaş Yüzgeçleri'),('Palmes de combat','f',1),('Kampfflossen','kampfflossen')),
 'Fins': (('Nadadeiras','f',1),'ヒレ',('Yüzgeçler','Yüzgeçleri'),('Palmes','f',1),('Flossen','flossen')),
 'Helmet': (('Capacete','m',0),'兜',('Miğfer','Miğferi'),('Casque','m',0),('Helm','helm')),
 'Helm': (('Elmo','m',0),'兜',('Miğfer','Miğferi'),('Heaume','m',0),('Helm','helm')),
 'Armor': (('Armadura','f',0),'鎧',('Zırh','Zırhı'),('Armure','f',0),('Rüstung','rüstung')),
 'Cuirass': (('Couraça','f',0),'胸甲',('Göğüslük','Göğüslüğü'),('Cuirasse','f',0),('Kürass','kürass')),
 'Greaves': (('Grevas','f',1),'すね当て',('Dizlik','Dizliği'),('Jambières','f',1),('Beinschienen','beinschienen')),
 'Boots': (('Botas','f',1),'ブーツ',('Çizme','Çizmesi'),('Bottes','f',1),('Stiefel','stiefel')),
 'Violin': (('Violino','m',0),'バイオリン',('Keman','Kemanı'),('Violon','m',0),('Geige','geige')),
 'Greatsword': (('Montante','m',0),'大剣',('Büyük Kılıç','Büyük Kılıcı'),('Espadon','m',0),('Zweihänder','zweihänder')),
 'Lunar Scythe': (('Foice Lunar','f',0),'月の大鎌',('Ay Tırpanı','Ay Tırpanı'),('Faux lunaire','f',0),('Mondsense','mondsense')),
 "Lady's Sword": (('Espada da Dama','f',0),'貴婦人の剣',('Leydi Kılıcı','Leydi Kılıcı'),('Épée de la Dame','f',0),('Damenschwert','damenschwert')),
 'Spear': (('Lança','f',0),'槍',('Mızrak','Mızrağı'),('Lance','f',0),('Speer','speer')),
 'Axe': (('Machado','m',0),'斧',('Balta','Baltası'),('Hache','f',0),('Axt','axt')),
 'Mace': (('Maça','f',0),'メイス',('Gürz','Gürzü'),('Masse','f',0),('Streitkolben','streitkolben')),
 'Pickaxe': (('Picareta','f',0),'ツルハシ',('Kazma','Kazması'),('Pioche','f',0),('Spitzhacke','spitzhacke')),
 'Rod': (('Vara','f',0),'釣り竿',('Olta','Oltası'),('Canne','f',0),('Rute','rute')),
 'Shovel': (('Pá','f',0),'シャベル',('Kürek','Küreği'),('Pelle','f',0),('Schaufel','schaufel')),
 'Chestplate': (('Peitoral','m',0),'胸当て',('Göğüslük','Göğüslüğü'),('Plastron','m',0),('Brustpanzer','brustpanzer')),
 'Leggings': (('Perneiras','f',1),'レギンス',('Tozluk','Tozluğu'),('Jambières','f',1),('Beinlinge','beinlinge')),
 'Wings': (('Asas','f',1),'翼',('Kanatlar','Kanatları'),('Ailes','f',1),('Flügel','flügel')),
 'Cape': (('Capa','f',0),'マント',('Pelerin','Pelerini'),('Cape','f',0),('Umhang','umhang')),
 'Halo': (('Auréola','f',0),'光輪',('Hale','Halesi'),('Auréole','f',0),('Heiligenschein','heiligenschein')),
 'Wreath': (('Guirlanda','f',0),'リース',('Çelenk','Çelengi'),('Couronne','f',0),('Kranz','kranz')),
}
def A(m, f=None, mp=None, fp=None):  # adjetivo pt/fr con 4 formas
    f = f or m; return (m, f, mp or m + 's', fp or f + 's')
def D(x): return (x, x, x, x)       # «de X»: invariable
# material: pt 4 formas, ja prefijo, tr adjetivo, fr 4 formas, de raíz de compuesto (o ('gen', frase))
M = {
 'Wooden': (D('de Madeira'),'木の','Tahta',D('en bois'),'Holz'),
 'Copper': (D('de Cobre'),'銅の','Bakır',D('en cuivre'),'Kupfer'),
 'Iron': (D('de Ferro'),'鉄の','Demir',D('en fer'),'Eisen'),
 'Steel': (D('de Aço'),'鋼の','Çelik',D('en acier'),'Stahl'),
 'Silver': (D('de Prata'),'銀の','Gümüş',D('en argent'),'Silber'),
 'Golden': (D('de Ouro'),'金の','Altın',D('en or'),'Gold'),
 'Mithril': (D('de Mithril'),'ミスリルの','Mithril',D('en mithril'),'Mithril'),
 'Adamantite': (D('de Adamantita'),'アダマンタイトの','Adamantit',D("en adamantite"),'Adamantit'),
 'Runic': (A('Rúnico','Rúnica'),'ルーンの','Rünik',A('runique'),'Runen'),
 'Draconic': (A('Dracônico','Dracônica'),'竜の','Ejder',A('draconique'),'Drachen'),
 'Bond': (D('do Vínculo'),'絆の','Bağ',D('du Lien'),'Band'),
 'Orichalcum': (D('de Oricalco'),'オリハルコンの','Orikalkum',D('en orichalque'),'Orichalkum'),
 'Celestial': (A('Celestial','Celestial','Celestiais','Celestiais'),'天空の','Göksel',A('céleste'),'Himmels'),
 'Abyssal': (A('Abissal','Abissal','Abissais','Abissais'),'深淵の','Dipsiz',A('abyssal','abyssale','abyssaux','abyssales'),'Abgrund'),
 'Eclipse': (D('do Eclipse'),'日蝕の','Tutulma',D("de l'Éclipse"),'Finsternis'),
 'Stellar': (A('Estelar','Estelar','Estelares','Estelares'),'星の','Yıldız',A('stellaire'),'Sternen'),
 'Primordial': (A('Primordial','Primordial','Primordiais','Primordiais'),'原初の','İlkel',A('primordial','primordiale','primordiaux','primordiales'),'Ur'),
 'Divine': (A('Divino','Divina'),'神の','İlahi',A('divin','divine'),'Götter'),
 'Winged': (A('Alado','Alada'),'翼ある','Kanatlı',A('ailé','ailée'),'Flügel'),
 'Seraphic': (A('Seráfico','Seráfica'),'熾天使の','Serafik',A('séraphique'),'Seraphen'),
 'Sepulchral': (A('Sepulcral','Sepulcral','Sepulcrais','Sepulcrais'),'墓所の','Mezar',A('sépulcral','sépulcrale','sépulcraux','sépulcrales'),'Gruft'),
 'Eclipsed': (A('Eclipsado','Eclipsada'),'蝕まれし','Tutulmuş',A('éclipsé','éclipsée'),'Finsternis'),
 'Amethyst': (D('de Ametista'),'アメジストの','Ametist',D("d'améthyste"),'Amethyst'),
 'Venomous': (A('Venenoso','Venenosa'),'猛毒の','Zehirli',A('venimeux','venimeuse','venimeux','venimeuses'),'Gift'),
 'Bloodsoaked': (A('Ensanguentado','Ensanguentada'),'血塗れの','Kana Bulanmış',A('ensanglanté','ensanglantée'),'Blut'),
 'Lunar': (A('Lunar','Lunar','Lunares','Lunares'),'月の','Ay',A('lunaire'),'Mond'),
 'Thorned': (A('Espinhoso','Espinhosa'),'茨の','Dikenli',A('épineux','épineuse','épineux','épineuses'),'Dornen'),
 'Cathedral': (D('da Catedral'),'大聖堂の','Katedral',D('de la Cathédrale'),'Kathedralen'),
 'Bone': (D('de Osso'),'骨の','Kemik',D("en os"),'Knochen'),
 'Smiling Sun': (D('do Sol Sorridente'),'微笑む太陽の','Gülen Güneş',D('du Soleil Souriant'),('gen','der Lächelnden Sonne')),
 'Aurorite': (D('de Aurorita'),'オーロライトの','Aurorit',D("en aurorite"),'Aurorit'),
 'Ceruleite': (D('de Ceruleíta'),'セルレアイトの','Serüleit',D('en céruléite'),'Ceruleit'),
 'Veilite': (D('de Velita'),'ヴェーライトの','Peçeit',D('en voilite'),'Schleierit'),
 'Quilla': (D('de Quilla'),'キリャの','Quilla',D('de Quilla'),'Quilla'),
 'Vinicunca': (D('de Vinicunca'),'ビニクンカの','Vinicunca',D('de Vinicunca'),'Vinicunca'),
 'Opal': (D('de Opala'),'オパールの','Opal',D("en opale"),'Opal'),
 'Weaverite': (D('de Tecelita'),'織り手石の','Dokumacıt',D('en tisserandite'),'Weberit'),
 'Threadite': (D('de Fiotita'),'糸鉱の','İplikit',D('en filite'),'Fadenit'),
 'Dyestone': (D('de Pedra-tinta'),'染石の','Boyataş',D('en pierre-teinte'),'Färbstein'),
 'Spindle Silver': (D('de Prata-fuso'),'紡錘銀の','İğ Gümüşü',D('en argent-fuseau'),'Spindelsilber'),
 'Silkstone': (D('de Pedra-seda'),'絹石の','İpektaş',D('en pierre-soie'),'Seidenstein'),
 'Coralite': (D('de Coralita'),'コーラライトの','Mercanit',D('en coralite'),'Korallit'),
 'Nacrite': (D('de Nacrita'),'真珠層石の','Sedefit',D('en nacrite'),'Nakrit'),
 'Seastone': (D('de Pedra-marinha'),'海楼石の','Deniz Taşı',D('en granit marin'),'Seestein'),
 'Obsidian Crimson': (D('de Obsidiana Carmesim'),'黒曜の紅','Obsidyen Kızıl',D("d'obsidienne écarlate"),'Obsidian-Karmesin'),
 'Ember Crimson': (D('de Brasa Carmesim'),'残り火の紅','Kor Kızıl',D('de braise écarlate'),'Glut-Karmesin'),
 'Holly': (D('de Azevinho'),'ヒイラギの','Çobanpüskülü',D('de houx'),'Stechpalmen'),
 'Candy Cane': (D('de Bengala Doce'),'キャンディケインの','Baston Şeker',D('en sucre d\'orge'),'Zuckerstangen'),
}
# conjunto «of X»: pt, ja, tr (sustantivo para izafet), fr, de (genitivo)
S = {
 'the Eternal Dawn': ('da Aurora Eterna','永遠の夜明けの','Sonsuz Şafak',"de l'Aube Éternelle",'der Ewigen Morgenröte'),
 'the Night Wolf': ('do Lobo Noturno','夜狼の','Gece Kurdu','du Loup Nocturne','des Nachtwolfs'),
 'the Broken Veil': ('do Véu Rompido','破れたヴェールの','Yırtık Peçe','du Voile Brisé','des Zerrissenen Schleiers'),
 'the Smiling Moon': ('da Lua Sorridente','微笑む月の','Gülen Ay','de la Lune Souriante','des Lächelnden Mondes'),
 'Chalk': ('de Giz','チョークの','Tebeşir','de Craie','aus Kreide'),
 'the Stroke': ('do Traço','筆致の','Fırça Darbesi','du Trait','des Strichs'),
 'Lime': ('de Cal','石灰の','Kireç','de Chaux','aus Kalk'),
 'the Canvas': ('da Tela','キャンバスの','Tuval','de la Toile','der Leinwand'),
 'the Legacy': ('do Legado','遺産の','Miras','de l\'Héritage','des Vermächtnisses'),
 'Eternal Frost': ('da Geada Eterna','永久凍土の','Ebedi Ayaz','du Givre Éternel','des Ewigen Frosts'),
 'the Ancestral Root': ('da Raiz Ancestral','太古の根の','Kadim Kök','de la Racine Ancestrale','der Uralten Wurzel'),
 'the Gear of Time': ('da Engrenagem do Tempo','時の歯車の','Zaman Çarkı','de l\'Engrenage du Temps','des Zahnrads der Zeit'),
 'the Veiled Prism': ('do Prisma Velado','ヴェールの宝珠の','Peçeli Prizma','du Prisme Voilé','des Verschleierten Prismas'),
 'the Ash Phoenix': ('da Fênix de Cinzas','灰の不死鳥の','Kül Ankası','du Phénix de Cendres','des Aschephönix'),
 'the Divine Aurora': ('da Aurora Divina','神聖なる極光の','İlahi Aurora','de l\'Aurore Divine','der Göttlichen Aurora'),
}
CL = {'Warrior':('Guerreiro','戦士','Savaşçı','Guerrier','Krieger'),'Mage':('Mago','魔法使い','Büyücü','Mage','Magier'),'Archer':('Arqueiro','弓使い','Okçu','Archer','Bogenschütze'),
      'Assassin':('Assassino','暗殺者','Suikastçı','Assassin','Assassine'),'Bard':('Bardo','吟遊詩人','Ozan','Barde','Barde'),'Summoner':('Invocador','召喚士','Çağırıcı','Invocateur','Beschwörer'),'Merfolk':('Tritão','人魚','Deniz Halkı','Triton','Meervolk')}
TR_NOUN = {'Draconic', 'Bond', 'Eclipse', 'Stellar', 'Sepulchral', 'Lunar', 'Cathedral', 'Smiling Sun', 'Holly', 'Candy Cane'}
def form4(f4, g, pl): return f4[(1 if g == 'f' else 0) + (2 if pl else 0)]
def mat(m, t):
    tp, tj, tt, tf, td = T[t]; mp, mj, mt, mf, md = M[m]
    pt = tp[0] + ' ' + form4(mp, tp[1], tp[2]); fr = tf[0] + ' ' + form4(mf, tf[1], tf[2])
    if isinstance(md, tuple): de = td[0] + ' ' + md[1]
    elif td[1]: de = md + ('-' if md.endswith(('n','it','l','r','s','m','h','a','ld','ber','fer','ahl')) and False else '') + td[1]
    else: de = md + ' ' + td[0]
    if '-' in md: de = md + '-' + td[0]
    ja = mj + tj if mj.endswith('の') or mj.endswith('る') or mj.endswith('し') else mj + 'の' + tj
    return pt, ja, mt + ' ' + (tt[1] if m in TR_NOUN else tt[0]), fr, de
def of(x, t):
    tp, tj, tt, tf, td = T[t]; sp, sj, st, sf, sd = S[x]
    return tp[0] + ' ' + sp, sj + tj, st + ' ' + tt[1], tf[0] + ' ' + sf, td[0] + ' ' + sd
TYP = sorted(T, key=len, reverse=True); MAT = sorted(M, key=len, reverse=True)
def comp(s):
    m = re.fullmatch(r'Veiled Weapon \((\w+)\)', s)
    if m and m.group(1) in CL: c = CL[m.group(1)]; return ('Arma Velada (%s)' % c[0], 'ヴェールの武器（%s）' % c[1], 'Peçeli Silah (%s)' % c[2], 'Arme voilée (%s)' % c[3], 'Verschleierte Waffe (%s)' % c[4])
    m = re.fullmatch(r'Weapon of the Woven Lands \(of (.+)\)\.', s)
    if m and m.group(1) in S:
        sp, sj, st, sf, sd = S[m.group(1)]
        return ('Arma das Terras Tecidas (%s).' % sp, '織られし地の武器（%s）。' % sj.rstrip('の'), 'Dokunmuş Diyarlar silahı (%s).' % st, 'Arme des Terres Tissées (%s).' % sf, 'Waffe der Gewobenen Lande (%s).' % sd)
    for t in TYP:
        for m_ in MAT:
            if s == m_ + ' ' + t or s == t + ' ' + m_: return mat(m_, t)
        if s.startswith(t + ' of '):
            x = s[len(t) + 4:]
            if x in S: return of(x, t)
        if s.startswith('of ') and s.endswith(' ' + t):
            x = s[3:-len(t) - 1]
            if x in S: return of(x, t)
    return None
if __name__ == '__main__':
    lst = json.load(open(sys.argv[1])); start = int(sys.argv[2]) if len(sys.argv) > 2 else 1376
    inn, out, rest = [], [], []
    for s in lst:
        r = comp(s)
        if r: n = 'x%d' % (start + len(inn)); inn.append(f'{n}\ten\t{s}'); out.append('¦'.join([n, s, *r]))
        else: rest.append(s)
    open('tools/i18n/ml/in/b122.txt', 'w', encoding='utf-8').write('\n'.join(inn) + '\n')
    open('tools/i18n/ml/out/b122.tsv', 'w', encoding='utf-8').write('\n'.join(out) + '\n')
    json.dump(rest, open(sys.argv[1] + '.rest', 'w'), ensure_ascii=False, indent=0)
    print('compuestos', len(inn), 'resto', len(rest))
