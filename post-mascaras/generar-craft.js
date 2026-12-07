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
// máscara de cartón: piezas superpuestas con textura y sombra
const mascara = `<svg width="330" height="361" viewBox="0 0 430 470" style="position:absolute;right:62px;top:130px;transform:rotate(8deg);overflow:visible">
<defs>
 <filter id="carton" x="-10%" y="-10%" width="120%" height="120%"><feTurbulence type="fractalNoise" baseFrequency=".02 .9" numOctaves="2" result="t"/>
  <feColorMatrix in="t" values="0 0 0 0 0  0 0 0 0 0  0 0 0 0 0  0 0 0 .25 0" result="tt"/><feComposite in="tt" in2="SourceGraphic" operator="in" result="tx"/>
  <feMerge><feMergeNode in="SourceGraphic"/><feMergeNode in="tx"/></feMerge></filter>
 <filter id="som"><feDropShadow dx="8" dy="12" stdDeviation="7" flood-color="#2a1500" flood-opacity=".45"/></filter>
 <mask id="ojos"><rect width="430" height="470" fill="#fff"/>
  <path d="M95 205 Q140 165 185 205 Q140 232 95 205Z M245 205 Q290 165 335 205 Q290 232 245 205Z" fill="#000"/></mask>
</defs>
<g filter="url(#som)"><g mask="url(#ojos)">
 <path d="M60 60 L120 150 L310 150 L370 60 L395 210 Q400 390 215 450 Q30 390 35 210Z" fill="#c4935b" filter="url(#carton)"/>
 <path d="M70 75 L112 140 L82 150Z M360 75 L318 140 L348 150Z" fill="${RO}"/>
 <path d="M215 160 L255 230 L215 300 L175 230Z" fill="${AZ}" filter="url(#carton)"/>
 <path d="M70 180 Q140 140 200 190 L200 235 Q140 255 70 225Z" fill="${AM}" filter="url(#carton)"/>
 <path d="M360 180 Q290 140 230 190 L230 235 Q290 255 360 225Z" fill="${AM}" filter="url(#carton)"/>
 <path d="M90 300 Q150 280 175 320 Q140 360 95 340Z M340 300 Q280 280 255 320 Q290 360 335 340Z" fill="${RJ}" opacity=".9"/>
 <path d="M150 375 Q215 410 280 375" stroke="${TN}" stroke-width="12" fill="none" stroke-linecap="round"/>
</g></g>
<path d="M95 205 Q140 165 185 205 Q140 232 95 205Z M245 205 Q290 165 335 205 Q290 232 245 205Z" fill="none" stroke="#6b4320" stroke-width="5"/>
<path d="M35 215 Q0 205 -20 235 M395 215 Q470 200 495 250" stroke="${RJ}" stroke-width="7" fill="none" stroke-linecap="round"/>
</svg>`;
const DATOS = [['Fechas', '14 y 21 de diciembre'], ['Horario', 'Lunes · 11:00 a 12:45'], ['Guía', 'Vicente Bernal<br><span style="font-weight:700;font-size:28px">Psicólogo y arteterapeuta</span>'], ['Lugar', 'Providencia']];
const html = `<!DOCTYPE html><html><head><meta charset="utf-8">
<link href="https://fonts.googleapis.com/css2?family=Archivo+Black&family=Permanent+Marker&family=Montserrat:wght@600;700;800&display=block" rel="stylesheet">
<style>*{margin:0;box-sizing:border-box}
body{width:1080px;height:1350px;overflow:hidden;position:relative;font-family:Montserrat,sans-serif;color:${TN};
 background:${ruido(.75, .22)},repeating-linear-gradient(90deg,rgba(90,50,10,.06) 0 9px,rgba(255,240,210,.05) 9px 18px),radial-gradient(circle at 30% 20%,#d3a56d,#b8864e 75%)}
.mk{font-family:'Permanent Marker'}
</style></head><body>
<div style="position:absolute;left:52px;top:48px;width:200px;height:120px;background:#fff;${papel};transform:rotate(-3deg);box-shadow:0 6px 12px rgba(40,20,0,.3);display:flex;align-items:center;justify-content:center"><img src="${logo}" style="width:150px"></div>
${cinta(105, 30, 110, -8)}
<div class="mk" style="position:absolute;left:300px;top:70px;font-size:40px;color:#fff;transform:rotate(-4deg);text-shadow:0 3px 0 rgba(60,30,0,.35)">Talleres de verano</div>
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
