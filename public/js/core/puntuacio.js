// Càlcul de punts i classificació
export const ordena = js => [...js].sort((a, b) => b.punts - a.punts || b.conquestes.length - a.conquestes.length || b.encerts - a.encerts || a.temps - b.temps);
/** Classificació amb posicions. Desempat: territoris, encerts i, finalment, menys temps. */
export const classificacio = S => ordena(S.jugadors).map((j, i) => ({ id: j.id, pos: i + 1, punts: j.punts }));
export const basePunts = (S, joc, dif) => joc === 'especial' ? S.cfg.punts.especial : S.cfg.punts[dif];
export const bonusRapidesa = (S, r, rest) => Math.round(S.cfg.punts.rapidesa * Math.max(0, Math.min(1, rest / (r.temps * 1000))));
/** Aplica una variació respectant el mínim de zero. Torna la variació real. */
export function aplica(S, j, delta) {
  const ab = j.punts; let n = ab + Math.round(delta);
  if (!S.cfg.punts.negatiu) n = Math.max(Math.min(0, ab), n, 0);
  j.punts = n; return n - ab;
}
/** El que es pot vore en la TV: durant la final queda congelat */
export const visible = S => S.congelat || classificacio(S);
