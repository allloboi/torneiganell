// Servidor de les partides amb mòbils (Cloudflare Worker + Durable Object).
// No sap res del joc: només connecta la pantalla de la TV amb els mòbils dels jugadors d'una sala.
import { DurableObject } from 'cloudflare:workers';
const CODI = /^[A-Z]{4}$/, ID = /^[a-z0-9]{8,40}$/;

export default {
  async fetch(req, env) {
    const u = new URL(req.url);
    if (u.pathname === '/api/salut') return Response.json({ ok: true, joc: 'torneig-anell' }, { headers: { 'cache-control': 'no-store' } });
    const m = u.pathname.match(/^\/api\/sala\/([A-Z]{4})$/);
    if (m && CODI.test(m[1])) {
      if (req.headers.get('upgrade') !== 'websocket') return new Response('Cal una connexió WebSocket', { status: 426 });
      const o = req.headers.get('origin'); if (o && new URL(o).host !== u.host) return new Response('Origen no permés', { status: 403 });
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
