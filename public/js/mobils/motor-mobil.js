// Mode amb mòbils: tots els participants responen alhora. Amplia el Motor amb la sala, les rondes simultànies i la vista de cada jugador.
import * as P from '../core/participants.js';
import * as I from '../core/inventari.js';
import { classificacio, aplica } from '../core/puntuacio.js';
import { actual, rondesM } from '../core/progres.js';
import { regal } from '../core/regals.js';
import { titol, OBJECTES, nomBaix } from '../data/mon.js';
import { versDe } from '../data/familia.js';
import { JOCS } from '../games/index.js';
import { frases } from '../games/rapid.js';
import { clona, lim, tria, norma } from '../utils/utils.js';

export const LOCALS = ['rapid', 'memoria', 'habilitat']; // es juguen en el mòbil, que n'envia el resultat
const DE_PREGUNTA = ['quiz', 'musica', 'endevinalla'];
/** Distància d'edició: admet una lletra mal escrita en respostes llargues */
const quasi = (a, b) => { if (a === b) return true; if (Math.min(a.length, b.length) < 5 || Math.abs(a.length - b.length) > 1) return false; let i = 0, j = 0, e = 0; while (i < a.length && j < b.length) { if (a[i] === b[j]) { i++; j++; continue; } if (++e > 1) return false; if (a.length > b.length) i++; else if (b.length > a.length) j++; else { i++; j++; } } return e + (a.length - i) + (b.length - j) <= 1; };

export const ambMobils = Motor => {
  Object.assign(Motor.prototype, {
    connectat(id) { return !!this.S.mobils?.con[id]; },
    jugTok(tok) { const M = this.S.mobils, id = M && Object.keys(M.tok).find(k => M.tok[k] === tok); return id && this.jug(id); },
    a_obreSala({ codi, clau }) { const S = this.S; S.fase = 'sala'; S.mobils = { codi, clau, tok: {}, con: {}, fet: {} }; S.jugadors = []; P.posaFamilia(S, S.cfg.noms); },
    a_tancaSala() { const S = this.S; S.mobils = null; S.fase = 'inici'; S.jugadors = []; },
    a_presencia({ tok, on, tots }) { const M = this.S.mobils; if (!M) return false; if (tots) { for (const k in M.tok) M.con[k] = tots.includes(M.tok[k]); } else { const j = this.jugTok(tok); if (!j) return false; M.con[j.id] = on; } this.comprova(); },
    /** Missatge d'un mòbil. `tok` identifica l'aparell: només pot actuar en nom del seu jugador. */
    a_mobil({ tok, m }) {
      const S = this.S, M = S.mobils; if (!M || !m || typeof m !== 'object') return false; const j = this.jugTok(tok), d = m.d && typeof m.d === 'object' ? m.d : {};
      if (m.t === 'soc') { // tria qui és
        if (j) return false; let x = d.id && this.jug(d.id);
        if (!(x && M.tok[x.id]) && Object.keys(M.tok).length >= S.cfg.places) return false; // ja no queden places
        if (!x && d.nom && S.fase === 'sala') { if (S.jugadors.length >= P.MAX_JUGADORS) { const i = S.jugadors.map(y => !M.tok[y.id]).lastIndexOf(true); if (i >= 0) S.jugadors.splice(i, 1); } const nom = String(d.nom).trim().slice(0, 16); if (!nom || S.jugadors.some(y => norma(y.nom) === norma(nom)) || !(x = P.afigPendent(S, { nom }))) return false; }
        if (!x || (M.tok[x.id] && M.con[x.id])) return false; M.tok[x.id] = tok; M.con[x.id] = true; return;
      }
      if (!j) return false;
      switch (m.t) {
        case 'deixa': if (S.fase !== 'sala') return false; delete M.tok[j.id]; delete M.con[j.id]; delete M.fet[j.id]; if (!j.clau) S.jugadors = S.jugadors.filter(x => x !== j); else j.pend = [...P.TRIABLES]; return;
        case 'personatge': { if (S.fase !== 'sala') return false; const e = {}; for (const k of P.TRIABLES) if (P.VALIDS[k].includes(d[k])) e[k] = d[k]; if (e.avatar && S.jugadors.some(x => x !== j && !x.pend?.includes('avatar') && x.avatar === e.avatar)) return false; P.edita(S, j.id, e); M.fet[j.id] = false; return; }
        case 'fet': if (S.fase !== 'sala' || P.pendent(j)) return false; M.fet[j.id] = !!d.on; return;
        case 'aposta': if (S.fase !== 'apostes' || S.apostes[j.id] !== undefined) return false; S.apostes[j.id] = lim(Math.round(+d.valor || 0), 0, this.topAposta(j)); this.comprova(); return;
        case 'llest': if (S.fase !== 'ronda' || S.ronda.estat !== 'preparat') return false; S.ronda.llests[j.id] = true; this.comprova(); return;
        case 'objecte': return this.objecteM(j, d);
        case 'joc': return m.n !== S.ronda?.n ? false : this.accioM(j, d);
      }
      return false;
    },
    a_iniciarMobils() {
      const S = this.S, M = S.mobils, ok = S.jugadors.filter(j => M.tok[j.id] && M.fet[j.id]); if (ok.length < 2) { this.avis('Calen almenys dos jugadors a punt.', 'error'); return; }
      S.jugadors = ok; return this.a_iniciar();
    },
    // ── Rondes simultànies ──
    apostesM() { const S = this.S; S.congelat = classificacio(S); S.apostes = {}; S.fase = 'apostes'; },
    a_tancaApostes() { const S = this.S; if (S.fase !== 'apostes' || !S.mobils) return false; S.jugadors.forEach(j => { S.apostes[j.id] ??= Math.min(j.punts, Math.round(this.topAposta(j) / 4)); }); this.novaRonda(0); },
    rondesDe(t) { return rondesM(this.S, t.id); },
    novaRonda(k) {
      const S = this.S, t = actual(S), base = this.creaRepte(t, { id: '-', nivell: 'normal' }, k), n = Date.now(); if (base.joc === 'rapid') base.llista = frases(this, 34);
      const reptes = {}; for (const j of S.jugadors) {
        const r = reptes[j.id] = clona(base); r.jugador = j.id; r.n = n; if (r.final) r.aposta = S.apostes[j.id] ?? 0;
        if (j.nivell === 'menut') { // la mateixa pregunta, amb una ajuda
          if (r.joc === 'quiz' || r.joc === 'musica') r.fora.push(tria([0, 1, 2, 3].filter(i => i !== r.bona))); else if (r.joc === 'endevinalla') { r.pistes = 1; r.gratis = 1; } else if (r.joc !== 'rapid') { r.dif = 'f'; JOCS[r.joc].crea(this, r, j); }
        }
      }
      S.ronda = { n, k, total: this.rondesDe(t), joc: base.joc, estat: 'preparat', llests: {}, reptes, temps: base.temps, base }; S.repte = null; S.fase = 'ronda'; S.fins = 0;
    },
    a_comencarRonda() {
      const S = this.S, R = S.ronda; if (S.fase !== 'ronda' || R.estat !== 'preparat' || S.pausa) return false; const t = Date.now(); let mx = 0;
      for (const r of Object.values(R.reptes)) { r.estat = 'actiu'; r.fi = t + r.temps * 1000; r.queda = r.temps * 1000; mx = Math.max(mx, r.temps); } R.temps = mx; R.fi = t + mx * 1000; R.estat = 'actiu'; R.toca = 1; R.tocaT = t;
    },
    objecteM(j, { id, objectiu }) {
      const S = this.S, R = S.ronda, r = R?.reptes[j.id]; if (S.fase !== 'ronda' || !r || !this.potM(j, id)) return false; const ev = { objecte: id, jugador: j.id, n: Date.now(), text: id === 'lembas' ? 'Una segona resposta si falla' : OBJECTES[id].curt };
      if (id === 'anell') { const v = this.jug(objectiu); if (!v || v === j) return false; const x = I.roba(S, j, v); j.anellUsat = true; ev.text = x.parat ? `${v.nom} s'ha protegit amb la Fulla de Lórien!` : `Ha furtat ${x.punts} punts a ${v.nom}`; S.historial.push({ t: Date.now(), jugador: j.id, delta: x.punts, motiu: `Anell Únic contra ${v.nom}` }, { t: Date.now(), jugador: v.id, delta: -x.punts, motiu: `Furt de ${j.nom}` }); }
      I.gasta(j, id); r.usat = id; if (id === 'anduril') r.mods.x2 = true; if (id === 'lembas') r.mods.lembas = true; if (id === 'palantir' || id === 'llum') JOCS[r.joc].pista?.(this, r, id); S.ultObjecte = ev;
    },
    potM(j, id) {
      const S = this.S, R = S.ronda, r = R?.reptes[j.id]; if (!r || !S.cfg.comodins.actius || S.pausa || !I.te(j, id) || r.usat || j.usos >= S.cfg.comodins.maxUsos || r.final && id !== 'palantir') return false; const q = R.estat === 'preparat';
      return id === 'anduril' || id === 'palantir' ? q : id === 'lembas' ? q && ['quiz', 'musica'].includes(r.joc) : id === 'anell' ? q && !j.anellUsat && S.jugadors.length > 1 : id === 'llum' ? R.estat === 'actiu' && r.estat === 'actiu' && DE_PREGUNTA.includes(r.joc) : false;
    },
    accioM(j, d) {
      const S = this.S, R = S.ronda, r = R?.reptes[j.id]; if (S.fase !== 'ronda' || R.estat !== 'actiu' || r?.estat !== 'actiu' || S.pausa) return false; const q = Math.max(0, r.fi - Date.now());
      const respon = () => { r.queda = q; r.estat = 'respost'; this.comprova(); };
      if (LOCALS.includes(r.joc)) {
        if (d.prog !== undefined) { r.prog = String(d.prog).slice(0, 30); if (d.parcial) r.local = this.neta(r, d.parcial); if (!d.fi) return; }
        if (d.fi) { r.local = this.neta(r, d.fi); if (d.fi.titol) r.titol = String(d.fi.titol).slice(0, 60); respon(); return; } return false;
      }
      if (r.joc === 'endevinalla') {
        if (d.pista) return JOCS.endevinalla.pista(this, r, 'pagada'); if (d.prou) { respon(); return; } const t = norma(d.text || ''); if (!t) return false;
        if ((r.q.acceptades || [r.q.correcta]).some(a => quasi(norma(a), t))) { r.correcte = true; respon(); } else r.intents = [...r.intents, String(d.text).slice(0, 30)].slice(-4); return;
      }
      if (r.joc === 'musica' && d.autor) { if (r.autor) return false; r.autor = true; r.pagada = true; return; }
      if (r.joc === 'musica' && d.escolta) { if (Date.now() - R.tocaT < 7000) return false; R.toca++; R.tocaT = Date.now(); return; }
      if (!Number.isInteger(d.op) || d.op < 0 || d.op >= r.ops.length || r.fora.includes(d.op)) return false;
      if (d.op !== r.bona && r.mods.lembas && !r.segona) { r.segona = true; r.fora.push(d.op); return; } // el lembas dona una segona resposta
      r.triada = d.op; respon();
    },
    neta(r, x) { const b = lim(Math.round(+x.base || 0), 0, r.joc === 'habilitat' ? this.S.cfg.punts.habilitat : 50); return { encert: !!x.encert && b > 0, base: b, parts: b ? [[String(x.text || 'Prova').slice(0, 40), b]] : [] }; },
    /** Si ja no falta ningú per respondre, avança */
    comprova() {
      const S = this.S, M = S.mobils; if (!M || S.pausa) return; const vius = S.jugadors.filter(j => M.con[j.id]); if (!vius.length) return;
      if (S.fase === 'apostes' && vius.every(j => S.apostes[j.id] !== undefined)) this.a_tancaApostes();
      else if (S.fase === 'ronda' && S.ronda.estat === 'preparat' && vius.every(j => S.ronda.llests[j.id])) this.a_comencarRonda();
      else if (S.fase === 'ronda' && S.ronda.estat === 'actiu' && vius.every(j => S.ronda.reptes[j.id]?.estat !== 'actiu')) this.bloquejaRonda();
    },
    bloquejaRonda() { const S = this.S, R = S.ronda; if (R.estat !== 'actiu') return; R.estat = 'bloquejat'; S.fins = Date.now() + (R.base.final ? 3400 : LOCALS.includes(R.joc) ? 700 : 1300); },
    ticM(t) { const S = this.S, R = S.ronda; if (S.fase === 'ronda' && R.estat === 'actiu' && t >= R.fi + (LOCALS.includes(R.joc) ? 2500 : 700)) { this.bloquejaRonda(); return true; } return false; },
    revelaRonda() {
      const S = this.S, R = S.ronda;
      for (const j of S.jugadors) {
        const r = R.reptes[j.id]; if (!r || r.res) continue; const no = r.estat !== 'respost'; if (no) r.queda = 0;
        if (LOCALS.includes(r.joc)) this.tanca(r, r.local || { encert: false }); else if (r.joc === 'endevinalla') { r.esgotat = no; JOCS.endevinalla.valida(this, r, !!r.correcte); } else if (r.triada === null || r.triada === undefined) JOCS.quiz.fiTemps(this, r); else JOCS[r.joc].revela(this, r);
      }
      R.estat = 'revelat'; S.fins = 0;
    },
    pausaRonda(p, t) { const R = this.S.ronda; if (R?.estat !== 'actiu') return; const L = Object.values(R.reptes).filter(r => r.estat === 'actiu'); if (p) { L.forEach(r => { r.queda = Math.max(0, r.fi - t); }); R.queda = Math.max(0, R.fi - t); } else { L.forEach(r => { r.fi = t + r.queda; }); R.fi = t + R.queda; } },
    quedaRonda() { const R = this.S.ronda; return !R ? 0 : R.estat === 'preparat' ? R.temps * 1000 : R.estat === 'actiu' && !this.S.pausa ? Math.max(0, R.fi - Date.now()) : R.queda || 0; },

    // ── Què veu cada mòbil ──
    vistaDe(tok) {
      const S = this.S, M = S.mobils; if (!M) return { p: 'tancada' }; const j = this.jugTok(tok);
      if (!j) { const ple = Object.keys(M.tok).length >= S.cfg.places; return { p: 'qui', noms: S.jugadors.filter(x => M.tok[x.id] ? !M.con[x.id] : !ple).map(x => ({ id: x.id, nom: x.nom, ocupat: !!M.tok[x.id] })), nou: S.fase === 'sala' && !ple }; }
      const cl = S.congelat || classificacio(S), jo = { id: j.id, nom: j.nom, avatar: j.avatar, faccio: j.faccio, punts: j.punts, pos: cl.find(x => x.id === j.id)?.pos, objectes: j.objectes, pend: j.pend || [], g: j.g, nivell: j.nivell }, v = { p: 'espera', jo, pausa: S.pausa }, t = S.ruta.length ? actual(S) : null;
      const diu = (a, b = '') => { v.a = a; v.b = b; return v; };
      switch (S.fase) {
        case 'sala': return { ...v, p: M.fet[j.id] ? 'fet' : 'personatge', vers: versDe(j), usats: S.jugadors.filter(x => x !== j && !x.pend?.includes('avatar')).map(x => x.avatar) };
        case 'presentacio': return diu('Comença l\'aventura!', 'Mira la tele: arriba la companyia.');
        case 'mapa': return diu('Pròxima parada: ' + nomBaix(t), 'Mira el mapa a la tele.');
        case 'viatge': return diu('De camí…', 'Agafa forces.');
        case 'intro': return { ...diu(t.prova, t.nom), regles: t.regles };
        case 'apostes': return S.apostes[j.id] === undefined ? { ...v, p: 'aposta', max: this.topAposta(j) } : diu('Aposta segellada', `Has apostat ${S.apostes[j.id]} punts. Ningú més ho sap.`);
        case 'ronda': return this.vistaRonda(j, v);
        case 'cofre': { const c = S.cofres[S.k], meu = c?.jugador === j.id; return meu && c.objecte ? { ...diu('És per a tu!', OBJECTES[c.objecte].text), objecte: c.objecte } : diu('S\'obri un cofre…', meu ? 'És per a tu!' : 'Mira qui se l\'emporta.'); }
        case 'classificacio': return diu(`Vas en el lloc ${jo.pos}`, jo.pos === 1 ? 'Que no se t\'escape la corona!' : 'Encara queda camí.');
        case 'cerimonia': case 'fi': { const i = S.cer.ordre.findIndex(x => x.id === j.id), x = S.cer.ordre[i]; if (S.fase === 'fi' || S.cer.pas > i) return { ...v, p: 'final', pos: x.pos, titol: titol(x.pos - 1, j.g), regal: regal(S, x.pos), punts: x.punts }; return diu('La cerimònia', 'Mira la tele… i creua els dits.'); }
      }
      return diu('El Torneig de l\'Anell', 'Mira la tele.');
    },
    vistaRonda(j, v) {
      const S = this.S, R = S.ronda, r = R.reptes[j.id], t = actual(S); if (!r) return { ...v, a: 'Mira la tele', b: '' };
      const o = { ...v, p: 'ronda', n: R.n, estat: R.estat, meu: r.estat, joc: r.joc, lloc: t.nom, prova: t.prova, final: r.final, aposta: r.aposta, num: R.k + 1, total: R.total, difPunts: r.difPunts, usat: r.usat, usables: Object.keys(j.objectes).filter(k => this.potM(j, k)), llest: !!R.llests[j.id], temps: r.temps, queda: r.estat === 'actiu' && R.estat === 'actiu' && !S.pausa ? Math.max(0, r.fi - Date.now()) : r.queda };
      if (o.usables.includes('anell')) o.rivals = S.jugadors.filter(x => x !== j).map(x => ({ id: x.id, nom: x.nom, avatar: x.avatar }));
      if (LOCALS.includes(r.joc)) { o.mini = JOCS[r.joc].titol?.(r) || [t.prova, t.regles.join(' ')]; if (R.estat !== 'revelat') { const { res, local, ...z } = r; o.r = z; o.punts = { habilitat: S.cfg.punts.habilitat, rapidesa: S.cfg.punts.rapidesa }; } }
      else if (R.estat !== 'preparat') { o.text = r.q.text; if (r.ops) { o.ops = r.ops; o.fora = r.fora; o.triada = r.triada; o.segona = r.segona; } if (r.joc === 'musica') { o.autor = r.autor ? r.q.artista || 'Sense dades' : null; } if (r.joc === 'endevinalla') { o.pistes = r.q.pistes.filter(Boolean).slice(0, r.pistes); o.mesPistes = r.pistes < r.q.pistes.filter(Boolean).length; o.intents = r.intents; } o.cost = S.cfg.punts.penalPista; }
      if (R.estat === 'revelat') { if (r.ops) o.bona = r.bona; const e = LOCALS.includes(r.joc) ? { titol: r.titol || r.prog || '', text: '' } : JOCS[r.joc].explica(r); o.res = { encert: r.res.encert, delta: r.res.delta, parts: r.res.parts, titol: e.titol, text: e.text, esgotat: r.esgotat }; }
      return o;
    },
  });
  return Motor;
};
