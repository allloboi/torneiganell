// Dades fixes del món: avatars, faccions, territoris, objectes i títols
export const AVATARS = [
  ['elfa', 'Elfa', 'f'], ['elf', 'Elf', 'm'], ['nan', 'Nan', 'm'], ['nana', 'Nana', 'f'], ['hobbit', 'Hòbbit', 'm'], ['hobbita', 'Hòbbita', 'f'], ['mag', 'Mag', 'm'],
  ['maga', 'Maga', 'f'], ['guardia', 'Guardià de Gondor', 'm'], ['guardiana', 'Guardiana de Gondor', 'f'], ['genet', 'Genet de Rohan', 'm'], ['amazona', 'Amazona de Rohan', 'f'], ['explorador', 'Explorador', 'm'], ['exploradora', 'Exploradora', 'f'],
  ['guerrer', 'Guerrer', 'm'], ['guerrera', 'Guerrera', 'f'], ['drac', 'Drac', 'm'], ['arbre', 'Esperit del bosc', 'm'], ['trol', 'Trol', 'm'], ['aguila', 'Àguila', 'f'], ['llop', 'Llop', 'm'],
].map(([id, nom, g]) => ({ id, nom, g }));
export const FACCIONS = [
  ['comarca', 'La Comarca', '#8fbf4a'], ['rivendell', 'Rivendell', '#6fb7c9'], ['erebor', 'Erebor', '#d9803a'], ['lorien', 'Lothlórien', '#f0c84e'],
  ['rohan', 'Rohan', '#4fae6a'], ['gondor', 'Gondor', '#c9d6e6'], ['istari', 'Orde dels Mags', '#a58be8'], ['nord', 'Muntaners del Nord', '#c9566a'],
].map(([id, nom, color]) => ({ id, nom, color }));
// x,y: posició al mapa (1920×1080). dif: patró de dificultat per ronda
export const TERRITORIS = [
  { id: 'comarca', nom: 'La Comarca', x: 285, y: 335, escena: 'comarca', prova: 'Les Cròniques de la Terra Mitjana', joc: 'quiz', font: 'croniques', dif: ['f', 'm', 'm'], musica: 'comarca', ambient: 'bosc', color: '#a9d15e', part: 'fulles', trans: 'mapa', objecte: 'lembas',
    text: "Tot comença entre camps verds, portes redones i massa desdejunis. Un vell mag ha tocat a la porta i no ve a prendre la infusió.",
    regles: ['Preguntes de cine, llibres, personatges i cultura popular.', 'Quatre respostes i només una és bona.', 'Com més ràpid respongues, més bonus.'] },
  { id: 'rivendell', nom: 'Rivendell', x: 640, y: 250, escena: 'rivendell', prova: "El Consell d'Elrond", joc: 'quiz', font: 'trivial', dif: ['m', 'd', 'f'], rondes: 2, musica: 'proves', ambient: 'aigua', color: '#ffc46b', part: 'fulles', trans: 'llum', objecte: 'anduril',
    text: 'Entre cascades i arcs blancs, el Consell es reunix. Ací no guanya qui crida més fort, sinó qui més sap. (Excepte els nans, que criden igualment.)',
    regles: ['Trivial de huit categories: cultura general, cine, música, esports, història, ciència, tecnologia i curiositats.', 'La dificultat i la rapidesa decidixen els punts.'] },
  { id: 'moria', nom: 'Les Mines de Mòria', x: 815, y: 470, escena: 'moria', prova: 'La Prova de Mòria', joc: 'quiz', font: 'especial', dif: ['d'], musica: 'tensio', ambient: 'cova', color: '#7fb4ff', part: 'pols', trans: 'porta', objecte: 'anell', perill: true,
    text: 'La porta de pedra es tanca darrere vostre. Tambors en la fondària. Penseu ràpid i, sobretot, no tireu cap galleda al pou.',
    regles: ['Lògica, càlcul i preguntes molt difícils: fins a 50 punts.', "Alerta: ací fallar resta punts. La Fulla de Lórien t'en protegix."] },
  { id: 'lothlorien', nom: 'Lothlórien', x: 1010, y: 545, escena: 'lothlorien', prova: 'El Cant dels Elfs', joc: 'musica', font: 'musica', dif: ['f', 'm', 'm'], musica: 'elfs', ambient: 'bosc', color: '#ffd870', part: 'espurnes', trans: 'fulles', objecte: 'fulla',
    text: "El bosc daurat canta quan cau la nit. Els elfs diuen que qui reconeix una melodia mai no es perd del tot.",
    regles: ['Escolta un fragment de pocs segons i digues quina melodia és.', 'El pots tornar a escoltar, però el rellotge no para.'] },
  { id: 'rohan', nom: 'Rohan', x: 905, y: 775, escena: 'rohan', prova: 'La Senda del Guerrer', joc: 'habilitat', dif: ['m'], musica: 'rohan', ambient: 'vent', color: '#ffd27a', part: 'pols', trans: 'llum', objecte: 'llum',
    text: "El vent pentina l'herba i les banderes. En les terres dels genets no compta el que saps: compta el pols, l'ull i el coratge.",
    regles: ["Una prova d'habilitat amb el teclat o el ratolí.", 'Fins a 50 punts segons la teua destresa.'] },
  { id: 'gondor', nom: 'Gondor', x: 1165, y: 890, escena: 'gondor', prova: 'Les Runes de Gandalf', joc: 'memoria', dif: ['m'], musica: 'gondor', ambient: 'aigua', color: '#ffb48a', part: 'espurnes', trans: 'mapa', objecte: 'palantir',
    text: "En els arxius de la ciutat del riu, unes runes s'encenen i s'apaguen. Gandalf recorda l'orde. I tu?",
    regles: ['Una prova de memòria i observació.', 'Ningú més pot ajudar-te: qui xiule la resposta, sense torró.'] },
  { id: 'minas', nom: 'Minas Tirith', x: 1390, y: 760, escena: 'minas', prova: 'El Setge de la Ciutat Blanca', joc: 'rapid', font: 'vf', dif: ['m'], musica: 'setge', ambient: 'vent', color: '#dfe9f5', part: 'espurnes', trans: 'llum', objecte: 'anduril',
    text: "Les trompetes sonen en la torre més alta. L'enemic arriba en onades i cada resposta és una fletxa: no hi ha temps per a dubtar.",
    regles: ['45 segons per a dir si cada frase és vertadera o falsa.', '+5 per encert, −3 per error. Màxim, 50 punts.'] },
  { id: 'mordor', nom: 'Mordor', x: 1590, y: 575, escena: 'mordor', prova: 'Els Enigmes de Gòl·lum', joc: 'endevinalla', font: 'endevinalla', dif: ['f', 'm', 'd'], musica: 'mordor', ambient: 'foc', color: '#ff7a3a', part: 'cendra', trans: 'foc', objecte: 'fulla',
    text: "Entre roques negres, una veu xiuxiueja: «Si l'encerta, passa. Si no l'encerta… ens el mengem, tresor meu». Segurament fa broma.",
    regles: ['Resol un enigma i digues la resposta en veu alta.', 'Pots demanar fins a dos pistes, però cada una resta el 25 % dels punts.'] },
  { id: 'desti', nom: 'Mont del Destí', x: 1665, y: 835, escena: 'desti', prova: 'La Gran Final', joc: 'quiz', font: 'final', dif: ['d'], musica: 'desti', ambient: 'foc', color: '#ffb03a', part: 'cendra', trans: 'foc', final: true, objecte: 'corona',
    text: "Ja no queda camí. Només foc, un pont de roca i una decisió: quant estàs disposat a perdre per a guanyar-ho tot?",
    regles: ['Cada jugador aposta en secret abans de vore la pregunta.', 'Si encerta, guanya els punts apostats. Si falla, els perd.', 'Des d\'ara la classificació queda oculta fins a la cerimònia.'] },
];
/** Nom amb article minúscul, i amb la preposició «a» */
export const nomBaix = t => t.nom.replace(/^L(a|es) /, 'l$1 ').replace(/^Mont/, 'el Mont');
export const aLloc = t => nomBaix(t).replace(/^el /, '').replace(/^/, t.id === 'desti' ? 'al ' : 'a ');
/** Rondes per etapa quan tots responen alhora des del mòbil */
export const RONDES_M = { comarca: 3, rivendell: 4, moria: 2, lothlorien: 3, rohan: 2, gondor: 2, minas: 1, mordor: 3, desti: 1 };
export const terr = id => TERRITORIS.find(t => t.id === id);
// quan: 'abans' (en començar el torn), 'durant' (amb el rellotge en marxa), 'fallada' (després de fallar), 'auto'
export const OBJECTES = {
  anell: { nom: "L'Anell Únic", quan: 'abans', llegendari: true, curt: 'Roba punts a un rival', text: 'Fa invisible qui el porta: roba punts a un rival. Només es pot usar una vegada en tota la partida.' },
  anduril: { nom: 'Andúril', quan: 'abans', curt: 'Doble puntuació', text: 'Dobla els punts que guanyes en este torn.' },
  palantir: { nom: 'Palantir', quan: 'abans', curt: 'Pista abans de respondre', text: 'Mostra una pista abans que el rellotge es pose en marxa.' },
  llum: { nom: "Llum d'Eärendil", quan: 'durant', curt: 'Pista durant la prova', text: 'Il·lumina el camí: elimina dos respostes dolentes o dona una pista gratis.' },
  lembas: { nom: 'Pa de lembas', quan: 'fallada', curt: 'Una segona oportunitat', text: 'Anul·la una resposta fallada i en permet una altra, a meitat de punts.' },
  fulla: { nom: 'Fulla de Lórien', quan: 'auto', curt: 'Protecció automàtica', text: "S'usa sola: para una penalització, un robatori o la meitat d'una aposta perduda." },
  corona: { nom: 'La Corona', quan: 'mai', curt: 'El títol final', text: 'Per a qui guanye el torneig.' },
};
export const TITOLS = [['SENYOR DELS ANELLS', 'SENYORA DELS ANELLS'], ['GUARDIÀ DE GONDOR', 'GUARDIANA DE GONDOR'], ['CAMPIÓ DE ROHAN', 'CAMPIONA DE ROHAN'],
  ['AMIC DELS ELFS', 'AMIGA DELS ELFS'], ['MESTRE DEL SEGON DESDEJUNI', 'MESTRA DEL SEGON DESDEJUNI'], ['PORTADOR DEL LEMBAS', 'PORTADORA DEL LEMBAS'], ['VIGILANT DEL PONT DE MÒRIA', 'VIGILANT DEL PONT DE MÒRIA'], ['CAMINANT DE LES TERRES SALVATGES', 'CAMINANT DE LES TERRES SALVATGES'], ['DOMADOR DE PÒNIS', 'DOMADORA DE PÒNIS'], ['HEROI DE LA RERAGUARDA', 'HEROÏNA DE LA RERAGUARDA']];
export const titol = (pos, g) => TITOLS[Math.min(pos, TITOLS.length - 1)][g === 'f' ? 1 : 0];
/** Moments musicals: [clau, nom, peça original que sona si no se'n carrega cap */
export const MOMENTS = [['inici', 'Portada i configuració', 'comarca'], ['presentacio', 'Presentació dels jugadors', 'inici'], ['mapa', 'Mapa i classificació', 'mapa'], ...TERRITORIS.map(t => [t.id, t.nom, t.musica]), ['suspens', 'Cerimònia', 'suspens'], ['triomf', 'Guanyador', 'triomf']];
