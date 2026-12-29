// Els enigmes de Gòl·lum: resposta oberta amb pistes
import { esc, norma, $ } from '../utils/utils.js';
import { quiz } from './quiz.js';
import { DIF } from '../data/preguntes.js';
export const endevinalla = {
  crea(m, r) { const q = m.pregunta('endevinalla', r.dif); if (!q) { r.joc = 'quiz'; quiz.posa(r, m.pregunta('trivial', r.dif) || m.calcul(r.dif)); return; } r.q = q; r.temps = q.temps; r.pistes = 0; r.gratis = 0; r.intents = []; },
  accio(m, r, { text }) { const t = norma(text || ''); if (!t) return false; if ((r.q.acceptades || [r.q.correcta]).some(a => norma(a) === t)) this.valida(m, r, true); else r.intents.push(String(text).slice(0, 40)); },
  valida(m, r, ok) { const { b, x } = m.puntsQuiz(r, r.q), p = Math.round(b * m.S.cfg.punts.penalPista / 100) * (r.pistes - r.gratis); m.tanca(r, { encert: ok, base: ok ? Math.max(1, b + x - p) : 0, parts: ok ? [['Enigma resolt', b], ['Rapidesa', x], ...(p ? [['Pistes', -p]] : [])] : [] }); },
  fiTemps(m, r) { r.esgotat = true; this.valida(m, r, false); },
  pista(m, r, mode) { const n = (r.q.pistes || []).filter(Boolean).length; if (r.pistes >= n) return false; r.pistes++; if (mode !== 'pagada') r.gratis++; },
  vista(el, S, r, api) {
    el.classList.add('enigma');
    el.innerHTML = `<div class="pregunta entra"><div class="etq"><span>Enigma</span><i class="dif-${r.difPunts}">${DIF[r.difPunts]}</i></div><h2>${esc(r.q.text)}</h2></div><div class="pistes"></div><form class="resp"><input type="text" autocomplete="off" spellcheck="false" maxlength="40" placeholder="Escriu la resposta" aria-label="Resposta"><button class="bt">Respondre</button><button type="button" class="bt sec pistab">Demanar pista <small>−${S.cfg.punts.penalPista} %</small></button></form><div class="rebuig"><p class="intents" aria-live="polite"></p><button class="bt sec valb sols" hidden>Donar-la per bona</button></div>`;
    const f = $('form', el), i = $('input', el); f.onsubmit = e => { e.preventDefault(); api.fes('joc', { text: i.value }); i.value = ''; }; $('.valb', el).onclick = () => api.fes('validar', { ok: true }); $('.pistab', el).onclick = () => { api.fes('pista'); i.focus(); }; if (!matchMedia('(pointer:coarse)').matches) setTimeout(() => i.focus(), 900);
    let n = -1, k = 0; return { update(S, r) { if (r.pistes !== n) { n = r.pistes; $('.pistes', el).innerHTML = r.q.pistes.slice(0, n).map((p, j) => `<p class="${j === n - 1 ? 'nova' : ''}"><b>Pista ${j + 1}</b>${esc(p)}</p>`).join(''); } $('.pistab', el).hidden = n >= r.q.pistes.filter(Boolean).length; if (r.intents.length !== k) { k = r.intents.length; $('.intents', el).textContent = `«${r.intents.at(-1)}» no és la resposta esperada.`; $('.valb', el).hidden = false; api.so('clic'); f.animate([{ transform: 'none' }, { transform: 'translateX(-14px)' }, { transform: 'translateX(14px)' }, { transform: 'none' }], 260); } f.hidden = r.estat !== 'actiu'; if (r.estat !== 'actiu') { $('.intents', el).textContent = ''; $('.valb', el).hidden = true; } } };
  },
  mirall: r => `<p class="m-q">${esc(r.q.text)}</p><p class="m-expl">Resposta: <b>${esc(r.q.correcta)}</b>. ${esc(r.q.expl)}</p><ol class="m-pistes">${r.q.pistes.map((p, i) => `<li class="${i < r.pistes ? 'feta' : ''}">${esc(p)}</li>`).join('')}</ol>${r.estat === 'actiu' ? `<div class="fila"><button class="ok gran" data-a="validar" data-d='{"ok":true}'>Resposta correcta</button><button class="mal gran" data-a="validar" data-d='{"ok":false}'>Resposta incorrecta</button><button data-a="pista" ${r.pistes >= r.q.pistes.filter(Boolean).length ? 'disabled' : ''}>Donar pista</button></div>` : ''}`,
  explica: r => ({ titol: r.q.correcta, text: r.q.expl }),
};
