// Anell d'or girant: raymarching d'un tor (WebGL2), amb alternativa SVG
import { recurs } from '../utils/utils.js';
import { G } from '../core/grafics.js';
const FS = `#version 300 es
precision highp float;uniform float T;uniform vec2 R;out vec4 o;
mat3 ry(float a){float c=cos(a),s=sin(a);return mat3(c,0,s,0,1,0,-s,0,c);}mat3 rx(float a){float c=cos(a),s=sin(a);return mat3(1,0,0,0,c,-s,0,s,c);}
float d(vec3 p){float r=length(p.xy)-1.;vec2 q=abs(vec2(r,p.z))-vec2(.018,.13);return length(max(q,0.))+min(max(q.x,q.y),0.)-.075;}
vec3 env(vec3 r){float y=r.y*.5+.5;vec3 c=mix(vec3(.05,.03,.02),vec3(.75,.55,.38),smoothstep(.35,.75,y));c+=vec3(1.7,1.25,.75)*smoothstep(.82,.98,dot(r,normalize(vec3(-.5,.55,.65))));c+=vec3(.9,.55,.3)*smoothstep(.9,1.,dot(r,normalize(vec3(.8,.1,.5))));c+=vec3(.5,.6,.9)*.7*smoothstep(.6,1.,r.y);c+=.35*vec3(1.,.6,.3)*smoothstep(.06,.0,abs(r.y+.1));return c;}
void main(){vec2 u=(gl_FragCoord.xy*2.-R)/R.y;vec3 ro=vec3(0,0,4.4),rd=normalize(vec3(u*1.02,-3.2));mat3 m=rx(.28+.1*sin(T*.4))*ry(T*.55);float t=2.,h=1.;float mn=9.;for(int i=0;i<90;i++){h=d((ro+rd*t)*m);mn=min(mn,h);if(h<.001||t>7.)break;t+=h*.9;}
 vec4 c=vec4(0);if(h<.002){vec3 p=(ro+rd*t)*m;vec2 e=vec2(.0015,0);vec3 n=normalize(vec3(d(p+e.xyy)-d(p-e.xyy),d(p+e.yxy)-d(p-e.yxy),d(p+e.yyx)-d(p-e.yyx)));vec3 nw=m*n;vec3 r=reflect(rd,nw);float f=pow(1.-max(dot(-rd,nw),0.),4.);vec3 g=mix(vec3(1.,.66,.24),vec3(1.,.92,.75),f);vec3 k=env(r)*g*1.35;k=k/(k+.75)*1.55;c=vec4(pow(k,vec3(.8)),1.);}
 else{float g=exp(-mn*9.)*.5;c=vec4(vec3(1.,.62,.2)*g,g*.75);}o=c;}`;
export function creaAnell(cv) {
  if (G.lleu) { const d = document.createElement('div'); d.className = cv.className + ' anell-fluid'; d.innerHTML = `<img src="${recurs('images/anell3d.webp')}" alt="">`; cv.replaceWith(d); return { para() {} }; }
  const gl = cv.getContext('webgl2', { alpha: true, premultipliedAlpha: true, antialias: false });
  const alt = () => { const i = new Image(); i.src = recurs('icons/anell.svg'); i.className = cv.className + ' anell-pla'; cv.replaceWith(i); return { para() {} }; };
  if (!gl) return alt(); const p = gl.createProgram();
  for (const [t, s] of [[gl.VERTEX_SHADER, '#version 300 es\nvoid main(){vec2 p=vec2((gl_VertexID<<1)&2,gl_VertexID&2);gl_Position=vec4(p*2.-1.,0,1);}'], [gl.FRAGMENT_SHADER, FS]]) { const x = gl.createShader(t); gl.shaderSource(x, s); gl.compileShader(x); gl.attachShader(p, x); }
  gl.linkProgram(p); if (!gl.getProgramParameter(p, gl.LINK_STATUS)) return alt(); gl.useProgram(p); gl.bindVertexArray(gl.createVertexArray()); const T = gl.getUniformLocation(p, 'T'), R = gl.getUniformLocation(p, 'R'); let viu = true; const t0 = performance.now();
  const f = t => { if (!viu) return; if (!cv.isConnected && t - t0 > 1000) { gl.getExtension('WEBGL_lose_context')?.loseContext(); return; } gl.viewport(0, 0, cv.width, cv.height); gl.uniform1f(T, (t - t0) / 1000); gl.uniform2f(R, cv.width, cv.height); gl.drawArrays(gl.TRIANGLES, 0, 3); requestAnimationFrame(f); }; requestAnimationFrame(f);
  return { para() { viu = false; gl.getExtension('WEBGL_lose_context')?.loseContext(); } };
}
