// ================= 7.29: iconos sin repetir de seis clases + ropa repetida con diseño propio =================
// Iconos: 85 habilidades de guerrero, mago, arquero, bardo, invocador y pez tenían el mismo dibujo que otra de su
// clase (cambiaba solo el color). Cada una tiene ahora su dibujo 16x16 (texto, una letra por color, contorno incluido).
const IC2_PAL = {"k":"#140c18","a":"#3a3e4a","m":"#5a6070","n":"#8890a0","o":"#c8d0dc","w":"#ffffff","Z":"#7a5410","z":"#b08020","y":"#ffd040","Y":"#fff0a0","R":"#8a1a10","f":"#e04a18","F":"#ff8a30","e":"#ffd27a","B":"#a01828","C":"#e03040","D":"#ff9090","I":"#1e4a8a","b":"#3a7ad0","c":"#7ad0ff","d":"#d0f4ff","p":"#2a1640","q":"#5a2a90","r":"#9a50e0","s":"#d0a0ff","g":"#1e5a1e","h":"#3a9a2a","i":"#7ae04a","j":"#d0ff9a","u":"#4a2a14","v":"#8a5a2a","x":"#c09060","T":"#0e5a6a","t":"#2aa8b8","l":"#8af0f0","P":"#a03a7a","Q":"#ff7ab0","S":"#2a50c0","U":"#5ab0ff","V":"#bfe6ff","K":"#06040a"};
const IC2_ART = {
  "g1": ".....................kkkkkkkkk.....kkccwwwccwok...kccwwwkwwwonk...kcwwkk.kwonk...kcwwk..kwonk....kcwk..kwonk.....kwwk.kwonk......kwk.kwonk.......kzwkwonk........kcywonk.........kckykk...........kvkyk..........kvk.kzk........kyk...k..........k..............",
  "g14": "...................................k...k...k......kyk.kyk.kyk....kykykykykykyk....kyk.kyk.kyk.....kkkkkkkkkkkk...kyyyyyyyyyyyyk.kwYYYYYYYYYYYYwk.kkzzzzzzzzzzkk....kkkkkkkkkk.....kzk.kzk.kzk....kzkzkzkzkzkzk....kzk.kzk.kzk......k...k...k....................",
  "g19": ".....kkkkkkk.......kkowwwwwokk....kowwwwwwwwwok...kooowwwwwoook....kkyyyyyyokk.......kkwYkkk.......k..kYYk..k.....kYk.kYYk.kYk....kYk.kYYk.kYk.....kYkkYYk.kYk.....kYkkYYkkYk......kYkkYYkkYk.......k.kYyk.k..........kwkk...........kykYyk...........k.kk......",
  "g2": "......................kkkkk.........kkoooookk......koookwkoook....kookkkwnkkook...kok..kwnk.kok..kook..kwnk.kook..kk...kwnk..kk........kwnk.kk....kk...kwnkkook..kook.kkwnkkoook..kokkyyyyyykok...kookkkvukkook....koookvkoook......kkoooookk.........kkkkk.....",
  "g13": ".....................k..............kok............kdk....kkkk.....kok...kccodk....kck..kcokkkok...kcokkkck...k.....kccVbbk..........kkbdbkk..........kbbbcck.....k...kckkkock...kokkkock..kck....kdocck...kok.....kkkk....kdk............kok..............k....",
  "g4": ".....................kkkkkkk........kYYYYYYYk.......kyyyyyyyk.......kyyyyyyyk.......kzzzzzzzk........kkkvukk...........kvuk........k...kvuk.k.....kyk..kvukkyk...kyYyk.kvukyYyk...kykkkkvukkyk....kvvvvvvvvvvk...kxxxxxxxxxxxxk...kkkkkkkkkkkk..................",
  "g11": ".......................k..............kvk.kk.......kk..k.kxxk.....kxvk...kxvk.....kvukk..kuvkk.....kkkxk..kkkxk.......k......k...kkkkkkkkkkkkkk.kxxxxxxxKxxxxxxkkvvvvvvvKvvvvvvkkvvvvvKKvvvKKvvkkvvvKKvvKKKvvvvkkuuuuuuuuKuuuuuk.kkkkkkkkkkkkkk.................",
  "g17": "............................................kk.......kkkkk.kook....kkoooookkkok...koookkkooowk...kookk...kkowk...kok.......kwk..kook....k..kwk..kok....kFk.kwFk..k......kFkFkFk..........kFeFk......kkkkkFeyeFkk...kvvvvvvvvvvvv....kkkkkkkkkkkk................",
  "g5": "....................................................kkkkkkkk.......koomomomok.....konwmnmnmnk.....knnnmnmnmnk.....knnnmnmnmnk.....knnnmnmnmnk.....knnnmnmnmnk......kmmmmmmmmk......kmmmommmmk......kmwmmmmwmk......kmmmmmmmmk.......kkkkkkkk....................",
  "g8": "......kk.kk.........kkVVkVVkk......kVkkkkkkkVk....kVkYYYYYYkkVk..kVkkyyyZyzk.kVk.kVkkyyyZyzk.kVk.kk.kyyyZyzk..kkkVk.kyZZZZZk..kVkVk.kyyyZyzk..kVkVk.kyyyZyzk..kV.kk.kyyyZyzk..kk.kVkkyyyZyzk.kVk.kVkkyyyZyk..kVk..kVkkyyyk..kVk....kkVkykkkkVk.......kVVkVVkk...",
  "g15": "...kk.............kCyk...........knCk............knkk..kk..kk....kncckkcckkcck...knbbbbbbbbbbk....kkcccccccck......kbbbbbbbbk......kbbIbbIbbk......kbbbbbbbbk......kbbbKKbbbk......kbbbKKbbbk......kbbbKKbbbk......kIIIIIIIIk.......kkkkkkkk....................",
  "g16": "......kkkkk.........kkYYYYYkk......kYYkkkkkYYk....kYkkzzzzzkkYk..kYYkzweeezzkYYk.kYkzweyyyeezkYkkYkzzeyyyyyeezkYkYkzeyyYYYyyezkYkYkzeyyYYYyyezkYkYkzeyyYYYyyezkYkYkzzeyyyyyeezkY.kYkzeeyyyeezkYk.kYYkzzeeezzkYYk..kYkkzzzzzkkYk....kYYkkkkkYYk......kkYYYYYkk...",
  "ev_g1": "......kkkk...........kYwwYk..........kYwwYk..........kYwwYk..........kYwwYk..........kYwwYk..........kYwwYk..........kYwwYk..........kYwFYk.......kk.kFFFFFk.kk..keekFFyyyFFkeek.kkkeFyyyyyFekk.kqqqqqqqqqqqqqqkkppppppppppppppkkppppppppppppppk.kkkkkFFFFFkkkk.",
  "ev_g2": ".....kyyyyyk.........kykkkyk......k..kyk.kyk..k..kwkk.k...k.kkwk..kwwkkkkk.kwwk...kVkwYYYYkwkVk....kVVYwyYwVVk.....kwkYYyYVkwk......kwYYyYwwk.......kVYYyYVVk........kYYyYkk..........kYyk.............kk.......................................................",
  "m3": "kFfk.............kFfk.............kFfkk.kk.........keFfkFfk........kFFfkkFfk.......kfffk.kFfkk......kkk...keFfk....kk.....kFFfk...kFfk....kfffk....kFfk....kkk......kFfkk............keFfk...........kFFfk...........kfffk............kkk.......................",
  "m13": ".kk.............kefkkk...........kefffk..........kfefffk..........kfefkkkkkkk.....kffekFFFFFFk....kfkkFvxxxvvk.....kkFvxxxxxvvk.....kFxxexuxxvk.....kFxxxxxxxvvk...kFvxxxxxxxvvk....kkvuxxxuvvk......kvvxxxvvvk.......kvvvvvvk.........kkvvkk............kk.....",
  "m14": ".......kfk............kffk...k.....k..kfFfk.kFk...kFkkfFFfk..k.....k.kfFeFfkk.......kfFeeFfkfk......kfFeeFfkk.......kufFFfuk........kuvvfvuk.......kuvvvfvvuk.....kuuvvFvfvuk.....kuvvvFvfvuuk...kuuvvvFvvvvuuk..kuuvvvvvvvvuuk.kuuvvvvvvvvvvuuk.kkkkkkkkkkkkkk.",
  "m4": "........k...........k..kek..k......kekkfFfkkek.....kFkkfffkkFk.....kffkfffkffk.....kffkkkkkffk....kekk.kkk.kkek..kfFfkkeeekkfFfk.kfffkkewekkfffk.kfffkkeeekkfffk..kkek.kkk.kekk....kFfkkekkfFk.....kffkfFfkffk......kkkfffkkk.........kfffk............kkk......",
  "m17": "......................................................................kkkkk........kkkrrrrrkkk....kqqrKKKKKrqqk..kqrrrKKKKKrrrqkkqrrssKKKKKssrrq.kqrrrKKKKKrrrqk..kqqrKKKKKrqqk....kkkrrrrrkkk........kkkkk.....................................................",
  "m6": ".....................kkkkkkk........kdcccccdk......kcdddkdddck....kccddk.kddcck...kcdkdk.kdkdck..kcdk.kdkdk.kdck.kcdkkkwwwkkkdckkddddddwwwdddddd.kcdkkkwwwkkkdck.kcdk.kdkdk.kdck..kcdkdk.kdkdck...kccddk.kddcck....kcdddkdddck......kdcccccdk........kkkkkkk....",
  "m16": ".k..............kdk...........k..kdk...kk....kdk..k..kkddk....k.....kdddddkk.......kddwdddddk.....kcddddddddbk....kcwdddddbbbk....kcwccddbbbbk....kcwcccbbbdbk....kcwcccbbcbbk....kcccccbbbbbk.....kccccbbbbk.......kcccbbkk.........kkcbk.............kk.......",
  "m7": "...................k.........k....kdkk...kkkkdk...kccck.kcccck....kcccckccccck....kccdccccdcck....kccdwccddcck....kccdddbddcck....kccdddbddcck....kcbdddbddcbk.....kcbddbdcbk......kcbcdbccbk......kccbcbcbk........kcccbcck.........kkkkkk.....................",
  "m11": ".......kk............kkrrkk.........krrrrrrk......kkrrrqqrrrkk...krrrrqqqqrrrrk..krrqqqqsqqqrrk..krrqqsqsqsqrrk..krrqqqsssqqrrk..krrqqqqwqqqrrk..krrqqqsssqqrrk..krrqqsqsqsqrrk..krrrrqqsqrrrrk...kkrrrqqrrrkk......krrrrrrk.........kkrrkk............kk.......",
  "m8": "............k..............kdk.....kkkk...kdwdk...kVVVVkkkkkdkk..kVVkkkVVVVVVVVk.kVk...kVkkkkkk...k....kVk.............kVk...........kkVVkkkkkk.....kVVVVVVVVVVk.....kkkkkddkkk...kkkkkkkkkkdk...kdddddddddkdk..kdkdkkkkkkkkdwk..kwk.....kddkk....k.......kk....",
  "m15": ".........................................kk..........kk.kcck........kdwkkcck........kdwdcccck......kdwddcccck......kdwddcccck.....kdwdddccccck....kdwddddcccck...kdddddddccccck.kbbbbbbbbbbbbbbkkIIIIbbbbbbIIIIkkIIIIIbbbbIIIIIkkIIIIIIIbIIIIIIk.kkkkkkkkkkkkkk.",
  "m18": "...........k..............krk....kkkkkkkkkwrrk..kqqrrrrrrrrsrrk..kkkkkkkkkrrrk............krk.............krk....kkkkkkkkkwrrk..kqqrrrrrrrrsrrk..kkkkkkkkkrrrk............krk.............krk....kkkkkkkkkwrrk..kqqrrrrrrrrsrrk..kkkkkkkkkrrrk............krk...",
  "m19": ".......................................kk.............kVwk............kVwk...........kVdwVk.........kVVdwVk....kkkkkkVddwdVk.kkCwwwwwwddwdVVkCFFkkkkVdddwddVFFyy..kVVVVVwVVViiii...kkkkkkkkkcccc............kkkk................................................",
  "ev_m1": ".........kkkkk...kkkkk..koooook.koooook.knnsnnk.knnsnnk.knssnnk.knssnnk.knnssnk.knnssnk.knnsnnk.knnsnnk.knnnnnk.knnnnnk..kkkkk...kkkkkkkkk..........koooook.........knnsnnk.........knssnnk.........knnssnk.........knnsnnk.........knnnnnk..........kkkkk......",
  "ev_m2": "..k..............kYk...kkkkk....kYwYkkksssssk....kYkksskkkkksk....kkssk.kk..ksk...kssk.krrkk.ksk..ksk.krrkrrkksk..kskkrkk.krk.ks..kskkrkwkkrk..k..ksk.krrkkrk.....kssk.kk.krk......ksskkkkssk.......kssssssk.k.......kkkkkk.kYk..............k..................",
  "a1": ".....................................k....kkk.......kYk..kwwwk.......kykkYkwwk........k..kYkwkk.........kvkYYkyk.......kvkkyk.k.......kvkkyYk........kvk..kk......k.kvk..........kCkvk..........kCkvk............kvkCk............kCk..............k............",
  "a3": "..k..............kCk.....k......kvkCk.kkkwkkk...Ckvvkkwwwwwwwk..kCkkvwwCCCCCwwk..k.kwvCCnwCCCwwk...kwCvnnwwwCCwk...kwCnnnCCwCCwk..kwwCwwCCCwwCww...kwCCwCCCwCCwk...kwCCwwwwwCCwk...kwwCCCwCCCwwk....kwwCCCCCwwk......kwwwwwwwk........kkkwkkk............k......",
  "a5": "...k..............khk............kvkhk.......k..khkvk.....k.kjk..khkvk...kikhhhk..k.kvk..kjkkhk......kvk..k..k........kvk.............kkvk...........kikkvk.k.......kijk.kvkik.......khk..kiik........k..kiiik............kkk...................................",
  "a13": "....................................kk...kk........konk.konk.......konk.konk.......konk.konk.....kkkonk.konk.k..kwwkonKkkonkkdk.kccccccccccccddkkwwkonkkkonKkdk..kkkonk.konk.k.....konk.konk.......konk.konk........kk...kk.....................................",
  "a2": ".....................................kkkkk..........kwwwwwk........kwwwwwwwk......kwwowwyKyykk....kwwwwwwwyyyyk...kwwwwwwwwyyyk...kwwwwwwwkyyyk...kvwwwwkk.kzzzk..kwvwwwk...kkk...kvwvwwk.........kwvwvwk.........kwwvwvk..........kkkvk..............k.........",
  "a18": ".......kyk............kkykk.........kkyyyyykk......kyykkykkyyk....kyyk.kyk.kyyk...kyk...k...kyk..kyyk.kkwkk.kyykkkykkkwwZwwkkkykyyyyywwZKZwwyyyykkykkkwwZwwkkkyk.kyyk.kkwkk.kyyk..kyk...k...kyk...kyyk.kyk.kyyk....kyykkykkyyk......kkyyyyykk.........kkykk.....",
  "a4": ".....kkkkkkk.......kknooonnnkk....knooooooonnnk..knnooooooonnnnk..knnnooonnnnnk....kknnnnynnkk....kvkkkkykkkkvk...kvk..kyk..kvk...kvk..kyk..kvk...kvk.kyyYk.kvk...kvk..kYk..kvk...kvk..kYk..kvk..kwwwk.kYk.kwwwk..kwk.kYk...kwk....k...k.....k..................",
  "a8": "..kkk............kivik......kkk..kivik.....kivik..kvk..kkk.kivik..kvk.kivik.kvk...kvk.kivik.kvk...kvk..kvk..kvk...kvk..kvk..kvk...kvk..kvk..kvk..kjjjk.kvk..kvk...kjk..kvk.kjjjk...k...kvk..kjk.......kjjjk..k...kkkkkkkjkkkkkk.khhhhhhhhhhhhhhk.kkkkkkkkkkkkkk.",
  "a15": ".k...kbk...k....kbk...kbk.kbk....kbk.k.kbkdkbk.k..kbkdk.kddkkbkd...kddkkdddk.kdd..kdddk.kkk.kdddk..kkbk...k..kkkbk...kbk.kbk....kbk.k.kbkdkbk.k..kbkdk.kddkkbkdk..kddkkdddk.kddk.kdddk.kkk.kdddk..kkk....k..kdk..kkkdkkkkdkkkkk.kcccccccccccccck.kkkkkkkkkkkkkk.",
  "a6": "........................k..............kik............kgggk..........kgkgkgk.........kgkgkgk........kgkkgkkgk.......khkkhkkhk......khkkhkhkkhk.....khkiikhkkhk.....khkihkhkihk.....khkkhkhkkhk...kkhkkhkkkhkkhk.kuuhuuhuuuhuuhukkuuuuuuuuuuuuuuk.kkkkkkkkkkkkkk.",
  "a16": ".....kkkhkkk........khhihhhhk......khiiiiihhhk.....kiiiiiiihhk....khiKKiiiKKhhk...khiiiKiKihhhk...khiiCiiiChhhk...khhiiiiihhhhk....khhKKKKKhhk.....khhhwhwhhhk......khvvvvhhk........kvvvvkk.........kvvvvk........kkkvvvvkkk.....kuuuuuuuuuuk.....kkkkkkkkkk...",
  "a10": ".....................k..............kwk............kwwwk...kkk.....kvkk...kwwwk....kvk....kkwwk....kvk...kvvkwk....kvk..kvkk.k....kvk..kvk........kvk.kvk....k....kvkkvk....kwk..kkvvvkkkkkkvwwkkCCvkvvvvvvvkwk.kCCvvkkkkkkk.k...kkkk...........................",
  "a17": "......................kkkk.........kkkZZZZkk......kZZZwZZZwZk....kZZZZyzzZyZZk..kZZZzzzyzyzzZZk.kZZwzzzyzyzzzwZk.kZZyzzyzyzzyZk...kZZyzyzyzyZk...kkkZyzyzyZyk.kkkwykkZyyzyykkkyw.kkyykZyyykkyykk...kkyyyCyyykk.......kkCCCkk...........kCk..............k.......",
  "a12": "......kk.kk.........kkCCkCCkk......kCkkkkkkkCk....kCk.kwvk..kCk..kCk..kwvvk..kCk.kCk..kwkvk..kCk.kkkk.kwkvvk.kkkkCkCCkkwkkvkkokCkCkxxxxxxxxxxooCkCkCCkkwkkvkkokC.kkkk.kwkvvk.kkk.kCk..kwkvk..kCk.kCk..kwvvk..kCk..kCkkkwvk..kCk....kkCkkkkkkCk.......kCCkCCkk...",
  "ev_a1": ".....................k.............kklkk..........kllkllk.........klk.klk........klk...klk........k..kklkkkkk....kk.kllllllllk..kddkklkkkkkkkwk.kllllllllllllwwkkddkkkkkkkkkkwk..kkkkkkkddk..k...kdddddddk.k......kkkkkdk.kdk.........kddkddk..........kdddk....",
  "ev_a2": "............kk.......kk....kwdk.....kwdk..kwdklk...kwdklkkwdklk....kwklk.kwdlk...kkwdlk.kwdlk...klwdlk..kdlk....kldlk..knkk..kk.klkk...kk...kwdkklk...kwdk.kwdklklk..kwdklkkwklk.kkk.kwklkkwdlk..kllkwdlkkwdlk....kkldlk.kdlk......kdlk.knkk......knkk...k......",
  "d1": ".............k.............kkwk...........kwkwk.......k...kwkwwk...kkkYk.kwwwwk...kyyyk...kwkwk...kykyk...kwwwwk..kykk...kwwkwk..kkyk.....kwkwk.kyyyk.....kwkk..kyyzk......k.....kzk..............k.............................................................",
  "d2": "............................k............kkkwk......kkkkkPPPwk.....kPPPPPkkkkwk.....kkkkQk..kwk.....k..kQk.kwk.....kQkkkQk.kwk.....kQkQQQkkwQk.....kQQQQQk.kwk....kkQkQQk..kQwk..kQQQkkk..kkQkwkkQQQQk...kQQQkk..kQQk...kQQQQk....kk.....kQQk.............kk....",
  "d17": "............................k.............kkbk...........kckkbk....kkk..kkcckbbk..kccckkVVkcckbk..kckck.kVVkckbk..kckk...kVkckbk.kkck....kVkckbkkccck....kVkckbkkccbk...kVVkckbk.kbk...kVVkcckbk..k.....kkcckbbk.........kckkbk...........kkbk..............k...",
  "d3": "............kk.............kyyk............kyzk.............kzk............kYuk.......k...kYuk......kkvkkkYuk......kvvxvvYuk......kvxxxxYuk.......kvxxuYuvk......kvxxuYuxxvk......kvxYuxxvk.......kvxxxxxvk.......kzzzzzzzk........kkkvkkk............k.........",
  "d10": ".....................kkkkkk.........kvvvvvvk........kvvvvvvwk......kvvxxxxvwk......kvvxxxxwvk......kvxxxxccvk......kvxxxxccvk.....kvvxxxxwxvvk....kvvxxxxwxvvk....kvvxxxxwxvvk....kvxxuuuuxxvk...kvvxxuuuuxxvvk..kvvvvvvvvvvvvk...kuuuuuuuuuuuk....kkkkkkkkkkk..",
  "d4": "............................................kk............kkyekk........kkyyYYeF......kkyyYYkkek....kkyYYYkk.kek..kkyYYkkk...kek.kyYYkk......kek..kkyykk.....kek....kkyykk...kek......kkyykk.kek........kkyykkeF..........kkyekk............kk..................",
  "d14": ".k..............ksk.............ksk..kkkkk......ssk.knnnnnk.....kk.knoooonnk......knoooooonnk.....knoooqooonk.....knoooqooonkk....knoqqqqqonkek...knoooqooonkFk...knoooqooonkwwk..knoooqooonkwwk..knooooooonkwwk..knooooooonkwwk..knooooooonkwwk...kkkkkkkkk.kk.",
  "d18": ".kkkkkkkkkkkkkk.kBBBBBBBBBBBBBBkkBBBBBBBBBBBBBBkkCCCCCkkkkCCCCCkkCBCCCk.kkCCCCBkkCBCCk.kykkCCCBkkCBCCkkyYykCCCBkkCBCCkyYwYyCCCBkkCBCCkkyYykCCCBkkCBCk..kyk.kCCBkkCBCk...k..kCCBkkCBCk.kkykkkCCBkkCBCkkFkkkFkCCBkkCBkkkkkkkkkkCBkkCBkvvvvvvvvvCBk.kk.kkkkkkkkkkk.",
  "d5": "...........kkk............kwwwk...........kwkwk...kk..kk.kkwkk...khhkkhhkwwwk...khiwhhiihwwk....khjiiiiihkk.....khiiiiiihk.......khiiiihk.........khiihk...k.......khhk...kwk.......kk...kwwwk............kwk..............k....................................",
  "d8": "......................kkkkk..........kyyYyyk........kyyYkYYyk.......kyYk.kYyk.......kyYkkkYyk......kkyYYYYYyk.....kYYYYYYYYYYk....kyyyyyyyyyyk.....kkkkyyzkkk....k....kyyzk...k.kik...kyyzk..kikijik..kyyzk.kijikik...kyyzk..kik.k....kyyzk...k........kkk......",
  "d6": "..................kkkkkkkkkkkk...kbbbbbbbbbbbbk..kbccccwwwcccbk..kbccccwcwcccbk..kbccccwcccccbk..kbccccwcccccbk..kbccwwwcccccbk..kbccwwVccccbbk...kbccVccccbbk.....kbcccccbbk.......kbcccbbk.........kbcbbk...........kbbk.............kk.......................",
  "d15": "......kykyyk.........kyk.kyk.....k...kykkkk....kkwk...kYYYk...kw.kwk.kYYYYYk.kwkkVkwkkYwYYykkwkV.kVVwYYYYYykwVVk.kwkVYYYYYykVkwk..kwwYYYYYYywwk....kYYYYYYYykk.....kYYYYYYYykk....kyyyyyyyyyyyk....kkkkkzkkkkk..........k.......................................",
  "d12": "..k...........k..kvk.........kvk..kxk.......kxk....kxk.....kxk......kxkkkkkxk......kkkxwwwxkkk....kwwwoxoxowwwk..kCoooooooooooCk.kCyCCyooyoCyCCk.kCyCCyCCyCCyCCk.kCCyCyCCCyCyCCk.kCCyCCyCCyCCyCk.kCCyCCyCCyCCyCk..kCCCCCCCCCCCk....kkkCCCCCkkk........kkkkk.....",
  "d16": "...............k.k............kYkYkkkkkkkkkkkkYk.kkYYYYYYYYYYYk...kYwwwwwwwwYk....kYwwwwwwwwYk....kYwwKwwwKwYk....kYwKKKwKKKYk....kYwwKwwwKwYk....kYwwwwwwwYk......kYwCwwwCk........kYCCCCCk..k......kYwCkk..kYk......kYk.....k........k........................",
  "ev_b1": "...k.kyyyykyyk....kwkkykkkykyk....kykkyk..kyyk....kykYkk..kyyk....kykYkYkk.kyk....kykYkYkYkkkyk...kykYkYkYkYkyk...kykYkYkYkYkyk...kykYkYkYkYkk....kykYkYkYkYk.....kykYkYkYkYk.....kykYkYkYkYk.....kykYkYkYkYk.....kykYkYzYzYzk....kzzzzzkkkkk......kkkkk........",
  "ev_b2": ".........kk.............kyyk...........kyYk...........kyYyk...........kyYyk..........kyyYkkkk........kyYyyyyyk......kyYyyyyykk.....kyyYyyyyccck.....kkkkyykckck.......kyykkckk........kyykkck.........kykccck........kykkccbk.........k..kbk..............k.....",
  "i1": ".......................................kkk............kVVVk..........kVUUUVkk.......kkUKUKUkVk.....kVkUUUUUkk.......kkUUUUUk........kUUkUkUUk......kUkkkVkkkUk....kUk..kVk..kUk..kUkkkkkVkkkkkUk..kSSSSKKKSSSSk..kUSKKKKKKKKKSUk..kSSSSKKKSSSSk..kUkkkkkkkkkkkUk",
  "i2": ".....knnnnnk.........knkkknk........kanaaaak........kaaaaaak.......knnnnnnnnk......knIIIIIInk......knIIIVIInk......knIIUUUInk......knIUwUUUnk......knIUUUUUnk......knIIUUUInk......knIIIIIInk......knnnnnnnnk......kaaaaaaaak......kaaaaaaaak.......kkkkkkkk....",
  "i14": "...k.k.k.k.k......kykykykykyk.....kyyyyyyyyyk.....kyzyzyzyzyk......kkkkookkk........kooooook.......kooooooook......kooooooook.....kooUKKKUKook....kooKKKKKKook.....koooKKoook......kooooooook......koowoowook......koKKKKKKok.......kkkkkkkk....................",
  "i3": ".kkk............kVVVk...........VUUUVk..........UKUKUk..........UUUUUk..........UUUUUkk.........UkUkVVVkk.k.....k.k.kUwkVkVkkk.......kUVVkkVVVk.......kUwVVUUUVk.......kkUVKUKUk.........kUUUUUk.........kUUUUUk.........kUkUkUk..........k.k.k.................",
  "i7": "........k...k..........kok.kqk....k...kookkqsqk..ksk.kkookokqk....k.kokookokk.......kokookok.......kkokookok......kokokookok.......koooooook.......koooooook........koKooKok........kooooook........kooKoook........knnnnnnk........knnnnnnk.........kkkkkk.....",
  "i6": "....koooook..........kkkkook.......k.knnnnkok.....kUk.kkkknook...kUUk....kvnk....kUk.....kvuk...kUk.....kvuk.....k.....kvuk.....kUk....kuk......kUUk..kvuk.......kk..kvuk.........k.kvuk......k..kUkkvuk....kkUk..kUUuk....kUUk....kUUkkkkkUUk......kkUUUUUkk...",
  "i15": "......kk.kk..........kwoksskk......k..kkokkssk....ksk...kowkksk..ksk..kkkkk.kssk.ksk.kooook..kskksk.kowwoook..ksksk.koKKoKKk...kksk.koKKoKKk....ksk..kooook.k...ksok.koKoKkkwk...kkok.kkkk..kokk...kwk......ksow....k......kkskk......kkkkkssk.......kssssskk...",
  "i12": "..k..........k...kqk...kkk..kCk.kqrqk.kxxxk..kCk.kqk.kKxKxxkkok...k.kxxxxxxxok......kxKKKKKok........kxxxxok.......kkkxxxxxkkk....kxxxxxxxxxxxk....kkkxvxvxkkk.......kxxvxxk.........kxvxvxk.........kxxxxxk.........kxkkkxk.........kxk.kxk........kxk...kxk...",
  "ev_i1": "........k..............kVk............kVVVk..........kVUUUVk.........kUKUKUk.........kUUUUUk.....kkk.kUUUUUkkkk.kUUUkkUkUkUkUUUkUSSSUkk.k.kUSSSUSKSKSk....kSKSKSSSSSSk....kSSSSSSSSSSk....kSSSSSSkSkSk....kSkSkSk.k.k......k.k.k................................",
  "ev_i2": ".....kkkwwk.........kUUUUkwk........kYYYUUwwk......kYkkkkUUzYk....kYk...kyzkkYk..kYk....kyzk.kYk.kYk...kyzk..kYk.kYk...kyzk..kYk.kYk...kzk...kYk.kYk..kyzk...kYk.kYk..kyzk...kYk.kYk.kyzk....kYk..kYkkyzk...kYk....kYyzkkkkkYk......kyzYYYYYk........kkkkkkk....",
  "z1": ".............................kkk........kkkkklll...kkkkktllllttk.kkttlllltttKttkktlllttttttttttk.ktttttttttttttk..kkwwkwwkwwkwwk..kookookookook...kTTTTTTTTTTTTk.kTTTTTTTTTTTTTk..kkTTTTTTTTTTTk....kkkkTTTTTTTk........kkkkkTTk.............kk.................",
  "z14": "......kkkkk.........kkyyyyyk.......kyyzzzzzyk.....kyyzzBBBzzzk...kyzzBBwBwBBzzk..kyzBBBoKoBBBzzkkyzzBoKKKKKoBzzk.kzBBBKKKKKBBBzkkzzBwoKKKKKowBzz.kzBBBKKKKKBBBzk.kzzBoKKKKKoBzzk.kzzBBBoKoBBBzzk..kzzBBwBwBBzzk....kzzzBBBzzzk......kzzzzzzzk........kkkzkkk....",
  "z19": ".........................k..............ktk..kk..........ktkkllk..........kklltl..........kklKwl.........klllllk........kllkklk....kkkkkklk.klk...klllllllk..klk.kltttttlk...klkkkltkkktlkkkkkkkttttttttttttttttTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTT",
  "z5": "..................kkk..kkk.kkk...ktttkktttktttk.ktlttttlttttlttkkttttttttttttttkkTtttTTtttTtttTktttTTttTTtttTTttlttttltttlttttlttttttttttttttttttttTttttTtttTtttTTtttTTtttTtttTTktlttttlttttlttkkttttttttttttttkkTtttTTtttTtttTkkTTTTTTTTTTTTTTk.kkkkkkkkkkkkkk.",
  "z6": ".............k.......kkkkkkkkVk....kkcVVccccVVVk..kccVVkkkkkcVk...kVwwk.....kck..kcVwk.......kck.kcVk........kck.kck.........kck.kck.........kck.kck.........kck.kck........kbck.kck.......kbbck..kck.kkkkkbbck...kcckbbbbbbcck..kVkkccccccckk....k..kkkkkkk....",
  "z16": ".......................................kkk..........kkkzzzkkk......kzzzyyyzzzk....kzzZyyyyyZzzk.kkzzZeZyyyZeZzzkhkzyyZyyZyyZyyhkhkzyyyyZeZyyyyhkkkzyyZyyZyyZyyzk.kzzZeZyyyZeZzzk..kzzZyyyyyZzzk....kzzzyyyzzzk......kkkzzzkkk..........kkk......................",
  "z9": ".........................k............kkkQkkk........kQDQQQQQk......kQQPPPPPDQk.....kQPkkkkkPQk.....kQPkknkkPQk....kDQPknnnkPQQk....kQPkknkkPQk....kQQk..k.kPDk....kQPk...kPQQk...kQkPk...kQQk....kQPk.....kk.....kQPk...........kQPk............kQPk...........",
  "z17": ".........................................k..............knk.....kkkkk...knnk....yyyyyk.knonk....kkkkk..knonk.....kkkkkknoonnk...kyyyyyknoonnk...kkkkkknooonnk...YYYYkknooonnnk..kkkkknoooonnnkkkccccccccccccccccbbbbbbbbbbbbbbwbbbbbbbbbbbbbbbbbkkkkkkkkkkkkkkkk",
  "z11": "........k............kkkIkkk........kIIIIIIIk......kIccccccIIk....kIccIIIIccIIk..kIccIIIIIIccIIk.kIcIIVVVVIIcIIk.kccIVVIIIVIcIIkkIcIIVIVKIVIcIIc.kcIIVIVVVVIcIIc.kccIVIIIIIccIIc.kIcIIccIIccIIck..kccIIccccIIck....kccIIIIIIck......kccccccck........kkkIkkk....",
  "z13": "........knk............knnk..........kknnnnk........knnnnnnkk......knnnnnnnnnk....knnnnnnnnnnnk..knnnmnnnnwKnnk.knnnnmnnnnnnnnnkknnnnmnnnooooonk.knnnmoBwBwBwBwk..knnoooBwBwBwk....knnoooooook......knoookkkk........kkkk.......................................",
  "z18": "........k.............kkrkk..........ksssrrk........ksssssrrk.......ksssssrrk......krsKsssKrrk......krsssrrrk.......krrrrrrrk.......kkrrrrrkk......kqkkqrqkkqk....krkkrkkkrkkrk..kqkkqk...kqkkqk..krkkrk.krkkrk...kqkkqk.kqkkqk....krkkrkrkkrk......k..k.k..k...",
  "z12": "............................kk.............knnk............knkYk..........knkYwY.......kkknk.kYkk...kkkpppnkk.k.pk.kppqqqqqppk..pkkpqqqqqqqqqpk.ppkqqqqqqqqYqqk.pppqqqqqqqqqqqpkpkkpqqqqqqqqwwwkpkkpppqqqwwwwpk.k..kpppppppppk......kkkpppkkk..........kkk......",
  "ev_z1": "....kkkkkkkkk.....kkoowwwooookk..koowwwwwwwooook.koowwwwwwwooook.koooowwwooooook..kkoooooooookk...klkkklkkklk.....klk.klk.klk....klk.klk.klk.....klkkklk.klkkk..kklllllkklllllkkttltttlttltttlttttltttltltttttltttttttttttttttttTTTTTTTTTTTTTTTTkkkkkkkkkkkkkkkk",
  "ev_z2": "...kYk.kYk.kYk.....kyk.kyk.kyk.....kykkkykkkyk.....kyyyyyyyyyk......kkkkykkkk........kTTyTTk........kTkkykTTk......kTkttyttkTk....kTTttkykk.kTk...kTktkkyk.kkTk...kTktkkykktkTk...kTktkkykktkTk...kTTttkykttTTk....kTkktyttkTk......kTTkykTTk........kTTyTTk....",
};
for (const id in IC2_ART) if (SK[id]) SK[id].icon = ['ic2', id];
hookAround('genIcon', (next, spec) => {
  if (!spec || spec[0] !== 'ic2' || !IC2_ART[spec[1]]) return next(spec);
  const p = new Pix(16, 16), s = IC2_ART[spec[1]];
  for (let i = 0; i < 256; i++) { const ch = s[i]; if (ch !== '.' && IC2_PAL[ch]) p.set(i % 16, i >> 4, C(IC2_PAL[ch])); }
  return p;
});

// ---------- ropa: 43 prendas que se veían igual que otra ----------
// Cada una recibe colores de su propio conjunto y un detalle (puño de peluche, estrella, cordones, suela de plataforma,
// raya lateral, rodilleras, bajo vuelto, cinturón...). El detalle se pinta sobre los píxeles de la propia prenda en
// cada fotograma, así sigue a todas las estructuras de cuerpo y a todas las poses sin medidas fijas.
function w29Ramp(h) { const c = C(h), w = C('#ffffff'); return [uMul(c, 0.35), uMul(c, 0.55), uMul(c, 0.78), c, uMix(c, w, 0.45)]; }
// píxeles de la prenda (colores de su paleta) entre las filas y0..y1
function w29Mask(p, A, P, y0, y1) {
  const set = new Set(P), out = [], cx = Math.round(A.cx != null ? A.cx : A.hx);
  for (let y = Math.max(0, Math.round(y0)); y <= Math.min(p.h - 1, Math.round(y1)); y++) for (let x = Math.max(0, cx - 14); x <= Math.min(p.w - 1, cx + 14); x++) if (set.has(p.get(x, y))) out.push([x, y]);
  return out;
}
// separa los píxeles en piernas/pies (grupos de columnas)
function w29Groups(M) { const xs = [...new Set(M.map(q => q[0]))].sort((a, b) => a - b), G = []; let g = null; for (const x of xs) { if (!g || x > g[1] + 1) { g = [x, x]; G.push(g); } else g[1] = x; } return G.map(([a, b]) => M.filter(q => q[0] >= a && q[0] <= b)); }
function w29Deco(p, A, s, M, kind) {
  if (!M.length || !s.deco) return; const S = s.s || s.m;
  for (const g of w29Groups(M)) {
    if (g.length < 3) continue; const ys = g.map(q => q[1]), xs = g.map(q => q[0]), t = Math.min(...ys), b = Math.max(...ys), l = Math.min(...xs), r = Math.max(...xs), mx = Math.round((l + r) / 2), my = Math.round((t + b) / 2);
    const row = y => g.filter(q => q[1] === y);
    for (const d of s.deco) {
      if (d === 'cuff') row(t).forEach(([x, y], i) => p.set(x, y, S[(x + y) % 2 ? 4 : 3]));
      else if (d === 'sole') row(b).forEach(([x, y]) => p.set(x, y, S[1]));
      else if (d === 'star') { p.set(mx, my, S[4]); if (b - t >= 3) p.set(mx, my - 1, S[3]); }
      else if (d === 'lace') { for (let y = t + 1; y < b; y += 2) p.set(mx, y, S[4]); }
      else if (d === 'stripe') { const x = A.side ? mx : (l < A.cx ? l : r); for (let y = t; y <= b - (kind === 'legs' ? 1 : 0); y++) if (g.some(q => q[0] === x && q[1] === y)) p.set(x, y, S[3]); }
      else if (d === 'crease') { for (let y = t + 1; y <= b; y++) if (g.some(q => q[0] === mx && q[1] === y)) p.set(mx, y, S[2]); }
      else if (d === 'knee') { const y = Math.round(t + (b - t) * 0.55); row(y).forEach(([x]) => p.set(x, y, S[3])); row(y + 1).forEach(([x]) => p.set(x, y + 1, S[2])); }
      else if (d === 'hem') { row(b).forEach(([x, y]) => p.set(x, y, S[4])); row(b - 1).forEach(([x, y]) => p.set(x, y, S[2])); }
      else if (d === 'belt') { row(t).forEach(([x, y]) => p.set(x, y, S[1])); if (!A.side && !A.up) p.set(Math.round(A.cx), t, S[4]); }
      else if (d === 'shine') { const q = row(t)[0]; if (q) p.set(q[0] + (A.side ? 0 : 1), q[1], C('#ffffff')); }
    }
  }
}
// añade el detalle a un tipo de prenda (si ya existe como tipo nuevo, lo dibuja primero)
function w29Wrap(slot, k) {
  const old = FITK[slot] && FITK[slot][k];
  const draw = function (p, A, s) {
    if (old) old.draw.apply(this, arguments);
    if (!s || !s.deco) return;
    const ft = slot === 'feet', y0 = ft ? A.base - 5 : A.legTop, y1 = ft ? A.base + 1 : A.base - 3;
    w29Deco(p, A, s, w29Mask(p, A, s.m, y0, y1), slot);
  };
  if (old) FITK[slot][k] = Object.assign({}, old, { draw }); else fitKind(slot, k, draw);
}
['boots', 'shoes', 'sandals', 'rm_zapato'].forEach(k => w29Wrap('feet', k));
['pants', 'rm_pantalon'].forEach(k => w29Wrap('legs', k));
// coronas y aureola nuevas (se dibujan para la cabeza clásica; el ajuste automático las escala a cada estructura)
fitKind('head', 'w29_crown', (p, A, s) => {
  const { hx, headTop, up } = A, m = s.m, y0 = Math.round(headTop) + 1;
  p.rect(hx - 5, y0, 11, 3, m[2]); p.hl(hx - 5, y0, 11, m[4]); p.hl(hx - 5, y0 + 2, 11, m[1]);
  for (const x of [-5, -2, 1, 4]) { p.set(hx + x, y0 - 1, m[3]); p.set(hx + x + 1, y0 - 2, m[3]);
    if (s.rose) { p.set(hx + x, y0 - 2, s.rose[2]); p.set(hx + x + 1, y0 - 3, s.rose[3]); p.set(hx + x, y0 - 3, s.rose[1]); }
    if (s.tip) { p.set(hx + x + 1, y0 - 3, s.tip[0]); if (x % 2) p.set(hx + x + 1, y0 - 4, s.tip[1]); } }
  if (!up) { p.set(hx, y0 + 1, s.g[0]); p.set(hx - 3, y0 + 1, s.g[1]); p.set(hx + 3, y0 + 1, s.g[1]); }
});
fitKind('head', 'w29_halo', (p, A) => {
  const { hx, headTop } = A, y0 = Math.round(headTop) - 4, a = C('#fff0a0'), b = C('#ffd040'), c = C('#b08020'), w = C('#ffffff');
  for (let i = -5; i <= 5; i++) { const e = Math.abs(i) < 4 ? 1 : 0; p.set(hx + i, y0 - e, a); p.set(hx + i, y0 + e, b); if (Math.abs(i) < 3) p.set(hx + i, y0 + e + 1, c); }
  p.set(hx, y0 - 3, w); p.set(hx, y0 - 2, a); p.set(hx - 5, y0 - 1, w); p.set(hx + 5, y0 - 1, w);
}, { float: 1 });
if (FITK.head.mx_flor) fitKind('head', 'w29_flamenca', function (p, A, s) {
  FITK.head.mx_flor.draw.apply(this, arguments);
  const { hx, headTop, side, up, d } = A, y = Math.round(headTop), c1 = C('#6a3a1a'), c2 = C('#b06a2a');
  const ox = side ? -d * 2 : 0; for (let i = -4; i <= 4; i++) { const e = Math.abs(i) < 3 ? 1 : 0; p.set(hx + ox + i, y - e, (i + 9) % 2 ? c2 : c1); p.set(hx + ox + i, y + 1 - e, c1); }
});
const W29_PANTS = {
  c_rm_coc_pantalon: { s: '#7a8090', deco: ['stripe'] }, c_sy_kuro_pant: { s: '#5a6070', deco: ['crease', 'hem'] },
  c_al_one_legs: { m: '#3a4458', s: '#c8d0dc', deco: ['knee'] }, c_al_croc3_legs: { m: '#2a4a30', s: '#ffd040', deco: ['belt', 'stripe'] },
  c_baratie_krieg_legs: { m: '#b08020', s: '#fff0a0', deco: ['knee', 'belt'] }, c_al_merry_legs: { m: '#6a4a2a', s: '#e08a30', deco: ['knee'] },
  c_skyj_gedatsu_legs: { m: '#3a5a8a', s: '#d0f4ff', deco: ['hem'] }, c_idol_peto_f: { m: '#4a70b0', s: '#d0e0ff', deco: ['hem', 'crease'] },
};
const W29_FEET = {
  c_idol_peluche_b: { m: '#c89a70', s: '#ffffff', deco: ['cuff'] }, c_idol_diva_b: { m: '#2a2a3a', s: '#3ad0c0', deco: ['sole', 'lace'] },
  c_idol_rosa_b: { m: '#ff8ac0', s: '#ffffff', deco: ['cuff', 'star'] }, c_idol_maid_b: { s: '#ffd040', deco: ['star', 'sole'] },
  c_idol_diva_turquesa_b: { m: '#3ad0c0', s: '#ffffff', deco: ['sole', 'stripe'] }, c_idol_gabardina_b: { m: '#c8a878', s: '#5a3a1a', deco: ['lace'] },
  c_idol_ruri_b: { m: '#2a4ab0', s: '#c0d8ff', deco: ['cuff', 'lace'] }, c_teto_botas: { m: '#c02040', s: '#2a1a24', deco: ['sole', 'cuff'] },
  c_idol_estrella_b: { m: '#b0b8c8', s: '#ffe060', deco: ['star'] }, c_idol_robot_b: { m: '#8890a0', s: '#40e0ff', deco: ['sole', 'stripe'] },
  c_idol_y2k_b: { m: '#8ad8ff', s: '#ffffff', deco: ['sole', 'cuff'] }, c_idol_peto_b: { m: '#8a5a2a', s: '#ffffff', deco: ['lace'] },
  c_idol_kim_sakura_b: { m: '#f0a0c0', s: '#8a5a2a', deco: ['sole'] }, c_idol_kim_indigo_b: { m: '#3a3a8a', s: '#8a5a2a', deco: ['sole'] },
  c_idol_kim_carmesi_b: { m: '#b01830', s: '#3a2a1a', deco: ['sole'] }, c_idol_kim_nieve_b: { m: '#e8f0ff', s: '#c09060', deco: ['sole'] },
  c_idol_kim_glicina_b: { m: '#a080d0', s: '#c09060', deco: ['sole'] }, c_idol_kim_bambu_b: { m: '#6a9a4a', s: '#8a5a2a', deco: ['sole'] },
  c_idol_varsity_b: { m: '#e8e8f0', s: '#c02030', deco: ['sole', 'lace'] }, c_sy_jango_bot: { s: '#8a5a2a', deco: ['cuff'] },
  c_baratie_pearl_feet: { m: '#8890a0', s: '#e8ecf4', deco: ['sole', 'shine'] }, c_baratie_gin_feet: { m: '#3a2a1a', s: '#c09060', deco: ['lace'] },
  c_sy_kuro_zap: { s: '#ffffff', deco: ['shine'] },
};
const W29_LOOK = {
  c_corona_volcan: () => ({ k: 'w29_crown', cover: 'hat', m: pal(['#2a0a08', '#5a1a10', '#8a2a14', '#c04a20', '#ff8a30']), tip: pal(['#ff8a30', '#ffd27a']), g: pal(['#ffd040', '#ff4010']) }),
  c_corona_rosas: () => ({ k: 'w29_crown', cover: 'hat', m: pal(['#4a5060', '#6a7080', '#9aa0b0', '#c8d0dc', '#ffffff']), rose: pal(['#1e3a8a', '#2a50c0', '#3a7ad0', '#7ad0ff']), g: pal(['#7ad0ff', '#3a7ad0']) }),
  c_aureola_dorada: () => ({ k: 'w29_halo', cover: 'hat' }),
  c_fest_juglar: () => ({ k: 'coat', m: w29Ramp('#c02838'), s: w29Ramp('#ffd040') }),
  c_al_merry_body: () => ({ k: 'drum_coat', m: w29Ramp('#6a4a2a'), s: w29Ramp('#e08a30') }),
  c_skyj_shura_back: m => Object.assign(m, { o: w29Ramp('#6a6a7c') }), c_skyj_gedatsu_back: m => Object.assign(m, { o: w29Ramp('#8ab0d8') }),
  c_skyj_ohm_back: m => Object.assign(m, { o: w29Ramp('#ffd860') }), c_skyj_wyper_back: m => Object.assign(m, { o: w29Ramp('#c8a070') }),
  c_idol_kim_indigo_h: m => Object.assign(m, { m: w29Ramp('#3a3aa0'), p: w29Ramp('#d0d6e0') }), c_idol_kim_glicina_h: m => Object.assign(m, { m: w29Ramp('#9a70d0'), p: w29Ramp('#f0e0ff') }),
  c_es_flamenca_flor: m => (FITK.head.w29_flamenca ? Object.assign(m, { k: 'w29_flamenca', m: w29Ramp('#e0281a') }) : m),
};
for (const [T, base] of [[W29_PANTS, null], [W29_FEET, null]]) for (const id in T) { const o = T[id]; W29_LOOK[id] = v => Object.assign(v, { s: w29Ramp(o.s), deco: o.deco }, o.m ? { m: w29Ramp(o.m) } : {}); }
for (const id in W29_LOOK) { const c = COSM[id]; if (!c) continue; const old = c.vis, f = W29_LOOK[id]; c.vis = function () { const v = old ? old.apply(this, arguments) : {}; const r = f(Object.assign({}, v)); return r || v; }; }

if (typeof GSIS !== 'undefined') GSIS.unshift(['v729_iconos_ropa', '🎨 ' + L2('Iconos y ropa sin repetir (7.29)', 'Icons and clothes without repeats (7.29)'), () => [
  L2('🎨 Guerrero, mago, arquero, bardo, invocador y pez tienen 85 iconos de habilidad nuevos: ya no hay dos iguales en una clase (el asesino se arregló en la 7.28).', '🎨 Warrior, mage, archer, bard, summoner and fish have 85 new skill icons: no two are the same within a class (the assassin was fixed in 7.28).'),
  L2('👢 43 prendas que se veían igual que otra tienen ahora sus colores y un detalle propio: botas con puño de peluche, estrella, cordones o suela de plataforma; pantalones con raya, rodilleras o cinturón; Corona Volcánica, Corona de Rosas Azules, Aureola Dorada doble, peineta flamenca, alas de cada color...', '👢 43 pieces that looked like another now have their own colours and detail: boots with fur cuff, star, laces or platform sole; trousers with stripe, knee pads or belt; Volcanic Crown, Blue Rose Crown, double Golden Halo, flamenca comb, wings in different colours...'),
]]);
