// Fons del mode fluid: la imatge es difumina i s'enfosquix una sola vegada, i després només es mou i es fon (sense WebGL)
import { recurs } from '../utils/utils.js';
export class FonsFluid {
  constructor(vell) { this.q = 1; this.im = new Map(); this.div = document.createElement('div'); this.div.id = 'fons'; this.div.className = 'fons-fluid'; vell.replaceWith(this.div); this.f = 1; this.l = 0; }
  carrega(n) { if (!this.im.has(n)) this.im.set(n, new Promise((ok, ko) => { const i = new Image(); i.onload = () => (i.decode ? i.decode() : Promise.resolve()).catch(() => {}).then(() => ok(i)); i.onerror = ko; i.src = recurs(`images/${n}.webp`); })); return this.im.get(n); }
  canvia(n) { this.nom = n; this.demana(); }
  to(f = 1, l = 0) { this.f = f; this.l = l; this.demana(); }
  demana() { clearTimeout(this.t); this.t = setTimeout(() => this.pinta(), 0); }
  async pinta() {
    const n = this.nom, k = [n, this.f.toFixed(2), this.l].join(); if (!n || k === this.k) return; this.k = k; const i = await this.carrega(n).catch(() => null); if (!i || this.k !== k) return;
    const W = 1280, H = 720, c = document.createElement('canvas'); c.width = W; c.height = H; const x = c.getContext('2d'); x.imageSmoothingQuality = 'high';
    if (this.l > 0.4) { let w = W / 2, a = i; const fi = W / (1 + this.l * 3.2); for (;;) { const d = document.createElement('canvas'); d.width = Math.max(8, w); d.height = d.width * 9 / 16; const y = d.getContext('2d'); y.imageSmoothingQuality = 'high'; y.drawImage(a, 0, 0, d.width, d.height); a = d; if (w <= fi) break; w = Math.max(fi, w / 2); } x.drawImage(a, 0, 0, W, H); } else x.drawImage(i, 0, 0, W, H);
    x.fillStyle = `rgba(4,7,6,${1 - Math.min(1, this.f)})`; x.fillRect(0, 0, W, H); const g = x.createRadialGradient(W / 2, H / 2, H * 0.35, W / 2, H / 2, W * 0.62); g.addColorStop(0, 'transparent'); g.addColorStop(1, 'rgba(0,0,0,.5)'); x.fillStyle = g; x.fillRect(0, 0, W, H);
    const vells = [...this.div.children]; this.div.append(c); if (!vells.length) return; try { await c.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 500, easing: 'ease-out' }).finished; } catch { /* substituït */ } vells.forEach(v => v.remove());
  }
  dibuixa() {} qualitat() {}
}
