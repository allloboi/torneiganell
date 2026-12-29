// Fons cinematogràfic: imatge + mapa de profunditat → càmera 2,5D, boira i llum en temps real (WebGL2)
import { recurs, lim } from '../utils/utils.js';
const FS = `#version 300 es
precision highp float;uniform sampler2D A,AZ,B,BZ;uniform vec2 R;uniform float T,M,D,L,ZA,ZB,FQ;uniform vec2 C;uniform vec4 FA,FB;out vec4 o;
float h(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}
float n(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+vec2(1,1)),f.x),f.y);}
float fb(vec2 p){float s=0.,a=.5;for(int i=0;i<4;i++){s+=a*n(p);p=p*2.03+1.7;a*=.5;}return s;}
vec3 esc(sampler2D I,sampler2D Z,vec2 uv,float zoom,vec4 F){uv=(uv-.5)/zoom+.5;float d=texture(Z,uv).r;vec2 q=uv;for(int i=0;i<3;i++){q=uv+C*(d-.35)*.02;d=texture(Z,q).r;}
 vec3 c=texture(I,q,L).rgb;if(FQ>.5){float far=smoothstep(.75,.1,d)*smoothstep(.98,.35,uv.y)*smoothstep(-.1,.3,uv.y);float g=fb(vec2(uv.x*3.-T*.018,uv.y*5.+T*.006)+fb(uv*4.+T*.02));c=mix(c,F.rgb,far*smoothstep(.35,.85,g)*F.a);}
 return c;}
void main(){vec2 uv=gl_FragCoord.xy/R;float ar=R.x/R.y,ia=16./9.;vec2 s=ar>ia?vec2(1.,ia/ar):vec2(ar/ia,1.);uv=(uv-.5)*s*.955+.5;uv.y=1.-uv.y;
 vec3 a=esc(A,AZ,uv,ZA,FA);if(M>0.){float w=fb(uv*5.+3.);float k=smoothstep(w-.12,w+.12,M*1.24-.12);vec3 b=esc(B,BZ,uv,ZB,FB);a=mix(a,b,k);a+=vec3(1.,.7,.3)*exp(-pow((M*1.24-.12-w)*16.,2.))*.35;}
 vec2 v=gl_FragCoord.xy/R-.5;a*=1.-dot(v,v)*.95;a*=D;o=vec4(a,1.);}`;
const VS = '#version 300 es\nvoid main(){vec2 p=vec2((gl_VertexID<<1)&2,gl_VertexID&2);gl_Position=vec4(p*2.-1.,0,1);}';
const BOIRA = { portada: [0.95, 0.8, 0.68, 0.5], comarca: [0.95, 0.95, 0.85, 0.18], rivendell: [1, 0.88, 0.72, 0.4], moria: [0.35, 0.45, 0.65, 0.3], lothlorien: [1, 0.85, 0.5, 0.35], rohan: [1, 0.92, 0.78, 0.25], gondor: [1, 0.8, 0.72, 0.4], minas: [0.92, 0.95, 1, 0.35], mordor: [0.5, 0.12, 0.05, 0.55], desti: [1, 0.35, 0.08, 0.35], cerimonia: [1, 0.75, 0.4, 0.2] };
const FOC = new Set(['mordor', 'desti', 'moria', 'cerimonia']);
export class Escena {
  constructor(cv) {
    this.cv = cv; this.tex = new Map(); this.act = null; this.seg = null; this.m = 0; this.fosc = 1; this.fT = 1; this.lod = 0; this.lT = 0; this.zoom = 1; this.t0 = performance.now(); this.esc = 1; this.q = 1; this.cam = [0, 0]; this.redu = false;
    const gl = this.gl = cv.getContext('webgl2', { antialias: false, alpha: false, powerPreference: 'high-performance' }); if (!gl) { this.pla(); return; }
    const sh = (t, s) => { const x = gl.createShader(t); gl.shaderSource(x, s); gl.compileShader(x); if (!gl.getShaderParameter(x, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(x)); return x; };
    try { const p = gl.createProgram(); gl.attachShader(p, sh(gl.VERTEX_SHADER, VS)); gl.attachShader(p, sh(gl.FRAGMENT_SHADER, FS)); gl.linkProgram(p); gl.useProgram(p); this.u = {}; for (const k of ['A', 'AZ', 'B', 'BZ', 'R', 'T', 'M', 'D', 'L', 'ZA', 'ZB', 'FQ', 'C', 'FA', 'FB']) this.u[k] = gl.getUniformLocation(p, k); gl.bindVertexArray(gl.createVertexArray());['A', 'AZ', 'B', 'BZ'].forEach((k, i) => gl.uniform1i(this.u[k], i)); } catch (e) { console.warn(e); this.gl = null; this.pla(); }
    cv.addEventListener('webglcontextlost', e => { e.preventDefault(); this.gl = null; this.pla(); if (this.nom) this.canvia(this.nom); });
    this.mida(); addEventListener('resize', () => this.mida());
  }
  pla() { this.div = document.createElement('div'); this.div.className = 'fons-pla'; this.cv.replaceWith(this.div); }
  mida() { if (!this.gl) return; const k = Math.min(1, 1920 / innerWidth) * this.q * Math.min(devicePixelRatio || 1, 1920 / Math.min(1920, innerWidth) || 1); this.cv.width = Math.max(320, Math.round(innerWidth * k)); this.cv.height = Math.max(180, Math.round(innerHeight * k)); }
  carrega(n) {
    if (!this.tex.has(n)) this.tex.set(n, Promise.all([n, n + '-z'].map((f, i) => new Promise((ok, ko) => { const im = new Image(); im.onload = () => im.decode().catch(() => {}).then(() => { const gl = this.gl; if (!gl) return ok(null); const t = gl.createTexture(); gl.activeTexture(gl.TEXTURE4); gl.bindTexture(gl.TEXTURE_2D, t); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, im); if (!i) gl.generateMipmap(gl.TEXTURE_2D); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, i ? gl.LINEAR : gl.LINEAR_MIPMAP_LINEAR); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.MIRRORED_REPEAT); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.MIRRORED_REPEAT); ok(t); }); im.onerror = ko; im.src = recurs(`images/${f}.webp`); }))));
    return this.tex.get(n);
  }
  async canvia(n, ms = 1400) {
    if (this.nom === n && !this.div) return; this.nom = n; if (this.div) { this.div.style.backgroundImage = `url("${recurs(`images/${n}.webp`)}")`; return; }
    const t = await this.carrega(n).catch(() => null); if (!t || this.nom !== n) return; const e = { n, t, z: performance.now() };
    if (!this.act) this.act = e; else { if (this.seg) this.act = this.seg; this.seg = e; this.m = 0; this.vel = 1 / ms; }
  }
  to(fosc = 1, lod = 0) { this.fT = fosc; this.lT = lod; if (this.div) this.div.style.filter = `brightness(${fosc}) blur(${lod * 2}px)`; }
  dibuixa(t, dt) {
    const gl = this.gl; if (!gl || !this.act) return; const k = 1 - Math.exp(-dt / 350); this.fosc += (this.fT - this.fosc) * k; this.lod += (this.lT - this.lod) * k;
    if (this.seg) { this.m += dt * this.vel; if (this.m >= 1) { this.act = this.seg; this.seg = null; this.m = 0; } }
    const s = (t - this.t0) / 1000, r = this.redu ? 0 : 1; const z = e => 1 + r * 0.055 * (1 - Math.cos((t - e.z) / 1000 * 0.06)); const pam = e => FOC.has(e.n) ? 1 + r * 0.05 * (Math.sin(s * 7.1) * Math.sin(s * 3.3) + Math.sin(s * 13) * 0.3) : 1;
    const u = this.u, bind = (i, x) => { gl.activeTexture(gl.TEXTURE0 + i); gl.bindTexture(gl.TEXTURE_2D, x); }, b = this.seg || this.act;
    bind(0, this.act.t[0]); bind(1, this.act.t[1]); bind(2, b.t[0]); bind(3, b.t[1]); gl.viewport(0, 0, this.cv.width, this.cv.height);
    gl.uniform2f(u.R, this.cv.width, this.cv.height); gl.uniform1f(u.T, s); gl.uniform1f(u.M, this.seg ? this.m : 0); gl.uniform1f(u.D, this.fosc * pam(this.act)); gl.uniform1f(u.L, this.lod); gl.uniform1f(u.ZA, z(this.act)); gl.uniform1f(u.ZB, z(b)); gl.uniform1f(u.FQ, this.q > 0.5 && r ? 1 : 0);
    gl.uniform2f(u.C, r * Math.sin(s * 0.19) * 0.9, r * Math.sin(s * 0.13) * 0.4); gl.uniform4fv(u.FA, BOIRA[this.act.n]); gl.uniform4fv(u.FB, BOIRA[b.n]); gl.drawArrays(gl.TRIANGLES, 0, 3);
  }
  qualitat(q) { this.q = lim(q, 0.45, 1); this.mida(); }
}
