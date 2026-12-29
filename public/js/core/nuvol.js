// Configuració compartida al servidor i enllaç en directe entre l'Admin (PC) i la TV
import { Xarxa } from '../mobils/xarxa.js';
import { configInicial } from './estat.js';
import { cfgSana, validaBanc } from './persistencia.js';
const crida = async (r, m = 'GET', d) => { const x = await fetch(r, { method: m, cache: 'no-store', credentials: 'same-origin', ...(d ? { headers: { 'content-type': 'application/json' }, body: JSON.stringify(d) } : {}) }), j = await x.json().catch(() => ({})); if (!x.ok) throw Object.assign(new Error(j.error || 'El servidor no respon.'), { codi: x.status }); return j; };
export const estatPin = () => crida('/api/admin');
export const entra = (pin, nou) => crida('/api/admin/entra', 'POST', { pin, nou });
export const canviaPin = pin => crida('/api/admin/pin', 'POST', { pin });
export async function llegeixConfig() { const c = await crida('/api/config'); let banc = null; if (c.banc) try { banc = validaBanc(c.banc); } catch (e) { console.warn(e); } return { cfg: c.cfg ? cfgSana(c.cfg) : configInicial(), banc, nova: !c.cfg }; }
/** Guarda agrupant els canvis seguits. `enFi(error)` avisa del resultat. */
export function guardador(enFi) { let p = {}, t, viu = false; const f = async () => { if (viu) return; viu = true; const d = p; p = {}; try { await crida('/api/config', 'PUT', d); enFi?.(null); } catch (e) { p = { ...d, ...p }; enFi?.(e); t = setTimeout(f, 5000); } viu = false; if (Object.keys(p).length) { clearTimeout(t); t = setTimeout(f, 600); } }; return d => { Object.assign(p, d); clearTimeout(t); t = setTimeout(f, 500); }; }
/** Enllaç entre finestres remotes. `on(tipus, dades)` rep els missatges i `altres(n)` quantes n'hi ha a l'altra banda. */
export class Enllac {
  constructor(rol, on, altres) { this.n = 0; this.x = new Xarxa(null, rol, '', (t, d) => { if (t === 'c') on(d.t, d.d); if (t === 'altres') altres(this.n = d); if (t === 'tancat') altres(this.n = 0); }, `/api/admin/ws?rol=${rol}`); }
  envia(t, d) { if (this.n && this.x.ws?.readyState === 1) this.x.ws.send(JSON.stringify({ t: 'c', d: { t, d } })); }
}
