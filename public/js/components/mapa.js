// Mapa interactiu: càmera, ruta il·luminada, medallons i grup de viatgers
import { TERRITORIS, OBJECTES } from '../data/mon.js';
import { estatLloc } from '../core/progres.js';
import { G } from '../core/grafics.js';
import { recurs, esc, nou, $, $$, espera } from '../utils/utils.js';
import { retrat, icona, sols } from './comuns.js';
const ESTAT = { completada: 'Completada', disponible: 'Disponible', bloquejada: 'Bloquejada', saltada: 'Saltada' };
const corba = (a, b, k) => { const mx = (a[0] + b[0]) / 2, my = (a[1] + b[1]) / 2, dx = b[0] - a[0], dy = b[1] - a[1], s = k % 2 ? 0.2 : -0.2; return `M${a[0]} ${a[1]}Q${mx - dy * s} ${my + dx * s} ${b[0]} ${b[1]}`; };
export const mapa = {
  escena: null, trans: 'mapa',
  munta(el, S, api) {
    const L = S.ruta.map(id => TERRITORIS.find(t => t.id === id)), P = [[150, 215], ...L.map(t => [t.x, t.y])], act = L[S.loc];
    el.innerHTML = `<div class="mapa-cam"><img class="mapa-img" src="${recurs('maps/terra-mitjana.webp')}" alt="Mapa de la Terra Mitjana" draggable="false"><svg class="ruta" viewBox="0 0 1920 1080">${L.map((t, i) => { const d = corba(P[i], P[i + 1], i), f = i < S.loc; return `<path class="cami ${f ? 'fet' : ''}" d="${d}"/>${f || i === S.loc ? `<path class="llum ${f ? 'fet' : 'nou'}" pathLength="1" d="${d}"/>` : ''}`; }).join('')}</svg>
      ${L.map((t, i) => { const e = estatLloc(S, t.id), g = S.jugadors.find(j => j.conquestes.includes(t.id)); return `<div class="lloc ${e} ${t.final ? 'gran' : ''}" data-id="${t.id}" style="left:${t.x}px;top:${t.y}px;--i:${i}"><div class="medalla" style="background-image:url('${recurs(`images/${t.escena}.webp`)}')"></div>${e === 'bloquejada' ? '<svg class="pany" viewBox="0 0 24 24"><path d="M6 11V8a6 6 0 0 1 12 0v3h1v11H5V11Zm3 0h6V8a3 3 0 0 0-6 0Z"/></svg>' : ''}${e === 'completada' && g ? `<div class="conq">${retrat(g)}</div>` : ''}<span>${esc(t.nom)}</span></div>`; }).join('')}
      <div class="grup" style="left:${P[S.loc][0]}px;top:${P[S.loc][1]}px">${S.jugadors.slice(0, 6).map((j, i) => `<div style="--k:${i}">${retrat(j)}</div>`).join('')}</div></div><div class="vinyeta"></div>
      <aside class="fitxa-lloc"><img src="${recurs(`images/${act.escena}.webp`)}" alt=""><div><h2>${esc(act.nom)}</h2><p>${esc(act.text)}</p><dl><dt>Prova</dt><dd>${esc(act.prova)}</dd><dt>Recompensa</dt><dd class="rec">${icona(act.objecte)}${esc(OBJECTES[act.objecte].nom)}</dd><dt>Estat</dt><dd>${ESTAT[estatLloc(S, act.id)]}</dd></dl>${sols('<button class="bt" data-a="seguent">Viatjar</button>')}</div></aside>`;
    const cam = $('.mapa-cam', el), fit = $('.fitxa-lloc', el), grup = $('.grup', el), llum = $('.llum.nou', el), cami = llum || $$('.cami', el)[S.loc]; let viu = true, k = 0, viatjant = false; const dreta = act.x < 1000; fit.classList.add(dreta ? 'dre' : 'esq');
    const mou = (x, y, z, ms, dx = 0) => { cam.style.transition = `transform ${ms}ms cubic-bezier(.5,0,.2,1)`; const px = Math.min(0, Math.max(1920 - 1920 * z, 960 + dx - x * z)), py = Math.min(0, Math.max(1080 - 1080 * z, 540 - y * z)); cam.style.transform = `translate(${px}px,${py}px) scale(${z})`; };
    const segueix = (p, z) => { const px = Math.min(0, Math.max(1920 - 1920 * z, 960 - p.x * z)), py = Math.min(0, Math.max(1080 - 1080 * z, 540 - p.y * z)); cam.style.transition = 'none'; cam.style.transform = `translate(${px}px,${py}px) scale(${z})`; };
    llum.style.strokeDashoffset = 1; mou(960, 540, 1, 0);
    (async () => { await espera(1300); if (!viu || viatjant) return; const m = $(`[data-id="${act.id}"]`, el); m.classList.add('obri'); api.so('desbloqueig', S.loc ? 1 : 0.6); api.espurnes($('.medalla', m), 60); await espera(900); if (!viu || viatjant) return; mou(act.x, act.y, 1.32, 1900, dreta ? -330 : 330); fit.classList.add('visible'); })();
    setTimeout(() => { if (viu && !viatjant) fit.classList.add('visible'); }, 3200); // el botó ix sempre, encara que falle l'animació
    // Mode fluid: el recorregut es calcula una vegada i la gràfica mou la càmera i el grup
    let anims = [];
    const viatjaFluid = async () => {
      if (viatjant) return; viatjant = true; fit.classList.remove('visible'); el.classList.add('viatjant'); const n = cami.getTotalLength(), a = cami.getPointAtLength(0), Z = 1.5, N = 24, d = 3000 * (S.cfg.reduides ? 0.6 : 1); mou(a.x, a.y, Z, 800); await espera(850); if (!viu) return;
      const c = p => `translate(${Math.min(0, Math.max(1920 - 1920 * Z, 960 - p.x * Z))}px,${Math.min(0, Math.max(1080 - 1080 * Z, 540 - p.y * Z))}px) scale(${Z})`, P = Array.from({ length: N + 1 }, (_, i) => { const q = i / N; return cami.getPointAtLength(n * (q < 0.5 ? 2 * q * q : 1 - (-2 * q + 2) ** 2 / 2)); }); cam.style.transition = 'none';
      const o = { duration: d, fill: 'forwards', easing: 'linear' }; anims = [cam.animate(P.map(p => ({ transform: c(p) })), o), grup.animate(P.map(p => ({ transform: `translate(${p.x - a.x}px,${p.y - a.y}px)` })), o)]; if (api.S().pausa) anims.forEach(x => x.pause());
      anims[1].finished.then(() => { if (!viu) return; llum.classList.add('ences'); llum.style.strokeDashoffset = 0; api.espurnes(grup, 60); api.so('fi', 0.55); }, () => {});
    };
    const viatja = async () => {
      if (G.lleu) return viatjaFluid(); if (viatjant) return; viatjant = true; fit.classList.remove('visible'); el.classList.add('viatjant'); const n = cami.getTotalLength(), a = cami.getPointAtLength(0); mou(a.x, a.y, 1.9, 900); await espera(950); const t0 = performance.now(), d = 3000 * (S.cfg.reduides ? 0.6 : 1); let pas = 0;
      const f = t => { if (!viu) return; if (api.S().pausa) { k += 16; } const q = Math.min(1, Math.max(0, t - t0 - k) / d), e = q < 0.5 ? 2 * q * q : 1 - (-2 * q + 2) ** 2 / 2, p = cami.getPointAtLength(n * e); grup.style.left = p.x + 'px'; grup.style.top = p.y + 'px'; llum.style.strokeDashoffset = 1 - e; segueix(p, 1.9 + q * 0.9); if (Math.floor(q * 9) > pas) { pas++; api.so('batec', 0.35); } if (q < 1) requestAnimationFrame(f); else { api.espurnes(grup, 80); api.so('fi', 0.55); } }; requestAnimationFrame(f);
    };
    if (S.fase === 'viatge') viatja();
    return { update(S) { if (S.fase === 'viatge') viatja(); anims.forEach(x => { if (S.pausa) x.pause(); else if (x.playState === 'paused') x.play(); }); }, destrueix() { viu = false; } };
  },
};
