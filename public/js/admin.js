// Admin (PC): el panell del presentador, connectat pel servidor. Sense la tele, edita la configuració guardada; amb la tele, la dirigix en directe.
import * as Nuvol from './core/nuvol.js';
import { estatInicial, configInicial } from './core/estat.js';
import { bancInicial } from './data/preguntes.js';
import { engegaPresentador } from './components/presentador.js';
import { posa, esc, $ } from './utils/utils.js';

async function porta() {
  let e = '', x;
  for (;;) {
    try { x = await Nuvol.estatPin(); } catch { x = null; }
    if (x?.dins) return;
    const f = await new Promise(ok => {
      document.body.className = 'pr-porta'; document.body.innerHTML = `<form><h1>El Torneig de l'Anell</h1><h2>Admin</h2>${!x ? '<p>El servidor no respon. Comprova la connexió.</p><button>Tornar-ho a provar</button>' : `<p>${x.pin ? 'Escriu el PIN del presentador.' : 'Primera vegada: crea un PIN de quatre xifres. El mateix servirà per a la tele.'}</p><input name="pin" type="password" inputmode="numeric" pattern="[0-9]{4}" maxlength="4" autocomplete="off" required aria-label="PIN" autofocus>${x.pin ? '' : '<input name="dos" type="password" inputmode="numeric" pattern="[0-9]{4}" maxlength="4" autocomplete="off" required aria-label="Repetix el PIN" placeholder="Repetix-lo">'}<button>Entrar</button>`}<p class="err" role="alert">${esc(e)}</p></form>`;
      $('input')?.focus(); $('form').onsubmit = v => { v.preventDefault(); ok(Object.fromEntries(new FormData(v.target))); };
    });
    if (!x) continue; if (!x.pin && f.pin !== f.dos) { e = 'Els dos PIN no coincidixen.'; continue; }
    try { await Nuvol.entra(f.pin, !x.pin); e = ''; } catch (er) { e = er.message; }
  }
}
export async function engegaAdmin() {
  await porta(); let c; for (;;) { try { c = await Nuvol.llegeixConfig(); break; } catch { await new Promise(r => setTimeout(r, 2000)); } }
  const oients = [], emet = (t, d) => oients.forEach(f => f(t, d)); let S = { ...estatInicial(), cfg: c.cfg, remot: true }, banc = c.banc || bancInicial(), tele = false, desat = true;
  const desa = Nuvol.guardador(e => { desat = !e; emet('viva', { llesta: true, so: true }); });
  const local = () => { emet('estat', { S, guardat: desat }); emet('viva', { llesta: true, so: true }); };
  const avis = text => { S.avis = { text, to: 'error', n: Date.now() }; local(); };
  const enll = new Nuvol.Enllac('admin', (t, d) => {
    if (t === 'estat') { d.S.remot = true; S = { ...S, cfg: d.S.cfg }; tele = true; } if (t === 'banc') banc = d; emet(t, d); emet('viva', { llesta: true, so: true });
  }, async n => { if (n) enll.envia('hola'); else if (tele) { tele = false; S = { ...estatInicial(), cfg: S.cfg, remot: true }; emet('banc', banc); local(); } });
  const canal = {
    tele: () => tele, guardat: () => desat, escolta: f => oients.push(f),
    envia(t, d) {
      if (t === 'hola') { setTimeout(() => { if (!tele) { local(); if (d?.demana) emet('banc', banc); } else emet('viva', { llesta: true, so: true }); }); return; }
      if (t !== 'acció') return; if (tele) return enll.envia(t, d);
      if (d.a === 'cfg') { posa(S.cfg, d.d.cami, d.d.valor); desa({ cfg: S.cfg }); local(); } else if (d.a === 'cfgPerDefecte') { S.cfg = { ...configInicial(), audio: S.cfg.audio }; desa({ cfg: S.cfg }); local(); }
      else if (d.a === 'banc') { banc = d.d.reinicia ? bancInicial() : d.d.banc; desa({ banc: d.d.reinicia ? null : banc }); emet('banc', banc); } else avis('Per a fer això cal tindre el joc obert en la tele.');
    },
  };
  engegaPresentador(canal, { remot: true });
}
