// Mapa i progrés de la ruta
import { terr, RONDES_M } from '../data/mon.js';
/** Recorreguts preparats: complet (9 etapes) i exprés (6 etapes, un torn cada una) */
export const EXPRES = ['comarca', 'rivendell', 'lothlorien', 'rohan', 'mordor', 'desti'];
export const provesDe = (S, mode) => S.cfg.proves.map(p => ({ ...p, activa: mode === 'complet' || EXPRES.includes(p.id), rondes: mode === 'complet' && p.id === 'rivendell' ? 2 : 1 }));
export const ruta = S => S.cfg.proves.filter(p => p.activa).map(p => p.id);
export const actual = S => terr(S.ruta[S.loc]);
export const cfgProva = (S, id) => S.cfg.proves.find(p => p.id === id);
/** Rondes de cada prova quan es juga amb mòbils */
export const rondesM = (S, id) => id === 'desti' ? 1 : cfgProva(S, id)?.rondesM || RONDES_M[id] || 1;
/** 'completada' | 'disponible' | 'bloquejada' | 'saltada' */
export const estatLloc = (S, id) => S.fetes[id] === 'saltada' ? 'saltada' : S.fetes[id] ? 'completada' : S.ruta[S.loc] === id ? 'disponible' : 'bloquejada';
/** Estimació de durada, en minuts */
export const minuts = S => { if (S.mobils || S.remot) return Math.round((300 + ruta(S).reduce((a, id) => a + 60 + rondesM(S, id) * 48, 0)) / 60); const n = Math.max(2, S.jugadors.length); let s = 240 + n * 12; for (const id of ruta(S)) s += 70 + n * (id === 'desti' ? 70 : cfgProva(S, id).rondes * (id === 'mordor' ? 65 : 50)); return Math.round(s / 60); };
