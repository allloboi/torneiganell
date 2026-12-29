// Regals de Reis: què guanya cada posició i en quina estança de casa està amagat
export const LLOCS = ['Cuina', 'Menjador', 'Banys', 'Aseo', 'Despatx', 'Habitació del iaio', 'Habitació de la iaia', 'Habitació del fons'];
export const REIS = ['Regal de Melxor', 'Regal de Gaspar', 'Regal de Baltasar'];
export const regalsInicials = () => ({ noms: Array.from({ length: 12 }, (_, i) => REIS[i] || 'Regal sorpresa'), llocs: Array.from({ length: 12 }, (_, i) => LLOCS[i] || '') });
/** Regal i ubicació d'una posició (1 = primer) */
export const regal = (S, pos) => ({ nom: S.cfg.regals.noms[pos - 1] || 'Regal', lloc: S.cfg.regals.llocs[pos - 1] || '' });
