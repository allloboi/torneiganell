// Guardat automàtic, partides, importació/exportació i fragments d'àudio propis
import { estatInicial, configInicial, VERSIO } from './estat.js';
import { TERRITORIS } from '../data/mon.js';
const K = 'torneig-anell.', get = k => { try { return JSON.parse(localStorage.getItem(K + k)); } catch { return null; } };
export let errorGuardat = false;
const set = (k, v) => { try { localStorage.setItem(K + k, JSON.stringify(v)); errorGuardat = false; return true; } catch (e) { errorGuardat = true; console.warn('No es pot guardar', e); return false; } };
const fon = (a, b) => { for (const k in b) if (b[k] && typeof b[k] === 'object' && !Array.isArray(b[k]) && a[k] && typeof a[k] === 'object') fon(a[k], b[k]); else if (b[k] !== undefined) a[k] = b[k]; return a; };
export function cfgSana(c) { const cfg = fon(configInicial(), c); cfg.proves = TERRITORIS.map(t => ({ ...configInicial().proves.find(p => p.id === t.id), ...(Array.isArray(c.proves) ? c.proves : []).find(p => p.id === t.id) })); return cfg; }
/** Completa i valida un estat llegit de fora */
export function sana(e) {
  if (!e || typeof e !== 'object' || !Array.isArray(e.jugadors) || !e.cfg || typeof e.fase !== 'string') throw new Error('El fitxer no és una partida vàlida.');
  const n = estatInicial(), cfg = cfgSana(e.cfg);
  const s = { ...n, ...e, cfg, v: VERSIO };
  // Una prova a mitges torna al començament del torn, amb la mateixa pregunta
  if (s.fase === 'joc' && s.repte && s.repte.estat !== 'revelat') { s.fase = 'torn'; s.reinicia = true; }
  if (s.mobils) s.mobils = { ...s.mobils, con: {} };
  if (s.fase === 'ronda' && s.ronda && s.ronda.estat !== 'revelat') { s.ronda.estat = 'preparat'; s.ronda.llests = {}; for (const r of Object.values(s.ronda.reptes)) Object.assign(r, { estat: 'preparat', triada: null, queda: r.temps * 1000, local: null, prog: '' }); }
  s.capa = null; s.avis = null; if (s.fins) s.fins = Date.now() + 4000;
  return s;
}
export const guarda = S => set('actual', S);
export const recupera = () => { const e = get('actual'); if (!e) return null; try { return sana(e); } catch { return null; } };
export const guardaBanc = b => set('banc', b);
export const recuperaBanc = () => { const b = get('banc'); return Array.isArray(b) && b.length ? b : null; };
export const esborraBanc = () => localStorage.removeItem(K + 'banc');
export const partides = () => get('partides') || [];
export function guardaPartida(S, nom) { const p = partides(); p.unshift({ id: Date.now().toString(36), nom: nom || 'Partida', data: Date.now(), estat: S }); return set('partides', p.slice(0, 12)); }
export const esborraPartida = id => set('partides', partides().filter(p => p.id !== id));
export function validaBanc(b) {
  if (!Array.isArray(b)) throw new Error('El fitxer ha de contindre una llista de preguntes.');
  const T = ['trivial', 'croniques', 'especial', 'final', 'endevinalla', 'vf', 'musica'];
  b.forEach((q, i) => {
    const e = m => { throw new Error(`Pregunta ${i + 1}: ${m}`); };
    if (!T.includes(q.tipus)) e('el tipus no és vàlid.'); if (!q.text) e("falta l'enunciat.");
    if (q.tipus === 'vf') { if (typeof q.valor !== 'boolean') e('«valor» ha de ser true o false.'); }
    else if (!q.correcta) e('falta la resposta correcta.');
    if (['trivial', 'croniques', 'especial', 'final'].includes(q.tipus) && (!Array.isArray(q.incorrectes) || q.incorrectes.length !== 3 || new Set([q.correcta, ...q.incorrectes]).size !== 4)) e('calen tres respostes incorrectes diferents.');
    if (q.tipus === 'musica' && !q.fragment && !q.audio) e("falta el fragment d'àudio.");
    if (!['f', 'm', 'd'].includes(q.dif)) q.dif = 'm'; q.id ||= 'x' + Math.random().toString(36).slice(2, 9); q.temps = +q.temps || 30; q.punts = +q.punts || 0; q.cat ||= 'general'; q.expl ||= '';
  });
  const ids = new Set(); b.forEach(q => { while (ids.has(q.id)) q.id += 'b'; ids.add(q.id); }); return b;
}
// Fragments d'àudio propis: IndexedDB (localStorage és massa menut)
const bd = () => new Promise((ok, ko) => { const r = indexedDB.open('torneig-anell', 1); r.onupgradeneeded = () => r.result.createObjectStore('audio'); r.onsuccess = () => ok(r.result); r.onerror = () => ko(r.error); });
const op = async (m, f) => { const d = await bd(); return new Promise((ok, ko) => { const t = d.transaction('audio', m), q = f(t.objectStore('audio')); t.oncomplete = () => { ok(q.result); d.close(); }; t.onerror = () => ko(t.error); }); };
export const guardaAudio = (id, buf) => op('readwrite', s => s.put(buf, id));
export const lligAudio = id => op('readonly', s => s.get(id));
export const clausAudio = () => op('readonly', s => s.getAllKeys());
export const esborraAudio = id => op('readwrite', s => s.delete(id));
