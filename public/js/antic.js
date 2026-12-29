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
  // Per lots: primer es llig tot i després s'escriu tot, perquè la tele calcule la pàgina una o dues vegades i no una per element
  const espais = conj => {
    const L = []; for (const el of conj) { if (el.nodeType !== 1 || el instanceof SVGElement || !el.firstElementChild) continue; const c = getComputedStyle(el), flex = c.display === 'flex' || c.display === 'inline-flex'; if (!flex && !el._gp) continue; const gx = flex ? parseFloat(c.columnGap) || 0 : 0, gy = flex ? parseFloat(c.rowGap) || 0 : 0; if (!gx && !gy && !el._gp) continue; L.push({ el, gx, gy, col: c.flexDirection.startsWith('column'), inv: c.flexDirection.endsWith('reverse'), salt: c.flexWrap !== 'nowrap' }); }
    if (!L.length) return; for (const x of L) { for (const f of x.el.children) neteja(f); x.el._gp = !!(x.gx || x.gy); }
    const P = []; for (const x of L) if (x.el._gp) { x.f = []; for (const f of x.el.children) { const s = getComputedStyle(f); if (s.display !== 'none' && s.position !== 'absolute' && s.position !== 'fixed') x.f.push({ f, l: parseFloat(s.marginLeft) || 0, t: parseFloat(s.marginTop) || 0, al: auto(f, 'marginLeft'), at: auto(f, 'marginTop') }); } if (x.inv) x.f.reverse(); P.push(x); }
    const posa = (o, p, v) => { if (!v || (p === 'marginLeft' ? o.al : o.at)) return; o.f.style[p] = (p === 'marginLeft' ? o.l : o.t) + v + 'px'; (o.f._mg = o.f._mg || []).push(p); };
    for (const x of P) x.f.forEach((o, i) => { if (i) { if (x.salt) posa(o, LAT[0], x.gx); else posa(o, x.col ? LAT[1] : LAT[0], x.col ? x.gy : x.gx); } });
    // Amb salt de línia cal mirar on ha caigut cada fill
    const W = P.filter(x => x.salt); if (!W.length) return; const files = x => { let y = null, n = 0; return x.f.map(({ f }) => { const h = f.offsetHeight, t = f.offsetTop + h / 2; if (y === null || t - y > h / 2) { if (y !== null) n++; y = t; } return n; }); };
    for (let v = 0; v < 3; v++) { const R = W.map(files); let canvi = false; W.forEach((x, k) => R[k].forEach((n, i) => { const f = x.f[i].f; if (i && n !== R[k][i - 1] && f._mg && f._mg.includes('marginLeft')) { f.style.marginLeft = ''; f._mg = f._mg.filter(p => p !== 'marginLeft'); canvi = true; } })); if (!canvi) break; }
    const R = W.map(files); W.forEach((x, k) => R[k].forEach((n, i) => { if (n) posa(x.f[i], LAT[1], x.gy); }));
  };
  // Classes que només animen o canvien colors: no afecten l'espaiat
  const NEUTRES = /^(tremola|obert|visible|obri|viatjant|urgent|tensio|suspens|sona|on|cursor|ences|llest|brilla|pant|puja)$/, neutre = m => { const a = new Set((m.oldValue || '').split(/\s+/)), n = new Set((m.target.getAttribute('class') || '').split(/\s+/)); for (const c of a) if (c && !n.has(c) && !NEUTRES.test(c)) return false; for (const c of n) if (c && !a.has(c) && !NEUTRES.test(c)) return false; return true; };
  const tot = (n, s) => { if (n.nodeType !== 1) return; s.add(n); for (const e of n.getElementsByTagName('*')) s.add(e); };
  const classes = () => { b.classList.toggle('te-dialeg', !!b.querySelector('.dialeg')); b.classList.toggle('te-regals', !!b.querySelector('.regals')); };
  const ob = new MutationObserver(l => {
    const s = new Set(); for (const m of l) { if (m.type === 'childList') { s.add(m.target); for (const n of m.addedNodes) if (n.isConnected) tot(n, s); } else { if (m.target === b || m.attributeName === 'class' && neutre(m)) continue; if (m.target.parentElement) s.add(m.target.parentElement); tot(m.target, s); } }
    if (l.some(m => m.type === 'childList')) classes(); if (senseGap && s.size) espais(s); ob.takeRecords();
  });
  const mira = () => ob.observe(b, { childList: true, subtree: true, attributes: true, attributeFilter: ['class', 'hidden'], attributeOldValue: true }); mira();
  if (senseGap) { const refa = () => { const s = new Set(); tot(b, s); espais(s); ob.takeRecords(); }; addEventListener('resize', () => setTimeout(refa, 50)); refa(); if (document.fonts) document.fonts.ready.then(refa); }
};
engega();
