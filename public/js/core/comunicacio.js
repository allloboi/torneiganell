// Comunicació TV ⇄ presentador. BroadcastChannel com a via principal; postMessage i localStorage com a alternatives.
const NOM = 'torneig-anell';
export class Canal {
  constructor(rol) {
    this.rol = rol; this.id = Math.random().toString(36).slice(2); this.n = 0; this.vist = new Set(); this.oients = []; this.finestres = new Set();
    try { this.bc = new BroadcastChannel(NOM); this.bc.onmessage = e => this.rep(e.data); } catch { this.bc = null; }
    addEventListener('storage', e => { if (e.key === NOM + '.msg' && e.newValue) try { this.rep(JSON.parse(e.newValue)); } catch { /* missatge malmés */ } });
    addEventListener('message', e => { if (e.data?.canal === NOM) { if (e.source && e.source !== window) this.finestres.add(e.source); this.rep(e.data); } });
    if (window.opener) this.finestres.add(window.opener);
  }
  afigFinestra(w) { if (w) this.finestres.add(w); }
  rep(m) {
    if (!m || m.de === this.id || this.vist.has(m.k)) return;
    this.vist.add(m.k); if (this.vist.size > 400) this.vist = new Set([...this.vist].slice(-150));
    this.oients.forEach(f => f(m.tipus, m.dades, m));
  }
  envia(tipus, dades) {
    const m = { canal: NOM, k: this.id + (++this.n), de: this.id, rol: this.rol, tipus, dades };
    if (this.bc) this.bc.postMessage(m);
    let altra = false; for (const w of this.finestres) { try { if (w.closed) this.finestres.delete(w); else { w.postMessage(m, '*'); altra = true; } } catch { this.finestres.delete(w); } }
    if (!this.bc && !altra) try { localStorage.setItem(NOM + '.msg', JSON.stringify(m)); } catch { /* ple */ }
  }
  escolta(f) { this.oients.push(f); }
}
