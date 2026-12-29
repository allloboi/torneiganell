// Punt d'entrada: #presentador obri el panell; en un altre cas, la vista TV
import { Canal } from './core/comunicacio.js';
window.__TORNEIG__ = true;
if (location.hash === '#nou-pin') { try { localStorage.removeItem('torneig-anell.pin'); } catch { /* res */ } history.replaceState(null, '', location.pathname + location.search); }
const pres = location.hash === '#presentador'; const canal = new Canal(pres ? 'presentador' : 'tv');
if (pres) import('./components/presentador.js').then(m => m.engegaPresentador(canal)); else import('./tv.js').then(m => m.engegaTV(canal));
addEventListener('hashchange', () => location.reload());
