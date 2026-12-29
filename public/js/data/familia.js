// Textos personals de la partida: es poden editar lliurement
export const EDICIO = 'Reis 2027';
export const BENVINGUDA = ["Carla, Maria i Marcos, atents a l'espectacle,", 'que enguany no hi ha regals sense deixar empremta ni miracle:', "haureu d'entrar al joc i guanyar-vos el camí,", 'si voleu que els Reis Mags del 2027 us premien al fi!'];
export const FAMILIA = [
  { clau: 'carla', nom: 'Carla', vers: ['Carla, tria bé el teu rostre entre elfs, mags i guerrers,', "que el destí de la partida ja t'espera als senders:", 'una cara de llegenda, un escut o un bastó,', 'i demostra a la família qui mana en este racó!'] },
  { clau: 'maria', nom: 'Maria', vers: ['Maria, obri els ulls i tria el teu destí en el tauler,', 'un llinatge de llegenda que et faça brillar el poder:', 'entre elfes de la llum, cavalleres o encanteris,', "busca l'herència que et porte a la glòria dels Reis!"] },
  { clau: 'marcos', nom: 'Marcos', vers: ["Marcos, posa't en guàrdia i tria el teu campió,", "un rostre d'acer i glòria per a fer-te un lloc al món:", "entre nans de la pedra, genets o guardians d'honor,", "tria l'armadura que et duga a la nit de l'esplendor!"] },
];
export const versDe = j => FAMILIA.find(f => f.clau === j?.clau)?.vers;
