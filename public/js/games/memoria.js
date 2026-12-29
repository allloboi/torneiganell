// Les Runes de Gandalf: tres minijocs de memòria i observació
import { atzar, barreja, esc, $, $$, espera } from '../utils/utils.js';
export const RUNES = ['M20 90V10M20 14L62 38L20 56M62 38', 'M22 90V10L60 34L22 58L64 90', 'M42 90V10M16 36L42 10L68 36', 'M22 90V10L62 32V90', 'M42 90V10M18 30L66 66M66 30L18 66', 'M20 10V90M20 50L64 50M64 10V90', 'M42 10L18 34L42 58L66 34ZM42 58V90', 'M20 90V10M20 12L58 30M20 44L58 62', 'M64 10L24 50L64 90', 'M42 10V90M42 30L68 14M42 30L16 14M42 66L68 84M42 66L16 84', 'M20 10L64 90M64 10L20 90M10 50H74', 'M22 10V90H60L42 60'];
export const runa = (i, c = '') => `<svg class="runa ${c}" viewBox="0 0 84 100"><path d="${RUNES[i % RUNES.length]}"/></svg>`;
const TIP = ['llums', 'absent', 'diferencies'];
export const memoria = {
  crea(m, r) {
    r.mini = TIP[(m.S.minijoc + r.ronda) % 3]; const f = r.dif === 'f';
    if (r.mini === 'llums') { r.sec = Array.from({ length: 12 }, () => atzar(6)); r.nivell = f ? 2 : 3; r.ini = r.nivell; r.pos = 0; r.mostra = 0; r.temps = 80; }
    if (r.mini === 'absent') { const n = f ? 7 : 10; r.tauler = barreja([...Array(12).keys()]).slice(0, n); r.falta = atzar(n); const b = r.tauler[r.falta]; r.ops = barreja([b, ...barreja(r.tauler.filter(x => x !== b)).slice(0, 3)]); r.bona = r.ops.indexOf(b); r.orde = barreja(r.tauler.filter(x => x !== b)); r.veu = 7; r.temps = 32; r.fora = []; }
    if (r.mini === 'diferencies') { r.esq = Array.from({ length: 20 }, () => atzar(12)); r.dre = [...r.esq]; r.difs = barreja([...Array(20).keys()]).slice(0, 5); r.difs.forEach(i => { r.dre[i] = (r.esq[i] + 1 + atzar(11)) % 12; }); r.trobades = []; r.errors = 0; r.temps = f ? 60 : 45; }
  },
  reinicia(m, r) { this.crea(m, r); r.queda = r.temps * 1000; },
  comenca(m, r) { if (r.mini === 'llums') r.mostra = 1; },
  accio(m, r, d) {
    if (r.mini === 'llums') { if (!(d.nota >= 0 && d.nota < 6)) return false; r.toc = { nota: d.nota, n: (r.toc?.n || 0) + 1 }; if (d.nota !== r.sec[r.pos]) { r.error = true; return this.fi(m, r); } if (++r.pos >= r.nivell) { r.pos = 0; r.nivell++; if (r.nivell > 9) return this.fi(m, r); r.mostra++; } return; }
    if (r.mini === 'absent') { if (r.temps * 1000 - r.queda < r.veu * 1000 || !(d.op >= 0 && d.op < 4) || r.fora.includes(d.op)) return false; r.triada = d.op; m.bloqueja(r, 1300); return; }
    if (!(d.cel >= 0 && d.cel < 20) || r.trobades.includes(d.cel)) return false; if (r.difs.includes(d.cel)) { r.trobades.push(d.cel); if (r.trobades.length === 5) this.fi(m, r); } else { r.errors++; r.err = { cel: d.cel, n: r.errors }; r.fi -= 3000; }
  },
  revela(m, r) { this.fi(m, r); },
  fi(m, r) {
    let p = 0, t = '';
    if (r.mini === 'llums') { const c = r.nivell - 1 - (r.ini - 1); r.fets = r.nivell - 1 >= r.ini ? r.nivell - 1 : 0; p = Math.min(50, c * 9); t = `${c} ${c === 1 ? "seqüència completa" : "seqüències completes"}`; }
    if (r.mini === 'absent') { const ok = r.triada === r.bona, x = Math.round(m.S.cfg.punts.rapidesa * r.queda / ((r.temps - r.veu) * 1000)); p = ok ? 35 + Math.min(10, x) : 0; t = 'Runa trobada'; }
    if (r.mini === 'diferencies') { const x = r.trobades.length === 5 ? Math.round(m.S.cfg.punts.rapidesa * r.queda / (r.temps * 1000)) : 0; p = r.trobades.length * 8 + x; t = `${r.trobades.length} diferències`; }
    m.tanca(r, { encert: p >= 18, base: p, parts: p ? [[t, p]] : [] });
  },
  fiTemps(m, r) { this.fi(m, r); },
  pista(m, r, mode) {
    if (mode === 'pagada') return false;
    if (r.mini === 'llums') { if (mode === 'llum') { r.pos = 0; r.mostra++; } else { r.ini = Math.max(2, r.ini - 1); r.nivell = r.ini; r.temps += 10; r.queda = r.temps * 1000; } }
    if (r.mini === 'absent') r.fora = barreja([0, 1, 2, 3].filter(i => i !== r.bona)).slice(0, 2);
    if (r.mini === 'diferencies') { const x = r.difs.find(i => !r.trobades.includes(i)); if (x !== undefined) r.trobades.push(x); if (r.trobades.length === 5) this.fi(m, r); }
  },
  titol: r => ({ llums: ['La seqüència de llums', "Observa l'orde en què s'encenen les runes i repetix-lo. Cada volta n'hi ha una més."], absent: ['La runa perduda', 'Memoritza les runes durant 7 segons. Després en desapareixerà una: quina?'], diferencies: ['Els dos manuscrits', 'Troba les 5 runes que no coincidixen i assenyala-les en el manuscrit de la dreta. Cada error resta 3 segons.'] }[r.mini]),
  vista(el, S, r, api) {
    if (r.mini === 'llums') {
      el.innerHTML = `<h2 class="t-mini"></h2><div class="pedres">${[0, 1, 2, 3, 4, 5].map(i => `<button class="pedra p${i}" data-i="${i}">${runa(i)}<kbd>${i + 1}</kbd></button>`).join('')}</div>`;
      let m = 0, toc = 0, mostrant = false, viu = true; const b = $$('.pedra', el), t = $('.t-mini', el);
      const enc = async (i, ms = 420) => { api.so('nota' + i); b[i].classList.add('ences'); await espera(ms); b[i].classList.remove('ences'); };
      const mostra = async r => { mostrant = true; el.classList.add('mirant'); t.textContent = `Observa: ${r.nivell} runes`; await espera(900); for (let k = 0; k < r.nivell && viu; k++) { while (api.S().pausa) await espera(200); await enc(r.sec[k], Math.max(260, 460 - k * 20)); await espera(150); } mostrant = false; el.classList.remove('mirant'); if (viu) t.textContent = 'Ara tu!'; };
      b.forEach((x, i) => x.onclick = () => { if (!mostrant) api.fes('joc', { nota: i }); });
      return { update(S, r) { if (r.toc && r.toc.n !== toc) { toc = r.toc.n; if (!r.error) enc(r.toc.nota, 240); else b[r.toc.nota].classList.add('malament'); } if (r.mostra !== m && r.estat === 'actiu') { m = r.mostra; mostra(r); } if (r.estat === 'revelat') { t.textContent = r.error ? 'La seqüència era una altra!' : 'Quina memòria!'; if (r.error) b[r.sec[r.pos]].classList.add('correcta'); } }, tecla(k) { if (+k >= 1 && +k <= 6 && !mostrant) api.fes('joc', { nota: k - 1 }); }, destrueix() { viu = false; } };
    }
    if (r.mini === 'absent') {
      el.innerHTML = `<h2 class="t-mini">Memoritza estes runes</h2><div class="taula"></div><div class="opcions quatre" hidden>${r.ops.map((o, i) => `<button class="opcio" data-i="${i}"><b>${'ABCD'[i]}</b>${runa(o)}</button>`).join('')}</div>`;
      const ta = $('.taula', el), op = $('.opcions', el); ta.innerHTML = r.tauler.map((x, i) => `<div class="lloseta" style="--i:${i}">${runa(x)}</div>`).join(''); let amagat = false;
      $$('.opcio', el).forEach(b => b.onclick = () => api.fes('joc', { op: +b.dataset.i }));
      return { frame(q) { const r = api.S().repte; if (!amagat && r && r.estat === 'actiu' && r.temps * 1000 - q >= r.veu * 1000) { amagat = true; api.so('xiu'); $('.t-mini', el).textContent = 'Quina runa ha desaparegut?'; ta.innerHTML = r.orde.map((x, i) => `<div class="lloseta gira" style="--i:${i}">${runa(x)}</div>`).join(''); op.hidden = false; } }, update(S, r) { $$('.opcio', el).forEach((b, i) => { b.classList.toggle('fora', r.fora.includes(i)); b.classList.toggle('triada', r.triada === i); b.classList.toggle('bona', r.estat === 'revelat' && i === r.bona); b.classList.toggle('mala', r.estat === 'revelat' && r.triada === i && i !== r.bona); }); if (r.estat === 'revelat') op.hidden = false; }, tecla(k) { const i = { 1: 0, 2: 1, 3: 2, 4: 3, a: 0, b: 1, c: 2, d: 3 }[k]; if (i !== undefined && amagat) api.fes('joc', { op: i }); } };
    }
    const g = (a, c) => `<div class="manuscrit ${c}">${a.map((x, i) => `<button data-c="${i}" ${c ? '' : 'tabindex="-1"'}>${runa(x)}</button>`).join('')}</div>`;
    el.innerHTML = `<h2 class="t-mini">Troba les 5 diferències</h2><div class="dos">${g(r.esq, '')}${g(r.dre, 'dreta')}</div>`; let e = 0, n = 0;
    $$('.manuscrit button', el).forEach(b => b.onclick = () => api.fes('joc', { cel: +b.dataset.c }));
    return { update(S, r) { const T = r.estat === 'revelat' ? r.difs : r.trobades; T.forEach(i => $$(`[data-c="${i}"]`, el).forEach(b => b.classList.add(r.trobades.includes(i) ? 'trobada' : 'perduda'))); if (r.trobades.length > n) { n = r.trobades.length; api.so('nota' + n); $('.t-mini', el).textContent = `${n} de 5`; } if (r.err && r.err.n !== e) { e = r.err.n; const b = $(`.dreta [data-c="${r.err.cel}"]`, el); b.classList.remove('err'); void b.offsetWidth; b.classList.add('err'); api.so('clic'); } } };
  },
  mirall(r) {
    if (r.mini === 'llums') return `<p class="m-expl">Seqüència: <b>${r.sec.slice(0, r.nivell).map(x => x + 1).join(' · ')}</b> (en porta ${r.pos})</p><div class="m-ops sis">${[0, 1, 2, 3, 4, 5].map(i => `<button data-joc='{"nota":${i}}'>${i + 1} ${runa(i)}</button>`).join('')}</div>`;
    if (r.mini === 'absent') return `<p class="m-expl">La que falta és la <b>${'ABCD'[r.bona]}</b>. Es pot respondre quan desaparega.</p><div class="m-ops quatre">${r.ops.map((o, i) => `<button class="${i === r.bona ? 'ok' : ''}" data-joc='{"op":${i}}'>${'ABCD'[i]} ${runa(o)}</button>`).join('')}</div>`;
    return `<p class="m-expl">Manuscrit de la dreta. Les cel·les verdes són les diferències (${r.trobades.length}/5).</p><div class="m-gr">${r.dre.map((x, i) => `<button class="${r.trobades.includes(i) ? 'sel' : r.difs.includes(i) ? 'ok' : ''}" data-joc='{"cel":${i}}'>${runa(x)}</button>`).join('')}</div>`;
  },
  explica: r => ({ titol: r.mini === 'llums' ? `${Math.max(0, r.nivell - r.ini)} ${r.nivell - r.ini === 1 ? "seqüència completa" : "seqüències completes"}` : r.mini === 'absent' ? 'Memòria de runes' : `${r.trobades.length} de 5 diferències`, text: '' }),
};
