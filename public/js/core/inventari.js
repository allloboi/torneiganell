// Inventari i objectes màgics
import { OBJECTES } from '../data/mon.js';
import { aplica } from './puntuacio.js';
export const te = (j, o) => (j.objectes[o] || 0) > 0;
export const dona = (j, o, n = 1) => { j.objectes[o] = Math.max(0, (j.objectes[o] || 0) + n); if (!j.objectes[o]) delete j.objectes[o]; if (n > 0) j.guanyats += n; };
export const gasta = (j, o) => { dona(j, o, -1); if (OBJECTES[o].quan !== 'auto') j.usos++; };
/** Es pot usar este objecte ara mateix? */
export function pot(S, o) {
  const r = S.repte, j = S.jugadors.find(x => x.id === r?.jugador); if (!S.cfg.comodins.actius || !j || !te(j, o) || S.pausa) return false;
  if (j.usos >= S.cfg.comodins.maxUsos) return false;
  const q = OBJECTES[o].quan;
  if (q === 'abans') return S.fase === 'torn' && !r.usat && !(r.final && o !== 'palantir') && !(o === 'anell' && (j.anellUsat || S.jugadors.length < 2));
  if (q === 'durant') return S.fase === 'joc' && r.estat === 'actiu' && !r.usat && !r.final && r.joc !== 'habilitat';
  if (q === 'fallada') return S.fase === 'joc' && r.estat === 'revelat' && !r.res.encert && !r.final && !r.segona;
  return false;
}
/** Robatori de l'Anell: limitat per punts i per percentatge; la fulla de la víctima el para */
export function roba(S, lladre, victima) {
  const c = S.cfg.comodins;
  if (te(victima, 'fulla')) { gasta(victima, 'fulla'); return { parat: true, punts: 0 }; }
  const m = Math.min(c.roboMax, Math.floor(Math.max(0, victima.punts) * c.roboPct / 100));
  const p = -aplica(S, victima, -m); aplica(S, lladre, p); return { parat: false, punts: p };
}
