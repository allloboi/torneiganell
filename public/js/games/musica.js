// El Cant dels Elfs: reconéixer una melodia
import { quiz } from './quiz.js';
import { barreja, esc, nou, $ } from '../utils/utils.js';
export const musica = {
  ...quiz,
  crea(m, r) {
    const q = m.pregunta('musica', r.dif); if (!q) { r.joc = 'quiz'; quiz.posa(r, m.pregunta('trivial', r.dif) || m.calcul(r.dif)); return; }
    const alt = barreja(m.banc.filter(x => x.tipus === 'musica' && x.correcta !== q.correcta)).map(x => x.correcta), propis = (q.incorrectes || []).filter(Boolean);
    q.incorrectes = [...new Set([...propis, ...alt])].slice(0, 3); while (q.incorrectes.length < 3) q.incorrectes.push(['La dansa de les fades', 'Marxa turca', 'Obertura 1812'][q.incorrectes.length]);
    quiz.posa(r, q); r.toca = 0; r.autor = false;
  },
  comenca(m, r) { r.toca++; },
  accio(m, r, d) { if (d.escolta) { r.toca++; return; } return quiz.accio.call(this, m, r, d); },
  pista(m, r, mode) { if (mode === 'pagada') { if (r.autor) return false; r.autor = true; r.pagada = true; return; } if (mode === 'palantir') r.autor = true; else quiz.pista(m, r, mode); },
  revela(m, r) { const ok = r.triada === r.bona, { b, x } = m.puntsQuiz(r, r.q), p = r.pagada ? -Math.round(b * m.S.cfg.punts.penalPista / 100) : 0; m.tanca(r, { encert: ok, base: ok ? b + x + p : 0, parts: ok ? [['Resposta', b], ['Rapidesa', x], ...(p ? [['Pista', p]] : [])] : [] }); },
  etiqueta: () => 'Escolta i reconeix',
  vista(el, S, r, api) {
    const v = quiz.vista(el, S, { ...r, q: { ...r.q, text: r.q.text || 'Quina melodia és?' } }, api);
    const d = nou(`<div class="ones"><button class="escolta"><svg viewBox="0 0 24 24"><path d="M9 18V6l10-2v11" fill="none" stroke="currentColor" stroke-width="2"/><circle cx="6.500" cy="18" r="2.800"/><circle cx="16.500" cy="15.500" r="2.800"/></svg>Tornar a escoltar</button><div class="barres">${'<i></i>'.repeat(34)}</div><button class="pistab">Pista: qui n'és l'autor? <small>−${S.cfg.punts.penalPista} %</small></button><p class="autor"></p></div>`);
    $('.pregunta', el).after(d); el.classList.add('musical'); $('.escolta', d).onclick = () => api.fes('joc', { escolta: 1 }); $('.pistab', d).onclick = () => api.fes('pista');
    let ult = 0; const up = v.update;
    v.update = (S, r) => { up(S, r); if (r.toca > ult && r.estat === 'actiu') { ult = r.toca; api.fragment(r.q, on => d.classList.toggle('sona', on)); } if (r.estat !== 'actiu') api.pararFragment(); $('.pistab', d).hidden = r.autor || r.estat !== 'actiu'; $('.autor', d).textContent = r.autor ? (r.q.artista ? 'Autor o intèrpret: ' + r.q.artista : 'Sense dades de l\'autor') : ''; };
    v.tecla2 = v.tecla; v.tecla = k => { if (k === 'r') api.fes('joc', { escolta: 1 }); else v.tecla2(k); }; v.destrueix = () => api.pararFragment(); return v;
  },
  mirall: r => quiz.mirall(r).replace('</p>', ` <button data-joc='{"escolta":1}' ${r.estat !== 'actiu' ? 'disabled' : ''}>Tornar a escoltar</button> <button data-a="pista" ${r.estat !== 'actiu' || r.autor ? 'disabled' : ''}>Mostrar l'autor</button></p>`),
};
