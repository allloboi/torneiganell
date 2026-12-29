// Mode fluid: per a teles i aparells justos de potència. Tot el que es mou són capes que la gràfica desplaça sola.
import { $$, espera, recurs } from '../utils/utils.js';
const TELE = /Web0S|WebOS|SMART-?TV|SmartTV|Tizen|NetCast|HbbTV|BRAVIA|AFT[A-Z]|GoogleTV|Android TV/i;
export const G = { lleu: false };
/** 'auto' (teles i navegadors antics) | 'fluid' | 'complet' */
export const volFluid = m => m === 'fluid' || m !== 'complet' && (!!window.__ANTIC__ || TELE.test(navigator.userAgent) || /[?&]fluid\b/.test(location.search));
export function posaFluid(v) { G.lleu = v; document.body.classList.toggle('lleu', v); }
export const fotograma = () => new Promise(r => { requestAnimationFrame(() => requestAnimationFrame(r)); setTimeout(r, 250); });
/** Espera que les imatges d'una pantalla estiguen descodificades i pintades abans de mostrar-la */
export async function prepara(el, max = 900) { const l = $$('img', el).filter(i => i.src).map(i => (i.decode ? i.decode() : Promise.resolve()).catch(() => {})); await Promise.race([Promise.all(l), espera(max)]); await fotograma(); }
const vist = new Map();
/** Descodifica imatges per endavant, d'una en una */
export async function avanca(noms) { for (const n of noms) if (!vist.has(n)) { const i = new Image(); vist.set(n, i); i.src = recurs(n); await (i.decode ? i.decode() : Promise.resolve()).catch(() => {}); await espera(60); } }
