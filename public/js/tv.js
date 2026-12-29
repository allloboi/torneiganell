// Vista TV / espectacle: conté el motor, dibuixa les pantalles i escolta el presentador
import { Motor } from './core/motor.js';
import { Audio } from './audio/audio.js';
import { Escena } from './animations/escena.js';
import { Particules } from './animations/particules.js';
import { Transicions } from './animations/transicions.js';
import { PANTALLES, musicaDe } from './components/pantalles.js';
import { htmlLateral } from './components/classificacio.js';
import { icona, retrat } from './components/comuns.js';
import { OBJECTES } from './data/mon.js';
import { actual } from './core/progres.js';
import { obriConfigurador } from './components/configurador.js';
import * as Nuvol from './core/nuvol.js';
import { G, volFluid, posaFluid, avanca } from './core/grafics.js';
import { FonsFluid } from './animations/fons-fluid.js';
import { esborraBanc, recupera } from './core/persistencia.js';
import { demanaPin } from './components/configurador.js';
import { SalaTV, hiHaServidor } from './mobils/sala.js';
import { EDICIO } from './data/familia.js';
import { bancInicial } from './data/preguntes.js';
import { estatInicial } from './core/estat.js';
import { errorGuardat } from './core/persistencia.js';
import { $, $$, esc, nou, espera } from './utils/utils.js';

const TACTIL = matchMedia('(pointer:coarse)').matches;
export function engegaTV(canal) {
  document.body.className = TACTIL ? 'tv tactil' : 'tv';
  document.body.innerHTML = `<canvas id="fons"></canvas><div id="escenari"><div id="pantalla"></div><aside id="lateral" aria-hidden="true"></aside><div id="objecte"></div><div id="avis" role="status"></div><div id="pausa" hidden><h1>Pausa</h1><p>La companyia descansa. Bon moment per a un segon torró.</p></div><div id="ordres" hidden></div></div><canvas id="part"></canvas><div id="trans"></div><nav id="barra"><button data-b="so" title="So (M)"></button><button data-b="ple" title="Pantalla completa (F)"><svg viewBox="0 0 24 24"><path d="M4 9V4h5M20 9V4h-5M4 15v5h5M20 15v5h-5"/></svg></button><button data-b="pres" title="Panell del presentador (O)"><svg viewBox="0 0 24 24"><path d="M3 5h18v11H3ZM8 21h8M12 16v5"/></svg><span>Presentador</span></button><button data-b="clau" title="Zona del presentador" aria-label="Zona del presentador"><svg viewBox="0 0 24 24"><path d="M6 11h12v9H6ZM8.500 11V8a3.500 3.500 0 0 1 7 0v3M12 14.500v2"/></svg></button></nav><div id="porta-inici"></div><div id="xarxa">Sense connexió amb els mòbils. Reconnectant…</div><div id="gira"><svg viewBox="0 0 100 100"><rect x="34" y="14" width="32" height="60" rx="6"/><path d="M14 62a40 40 0 0 0 30 28M44 90l-9-7M44 90l-8 7"/></svg><p>Gira el mòbil en horitzontal</p><small>Si no canvia, lleva el bloqueig de rotació.</small></div>`;
  const esc_ = $('#escenari'); let escena; const pant = $('#pantalla'), audio = new Audio(), part = (posaFluid(volFluid(recupera()?.cfg.grafics)), escena = G.lleu ? new FonsFluid($('#fons')) : new Escena($('#fons')), new Particules($('#part')));
  const mida = () => { const k = (document.body.classList.toggle('mobil', TACTIL && Math.min(innerWidth, innerHeight) < 600), Math.min(esc_.parentElement.clientWidth / 1920, innerHeight / 1080)); esc_.style.transform = `translate(-50%,-50%) scale(${k})`; document.documentElement.style.setProperty('--k', k); }; mida(); addEventListener('resize', mida); addEventListener('orientationchange', () => setTimeout(() => { scrollTo(0, 0); dispatchEvent(new Event('resize')); }, 350)); document.addEventListener('focusout', () => setTimeout(() => scrollTo(0, 0), 60)); addEventListener('pointerdown', () => audio.desperta()); document.addEventListener('visibilitychange', () => { if (!document.hidden) audio.desperta(); });
  if (!document.documentElement.requestFullscreen) $('[data-b="ple"]').hidden = true;
  let motor, revT = 0, estR = '', clau = '', sala = null, canviT = 0, ultObj = 0, ultAvis = 0, vistPres = 0, llesta = false, durant = false;
  const connectat = () => Date.now() - vistPres < 7000;
  const api = {
    S: () => motor.S, fes: (a, d) => motor.fes(a, d), so: (n, v, r) => audio.so(n, v, r), musica: (n, f) => audio.musica(n, f), audio, queda: () => motor.queda(), topAposta: j => motor.topAposta(j), particules: part, reduides: () => motor.S.cfg.reduides,
    espurnes: (el, n, c, f) => el && part.esclat(el, n, c, f), fragment: (q, f) => audio.fragment(q, (on, e) => { f?.(on); if (e) motor.fes('avis', { text: "No s'ha pogut reproduir este fragment. Demana al presentador que canvie la pregunta.", to: 'error' }); }), pararFragment: () => { audio.pararFragment(); audio.duck(1, 1.2); }, confirma,
  };
  api.quedaRonda = () => motor.quedaRonda(); api.servidor = () => srv; api.creaSala = () => sales.crea(); api.xarxa = () => sales.estat; api.ajustos = () => obriConfigurador(esc_, api); const srv = hiHaServidor(); let sales, remot = false, dins = false, enll = null, vistaCfg = '', desa = null;
  srv.then(si => { if (si) { remot = true; api.remot = true; document.body.classList.add('remot'); } });
  const trans = new Transicions($('#trans'), api);
  function confirma(t) { return new Promise(ok => { const d = nou(`<div class="dialeg"><div><p>${esc(t)}</p><button class="bt" data-r="1">Sí</button><button class="bt sec" data-r="">No</button></div></div>`); esc_.append(d); $('.sec', d).focus(); d.onclick = e => { const b = e.target.closest('[data-r]'); if (b) { d.remove(); ok(!!b.dataset.r); } }; }); }
  const val = (x, S) => typeof x === 'function' ? x(S) : x;
  const clauDe = S => { const f = S.fase === 'viatge' ? 'mapa' : S.fase === 'fi' ? 'cerimonia' : S.fase; return f + '|' + (PANTALLES[S.fase].clau?.(S) ?? '') + '|' + S.id; };

  function munta() {
    const S = motor.S, P = PANTALLES[S.fase]; clau = clauDe(S); sala?.destrueix?.(); part.ambient(null);
    const el = nou(`<section class="pant p-${S.fase === 'fi' ? 'cerimonia' : S.fase === 'viatge' ? 'mapa' : S.fase}"></section>`); if (['intro', 'apostes', 'torn', 'joc', 'ronda', 'cofre'].includes(S.fase)) { const t = actual(S); el.style.setProperty('--ac', t.color); el.dataset.lloc = t.id; }
    pant.replaceChildren(el); sala = P.munta(el, S, api); canviT = performance.now(); fons(S);
  }
  function fons(S) { const P = PANTALLES[S.fase], e = val(P.escena, S), t = S.ruta.length && ['intro', 'apostes', 'torn', 'joc', 'ronda'].includes(S.fase) ? actual(S) : null; if (e) escena.canvia(e); escena.to(Math.min(1, (P.fosc ?? 1) * ({ lothlorien: 1.7, mordor: 1.6, moria: 1.4, desti: 1.25 }[e] || 1)), P.lod ?? 0); part.dens = ['joc', 'ronda'].includes(S.fase) ? 0.35 : 1; part.ambient(P.part ?? t?.part ?? null); $('#fons, .fons-pla').classList.toggle('ocult', S.fase === 'mapa' || S.fase === 'viatge'); }
  function so_(S) {
    const m = musicaDe(S); if (m !== 'ceremonia') audio.musica(m); // el podi canvia la música quan es revela el guanyador
    const n = S.ruta[S.loc] && ['mapa', 'viatge'].includes(S.fase) ? actual(S) : null; if (n) { audio.precarrega(n.id); escena.carrega?.(n.escena); }
    if (S.fase === 'joc' && S.repte?.joc === 'musica' && S.repte.estat !== 'revelat' || S.fase === 'ronda' && S.ronda?.joc === 'musica' && S.ronda.estat !== 'revelat') audio.duck(0, 0.3); else audio.duck(S.pausa ? 0.35 : S.fase === 'joc' && S.repte?.estat === 'bloquejat' ? 0.25 : 1, 0.6);
  }
  /** Canvia al mode fluid en marxa (el camí invers val en tornar a obrir la pantalla) */
  function fluid(v) { if (v === G.lleu || !v) return; const e = escena; posaFluid(true); escena = new FonsFluid(e.div || $('#fons')); escena.f = e.fT; escena.l = e.lT; if (e.nom) escena.canvia(e.nom); e.gl?.getExtension('WEBGL_lose_context')?.loseContext(); part.mida(); }
  async function mostra() {
    const S = motor.S; if (S.cfg.grafics !== mostra.gr) { mostra.gr = S.cfg.grafics; if (volFluid(S.cfg.grafics)) fluid(true); } document.body.classList.toggle('reduides', S.cfg.reduides); escena.redu = part.redu = S.cfg.reduides; if (JSON.stringify(S.cfg.audio) !== JSON.stringify(audio.cfg)) audio.ajusta(S.cfg.audio); botoSo(S);
    $('#pausa').hidden = !S.pausa; const lat = $('#lateral'), ob = S.capa === 'classificacio'; if (ob) lat.innerHTML = htmlLateral(S); lat.classList.toggle('obert', ob); lat.setAttribute('aria-hidden', !ob);
    const or = $('#ordres'); if (S.capa === 'instruccions' && S.ruta.length) { const t = actual(S); or.innerHTML = `<div class="rotlle-c"><h2>${esc(t.prova)}</h2><ul>${t.regles.map(x => `<li>${esc(x)}</li>`).join('')}</ul></div>`; or.hidden = false; } else or.hidden = true;
    if (S.ultObjecte && S.ultObjecte.n !== ultObj) { const nou_ = ultObj !== 0 || Date.now() - S.ultObjecte.n < 1500; ultObj = S.ultObjecte.n; if (nou_) usaObjecte(S.ultObjecte); }
    if (S.avis && S.avis.n !== ultAvis) { ultAvis = S.avis.n; const a = $('#avis'); a.textContent = S.avis.text; a.className = 'on ' + S.avis.to; clearTimeout(mostra.t); mostra.t = setTimeout(() => a.className = '', 4200); }
    const er = S.fase + S.repte?.n + S.repte?.estat; if (er !== estR) { estR = er; revT = performance.now(); }
    document.body.classList.toggle('configurable', ['inici', 'config', 'sala'].includes(S.fase));
    if (S.musRev && S.musRev !== mostra.mus) { mostra.mus = S.musRev; audio.recarregaPropies(); }
    const km = JSON.stringify(S.cfg.musica || {}); if (km !== mostra.km) { mostra.km = km; audio.aplicaTria(S.cfg.musica || {}); }
    if (!llesta) return;
    if (clauDe(S) !== clau) { if (durant) return; const de = clau.split('|')[0], P = PANTALLES[S.fase]; let t = val(P.trans, S); durant = true; so_(S); await trans.fes(t, munta); durant = false; if (clauDe(motor.S) !== clau) mostra(); else { sala?.update?.(motor.S); so_(motor.S); } return; }
    if (!durant) { sala?.update?.(S); so_(S); }
  }
  function usaObjecte(o) { const j = motor.jug(o.jugador); if (!j) return; const d = $('#objecte'); d.innerHTML = `<div class="us-obj ${OBJECTES[o.objecte].llegendari ? 'lleg' : ''}"><div class="raigs"></div>${retrat(j)}${icona(o.objecte)}<div><small>${esc(j.nom)} usa</small><h2>${esc(OBJECTES[o.objecte].nom)}</h2><p>${esc(o.text)}</p></div></div>`; audio.so('comodi'); setTimeout(() => api.espurnes($('.icona', d), 80), 350); clearTimeout(usaObjecte.t); usaObjecte.t = setTimeout(() => d.replaceChildren(), 2900); }
  function botoSo(S) { const m = S.cfg.audio.mut; $('[data-b="so"]').innerHTML = `<svg viewBox="0 0 24 24"><path d="M4 9v6h4l6 5V4L8 9Z"/>${m ? '<path d="M17 9l5 6M22 9l-5 6"/>' : '<path d="M17 8q3 4 0 8M19.500 5q5 7 0 14"/>'}</svg>`; }

  motor = new Motor((tipus, extra) => { if (tipus === 'banc') { canal.envia('banc', motor.banc); enll?.envia('banc', motor.banc); desa?.({ banc: extra?.reinicia ? null : motor.banc }); return; } const kc = JSON.stringify(motor.S.cfg); if (desa && kc !== vistaCfg) desa({ cfg: motor.S.cfg }); vistaCfg = kc; enll?.envia('estat', { S: motor.S, guardat: !errorGuardat }); if (!remot) canal.envia('estat', { S: motor.S, guardat: !errorGuardat }); sales?.sincronitza(); mostra(); });
  sales = new SalaTV(motor, () => { document.body.classList.toggle('sense-xarxa', !!motor.S.mobils && sales.estat !== 'dins'); if (llesta) sala?.update?.(motor.S); });
  canal.escolta((t, d) => { if (t === 'hola') { const nou_ = !connectat(); vistPres = Date.now(); if (!motor.S.mobils && !remot) document.body.classList.add('amb-presentador'); if (nou_ || d?.demana) { canal.envia('estat', { S: motor.S, guardat: !errorGuardat }); canal.envia('banc', motor.banc); } canal.envia('viva', { llesta, so: audio.llest }); } if (t === 'acció') motor.fes(d.a, d.d); if (t === 'adeu') vistPres = 0; });

  // Mode publicat: la TV demana el PIN, llegix la configuració del servidor i s'enllaça amb l'Admin
  async function entraRemot() {
    for (let e = null; !dins;) {
      let x; try { x = await Nuvol.estatPin(); } catch { if (!await confirma('No es pot connectar amb el servidor. Tornar-ho a provar?')) return false; continue; }
      if (x.dins) { dins = true; break; }
      const p = await demanaPin(esc_, api, x.pin ? 'Només el presentador' : 'Crea el PIN del presentador', e || (x.pin ? 'Escriu el PIN per a obrir el joc.' : 'Quatre xifres. El mateix PIN servirà per a l\'Admin.')); if (!p) return false;
      if (!x.pin) { const q = await demanaPin(esc_, api, 'Repetix el PIN', 'Per a estar segurs.'); if (q !== p) { e = 'Els dos PIN no coincidien. Torna-ho a provar.'; continue; } }
      try { await Nuvol.entra(p, !x.pin); dins = true; } catch (er) { e = er.message; api.so('error', 0.6); }
    }
    try { const c = await Nuvol.llegeixConfig(); if (['inici', 'config', 'sala'].includes(motor.S.fase) && !c.nova) motor.S.cfg = c.cfg; if (c.banc) motor.banc = c.banc; else if (!c.nova) { esborraBanc(); motor.banc = bancInicial(); } } catch (e) { console.warn('Configuració', e); motor.avis("No s'ha pogut llegir la configuració de l'Admin.", 'error'); }
    vistaCfg = JSON.stringify(motor.S.cfg); desa = Nuvol.guardador(e => e && console.warn('No es pot guardar la configuració', e.message));
    enll = new Nuvol.Enllac('tv', (t, d) => { if (t === 'hola') { enll.envia('estat', { S: motor.S, guardat: !errorGuardat }); enll.envia('banc', motor.banc); } if (t === 'acció') motor.fes(d.a, d.d); }, n => { if (n) { enll.envia('estat', { S: motor.S, guardat: !errorGuardat }); enll.envia('banc', motor.banc); } });
    return true;
  }
  const obrePres = () => { if (remot) return; const w = open(location.pathname + location.search + '#presentador', 'presentador', 'width=1240,height=860'); canal.afigFinestra(w); };
  const ple = () => document.fullscreenElement ? document.exitFullscreen() : document.documentElement.requestFullscreen?.().catch(() => {});
  $('#barra').onclick = e => { const b = e.target.closest('[data-b]')?.dataset.b; if (b === 'so') { audio.engega(); motor.fes('cfg', { cami: 'audio.mut', valor: !motor.S.cfg.audio.mut }); } if (b === 'ple') ple(); if (b === 'pres') obrePres(); if (b === 'clau' && ['inici', 'config', 'sala'].includes(motor.S.fase)) obriConfigurador(esc_, api); };
  pant.addEventListener('click', async e => { const b = e.target.closest('[data-a]'); if (!b || b.disabled) return; if (b.dataset.conf && !await confirma(b.dataset.conf)) return; audio.so('clic'); motor.fes(b.dataset.a, b.dataset.d ? JSON.parse(b.dataset.d) : {}); });
  addEventListener('keydown', e => {
    if (!llesta || e.repeat || e.ctrlKey || e.metaKey || e.altKey) return; if (/^(INPUT|TEXTAREA|SELECT)$/.test(e.target.tagName) && e.target.type !== 'range' || $('.dialeg,.regals')) return; const k = e.key.toLowerCase(), S = motor.S;
    if (k === ' ' || k === 'enter') { if (e.target.tagName === 'BUTTON' && !e.target.closest('.p-joc') && k === 'enter') return; e.preventDefault(); if (S.fase === 'joc' && S.repte.estat === 'actiu') { sala?.polsa?.(); return; } if (connectat() || durant || performance.now() - canviT < 900) return; if (S.fase === 'joc' && (S.repte.estat !== 'revelat' || performance.now() - revT < 1600)) return; if (['config', 'sala', 'apostes', 'inici', 'fi', 'cerimonia', 'presentacio', 'viatge'].includes(S.fase)) return; motor.fes('seguent'); return; }
    if (k === 'f' && !(S.fase === 'joc' && S.repte.joc === 'rapid')) return ple(); if (k === 'm') return $('[data-b="so"]').click(); if (k === 'o') return obrePres(); if (k === 'p') return motor.fes('pausa'); if (k === 'c' && S.fase !== 'joc') return motor.fes('capa', { nom: 'classificacio' }); if (S.fase === 'joc' && S.repte.estat === 'actiu' && !S.pausa) sala?.tecla?.(k);
  });
  let mou; addEventListener('pointermove', () => { document.body.classList.add('cursor'); clearTimeout(mou); mou = setTimeout(() => document.body.classList.remove('cursor'), 2600); });
  addEventListener('beforeunload', () => canal.envia('tv-tancada'));

  // Bucle principal, amb reducció automàtica d'efectes si no s'arriba a un ritme fluid
  let ultHid = performance.now(); document.addEventListener('visibilitychange', () => { ultHid = performance.now(); });
  let ant = performance.now(), acum = 0, n = 0, baix = 0;
  const bucle = t => {
    requestAnimationFrame(bucle); const dt = Math.min(100, t - ant); ant = t; if (!G.lleu) escena.dibuixa(t, dt); part.dibuixa(dt); if (!durant || motor.S.fase === 'joc') sala?.frame?.(t, dt);
    if (!G.lleu && !document.hidden && t - ultHid > 3000) { acum += dt; if (++n === 90) { const m = acum / n; n = acum = 0; if (m > 26) { if (baix > 4 && m > 40 && motor.S.cfg.grafics !== 'complet') { fluid(true); return; } if (++baix >= 2 && escena.q > 0.46) { baix = 0; escena.qualitat(escena.q - 0.25); part.nivell = Math.max(0.3, part.nivell - 0.3); } } else baix = 0; } }
  }; requestAnimationFrame(bucle);
  setInterval(() => { document.body.classList.toggle('amb-presentador', connectat() && !motor.S.mobils && !remot); if (llesta && !durant) motor.tic(); }, 100);
  setInterval(() => canal.envia('viva', { llesta, so: audio.llest }), 2000);

  // Porta d'entrada: fa falta un clic perquè el navegador permeta el so
  const S0 = motor.S, por = $('#porta-inici'), rep = motor.represa && S0.jugadors.length;
  escena.canvia('portada'); escena.to(0.35, 3);
  por.innerHTML = `<b class="edicio">${EDICIO}</b><div><img src="${icona('anell').match(/src="([^"]+)"/)[1]}" alt=""><h1>El Torneig de l'Anell</h1>${rep ? `<p>Hi ha una partida a mitges: ${S0.jugadors.map(j => esc(j.nom)).join(', ')}.</p><button class="bt gran" data-p="continua">Continuar la partida</button><button class="bt sec" data-p="nova">Començar de nou</button>` : '<p>Puja el volum i apaga els llums.</p><button class="bt gran" data-p="entra">Entrar</button>'}<p class="soc-j" hidden>Pantalla de la tele. <a href="/admin">Admin</a> · <a href="/jugador">Sóc participant</a></p></div>`;
  avanca(['images/anell3d.webp', 'images/raigs.webp', 'images/pergami.webp', 'images/pedra.webp', 'images/fusta.webp', 'maps/terra-mitjana.webp', ...Object.keys(OBJECTES).map(o => `icons/${o}.svg`)]);
  srv.then(si => { const a = $('.soc-j', por); if (si && a) a.hidden = false; });
  por.onclick = async e => { const b = e.target.closest('[data-p]')?.dataset.p; if (!b) return; if (b === 'nova' && !await confirma('Segur que vols esborrar la partida a mitges?')) return; await audio.engega().catch(() => {}); if (!document.fullscreenElement && innerWidth > 900 && !navigator.webdriver) ple(); if (await srv && !await entraRemot()) return; audio.so('comodi', 0.6); if (b === 'nova') { const c = motor.S.cfg; motor.S = estatInicial(); motor.S.cfg = c; } por.classList.add('fora'); setTimeout(() => por.remove(), 900); llesta = true; motor.canvi(); };
  audio.carregaPropies().then(() => audio.propies.has('inici') || audio.deWeb('inici')); // la primera música, a punt abans d'entrar
  if (motor.S.mobils) { if (location.protocol.startsWith('http')) sales.sincronitza(); }
  mostra(); window.__motor = motor; window.__sales = sales; window.__audio = audio; window.__escena = escena;
}
