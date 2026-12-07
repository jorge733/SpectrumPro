// Post 4:5 (1080x1350) del «Taller de Creación de Máscaras» en estilo craft: fondo de cartón kraft corrugado,
// papeles recortados de colores de la marca, cinta de enmascarar y una máscara de cartón con los ojos recortados.
// Texto de sitio-web/sitio/contenido.js.  Uso: node post-mascaras/generar-craft.js
const fs = require('fs'), path = require('path'); const { chromium } = require('playwright');
const DIR = __dirname;
const logo = 'data:image/svg+xml;base64,' + fs.readFileSync(path.resolve(DIR, '../sitio-web/assets/logo.svg')).toString('base64');
const AZ = '#30b4e7', RO = '#e55dbe', RJ = '#f6364b', AM = '#f8dd40', VE = '#11b351', TN = '#2b2118';
// textura de papel/cartón como imagen SVG (ruido)
const ruido = (f, o) => `url("data:image/svg+xml,${encodeURIComponent(`<svg xmlns='http://www.w3.org/2000/svg' width='400' height='400'><filter id='n'><feTurbulence type='fractalNoise' baseFrequency='${f}' numOctaves='3' stitchTiles='stitch'/><feColorMatrix values='0 0 0 0 0  0 0 0 0 0  0 0 0 0 0  0 0 0 ${o} 0'/></filter><rect width='400' height='400' filter='url(#n)'/></svg>`)}")`;
const papel = `background-image:${ruido(.9, .18).replace(/"/g, "&quot;")}`;   // dentro de style="…"
// borde rasgado (clip-path con puntas al azar, determinista)
let sem = 7; const rnd = () => (sem = (sem * 9301 + 49297) % 233280) / 233280;
const rasgado = (n = 26, a = 1.4) => {
  const p = []; for (let i = 0; i <= n; i++) p.push(`${(100 * i / n).toFixed(1)}% ${(rnd() * a).toFixed(1)}%`);
  for (let i = n; i >= 0; i--) p.push(`${(100 * i / n).toFixed(1)}% ${(100 - rnd() * a).toFixed(1)}%`);
  return `clip-path:polygon(${p.join(',')})`;
};
const cinta = (x, y, w, rot) => `<div style="position:absolute;left:${x}px;top:${y}px;width:${w}px;height:46px;background:rgba(238,228,196,.82);${papel};transform:rotate(${rot}deg);box-shadow:0 2px 4px rgba(0,0,0,.15);${rasgado(10, 0)};clip-path:polygon(0 8%,3% 50%,0 92%,100% 100%,97% 50%,100% 0)"></div>`;
const tira = (txt, x, y, rot, bg, color, fs) => `<div style="position:absolute;left:${x}px;top:${y}px;transform:rotate(${rot}deg);background:${bg};${papel};color:${color};font-family:'Archivo Black';font-size:${fs}px;line-height:1;padding:14px 26px 18px;box-shadow:0 8px 14px rgba(40,20,0,.35)">${txt}</div>`;
// máscara de cartón tridimensional facetada (papercraft): cada cara se sombrea según su inclinación
const V = { C0: [0, 0, .5], C1: [0, 110, .65], C2: [0, 200, .8], C3: [0, 300, 1], C4: [0, 345, .8], C5: [0, 400, .72], C6: [0, 470, .6],
  R0: [110, 20, .35], R1: [190, 95, 0], R2: [90, 120, .55], R3: [180, 175, .2], R4: [62, 215, .66], R5: [200, 265, 0], R6: [122, 285, .45],
  R7: [45, 322, .72], R8: [168, 372, .1], R9: [78, 410, .52], R10: [108, 452, .32] };
const CARAS = 'C0 R0 R2|C0 R2 C1|R0 R1 R2|R1 R3 R2|C1 R2 C2|R2 R4 C2|R2 R3 R4|R3 R5 R6|R3 R6 R4|R4 R6 R7|C2 R4 C3|R4 R7 C3|C3 R7 C4|R6 R5 R8|R6 R8 R9|R6 R9 R7|R7 R9 C4|C4 R9 C5|R9 R8 R10|R9 R10 C5|C5 R10 C6'.split('|').map(c => c.split(' '));
const pt = (n, lado) => { const [x, y, z] = V[n]; return [x * lado, y, z * 170]; };
const LUZ = (() => { const l = [-.55, -.6, .58], m = Math.hypot(...l); return l.map(v => v / m); })();
let caras = '';
for (const lado of [1, -1]) for (const c of CARAS) {
  const [a, b, d] = c.map(n => pt(n, lado));
  const u = [b[0] - a[0], b[1] - a[1], b[2] - a[2]], v = [d[0] - a[0], d[1] - a[1], d[2] - a[2]];
  let n = [u[1] * v[2] - u[2] * v[1], u[2] * v[0] - u[0] * v[2], u[0] * v[1] - u[1] * v[0]]; if (n[2] < 0) n = n.map(x => -x);
  const m = Math.hypot(...n), k = Math.max(0, (n[0] * LUZ[0] + n[1] * LUZ[1] + n[2] * LUZ[2]) / m);
  const f = .5 + .68 * k, col = [200, 151, 96].map(x => Math.min(255, Math.round(x * f)));
  caras += `<polygon points="${[a, b, d].map(p => p[0] + ',' + p[1]).join(' ')}" fill="rgb(${col})" stroke="rgba(255,236,200,.55)" stroke-width="1.6" stroke-linejoin="round"/>`;
}
const ojo = x => `M${x - 62} 182 L${x - 22} 152 L${x + 34} 158 L${x + 60} 186 L${x + 18} 206 L${x - 34} 202Z`;
const mascara = `<svg width="370" height="434" viewBox="-230 -20 460 540" style="position:absolute;right:44px;top:108px;transform:rotate(6deg);overflow:visible">
<defs>
 <filter id="tex" x="-5%" y="-5%" width="110%" height="110%"><feTurbulence type="fractalNoise" baseFrequency=".9" numOctaves="2" result="t"/>
  <feColorMatrix in="t" values="0 0 0 0 0  0 0 0 0 0  0 0 0 0 0  0 0 0 .22 0" result="tt"/><feComposite in="tt" in2="SourceGraphic" operator="in" result="tx"/>
  <feMerge><feMergeNode in="SourceGraphic"/><feMergeNode in="tx"/></feMerge></filter>
 <filter id="som" x="-20%" y="-20%" width="140%" height="140%"><feDropShadow dx="10" dy="16" stdDeviation="10" flood-color="#2a1500" flood-opacity=".5"/></filter>
 <mask id="ojos" maskUnits="userSpaceOnUse" x="-300" y="-100" width="600" height="700"><rect x="-300" y="-100" width="600" height="700" fill="#fff"/>
  <path d="${ojo(-115)} ${ojo(115).replace(/M(-?\d+)/, 'M$1')}" fill="#000" transform="translate(0 0)"/></mask>
</defs>
<g filter="url(#som)"><g mask="url(#ojos)" filter="url(#tex)">${caras}</g></g>
</svg>`;
const DATOS = [['Fechas', '14 y 21 de diciembre'], ['Horario', 'Lunes · 11:00 a 12:45'], ['Guía', 'Vicente Bernal<br><span style="font-weight:700;font-size:28px">Psicólogo y arteterapeuta</span>'], ['Lugar', 'Providencia']];
const html = `<!DOCTYPE html><html><head><meta charset="utf-8">
<link href="https://fonts.googleapis.com/css2?family=Archivo+Black&family=Permanent+Marker&family=Montserrat:wght@600;700;800&display=block" rel="stylesheet">
<style>*{margin:0;box-sizing:border-box}
body{width:1080px;height:1350px;overflow:hidden;position:relative;font-family:Montserrat,sans-serif;color:${TN};
 background:${ruido(.75, .22)},repeating-linear-gradient(90deg,rgba(90,50,10,.06) 0 9px,rgba(255,240,210,.05) 9px 18px),radial-gradient(circle at 30% 20%,#d3a56d,#b8864e 75%)}
.mk{font-family:'Permanent Marker'}
</style></head><body>
<img src="${logo}" style="position:absolute;left:60px;top:58px;width:120px;filter:brightness(0) invert(1) drop-shadow(0 3px 0 rgba(60,30,0,.35))">
<div class="mk" style="position:absolute;left:220px;top:88px;font-size:36px;color:#fff;transform:rotate(-4deg);text-shadow:0 3px 0 rgba(60,30,0,.35)">Talleres de verano</div>
${tira('TALLER DE', 58, 250, -3, TN, '#fff', 40)}
${tira('Creación', 52, 330, 2, AM, TN, 104)}
${tira('de', 60, 470, -2, '#fff', TN, 80)}
${tira('máscaras', 188, 462, -1.5, RO, '#fff', 96)}
${mascara}
<div class="mk" style="position:absolute;left:62px;top:626px;font-size:44px;color:#fff;transform:rotate(-3deg);text-shadow:0 3px 0 rgba(60,30,0,.35)">✂ Arte Terapia</div>
<div style="position:absolute;left:58px;right:58px;top:700px;background:#fffdf6;${papel};padding:34px 44px 30px;transform:rotate(-1deg);box-shadow:0 10px 20px rgba(40,20,0,.35);${rasgado(30, 1.2)}">
 <p style="font-size:31px;font-weight:700;line-height:1.3">Fomentar la expresión personal, la comunicación y la regulación emocional a través del arteterapia, construyendo y pintando una máscara tridimensional en <b style="background:${AM};padding:0 6px">cartón y papel</b> en un entorno libre de juicios.</p>
</div>
${cinta(440, 682, 180, 3)}
<div style="position:absolute;left:58px;right:58px;top:960px;display:grid;grid-template-columns:1fr 1fr;gap:18px 22px">
${DATOS.map(([e, v], j) => `<div style="background:${[AZ, VE, RJ, '#fff'][j]};${papel};color:${j === 3 ? TN : '#fff'};padding:12px 24px 14px;transform:rotate(${[-1.5, 1.2, 1, -1.2][j]}deg);box-shadow:0 8px 14px rgba(40,20,0,.32)">
 <div class="mk" style="font-size:26px;opacity:.9">${e}</div><div style="font-family:'Archivo Black';font-size:${j === 2 ? 34 : 36}px;line-height:1.08">${v}</div></div>`).join('')}
</div>
<div style="position:absolute;left:0;right:0;bottom:34px;text-align:center"><span style="display:inline-block;background:${TN};${papel};color:${AM};font-family:'Archivo Black';font-size:42px;padding:14px 44px 18px;transform:rotate(-1.5deg);box-shadow:0 8px 14px rgba(40,20,0,.35)">¡Inscríbete! · link en la bio</span></div>
</body></html>`;
(async () => {
  const b = await chromium.launch(); const p = await b.newPage({ viewport: { width: 1080, height: 1350 } });
  await p.setContent(html, { waitUntil: 'networkidle' }); await p.evaluate(() => document.fonts.ready);
  console.log(await p.evaluate(() => [...document.querySelectorAll('body>div')].map(d => Math.round(d.getBoundingClientRect().bottom)).join(' ')));
  await p.screenshot({ path: path.join(DIR, 'post-taller-mascaras-craft.png') }); await b.close();
})();
