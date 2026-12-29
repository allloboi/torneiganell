// Banc inicial de preguntes. Format compacte d'una línia:
// tipus|categoria|dificultat(f,m,d)|enunciat|correcta;incorrecta;incorrecta;incorrecta|explicació
// Endevinalles: endevinalla|enginy|dif|enunciat|resposta;variants acceptades|explicació|pista 1|pista 2
// Vertader/fals: vf|vf|m|enunciat|V o F|explicació
const BRUT = `
trivial|general|f|Quants dies té un any de traspàs?|366;365;364;360|El dia de més és el 29 de febrer.
trivial|general|f|Quin és l'oceà més gran del món?|El Pacífic;L'Atlàntic;L'Índic;L'Àrtic|El Pacífic ocupa al voltant d'un terç de la superfície del planeta.
trivial|general|f|Quina és la capital d'Itàlia?|Roma;Milà;Venècia;Nàpols|Roma és la capital d'Itàlia des de 1871.
trivial|general|f|Quina és la llengua oficial del Brasil?|El portugués;L'espanyol;El francés;L'italià|El Brasil va ser colònia de Portugal fins a 1822.
trivial|general|f|En quina ciutat es troba la Sagrada Família?|Barcelona;Madrid;Sevilla;Bilbao|És la gran basílica projectada per Antoni Gaudí.
trivial|general|m|Quina és la capital d'Austràlia?|Canberra;Sydney;Melbourne;Perth|Canberra es va construir expressament per a ser la capital.
trivial|general|m|Quina és la moneda del Japó?|El ien;El iuan;El won;La rupia|El iuan és de la Xina i el won, de Corea.
trivial|general|m|Quin és el país més xicotet del món en superfície?|Ciutat del Vaticà;Mònaco;San Marino;Malta|Fa menys de mig quilòmetre quadrat.
trivial|general|m|Quina ciutat s'estén entre Europa i Àsia?|Istanbul;Atenes;El Caire;Moscou|L'estret del Bòsfor separa les dues parts d'Istanbul.
trivial|general|m|Quin riu travessa París?|El Sena;El Loira;El Roine;El Rin|El Sena desemboca al canal de la Mànega.
trivial|general|m|En quin país es troba la ciutat de Petra?|Jordània;Egipte;Turquia;Líban|Petra està excavada en roca rosada.
trivial|general|d|Quin estret separa Àsia d'Amèrica?|L'estret de Bering;L'estret de Magallanes;L'estret de Gibraltar;L'estret d'Ormuz|Separa Sibèria d'Alaska.
trivial|general|d|Quina és la capital de Mongòlia?|Ulan Bator;Taixkent;Bixkek;Astanà|És una de les capitals més fredes del món.
trivial|general|d|En quin país està el desert d'Atacama?|Xile;Mèxic;Namíbia;Austràlia|És un dels llocs més secs de la Terra.
trivial|cinema|f|Com es diu el vaquer de «Toy Story»?|Woody;Buzz;Rex;Andy|Andy és el xiquet amo dels joguets.
trivial|cinema|f|De quin color és Shrek?|Verd;Blau;Gris;Marró|És un ogre verd que viu en un pantà.
trivial|cinema|f|Quina classe de peix és Nemo?|Un peix pallasso;Un peix globus;Un tauró;Un peix espasa|Viu en una anemone amb son pare, Marlin.
trivial|cinema|f|En quina escola estudia màgia Harry Potter?|Hogwarts;Durmstrang;Beauxbatons;Nàrnia|Durmstrang i Beauxbatons són altres escoles de la mateixa saga.
trivial|cinema|f|Quin animal és Simba?|Un lleó;Un tigre;Un guepard;Un os|És el protagonista d'«El rei lleó».
trivial|cinema|m|Qui va dirigir «Parc Juràssic» (1993)?|Steven Spielberg;George Lucas;James Cameron;Tim Burton|El mateix any va estrenar també «La llista de Schindler».
trivial|cinema|m|Qui va dirigir «Titanic» (1997)?|James Cameron;Ridley Scott;Peter Jackson;Steven Spielberg|La pel·lícula va guanyar 11 premis Oscar.
trivial|cinema|m|Quin actor interpreta el capità Jack Sparrow?|Johnny Depp;Orlando Bloom;Brad Pitt;Hugh Jackman|Orlando Bloom interpreta Will Turner en la mateixa saga.
trivial|cinema|m|Com es diu la lluna on passa «Avatar»?|Pandora;Tatooine;Endor;Vulcà|Hi viuen els na'vi.
trivial|cinema|m|Qui va dirigir «El laberint del faune»?|Guillermo del Toro;Pedro Almodóvar;Alejandro Amenábar;J. A. Bayona|És de 2006 i està ambientada en la postguerra espanyola.
trivial|cinema|m|Qui és el pare de Luke Skywalker?|Darth Vader;Obi-Wan Kenobi;Han Solo;Ioda|Es revela en «L'imperi contraataca».
trivial|cinema|d|En quina pel·lícula és clau la paraula «Rosebud»?|Ciutadà Kane;Casablanca;Vertigen;El padrí|Orson Welles la va dirigir i protagonitzar en 1941.
trivial|cinema|d|Qui va dirigir «Els set samurais»?|Akira Kurosawa;Yasujiro Ozu;Hayao Miyazaki;Takeshi Kitano|És de 1954 i va inspirar «Els set magnífics».
trivial|cinema|d|Quina va ser la primera pel·lícula que va guanyar l'Oscar a la millor pel·lícula?|Ales;Metròpolis;El cantant de jazz;Nosferatu|«Wings» és una pel·lícula muda sobre aviadors, de 1927.
trivial|musica|f|Quantes cordes té una guitarra clàssica?|6;4;5;8|El baix elèctric sol tindre'n 4.
trivial|musica|f|Quants components tenien els Beatles?|4;3;5;6|John, Paul, George i Ringo.
trivial|musica|f|Quina nota va després del mi?|Fa;Re;Sol;La|Do, re, mi, fa, sol, la, si.
trivial|musica|f|Quantes línies té un pentagrama?|5;4;6;7|«Penta» vol dir cinc en grec.
trivial|musica|f|A quina família pertany la trompeta?|Vent metall;Vent fusta;Corda;Percussió|El so es produïx fent vibrar els llavis en l'embocadura.
trivial|musica|m|Qui va compondre «Les quatre estacions»?|Vivaldi;Bach;Mozart;Verdi|Són quatre concerts per a violí publicats en 1725.
trivial|musica|m|Qui era el cantant de Queen?|Freddie Mercury;David Bowie;Mick Jagger;Elton John|El seu nom de naixement era Farrokh Bulsara.
trivial|musica|m|De quina ciutat eren els Beatles?|Liverpool;Londres;Manchester;Birmingham|Actuaven sovint en el local The Cavern.
trivial|musica|m|Quin compositor va estrenar la Novena Simfonia estant quasi del tot sord?|Beethoven;Schubert;Haydn;Brahms|Es va estrenar a Viena en 1824.
trivial|musica|m|Quin instrument sol acompanyar el tabal en les festes valencianes?|La dolçaina;L'oboé;El saxòfon;L'acordió|És un instrument de vent de doble canya.
trivial|musica|m|De qui és el disc «Thriller»?|Michael Jackson;Prince;Stevie Wonder;Madonna|Es va publicar en 1982.
trivial|musica|m|Qui va compondre l'òpera «La flauta màgica»?|Mozart;Rossini;Wagner;Puccini|Es va estrenar en 1791, l'any de la seua mort.
trivial|musica|d|Quantes tecles té un piano modern estàndard?|88;76;92;96|52 són blanques i 36 són negres.
trivial|musica|d|Quin compositor nascut a Sagunt va escriure el «Concert d'Aranjuez»?|Joaquín Rodrigo;Manuel de Falla;Isaac Albéniz;Enric Granados|Rodrigo era cec des de xicotet.
trivial|musica|d|Quin grup va publicar «The Dark Side of the Moon»?|Pink Floyd;Led Zeppelin;Genesis;Deep Purple|Es va publicar en 1973.
trivial|musica|d|De quin país era el compositor Jean Sibelius?|Finlàndia;Suècia;Noruega;Dinamarca|La seua obra «Finlàndia» és un símbol nacional.
trivial|esports|f|Quants jugadors té un equip de futbol al camp a l'inici del partit?|11;10;9;12|Comptant-hi el porter.
trivial|esports|f|Quants anells té el símbol olímpic?|5;4;6;7|Representen la unió dels cinc continents.
trivial|esports|f|Quin esport ha practicat professionalment Rafa Nadal?|El tennis;El golf;El futbol;La natació|Va guanyar 14 vegades Roland Garros.
trivial|esports|f|De quin color és el mallot del líder del Tour de França?|Groc;Rosa;Roig;Verd|El rosa és el del Giro d'Itàlia.
trivial|esports|f|Quina ciutat va organitzar els Jocs Olímpics d'estiu de 1992?|Barcelona;Atlanta;Seül;Atenes|La mascota era Cobi.
trivial|esports|m|Quants jugadors té un equip de voleibol a la pista?|6;5;7;8|Tres davant i tres darrere.
trivial|esports|m|Quina distància té una marató?|42,195 km;40 km;45,5 km;38,750 km|La distància es va fixar oficialment en 1921.
trivial|esports|m|En quin esport es juga amb un volant?|Bàdminton;Esquaix;Pàdel;Tennis de taula|El volant és un projectil amb plomes o plàstic.
trivial|esports|m|De quin país és Usain Bolt?|Jamaica;Estats Units;Trinitat i Tobago;Bahames|Té el rècord dels 100 metres: 9,58 segons.
trivial|esports|m|Quin esport tradicional valencià es juga en un trinquet?|La pilota valenciana;La petanca;Les birles;El tir amb arc|L'escala i corda és una de les modalitats de trinquet.
trivial|esports|m|On es van celebrar els primers Jocs Olímpics moderns, en 1896?|Atenes;París;Londres;Roma|Es van disputar en l'estadi Panathinaikó.
trivial|esports|d|Quin país va guanyar el primer Mundial de futbol, en 1930?|Uruguai;Argentina;Brasil;Itàlia|Va guanyar la final a l'Argentina per 4 a 2.
trivial|esports|d|Quants jugadors té un equip d'hoquei sobre gel a la pista, comptant-hi el porter?|6;5;7;8|Cinc jugadors de pista i un porter.
trivial|esports|d|En golf, com s'anomena fer un forat amb un colp menys que el par?|Birdie;Bogey;Eagle;Albatros|Un «eagle» són dos colps menys i un «bogey», un de més.
trivial|historia|f|Quina civilització va construir les piràmides de Gizeh?|L'egípcia;La romana;La grega;La maia|Són tombes de faraons de l'Imperi Antic.
trivial|historia|f|En quin any va arribar Colom a Amèrica per primera vegada?|1492;1482;1512;1498|Va ser el 12 d'octubre.
trivial|historia|f|Qui va ser la primera persona a xafar la Lluna?|Neil Armstrong;Buzz Aldrin;Iuri Gagarin;Michael Collins|Aldrin va baixar uns minuts després.
trivial|historia|f|Quin mur va caure en 1989?|El de Berlín;El d'Adrià;La Gran Muralla;El de les Lamentacions|Dividia la ciutat des de 1961.
trivial|historia|m|Quin rei va conquerir la ciutat de València en 1238?|Jaume I;Pere el Gran;Alfons el Magnànim;Ferran el Catòlic|Per això el 9 d'Octubre celebrem l'entrada del rei en la ciutat.
trivial|historia|m|En quin any va començar la Revolució Francesa?|1789;1776;1812;1804|La presa de la Bastilla va ser el 14 de juliol.
trivial|historia|m|En quin any es va afonar el Titanic?|1912;1905;1918;1923|Va xocar amb un iceberg en el seu primer viatge.
trivial|historia|m|En quin any va acabar la Segona Guerra Mundial?|1945;1943;1918;1950|Havia començat en 1939.
trivial|historia|m|Quina d'estes naus NO formava part del primer viatge de Colom?|Victòria;Santa Maria;Pinta;Niña|La Victòria va ser la nau que va completar la primera volta al món.
trivial|historia|m|Quina ciutat romana va quedar soterrada pel Vesuvi l'any 79?|Pompeia;Òstia;Ravenna;Siracusa|L'erupció també va destruir Herculà.
trivial|historia|m|Quina família valenciana va donar dos papes a l'Església?|Els Borja;Els Mèdici;Els Centelles;Els Farnese|Calixt III i Alexandre VI.
trivial|historia|m|Quin rei està penjat cap per avall en el museu de l'Almodí de Xàtiva?|Felip V;Carles III;Ferran VII;Felip II|És el càstig simbòlic per haver manat cremar la ciutat en 1707.
trivial|historia|d|Qui va ser el primer emperador romà?|August;Juli Cèsar;Neró;Trajà|Juli Cèsar va ser dictador, però no emperador.
trivial|historia|d|En quin any va caure Constantinoble davant dels otomans?|1453;1492;1389;1517|Va significar la fi de l'Imperi Bizantí.
trivial|historia|d|En quin any es va lliurar la batalla d'Almansa?|1707;1714;1700;1640|«Quan el mal ve d'Almansa, a tots alcança».
trivial|ciencia|f|Quin planeta és el més pròxim al Sol?|Mercuri;Venus;Mart;La Terra|Un any de Mercuri dura uns 88 dies.
trivial|ciencia|f|Quin planeta es coneix com el planeta roig?|Mart;Júpiter;Saturn;Venus|El color ve de l'òxid de ferro.
trivial|ciencia|f|Quina és la fórmula química de l'aigua?|H₂O;CO₂;O₂;NaCl|Dos àtoms d'hidrogen i un d'oxigen.
trivial|ciencia|f|Quin és el planeta més gran del sistema solar?|Júpiter;Saturn;Neptú;Urà|Hi cabrien més de mil planetes com la Terra.
trivial|ciencia|f|Quin òrgan bomba la sang pel cos?|El cor;El fetge;Els pulmons;El renyó|En repòs batega entre 60 i 100 vegades per minut.
trivial|ciencia|m|Quin gas és el més abundant en l'aire que respirem?|El nitrogen;L'oxigen;El diòxid de carboni;L'argó|El nitrogen representa al voltant del 78 %.
trivial|ciencia|m|Quin és el símbol químic de l'or?|Au;Or;Ag;Go|Ve del llatí «aurum».
trivial|ciencia|m|Quants ossos té normalment el cos humà adult?|206;186;226;256|En nàixer en tenim més, però alguns es fusionen.
trivial|ciencia|m|A quina velocitat aproximada viatja la llum en el buit?|300.000 km/s;150.000 km/s;30.000 km/s;1.000.000 km/s|El valor exacte és 299.792,458 km/s.
trivial|ciencia|m|Qui va descobrir la penicil·lina?|Alexander Fleming;Louis Pasteur;Marie Curie;Robert Koch|Va ser en 1928, gràcies a un cultiu contaminat.
trivial|ciencia|m|Quantes dents té normalment un adult, comptant els queixals del seny?|32;28;30;36|Huit en cada quart de la boca.
trivial|ciencia|m|Quina partícula de l'àtom no té càrrega elèctrica?|El neutró;El protó;L'electró;El positró|Els neutrons estan en el nucli.
trivial|ciencia|d|Quina part de la cèl·lula produïx la major part de l'energia?|El mitocondri;El ribosoma;El nucli;L'aparell de Golgi|Allí es produïx l'ATP.
trivial|ciencia|d|Quina és la unitat de la resistència elèctrica?|L'ohm;El volt;L'ampere;El watt|Es representa amb la lletra grega omega.
trivial|ciencia|d|A quants graus Celsius equival el zero absolut?|−273,15;−100;−459,67;−300|−459,67 és el mateix valor en graus Fahrenheit.
trivial|tecnologia|f|Quina empresa fabrica l'iPhone?|Apple;Samsung;Google;Microsoft|El va presentar Steve Jobs en 2007.
trivial|tecnologia|f|Amb quin aparell movem normalment el punter de l'ordinador?|El ratolí;L'escàner;La impressora;El mòdem|El va inventar Douglas Engelbart en els anys 60.
trivial|tecnologia|f|Què s'usa per a connectar-se a Internet sense cables a casa?|Wifi;HDMI;VGA;USB|HDMI, VGA i USB són connexions per cable.
trivial|tecnologia|f|Per a què servix sobretot un cable HDMI?|Per a transmetre imatge i so;Per a carregar el mòbil;Per a imprimir;Per a connectar el telèfon fix|Segurament l'estem usant ara mateix!
trivial|tecnologia|m|Quants bits té un byte?|8;4;16;10|Amb 8 bits es poden representar 256 valors.
trivial|tecnologia|m|Qui va inventar la World Wide Web?|Tim Berners-Lee;Bill Gates;Steve Jobs;Linus Torvalds|La va crear al CERN en 1989.
trivial|tecnologia|m|Quin animal és Tux, la mascota de Linux?|Un pingüí;Un elefant;Una rabosa;Un dofí|Linus Torvalds sentia simpatia pels pingüins.
trivial|tecnologia|m|Quin error web indica que una pàgina no s'ha trobat?|404;200;301;500|El codi 200 indica que tot ha anat bé.
trivial|tecnologia|m|Quina màquina de xifratge va ajudar a desxifrar Alan Turing?|Enigma;Lorenz;ENIAC;Colossus|Va treballar en Bletchley Park durant la Segona Guerra Mundial.
trivial|tecnologia|m|Quina dona és considerada la primera programadora de la història?|Ada Lovelace;Grace Hopper;Hedy Lamarr;Marie Curie|Va escriure un algorisme per a la màquina analítica de Babbage.
trivial|tecnologia|m|Què significa la sigla CPU?|Unitat central de processament;Control principal d'usuari;Circuit públic universal;Centre de programes units|És el «cervell» de l'ordinador.
trivial|tecnologia|d|Quin número decimal és el binari 1010?|10;8;12;5|8 + 2 = 10.
trivial|tecnologia|d|En honor a què rep el nom el llenguatge Python?|Als còmics Monty Python;A la serp pitó;A un déu grec;Al gos del seu creador|Guido van Rossum era seguidor del grup.
trivial|tecnologia|d|En quin any es va presentar el primer iPhone?|2007;2003;2005;2010|Va ser el 9 de gener de 2007.
trivial|curiositats|f|Quin és l'animal terrestre més alt?|La girafa;L'elefant;El camell;L'estruç|Pot superar els cinc metres.
trivial|curiositats|f|Quantes potes té una aranya?|8;6;10;12|Els insectes en tenen 6: les aranyes no són insectes.
trivial|curiositats|f|Quin animal terrestre corre més ràpid?|El guepard;El lleó;La llebre;El cavall|Pot arribar vora els 100 km/h en distàncies curtes.
trivial|curiositats|f|Amb què es fa l'orxata valenciana tradicional?|Xufa;Ametla;Arròs;Civada|La xufa és un tubercle típic de l'Horta Nord.
trivial|curiositats|f|De quina fruita s'obtenen les panses?|Del raïm;De la pruna;De la figa;De la cirera|Són raïm assecat.
trivial|curiositats|f|Quin és l'animal més gran del món?|La balena blava;L'elefant africà;El tauró balena;El calamar gegant|Pot fer més de 25 metres.
trivial|curiositats|m|De quin color solen ser les «caixes negres» dels avions?|Taronja;Negre;Groc;Blanc|Així són més fàcils de trobar.
trivial|curiositats|m|Quants cors té un polp?|3;1;2;8|Dos per a les brànquies i un per a la resta del cos.
trivial|curiositats|m|Quin ocell pot volar cap arrere?|El colibrí;La falzia;El pardal;L'àguila|Mou les ales formant un huit.
trivial|curiositats|m|A què té por qui patix aracnofòbia?|A les aranyes;A les altures;A la foscor;Als espais tancats|«Arakhne» vol dir aranya en grec.
trivial|curiositats|m|Quin mamífer pon ous?|L'ornitorinc;El castor;La foca;El dofí|També en posen els equidnes.
trivial|curiositats|m|En quin país es va inventar el paper?|La Xina;Egipte;Grècia;L'Índia|Els egipcis usaven papir, que és diferent.
trivial|curiositats|d|Quin animal té empremtes digitals molt semblants a les humanes?|El koala;El panda;El castor;La suricata|Són difícils de distingir fins i tot al microscopi.
trivial|curiositats|d|De quin color és la sang dels polps?|Blava;Roja;Verda;Groga|Conté coure en lloc de ferro.
trivial|curiositats|d|Quin és l'únic mamífer capaç de volar de veritat?|La ratapinyada;L'esquirol volador;El colugo;El petaure del sucre|Els altres només planen.
croniques|cultura|f|Qui porta l'Anell Únic fins a Mordor?|Frodo;Bilbo;Legolas;Boromir|Sam l'acompanya fins al final.
croniques|cultura|f|De quina raça és Legolas?|Elf;Nan;Hòbbit;Humà|Ve del Bosc Negre.
croniques|cultura|f|De quina raça és Gimli?|Nan;Elf;Hòbbit;Orc|És fill de Glóin, un dels nans d'«El hòbbit».
croniques|cultura|f|Qui va escriure «El Senyor dels Anells»?|J. R. R. Tolkien;C. S. Lewis;J. K. Rowling;George R. R. Martin|Es va publicar entre 1954 i 1955.
croniques|cultura|f|On viuen els hòbbits?|A la Comarca;A Rohan;A Mòria;A Mordor|És una terra verda i tranquil·la.
croniques|cultura|f|Quina arma prefereix Gimli?|La destral;L'arc;La llança;La fona|És l'arma típica dels nans.
croniques|cultura|f|Com es diu el jardiner i gran amic de Frodo?|Sam;Pippin;Merry;Bilbo|El seu nom complet és Samseit.
croniques|cultura|f|De quin color és Gandalf quan comença la història?|Gris;Blanc;Marró;Blau|Després torna com a Gandalf el Blanc.
croniques|cultura|f|Quin és el company inseparable de Sherlock Holmes?|El doctor Watson;Hèrcules Poirot;El professor Moriarty;L'inspector Gadget|És qui narra la majoria de les seues aventures.
croniques|cultura|f|Com es diu el germà de Super Mario?|Luigi;Wario;Toad;Yoshi|Va vestit de verd.
croniques|cultura|f|Quin Pokémon elèctric de color groc acompanya Ash?|Pikachu;Charmander;Bulbasaur;Squirtle|Les seues galtes roges acumulen electricitat.
croniques|cultura|f|A quina casa de Hogwarts pertany Harry Potter?|Gryffindor;Slytherin;Hufflepuff;Ravenclaw|El barret va pensar a enviar-lo a Slytherin.
croniques|cultura|f|Qui va escriure «El Quixot»?|Miguel de Cervantes;Lope de Vega;Quevedo;Calderón de la Barca|La primera part es va publicar en 1605.
croniques|cultura|m|Quants membres formen la Companyia de l'Anell?|9;7;8;12|Quatre hòbbits, dos humans, un elf, un nan i un mag.
croniques|cultura|m|Quin era el nom original de Gòl·lum?|Sméagol;Déagol;Gríma;Samseit|Déagol era el seu parent, el que va trobar l'Anell.
croniques|cultura|m|Com es diu l'espasa reforjada d'Aragorn?|Andúril;Excalibur;Glamdring;Orcrist|Es va forjar amb els trossos de Narsil.
croniques|cultura|m|Qui va dirigir la trilogia de cine d'«El Senyor dels Anells»?|Peter Jackson;Guillermo del Toro;Ridley Scott;Chris Columbus|Les pel·lícules es van estrenar entre 2001 i 2003.
croniques|cultura|m|En quin país es va rodar la trilogia d'«El Senyor dels Anells»?|Nova Zelanda;Irlanda;Islàndia;Escòcia|El poblat dels hòbbits encara es pot visitar a Matamata.
croniques|cultura|m|Quin actor interpreta Gandalf en les pel·lícules?|Ian McKellen;Christopher Lee;Michael Gambon;Ian Holm|Christopher Lee interpretava Saruman.
croniques|cultura|m|Quin actor interpreta Frodo en les pel·lícules?|Elijah Wood;Daniel Radcliffe;Sean Astin;Martin Freeman|Sean Astin fa de Sam.
croniques|cultura|m|Qui és la senyora de Lothlórien?|Galadriel;Arwen;Éowyn;Rosie|Governa el bosc daurat al costat de Céleborn.
croniques|cultura|m|Qui és el senyor de Rivendell?|Elrond;Thranduil;Céleborn;Dénethor|A sa casa es fa el concili que decidix el destí de l'Anell.
croniques|cultura|m|Com es diu el mag blanc que traïx els pobles lliures?|Saruman;Radagast;Sàuron;Gríma|Vivia en la torre d'Orthanc.
croniques|cultura|m|Quina criatura de foc s'enfronta a Gandalf a Mòria?|Un balrog;Un drac;Un trol;Un nazgûl|Els nans el van despertar cavant massa endins.
croniques|cultura|m|Com es diu el rei de Rohan?|Théoden;Dénethor;Isildur;Boromir|És l'oncle d'Éowyn i Éomer.
croniques|cultura|m|Qui és el germà menut de Boromir?|Faramir;Éomer;Aragorn;Haldir|Tots dos són fills del senescal de Gondor.
croniques|cultura|m|Quants anells van rebre els elfs?|3;7;9;1|Tres per als elfs, set per als nans i nou per als homes.
croniques|cultura|m|Quants anys complix Bilbo en la gran festa del principi?|111;100;99;121|El mateix dia, Frodo en complix 33.
croniques|cultura|m|Quin ofici tenia Tolkien?|Professor universitari;Metge;Militar de carrera;Advocat|Ensenyava anglés antic i literatura a Oxford.
croniques|cultura|m|Quin valencià va escriure «Tirant lo Blanc»?|Joanot Martorell;Ausiàs March;Jaume Roig;Isabel de Villena|Es va imprimir a València en 1490.
croniques|cultura|m|Qui va escriure «Hamlet»?|William Shakespeare;Charles Dickens;Oscar Wilde;Christopher Marlowe|Està ambientada a Dinamarca.
croniques|cultura|m|Com es diu l'heroi que controlem en la saga «The Legend of Zelda»?|Link;Zelda;Ganon;Navi|Zelda és la princesa.
croniques|cultura|m|Quina família de «Joc de trons» té el lema «L'hivern s'acosta»?|Els Stark;Els Lannister;Els Targaryen;Els Baratheon|El seu símbol és un llop.
croniques|cultura|m|Qui va escriure «1984»?|George Orwell;Aldous Huxley;Ray Bradbury;H. G. Wells|La novel·la va popularitzar el «Gran Germà».
croniques|cultura|m|Qui va escriure «Frankenstein»?|Mary Shelley;Bram Stoker;Edgar Allan Poe;Jane Austen|El va començar amb només 18 anys.
croniques|cultura|d|Quants premis Oscar va guanyar «El retorn del rei»?|11;9;7;13|Va guanyar en totes les categories en què estava nominada.
croniques|cultura|d|Qui va compondre la banda sonora de la trilogia de Peter Jackson?|Howard Shore;Hans Zimmer;John Williams;James Horner|Va guanyar tres Oscars per esta música.
croniques|cultura|d|En quin any es va publicar «El hòbbit»?|1937;1954;1925;1948|Va ser un èxit i l'editor en va demanar una continuació.
croniques|cultura|d|Quina d'estes és una llengua èlfica creada per Tolkien?|El quenya;El klingon;El dothraki;El na'vi|Una altra és el síndarin.
croniques|cultura|d|Qui és el pare de Boromir i Faramir?|Dénethor;Théoden;Elrond;Éomund|És el senescal de Gondor.
croniques|cultura|d|Quin escriptor, creador de Nàrnia, era amic de Tolkien?|C. S. Lewis;Roald Dahl;Lewis Carroll;T. S. Eliot|Es reunien en un pub d'Oxford amb el grup dels Inklings.
croniques|cultura|d|Qui derrota el Rei Bruixot d'Angmar?|Éowyn;Aragorn;Gandalf;Legolas|Amb l'ajuda de Merry, en els camps del Pelennor.
croniques|cultura|d|Quin dia fan anys Bilbo i Frodo?|El 22 de setembre;El 6 de gener;El 25 de desembre;El 21 de juny|Els seguidors de Tolkien hi celebren el Dia del Hòbbit.
croniques|cultura|d|Quin poeta de Burjassot va escriure el «Llibre de meravelles»?|Vicent Andrés Estellés;Joan Fuster;Enric Valor;Ausiàs March|Va nàixer en 1924 i era fill de forner.
croniques|cultura|d|Qui va escriure «La plaça del Diamant»?|Mercè Rodoreda;Caterina Albert;Montserrat Roig;Carme Riera|La protagonista és Natàlia, la Colometa.
especial|especial|d|Quin número continua la sèrie: 2, 6, 12, 20, 30…?|42;40;36;44|La diferència augmenta de dos en dos: +4, +6, +8, +10, +12.
especial|especial|d|Quin número continua la sèrie: 1, 1, 2, 3, 5, 8, 13…?|21;18;20;26|Cada número és la suma dels dos anteriors: Fibonacci.
especial|especial|d|Quin número continua la sèrie: 3, 4, 6, 9, 13…?|18;17;16;19|Se suma 1, 2, 3, 4 i 5.
especial|especial|d|Quina lletra continua la sèrie: D, D, D, D, D, D…, si són els dies de la setmana en valencià des de dilluns?|D;S;L;V|Dilluns, dimarts, dimecres, dijous, divendres, dissabte i diumenge!
especial|especial|d|Si 5 màquines fan 5 peces en 5 minuts, quant tarden 100 màquines a fer-ne 100?|5 minuts;100 minuts;20 minuts;1 minut|Cada màquina fa una peça en 5 minuts.
especial|especial|d|Una raqueta i una pilota costen 1,10 €. La raqueta val 1 € més que la pilota. Quant val la pilota?|5 cèntims;10 cèntims;15 cèntims;1 cèntim|1,05 + 0,05 = 1,10.
especial|especial|d|Uns nenúfars dupliquen cada dia la superfície que ocupen i omplin un llac en 48 dies. Quan n'ocupaven la mitat?|El dia 47;El dia 24;El dia 36;El dia 46|L'endemà es va duplicar i el va omplir.
especial|especial|d|Una mare té quatre vegades l'edat de la filla i junts sumen 50 anys. Quants anys té la filla?|10;12;8;15|40 + 10 = 50.
especial|especial|d|Quants cubs d'1 cm caben en un cub de 3 cm de costat?|27;9;18;81|3 × 3 × 3 = 27.
especial|especial|d|Quin angle formen les agulles del rellotge a les 3:30?|75°;90°;60°;105°|La de les hores està a mig camí entre el 3 i el 4.
especial|especial|d|Si hui és dilluns, quin dia serà d'ací a 100 dies?|Dimecres;Dimarts;Dijous;Dilluns|100 dividit entre 7 dona 14 i en sobren 2.
especial|especial|d|Quants quadrats de qualsevol mida hi ha en una quadrícula de 3 × 3?|14;9;10;13|9 xicotets, 4 mitjans i 1 gran.
especial|especial|d|Quant suma 1 + 2 + 3 + … fins a 100?|5.050;5.000;10.100;4.950|Són 50 parelles que sumen 101.
especial|especial|d|En una carrera avances el corredor que va segon. En quina posició vas ara?|Segon;Primer;Tercer;Quart|Ocupes el seu lloc: el primer continua davant.
especial|especial|d|Quants mesos de l'any tenen 28 dies?|Tots 12;Només 1;Cap;6|Tots en tenen almenys 28!
especial|especial|d|Quin és el símbol químic del wolframi?|W;Wo;V;Wf|També s'anomena tungsté.
especial|especial|d|Quin és el metall més abundant de l'escorça terrestre?|L'alumini;El ferro;El coure;El magnesi|El ferro és el segon.
especial|especial|d|Quina va ser la primera dona a viatjar a l'espai?|Valentina Tereixkova;Sally Ride;Svetlana Savítskaia;Christa McAuliffe|Va ser en 1963, a bord de la Vostok 6.
especial|especial|d|Qui va desxifrar els jeroglífics gràcies a la pedra de Rosetta?|Champollion;Howard Carter;Napoleó;Heinrich Schliemann|Ho va anunciar en 1822.
especial|especial|d|En quin any va ser la batalla de Waterloo?|1815;1805;1812;1821|Va ser la derrota definitiva de Napoleó.
especial|especial|d|Qui va pintar «El jardí de les delícies»?|El Bosco;Brueghel el Vell;Dürer;Van Eyck|Es pot veure al Museu del Prado.
especial|especial|d|Quina és la capital del Bhutan?|Thimphu;Katmandú;Dacca;Vientiane|Katmandú és la capital del Nepal.
especial|especial|d|Quin és el planeta més calorós del sistema solar?|Venus;Mercuri;Mart;Júpiter|Té un efecte hivernacle extrem.
especial|especial|d|Quantes cares té un dodecaedre?|12;10;20;8|En un dodecaedre regular són pentàgons.
especial|especial|d|Quants segons té un dia?|86.400;3.600;64.800;100.000|24 × 60 × 60.
especial|especial|d|Tinc 3 caixes i en cada una hi ha 3 caixes xicotetes, i en cada una d'estes, 3 pomes. Quantes pomes tinc?|27;9;12;18|3 × 3 × 3 = 27.
especial|especial|d|Quin número falta: 81, 27, 9, …, 1?|3;6;2;4|Cada número es dividix entre 3.
especial|especial|d|Un caragol puja 3 m de dia i en baixa 2 de nit. Quants dies tarda a eixir d'un pou de 10 m?|8;10;7;9|Al final del dia 7 ha pujat fins a 7 m nets, i el dia 8 arriba als 10.
especial|especial|d|Si tots els orcs són lletjos i alguns lletjos són simpàtics, què és segur?|Que tots els orcs són lletjos;Que algun orc és simpàtic;Que cap orc és simpàtic;Que tots els lletjos són orcs|Els lletjos simpàtics poden no ser orcs.
especial|especial|d|Quin número romà és MCMXCIX?|1999;1949;2001;1899|M = 1000, CM = 900, XC = 90, IX = 9.
final|final|m|Quins regals van portar els Reis Mags, segons la tradició?|Or, encens i mirra;Or, plata i bronze;Perles, encens i seda;Or, mel i encens|La mirra és una resina aromàtica.
final|final|m|Qui va pintar «La nit estelada»?|Vincent van Gogh;Claude Monet;Paul Gauguin;Edvard Munch|La va pintar en 1889, estant ingressat a Saint-Rémy.
final|final|m|Quin metall és líquid a temperatura ambient?|El mercuri;El plom;L'estany;El zinc|El seu símbol és Hg.
final|final|m|Quin déu grec governava el mar?|Posidó;Zeus;Hades;Apol·lo|Els romans l'anomenaven Neptú.
final|final|m|En quina ciutat passa la història de Romeu i Julieta?|Verona;Venècia;Florència;Pàdua|Encara s'hi visita el suposat balcó de Julieta.
final|final|m|Quants jugadors té un equip de rugbi a la modalitat clàssica (rugby union)?|15;13;11;7|El rugby league es juga amb 13.
final|final|m|En quin país està Machu Picchu?|El Perú;Bolívia;L'Equador;Mèxic|El van construir els inques en el segle XV.
final|final|m|Quin gas fa que un globus s'eleve sense perill de foc?|L'heli;L'hidrogen;El nitrogen;L'oxigen|L'hidrogen també s'eleva, però és inflamable.
final|final|m|Quina serralada separa la península Ibèrica de França?|Els Pirineus;Els Alps;Els Apenins;Els Càrpats|El pic més alt és l'Aneto.
final|final|d|Quin és el riu més llarg d'Europa?|El Volga;El Danubi;El Rin;El Dnièper|Fa més de 3.500 quilòmetres i desemboca a la mar Càspia.
final|final|d|Quina és la muntanya més alta coneguda del planeta Mart?|El mont Olimp;El mont Sharp;L'Elisi;El mont Arsia|És un volcà de més de 20 quilòmetres d'altura.
final|final|d|Quina és la capital de Nova Zelanda?|Wellington;Auckland;Christchurch;Hamilton|Auckland és la ciutat més poblada, però no la capital.
final|final|d|Quin instrument tocava Sherlock Holmes?|El violí;El piano;La flauta;El violoncel|Diu que el seu era un Stradivarius.
final|final|d|Quantes vèrtebres cervicals té una persona?|7;5;9;12|Les girafes també en tenen 7!
final|final|d|Qui va escriure «Moby Dick»?|Herman Melville;Jules Verne;Mark Twain;Robert Louis Stevenson|Es va publicar en 1851.
final|final|d|En quina ciutat estava el Far, una de les set meravelles del món antic?|Alexandria;Rodes;Babilònia;Efes|A Rodes hi havia el Colós.
final|final|d|Quants minuts té un dia?|1.440;1.200;1.640;2.400|24 × 60 = 1.440.
final|final|d|Quin explorador va iniciar l'expedició que va fer la primera volta al món?|Magallanes;Vasco da Gama;Marco Polo;Francis Drake|La va completar Elcano en 1522.
final|final|d|Quin element químic té el número atòmic 1?|L'hidrogen;L'heli;El carboni;L'oxigen|És també l'element més abundant de l'univers.
final|final|d|Quin arquitecte valencià va projectar l'Hemisfèric de València?|Santiago Calatrava;Rafael Guastavino;Fèlix Candela;Norman Foster|Candela va dissenyar les cobertes de l'Oceanogràfic.
final|final|d|Quina llengua té més parlants nadius al món?|El xinés mandarí;L'anglés;L'espanyol;L'hindi|L'espanyol és la segona.
final|final|d|Quin any va arribar l'ésser humà a la Lluna per primera vegada?|1969;1965;1972;1959|L'Apol·lo 11 hi va aterrar el 20 de juliol.
endevinalla|enginy|f|Té dents i no mossega, i et deixa els cabells en orde. Què és?|pinta;la pinta;una pinta|Les pues de la pinta també s'anomenen dents.|La trobaràs al bany.|S'usa davant de l'espill.
endevinalla|enginy|f|Té agulles i no cus, no té peus i sempre va. Què és?|rellotge;el rellotge;un rellotge|Les agulles marquen les hores.|Molts el porten al canell.|Fa tic-tac.
endevinalla|enginy|f|Té llit i no dorm, corre sense cames i murmura sense boca. Què és?|riu;el riu;un riu|El llit del riu és per on passa l'aigua.|Naix a la muntanya.|Acaba a la mar.
endevinalla|enginy|f|És teu, però els altres l'usen molt més que tu. Què és?|nom;el nom;el meu nom;el teu nom|Els altres el diuen per a cridar-te.|Te'l van posar en nàixer.|Ix en el DNI.
endevinalla|enginy|f|Et seguix de dia per tot arreu i, quan s'apaga la llum, desapareix. Què és?|ombra;l'ombra;la meua ombra;la teua ombra|Sense llum no hi ha ombra.|A migdia és més curta.|Té la teua mateixa forma.
endevinalla|enginy|f|Com més eixuga, més es banya. Què és?|tovallola;la tovallola;una tovallola|Absorbix l'aigua del teu cos.|Va a la platja amb tu.|Està al bany.
endevinalla|enginy|f|Puja i baixa pels pisos sense moure's mai del lloc. Què és?|escala;l'escala;les escales;una escala|La que es mou eres tu.|Té molts graons.|La uses quan no va l'ascensor.
endevinalla|enginy|f|Quan és jove és alta i quan és vella és baixa, i amb una bufada l'apagues. Què és?|vela;la vela;una vela;ciri;espelma;candela|Es va consumint a mesura que crema.|Plora cera.|N'hi ha damunt dels pastissos.
endevinalla|enginy|f|Té un ull i no hi veu, i sense ella no hi ha vestit. Què és?|agulla;l'agulla;una agulla;agulla de cosir|Per l'ull es passa el fil.|És molt fina.|Compte, que punxa!
endevinalla|enginy|f|Té fulls i no és un arbre, té llom i no és cap bèstia. Què és?|llibre;el llibre;un llibre|El llom és la part que es veu en la prestatgeria.|N'hi ha moltíssims en una biblioteca.|Tolkien en va escriure uns quants.
endevinalla|enginy|f|Per a usar-lo, primer l'has de trencar. Què és?|ou;l'ou;un ou|Sense trencar-lo no hi ha truita.|Està a la cuina.|El pon la gallina.
endevinalla|enginy|f|És aigua i, si n'hi ha prou, pots caminar-hi per damunt sense banyar-te. Què és?|gel;el gel|L'aigua gelada és sòlida.|Està molt fred.|El trobaràs al congelador.
endevinalla|enginy|f|Té cinc dits, però ni carn ni ossos. Què és?|guant;el guant;un guant;guants|Protegix la mà.|S'usa a l'hivern.|Sempre va en parella.
endevinalla|enginy|f|Va vestida amb moltes capes i qui la despulla acaba plorant. Què és?|ceba;la ceba;una ceba|Desprén un gas que irrita els ulls.|Està a la cuina.|Hi ha qui la posa a la truita, i qui no.
endevinalla|enginy|f|Sóc rodó, sense principi ni fi. Uns em porten al dit i un hòbbit em va haver de llançar al foc. Què sóc?|anell;l'anell;un anell;l'anell únic|El del torneig, naturalment!|Sol ser d'or.|Va al dit.
endevinalla|enginy|m|Com més n'hi ha, menys es veu. Què és?|foscor;la foscor;fosca;la fosca;oscuritat;l'oscuritat;obscuritat|Sense llum no es veu res.|Apareix cada nit.|Una llanterna l'espanta.
endevinalla|enginy|m|Com més en lleves, més gran es fa. Què és?|forat;un forat;el forat;clot;un clot|Quan caves lleves terra i el forat creix.|El pots fer amb una pala.|Els hòbbits en viuen en un.
endevinalla|enginy|m|Sempre està a punt d'arribar, però quan arriba ja té un altre nom. Què és?|demà;el demà;el dia de demà;el futur|Quan arriba demà, ja és hui.|Té a veure amb el temps.|Va després de hui.
endevinalla|enginy|m|Si dius el meu nom, em trenques. Què sóc?|silenci;el silenci|En parlar, el silenci desapareix.|Les biblioteques m'estimen.|Sóc el contrari del soroll.
endevinalla|enginy|m|Té ciutats sense cases, rius sense aigua i boscos sense arbres. Què és?|mapa;un mapa;el mapa|N'hem vist un durant tota la nit.|Es pot plegar.|Ajuda a no perdre's.
endevinalla|enginy|m|Té coll i no té cap, té mànegues i no té mans. Què és?|camisa;la camisa;una camisa;jersei;samarreta;camiseta|És una peça de roba.|Està a l'armari.|Sol tindre botons.
endevinalla|enginy|m|Vola sense ales i plora sense ulls. Què és?|núvol;el núvol;un núvol;els núvols|Quan plora, plou.|Mira cap amunt.|Pot ser blanc o gris.
endevinalla|enginy|m|Si el tens, vols compartir-lo; però si el compartixes, ja no el tens. Què és?|secret;un secret;el secret|Un secret compartit deixa de ser-ho.|Es diu a cau d'orella.|No li'l contes a ningú!
endevinalla|enginy|m|Si em dones menjar, visc; si em dones aigua, muic. Què sóc?|foc;el foc|El foc s'alimenta de llenya.|Crema.|N'hi ha molt al Mont del Destí.
endevinalla|enginy|m|Pot omplir tota una habitació sense ocupar gens d'espai. Què és?|llum;la llum|Només cal prémer un interruptor.|Entra per les finestres.|És el contrari de la foscor.
endevinalla|enginy|m|Ixen de nit sense que ningú les cride i se'n van de dia sense que ningú les furte. Què són?|estreles;les estreles;estrelles;estels;els estels|De dia hi són, però no les veiem.|Estan molt lluny.|Els Reis Mags en van seguir una.
endevinalla|enginy|m|Parla totes les llengües i sempre diu l'última paraula. Què és?|eco;l'eco;ressò|Repetix el que tu dius.|Viu a les muntanyes i a les coves.|Crida fort i et contestarà.
endevinalla|enginy|m|Pot fer la volta al món sense eixir mai del seu cantó. Què és?|segell;el segell;un segell|Va apegat al cantó del sobre.|Té a veure amb les cartes.|Abans es llepava.
endevinalla|enginy|m|Té corona i no és rei, té escates i no és peix. Què és?|pinya;la pinya;una pinya;ananàs;pinya tropical|Les fulles de dalt fan una corona.|És una fruita.|És dolça i groga per dins.
endevinalla|enginy|m|Com més en fas, més en deixes arrere. Què són?|passos;passes;petjades;els passos;les petjades|Quan camines, les deixes darrere.|Es fan amb els peus.|En l'arena es veuen molt bé.
endevinalla|enginy|m|Té llengua i no parla, però tot el poble l'escolta. Què és?|campana;la campana;una campana;les campanes|El batall de la campana és com una llengua.|Està en un lloc alt.|Sona a missa i a festa.
endevinalla|enginy|m|Riu si tu rius i plora si tu plores, però mai no diu res. Què és?|espill;l'espill;un espill;mirall|Reflectix la teua cara.|Està al bany.|Si es trenca, diuen que porta mala sort.
endevinalla|enginy|d|Pesa menys que una ploma, però ni el guerrer més fort pot aguantar-la més d'uns minuts. Què és?|respiració;la respiració;alé;l'alé;aire|Ningú pot estar sense respirar gaire estona.|L'has fet mentre llegies açò.|Els bussejadors la controlen molt bé.
endevinalla|enginy|d|Sempre puja i mai no baixa. Què és?|edat;l'edat;els anys;anys|Cada aniversari n'afegix un.|Tots en tenim.|Es celebra amb un pastís.
endevinalla|enginy|d|Dos pares i dos fills van a pescar. Cadascú pesca un peix i en total en porten només tres. Com pot ser?|avi;són avi, pare i fill;avi pare i fill;són tres;eren tres|Són tres persones: l'avi, el pare i el fill.|Compta bé les persones.|Un d'ells és pare i fill alhora.
endevinalla|enginy|d|Te la posen si et despistes, arriba per correu, no és cap regal i sempre l'has de pagar. Què és?|multa;la multa;una multa|El remitent sol ser l'Ajuntament o Trànsit.|Arriba per correu.|Té a veure amb el cotxe.
endevinalla|enginy|d|Quatre germans corren sempre l'un darrere de l'altre i mai no s'atrapen. Què són?|rodes;les rodes;rodes del cotxe;les rodes del cotxe;les estacions;estacions|Les rodes del cotxe (també valen les estacions de l'any).|Giren i giren.|Van sota un cotxe.
vf|vf|m|El Sol és una estrela.|V|És l'estrela més pròxima a la Terra.
vf|vf|m|Les aranyes són insectes.|F|Són aràcnids.
vf|vf|m|La Lluna té llum pròpia.|F|Reflectix la del Sol.
vf|vf|m|El tomàquet és una fruita des del punt de vista botànic.|V|
vf|vf|m|La Gran Muralla Xinesa es va construir en un sol any.|F|
vf|vf|m|Els dofins són peixos.|F|Són mamífers.
vf|vf|m|Un triangle té tres costats.|V|
vf|vf|m|L'aigua de la mar és salada.|V|
vf|vf|m|París és la capital d'Alemanya.|F|
vf|vf|m|Els pingüins són ocells.|V|
vf|vf|m|El febrer sempre té 28 dies.|F|
vf|vf|m|El Nil passa per Egipte.|V|
vf|vf|m|Mozart va compondre «Les quatre estacions».|F|
vf|vf|m|Una hora té 3.600 segons.|V|
vf|vf|m|El guepard és més ràpid que el cavall.|V|
vf|vf|m|Gimli és un elf.|F|
vf|vf|m|Legolas és un gran arquer.|V|
vf|vf|m|Els hòbbits són més alts que els humans.|F|
vf|vf|m|Gandalf és un mag.|V|
vf|vf|m|L'Anell Únic es va forjar a la Comarca.|F|
vf|vf|m|Tolkien era valencià.|F|
vf|vf|m|Aragorn es convertix en rei de Gondor.|V|
vf|vf|m|El diamant està fet de carboni.|V|
vf|vf|m|L'or és més lleuger que l'alumini.|F|
vf|vf|m|Austràlia està a l'hemisferi sud.|V|
vf|vf|m|El Titanic es va afonar en 1912.|V|
vf|vf|m|Les balenes ponen ous.|F|
vf|vf|m|El violí té quatre cordes.|V|
vf|vf|m|Cristòfol Colom va arribar a la Lluna.|F|
vf|vf|m|El xocolate es fa amb cacau.|V|
vf|vf|m|La capital de Portugal és Porto.|F|
vf|vf|m|Un polp té huit braços.|V|
vf|vf|m|Júpiter és el planeta més xicotet del sistema solar.|F|
vf|vf|m|La mel la fan les abelles.|V|
vf|vf|m|Els ratolins són rèptils.|F|
vf|vf|m|La torre Eiffel està a París.|V|
vf|vf|m|Shakespeare va escriure «Romeu i Julieta».|V|
vf|vf|m|El desert del Sàhara està a Àfrica.|V|
vf|vf|m|El número pi és exactament 3.|F|
vf|vf|m|El cos humà té dos pulmons.|V|
vf|vf|m|La capital del Japó és Tòquio.|V|
vf|vf|m|El tauró és un mamífer.|F|
vf|vf|m|Darth Vader és el pare de Luke Skywalker.|V|
vf|vf|m|Harry Potter porta ulleres.|V|
vf|vf|m|Pinotxo era de ferro.|F|
vf|vf|m|El Vesuvi és un volcà.|V|
vf|vf|m|La Terra dona una volta al Sol cada mes.|F|
vf|vf|m|Els ossos polars viuen a l'Antàrtida.|F|Viuen a l'Àrtic.
vf|vf|m|Un hexàgon té huit costats.|F|
vf|vf|m|La paella és originària de València.|V|
vf|vf|m|El bàsquet es juga amb set jugadors per equip a la pista.|F|
vf|vf|m|L'aigua bull a 100 °C al nivell de la mar.|V|
vf|vf|m|Els cocodrils són amfibis.|F|
vf|vf|m|Beethoven va compondre nou simfonies.|V|
vf|vf|m|El Brasil és el país més gran de Sud-amèrica.|V|
vf|vf|m|Islàndia està a Àsia.|F|
vf|vf|m|La girafa té el coll llarg.|V|
vf|vf|m|El ferro s'oxida.|V|
vf|vf|m|Un quilo de palla pesa menys que un quilo de ferro.|F|
vf|vf|m|Els Reis Mags arriben la nit del 5 al 6 de gener.|V|
vf|vf|m|Melcior, Gaspar i Frodo són els tres Reis Mags.|F|
vf|vf|m|El camell té ales.|F|
vf|vf|m|Un segle té cent anys.|V|
vf|vf|m|Xàtiva està a la comarca de la Costera.|V|
vf|vf|m|El Montgó és un riu.|F|És una muntanya, entre Dénia i Xàbia.
vf|vf|m|L'Albufera és una llacuna.|V|
vf|vf|m|El tennis es juga amb una pilota quadrada.|F|
vf|vf|m|La rata penada és un ocell.|F|
vf|vf|m|Leonardo da Vinci va pintar «La Gioconda».|V|
vf|vf|m|El Pacífic és un desert.|F|
vf|vf|m|La sang humana és roja.|V|
vf|vf|m|El mercuri és un metall.|V|
vf|vf|m|Un any té 52 setmanes i algun dia més.|V|
vf|vf|m|El riu Xúquer desemboca a Cullera.|V|
`;
export const TITOL_TIPUS = { trivial: 'Trivial', croniques: 'Cròniques', endevinalla: 'Endevinalles', especial: 'Mòria', final: 'Gran final', vf: 'Vertader o fals', musica: 'Música' };
export const CATEGORIES = { general: 'Cultura general', cinema: 'Cine', musica: 'Música', esports: 'Esports', historia: 'Història', ciencia: 'Ciència', tecnologia: 'Tecnologia', curiositats: 'Curiositats' };
export const DIF = { f: 'Fàcil', m: 'Mitjana', d: 'Difícil' };

const MUS = [
  ['oda', "Himne de l'alegria", 'Beethoven', 'f'], ['elisa', 'Per a Elisa', 'Beethoven', 'f'], ['cinquena', 'Cinquena simfonia', 'Beethoven', 'f'],
  ['nocturna', 'Petita serenata nocturna', 'Mozart', 'm'], ['primavera', 'La primavera', 'Vivaldi', 'm'], ['tell', 'Obertura de Guillem Tell', 'Rossini', 'm'],
  ['cancan', 'Cancan (Orfeu als inferns)', 'Offenbach', 'f'], ['cova', 'En la cova del rei de la muntanya', 'Grieg', 'd'], ['noces', 'Marxa nupcial de Lohengrin', 'Wagner', 'f'],
  ['jingle', 'Jingle Bells', 'James Lord Pierpont', 'f'], ['nit', 'Nit de pau', 'Franz Xaver Gruber', 'f'], ['aniversari', 'Aniversari feliç', 'Popular', 'f'],
  ['frere', 'Frère Jacques', 'Popular francesa', 'f'], ['danubi', 'El Danubi blau', 'Johann Strauss', 'm'], ['cignes', 'El llac dels cignes', 'Txaikovski', 'm'],
  ['toreador', 'Cançó del torero (Carmen)', 'Bizet', 'm'], ['valquiries', 'La cavalcada de les valquíries', 'Wagner', 'm'], ['pachelbel', 'Cànon en re', 'Pachelbel', 'd'],
  ['tocata', 'Tocata i fuga en re menor', 'Bach', 'm'], ['cucaracha', 'La cucaracha', 'Popular mexicana', 'f'], ['greensleeves', 'Greensleeves', 'Popular anglesa', 'd'],
  ['adeste', 'Adeste fideles', 'Nadala tradicional', 'm'], ['marsellesa', 'La Marsellesa', 'Rouget de Lisle', 'm'], ['brahms', 'Cançó de bressol', 'Brahms', 'm'],
];
const TEMPS = { trivial: { f: 20, m: 25, d: 30 }, croniques: { f: 20, m: 25, d: 30 }, especial: { d: 45 }, final: { m: 35, d: 35 }, endevinalla: { f: 60, m: 70, d: 80 } };

export function bancInicial() {
  const n = {};
  const banc = BRUT.trim().split('\n').map(l => {
    const [tipus, cat, dif, text, r, expl = '', p1, p2] = l.split('|');
    n[tipus] = (n[tipus] || 0) + 1;
    const q = { id: tipus[0] + tipus[1] + n[tipus], tipus, cat, dif, text, expl, temps: TEMPS[tipus]?.[dif] || 30, punts: 0 };
    const rs = r.split(';');
    if (tipus === 'vf') q.valor = r === 'V';
    else if (tipus === 'endevinalla') { q.correcta = rs[0]; q.acceptades = rs; q.pistes = [p1, p2]; }
    else { q.correcta = rs[0]; q.incorrectes = rs.slice(1); }
    return q;
  });
  MUS.forEach(([f, t, a, dif]) => banc.push({ id: 'mu-' + f, tipus: 'musica', cat: 'fragments', dif, text: 'Quina melodia és?', correcta: t, artista: a, fragment: `music/fragments/${f}.mp3`, expl: `${a}.`, temps: 30, punts: 0 }));
  return banc;
}
