// Motor del joc: única autoritat sobre l'estat. Viu en la vista TV i rep ordres de la TV o del presentador.
import { estatInicial, configInicial, nouJugador } from './estat.js';
import { terr, OBJECTES } from '../data/mon.js';
import { bancInicial } from '../data/preguntes.js';
import * as P from './participants.js';
import * as I from './inventari.js';
import { classificacio, basePunts, bonusRapidesa, aplica } from './puntuacio.js';
import { ruta, actual, cfgProva } from './progres.js';
import * as D from './persistencia.js';
import { JOCS } from '../games/index.js';
import { ambMobils } from '../mobils/motor-mobil.js';
import { posa, tria, atzar, barreja, clona, lim } from '../utils/utils.js';

const DIFS = ['f', 'm', 'd'];
export class Motor {
  constructor(enCanvi) { this.enCanvi = enCanvi; this.banc = D.recuperaBanc() || bancInicial(); this.S = D.recupera() || estatInicial(); this.represa = this.S.fase !== 'inici'; }
  jug(id) { return this.S.jugadors.find(j => j.id === id); }
  canvi(tipus = 'estat', extra) { this.S.rev = (this.S.rev || 0) + 1; D.guarda(this.S); this.enCanvi(tipus, extra); }
  avis(text, to = 'info') { this.S.avis = { text, to, n: Date.now() }; }
  ara() { return Date.now(); }
  despres(ms) { this.S.fins = this.ara() + ms * (this.S.cfg.reduides ? 0.75 : 1); }
  queda(r = this.S.repte) { if (!r) return 0; return r.estat === 'actiu' && !this.S.pausa ? Math.max(0, r.fi - this.ara()) : r.queda; }

  /** Rellotge del motor: es crida unes deu vegades per segon des de la TV */
  tic() {
    const S = this.S; if (S.pausa) return; const t = this.ara(); if (S.ronda && this.ticM(t)) { this.canvi(); return; }
    if (S.fase === 'joc' && S.repte?.estat === 'actiu' && t >= S.repte.fi) { S.repte.queda = 0; JOCS[S.repte.joc].fiTemps(this, S.repte); this.canvi(); }
    else if (S.fins && t >= S.fins) { S.fins = 0; this.automatic(); this.canvi(); }
  }
  automatic() {
    const S = this.S;
    if (S.fase === 'joc' && S.repte?.estat === 'bloquejat') JOCS[S.repte.joc].revela(this, S.repte);
    else if (S.fase === 'ronda' && S.ronda.estat === 'bloquejat') this.revelaRonda();
    else if (['presentacio', 'viatge', 'cerimonia'].includes(S.fase)) this.seguent();
  }

  /** Punt d'entrada de totes les accions */
  fes(a, d = {}) { const f = this['a_' + a]; if (!f) { console.warn('Acció desconeguda', a); return; } const r = f.call(this, d || {}); if (r !== false) this.canvi(a === 'cfg' ? 'estat' : 'estat', a); }

  // ───── Avanç ─────
  a_seguent() { if (this.S.pausa) return false; return this.seguent(); }
  seguent() {
    const S = this.S; S.capa = null;
    switch (S.fase) {
      case 'inici': S.fase = 'config'; if (!S.jugadors.length) P.posaFamilia(S); break;
      case 'config': return this.a_iniciar();
      case 'presentacio': if (++S.k < S.jugadors.length) this.despres(5200); else { S.fins = 0; S.fase = 'mapa'; } break;
      case 'mapa': S.fase = 'viatge'; this.despres(5600); break;
      case 'viatge': S.fins = 0; S.fase = 'intro'; S.previa = classificacio(S); S.locPunts = {}; break;
      case 'intro': this.comencaProva(); break;
      case 'apostes': return S.mobils ? this.a_tancaApostes() : false;
      case 'sala': return this.a_iniciarMobils();
      case 'ronda': if (S.ronda.estat === 'preparat') return this.a_comencarRonda(); if (S.ronda.estat !== 'revelat') return false; if (S.ronda.k + 1 < S.ronda.total) this.novaRonda(S.ronda.k + 1); else this.fiProva(); break;
      case 'torn': return this.a_comencar();
      case 'joc': if (S.repte.estat !== 'revelat') return false; if (++S.torn < S.cua.length) this.nouTorn(); else this.fiProva(); break;
      case 'cofre': if (++S.k >= S.cofres.length) this.aClassificacio(); break;
      case 'classificacio': S.loc++; S.fase = 'mapa'; break;
      case 'cerimonia': S.cer.pas++; if (S.cer.pas >= S.cer.ordre.length) { S.fase = 'fi'; S.fins = 0; } else this.tempsCer(); break;
      default: return false;
    }
  }
  a_iniciar() {
    const S = this.S; if (S.jugadors.length < 2) { this.avis('Calen almenys dos participants.', 'error'); return; }
    S.ruta = ruta(S); if (!S.ruta.length) { this.avis('Activa almenys una prova.', 'error'); return; }
    P.completa(S); this.neteja(); S.fase = 'presentacio'; S.k = 0; this.despres(5200);
  }
  neteja() {
    const S = this.S, c = S.cfg.comodins;
    S.jugadors = S.jugadors.map(j => { const n = { ...nouJugador(j.id, j.nom, j.avatar, j.faccio, j.g), nivell: j.nivell, pend: [], ...(j.clau ? { clau: j.clau } : {}) }; if (c.actius && c.inicial) n.objectes[c.inicial] = 1; return n; });
    Object.assign(S, { id: Date.now().toString(36), usades: [], usCat: {}, loc: 0, torn: 0, cua: [], fetes: {}, locPunts: {}, repte: null, k: 0, cofres: [], previa: null, congelat: null, apostes: {}, cer: null, ronda: null, pausa: false, capa: null, avis: null, fins: 0, historial: [], minijoc: atzar(3) });
  }
  comencaProva() {
    const S = this.S, t = actual(S), n = S.jugadors.length; S.torn = 0; if (S.mobils) return t.final ? this.apostesM() : this.novaRonda(0);
    if (t.final) {
      S.congelat = classificacio(S); S.apostes = {};
      const o = [...S.congelat].reverse().map(x => x.id); S.cua = o.map(id => ({ id, ronda: 0 })); S.fase = 'apostes'; S.k = 0; return;
    }
    const g = S.loc % n, o = S.jugadors.map((_, i) => S.jugadors[(i + g) % n].id); S.cua = [];
    for (let r = 0; r < cfgProva(S, t.id).rondes; r++) o.forEach(id => S.cua.push({ id, ronda: r }));
    this.nouTorn();
  }
  topAposta(j) { const c = this.S.cfg.aposta; return Math.max(Math.floor(Math.max(0, j.punts) * c.maxPct / 100), c.minim); }
  a_aposta({ valor }) {
    const S = this.S; if (S.fase !== 'apostes') return false;
    const j = this.jug(S.cua[S.k].id); S.apostes[j.id] = lim(Math.round(+valor || 0), 0, this.topAposta(j));
    if (++S.k >= S.cua.length) this.nouTorn();
  }
  nouTorn(op = {}) {
    const S = this.S, t = actual(S), { id, ronda } = S.cua[S.torn], j = this.jug(id);
    S.repte = this.creaRepte(t, j, ronda); Object.assign(S.repte, op); S.fase = 'torn'; S.fins = 0;
  }
  creaRepte(t, j, ronda) {
    const S = this.S, c = cfgProva(S, t.id); let i = DIFS.indexOf(t.dif[ronda % t.dif.length]);
    if (t.id !== 'moria' && !t.final) i = lim(i + (S.cfg.dificultat === 'facil' ? -1 : S.cfg.dificultat === 'dificil' ? 1 : 0), 0, 2);
    const difPunts = DIFS[i], dif = j.nivell === 'menut' ? 'f' : difPunts;
    const r = { n: Date.now(), jugador: j.id, lloc: t.id, joc: t.joc, font: t.font, ronda, dif, difPunts, final: !!t.final, perill: !!t.perill, estat: 'preparat', mods: {}, usat: null, segona: false, res: null, temps: 30 };
    if (r.final) r.aposta = S.apostes[j.id] ?? 0;
    JOCS[r.joc].crea(this, r, j); if (c.temps > 0) r.temps = c.temps; r.queda = r.temps * 1000; return r;
  }
  a_comencar() {
    const S = this.S, r = S.repte; if (S.fase !== 'torn' || S.pausa) return false;
    if (S.reinicia) { S.reinicia = false; if (JOCS[r.joc].reinicia) JOCS[r.joc].reinicia(this, r); }
    S.fase = 'joc'; r.estat = 'actiu'; r.fi = this.ara() + r.temps * 1000; r.queda = r.temps * 1000; JOCS[r.joc].comenca?.(this, r);
  }
  /** Entrada d'una prova (resposta, pulsació…) */
  a_joc(d) { const S = this.S, r = S.repte; if (S.fase !== 'joc' || S.pausa || r.estat !== 'actiu') return false; r.queda = this.queda(r); return JOCS[r.joc].accio(this, r, d); }
  bloqueja(r, ms) { r.estat = 'bloquejat'; this.S.fins = this.ara() + ms; }
  /** Tanca el repte, calcula punts i aplica objectes */
  tanca(r, { encert, base = 0, penal = 0, parts = [] }) {
    const S = this.S, j = this.jug(r.jugador), usat = r.temps * 1000 - r.queda; let d = 0; parts = [...parts];
    if (r.final) { d = encert ? r.aposta : -r.aposta; parts = [[encert ? 'Aposta guanyada' : 'Aposta perduda', d]]; }
    else if (base > 0) {
      d = base;
      if (r.segona) { d = Math.round(d / 2); parts.push(['Segona oportunitat', '÷2']); }
      if (r.mods.x2) { d = Math.min(d * 2, d + S.cfg.comodins.capAnduril); parts.push(['Andúril', '×2']); }
    } else if (penal && !r.segona) { d = -penal; parts.push(['Penalització', d]); }
    let fulla = false;
    if (d < 0 && S.cfg.comodins.actius && I.te(j, 'fulla')) { I.gasta(j, 'fulla'); fulla = true; d = r.final ? -Math.floor(-d / 2) : 0; parts.push(['Fulla de Lórien', r.final ? '½' : 'protegit']); }
    const abans = j.punts, real = aplica(S, j, d);
    r.estat = 'revelat'; r.res = { encert, delta: real, parts, fulla, abans, despres: j.punts, usat }; S.fins = 0;
    S.locPunts[j.id] = (S.locPunts[j.id] || 0) + real; j.intents++; j.temps += usat; if (encert) j.encerts++;
    S.historial.push({ t: Date.now(), jugador: j.id, lloc: r.lloc, delta: real, motiu: encert ? 'Encert' : 'Fallada' });
  }
  puntsQuiz(r, q) { const S = this.S, b = q?.punts > 0 ? q.punts : basePunts(S, r.perill ? 'especial' : r.joc, r.difPunts), x = bonusRapidesa(S, r, r.queda); return { b, x }; }
  fiProva() {
    const S = this.S, t = actual(S); S.fetes[t.id] = 'feta'; S.repte = null; S.ronda = null; S.cofres = [];
    if (t.final) return this.cerimonia();
    const m = Object.entries(S.locPunts).filter(([id, p]) => p > 0 && this.jug(id)).sort((a, b) => b[1] - a[1] || this.jug(a[0]).punts - this.jug(b[0]).punts);
    if (m.length) { const g = this.jug(m[0][0]); g.conquestes.push(t.id); const o = { jugador: g.id, objecte: t.objecte, motiu: 'conquesta', punts: m[0][1] }; S.cofres.push(o); }
    const c = S.cfg.comodins, ult = classificacio(S).at(-1);
    if (c.actius && c.consol && S.jugadors.length > 2 && ult.id !== m[0]?.[0]) S.cofres.push({ jugador: ult.id, objecte: tria(['llum', 'fulla', 'lembas']), motiu: 'favor' });
    if (c.actius) S.cofres.forEach(x => I.dona(this.jug(x.jugador), x.objecte));
    else S.cofres.forEach(x => { x.objecte = null; });
    if (S.cofres.length) { S.fase = 'cofre'; S.k = 0; } else this.aClassificacio();
  }
  aClassificacio() { const S = this.S; if (S.loc + 1 >= S.ruta.length) this.cerimonia(); else S.fase = 'classificacio'; }
  cerimonia() { const S = this.S; S.congelat ||= S.previa || classificacio(S); S.repte = null; S.fase = 'cerimonia'; S.cer = { pas: -1, ordre: classificacio(S).reverse() }; this.tempsCer(); }
  tempsCer() { const S = this.S, x = S.cer.ordre[S.cer.pas]; S.fins = 0; if (S.cfg.autoCerimonia) S.fins = this.ara() + (!x ? 9000 : x.pos === 1 ? 19000 : x.pos < 4 ? 10500 : 7000); }

  // ───── Objectes ─────
  a_objecte({ id, objectiu }) {
    const S = this.S, r = S.repte, j = r && this.jug(r.jugador); if (!j || !I.pot(S, id)) return false;
    const ev = { objecte: id, jugador: j.id, n: Date.now(), text: OBJECTES[id].curt };
    if (id === 'anell') { const v = this.jug(objectiu); if (!v || v.id === j.id) return false; const x = I.roba(S, j, v); j.anellUsat = true; ev.text = x.parat ? `${v.nom} s'ha protegit amb la Fulla de Lórien!` : `Ha furtat ${x.punts} punts a ${v.nom}`; ev.victima = v.id; S.historial.push({ t: Date.now(), jugador: j.id, delta: x.punts, motiu: `Anell Únic contra ${v.nom}` }, { t: Date.now(), jugador: v.id, delta: -x.punts, motiu: `Furt de ${j.nom}` }); }
    if (id === 'lembas') { const d = r.res.delta; I.gasta(j, id); S.ultObjecte = ev; aplica(S, j, -d); S.locPunts[j.id] -= d; if (d) S.historial.push({ t: Date.now(), jugador: j.id, delta: -d, motiu: 'Resposta anul·lada amb lembas' }); j.intents--; this.nouTorn({ segona: true }); return; }
    I.gasta(j, id); r.usat = id;
    if (id === 'anduril') r.mods.x2 = true;
    if (id === 'palantir') { r.mods.palantir = true; JOCS[r.joc].pista?.(this, r, 'palantir'); }
    if (id === 'llum') { r.queda = this.queda(r); JOCS[r.joc].pista?.(this, r, 'llum'); }
    S.ultObjecte = ev;
  }
  a_pista() { const S = this.S, r = S.repte; if (S.fase !== 'joc' || r.estat !== 'actiu' || r.final) return false; return JOCS[r.joc].pista?.(this, r, 'pagada'); }

  // ───── Preguntes ─────
  pregunta(font, dif) {
    const S = this.S, l = this.banc.filter(q => q.tipus === font && !S.usades.includes(q.id) && (font !== 'trivial' || S.cfg.categories[q.cat] !== false));
    const ord = { f: 'fmd', m: 'mfd', d: 'dmf' }[dif]; let c = []; for (const x of ord) { c = l.filter(q => q.dif === x); if (c.length) break; }
    if (!c.length) return null;
    const us = q => S.usCat[q.tipus + q.cat] || 0, min = Math.min(...c.map(us)), q = tria(c.filter(x => us(x) === min));
    S.usades.push(q.id); S.usCat[q.tipus + q.cat] = min + 1; return clona(q);
  }
  /** Pregunta de càlcul generada: mai no es repetix i sempre és verificable */
  calcul(dif = 'd') {
    const S = this.S; let t, v, id, k = 0;
    do {
      const m = atzar(dif === 'f' ? 2 : 5), a = 12 + atzar(38), b = 11 + atzar(30), c = 3 + atzar(7);
      if (dif === 'f') [t, v] = m ? [`${a} + ${b}`, a + b] : [`${a + b} − ${b}`, a];
      else if (m === 0) [t, v] = [`${a} × ${c} + ${b}`, a * c + b]; else if (m === 1) [t, v] = [`(${a} + ${b}) × ${c}`, (a + b) * c];
      else if (m === 2) { const x = 11 + atzar(9); [t, v] = [`${x}² − ${b}`, x * x - b]; } else if (m === 3) { const x = c * (6 + atzar(9)); [t, v] = [`${x} ÷ ${c} + ${a}`, x / c + a]; } else { const p = tria([15, 25, 40, 60, 75]), x = 20 * (2 + atzar(12)); [t, v] = [`el ${p} % de ${x}`, p * x / 100]; }
      id = 'c:' + t;
    } while (S.usades.includes(id) && k++ < 500);
    S.usades.push(id); const o = new Set(); for (const e of barreja([-10, 10, -1, 1, 2, -2, 5, -5, 9, -9, 20])) { if (v + e >= 0) o.add(v + e); if (o.size === 3) break; }
    return { id, tipus: 'especial', cat: 'calcul', dif, text: `Càlcul mental: quant fa ${t}?`, correcta: String(v), incorrectes: [...o].map(String), expl: `La solució és ${v}.`, temps: 40, punts: 0 };
  }

  // ───── Presentador ─────
  a_validar({ ok }) { const S = this.S, r = S.repte; if (S.fase !== 'joc' || r.estat !== 'actiu') return false; r.queda = this.queda(r); return JOCS[r.joc].valida?.(this, r, !!ok) ?? false; }
  a_temps({ s }) { const S = this.S, r = S.repte; if (S.fase !== 'joc' || r.estat !== 'actiu') return false; if (S.pausa) r.queda = Math.max(1000, r.queda + s * 1000); else r.fi = Math.max(this.ara() + 1000, r.fi + s * 1000); }
  a_pausa({ on } = {}) {
    const S = this.S, p = on ?? !S.pausa; if (p === S.pausa || ['inici', 'config', 'sala', 'fi'].includes(S.fase)) return false; const t = this.ara(), r = S.repte; this.pausaRonda(p, t);
    if (p) { if (r?.estat === 'actiu') r.queda = Math.max(0, r.fi - t); S.quedaFins = S.fins ? S.fins - t : 0; S.fins = 0; }
    else { if (r?.estat === 'actiu') r.fi = t + r.queda; if (S.quedaFins) S.fins = t + S.quedaFins; }
    S.pausa = p; if (!p) this.comprova();
  }
  a_capa({ nom }) { const S = this.S; if (['inici', 'config', 'cerimonia', 'fi', 'classificacio'].includes(S.fase)) return false; S.capa = S.capa === nom ? null : nom; }
  a_canviaRepte() { const S = this.S; if (!['torn', 'joc'].includes(S.fase) || S.repte.estat === 'revelat') return false; const { segona } = S.repte; S.pausa = false; this.nouTorn({ segona }); }
  a_saltarTorn() { const S = this.S; if (S.fase === 'apostes') return this.a_aposta({ valor: 0 }); if (!['torn', 'joc'].includes(S.fase)) return false; S.pausa = false; if (++S.torn < S.cua.length) this.nouTorn(); else this.fiProva(); }
  a_saltarProva() {
    const S = this.S; if (['inici', 'config', 'sala', 'presentacio', 'cerimonia', 'fi', 'cofre', 'classificacio'].includes(S.fase)) return false;
    S.pausa = false; S.capa = null; S.fins = 0; const t = actual(S); S.fetes[t.id] = 'saltada'; S.repte = null; S.ronda = null; if (S.loc + 1 >= S.ruta.length) this.cerimonia(); else { S.loc++; S.fase = 'mapa'; }
  }
  a_punts({ id, delta, motiu }) { const S = this.S, j = this.jug(id); if (!j || !+delta) return false; const d = aplica(S, j, +delta); S.historial.push({ t: Date.now(), jugador: id, delta: d, motiu: motiu || 'Correcció del presentador' }); if (S.cer && S.cer.pas < 0) S.cer.ordre = classificacio(S).reverse(); }
  a_donar({ id, objecte, n = 1 }) { const j = this.jug(id); if (!j) return false; if (n < 0 && !I.te(j, objecte)) return false; I.dona(j, objecte, n); }
  a_afegir(d) { if (!(d.avatar ? P.afig : P.afigPendent)(this.S, d)) this.avis(`El màxim són ${P.MAX_JUGADORS} participants.`, 'error'); }
  a_editar({ id, ...d }) { P.edita(this.S, id, d); }
  a_demo() { const S = this.S; if (S.fase !== 'config' && S.fase !== 'inici') return false; S.fase = 'config'; S.jugadors = []; P.DEMO.forEach(([nom, avatar, faccio]) => P.afig(S, { nom, avatar, faccio })); }
  a_eliminar({ id }) {
    const S = this.S; if (!['inici', 'config'].includes(S.fase)) {
      if (S.jugadors.length <= 2) { this.avis("Durant el torneig n'han de quedar almenys dos.", 'error'); return; }
      if (['cerimonia', 'fi', 'cofre', 'presentacio'].includes(S.fase)) { this.avis('Espera a una altra pantalla per a eliminar un participant.', 'error'); return; }
    }
    const act = S.cua[S.fase === 'apostes' ? S.k : S.torn]?.id === id && ['torn', 'joc', 'apostes'].includes(S.fase);
    S.jugadors = S.jugadors.filter(j => j.id !== id); if (S.congelat) S.congelat = S.congelat.filter(x => x.id !== id); if (S.previa) S.previa = S.previa.filter(x => x.id !== id);
    if (['torn', 'joc', 'apostes'].includes(S.fase)) {
      const k = S.fase === 'apostes' ? S.k : S.torn, ab = S.cua.slice(0, k).filter(x => x.id !== id); S.cua = [...ab, ...S.cua.slice(k).filter(x => x.id !== id)];
      if (S.fase === 'apostes') { S.k = ab.length; if (S.k >= S.cua.length) { S.torn = 0; this.nouTorn(); } } else { S.torn = ab.length; if (act || S.fase === 'torn') { if (S.torn < S.cua.length) this.nouTorn(); else this.fiProva(); } }
    }
  }
  a_cfg({ cami, valor }) { posa(this.S.cfg, cami, valor); }
  a_ruta() { if (['inici', 'config'].includes(this.S.fase)) this.S.ruta = ruta(this.S); }
  a_cfgPerDefecte() { this.S.cfg = { ...configInicial(), audio: this.S.cfg.audio }; }
  a_reiniciar() { const S = this.S; this.neteja(); S.fase = S.mobils ? 'sala' : 'config'; S.jugadors.forEach(j => { j.objectes = {}; }); }
  a_nou() { const c = this.S.cfg; this.S = estatInicial(); this.S.cfg = c; }
  a_carrega({ estat }) { try { this.S = D.sana(clona(estat)); } catch (e) { this.avis(e.message, 'error'); } }
  a_guarda({ nom }) { this.avis(D.guardaPartida(this.S, nom) ? 'Partida guardada.' : "No s'ha pogut guardar: no hi ha espai.", 'info'); }
  a_banc({ banc, reinicia }) { if (reinicia) { this.banc = bancInicial(); D.esborraBanc(); } else { this.banc = banc; D.guardaBanc(banc); } this.canvi('banc', { reinicia }); return false; }
  a_musicaCanvi() { this.S.musRev = Date.now(); }
  a_avis({ text, to }) { this.avis(text, to); }
}

ambMobils(Motor);
