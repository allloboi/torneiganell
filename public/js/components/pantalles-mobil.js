// Pantalles de la TV quan cada participant juga des del seu mòbil
import { qrcode } from '../utils/qr.mjs';
import { adreca } from '../mobils/sala.js';
import { LOCALS } from '../mobils/motor-mobil.js';
import { quiz, LL } from '../games/quiz.js';
import { JOCS } from '../games/index.js';
import { actual } from '../core/progres.js';
import { pendent } from '../core/participants.js';
import { BENVINGUDA } from '../data/familia.js';
import { DIF } from '../data/preguntes.js';
import { esc, $, $$, compta } from '../utils/utils.js';
import { retrat, sols, color } from './comuns.js';

const incog = j => pendent(j) && j.pend.includes('avatar') ? '<div class="retrat incognita" style="--c:#b98432"><b>?</b></div>' : retrat(j);
export const sala = {
  escena: 'rivendell', fosc: 0.4, lod: 3.5, trans: 'mapa', part: 'espurnes',
  munta(el, S, api) {
    const u = adreca(S), q = qrcode(0, 'M'); q.addData(u); q.make(); const n = q.getModuleCount(); let d = ''; for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) if (q.isDark(y, x)) d += `M${x} ${y}h1v1h-1z`;
    el.innerHTML = `<div class="sala-e"><h1>Qui s'atreveix a fer el viatge?</h1><p class="vers">${BENVINGUDA.map(esc).join('<br>')}</p><div class="sala-j"></div></div><div class="sala-q"><svg viewBox="-3 -3 ${n + 6} ${n + 6}" shape-rendering="crispEdges"><path d="M-3-3h${n + 6}v${n + 6}h-${n + 6}z" fill="#f7ebcd"/><path d="${d}" fill="#1c1006"/></svg><p>Escaneja el codi amb el teu mòbil</p><p class="url">o entra en <b>${esc(location.host)}/jugador</b></p><p class="codi">${S.mobils.codi}</p></div><div class="cfg-peu"><p class="nota"></p><button class="bt sec" data-a="tancaSala" data-conf="Tancar la sala i tornar a l'inici?">Tornar</button><button class="bt gran com">Començar el torneig</button></div>`;
    const up = S => {
      const M = S.mobils, st = j => !M.tok[j.id] ? ['lliure', 'Esperant…'] : !M.con[j.id] ? ['caigut', 'Desconnectat'] : M.fet[j.id] ? ['llest', 'A punt!'] : ['fent', 'Triant personatge…'], ok = S.jugadors.filter(j => M.tok[j.id] && M.fet[j.id]).length, conn = S.jugadors.filter(j => M.con[j.id]).length;
      const n = S.cfg.places, pres = S.jugadors.filter(j => M.tok[j.id]), lliu = S.jugadors.filter(j => !M.tok[j.id]), mostr = pres.length + lliu.length <= n ? S.jugadors : pres, buits = Math.max(0, n - mostr.length);
      const h = mostr.map(j => { const [c, t] = st(j); return `<div class="sj ${c}">${incog(j)}<strong>${esc(j.nom)}</strong><small>${t}</small></div>`; }).join('') + '<div class="sj mes-m"><div class="buit-m">+</div><strong>Lloc lliure</strong><small>Escaneja el codi</small></div>'.repeat(buits), c = $('.sala-j', el); if (c.dataset.h !== h) { c.dataset.h = h; c.innerHTML = h; }
      $('.nota', el).textContent = api.xarxa() !== 'dins' ? 'Connectant amb el servidor…' : ok < 2 ? `${conn} ${conn === 1 ? 'mòbil connectat' : 'mòbils connectats'}. Calen almenys dos participants a punt.` : `${ok} de ${n} participants a punt.`; $('.com', el).disabled = ok < 2;
    };
    $('.com', el).onclick = async () => { const S = api.S(), M = S.mobils, ok = S.jugadors.filter(j => M.tok[j.id] && M.fet[j.id]).length, f = ok >= S.cfg.places ? [] : S.jugadors.filter(j => !M.tok[j.id] || !M.fet[j.id]).map(j => j.nom); if (ok >= S.cfg.places || await api.confirma(f.length ? `Encara no estan a punt: ${f.join(', ')}. Començar sense ells?` : `Només en són ${ok} de ${S.cfg.places}. Començar igualment?`)) { api.so('clic'); api.fes('iniciarMobils'); } };
    up(S); return { update: up };
  },
};

export const apostesM = {
  escena: 'desti', fosc: 0.45, lod: 2, trans: 'curta',
  munta(el, S, api) {
    el.innerHTML = `<h1 class="t-pant">Quant arrisqueu?</h1><p class="vers ap-m">Trieu l'aposta en el vostre mòbil.<br>És secreta: ningú la sabrà fins al final.</p><div class="sala-j gran-j"></div>${sols('<button class="bt" data-a="tancaApostes" data-conf="Continuar sense esperar? Qui no haja apostat arriscarà un quart dels seus punts.">Continuar ja</button>', 'baix')}`;
    let n = -1; const up = S => { const k = Object.keys(S.apostes).length; if (n >= 0 && k > n) api.so('espasa'); n = k; $('.sala-j', el).innerHTML = S.jugadors.map(j => `<div class="sj ${S.apostes[j.id] !== undefined ? 'llest' : S.mobils.con[j.id] ? 'fent' : 'caigut'}">${retrat(j)}<strong>${esc(j.nom)}</strong><small>${S.apostes[j.id] !== undefined ? 'Aposta segellada' : S.mobils.con[j.id] ? 'Pensant…' : 'Desconnectat'}</small></div>`).join(''); }; up(S); return { update: up };
  },
};

const R = 52, CIRC = 2 * Math.PI * R;
export const ronda = {
  escena: S => actual(S).escena, fosc: 0.44, lod: 2.4, trans: S => S.ronda.k ? 'curta' : 'cap', clau: S => S.ronda.n,
  munta(el, S, api) {
    const Q = S.ronda, r = Q.base, t = actual(S), loc = LOCALS.includes(Q.joc), mini = loc && [...(JOCS[Q.joc].titol?.(r) || [t.prova, t.regles[0]])];
    el.innerHTML = `<header class="hud"><div class="hud-n"><strong>${esc(r.final ? 'La Gran Final' : t.nom)}</strong><span>${Q.total > 1 ? `Ronda ${Q.k + 1} de ${Q.total}` : r.final ? 'Una pregunta. Tot en joc.' : 'Ronda única'}</span></div><div class="hud-c"><strong>${esc(mini?.[0] || t.prova)}</strong><small>${loc ? 'Cada u en el seu mòbil' : 'Responeu en el mòbil'}</small></div><div class="hud-d"><div class="rellotge"><svg viewBox="0 0 120 120"><circle cx="60" cy="60" r="${R}"/><circle class="q" cx="60" cy="60" r="${R}" stroke-dasharray="${CIRC}"/></svg><b></b></div></div></header><main class="cos-j ronda-c"></main><div class="ronda-j"></div><div class="ronda-b"></div>`;
    if (mini) mini[1] = mini[1].replace('manuscrit de la dreta', 'manuscrit de baix').replace(/([Pp])rem ESPAI \(o toca la pantalla\)/g, (_, p) => p === 'P' ? 'Toca la pantalla' : 'toca la pantalla'); const c = $('main', el), J = $('.ronda-j', el), B = $('.ronda-b', el), rel = $('.rellotge', el), rb = $('b', rel), rq = $('.q', rel); let est = '', toca = 0, resp = 0, seg = null, bat = 0;
    const prep = () => { c.innerHTML = `<div class="pregunta entra prep"><h2>${loc ? esc(mini[1]) : r.final ? 'Respireu fondo…' : 'Agafeu els mòbils!'}</h2><p>${loc ? 'Premeu «Estic a punt» en el mòbil.' : `Dificultat ${DIF[r.difPunts].toLowerCase()} · ${r.temps} segons. Useu ara els objectes i premeu «Estic a punt».`}</p></div>`; };
    const cos = () => {
      if (loc) { c.innerHTML = `<div class="pregunta entra prep"><h2>${esc(mini[1])}</h2></div>`; return; }
      const en = Q.joc === 'endevinalla'; c.innerHTML = `<div class="pregunta entra"><div class="etq"><span>${en ? 'Enigma' : esc(quiz.etiqueta(r))}</span><i>${DIF[r.difPunts]}</i></div><h2 class="${r.q.text.length > 120 ? 'llarga' : ''}">${esc(r.q.text)}</h2></div>${Q.joc === 'musica' ? `<div class="ones"><div class="barres">${'<i></i>'.repeat(34)}</div></div>` : ''}${en ? '<p class="vers">Escriviu la resposta en el mòbil.</p>' : `<div class="opcions">${r.ops.map((o, i) => `<div class="opcio" style="--i:${i}"><b>${LL[i]}</b><span>${esc(o)}</span><em></em></div>`).join('')}</div>`}`;
    };
    const jug = S => {
      const Q = S.ronda, h = S.jugadors.map(j => {
        const r = Q.reptes[j.id]; if (!r) return ''; const con = S.mobils.con[j.id], rev = Q.estat === 'revelat'; let c, t;
        if (rev) { c = r.res.encert ? 'be' : r.res.delta > 0 ? 'mig' : 'mal'; t = `<b class="d">${r.res.delta > 0 ? '+' : r.res.delta < 0 ? '−' : ''}${Math.abs(r.res.delta)}</b>`; } else if (!con) { c = 'caigut'; t = 'Desconnectat'; } else if (Q.estat === 'preparat') { c = Q.llests[j.id] ? 'llest' : 'fent'; t = Q.llests[j.id] ? 'A punt!' : 'Es prepara…'; } else { c = r.estat === 'respost' ? 'llest' : 'fent'; t = r.estat === 'respost' ? 'Ha respost!' : esc(r.prog || 'Pensant…'); }
        const sub = rev ? r.final ? `Aposta: ${r.aposta}` : esc(r.ops && !loc ? r.triada == null ? 'Sense resposta' : 'Ha dit ' + LL[r.triada] : r.titol || r.prog || (r.joc === 'endevinalla' ? r.correcte ? 'Resolt!' : r.intents?.length ? `«${r.intents.at(-1)}»` : 'Sense resposta' : '')) : ''; return `<div class="rj ${c}">${retrat(j, rev ? r.res.encert ? 'celebra' : 'plora' : '')}<div><strong>${esc(j.nom)}</strong><span>${t}</span>${sub ? `<small>${sub}</small>` : ''}</div></div>`;
      }).join(''); if (J.dataset.h !== h) { J.dataset.h = h; J.innerHTML = h; }
    };
    const up = S => {
      const Q = S.ronda; if (!Q) return; const nR = Object.values(Q.reptes).filter(x => x.estat === 'respost').length + Object.keys(Q.llests).length; if (nR > resp && Q.estat !== 'revelat') api.so('nota' + Math.min(5, nR)); resp = nR;
      if (Q.estat !== est) {
        const ant = est; est = Q.estat; if (est === 'preparat') { prep(); toca = 0; } else if (ant === '' || ant === 'preparat') cos(); el.classList.toggle('suspens', est === 'bloquejat'); if (est === 'actiu') api.so('corn', 0.35); if (est === 'bloquejat') [0, 900, 1800, 2500].slice(0, r.final ? 4 : 1).forEach(x => setTimeout(() => api.so('batec'), x));
        if (est === 'revelat') { el.classList.add('revelat'); rel.classList.remove('urgent'); el.classList.remove('tensio'); api.pararFragment(); const L = Object.values(Q.reptes), ok = L.filter(x => x.res?.encert).length; api.so(ok ? 'encert' : 'error'); if (r.final && ok) setTimeout(() => api.so('recompensa'), 500);
          if (!loc && r.ops) $$('.opcio', c).forEach((b, i) => { b.classList.toggle('bona', i === r.bona); const q = S.jugadors.filter(j => Q.reptes[j.id]?.triada === i); $('em', b).innerHTML = q.map(j => retrat(j)).join(''); });
          const x = loc ? null : JOCS[Q.joc].explica(r); if (x) c.insertAdjacentHTML('beforeend', `<p class="expl-m"><b>${esc(x.titol)}</b> ${esc(x.text)}</p>`); const g = $('.opcio.bona', c) || $('.pregunta', c); if (ok && g) api.espurnes(g, r.final ? 160 : 80, 'or', 1.3); }
        B.innerHTML = est === 'preparat' ? sols('<button class="bt" data-a="comencarRonda">Començar ja</button>') : est === 'revelat' ? sols('<button class="bt" data-a="seguent">Continuar</button>') : '';
      }
      if (Q.joc === 'musica' && Q.estat === 'actiu' && Q.toca > toca) { toca = Q.toca; api.fragment(r.q, on => $('.ones', c)?.classList.toggle('sona', on)); } jug(S);
    };
    up(S); return { update: up, destrueix() { api.pararFragment(); }, frame(t) { const S = api.S(), Q = S.ronda; if (!Q) return; const q = api.quedaRonda(), s = Math.ceil(q / 1000), act = Q.estat === 'actiu' && !S.pausa; if (Q.estat !== 'revelat' && Q.estat !== 'bloquejat' || seg === null) { rq.style.strokeDashoffset = CIRC * (1 - Math.min(1, q / (Q.temps * 1000))); if (s !== seg) { seg = s; rb.textContent = s; if (act) { rel.classList.toggle('urgent', s <= 5); el.classList.toggle('tensio', s <= 5); if (s <= 10 && s > 0) api.so('tic', s <= 5 ? 1.4 : 0.9); } } if (act && s <= 10 && t - bat > 260 + q * 0.075) { bat = t; api.so('batec', 0.5); } } } };
  },
};
