// Sistema d'àudio: música amb encreuament, ambients, efectes i fragments
import { recurs, lim } from '../utils/utils.js';
import { BUCLES } from '../data/bucles.js';
import { lligAudio, guardaAudio, esborraAudio, clausAudio } from '../core/persistencia.js';
import { MOMENTS } from '../data/mon.js';
const PECES = Object.fromEntries(MOMENTS.map(([k, , p]) => [k, p]));
const SILENCI = 'data:audio/wav;base64,UklGRiQAAABXQVZFZm10IBAAAAABAAEARKwAAIhYAQACABAAZGF0YQAAAAA=';
const EFECTES = ['espasa', 'cofre', 'recompensa', 'desbloqueig', 'encert', 'error', 'comodi', 'fi', 'podi', 'guanyador', 'redoble', 'tic', 'batec', 'clic', 'porta', 'foc', 'xiu', 'explosio', 'corn', 'fletxa', 'nota0', 'nota1', 'nota2', 'nota3', 'nota4', 'nota5'];
const VOL = { clic: 0.5, tic: 0.5, xiu: 0.6, explosio: 0.55, batec: 0.8, foc: 0.7 };
export class Audio {
  constructor() { this.cfg = { musica: 0.5, efectes: 0.85, mut: false, pausada: false }; this.buf = new Map(); this.propies = new Map(); this.web = new Map(); this.volen = null; this.llest = false; this.lru = []; }
  /** S'ha de cridar des d'un gest de l'usuari (restricció d'autoplay) */
  async engega() {
    try { if (navigator.audioSession) navigator.audioSession.type = 'playback'; } catch { /* només Safari */ } // sona encara que l'iPhone estiga en silenci
    if (!this.ac) {
      const ac = this.ac = new (window.AudioContext || window.webkitAudioContext)({ latencyHint: 'interactive' }), g = v => { const n = ac.createGain(); n.gain.value = v; return n; };
      this.master = g(1); this.lim = ac.createDynamicsCompressor(); this.lim.threshold.value = -8; this.lim.ratio.value = 8; this.master.connect(this.lim).connect(ac.destination);
      this.bMus = g(0); this.bDuck = g(1); this.bPausa = g(1); this.bEf = g(1); this.bAmb = g(0); this.bFrag = g(1);
      this.bMus.connect(this.bDuck).connect(this.bPausa).connect(this.master); this.bEf.connect(this.master); this.bAmb.connect(this.master); this.bFrag.connect(this.master);
      // Dos reproductors reutilitzables, desbloquejats amb el primer toc (cal en iOS)
      this.els = [0, 1].map(() => { const a = document.createElement('audio'); a.preload = 'auto'; a.setAttribute('playsinline', ''); a.src = SILENCI; a.play().catch(() => {}); const gn = g(0); ac.createMediaElementSource(a).connect(gn).connect(this.bMus); return { a, g: gn, torn: 0 }; });
      EFECTES.forEach(e => this.carrega(`sounds/${e}.mp3`).catch(() => {}));
    }
    await this.ac.resume(); this.llest = true; this.ajusta(this.cfg);
    if (this.volen) { const v = this.volen; this.volen = null; this.musica(v); } if (this.volAmb) { const v = this.volAmb; this.volAmb = null; this.ambient(v); }
  }
  /** iOS atura l'àudio en canviar d'aplicació: es reprén amb el primer toc */
  desperta() { if (!this.llest) return; if (this.ac.state !== 'running') this.ac.resume().catch(() => {}); const e = this.act?.el; if (e?.a.paused) e.a.play().catch(() => {}); }
  carrega(p) { if (!this.buf.has(p)) { const pr = fetch(recurs(p)).then(r => { if (!r.ok) throw new Error(p); return r.arrayBuffer(); }).then(b => this.ac.decodeAudioData(b)); pr.catch(() => this.buf.delete(p)); this.buf.set(p, pr); } return this.buf.get(p); }
  bucle(s, k) { s.loop = true; if (BUCLES[k]) { s.loopStart = 0.15; s.loopEnd = 0.15 + BUCLES[k]; } }
  rampa(n, v, s = 0.3) { const t = this.ac.currentTime; n.gain.cancelScheduledValues(t); n.gain.setValueAtTime(n.gain.value, t); n.gain.linearRampToValueAtTime(v, t + s); }
  ajusta(c) {
    this.cfg = { ...c }; if (!this.ac) return;
    this.rampa(this.master, c.mut ? 0 : 1, 0.2); this.rampa(this.bMus, c.musica * 0.62, 0.25); this.rampa(this.bEf, c.efectes, 0.1); this.rampa(this.bFrag, Math.max(0.45, c.musica), 0.1); this.rampa(this.bAmb, c.efectes * 0.2, 0.4); this.rampa(this.bPausa, c.pausada ? 0 : 1, 0.6);
  }
  // ── Música pròpia: fitxers de l'usuari per moment, guardats en IndexedDB ──
  async carregaPropies() {
    if (this.jaPropies) return this.jaPropies;
    return this.jaPropies = (async () => { await this.llistaWeb(); try { for (const k of await clausAudio()) if (String(k).startsWith('mus-')) { const x = await lligAudio(k); if (x?.b) this.propies.set(k.slice(4), { nom: x.nom, tipus: x.tipus, inici: x.inici || 0, url: URL.createObjectURL(new Blob([x.b], { type: x.tipus })) }); } } catch (e) { console.warn('Música pròpia', e); } })();
  }
  /** El presentador ha canviat fitxers des de l'altra finestra */
  async recarregaPropies() { if (!this.llest) { this.jaPropies = null; this.propies.clear(); return; } const v = this.volen, ant = this.propies; this.propies = new Map(); this.jaPropies = null; await this.carregaPropies(); if (this.volen === v && v && (ant.get(v)?.nom !== this.propies.get(v)?.nom || ant.get(v)?.inici !== this.propies.get(v)?.inici)) { this.volen = null; if (this.act?.el) this.act.font = null; this.musica(v, 0.6); } }
  /** Música publicada amb el joc: carpeta musica/ + musica.json (moment → fitxer i segon d'inici) */
  async llistaWeb() {
    if (this.web.size || !location.protocol.startsWith('http')) return;
    try { const r = await fetch('musica/musica.json', { cache: 'no-cache' }); if (!r.ok || !/json/.test(r.headers.get('content-type') || '')) return; const l = await r.json(); for (const [k, v] of Object.entries(l)) { const f = typeof v === 'string' ? v : v?.fitxer; if (PECES[k] && f) this.web.set(k, { nom: f, inici: +v.inici || 0 }); } } catch { /* sense carpeta de música */ }
  }
  /** Baixa el fitxer sencer (Safari no reproduïx bé si el servidor no servix trossos). Si no hi és, sona la peça original. */
  deWeb(k) {
    const x = this.web.get(k); if (!x) return Promise.resolve(null);
    return x.p ||= fetch('musica/' + encodeURIComponent(x.nom)).then(async r => { const t = r.headers.get('content-type') || ''; if (!r.ok || /text|json/.test(t)) { r.body?.cancel(); throw new Error('No hi és'); } x.url = URL.createObjectURL(new Blob([await r.arrayBuffer()], { type: /^(audio|video)/.test(t) ? t : 'audio/mpeg' })); return x; }).catch(() => { this.web.delete(k); return null; });
  }
  async posaPropia(k, f) {
    if (f.size > 40e6) throw new Error('El fitxer és massa gran (màxim 40 MB).');
    const url = URL.createObjectURL(f), ok = await new Promise(r => { const a = document.createElement('audio'); a.preload = 'metadata'; a.onloadedmetadata = () => r(true); a.onerror = () => r(false); setTimeout(() => r(false), 9000); a.src = url; a.load(); });
    if (!ok) { URL.revokeObjectURL(url); throw new Error('Este fitxer no es pot reproduir. Prova amb un mp3 o un m4a sense protecció.'); }
    const tipus = f.type || 'audio/mpeg'; try { await guardaAudio('mus-' + k, { b: await f.arrayBuffer(), tipus, nom: f.name, inici: 0 }); } catch { URL.revokeObjectURL(url); throw new Error('No hi ha espai per a guardar este fitxer.'); }
    this.propies.set(k, { nom: f.name, tipus, inici: 0, url });
  }
  async iniciPropia(k, s) { const x = this.propies.get(k); if (!x) return; x.inici = Math.max(0, s); const d = await lligAudio('mus-' + k); if (d) await guardaAudio('mus-' + k, { ...d, inici: x.inici }); }
  async llevaPropia(k) { this.propies.delete(k); await esborraAudio('mus-' + k); }
  apaga(v, t, fos) { v.g.gain.cancelScheduledValues(t); v.g.gain.setValueAtTime(v.g.gain.value, t); v.g.gain.linearRampToValueAtTime(0, t + fos); if (v.s) v.s.stop(t + fos + 0.1); else { const n = v.n; setTimeout(() => { if (v.el.torn === n) v.el.a.pause(); }, fos * 1000 + 80); } }
  /** Canvia la música amb encreuament. `nom` és un moment (vegeu MOMENTS). Només en sona una. */
  async musica(nom, fos = 2.4) {
    if (this.volen === nom) return; this.volen = nom; if (!this.llest) return; await this.carregaPropies(); if (this.volen !== nom) return;
    const x = nom && (this.propies.get(nom) || await this.deWeb(nom)); if (this.volen !== nom) return; const peca = nom && (PECES[nom] || nom), font = x ? x.url : peca; if (nom && this.act?.font === font) return; // ja està sonant
    let b; if (nom && !x) { try { b = await this.carrega(`music/${peca}.mp3`); } catch { return; } if (this.volen !== nom) return; }
    const t = this.ac.currentTime, vell = this.act; this.act = null; if (vell) this.apaga(vell, t, fos); if (!nom) return; const puja = vell ? fos : 1.2;
    if (x) {
      const el = this.els.find(e => e !== vell?.el) || this.els[0], n = ++el.torn, g = el.g; g.gain.cancelScheduledValues(t); g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(1, t + puja); const a = el.a; a.src = x.url; a.loop = !x.inici; a.onended = () => { if (el.torn === n) { a.currentTime = x.inici || 0; a.play().catch(() => {}); } }; // bucle, tornant al segon triat
      a.onloadedmetadata = () => { if (x.inici && x.inici < a.duration) a.currentTime = x.inici; }; this.act = { el, g, n, font };
      try { await a.play(); } catch (e) { if (el.torn === n && this.volen === nom) { console.warn('No es pot reproduir', e.name); this.propies.delete(nom); this.web.delete(nom); this.act = null; this.volen = null; this.musica(nom, fos); } } return;
    }
    const s = this.ac.createBufferSource(), g = this.ac.createGain(); s.buffer = b; this.bucle(s, `music/${peca}`); g.gain.setValueAtTime(0.0001, t); g.gain.linearRampToValueAtTime(1, t + puja); s.connect(g).connect(this.bMus); s.start(t); s.onended = () => { s.disconnect(); g.disconnect(); }; this.act = { s, g, nom, font };
    this.lru = [peca, ...this.lru.filter(y => y !== peca)]; this.lru.splice(matchMedia('(pointer:coarse)').matches ? 2 : 4).forEach(y => this.buf.delete(`music/${y}.mp3`)); // allibera memòria
  }
  precarrega(nom) { if (this.llest && !this.propies.has(nom) && this.web.has(nom)) { this.deWeb(nom); return; } if (this.llest && this.lru.length < 6 && !this.propies.has(nom)) this.carrega(`music/${PECES[nom] || nom}.mp3`).catch(() => {}); }
  async ambient(nom) {
    if (this.volAmb === nom) return; this.volAmb = nom; if (!this.llest) return; let b; try { b = nom && await this.carrega(`sounds/amb-${nom}.mp3`); } catch { return; } if (this.volAmb !== nom) return;
    const t = this.ac.currentTime; if (this.amb) { this.rampa(this.amb.g, 0, 2); this.amb.s.stop(t + 2.1); this.amb = null; } if (!nom) return;
    const s = this.ac.createBufferSource(), g = this.ac.createGain(); s.buffer = b; this.bucle(s, `sounds/amb-${nom}`); g.gain.value = 0; s.connect(g).connect(this.bAmb); s.start(); this.rampa(g, 1, 2); this.amb = { s, g };
  }
  duck(v, s = 0.4) { if (this.ac) this.rampa(this.bDuck, v, s); }
  async so(nom, vol = 1, rate = 1) {
    if (!this.llest) return; try { const b = await this.carrega(`sounds/${nom}.mp3`), s = this.ac.createBufferSource(), g = this.ac.createGain(); s.buffer = b; s.playbackRate.value = rate; g.gain.value = vol * (VOL[nom] ?? 0.9); s.connect(g).connect(this.bEf); s.start(); s.onended = () => { s.disconnect(); g.disconnect(); }; return s; } catch { /* sense so */ }
  }
  /** Reproduïx un fragment musical (intern o carregat per l'usuari) i abaixa la música de fons */
  async fragment(q, avis) {
    this.pararFragment(); if (!this.llest) return; const t = this.tokF = {}; let b;
    try { if (q.audio) { const a = await lligAudio(q.audio); if (!a) throw new Error('No hi ha àudio'); b = await this.ac.decodeAudioData(a.slice(0)); } else b = await this.carrega(q.fragment.replace(/\.ogg$/, '.mp3')); } catch (e) { console.warn('Fragment', e); avis?.(false, e); return; }
    if (this.tokF !== t) return; this.duck(0, 0.25); const s = this.ac.createBufferSource(), g = this.ac.createGain(), ini = q.audio ? lim(+q.inici || 0, 0, Math.max(0, b.duration - 1)) : 0, d = q.audio ? lim(+q.durada || 5, 1, 15) : b.duration, n = this.ac.currentTime + 0.3;
    s.buffer = b; s.connect(g).connect(this.bFrag); g.gain.setValueAtTime(1, n); if (q.audio) { g.gain.setValueAtTime(1, n + d - 0.25); g.gain.linearRampToValueAtTime(0, n + d); } s.start(n, ini, d); this.frag = s; avis?.(true); s.onended = () => { if (this.frag === s) this.frag = null; avis?.(false); g.disconnect(); };
  }
  pararFragment() { this.tokF = null; if (this.frag) { try { this.frag.stop(); } catch { /* ja parat */ } this.frag = null; } }
}
