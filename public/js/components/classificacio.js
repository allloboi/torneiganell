// Classificació animada (pantalla) i panell lateral consultable en qualsevol moment
import { classificacio, visible } from '../core/puntuacio.js';
import { esc, $, $$, compta, espera } from '../utils/utils.js';
import { retrat, inventari, sols, nomFaccio } from './comuns.js';
export const pantallaClass = {
  escena: S => S.ruta[S.loc], fosc: 0.42, lod: 3, trans: 'boira',
  munta(el, S, api) {
    const a = classificacio(S), p = S.previa || a, n = a.length, h = Math.min(118, 770 / n), pos = (l, id) => { const i = l.findIndex(x => x.id === id); return i < 0 ? n - 1 : i; }, mx = Math.max(1, ...a.map(x => x.punts));
    el.innerHTML = `<h1 class="t-pant">Classificació</h1><div class="class" style="height:${n * h}px;--h:${h}px">${S.jugadors.map(j => { const i0 = pos(p, j.id), v0 = p[i0]?.id === j.id ? p[i0].punts : 0; return `<div class="fila-c" data-id="${j.id}" data-de="${v0}" style="transform:translateY(${i0 * h}px)"><b class="pos">${i0 + 1}</b>${retrat(j)}<div class="nom"><strong>${esc(j.nom)}</strong><small>${esc(nomFaccio(j))} · ${j.conquestes.length} ${j.conquestes.length === 1 ? 'territori' : 'territoris'}</small></div><div class="barra"><i style="width:${v0 / mx * 100}%"></i></div><div class="objs">${inventari(j)}</div><span class="mov"></span><b class="pt">${v0}</b></div>`; }).join('')}</div><p class="peu-c">Proves completades: ${Object.keys(S.fetes).length} de ${S.ruta.length}</p>${sols('<button class="bt" data-a="seguent">Continuar el viatge</button>', 'baix')}`;
    let viu = true; (async () => {
      await espera(1100); if (!viu) return; a.forEach(x => { const f = $(`[data-id="${x.id}"]`, el); compta($('.pt', f), +f.dataset.de, x.punts, 1300); $('.barra i', f).style.width = Math.max(0, x.punts / mx * 100) + '%'; }); api.so('xiu', 0.6); await espera(1450); if (!viu) return; let puja = false;
      a.forEach((x, i) => { const f = $(`[data-id="${x.id}"]`, el), i0 = pos(p, x.id), d = i0 - i; f.style.transform = `translateY(${i * h}px)`; $('.pos', f).textContent = i + 1; if (d > 0) { puja = true; f.classList.add('puja'); $('.mov', f).textContent = `▲ ${d}`; } else if (d < 0) { f.classList.add('baixa'); $('.mov', f).textContent = `▼ ${-d}`; } }); if (puja) api.so('espasa'); await espera(1000); if (!viu) return; $$('.puja', el).forEach(f => api.espurnes($('.retrat', f), 34)); const l = $(`[data-id="${a[0].id}"]`, el); l.classList.add('lider'); if (pos(p, a[0].id) !== 0) { api.so('recompensa', 0.8); api.espurnes(l, 70); }
    })();
    return { update() {}, destrueix() { viu = false; } };
  },
};
export const htmlLateral = S => `<h2>${S.congelat ? 'Abans de la final' : 'Classificació'}</h2>${visible(S).map((x, i) => { const j = S.jugadors.find(y => y.id === x.id); return j ? `<div class="lat"><b>${i + 1}</b>${retrat(j)}<div><strong>${esc(j.nom)}</strong><span>${inventari(j)}</span></div><em>${x.punts}</em></div>` : ''; }).join('')}`;
