// El setge: vertader o fals contrarrellotge
import { atzar, esc, $ } from '../utils/utils.js';
const seg = m => { if (m.llista) return m.llista.length > 1 ? m.llista.shift() : m.llista[0]; const q = m.pregunta('vf', 'm'); if (q) return { t: q.text, v: q.valor }; const S = m.S; let t, v, k = 0; do { const a = 3 + atzar(18), b = 3 + atzar(12), e = atzar(2) ? 0 : (atzar(2) ? 1 : -1) * (1 + atzar(4)); v = !e; t = `${a} × ${b} = ${a * b + e}`; } while (S.usades.includes('v:' + t) && k++ < 500); S.usades.push('v:' + t); return { t, v }; };
const pl = (n, t) => `${n} ${t}${n === 1 ? '' : 's'}`;
/** Llista de frases per a jugar en el mòbil */
export const frases = (m, n) => Array.from({ length: n }, () => seg(m));
export const rapid = {
  crea(m, r) { r.temps = 45; r.act = null; r.i = 0; r.bons = 0; r.mals = 0; r.ult = null; },
  comenca(m, r) { r.act = seg(m); },
  accio(m, r, { val }) { if (typeof val !== 'boolean') return false; const ok = val === r.act.v; r[ok ? 'bons' : 'mals']++; r.ult = { ok, t: r.act.t, v: r.act.v }; r.i++; r.act = seg(m); if (r.bons * 5 - r.mals * 3 >= 50) this.fiTemps(m, r); },
  fiTemps(m, r) { const p = Math.max(0, Math.min(50, r.bons * 5 - r.mals * 3)); m.tanca(r, { encert: p >= 15, base: p, parts: [[pl(r.bons, 'encert'), r.bons * 5], [pl(r.mals, 'error'), -r.mals * 3]] }); },
  pista(m, r, mode) { if (mode === 'pagada') return false; if (mode === 'llum') r.fi += 10000; else { r.temps += 10; r.queda = r.temps * 1000; } },
  vista(el, S, r, api) {
    el.innerHTML = `<div class="marc-vf"><div class="compt"><b class="bons">0</b><span>encerts</span></div><div class="frase"><h2></h2></div><div class="compt mal"><b class="mals">0</b><span>errors</span></div></div><div class="vf"><button class="opcio f"><b>←</b><span>Fals</span></button><button class="opcio v"><b>→</b><span>Vertader</span></button></div><p class="ult"></p>`;
    $('.f', el).onclick = () => api.fes('joc', { val: false }); $('.v', el).onclick = () => api.fes('joc', { val: true }); let n = -1;
    return { update(S, r) { if (r.i !== n && r.act) { const h = $('.frase h2', el), fr = $('.frase', el); if (n >= 0 && r.ult) { fr.classList.remove('si', 'no'); void fr.offsetWidth; fr.classList.add(r.ult.ok ? 'si' : 'no'); api.so(r.ult.ok ? 'nota' + Math.min(5, r.bons % 6) : 'clic'); $('.ult', el).textContent = r.ult.ok ? '' : `«${r.ult.t}» era ${r.ult.v ? 'vertader' : 'fals'}.`; } n = r.i; h.textContent = r.act.t; h.animate([{ transform: 'translateX(120px) rotate(1deg)', opacity: 0 }, { transform: 'none', opacity: 1 }], { duration: 220, easing: 'cubic-bezier(.2,.9,.3,1)' }); } $('.bons', el).textContent = r.bons; $('.mals', el).textContent = r.mals; el.classList.toggle('revelat', r.estat === 'revelat'); }, tecla(k) { if (k === 'arrowleft' || k === 'f') api.fes('joc', { val: false }); if (k === 'arrowright' || k === 'v') api.fes('joc', { val: true }); } };
  },
  mirall: r => `<p class="m-q">${r.act ? esc(r.act.t) : ''}</p><p class="m-expl">És ${r.act?.v ? '<b>vertader</b>' : '<b>fals</b>'} · ${r.bons} encerts, ${r.mals} errors</p><div class="m-ops"><button data-joc='{"val":false}'>Fals</button><button data-joc='{"val":true}'>Vertader</button></div>`,
  explica: r => ({ titol: `${pl(r.bons, 'encert')} i ${pl(r.mals, 'error')}`, text: r.bons * 5 - r.mals * 3 >= 50 ? 'Ha arribat al màxim!' : '' }),
};
