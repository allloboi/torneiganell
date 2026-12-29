// Punt d'entrada: vista TV, #presentador (panell local) o l'Admin (/admin)
import { Canal } from './core/comunicacio.js';
import { hiHaServidor } from './mobils/sala.js';
window.__TORNEIG__ = true;
if (location.hash === '#nou-pin') { try { localStorage.removeItem('torneig-anell.pin'); } catch { /* res */ } history.replaceState(null, '', location.pathname + location.search); }
const pres = location.hash === '#presentador', admin = !!window.__ADMIN__;
const mobil = matchMedia('(pointer:coarse)').matches && Math.min(screen.width, screen.height) < 600 && !/[?&]tele\b/.test(location.search);
(async () => {
  if (admin) return (await import('./admin.js')).engegaAdmin();
  // Publicat: els mòbils són només per a participants, i el panell és l'Admin. (?tele força la pantalla de la tele en un mòbil.)
  if ((mobil || pres) && await hiHaServidor()) { location.replace(pres ? '/admin' : '/jugador' + location.search); return; }
  const canal = new Canal(pres ? 'presentador' : 'tv');
  if (pres) (await import('./components/presentador.js')).engegaPresentador(canal); else (await import('./tv.js')).engegaTV(canal);
})();
addEventListener('hashchange', () => { if (!admin) location.reload(); });
