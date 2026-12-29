// Fragments d'interfície compartits per les pantalles de la TV
import { recurs, esc } from '../utils/utils.js';
import { AVATARS, FACCIONS, OBJECTES } from '../data/mon.js';
export const color = j => FACCIONS.find(f => f.id === j.faccio)?.color || '#d9a94a';
export const retrat = (j, c = '') => `<div class="retrat ${c}" style="--c:${color(j)}"><img src="${recurs(`avatars/${j.avatar}.svg`)}" alt="${esc(AVATARS.find(a => a.id === j.avatar)?.nom)}" draggable="false"></div>`;
export const icona = (o, c = '') => `<img class="icona ${c}" src="${recurs(`icons/${o}.svg`)}" alt="${esc(OBJECTES[o]?.nom || '')}" draggable="false">`;
export const inventari = j => Object.entries(j.objectes).map(([o, n]) => `<span class="inv" title="${esc(OBJECTES[o].nom)}">${icona(o)}${n > 1 ? `<b>${n}</b>` : ''}</span>`).join('');
export const nomFaccio = j => FACCIONS.find(f => f.id === j.faccio)?.nom || '';
export const sols = (h, c = '') => `<div class="sols ${c}">${h}</div>`; // només visible si no hi ha presentador connectat
export const paraules = (t, d = 0) => t.split(' ').map((p, i) => `<span style="animation-delay:${(d + i * 0.045).toFixed(2)}s">${esc(p)}</span>`).join(' ');
