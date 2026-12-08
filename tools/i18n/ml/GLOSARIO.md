# Idiomas extra (7.52): cómo se traducen los lotes

Entrada: `in/bNNN.txt`, una línea `id<TAB>inglés` (`⏎` = salto de línea, `⇥` = tabulador).
Salida: `out/bNNN.tsv`, una línea por id: `id<TAB>pt<TAB>ja<TAB>tr<TAB>fr<TAB>de` (mismo orden, mismos ids).
`python3 ../merge_ml.py` comprueba los lotes (variables `{0}`, etiquetas HTML, número de columnas) y escribe `tools/i18n/<idioma>.json`.

## Reglas
- Conserva tal cual: `{0}` `{1}`… y `{m}` `{p}` `{atkP}`…, etiquetas HTML y sus atributos, `&#x…;`, emojis y símbolos (⚔ › · ★ ✦ 🩹…), `⏎`, y los espacios al principio y al final del texto (hay fragmentos que se pegan a otros).
- Nombres propios de personas, NPCs, jefes, ciudades reales, marcas y franquicias (Mira, Kael, Albor, Lima, Luffy, Shanks, MERCAPLAZA…): se quedan en letras latinas, también en japonés. El nombre de un lugar inventado sí se traduce si es descriptivo («Albor Valley» → «Vale de Albor»), pero la parte de nombre propio no («Albor»).
- Nombres de objetos, ropa, peinados, habilidades, monstruos genéricos, oficios: se traducen.
- Tú/informal: pt «você», fr «tu», de «du», tr «sen», ja tono amable de juego (です/ます en la interfaz, natural en los diálogos).
- Japonés: frases normales en japonés; el lote se ajusta solo (espacio tras 、y 。 para que los globos corten la línea).
- Fragmentos sueltos («You are no longer », « ashore.»): tradúcelos como fragmento, conservando los espacios de los extremos.
- Si el texto es solo un nombre propio o un código, repítelo igual.

## Glosario
| inglés | pt | ja | tr | fr | de |
|---|---|---|---|---|---|
| HP / MP | PV / PM | HP / MP | Can / Mana | PV / PM | LP / MP |
| Lv. / level | Lv. / nível | Lv. / レベル | Lv. / seviye | Lv. / niveau | Lv. / Stufe |
| gold | ouro | ゴールド | altın | or | Gold |
| XP / experience | XP / experiência | 経験値 | XP / deneyim | XP / expérience | EP / Erfahrung |
| skill | habilidade | スキル | yetenek | compétence | Fähigkeit |
| quest / mission | missão | クエスト | görev | quête / mission | Quest / Auftrag |
| boss | chefe | ボス | boss | boss | Boss |
| guild | guilda | ギルド | lonca | guilde | Gilde |
| party / group | grupo | パーティー | grup | groupe | Gruppe |
| Magnifier (Lupa) | Lupa | ルーペ | Büyüteç | Loupe | Lupe |
| Logbook | Diário | 冒険日誌 | Günlük | Journal | Tagebuch |
| Shortcuts | Atalhos | ショートカット | Kısayollar | Raccourcis | Schnellzugriff |
| Settings / Options | Opções | 設定 | Ayarlar | Options | Optionen |
| Wardrobe | Guarda-roupa | クローゼット | Gardırop | Garde-robe | Kleiderschrank |
| inventory / bag | inventário / mochila | 持ち物 / バッグ | envanter / çanta | inventaire / sac | Inventar / Tasche |
| the Thread / thread | o Fio / fio | 糸 | İplik / iplik | le Fil / fil | der Faden / Faden |
| the Bond | o Vínculo | 絆 | Bağ | le Lien | das Band |
| the Veil | o Véu | ヴェール | Peçe | le Voile | der Schleier |
| Portal Tower | Torre dos Portais | ポータルの塔 | Portal Kulesi | Tour des Portails | Portalturm |
| dungeon | masmorra | ダンジョン | zindan | donjon | Verlies |
| Battle Pass / Pass | Passe de Batalha / Passe | バトルパス / パス | Savaş Bileti / Bilet | Passe de combat / Passe | Battle Pass / Pass |
| slime | slime | スライム | balçık | slime | Schleim |
| class: warrior, mage, archer, assassin, bard, summoner | guerreiro, mago, arqueiro, assassino, bardo, invocador | 戦士, 魔法使い, 弓使い, アサシン, 吟遊詩人, 召喚士 | savaşçı, büyücü, okçu, suikastçı, ozan, çağırıcı | guerrier, mage, archer, assassin, barde, invocateur | Krieger, Magier, Bogenschütze, Assassine, Barde, Beschwörer |
| woodcutting / mining / fishing | lenhador / mineração / pesca | 伐採 / 採掘 / 釣り | odunculuk / madencilik / balıkçılık | bûcheronnage / minage / pêche | Holzfällen / Bergbau / Angeln |
| Elder Mira | Anciã Mira | 長老Mira | Yaşlı Mira | Ancienne Mira | Älteste Mira |
| Albor Village / Albor Valley | Vila de Albor / Vale de Albor | Albor村 / Albor谷 | Albor Köyü / Albor Vadisi | Village d'Albor / Vallée d'Albor | Dorf Albor / Albor-Tal |
| Dawn Sea | Mar de Dawn | Dawnの海 | Dawn Denizi | Mer de Dawn | Dawn-Meer |
| Sky Isles | Ilhas do Céu | 空の島 | Gökyüzü Adaları | Îles du Ciel | Himmelsinseln |
| spirit world | mundo espiritual | 霊界 | ruhlar dünyası | monde des esprits | Geisterwelt |
| fame | fama | 名声 | ün | renommée | Ruhm |
- Ember Island / Ember Port: Ilha das Brasas / Porto das Brasas · 燃えさし島 / 燃えさし港 · Kor Adası / Kor Limanı · Île des Braises / Port des Braises · Gluteninsel / Gluthafen
- Battle Pass (BP): Passe de batalha (PB) · バトルパス (BP) · Savaş bileti (BP) · Passe de combat (PC) · Battle Pass (BP)
- pet: mascote · ペット · evcil hayvan · familier · Haustier
- the mark (of the Bond): a marca · 印 · işaret · la marque · das Mal
- bearer (of the mark): portador(a) · 印の持ち主 · işaret taşıyıcısı · porteur / porteuse · Träger(in)
- shards (story): fragmentos · 欠片 · parçalar · éclats · Splitter
- Nhar (Seal at Nhar): o Selo de Nhar · Nharの封印 · Nhar Mührü · le Sceau de Nhar · das Siegel von Nhar
- the Canvas (lore): a Tela · キャンバス · Tuval · la Toile · die Leinwand
- Ventisca (creator): keep "Ventisca" in all languages
- Great Loom: Grande Tear · 大織機 · Büyük Tezgâh · Grand Métier · Großer Webstuhl
- the Winged: os Alados · 翼ある者たち · Kanatlılar · les Ailés · die Geflügelten
- Cloud Stairway: Escadaria das Nuvens · 雲の階段 · Bulut Merdiveni · Escalier des Nuages · Wolkentreppe
- Book of the Bond: Livro do Vínculo · 絆の書 · Bağ Kitabı · Livre du Lien · Buch des Bandes
