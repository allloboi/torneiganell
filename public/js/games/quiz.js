// Trivial, Cròniques, Mòria i Gran Final: quatre respostes
import { barreja, esc, $$ } from '../utils/utils.js';
import { CATEGORIES, DIF } from '../data/preguntes.js';
export const LL = ['A', 'B', 'C', 'D'];
export const quiz = {
  crea(m, r) {
    let q = null; if (r.font === 'especial' && Math.random() < 0.3) q = m.calcul(r.dif === 'f' ? 'f' : 'd');
    if (r.font === 'especial' && r.dif === 'f') q = m.calcul('f'); // els menuts tenen un càlcul assequible
    if (r.final && r.dif === 'f') q = m.pregunta('trivial', 'm');
    q ||= m.pregunta(r.font, r.dif) || m.calcul(r.dif); this.posa(r, q);
  },
  posa(r, q) { r.q = q; r.temps = q.temps; r.ops = barreja([q.correcta, ...q.incorrectes]); r.bona = r.ops.indexOf(q.correcta); r.fora = []; r.triada = null; },
  accio(m, r, { op }) { if (!(op >= 0 && op < r.ops.length) || r.fora.includes(op)) return false; r.triada = op; m.bloqueja(r, r.final ? 3200 : 1500); },
  revela(m, r) { const ok = r.triada === r.bona, { b, x } = m.puntsQuiz(r, r.q); m.tanca(r, { encert: ok, base: ok ? b + x : 0, penal: r.perill ? m.S.cfg.punts.penalEspecial : 0, parts: ok ? [['Resposta', b], ['Rapidesa', x]] : [] }); },
  fiTemps(m, r) { r.triada = null; r.esgotat = true; m.tanca(r, { encert: false, penal: r.perill ? m.S.cfg.punts.penalEspecial : 0 }); },
  pista(m, r, mode) { if (mode === 'pagada') return false; const mal = barreja([0, 1, 2, 3].filter(i => i !== r.bona && !r.fora.includes(i))); r.fora.push(...mal.slice(0, 2)); },
  etiqueta: r => r.joc === 'musica' ? 'Escolta i reconeix' : r.final ? 'Pregunta definitiva' : r.font === 'especial' ? (r.q.cat === 'calcul' ? 'Càlcul mental' : 'Desafiament especial') : r.font === 'croniques' ? 'Cròniques' : CATEGORIES[r.q.cat] || 'Trivial',
  vista(el, S, r, api) {
    el.innerHTML = `<div class="pregunta entra"><div class="etq"><span>${esc(quiz.etiqueta(r))}</span><i class="dif-${r.difPunts}">${DIF[r.difPunts]}</i></div><h2 class="${r.q.text.length > 120 ? 'llarga' : ''}">${esc(r.q.text)}</h2></div>
      <div class="opcions">${r.ops.map((o, i) => `<button class="opcio" data-i="${i}" style="--i:${i}"><b>${LL[i]}</b><span>${esc(o)}</span></button>`).join('')}</div>`;
    $$('.opcio', el).forEach(b => b.onclick = () => api.fes('joc', { op: +b.dataset.i }));
    const v = { update(S, r) { $$('.opcio', el).forEach((b, i) => { b.classList.toggle('fora', r.fora.includes(i)); b.classList.toggle('triada', r.triada === i); b.classList.toggle('bona', r.estat === 'revelat' && i === r.bona); b.classList.toggle('mala', r.estat === 'revelat' && r.triada === i && i !== r.bona); b.disabled = r.estat !== 'actiu'; }); el.classList.toggle('suspens', r.estat === 'bloquejat'); el.classList.toggle('revelat', r.estat === 'revelat'); }, tecla(k) { const i = { 1: 0, 2: 1, 3: 2, 4: 3, a: 0, b: 1, c: 2, d: 3 }[k]; if (i !== undefined) api.fes('joc', { op: i }); } };
    return v;
  },
  mirall: r => `<p class="m-q">${esc(r.q.text)}</p><div class="m-ops">${r.ops.map((o, i) => `<button data-joc='{"op":${i}}' class="${i === r.bona ? 'ok' : ''} ${r.triada === i ? 'sel' : ''}" ${r.estat !== 'actiu' || r.fora.includes(i) ? 'disabled' : ''}><b>${LL[i]}</b> ${esc(o)}</button>`).join('')}</div><p class="m-expl">Resposta: <b>${esc(r.q.correcta)}</b>. ${esc(r.q.expl)}</p>`,
  explica: r => ({ titol: r.q.correcta, text: r.q.expl }),
};
