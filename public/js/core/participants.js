// Gestió de participants
import { AVATARS, FACCIONS } from '../data/mon.js';
import { nouJugador } from './estat.js';
import { FAMILIA } from '../data/familia.js';
import { uid } from '../utils/utils.js';
export const MAX_JUGADORS = 5;
export function afig(S, d = {}) {
  if (S.jugadors.length >= MAX_JUGADORS) return null;
  const usats = S.jugadors.map(j => j.avatar), a = AVATARS.find(x => x.id === d.avatar) || AVATARS.find(x => !usats.includes(x.id)) || AVATARS[0];
  const fus = S.jugadors.map(j => j.faccio), f = d.faccio || (FACCIONS.find(x => !fus.includes(x.id)) || FACCIONS[S.jugadors.length % FACCIONS.length]).id;
  const j = nouJugador(uid(), (d.nom || '').trim().slice(0, 16) || `Jugador ${S.jugadors.length + 1}`, a.id, f, d.g || a.g);
  if (d.nivell) j.nivell = d.nivell;
  S.jugadors.push(j); return j;
}
/** Característiques que cada participant ha de triar. `pend` guarda les que encara li falten. */
export const TRIABLES = ['avatar', 'faccio', 'g', 'nivell'];
export const VALIDS = { avatar: AVATARS.map(a => a.id), faccio: FACCIONS.map(f => f.id), g: ['m', 'f'], nivell: ['normal', 'menut'] };
export const pendent = j => (j.pend || []).length > 0;
export function edita(S, id, d) {
  const j = S.jugadors.find(x => x.id === id); if (!j) return;
  if (d.nom !== undefined) j.nom = String(d.nom).slice(0, 16) || j.nom;
  if (d.avatar) { j.avatar = d.avatar; if (!j.pend) j.g = AVATARS.find(a => a.id === d.avatar)?.g || j.g; }
  for (const k of ['faccio', 'g', 'nivell']) if (d[k]) j[k] = d[k];
  if (j.pend) j.pend = j.pend.filter(k => !d[k]);
}
/** Participant nou: només té nom, la resta l'ha de triar */
export function afigPendent(S, d) { const j = afig(S, d); if (j) j.pend = [...TRIABLES]; return j; }
/** De la família només venen posats els noms */
export function posaFamilia(S, noms = FAMILIA.map(f => f.nom)) { noms.map(n => String(n || '').trim()).filter((n, i, l) => n && l.indexOf(n) === i).forEach(nom => { const j = afigPendent(S, { nom }), f = FAMILIA.find(x => x.nom.toLowerCase() === nom.toLowerCase()); if (j && f) j.clau = f.clau; }); }
/** Si es comença sense haver triat avatar, se'n dona un de lliure */
export function completa(S) { S.jugadors.forEach(j => { if (j.pend?.includes('avatar') && S.jugadors.some(x => x !== j && !x.pend?.includes('avatar') && x.avatar === j.avatar)) j.avatar = AVATARS.find(a => !S.jugadors.some(x => x.avatar === a.id))?.id || j.avatar; if (j.pend) j.pend = []; }); }
export const DEMO = [['Aina', 'elfa', 'rivendell'], ['Pau', 'nan', 'erebor'], ['Mar', 'guerrera', 'nord'], ['Vicent', 'mag', 'istari'], ['Carme', 'hobbita', 'comarca']];
