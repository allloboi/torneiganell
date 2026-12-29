// Servidor de les partides amb mòbils (Cloudflare Worker + Durable Object).
// Sala: connecta la pantalla de la TV amb els mòbils dels jugadors. Admin: PIN, configuració compartida i enllaç entre l'Admin i la TV.
import { DurableObject } from 'cloudflare:workers';
const CODI = /^[A-Z]{4}$/, ID = /^[a-z0-9]{8,40}$/;

export default {
  async fetch(req, env) {
    const u = new URL(req.url);
    if (u.pathname === '/api/salut') return Response.json({ ok: true, joc: 'torneig-anell' }, { headers: { 'cache-control': 'no-store' } });
    const ws = req.headers.get('upgrade') === 'websocket', o = req.headers.get('origin'), admin = () => env.ADMIN.get(env.ADMIN.idFromName('admin'));
    if (u.pathname === '/api/config' || u.pathname.startsWith('/api/admin')) {
      if ((ws || req.method !== 'GET') && (!o || new URL(o).host !== u.host)) return new Response('Origen no permés', { status: 403 });
      return admin().fetch(req);
    }
    const m = u.pathname.match(/^\/api\/sala\/([A-Z]{4})$/);
    if (m && CODI.test(m[1])) {
      if (!ws) return new Response('Cal una connexió WebSocket', { status: 426 });
      if (o && new URL(o).host !== u.host) return new Response('Origen no permés', { status: 403 });
      if (u.searchParams.get('rol') === 'tv' && !await admin().valida(req.headers.get('cookie'))) return new Response('Cal el PIN', { status: 401 });
      return env.SALES.get(env.SALES.idFromName(m[1])).fetch(req);
    }
    if (u.pathname.startsWith('/api/')) return new Response('No trobat', { status: 404 });
    return env.ASSETS.fetch(req);
  },
};

const MAX_MOBILS = 8, VIDA = 12 * 3600e3;
export class Sala extends DurableObject {
  constructor(ctx, env) { super(ctx, env); ctx.setWebSocketAutoResponse(new WebSocketRequestResponsePair('ping', 'pong')); }
  async fetch(req) {
    const u = new URL(req.url), rol = u.searchParams.get('rol'), id = u.searchParams.get('id') || '', [client, ws] = Object.values(new WebSocketPair()), clau = await this.ctx.storage.get('clau');
    let error = !ID.test(id) ? 'id' : null;
    if (!error && rol === 'tv') { if (clau && clau !== id) error = 'ocupada'; else if (!clau) await this.ctx.storage.put('clau', id); }
    else if (!error) { if (!clau) error = 'no-existix'; else { const ids = new Set(this.ctx.getWebSockets('j').map(w => w.deserializeAttachment()?.id)); if (!ids.has(id) && ids.size >= MAX_MOBILS) error = 'plena'; } }
    if (error) { ws.accept(); ws.send(JSON.stringify({ t: 'error', d: error })); ws.close(4004, error); return new Response(null, { status: 101, webSocket: client }); }
    const et = rol === 'tv' ? 'tv' : 'id:' + id; for (const v of this.ctx.getWebSockets(et)) { v.serializeAttachment({ ...v.deserializeAttachment(), vell: true }); v.close(4001, 'substituida'); }
    this.ctx.acceptWebSocket(ws, rol === 'tv' ? ['tv'] : ['j', et]); ws.serializeAttachment({ rol: rol === 'tv' ? 'tv' : 'j', id, n: 0, t: Date.now() });
    await this.ctx.storage.setAlarm(Date.now() + VIDA);
    if (rol === 'tv') { ws.send(JSON.stringify({ t: 'presents', d: this.vius('j').map(w => w.deserializeAttachment().id) })); this.difon('j', { t: 'tv', d: true }); }
    else { ws.send(JSON.stringify({ t: 'tv', d: this.vius('tv').length > 0 })); this.difon('tv', { t: 'entra', de: id }); }
    return new Response(null, { status: 101, webSocket: client });
  }
  vius(e) { return this.ctx.getWebSockets(e).filter(w => w.readyState === 1 && !w.deserializeAttachment()?.vell); }
  difon(e, m) { const s = JSON.stringify(m); for (const w of this.vius(e)) try { w.send(s); } catch { /* tancant-se */ } }
  webSocketMessage(ws, s) {
    const a = ws.deserializeAttachment(); if (!a || a.vell || typeof s !== 'string') return;
    if (a.rol === 'j') { // límit de mida i de freqüència
      if (s.length > 4096) return; const t = Date.now(); if (t - a.t > 1000) { a.t = t; a.n = 0; } if (++a.n > 40) return; ws.serializeAttachment(a);
      let m; try { m = JSON.parse(s); } catch { return; } this.difon('tv', { t: 'msg', de: a.id, d: m });
    } else { if (s.length > 200000) return; let m; try { m = JSON.parse(s); } catch { return; } this.difon(m.a ? 'id:' + m.a : 'j', { t: m.t, d: m.d }); }
  }
  webSocketClose(ws, codi) { this.ix(ws); try { ws.close(codi === 1005 || codi === 1006 ? 1000 : codi); } catch { /* ja tancat */ } }
  webSocketError(ws) { this.ix(ws); }
  ix(ws) { const a = ws.deserializeAttachment(); if (!a || a.vell) return; if (a.rol === 'tv') this.difon('j', { t: 'tv', d: false }); else this.difon('tv', { t: 'ix', de: a.id }); }
  async alarm() { if (this.vius('tv').length) return this.ctx.storage.setAlarm(Date.now() + VIDA); for (const w of this.ctx.getWebSockets()) w.close(1000, 'caducada'); await this.ctx.storage.deleteAll(); }
}

// ── Administració ──
const DIES = 30, GALETA = 'anell', json = (x, status = 200, h = {}) => Response.json(x, { status, headers: { 'cache-control': 'no-store', ...h } });
const hex = b => [...new Uint8Array(b)].map(x => x.toString(16).padStart(2, '0')).join(''), atzar = () => hex(crypto.getRandomValues(new Uint8Array(24)));
const resum = async (pin, sal) => hex(await crypto.subtle.deriveBits({ name: 'PBKDF2', hash: 'SHA-256', salt: new TextEncoder().encode(sal), iterations: 50000 }, await crypto.subtle.importKey('raw', new TextEncoder().encode(pin), 'PBKDF2', false, ['deriveBits']), 256));
export class Admin extends DurableObject {
  constructor(ctx, env) { super(ctx, env); ctx.setWebSocketAutoResponse(new WebSocketRequestResponsePair('ping', 'pong')); }
  /** El PIN guardat. Si es canvia REINICIA_PIN en wrangler.jsonc, el vell deixa de valdre. */
  async pin() { const p = await this.ctx.storage.get('pin'); return p && p.r === String(this.env.REINICIA_PIN ?? '') ? p : null; }
  async valida(galetes) {
    const t = (galetes || '').match(new RegExp(`(?:^|;\\s*)${GALETA}=([a-f0-9]{48})`))?.[1]; if (!t) return false;
    const s = await this.ctx.storage.get('s:' + t), p = await this.pin(); return !!(s && p && s.sal === p.sal && s.fi > Date.now());
  }
  async sessio(sal, u) {
    for (const [k, s] of await this.ctx.storage.list({ prefix: 's:' })) if (s.fi < Date.now() || s.sal !== sal) await this.ctx.storage.delete(k);
    const t = atzar(); await this.ctx.storage.put('s:' + t, { sal, fi: Date.now() + DIES * 864e5 });
    return { 'set-cookie': `${GALETA}=${t}; Path=/api; HttpOnly; SameSite=Strict; Max-Age=${DIES * 86400}${u.protocol === 'https:' ? '; Secure' : ''}` };
  }
  async fetch(req) {
    const u = new URL(req.url), r = u.pathname, dins = await this.valida(req.headers.get('cookie'));
    if (r === '/api/admin' && req.method === 'GET') return json({ pin: !!await this.pin(), dins });
    if (r === '/api/admin/entra' && req.method === 'POST') {
      const d = await req.json().catch(() => ({})), v = String(d.pin ?? ''); if (!/^\d{4}$/.test(v)) return json({ error: 'El PIN té quatre xifres.' }, 400);
      const p = await this.pin();
      if (!p) { if (!d.nou) return json({ error: 'Encara no hi ha PIN.', nou: true }, 409); const sal = atzar(); await this.ctx.storage.put('pin', { sal, h: await resum(v, sal), r: String(this.env.REINICIA_PIN ?? '') }); await this.ctx.storage.delete('err'); return json({ ok: true }, 200, await this.sessio(sal, u)); }
      const e = await this.ctx.storage.get('err') || { n: 0, fins: 0 }; if (e.fins > Date.now()) return json({ error: `Massa intents. Espera ${Math.ceil((e.fins - Date.now()) / 1000)} segons.` }, 429);
      if (await resum(v, p.sal) !== p.h) { e.n++; if (e.n >= 5) e.fins = Date.now() + Math.min(900, 30 * 2 ** (e.n - 5)) * 1000; await this.ctx.storage.put('err', e); return json({ error: 'PIN incorrecte.' }, 403); }
      await this.ctx.storage.delete('err'); return json({ ok: true }, 200, await this.sessio(p.sal, u));
    }
    if (!dins) return json({ error: 'Cal el PIN.' }, 401);
    if (r === '/api/admin/pin' && req.method === 'POST') { const d = await req.json().catch(() => ({})), v = String(d.pin ?? ''); if (!/^\d{4}$/.test(v)) return json({ error: 'El PIN té quatre xifres.' }, 400); const sal = atzar(); await this.ctx.storage.put('pin', { sal, h: await resum(v, sal), r: String(this.env.REINICIA_PIN ?? '') }); return json({ ok: true }, 200, await this.sessio(sal, u)); }
    if (r === '/api/config' && req.method === 'GET') return json({ cfg: await this.ctx.storage.get('cfg') ?? null, banc: await this.ctx.storage.get('banc') ?? null });
    if (r === '/api/config' && req.method === 'PUT') {
      const s = await req.text(); if (s.length > 1.5e6) return json({ error: 'Massa gran.' }, 413); let d; try { d = JSON.parse(s); } catch { return json({ error: 'Format incorrecte.' }, 400); }
      if (d.cfg && typeof d.cfg === 'object') await this.ctx.storage.put('cfg', d.cfg); if (d.banc === null) await this.ctx.storage.delete('banc'); else if (Array.isArray(d.banc)) await this.ctx.storage.put('banc', d.banc); return json({ ok: true });
    }
    if (r === '/api/admin/ws' && req.headers.get('upgrade') === 'websocket') {
      const rol = u.searchParams.get('rol') === 'tv' ? 'tv' : 'admin', [client, ws] = Object.values(new WebSocketPair()); this.ctx.acceptWebSocket(ws, [rol]); this.recompte(); return new Response(null, { status: 101, webSocket: client });
    }
    return json({ error: 'No trobat' }, 404);
  }
  vius(e, menys) { return this.ctx.getWebSockets(e).filter(w => w !== menys && w.readyState === 1); }
  recompte(menys) { for (const [a, b] of [['tv', 'admin'], ['admin', 'tv']]) { const s = JSON.stringify({ t: 'altres', d: this.vius(b, menys).length }); for (const w of this.vius(a, menys)) try { w.send(s); } catch { /* tancant-se */ } } }
  webSocketMessage(ws, s) { if (typeof s !== 'string' || s.length > 1e6) return; for (const w of this.vius(this.ctx.getTags(ws)[0] === 'tv' ? 'admin' : 'tv')) try { w.send(s); } catch { /* tancant-se */ } }
  webSocketClose(ws, codi) { this.recompte(ws); try { ws.close(codi === 1005 || codi === 1006 ? 1000 : codi); } catch { /* ja tancat */ } }
  webSocketError(ws) { this.recompte(ws); }
}
