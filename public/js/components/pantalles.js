// Pantalles de la vista TV
import { TERRITORIS, AVATARS, FACCIONS, OBJECTES, nomBaix } from '../data/mon.js';
import { MAX_JUGADORS, pendent } from '../core/participants.js';
import { actual, cfgProva } from '../core/progres.js';
import { EDICIO, BENVINGUDA, versDe } from '../data/familia.js';
import { pot, te } from '../core/inventari.js';
import { visible } from '../core/puntuacio.js';
import { JOCS } from '../games/index.js';
import { DIF } from '../data/preguntes.js';
import { recurs, esc, nou, $, $$, compta, espera } from '../utils/utils.js';
import { retrat, icona, inventari, sols, paraules, color, nomFaccio } from './comuns.js';
import { creaAnell } from '../animations/anell.js';
import { mapa } from './mapa.js';
import { sala, ronda, apostesM } from './pantalles-mobil.js';
import { pantallaClass } from './classificacio.js';
import { podi } from './podi.js';

const inici = {
  escena: 'portada', trans: 'boira', part: 'espurnes', musica: 'inici',
  munta(el, S, api) {
    el.innerHTML = `<div class="edicio">${EDICIO}</div><div class="raigs"></div><canvas class="anell3d" width="720" height="720"></canvas><h1 class="titol">${[...'EL TORNEIG'].map((c, i) => `<span style="--i:${i}">${c === ' ' ? '&nbsp;' : c}</span>`).join('')}<br>${[..."DE L'ANELL"].map((c, i) => `<span style="--i:${i + 9}">${c === ' ' ? '&nbsp;' : c}</span>`).join('')}</h1><p class="sub">El dia de Reis a la Terra Mitjana: tres premis, una corona</p><div class="comenca"><button class="bt gran mob" hidden>Jugar amb mòbils</button><button class="bt gran una" data-a="seguent">Començar l'aventura</button></div>`;
    api.servidor().then(si => { if (!si || !el.isConnected) return; const m = $('.mob', el), u = $('.una', el); m.hidden = false; m.onclick = () => { api.so('clic'); api.creaSala(); }; u.textContent = 'En esta pantalla'; u.className = 'bt sec una'; });
    const a = creaAnell($('.anell3d', el)); return { update() {}, destrueix() { a.para(); } };
  },
};

const config = {
  escena: 'rivendell', fosc: 0.4, lod: 3.5, trans: 'mapa', part: 'espurnes', musica: 'personatges',
  munta(el, S, api) {
    let sel = null, pas = 1, clau = '', clauN = ''; const J = id => api.S().jugadors.find(j => j.id === id), falta = j => !!j.pend?.includes('avatar');
    const quadre = (j, c) => falta(j) ? `<div class="retrat incognita ${c || ''}" style="--c:#b98432"><b>?</b></div>` : j.pend?.includes('faccio') ? retrat(j, c).replace(/--c:[^"]+/, '--c:#b98432') : retrat(j, c);
    const obri = (id, p = 1) => { sel = id; pas = p; clau = clauN = ''; pinta(api.S()); };
    const companyia = S => {
      const n = S.jugadors.length, pen = S.jugadors.filter(pendent);
      el.innerHTML = `<h1 class="t-pant">Qui s'atreveix a fer el viatge?</h1><p class="vers benv">${BENVINGUDA.map(esc).join('<br>')}</p><div class="companyia ${n > 5 ? 'molts' : ''}">${S.jugadors.map(x => `<div class="memb ${pendent(x) ? 'pendent' : ''}"><button data-s="${x.id}">${quadre(x)}<span>${esc(x.nom)}</span><small>${pendent(x) ? 'Crea el teu personatge' : esc(nomFaccio(x))}</small></button><button class="trau" data-x="${x.id}" aria-label="Eliminar ${esc(x.nom)}">✕</button></div>`).join('')}${n < MAX_JUGADORS ? '<div class="memb"><button class="mes"><b>+</b><span>Afegir</span><small>Un altre viatger</small></button></div>' : ''}</div><div class="cfg-peu"><p class="nota">${n < 2 ? 'Calen almenys dos participants.' : pen.length ? `Falten per triar: ${pen.map(x => esc(x.nom)).join(', ')}.` : `${n} participants a punt.`}</p><button class="bt gran" data-a="iniciar" ${n < 2 || pen.length ? 'disabled' : ''}>Començar el torneig</button></div>`;
      $$('[data-s]', el).forEach(b => b.onclick = () => { api.so('clic'); obri(b.dataset.s); });
      $$('[data-x]', el).forEach(b => b.onclick = async () => { const j = J(b.dataset.x); if (j && await api.confirma(`Eliminar ${j.nom} de la companyia?`)) api.fes('eliminar', { id: j.id }); });
      const m = $('.mes', el); if (m) m.onclick = () => { api.so('comodi', 0.4); api.fes('afegir'); obri(api.S().jugadors.at(-1).id); };
    };
    const editor = (S, j) => {
      const v = versDe(j), us = S.jugadors.filter(x => x.id !== j.id && !falta(x)).map(x => x.avatar), pe = j.pend || [], retr = `<div class="gran-r">${quadre(j, 'xl')}<small>${falta(j) ? 'Qui seràs?' : AVATARS.find(a => a.id === j.avatar).nom}</small></div>`;
      const xip = (t, l, k) => `<div class="grup-o ${pe.includes(k) ? 'per-triar' : ''}"><span>${t}</span><div class="xips">${l.map(([a, n, c]) => `<button data-k="${k}" data-v="${a}" class="${c ? 'f' : ''} ${!pe.includes(k) && j[k] === a ? 'on' : ''}" ${c ? `style="--c:${c}"` : ''}>${n}</button>`).join('')}</div></div>`;
      if (pas === 1) el.innerHTML = `<div class="tria"><div class="tria-v"><h1>${esc(j.nom)}</h1><p class="vers">${(v || ["Un nou viatger s'unix a la companyia.", 'Tria el rostre que portaràs per la Terra Mitjana.']).map(esc).join('<br>')}</p></div><div class="tria-g">${retr}<div class="galeria">${AVATARS.map(a => `<button data-av="${a.id}" title="${a.nom}" class="${!falta(j) && a.id === j.avatar ? 'on' : ''} ${us.includes(a.id) ? 'usat' : ''}" ${us.includes(a.id) ? 'disabled' : ''}><img src="${recurs(`avatars/${a.id}.svg`)}" alt="${a.nom}" draggable="false"></button>`).join('')}</div></div><div class="cfg-peu"><button class="bt sec tor">Tornar</button><button class="bt gran seg" ${falta(j) ? 'disabled' : ''}>Següent</button></div></div>`;
      else el.innerHTML = `<div class="tria"><h1 class="t-pant">Com serà el teu personatge?</h1><div class="tria-c">${retr}<div class="tria-o"><label>Nom<input class="nom" maxlength="16" autocomplete="off" spellcheck="false" value="${esc(j.nom)}"></label>${xip('Regne', FACCIONS.map(f => [f.id, f.nom, f.color]), 'faccio')}${xip('Títol', [['m', 'Senyor'], ['f', 'Senyora']], 'g')}${xip('Nivell', [['normal', 'Aventurer'], ['menut', 'Menut (preguntes fàcils)']], 'nivell')}</div></div><div class="cfg-peu"><p class="nota">${pe.length ? 'Et falta: ' + pe.map(k => ({ avatar: "l'avatar", faccio: 'el regne', g: 'el títol', nivell: 'el nivell' })[k]).join(', ') + '.' : 'Personatge complet!'}</p><button class="bt sec tor">Tornar</button><button class="bt gran fet" ${pe.length ? 'disabled' : ''}>Sóc jo!</button></div></div>`;
      $$('[data-av]', el).forEach(b => b.onclick = () => { api.so('espasa', 0.5); api.fes('editar', { id: j.id, avatar: b.dataset.av }); const g = $('.gran-r .retrat', el); g?.animate([{ transform: 'perspective(900px) rotateY(-70deg) scale(.86)', filter: 'brightness(3)' }, { transform: 'none', filter: 'none' }], { duration: 520, easing: 'cubic-bezier(.2,.9,.3,1.1)' }); api.espurnes(g, 44); });
      $$('[data-k]', el).forEach(b => b.onclick = () => { api.so('clic'); $('.nom', el)?.blur(); api.fes('editar', { id: j.id, [b.dataset.k]: b.dataset.v }); });
      const i = $('.nom', el); if (i) { i.oninput = () => i.value.trim() && api.fes('editar', { id: j.id, nom: i.value }); i.onfocus = () => i.select(); }
      $('.tor', el).onclick = () => pas === 2 ? obri(j.id, 1) : obri(null); const sg = $('.seg', el); if (sg) sg.onclick = () => { api.so('clic'); obri(j.id, 2); };
      const ft = $('.fet', el); if (ft) ft.onclick = () => { api.so('recompensa', 0.7); api.espurnes($('.gran-r .retrat', el), 90); const seg = api.S().jugadors.find(pendent); setTimeout(() => el.isConnected && obri(seg?.id || null), 650); };
    };
    const pinta = S => {
      if (sel && !S.jugadors.some(j => j.id === sel)) sel = null; const kn = JSON.stringify([sel, pas, S.jugadors.map(j => [j.id, j.avatar, j.faccio, j.g, j.nivell, j.pend])]), k = kn + S.jugadors.map(j => j.nom); if (k === clau) return;
      const j = S.jugadors.find(x => x.id === sel), i = $('.nom', el); if (j && i && document.activeElement === i && kn === clauN) { clau = k; return; } // no interromp qui està escrivint
      clau = k; clauN = kn; if (j) editor(S, j); else companyia(S);
    };
    pinta(S); return { update: pinta };
  },
};

const presentacio = {
  escena: S => TERRITORIS[S.k % 8].escena, fosc: 0.62, lod: 1.5, trans: 'curta', musica: 'personatges', part: 'espurnes', clau: S => S.k,
  munta(el, S, api) { const j = S.jugadors[S.k]; if (!j) return { update() {} }; el.innerHTML = `<div class="pres" style="--c:${color(j)}"><div class="halo"></div>${retrat(j, 'xxl')}<div class="pres-t"><small>${esc(nomFaccio(j))}</small><h1>${esc(j.nom)}</h1><p>${AVATARS.find(a => a.id === j.avatar).nom}</p><i>${S.k + 1} de ${S.jugadors.length}</i></div></div>`; setTimeout(() => { if (el.isConnected) { api.so('podi', 0.55); api.espurnes($('.retrat', el), 90); } }, 520); return { update() {} }; },
};

const intro = {
  escena: S => actual(S).escena, fosc: 0.8, trans: S => actual(S).trans, clau: S => S.loc,
  munta(el, S, api) {
    const t = actual(S), c = cfgProva(S, t.id); if (t.final) el.classList.add('es-final');
    el.innerHTML = `${t.final ? '<canvas class="anell3d menut" width="420" height="420"></canvas>' : ''}<div class="intro-t"><small>${t.final ? 'Última etapa' : `Etapa ${S.loc + 1} de ${S.ruta.length}`}</small><h1>${esc(t.nom)}</h1><p class="narra">${paraules(t.text, 0.9)}</p></div><div class="rotlle"><div class="rotlle-c"><h2>${esc(t.prova)}</h2><ul>${t.regles.map(r => `<li>${esc(r)}</li>`).join('')}${!t.final && c.rondes > 1 ? `<li>${c.rondes} rondes per a cada participant.</li>` : ''}</ul><p class="rec">${icona(t.objecte)}<span>${t.final ? 'En joc: la Corona del torneig' : `Recompensa per a qui més punts faça: <b>${esc(OBJECTES[t.objecte].nom)}</b>. ${esc(OBJECTES[t.objecte].curt)}.`}</span></p>${sols(`<button class="bt" data-a="seguent">${t.final ? 'Fer les apostes' : 'Començar la prova'}</button>`)}</div></div>`;
    const a = t.final ? creaAnell($('.anell3d', el)) : null; if (t.final) setTimeout(() => el.isConnected && api.so('desbloqueig'), 900); return { update() {}, destrueix() { a?.para(); } };
  },
};

const apostes = {
  escena: 'desti', fosc: 0.45, lod: 2, trans: 'curta', clau: S => S.k,
  munta(el, S, api) {
    const j = S.jugadors.find(x => x.id === S.cua[S.k].id), max = api.topAposta(j); let v = Math.round(max / 2);
    el.innerHTML = `<h1 class="t-pant">Quant arrisques, ${esc(j.nom)}?</h1><div class="aposta">${retrat(j, 'xl')}<div class="ap-c"><p>Punts disponibles: <b>${j.punts}</b></p><div class="ap-v">${v}</div><input type="range" min="0" max="${max}" value="${v}" aria-label="Aposta"><div class="xips">${[[0, 'Res'], [0.25, 'Un quart'], [0.5, 'La mitat'], [1, 'Tot!']].map(([k, t]) => `<button data-k="${k}">${t}</button>`).join('')}</div><p class="nota">${j.punts < max ? `Encara que tingues pocs punts, pots arribar a apostar-ne ${max}: només perdràs els que tens.` : 'Si encertes, els guanyes. Si falles, els perds.'}</p>${sols('<button class="bt gran ok">Segellar l\'aposta</button>')}<p class="nota nota-p">El presentador apunta l'aposta en secret.</p></div></div><div class="apostats">${S.cua.map((c, i) => { const x = S.jugadors.find(y => y.id === c.id); return `<div class="${i < S.k ? 'fet' : i === S.k ? 'ara' : ''}">${retrat(x)}<span>${i < S.k ? 'Segellada' : esc(x.nom)}</span></div>`; }).join('')}</div>`;
    const r = $('input', el), o = $('.ap-v', el), p = () => { o.textContent = v; o.style.setProperty('--f', v / Math.max(1, max)); }; p(); r.oninput = () => { v = +r.value; p(); }; $$('[data-k]', el).forEach(b => b.onclick = () => { v = Math.round(max * b.dataset.k); r.value = v; p(); api.so('clic'); }); $('.ok', el).onclick = () => { api.so('espasa'); api.fes('aposta', { valor: v }); };
    return { update() {} };
  },
};

const mini = r => JOCS[r.joc].titol?.(r);
const torn = {
  escena: S => actual(S).escena, fosc: 0.5, lod: 1.6, trans: S => S.torn || S.repte.segona ? 'curta' : 'cap', clau: S => S.repte.n,
  munta(el, S, api) {
    const r = S.repte, j = S.jugadors.find(x => x.id === r.jugador), m = mini(r), obj = Object.keys(j.objectes).filter(o => ['abans', 'durant', 'fallada', 'auto'].includes(OBJECTES[o]?.quan)); let tria = false;
    el.innerHTML = `<div class="torn" style="--c:${color(j)}">${retrat(j, 'xl')}<div class="torn-t"><small>${r.segona ? 'Segona oportunitat' : r.final ? 'El moment de la veritat' : 'És el torn de'}</small><h1>${esc(j.nom)}</h1>${r.final ? `<p class="ap">Aposta: <b>${r.aposta}</b> punts</p>` : m ? `<div class="mini"><h2>${esc(m[0])}</h2><p>${esc(m[1])}</p></div>` : `<p>Dificultat <i class="dif-${r.difPunts}">${DIF[r.difPunts].toLowerCase()}</i> · ${r.temps} segons</p>`}<div class="motxilla"></div>${sols('<button class="bt gran" data-a="comencar">Estic a punt</button>')}</div></div>`;
    const mx = $('.motxilla', el), pinta = S => {
      const r = S.repte, j = S.jugadors.find(x => x.id === r.jugador); if (!j) return; const o = Object.keys(j.objectes); if (tria && !pot(S, 'anell')) tria = false;
      mx.innerHTML = tria ? `<p>A qui li furtes els punts?</p><div class="victimes">${S.jugadors.filter(x => x.id !== j.id).map(x => `<button data-v="${x.id}">${retrat(x)}<span>${esc(x.nom)}</span></button>`).join('')}<button class="no">Cancel·lar</button></div>` : o.length || r.usat ? `<div class="bossa">${o.map(k => `<button data-o="${k}" ${pot(S, k) ? '' : 'disabled'}>${icona(k)}<span><b>${esc(OBJECTES[k].nom)}${j.objectes[k] > 1 ? ' ×' + j.objectes[k] : ''}</b><small>${OBJECTES[k].quan === 'abans' ? esc(OBJECTES[k].curt) : { durant: "S'usa durant la prova", fallada: "S'usa si falles", auto: 'Protecció automàtica' }[OBJECTES[k].quan]}</small></span></button>`).join('')}</div>${r.usat ? `<p class="usat">${icona(r.usat)} ${esc(OBJECTES[r.usat].nom)}: ${esc(OBJECTES[r.usat].curt.toLowerCase())}</p>` : ''}${r.mods.palantir && r.joc === 'endevinalla' ? `<p class="usat">La primera pista ja està desvetlada.</p>` : ''}` : '';
      $$('[data-o]', mx).forEach(b => b.onclick = () => { if (b.dataset.o === 'anell') { tria = true; pinta(api.S()); } else api.fes('objecte', { id: b.dataset.o }); }); $$('[data-v]', mx).forEach(b => b.onclick = () => { tria = false; api.fes('objecte', { id: 'anell', objectiu: b.dataset.v }); }); const no = $('.no', mx); if (no) no.onclick = () => { tria = false; pinta(api.S()); };
    }; pinta(S); return { update: pinta };
  },
};

const R = 52, CIRC = 2 * Math.PI * R;
const joc = {
  escena: S => actual(S).escena, fosc: 0.46, lod: 2.4, trans: 'cap', clau: S => S.repte.n + S.repte.joc,
  munta(el, S, api) {
    const r = S.repte, t = actual(S), j = S.jugadors.find(x => x.id === r.jugador), J = JOCS[r.joc];
    el.innerHTML = `<header class="hud"><div class="hud-j" style="--c:${color(j)}">${retrat(j)}<div><strong>${esc(j.nom)}</strong><span>${r.final ? `Aposta: <b>${r.aposta}</b>` : `<b class="pj">${j.punts}</b> punts`}</span></div></div><div class="hud-c"><strong>${esc(mini(r)?.[0] || t.prova)}</strong><small>${esc(t.nom)} · torn ${S.torn + 1} de ${S.cua.length}</small></div><div class="hud-d"><div class="obj-d"></div><div class="rellotge"><svg viewBox="0 0 120 120"><circle cx="60" cy="60" r="${R}"/><circle class="q" cx="60" cy="60" r="${R}" stroke-dasharray="${CIRC}"/></svg><b></b></div></div></header><main class="cos-j j-${r.joc}"></main><section class="resultat" aria-live="polite"></section>`;
    const cos = $('main', el), v = J.vista(cos, S, r, api), rel = $('.rellotge', el), rb = $('b', rel), rq = $('.q', rel), od = $('.obj-d', el), rs = $('.resultat', el); let seg = null, fet = false, est = '', bat = 0;
    const upd = S => {
      const r = S.repte; if (!r) return; v.update?.(S, r); const jj = S.jugadors.find(x => x.id === r.jugador);
      const ku = r.estat + r.usat + (jj.objectes.llum || 0) + S.pausa; if (od.dataset.k !== ku) { od.dataset.k = ku; od.innerHTML = pot(S, 'llum') ? `<button data-o="llum" title="${OBJECTES.llum.text}">${icona('llum')}<span>Usar la Llum</span></button>` : r.usat ? `<span class="us">${icona(r.usat)}</span>` : ''; const b = $('button', od); if (b) b.onclick = () => api.fes('objecte', { id: 'llum' }); }
      if (r.estat === 'bloquejat' && est !== 'bloquejat') { api.so('batec'); if (r.final) { setTimeout(() => api.so('batec'), 900); setTimeout(() => api.so('batec'), 1700); setTimeout(() => api.so('batec'), 2400); } }
      est = r.estat;
      if (r.estat === 'revelat' && !fet) {
        fet = true; el.classList.add(r.res.encert ? 'guanya' : 'perd'); rel.classList.remove('urgent'); api.so(r.res.encert ? 'encert' : 'error'); if (r.final && r.res.encert) setTimeout(() => api.so('recompensa'), 500); const x = J.explica(r), d = r.res.delta;
        if (r.res.encert) { const b = $('.opcio.bona', cos) || $('.frase,.pregunta,.pedres,.camp,.escut,.mur,.dos,.taula', cos); if (b) api.espurnes(b, r.final ? 150 : 80, 'or', 1.3); } else el.animate([{ transform: 'none' }, { transform: 'translate(-12px,5px)' }, { transform: 'translate(10px,-6px)' }, { transform: 'translate(-5px,3px)' }, { transform: 'none' }], { duration: 360 });
        rs.innerHTML = `<div class="res ${r.res.encert ? 'si' : 'no'}">${retrat(jj, r.res.encert ? 'celebra' : 'plora')}<div class="res-t"><h2>${r.esgotat && !r.res.encert ? "S'ha acabat el temps" : r.res.encert ? ['Magnífic!', 'Digne dels elfs!', 'Per la Comarca!', 'Quina llum!'][r.n % 4] : ['Els orcs riuen…', 'Quasi!', 'Ni Gandalf ho sabia…', 'Ai, tresor meu…'][r.n % 4]}</h2><p>${x.titol ? `<b>${esc(x.titol)}</b> ` : ''}${esc(x.text)}</p></div><div class="res-p"><b class="${d < 0 ? 'neg' : d ? '' : 'zero'}">0</b><small>${r.res.parts.filter(p => p[1] !== 0).map(p => `${esc(p[0])} ${typeof p[1] === 'number' && p[1] > 0 ? '+' : ''}${String(p[1]).replace('-', '−')}`).join(' · ') || 'punts'}</small></div><div class="res-b"></div></div>`;
        const b = $('.res-p b', rs), t0 = performance.now(); setTimeout(() => { if (!b.isConnected) return; const f = q => { const k = Math.min(1, (q - t0 - 450) / 900), n = Math.round(d * Math.max(0, k)); b.textContent = (n > 0 ? '+' : n < 0 ? '−' : '') + Math.abs(n); if (k < 1 && b.isConnected) requestAnimationFrame(f); }; requestAnimationFrame(f); }, 0); if (!r.final) compta($('.pj', el), r.res.abans, r.res.despres, 1300);
      }
      if (r.estat === 'revelat') { const b = $('.res-b', rs); const pl = pot(S, 'lembas'); const k = pl + ''; if (b.dataset.k !== k) { b.dataset.k = k; b.innerHTML = `${pl ? `<div class="lem">${icona('lembas')}<span>Queda pa de lembas!</span></div>` : ''}${sols(`${pl ? '<button class="bt sec" data-o="lembas">Tornar-ho a intentar</button>' : ''}<button class="bt" data-a="seguent">Continuar</button>`)}`; const o = $('[data-o]', b); if (o) o.onclick = () => api.fes('objecte', { id: 'lembas' }); } }
    };
    upd(S);
    return { update: upd, polsa: () => v.polsa?.(), teEspai: !!v.polsa, tecla: k => v.tecla?.(k), destrueix: () => v.destrueix?.(),
      frame(t, dt) { const S = api.S(), r = S.repte; if (!r) return; const q = api.queda(), s = Math.ceil(q / 1000), act = r.estat === 'actiu'; if (act || seg === null) { rq.style.strokeDashoffset = CIRC * (1 - Math.min(1, q / (r.temps * 1000))); if (s !== seg) { seg = s; rb.textContent = s; if (act && !S.pausa) { rel.classList.toggle('urgent', s <= 5); el.classList.toggle('tensio', s <= 5); if (s <= 10 && s > 0) api.so('tic', s <= 5 ? 1.4 : 0.9, s <= 5 ? 1.2 : 1); } } if (act && !S.pausa && s <= 10) { const ritme = 260 + q * 0.075; if (t - bat > ritme) { bat = t; api.so('batec', 0.55); } } } else el.classList.remove('tensio'); v.frame?.(q, dt); } };
  },
};

const cofre = {
  escena: S => actual(S).escena, fosc: 0.32, lod: 3, trans: 'boira', part: 'espurnes', clau: S => S.k,
  munta(el, S, api) {
    const c = S.cofres[S.k], j = S.jugadors.find(x => x.id === c.jugador), t = actual(S), o = c.objecte && OBJECTES[c.objecte]; if (!j) return { update() {} };
    el.innerHTML = `<div class="cofre-t"><h1>${c.motiu === 'conquesta' ? `${esc(j.nom)} conquista ${esc(nomBaix(t))}` : `El favor de Gandalf per a ${esc(j.nom)}`}</h1><p>${c.motiu === 'conquesta' ? `Ha fet ${c.punts} punts en esta prova.` : "Va al final de la companyia, però els mags mai no obliden ningú."}</p></div><div class="cofre-e ${o?.llegendari ? 'lleg' : ''}">${retrat(j, 'xl')}<div class="arca"><div class="raigs"></div><div class="premi">${o ? icona(c.objecte) : ''}</div><svg viewBox="0 0 400 340"><defs><linearGradient id="fu" x2="0" y2="1"><stop stop-color="#8a5a2c"/><stop offset="1" stop-color="#3a2110"/></linearGradient><linearGradient id="or" x2="0" y2="1"><stop stop-color="#ffe49a"/><stop offset="1" stop-color="#93641a"/></linearGradient></defs><g class="tapa"><path d="M30 170V130Q30 60 200 60T370 130V170Z" fill="url(#fu)" stroke="#1c0f06" stroke-width="5"/><path d="M30 170V130Q30 96 78 78V170ZM322 78Q370 96 370 130V170H322ZM176 61h48V170h-48Z" fill="url(#or)" stroke="#4a2c08" stroke-width="3"/><path d="M34 128Q60 84 200 82T366 128" stroke="#1c0f06" stroke-width="3" fill="none" opacity=".5"/></g><path class="dins" d="M40 170H360V200H40Z" fill="#1a0c04"/><path d="M30 178H370V310H30Z" fill="url(#fu)" stroke="#1c0f06" stroke-width="5"/><path d="M34 222H366M34 266H366" stroke="#1c0f06" stroke-width="3" opacity=".5"/><path d="M30 178H78V310H30ZM322 178H370V310H322ZM30 178H370V192H30Z" fill="url(#or)" stroke="#4a2c08" stroke-width="3"/><g class="pany"><path d="M172 160h56v54q-28 22-56 0Z" fill="url(#or)" stroke="#4a2c08" stroke-width="3"/><circle cx="200" cy="186" r="8" fill="#1c0f06"/><path d="M196 188h8l3 18h-14Z" fill="#1c0f06"/></g></svg></div></div><div class="cofre-o">${o ? `<h2>${esc(o.nom)}</h2><p>${esc(o.text)}</p>` : '<h2>Glòria i honor</h2>'}</div>${sols('<button class="bt" data-a="seguent">Continuar</button>', 'baix')}`;
    setTimeout(() => { if (!el.isConnected) return; $('.arca', el).classList.add('tremola'); api.so('cofre'); setTimeout(() => { if (!el.isConnected) return; el.classList.add('obert'); api.espurnes($('.arca', el), o?.llegendari ? 200 : 90); setTimeout(() => el.isConnected && api.so('recompensa'), 500); if (o?.llegendari) setTimeout(() => el.isConnected && api.espurnes($('.premi', el), 160, 'foc', 1.5), 1100); }, 950); }, S.k ? 700 : 1500);
    return { update() {} };
  },
};

const apostesT = { ...apostes, clau: S => S.mobils ? 'm' : S.k, munta: (el, S, api) => (S.mobils ? apostesM : apostes).munta(el, S, api) };
export const PANTALLES = { inici, config, sala, ronda, presentacio, mapa, viatge: mapa, intro, apostes: apostesT, torn, joc, cofre, classificacio: pantallaClass, cerimonia: podi, fi: podi };
/** Música de cada moment */
export function musicaDe(S) {
  if (['inici', 'config', 'sala'].includes(S.fase)) return 'inici'; if (S.fase === 'presentacio') return 'presentacio';
  if (['mapa', 'classificacio', 'cofre'].includes(S.fase)) return 'mapa'; if (S.fase === 'fi') return 'triomf';
  if (S.fase === 'cerimonia') return S.cer.ordre[S.cer.pas]?.pos === 1 ? 'ceremonia' : 'suspens'; return S.ruta[S.loc] || 'mapa'; // cada etapa, des que s'hi viatja
}
export const ambientDe = S => ({ inici: 'vent', config: 'bosc', sala: 'bosc', presentacio: 'bosc', mapa: 'bosc', viatge: 'vent', classificacio: 'vent', cofre: null, cerimonia: null, fi: null }[S.fase] ?? (['intro', 'apostes', 'torn', 'joc', 'ronda'].includes(S.fase) ? actual(S)?.ambient : null));
