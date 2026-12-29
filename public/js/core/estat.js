// Model de dades de la partida i configuració per defecte
import { TERRITORIS, RONDES_M } from '../data/mon.js';
import { regalsInicials } from './regals.js';
import { FAMILIA } from '../data/familia.js';
import { CATEGORIES } from '../data/preguntes.js';
export const VERSIO = 1;
export const configInicial = () => ({
  punts: { f: 10, m: 20, d: 30, especial: 40, rapidesa: 10, habilitat: 50, penalEspecial: 10, penalPista: 25, negatiu: false },
  proves: TERRITORIS.map(t => ({ id: t.id, activa: true, rondes: t.rondes || 1, rondesM: RONDES_M[t.id] || 1, temps: 0 })),
  categories: Object.fromEntries(Object.keys(CATEGORIES).map(k => [k, true])),
  dificultat: 'mixta',
  comodins: { actius: true, inicial: 'lembas', maxUsos: 5, roboMax: 20, roboPct: 15, capAnduril: 50, consol: true },
  aposta: { maxPct: 100, minim: 30 },
  regals: regalsInicials(),
  audio: { musica: 0.5, efectes: 0.85, mut: false, pausada: false },
  places: 3, noms: FAMILIA.map(f => f.nom), musica: {}, // partides amb mòbils
  grafics: 'auto', reduides: false, autoCerimonia: true,
});
export const estatInicial = () => ({ v: VERSIO, id: Date.now().toString(36), fase: 'inici', jugadors: [], cfg: configInicial(), usades: [], usCat: {}, ruta: [], loc: 0, torn: 0, cua: [], fetes: {}, locPunts: {}, repte: null, k: 0, cofres: [], previa: null, congelat: null, apostes: {}, cer: null, mobils: null, ronda: null, pausa: false, capa: null, avis: null, fins: 0, historial: [], minijoc: Math.floor(Math.random() * 3) });
export const nouJugador = (id, nom, avatar, faccio, g) => ({ id, nom, avatar, faccio, g, nivell: 'normal', punts: 0, conquestes: [], objectes: {}, guanyats: 0, usos: 0, anellUsat: false, encerts: 0, intents: 0, temps: 0 });
