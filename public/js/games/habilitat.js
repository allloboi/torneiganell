// La Senda del Guerrer: tres minijocs d'habilitat
import { barreja, esc, $, $$, lim } from '../utils/utils.js';
const TIP = ['arquer', 'reflexos', 'runes'];
export const habilitat = {
  crea(m, r) {
    r.mini = TIP[(m.S.minijoc + r.ronda) % 3]; r.marques = [];
    if (r.mini === 'arquer') { r.tirs = 4; r.temps = 45; }
    if (r.mini === 'reflexos') { r.tirs = 4; r.temps = 60; }
    if (r.mini === 'runes') { r.n = r.dif === 'f' ? 10 : 15; r.temps = r.dif === 'f' ? 32 : 28; r.seg = 0; const c = barreja([...Array(28).keys()]).slice(0, r.n); r.llocs = c.map(k => [6 + (k % 7) * 14.5 + Math.random() * 4, 8 + Math.floor(k / 7) * 24 + Math.random() * 6]); r.errors = 0; }
  },
  reinicia(m, r) { this.crea(m, r); r.queda = r.temps * 1000; },
  accio(m, r, d) {
    if (d.polsa) { r.polsa = (r.polsa || 0) + 1; return; }
    if (r.mini === 'runes') { if (d.runa === r.seg) { if (++r.seg >= r.n) this.fi(m, r); } else if (d.runa > r.seg) { r.errors++; r.err = { i: d.runa, n: r.errors }; r.fi -= 1000; } else return false; return; }
    if (typeof d.marca !== 'number') return false; r.marques.push(lim(d.marca, 0, 1)); if (d.ms !== undefined) (r.ms ||= []).push(d.ms); if (r.marques.length >= r.tirs) this.fi(m, r);
  },
  fi(m, r) {
    const mx = m.S.cfg.punts.habilitat; let p, t;
    if (r.mini === 'runes') { const x = r.seg >= r.n ? 0.2 * r.queda / (r.temps * 1000) * 1.6 : 0; p = Math.round(mx * Math.min(1, 0.8 * r.seg / r.n + x)); t = `${r.seg} de ${r.n} escuts`; }
    else { p = Math.round(mx * r.marques.reduce((a, b) => a + b, 0) / r.tirs); t = r.mini === 'arquer' ? 'Punteria' : 'Reflexos'; }
    m.tanca(r, { encert: p >= mx * 0.4, base: p, parts: p ? [[t, p]] : [] });
  },
  fiTemps(m, r) { this.fi(m, r); },
  pista(m, r) { r.lent = true; if (r.mini === 'runes') { r.temps += 8; r.queda = r.temps * 1000; } },
  titol: r => ({ arquer: ["L'arquer", 'Prem ESPAI (o toca la pantalla) quan la mira passe pel centre de la diana. Tens 4 fletxes i cada una va més ràpida.'], reflexos: ['El corn de guerra', "Espera el senyal. Quan l'escut s'encenga i sone el corn, prem ESPAI (o toca la pantalla) tan ràpid com pugues. Si t'avances, tir nul!"], runes: ['El mur d\'escuts', 'Toca els escuts en orde numèric, tan ràpid com pugues. Cada error resta 1 segon.'] }[r.mini]),
  vista(el, S, r0, api) {
    if (r0.mini === 'runes') {
      el.innerHTML = `<div class="mur">${r0.llocs.map(([x, y], i) => `<button style="left:${x}%;top:${y}%" data-i="${i}">${i + 1}</button>`).join('')}</div>`; let n = 0, e = 0;
      $$('.mur button', el).forEach(b => b.onpointerdown = () => api.fes('joc', { runa: +b.dataset.i }));
      return { update(S, r) { if (r.seg > n) { api.so('nota' + (r.seg - 1) % 6); n = r.seg; } $$('.mur button', el).forEach((b, i) => b.classList.toggle('fet', i < r.seg)); if (r.err && r.err.n !== e) { e = r.err.n; const b = $(`[data-i="${r.err.i}"]`, el); b.classList.remove('err'); void b.offsetWidth; b.classList.add('err'); api.so('clic'); } } };
    }
    const marca = (k, txt, cls) => { const d = $$('.marques i', el)[k]; if (d) { d.textContent = txt; d.className = cls; } };
    const cls = v => v > 0.8 ? 'or' : v > 0.4 ? 'be' : 'nul'; let polsa = r0.polsa || 0, viu = true;
    if (r0.mini === 'arquer') {
      el.innerHTML = `<div class="camp"><svg class="diana" viewBox="-110 -110 220 220">${[[100, '#e9dcb8'], [80, '#2b2a28'], [60, '#2f6f9f'], [40, '#b5322a'], [20, '#e8b93c']].map(([q, c]) => `<circle r="${q}" fill="${c}" stroke="#1a120a" stroke-width="2"/>`).join('')}<g class="fletxes"></g></svg><div class="mira"><i></i></div></div><div class="marques">${'<i></i>'.repeat(4)}</div><p class="ajuda"><span><kbd>ESPAI</kbd> o </span>toca la pantalla per a disparar</p>`;
      const mira = $('.mira', el); let t = 0, pr = performance.now(), n = 0, x = 0, y = 0, espera_ = 0;
      const tir = () => { const r = api.S().repte; if (espera_ > performance.now() || r.estat !== 'actiu' || api.S().pausa) return; const d = Math.hypot(x, y), v = d > 100 ? 0 : d < 10 ? 1 : 1 - (d - 10) / 100; $('.fletxes', el).insertAdjacentHTML('beforeend', `<g transform="translate(${x} ${y})"><circle r="4.500" fill="#fff" stroke="#000"/><path d="M0 0L26 -34" stroke="#5a3418" stroke-width="4"/><path d="M18 -24l1-13M23 -30l1-13M18 -24l13 1M23 -30l13 1" stroke="#f3e6c4" stroke-width="3"/></g>`); marca(n, Math.round(v * 100), cls(v)); n++; api.so('fletxa'); if (d < 22) api.espurnes(mira, 26); espera_ = performance.now() + 700; api.fes('joc', { marca: v }); };
      el.onpointerdown = tir;
      return { frame() { const S = api.S(), r = S.repte, a = performance.now(), dt = Math.min(50, a - pr) / 1000; pr = a; if (!r || S.pausa || r.estat !== 'actiu' || espera_ > a) return; const v = (1.5 + n * 0.45) * (r.lent ? 0.55 : 1); t += dt * v; x = Math.sin(t * 1.9 + 0.6) * 118; y = Math.sin(t * 2.7) * 74 * Math.cos(t * 0.6); mira.style.transform = `translate(${x * 3.09}px,${y * 3.09}px)`; }, polsa: tir, update(S, r) { if ((r.polsa || 0) > polsa) { polsa = r.polsa; tir(); } } };
    }
    el.innerHTML = `<div class="corn"><div class="escut"><svg viewBox="0 0 200 230"><path d="M100 8L188 38V110C188 170 146 206 100 224C54 206 12 170 12 110V38Z"/><path class="em" d="M100 52L118 94L164 98L129 128L140 172L100 148L60 172L71 128L36 98L82 94Z"/></svg></div><h2 class="t-mini">Prepara't…</h2></div><div class="marques">${'<i></i>'.repeat(4)}</div><p class="ajuda"><span><kbd>ESPAI</kbd> o </span>toca la pantalla quan sone el corn</p>`;
    const esc_ = $('.escut', el), t = $('.t-mini', el); let est = 'pre', quan = performance.now() + 2400 + Math.random() * 2500, ini = 0, n = 0;
    const seg = () => { est = 'pre'; esc_.className = 'escut'; t.textContent = 'Atent…'; quan = performance.now() + 1500 + Math.random() * 3200; };
    const cop = () => { const S = api.S(); if (S.pausa || S.repte?.estat !== 'actiu' || est === 'fi') return; const a = performance.now(); let v = 0, ms; if (est === 'pre') { t.textContent = 'Massa prompte!'; marca(n, '✕', 'nul'); esc_.className = 'escut nul'; } else { ms = Math.round(a - ini); const k = S.repte.lent ? 1.35 : 1; v = lim(1 - (ms - 230 * k) / (650 * k), 0, 1); t.textContent = `${ms} ms`; marca(n, ms, cls(v)); esc_.className = 'escut be'; api.espurnes(esc_, 30); } n++; est = 'fi'; if (n < 4) setTimeout(() => viu && seg(), 1100); api.fes('joc', { marca: v, ms }); };
    el.onpointerdown = cop;
    return { frame() { const S = api.S(); if (!S.repte || S.repte.estat !== 'actiu') return; if (S.pausa) { if (est === 'pre') quan += 16.7; return; } if (est === 'pre' && performance.now() >= quan) { est = 'ara'; ini = performance.now(); esc_.className = 'escut ara'; t.textContent = 'ARA!'; api.so('corn'); } else if (est === 'ara' && performance.now() - ini > 2000) { cop(); } }, polsa: cop, update(S, r) { if ((r.polsa || 0) > polsa) { polsa = r.polsa; cop(); } }, destrueix() { viu = false; } };
  },
  mirall: r => r.mini === 'runes' ? `<p class="m-expl">Va pel <b>${r.seg + 1}</b> de ${r.n}. El jugador ha d'usar el ratolí en la TV.</p>` : `<p class="m-expl">El jugador usa la barra d'espai o el ratolí en la TV. També pots prémer tu quan ell cride «ara!».</p><button class="gran ok" data-joc='{"polsa":1}'>ACCIÓ!</button><p class="m-expl">Marques: ${r.marques.map(x => Math.round(x * 100)).join(', ') || '—'}</p>`,
  explica: r => ({ titol: r.mini === 'runes' ? `${r.seg} de ${r.n} escuts` : r.mini === 'arquer' ? `Punteria: ${Math.round(r.marques.reduce((a, b) => a + b, 0) / r.tirs * 100)} %` : r.ms?.length ? `Millor temps: ${Math.min(...r.ms.filter(x => x))} ms` : 'Cap temps vàlid', text: '' }),
};
