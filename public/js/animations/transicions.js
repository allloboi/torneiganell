// Transicions entre fases (Web Animations API). Cada una tapa la pantalla, executa el canvi i destapa.
import { G, prepara, fotograma } from '../core/grafics.js';
import { nou, espera, recurs } from '../utils/utils.js';
const an = (el, k, ms, e = 'cubic-bezier(.6,0,.25,1)', o = {}) => el.animate(k, { duration: ms, easing: e, fill: 'both', ...o }).finished.catch(() => {});
export class Transicions {
  constructor(capa, api) { this.c = capa; this.api = api; this.cua = Promise.resolve(); }
  fes(tipus, canvi) { return this.cua = this.cua.then(() => this._(tipus, canvi)).catch(e => { console.error(e); this.c.replaceChildren(); }); }
  async _(tipus, canvi) {
    const r = this.api.reduides(); if (r && tipus !== 'cap') tipus = 'curta'; if (G.lleu) { await this.fluid(tipus, canvi); return; } const f = this['t_' + tipus]; if (!f) return canvi(); await f.call(this, canvi); this.c.replaceChildren();
  }
  /** Mode fluid: una sola capa tapa la pantalla, es munta i es pinta tot davall, i només llavors es destapa */
  async fluid(tipus, canvi) {
    const amaga = async () => { await canvi(); await prepara(document.getElementById('pantalla')); };
    if (tipus === 'cap') { await canvi(); return; }
    if (tipus === 'porta') {
      const p = nou(`<div class="t-porta">${['e', 'd'].map(c => `<div class="fulla ${c}" style="background-image:url('${recurs('images/pedra.webp')}')"></div>`).join('')}</div>`), [e, d] = p.children; this.c.append(p); await fotograma(); this.api.so('porta', 1, 1.5);
      await Promise.all([an(e, [{ transform: 'translateX(-102%)' }, { transform: 'none' }], 620, 'cubic-bezier(.5,0,.8,.6)'), an(d, [{ transform: 'translateX(102%)' }, { transform: 'none' }], 620, 'cubic-bezier(.5,0,.8,.6)')]); await amaga(); this.api.so('porta', 0.9);
      await Promise.all([an(e, [{ transform: 'none' }, { transform: 'translateX(-102%)' }], 800, 'cubic-bezier(.5,0,.3,1)'), an(d, [{ transform: 'none' }, { transform: 'translateX(102%)' }], 800, 'cubic-bezier(.5,0,.3,1)')]); this.c.replaceChildren(); return;
    }
    if (tipus === 'foc') {
      const f = nou('<div class="f-foc"></div>'); this.c.append(f); await fotograma(); this.api.so('foc', 1.2); await an(f, [{ transform: 'translateY(105%)' }, { transform: 'translateY(0)' }], 620, 'cubic-bezier(.4,0,.5,1)'); await amaga(); await an(f, [{ transform: 'translateY(0)' }, { transform: 'translateY(-105%)' }], 700, 'cubic-bezier(.5,0,.6,1)'); this.c.replaceChildren(); return;
    }
    const v = nou(`<div class="vel f-${tipus}"></div>`); this.c.append(v); if (tipus !== 'curta') this.api.so('xiu'); await an(v, [{ opacity: 0 }, { opacity: 1 }], tipus === 'curta' ? 180 : 320, 'ease-in'); await amaga(); await an(v, [{ opacity: 1 }, { opacity: 0 }], tipus === 'curta' ? 280 : 480, 'ease-out'); this.c.replaceChildren();
  }
  async t_curta(canvi) { const v = nou('<div class="vel"></div>'); this.c.append(v); await an(v, [{ opacity: 0 }, { opacity: 1 }], 200, 'ease-in'); await canvi(); await an(v, [{ opacity: 1 }, { opacity: 0 }], 320, 'ease-out'); }
  async t_boira(canvi) {
    const b = nou(`<div class="t-boira">${'<i></i>'.repeat(5)}</div>`); this.c.append(b); this.api.so('xiu'); const i = [...b.children];
    await Promise.all(i.map((x, k) => an(x, [{ transform: `translateX(${k % 2 ? 110 : -110}%) scale(1.2)`, opacity: 0 }, { transform: 'none', opacity: 1 }], 620, 'cubic-bezier(.3,0,.3,1)', { delay: k * 45 }))); await canvi(); await espera(60);
    await Promise.all(i.map((x, k) => an(x, [{ transform: 'none', opacity: 1 }, { transform: `translateX(${k % 2 ? -110 : 110}%) scale(1.5)`, opacity: 0 }], 820, 'cubic-bezier(.4,0,.6,1)', { delay: k * 45 })));
  }
  async t_mapa(canvi) {
    const m = nou(`<div class="t-mapa"><div class="full" style="background-image:url('${recurs('images/pergami.webp')}')"></div><div class="rotllo e"></div><div class="rotllo d"></div></div>`); this.c.append(m); const [f, e, d] = m.children; this.api.so('xiu', 1, 0.7);
    const o = 'cubic-bezier(.5,0,.2,1)'; await Promise.all([an(e, [{ opacity: 0, transform: 'translateX(46vw) scaleY(.6)' }, { opacity: 1, transform: 'translateX(46vw)' }], 260), an(d, [{ opacity: 0, transform: 'translateX(-46vw) scaleY(.6)' }, { opacity: 1, transform: 'translateX(-46vw)' }], 260), an(f, [{ clipPath: 'inset(0 50% 0 50%)' }, { clipPath: 'inset(0 50% 0 50%)' }], 1)]);
    await Promise.all([an(f, [{ clipPath: 'inset(0 50% 0 50%)' }, { clipPath: 'inset(0 0 0 0)' }], 760, o), an(e, [{ transform: 'translateX(46vw)' }, { transform: 'translateX(-5vw)' }], 760, o), an(d, [{ transform: 'translateX(-46vw)' }, { transform: 'translateX(5vw)' }], 760, o)]); await canvi(); await espera(80);
    await an(m, [{ opacity: 1, transform: 'scale(1)', filter: 'blur(0)' }, { opacity: 0, transform: 'scale(1.35)', filter: 'blur(14px)' }], 640, 'ease-in');
  }
  async t_porta(canvi) {
    const p = nou(`<div class="t-porta">${['e', 'd'].map(c => `<div class="fulla ${c}" style="background-image:linear-gradient(${c === 'e' ? 90 : 270}deg,#0008,#0000 30%,#0009),url('${recurs('images/pedra.webp')}')"><svg viewBox="0 0 100 200" preserveAspectRatio="xMidYMid meet"><g transform="${c === 'd' ? 'translate(100 0) scale(-1 1)' : ''}"><path d="M100 24Q38 30 30 96V190M100 38Q50 44 43 100V190M100 62l-14 16 14 16M62 118h38M62 128h38M72 118v60M84 118v60M100 144l-9 9 9 9"/><circle cx="58" cy="76" r="7"/><circle cx="36" cy="60" r="3"/></g></svg></div>`).join('')}<div class="escletxa"></div></div>`); this.c.append(p); const [e, d, l] = p.children; this.api.so('porta', 1, 1.5);
    await Promise.all([an(e, [{ transform: 'translateX(-102%)' }, { transform: 'none' }], 780, 'cubic-bezier(.7,0,.9,.6)'), an(d, [{ transform: 'translateX(102%)' }, { transform: 'none' }], 780, 'cubic-bezier(.7,0,.9,.6)')]);
    await an(p, [{ transform: 'translateY(0)' }, { transform: 'translateY(-9px)' }, { transform: 'translateY(6px)' }, { transform: 'none' }], 200, 'linear'); p.classList.add('brilla'); await canvi(); await espera(900); this.api.so('porta', 0.9);
    an(l, [{ opacity: 1, transform: 'scaleX(1)' }, { opacity: 0, transform: 'scaleX(60)' }], 1000, 'ease-in'); await Promise.all([an(e, [{ transform: 'perspective(1800px) rotateY(0)' }, { transform: 'perspective(1800px) rotateY(-88deg)', filter: 'brightness(.2)' }], 1150, 'cubic-bezier(.6,0,.5,1)'), an(d, [{ transform: 'perspective(1800px) rotateY(0)' }, { transform: 'perspective(1800px) rotateY(88deg)', filter: 'brightness(.2)' }], 1150, 'cubic-bezier(.6,0,.5,1)')]);
  }
  async t_foc(canvi) {
    const cv = nou('<canvas class="t-foc" width="960" height="540"></canvas>'); this.c.append(cv); const x = cv.getContext('2d'), P = []; let viu = true, puja = true; this.api.so('foc', 1.2); const t0 = performance.now(); let t1 = 0;
    const fr = t => { if (!viu) return; const s = (t - t0) / 700, front = puja ? 540 - Math.min(1.35, s) * 640 : 540 - 740, buid = t1 ? (t - t1) / 850 : 0; x.globalCompositeOperation = 'source-over'; x.clearRect(0, 0, 960, 540); const y0 = front, y1 = t1 ? 540 - buid * 800 : 900; const g = x.createLinearGradient(0, y0, 0, y0 + 420); g.addColorStop(0, 'rgba(255,120,20,0)'); g.addColorStop(0.25, '#ff7a1a'); g.addColorStop(0.55, '#a82408'); g.addColorStop(1, '#180402'); x.fillStyle = g; x.fillRect(0, y0, 960, Math.max(0, y1 - y0)); if (t1) { const h = x.createLinearGradient(0, y1 - 160, 0, y1 + 30); h.addColorStop(0, 'rgba(0,0,0,0)'); h.addColorStop(1, '#000'); x.globalCompositeOperation = 'destination-out'; x.fillStyle = h; x.fillRect(0, y1 - 160, 960, 900); } x.globalCompositeOperation = 'lighter'; for (let i = 0; i < 14; i++) P.push({ x: Math.random() * 960, y: (t1 ? y1 : y0) + 60 + Math.random() * 60, r: 40 + Math.random() * 70, v: 1, w: Math.random() * 6 }); for (let i = P.length - 1; i >= 0; i--) { const p = P[i]; p.v -= 0.034; p.y -= 7; p.x += Math.sin(p.w += 0.2) * 2; if (p.v <= 0) { P.splice(i, 1); continue; } const r = p.r * p.v, q = x.createRadialGradient(p.x, p.y, 0, p.x, p.y, r); q.addColorStop(0, `rgba(255,200,90,${p.v * 0.55})`); q.addColorStop(0.5, `rgba(255,90,10,${p.v * 0.3})`); q.addColorStop(1, 'rgba(120,10,0,0)'); x.fillStyle = q; x.fillRect(p.x - r, p.y - r, r * 2, r * 2); } requestAnimationFrame(fr); }; requestAnimationFrame(fr);
    await espera(980); await canvi(); await espera(120); puja = false; t1 = performance.now(); await espera(900); viu = false;
  }
  async t_llum(canvi) {
    const l = nou(`<div class="t-llum"><i></i><b></b></div>`); this.c.append(l); this.api.so('xiu', 1, 1.3); const [i, b] = l.children;
    await Promise.all([an(i, [{ transform: 'scale(0) rotate(0)' }, { transform: 'scale(3.4) rotate(60deg)' }], 700, 'cubic-bezier(.6,0,.9,.5)'), an(b, [{ opacity: 0 }, { opacity: 0, offset: 0.45 }, { opacity: 1 }], 700, 'linear')]); await canvi(); await espera(50); i.remove(); await an(b, [{ opacity: 1, filter: 'blur(0)' }, { opacity: 0, filter: 'blur(20px)' }], 900, 'ease-out');
  }
  async t_fulles(canvi) {
    const c = ['#dcb84a', '#c98a2a', '#8fae3a', '#f0d070']; const d = nou(`<div class="t-fulles"><b></b>${Array.from({ length: 54 }, (_, i) => `<i style="left:${(i * 37) % 104 - 4}%;top:${(i * 53) % 110 - 10}%;background:${c[i % 4]};width:${90 + (i * 29) % 150}px"></i>`).join('')}</div>`); this.c.append(d); this.api.so('xiu', 1, 0.8); const [b, ...f] = d.children;
    await Promise.all([an(b, [{ opacity: 0 }, { opacity: 1 }], 800, 'ease-in'), ...f.map((x, k) => an(x, [{ transform: `translate(-120vw,${-30 + k % 60}vh) rotate(0)` }, { transform: `rotate(${360 + k * 40}deg)` }], 640 + (k * 17) % 260, 'cubic-bezier(.2,.6,.3,1)'))]); await canvi();
    await Promise.all([an(b, [{ opacity: 1 }, { opacity: 0 }], 700, 'ease-out'), ...f.map((x, k) => an(x, [{ transform: `rotate(${360 + k * 40}deg)` }, { transform: `translate(130vw,${20 - k % 50}vh) rotate(${800 + k * 40}deg)` }], 700 + (k * 17) % 260, 'cubic-bezier(.6,0,.8,.4)'))]);
  }
}
