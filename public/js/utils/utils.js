// Utilitats generals sense dependències
export const $ = (s, e = document) => e.querySelector(s);
export const $$ = (s, e = document) => [...e.querySelectorAll(s)];
export const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
export const nou = html => { const t = document.createElement('template'); t.innerHTML = html.trim(); return t.content.firstElementChild; };
export const uid = () => Math.random().toString(36).slice(2, 9);
export const lim = (v, a, b) => Math.min(b, Math.max(a, v));
export const atzar = n => Math.floor(Math.random() * n);
export const tria = a => a[atzar(a.length)];
export const barreja = a => { a = [...a]; for (let i = a.length - 1; i > 0; i--) { const j = atzar(i + 1);[a[i], a[j]] = [a[j], a[i]]; } return a; };
export const clona = o => JSON.parse(JSON.stringify(o));
export const espera = ms => new Promise(r => setTimeout(r, ms));
export const num = n => String(Math.round(n));
export const norma = s => String(s).toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/[^a-z0-9ñ ]/g, ' ').replace(/^\s*(el|la|els|les|un|una|uns|unes|l)\s+/, '').replace(/\s+/g, ' ').trim();
// Recursos: en la versió d'un sol fitxer es llegixen des de window.__RECURSOS__
export const recurs = p => (window.__RECURSOS__ && window.__RECURSOS__[p]) || 'assets/' + p;
/** Assigna un valor a una ruta «a.b.c» dins d'un objecte */
export const posa = (o, cami, v) => { const k = cami.split('.'); const u = k.pop(); let x = o; for (const q of k) x = x[q] ??= {}; x[u] = v; };
export const llig = (o, cami) => cami.split('.').reduce((x, k) => x?.[k], o);
export function descarrega(nom, text) { const a = document.createElement('a'); a.href = URL.createObjectURL(new Blob([text], { type: 'application/json' })); a.download = nom; a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 4000); }
/** Comptador animat de números */
export function compta(el, de, a, ms = 1100, cada) {
  if (!el) return; const t0 = performance.now(); let ult = null;
  const f = t => { const k = lim((t - t0) / ms, 0, 1), v = Math.round(de + (a - de) * (1 - (1 - k) ** 3)); if (v !== ult) { el.textContent = v; ult = v; cada?.(v); } if (k < 1 && el.isConnected) requestAnimationFrame(f); else el.textContent = Math.round(a); };
  requestAnimationFrame(f);
}
