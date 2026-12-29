// Suport per a navegadors antics (LG webOS 5: Chromium 68; webOS 6: Chromium 79). Només es carrega si cal: vegeu index.html i eines/antic.mjs
window.__ANTIC__ = true;
const def = (o, k, v) => { if (!(k in o)) Object.defineProperty(o, k, { value: v, writable: true, configurable: true }); };
def(window, 'globalThis', window); def(window, 'queueMicrotask', f => Promise.resolve().then(f));
def(Array.prototype, 'at', function (i) { return this[i < 0 ? this.length + i : i]; }); def(String.prototype, 'at', Array.prototype.at);
def(Array.prototype, 'flat', function (n = 1) { return this.reduce((a, x) => a.concat(Array.isArray(x) && n > 1 ? x.flat(n - 1) : x), []); }); def(Array.prototype, 'flatMap', function (f, t) { return this.map(f, t).flat(); });
def(Array.prototype, 'findLast', function (f) { for (let i = this.length; i--;) if (f(this[i], i, this)) return this[i]; });
def(Object, 'fromEntries', l => { const o = {}; for (const [k, v] of l) o[k] = v; return o; });
def(String.prototype, 'replaceAll', function (a, b) { return a instanceof RegExp ? this.replace(a, b) : this.split(a).join(typeof b === 'function' ? b(a) : b); });
def(String.prototype, 'matchAll', function* (r) { const x = new RegExp(r.source, r.flags); let m; while ((m = x.exec(this))) { yield m; if (!m[0]) x.lastIndex++; } });
def(window, 'structuredClone', x => JSON.parse(JSON.stringify(x)));
def(Promise, 'allSettled', l => Promise.all([...l].map(p => Promise.resolve(p).then(value => ({ status: 'fulfilled', value }), reason => ({ status: 'rejected', reason })))));
def(Element.prototype, 'replaceChildren', function (...n) { while (this.firstChild) this.firstChild.remove(); this.append(...n); });
def(Element.prototype, 'toggleAttribute', function (a, f = !this.hasAttribute(a)) { if (f) this.setAttribute(a, ''); else this.removeAttribute(a); return f; });
def(Blob.prototype, 'arrayBuffer', function () { return new Response(this).arrayBuffer(); }); def(Blob.prototype, 'text', function () { return new Response(this).text(); });
// Animacions: .finished no existia i els fotogrames parcials fallaven
const mostra = document.documentElement.animate([{ opacity: 1 }, { opacity: 1 }], 1), AP = Object.getPrototypeOf(mostra); mostra.cancel();
if (!('finished' in AP)) Object.defineProperty(AP, 'finished', { configurable: true, get() { return this._fi || (this._fi = new Promise((ok, ko) => { if (this.playState === 'finished') return ok(this); this.addEventListener('finish', () => ok(this)); this.addEventListener('cancel', () => ko(new Error('cancel·lada'))); })); } });
const anima = Element.prototype.animate; Element.prototype.animate = function (k, o) { try { return anima.call(this, k, o); } catch (e) { console.warn('Animació', e.message); return { finished: new Promise(r => setTimeout(r, +(o && o.duration || o) || 0)), cancel() {}, pause() {}, play() {}, finish() {}, addEventListener() {} }; } };
// Pantalla completa amb prefix
const EP = Element.prototype, DP = Document.prototype; if (!EP.requestFullscreen && EP.webkitRequestFullscreen) { EP.requestFullscreen = function () { this.webkitRequestFullscreen(); return Promise.resolve(); }; DP.exitFullscreen = function () { this.webkitExitFullscreen(); return Promise.resolve(); }; Object.defineProperty(DP, 'fullscreenElement', { configurable: true, get() { return this.webkitFullscreenElement; } }); }
// «gap» en flex (Chromium 84): l'espai es fa amb marges
const prova = () => { const d = document.createElement('div'); d.style.cssText = 'display:flex;flex-direction:column;row-gap:1px;position:absolute;visibility:hidden'; d.append(document.createElement('i'), document.createElement('i')); document.documentElement.append(d); const h = d.scrollHeight; d.remove(); return h === 1; };
const engega = () => {
  const b = document.body; const senseGap = !prova(); const LAT = ['marginLeft', 'marginTop'];
  const neteja = f => { if (f._mg) { for (const p of f._mg) f.style[p] = ''; f._mg = null; } };
  const auto = (f, p) => { try { return f.computedStyleMap().get(p === 'marginLeft' ? 'margin-left' : 'margin-top').toString() === 'auto'; } catch (e) { return false; } };
  const espai = el => {
    if (el.nodeType !== 1 || el instanceof SVGElement) return; const c = getComputedStyle(el), flex = /flex$/.test(c.display); if (!flex && !el._gp) return; for (const f of el.children) neteja(f); el._gp = false; if (!flex) return;
    const gx = parseFloat(c.columnGap) || 0, gy = parseFloat(c.rowGap) || 0, col = c.flexDirection.startsWith('column'), g = col ? gy : gx, inv = c.flexDirection.endsWith('reverse'); if (!gx && !gy) return; el._gp = true;
    const fills = [...el.children].filter(f => { const s = getComputedStyle(f); return s.display !== 'none' && s.position !== 'absolute' && s.position !== 'fixed'; }); if (inv) fills.reverse();
    const posa = (f, p, v) => { if (!v || auto(f, p)) return; f.style[p] = (parseFloat(getComputedStyle(f)[p]) || 0) + v + 'px'; (f._mg = f._mg || []).push(p); };
    if (c.flexWrap === 'nowrap') { fills.forEach((f, i) => { if (i) posa(f, col ? LAT[1] : LAT[0], g); }); return; }
    // Amb salt de línia: primer es mira on cau cada fill
    fills.forEach((f, i) => { if (i) posa(f, LAT[0], gx); }); for (let volta = 0; volta < 3; volta++) { let y = null, canvi = false; fills.forEach((f, i) => { const t = f.offsetTop + f.offsetHeight / 2, nova = y === null || t - y > f.offsetHeight / 2; if (nova) { y = t; if (i && f._mg && f._mg.includes('marginLeft')) { f.style.marginLeft = ''; f._mg = f._mg.filter(p => p !== 'marginLeft'); canvi = true; } } }); if (!canvi) break; }
    let y = null, fila = 0; fills.forEach(f => { const t = f.offsetTop + f.offsetHeight / 2; if (y === null || t - y > f.offsetHeight / 2) { if (y !== null) fila++; y = t; } f._fila = fila; }); fills.forEach(f => { if (f._fila) posa(f, LAT[1], gy); });
  };
  const tot = (n, s) => { if (n.nodeType !== 1) return; s.add(n); for (const e of n.querySelectorAll('*')) s.add(e); };
  const classes = () => { b.classList.toggle('te-dialeg', !!b.querySelector('.dialeg')); b.classList.toggle('te-regals', !!b.querySelector('.regals')); };
  const ob = new MutationObserver(l => {
    const s = new Set(); for (const m of l) { if (m.type === 'childList') { s.add(m.target); for (const n of m.addedNodes) if (n.isConnected) tot(n, s); } else { if (m.target.parentElement) s.add(m.target.parentElement); if (m.target === b) continue; tot(m.target, s); } }
    if (l.some(m => m.type === 'childList')) classes(); if (senseGap) for (const e of s) espai(e); ob.takeRecords();
  });
  const mira = () => ob.observe(b, { childList: true, subtree: true, attributes: true, attributeFilter: ['class', 'hidden'] }); mira();
  if (senseGap) { const refa = () => { const s = new Set(); tot(b, s); for (const e of s) espai(e); ob.takeRecords(); }; addEventListener('resize', () => setTimeout(refa, 50)); refa(); if (document.fonts) document.fonts.ready.then(refa); }
};
engega();
