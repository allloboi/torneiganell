// Connexió WebSocket amb reconnexió automàtica
export class Xarxa {
  constructor(sala, rol, id, on, ruta) { Object.assign(this, { sala, rol, id, on, ruta, cua: [], intents: 0, viu: true }); this.obri(); this.v = () => { if (!document.hidden) this.desperta(); }; document.addEventListener('visibilitychange', this.v); addEventListener('online', this.v); this.b = setInterval(() => this.batega(), 8000); }
  obri() {
    if (!this.viu) return; clearTimeout(this.t); const w = this.ws = new WebSocket(`${location.protocol === 'https:' ? 'wss' : 'ws'}://${location.host}${this.ruta || `/api/sala/${this.sala}?rol=${this.rol}&id=${this.id}`}`); let fi = false;
    w.onopen = () => { if (this.ws !== w) return; this.intents = 0; this.pong = Date.now(); this.on('obert'); this.cua.splice(0).forEach(m => w.send(m)); };
    w.onmessage = e => { if (this.ws !== w) return; this.pong = Date.now(); if (e.data === 'pong') return; let m; try { m = JSON.parse(e.data); } catch { return; } if (m.t === 'error') { fi = true; this.para(); } this.on(m.t, m.d, m.de); };
    w.onclose = e => { if (this.ws !== w || fi) return; this.on('tancat', e.code); if (e.code === 4001) { this.para(); this.on('substituit'); return; } this.t = setTimeout(() => this.obri(), Math.min(6000, 400 * 2 ** this.intents++)); };
  }
  batega() { if (this.ws?.readyState === 1) { if (Date.now() - this.pong > 20000) { const w = this.ws; w.onclose = null; try { w.close(); } catch { /* res */ } this.on('tancat', 0); this.obri(); } else this.ws.send('ping'); } }
  desperta() { if (this.viu && (!this.ws || this.ws.readyState > 1)) { this.intents = 0; this.obri(); } else this.batega(); }
  envia(m) { const s = JSON.stringify(m); if (this.ws?.readyState === 1) this.ws.send(s); else { this.cua.push(s); if (this.cua.length > 20) this.cua.shift(); } }
  para() { this.viu = false; clearTimeout(this.t); clearInterval(this.b); document.removeEventListener('visibilitychange', this.v); removeEventListener('online', this.v); try { this.ws?.close(1000); } catch { /* res */ } }
}
export const aleatori = (n, a = 'abcdefghijklmnopqrstuvwxyz0123456789') => { const v = crypto.getRandomValues(new Uint32Array(n)); return [...v].map(x => a[x % a.length]).join(''); };
export const codiSala = () => aleatori(4, 'ABCDEFGHJKLMNPRSTUVXYZ');
/** Manté la pantalla encesa mentre es juga */
export function pantallaEncesa() { let l; const f = async () => { try { if (!document.hidden && (!l || l.released)) l = await navigator.wakeLock?.request('screen'); } catch { /* no permés */ } }; f(); document.addEventListener('visibilitychange', f); addEventListener('pointerdown', f); }
