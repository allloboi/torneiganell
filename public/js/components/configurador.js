// Zona del presentador dins de la mateixa pantalla (per a mòbil o un sol aparell), protegida amb un PIN
import { TERRITORIS, MOMENTS } from '../data/mon.js';
import { provesDe, ruta, minuts } from '../core/progres.js';
import { LLOCS } from '../core/regals.js';
import { entra } from '../core/nuvol.js';
import { recurs, esc, nou, $, $$ } from '../utils/utils.js';
const K = 'torneig-anell.pin';
const llig = () => { try { return localStorage.getItem(K); } catch { return null; } }, posaPin = v => { try { localStorage.setItem(K, v); } catch { /* sense guardat */ } };
export const esborraPin = () => { try { localStorage.removeItem(K); } catch { /* res */ } };

/** Teclat numèric propi: les xifres no es veuen, encara que la pantalla estiga projectada */
export function demanaPin(zona, api, titol, text) {
  return new Promise(ok => {
    let v = ''; const d = nou(`<div class="regals pin-d"><div><h2>${titol}</h2><p>${text}</p><div class="punts-pin">${'<i></i>'.repeat(4)}</div><div class="tecles">${[1, 2, 3, 4, 5, 6, 7, 8, 9].map(n => `<button data-n="${n}">${n}</button>`).join('')}<button data-n="x">Eixir</button><button data-n="0">0</button><button data-n="b" aria-label="Esborrar">⌫</button></div></div></div>`);
    const fi = x => { removeEventListener('keydown', tecla, true); d.remove(); ok(x); };
    const prem = k => { if (k === 'x') return fi(null); if (k === 'b') v = v.slice(0, -1); else if (v.length < 4) v += k; api.so('tic'); $$('.punts-pin i', d).forEach((e, i) => e.classList.toggle('on', i < v.length)); if (v.length === 4) setTimeout(() => fi(v), 160); };
    const tecla = e => { e.stopPropagation(); if (/^[0-9]$/.test(e.key)) prem(e.key); else if (e.key === 'Backspace') prem('b'); else if (e.key === 'Escape') prem('x'); };
    addEventListener('keydown', tecla, true); d.onclick = e => { const k = e.target.closest('[data-n]')?.dataset.n; if (k) prem(k); }; zona.append(d);
  });
}
export async function obriConfigurador(zona, api) {
  if (api.remot) { if ($('.regals', zona)) return; const a = await demanaPin(zona, api, 'Només el presentador', 'Escriu el PIN.'); if (!a) return; try { await entra(a); } catch (e) { api.so('error', 0.6); api.fes('avis', { text: e.message, to: 'error' }); return; } menu(zona, api); return; }
  if ($('.regals', zona)) return; const pin = llig();
  if (!pin) {
    const a = await demanaPin(zona, api, 'Crea el PIN del presentador', 'Quatre xifres. Que no mire ningú!'); if (!a) return;
    const b = await demanaPin(zona, api, 'Repetix el PIN', 'Per a estar segurs.'); if (!b) return; if (a !== b) { api.fes('avis', { text: 'Els dos PIN no coincidixen. Torna-ho a provar.', to: 'error' }); return; } posaPin(a);
  } else { const a = await demanaPin(zona, api, 'Només el presentador', 'Escriu el PIN.'); if (!a) return; if (a !== pin) { api.so('error', 0.6); api.fes('avis', { text: 'PIN incorrecte. Has intentat fer trampa?', to: 'error' }); return; } }
  menu(zona, api);
}
function menu(zona, api) {
  const torna = () => menu(zona, api);
  const musica = () => {
    const d = nou('<div class="regals mus-d"><div></div></div>'), c = d.firstElementChild, A = api.audio;
    const dib = () => { const y = $('.mus-l', c)?.scrollTop || 0; c.innerHTML = `<h2>Música de cada moment</h2><p>Pots posar-hi els teus fitxers (mp3, m4a, wav). Es guarden només en este aparell. Els publicats en la carpeta «musica» sonen en tots.</p><div class="mus-l">${MOMENTS.map(([k, n]) => { const x = A.propies.get(k); return `<div class="${x ? 'on' : ''}"><b>${esc(n)}</b><span>${x ? esc(x.nom) : A.web.has(k) ? 'Publicada: ' + esc(A.web.get(k).nom) : 'Sense fitxer: sona la del mapa'}</span>${x ? `<label>Des del segon<input type="number" inputmode="numeric" min="0" max="999" value="${x.inici || 0}" data-ini="${k}"></label>` : ''}<button data-prova="${k}">Escoltar</button><label class="tr">${x ? 'Canviar' : 'Triar fitxer'}<input type="file" accept="audio/*,.mp3,.m4a,.wav,.aac" data-fit="${k}"></label>${x ? `<button data-lleva="${k}">Llevar</button>` : ''}</div>`; }).join('')}</div><button class="bt fet">Fet</button>`; $('.mus-l', c).scrollTop = y;
      $$('[data-prova]', c).forEach(b => b.onclick = () => A.musica(b.dataset.prova, 0.6));
      $$('[data-fit]', c).forEach(i => i.onchange = async () => { const f = i.files[0]; if (!f) return; try { await A.posaPropia(i.dataset.fit, f); await A.musica(null, 0.2); await A.musica(i.dataset.fit, 0.4); } catch (e) { api.fes('avis', { text: e.message || "No s'ha pogut usar este fitxer.", to: 'error' }); } dib(); });
      $$('[data-ini]', c).forEach(i => i.onchange = async () => { await A.iniciPropia(i.dataset.ini, +i.value || 0); await A.musica(null, 0.2); A.musica(i.dataset.ini, 0.4); });
      $$('[data-lleva]', c).forEach(b => b.onclick = async () => { await A.llevaPropia(b.dataset.lleva); await A.musica(null, 0.2); A.musica(b.dataset.lleva, 0.4); dib(); });
      $('.fet', c).onclick = () => { d.remove(); A.musica('inici'); torna(); }; };
    A.carregaPropies().finally(dib); zona.append(d);
  };
  const recorregut = () => {
    const d = nou('<div class="regals ruta-d"><div></div></div>'), c = d.firstElementChild;
    const dib = () => { const S = api.S(), P = S.cfg.proves, n = ruta(S).length, es = m => JSON.stringify(provesDe(S, m)) === JSON.stringify(P); c.innerHTML = `<h2>Quantes etapes voleu fer?</h2><div class="xips"><button data-m="expres" class="${es('expres') ? 'on' : ''}">Exprés: 6 etapes</button><button data-m="complet" class="${es('complet') ? 'on' : ''}">Complet: 9 etapes</button></div><p>O toca les etapes per a posar-les o llevar-les.</p><div class="et-l">${P.map((p, i) => { const t = TERRITORIS.find(x => x.id === p.id); return `<button data-i="${i}" aria-pressed="${p.activa}" class="${p.activa ? 'on' : ''}"><img src="${recurs(`images/${t.escena}.webp`)}" alt=""><span><b>${esc(t.nom)}</b><small>${esc(t.prova)}</small></span></button>`; }).join('')}</div><div class="et-p"><span>${n} ${n === 1 ? 'etapa' : 'etapes'}, uns ${minuts(api.remot ? { ...S, remot: true } : S)} minuts</span><button class="bt">Fet</button></div>`;
      $$('[data-m]', c).forEach(b => b.onclick = () => { api.so('clic'); api.fes('cfg', { cami: 'proves', valor: provesDe(api.S(), b.dataset.m) }); dib(); });
      $$('[data-i]', c).forEach(b => b.onclick = () => { const p = api.S().cfg.proves[b.dataset.i]; if (p.activa && ruta(api.S()).length < 2) return; api.so('clic'); api.fes('cfg', { cami: `proves.${b.dataset.i}.activa`, valor: !p.activa }); dib(); });
      $('.bt', c).onclick = () => { d.remove(); torna(); }; };
    dib(); zona.append(d);
  };
  const regals = () => {
    const S = api.S(), c = S.cfg.regals, n = api.remot ? Math.max(3, S.cfg.places) : Math.min(8, Math.max(3, S.jugadors.length)), d = nou(`<div class="regals"><div><h2>On està cada regal?</h2><p>Que no mire ningú: configura-ho abans de projectar.</p><div class="rg-l">${Array.from({ length: n }, (_, i) => `<div><b>${i + 1}</b><input maxlength="30" data-t="noms.${i}" value="${esc(c.noms[i])}" aria-label="Regal ${i + 1}"><select data-t="llocs.${i}" aria-label="Ubicació ${i + 1}">${[...new Set([...LLOCS, c.llocs[i], ''])].map(x => `<option value="${esc(x)}" ${x === c.llocs[i] ? 'selected' : ''}>${esc(x || 'Sense ubicació')}</option>`).join('')}</select></div>`).join('')}</div><button class="bt">Fet</button></div></div>`);
    $$('[data-t]', d).forEach(i => i.onchange = () => api.fes('cfg', { cami: 'regals.' + i.dataset.t, valor: i.value.trim() })); $('.bt', d).onclick = () => { document.activeElement?.blur(); d.remove(); torna(); }; zona.append(d);
  };
  const places = () => {
    const d = nou('<div class="regals ruta-d pl-d"><div></div></div>'), c = d.firstElementChild;
    const dib = () => { const n = api.S().cfg.places; c.innerHTML = `<h2>Quants participants sou?</h2><div class="xips pl-x">${[2, 3, 4, 5].map(x => `<button data-n="${x}" class="${x === n ? 'on' : ''}">${x}</button>`).join('')}</div><p>Cada u entra amb el seu mòbil i tria el seu personatge.</p><button class="bt">Fet</button>`; $$('[data-n]', c).forEach(b => b.onclick = () => { api.so('clic'); api.fes('cfg', { cami: 'places', valor: +b.dataset.n }); dib(); }); $('.bt', c).onclick = () => { d.remove(); torna(); }; };
    dib(); zona.append(d);
  };
  const S = api.S(), d = nou(api.remot ? `<div class="regals menu-d"><div><h2>Ajustos de la partida</h2><p>La resta es configura des del PC, en ${esc(location.host)}/admin</p><div class="menu-l tres"><button data-z="places"><b>Participants</b><small>${S.cfg.places} persones</small></button><button data-z="etapes"><b>Etapes</b><small>${ruta(S).length} activades, uns ${minuts({ ...S, remot: true })} minuts</small></button><button data-z="regals"><b>Regals</b><small>Compte: es vorà on estan amagats</small></button></div><button class="bt">Tancar</button></div></div>` : `<div class="regals menu-d"><div><h2>Zona del presentador</h2><p>Configura-ho abans de projectar la pantalla.</p><div class="menu-l"><button data-z="regals"><b>Regals</b><small>Què guanya cada lloc i on està</small></button><button data-z="etapes"><b>Etapes</b><small>${ruta(S).length} activades, uns ${minuts(S)} minuts</small></button><button data-z="musica"><b>Música</b><small>Un tema per a cada moment</small></button><button data-z="pin"><b>Canviar el PIN</b><small>Quatre xifres noves</small></button></div><button class="bt">Tancar</button></div></div>`);
  $('.bt', d).onclick = () => d.remove();
  $$('[data-z]', d).forEach(b => b.onclick = () => { api.so('clic'); d.remove(); if (b.dataset.z === 'pin') { esborraPin(); obriConfigurador(zona, api); } else ({ regals, etapes: recorregut, musica, places })[b.dataset.z](); });
  zona.append(d);
}
