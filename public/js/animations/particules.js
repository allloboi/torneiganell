// Partícules: ambient de cada territori, espurnes, confeti i focs artificials. Amb límit fix per a no perdre memòria.
import { G } from '../core/grafics.js';
import { tria } from '../utils/utils.js';
const MAX = 900, TAU = Math.PI * 2;
const lluent = c => { const s = document.createElement('canvas'); s.width = s.height = 64; const x = s.getContext('2d'), g = x.createRadialGradient(32, 32, 0, 32, 32, 32); g.addColorStop(0, '#fff'); g.addColorStop(0.18, c); g.addColorStop(1, 'transparent'); x.fillStyle = g; x.fillRect(0, 0, 64, 64); return s; };
const fulla = c => { const s = document.createElement('canvas'); s.width = s.height = 32; const x = s.getContext('2d'); x.translate(16, 16); x.fillStyle = c; x.beginPath(); x.moveTo(0, -14); x.quadraticCurveTo(12, -2, 0, 14); x.quadraticCurveTo(-12, -2, 0, -14); x.fill(); x.strokeStyle = 'rgba(0,0,0,.3)'; x.beginPath(); x.moveTo(0, -12); x.lineTo(0, 14); x.stroke(); return s; };
export class Particules {
  constructor(cv) { this.cv = cv; this.x = cv.getContext('2d'); this.p = []; this.tipus = null; this.nivell = 1; this.S = { or: lluent('#ffc24a'), foc: lluent('#ff6a1a'), blau: lluent('#7cc4ff'), verd: lluent('#a8e060'), roig: lluent('#ff4a3a'), lila: lluent('#c08aff'), pols: lluent('#e8d8b0') }; this.F = ['#c98a2a', '#8fae3a', '#b5562a', '#dcb84a'].map(fulla); this.mida(); addEventListener('resize', () => this.mida()); }
  mida() { const k = Math.min(1, (G.lleu ? 800 : 1920) / innerWidth); this.k = k; this.net = false; this.cv.width = innerWidth * k; this.cv.height = innerHeight * k; this.u = this.cv.height / 1080; }
  ambient(t) { this.tipus = t; }
  add(o) { if (this.p.length < (G.lleu ? 130 : MAX * this.nivell)) this.p.push(o); }
  neix() {
    const W = this.cv.width, H = this.cv.height, u = this.u, r = Math.random; if (this.nivell < 0.2 || r() > (this.dens ?? 1)) return;
    switch (this.tipus) {
      case 'fulles': if (r() < 0.05) this.add({ im: tria(this.F), x: r() * W * 1.2, y: -30, vx: -40 * u - r() * 50 * u, vy: 50 * u + r() * 50 * u, s: (14 + r() * 18) * u, a: r() * 6, va: r() * 3 - 1.5, v: 24, m: 24, w: r() * 6, o: 0.85 }); break;
      case 'espurnes': if (r() < 0.16) this.add({ im: r() < 0.7 ? this.S.or : this.S.blau, x: r() * W, y: H * (0.35 + r() * 0.7), vx: (r() - 0.5) * 16 * u, vy: -(6 + r() * 20) * u, s: (6 + r() * 14) * u, v: 6, m: 6, w: r() * 6, l: 1, o: 0.8 }); break;
      case 'cendra': if (r() < 0.45) this.add({ im: this.S.foc, x: r() * W, y: H + 10, vx: (r() - 0.3) * 60 * u, vy: -(50 + r() * 130) * u, s: (5 + r() * 12) * u, v: 8, m: 8, w: r() * 6, l: 1, o: 0.95 }); break;
      case 'pols': if (r() < 0.12) this.add({ im: this.S.pols, x: r() * W, y: r() * H, vx: (8 + r() * 22) * u, vy: (r() - 0.6) * 10 * u, s: (4 + r() * 9) * u, v: 8, m: 8, w: r() * 6, l: 1, o: 0.4 }); break;
    }
  }
  /** Esclat d'espurnes al centre d'un element */
  esclat(el, n = 40, col = 'or', f = 1) { const b = el.getBoundingClientRect ? el.getBoundingClientRect() : el, x = (b.left + b.width / 2) * this.k, y = (b.top + b.height / 2) * this.k; n *= this.nivell; for (let i = 0; i < n; i++) { const a = Math.random() * TAU, v = (80 + Math.random() * 480) * this.u * f; this.add({ im: this.S[col], x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v, g: 260 * this.u, d: 1.6, s: (7 + Math.random() * 17) * this.u, v: 1.5, m: 1.5, l: 1, o: 1 }); } }
  confeti(n = 160) { const W = this.cv.width, u = this.u, c = ['#e8b93c', '#c9402f', '#f3e6c4', '#3f8f5a', '#4a86c0']; for (let i = 0; i < n * this.nivell; i++) this.add({ c: tria(c), x: Math.random() * W, y: -Math.random() * 500 * u - 20, vx: (Math.random() - 0.5) * 90 * u, vy: (120 + Math.random() * 190) * u, s: (9 + Math.random() * 12) * u, a: Math.random() * 6, va: (Math.random() - 0.5) * 9, v: 9, m: 9, w: Math.random() * 6, o: 1 }); }
  coet(so) { const W = this.cv.width, H = this.cv.height, u = this.u, x = W * (0.12 + Math.random() * 0.76), y = H * (0.1 + Math.random() * 0.3), c = tria(['or', 'blau', 'verd', 'roig', 'lila']); this.add({ im: this.S.or, x, y: H, vx: 0, vy: -(H - y) / 0.75, s: 16 * u, v: 0.75, m: 0.75, l: 1, o: 1, fi: () => { so?.(); const n = 70 * this.nivell, r = 240 + Math.random() * 200; for (let i = 0; i < n; i++) { const a = i / n * TAU, v = r * u * (0.55 + Math.random() * 0.5); this.add({ im: this.S[c], x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v, g: 90 * u, d: 1.3, s: (9 + Math.random() * 11) * u, v: 1.9, m: 1.9, l: 1, o: 1 }); } } }); }
  dibuixa(dt) {
    if (!this.redu && !G.lleu) this.neix(); if (!this.p.length) { if (!this.net) { this.x.clearRect(0, 0, this.cv.width, this.cv.height); this.net = true; this.cv.style.visibility = 'hidden'; } return; } if (this.net !== false) { this.net = false; this.cv.style.visibility = ''; }
    const x = this.x, s = dt / 1000; x.clearRect(0, 0, this.cv.width, this.cv.height); let n = 0; const P = this.p, len = P.length; const nous = [];
    for (let i = 0; i < len; i++) {
      const p = P[i]; p.v -= s; if (p.v <= 0) { if (p.fi) nous.push(p.fi); continue; } if (p.d) { const k = Math.exp(-p.d * s); p.vx *= k; p.vy *= k; } if (p.g) p.vy += p.g * s; p.x += p.vx * s; p.y += p.vy * s; if (p.w !== undefined) { p.w += s * 2; p.x += Math.sin(p.w) * 0.7 * this.u; } if (p.y > this.cv.height + 40 && p.vy > 0) continue; P[n++] = p;
      const t = p.v / p.m; x.globalAlpha = p.o * Math.min(1, t * 3, (1 - t) * 8 + (p.g || p.fi ? 1 : 0)); x.globalCompositeOperation = p.l ? 'lighter' : 'source-over';
      if (p.a !== undefined) { p.a += p.va * s; x.setTransform(Math.cos(p.a), Math.sin(p.a) * 1, -Math.sin(p.a) * Math.cos((p.w || 0) * 2), Math.cos(p.a) * Math.cos((p.w || 0) * 2), p.x, p.y); if (p.c) { x.fillStyle = p.c; x.fillRect(-p.s / 2, -p.s / 4, p.s, p.s / 2); } else x.drawImage(p.im, -p.s / 2, -p.s / 2, p.s, p.s); x.setTransform(1, 0, 0, 1, 0, 0); } else x.drawImage(p.im, p.x - p.s, p.y - p.s, p.s * 2, p.s * 2);
    }
    P.length = n; nous.forEach(f => f()); x.globalAlpha = 1; x.globalCompositeOperation = 'source-over';
  }
}
