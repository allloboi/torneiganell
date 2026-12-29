// Cerimònia: construcció del podi, revelació individual, corona, confeti i focs artificials
import { titol } from '../data/mon.js';
import { regal } from '../core/regals.js';
import { esc, nou, $, $$, compta, espera } from '../utils/utils.js';
import { retrat, icona, sols } from './comuns.js';
const PIN = '<svg viewBox="0 0 24 24"><path d="M12 2a7 7 0 0 0-7 7c0 5 7 13 7 13s7-8 7-13a7 7 0 0 0-7-7Zm0 9.500a2.500 2.500 0 1 1 0-5 2.500 2.500 0 0 1 0 5Z"/></svg>';
const ROM = ['I', 'II', 'III'];
export const podi = {
  escena: 'cerimonia', fosc: 0.5, trans: 'llum',
  munta(el, S, api) {
    el.classList.add('cer');
    el.innerHTML = `<div class="focus"><i></i><i></i><i></i></div><header class="cer-t"><h1></h1><p></p></header><div class="altres esq"></div><div class="altres dre"></div><div class="podi">${[1, 0, 2].map(i => `<div class="esglao e${i + 1}" data-p="${i + 1}"><div class="qui"></div><div class="bloc"><b>${ROM[i]}</b><div class="info"></div></div></div>`).join('')}</div><div class="terra"></div><footer class="cer-peu"></footer>`;
    const T = $('.cer-t h1', el), t2 = $('.cer-t p', el), F = $('.focus', el); let viu = true, fet = -2, timer = null; const jug = id => api.S().jugadors.find(j => j.id === id), rg = pos => regal(api.S(), pos);
    const text = (a, b = '') => { T.textContent = a; t2.textContent = b; for (const x of [T, t2]) x.animate([{ opacity: 0, transform: 'translateY(26px) scale(.96)', filter: 'blur(10px)' }, { opacity: 1, transform: 'none', filter: 'blur(0)' }], { duration: 900, easing: 'cubic-bezier(.2,.8,.2,1)', fill: 'backwards' }); };
    const targeta = (x, anim) => { const j = jug(x.id); if (!j) return; const c = nou(`<div class="targ ${anim ? 'entra' : ''}">${retrat(j)}<div><strong>${x.pos}. ${esc(j.nom)}</strong><small>${titol(x.pos - 1, j.g)}</small><span>${x.punts} punts · ${esc(rg(x.pos).nom)}</span>${rg(x.pos).lloc ? `<b class="on">${PIN}${esc(rg(x.pos).lloc)}</b>` : ''}</div></div>`); $(x.pos % 2 ? '.altres.esq' : '.altres.dre', el).prepend(c); return c; };
    const graó = (x, anim) => { const j = jug(x.id), e = $(`.e${x.pos}`, el); if (!j) return; e.classList.add('amunt'); if (!anim) e.classList.add('ja'); $('.qui', e).innerHTML = `${x.pos === 1 ? `<div class="corona">${icona('corona')}</div>` : ''}${retrat(j)}`; $('.info', e).innerHTML = `<strong>${esc(j.nom)}</strong><small>${titol(x.pos - 1, j.g)}</small><span><b class="p">${anim ? 0 : x.punts}</b> punts</span><em>${esc(rg(x.pos).nom)}</em>${rg(x.pos).lloc ? `<div class="on">${PIN}${esc(rg(x.pos).lloc)}</div>` : ''}`; if (anim) setTimeout(() => viu && compta($('.p', e), 0, x.punts, 1500), 900); return e; };
    const revela = async (x, tot) => {
      const g = x.pos <= 3, r = S.cfg.reduides; const nomPos = ['', 'Primer lloc', 'Segon lloc', 'Tercer lloc'][x.pos] || `Lloc número ${x.pos}`;
      el.classList.add('fosc'); F.className = `focus busca`; text(nomPos, x.pos === 1 ? 'Només un nom quedarà gravat en la història…' : x.pos === 2 ? 'A un pas de la glòria…' : ''); const red = await api.so('redoble', x.pos === 1 ? 1 : 0.8); await espera((x.pos === 1 ? 4100 : g ? 3000 : 1700) * (r ? 0.6 : 1)); try { red?.stop(); } catch { /* acabat */ } if (!viu || fet !== tot) return;
      const j = jug(x.id); if (!j) return; el.classList.remove('fosc'); F.className = `focus a${Math.min(4, x.pos)}`; text(j.nom, titol(x.pos - 1, j.g));
      if (!g) { api.so('podi', 0.6); const c = targeta(x, true); api.espurnes($('.retrat', c), 40); return; }
      api.so('podi'); const e = graó(x, true); await espera(850); if (!viu) return; api.espurnes($('.qui', e), 90, x.pos === 1 ? 'or' : 'blau'); api.particules.confeti(x.pos === 1 ? 260 : 70); if (x.pos === 1) triomf(true);
    };
    const triomf = primer => { el.classList.add('triomf'); if (primer) { api.musica(null, 0.6); api.so('guanyador'); setTimeout(() => viu && api.musica('triomf', 1.5), 5400); } if (timer) return; let k = 0; const f = () => { if (!viu) return; api.particules.coet(() => api.so('explosio', 0.5 + Math.random() * 0.4, 0.8 + Math.random() * 0.5)); if (++k % 4 === 0) api.particules.confeti(60); timer = setTimeout(f, k < 24 ? 420 + Math.random() * 600 : 2200 + Math.random() * 2500); }; timer = setTimeout(f, 700); };
    const fi = S => { const g = S.cer.ordre.at(-1), j = jug(g.id); text(j.nom, titol(0, j.g)); F.className = 'focus a1'; $('.cer-peu', el).innerHTML = `<span>Aneu a buscar els regals!</span>${sols('<button class="bt" data-a="nou" data-conf="Començar un torneig nou? Es perdrà esta classificació.">Nou torneig</button><button class="bt sec" data-a="reiniciar" data-conf="Tornar a jugar amb els mateixos participants?">Revenja</button>')}`; };
    const munta = S => { // reconstruïx el que ja s'havia revelat (recàrrega de la pàgina)
      const p = S.fase === 'fi' ? S.cer.ordre.length - 1 : S.cer.pas, qu = S.fase === 'fi' ? p : p - 1; S.cer.ordre.slice(0, Math.max(0, qu + 1)).forEach(x => x.pos > 3 ? targeta(x) : graó(x));
      if (S.fase === 'fi') { fet = 'fi'; triomf(false); fi(S); } };
    munta(S);
    const upd = S => { if (S.fase === 'fi') { if (fet !== 'fi') { fet = 'fi'; const u = S.cer.ordre.at(-1); if (!$('.e1.amunt', el)) { S.cer.ordre.filter(x => !$(`.e${x.pos}.amunt`, el) && x.pos <= 3).forEach(x => graó(x)); triomf(true); } fi(S); } return; } if (S.cer.pas === fet) return; const ant = fet; fet = S.cer.pas; if (fet >= 0 && ant >= 0) { const v = S.cer.ordre[fet - 1]; if (v.pos > 3 ? !$$('.targ strong', el).some(q => q.textContent.startsWith(v.pos + '. ')) : !$(`.e${v.pos}.amunt`, el)) v.pos > 3 ? targeta(v) : graó(v); }
      if (fet < 0) { el.classList.add('fosc'); text("L'Anell ha caigut al foc", 'I ara, la Terra Mitjana vol saber qui mereix la glòria.'); } else revela(S.cer.ordre[fet], fet); };
    if (S.fase !== 'fi') upd(S);
    return { update: upd, destrueix() { viu = false; clearTimeout(timer); } };
  },
};
