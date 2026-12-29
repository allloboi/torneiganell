// Genera antic/tele.js i antic/tele.css per a teles amb navegador antic. Ús: npm i esbuild && node eines/antic.mjs [carpeta de la web]
import { build, transform } from 'esbuild';
import { readFileSync, writeFileSync, mkdirSync } from 'node:fs';
const D = process.argv[2] || '.'; mkdirSync(`${D}/antic`, { recursive: true });
await build({ stdin: { contents: "import './js/antic.js';import './js/main.js';", resolveDir: D, sourcefile: 'antic-entrada.js' }, bundle: true, format: 'iife', minify: true, target: 'chrome68', outfile: `${D}/antic/tele.js` });
let css = ['base', 'tv', 'presentador'].map(f => readFileSync(`${D}/css/${f}.css`, 'utf8')).join('\n');
css = css.replace(/body:has\(\.(dialeg|regals)\)/g, 'body.te-$1').replace(/font-size:min\([^,]+,(calc\((?:[^()]|\([^()]*\))*\))\)/g, 'font-size:$1');
const caixa = (p, a, b) => (_, v) => { const x = v.trim().split(/\s+(?![^(]*\))/); return `${p}-${a}:${x[0]};${p}-${b}:${x[1] || x[0]}`; };
css = css.replace(/padding-block:([^;}]+)/g, caixa('padding', 'top', 'bottom')).replace(/padding-inline:([^;}]+)/g, caixa('padding', 'left', 'right')).replace(/margin-inline:([^;}]+)/g, caixa('margin', 'left', 'right')).replace(/margin-block:([^;}]+)/g, caixa('margin', 'top', 'bottom'));
// Selectors: desplega :is() i descarta els que porten :has() (només s'usen en mòbils)
const parts = s => { const o = []; let n = 0, a = ''; for (const c of s) { if (c === '(') n++; if (c === ')') n--; if (c === ',' && !n) { o.push(a); a = ''; } else a += c; } return [...o, a]; };
const obri = s => { const i = s.indexOf(':is('); if (i < 0) return [s]; let n = 0, j = i + 3; do { if (s[j] === '(') n++; if (s[j] === ')') n--; j++; } while (n); return parts(s.slice(i + 4, j - 1)).flatMap(x => { x = x.trim(); const pre = s.slice(0, i), post = s.slice(j); return obri(/^[a-z]/i.test(x) && /[^\s>+~,]$/.test(pre) ? pre.replace(/([^\s>+~]*)$/, m => x + m) + post : pre + x + post); }); };
css = css.replace(/\/\*[\s\S]*?\*\//g, '').replace(/([^{};]+)\{/g, (m, s) => /^\s*@/.test(s) || !/:is\(|:has\(/.test(s) ? m : (parts(s).filter(x => !x.includes(':has(')).flatMap(x => obri(x)).join(',') || '.mai') + '{');
css += `
.retrat{height:calc(var(--w)*1.2)}.galeria button{position:relative}.galeria button::before{content:"";display:block;padding-top:120%}.galeria button>*{position:absolute;left:0;top:0;width:100%;height:100%}
.et-p .bt{margin-left:50px!important}
.t-fulles i::before{content:"";display:block;padding-top:210%}.p-inici .comenca{left:0;right:0;width:auto}
`;
const r = await transform(css, { loader: 'css', target: 'chrome68', minify: true }); writeFileSync(`${D}/antic/tele.css`, r.code); console.log('Fet', r.warnings.length, 'avisos', r.warnings.slice(0, 5).map(w => w.text));
