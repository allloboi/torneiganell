// Costat TV: obri la sala, rep els mòbils i envia a cada u la seua vista
import { Xarxa, aleatori, codiSala, pantallaEncesa } from './xarxa.js';
/** Hi ha servidor? (només quan el joc està publicat amb el Worker) */
export const hiHaServidor = async () => { if (!location.protocol.startsWith('http')) return false; try { const r = await fetch('/api/salut', { cache: 'no-store' }); return r.ok && /json/.test(r.headers.get('content-type') || '') && (await r.json()).joc === 'torneig-anell'; } catch { return false; } };
export const adreca = S => `${location.origin}/jugador?s=${S.mobils.codi}`;
export class SalaTV {
  constructor(motor, enEstat) { this.m = motor; this.enEstat = enEstat; this.ult = new Map(); this.presents = new Set(); this.estat = 'fora'; }
  crea() { this.m.fes('obreSala', { codi: codiSala(), clau: aleatori(24) }); pantallaEncesa(); }
  /** Es crida després de cada canvi del motor */
  sincronitza() {
    const M = this.m.S.mobils; if (!M) { if (this.x) { for (const t of this.presents) this.x.envia({ a: t, t: 'vista', d: { p: 'tancada' } }); const x = this.x; setTimeout(() => x.para(), 400); this.x = null; this.k = null; this.presents.clear(); this.ult.clear(); } return; }
    if (this.k !== M.codi + M.clau) { this.x?.para(); this.k = M.codi + M.clau; this.presents.clear(); this.ult.clear(); this.x = new Xarxa(M.codi, 'tv', M.clau, (t, d, de) => this.rep(t, d, de)); pantallaEncesa(); }
    for (const t of this.presents) this.envia(t);
  }
  envia(tok, forca) { const v = this.m.vistaDe(tok), { queda, ...z } = v, k = JSON.stringify(z); if (!forca && this.ult.get(tok) === k) return; this.ult.set(tok, k); this.x?.envia({ a: tok, t: 'vista', d: v }); }
  canviEstat(e) {
    if (this.estat === e) return; this.estat = e; const S = this.m.S;
    // Si la tele perd la connexió a mitja pregunta, el rellotge espera
    if (e === 'fora' && S.fase === 'ronda' && S.ronda?.estat === 'actiu' && !S.pausa) { this.espera = true; this.m.fes('pausa', { on: true }); }
    if (e === 'dins' && this.espera) { this.espera = false; if (S.pausa) this.m.fes('pausa', { on: false }); }
    this.enEstat(e);
  }
  rep(t, d, de) {
    if (t === 'obert') this.canviEstat('dins'); if (t === 'tancat') this.canviEstat('fora');
    if (t === 'substituit') { this.canviEstat('substituit'); return; }
    if (t === 'error') { if (d === 'ocupada' && this.m.S.fase === 'sala' && !Object.keys(this.m.S.mobils.tok).length) { this.x = null; this.crea(); } else this.canviEstat('error'); return; }
    if (t === 'presents') { this.presents = new Set(d); this.ult.clear(); this.m.fes('presencia', { tots: d }); this.sincronitza(); }
    if (t === 'entra') { this.presents.add(de); this.ult.delete(de); this.m.fes('presencia', { tok: de, on: true }); this.envia(de, true); }
    if (t === 'ix') { this.presents.delete(de); this.m.fes('presencia', { tok: de, on: false }); }
    if (t === 'msg') { if (d?.t === 'vista') return this.envia(de, true); this.m.fes('mobil', { tok: de, m: d }); }
  }
}
