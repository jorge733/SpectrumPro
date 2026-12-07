// Post 4:5 (1080x1350) del «Taller de Creación de Máscaras» en estilo craft: fondo de cartón kraft corrugado,
// papeles recortados de colores de la marca, cinta de enmascarar y fotos reales de máscaras hechas en el taller (fotos/).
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
const cinta = (x, y, w, rot) => `<div style="position:absolute;left:${x}px;top:${y}px;width:${w}px;height:46px;background:rgba(238,228,196,.82);${papel};transform:rotate(${rot}deg);z-index:5;box-shadow:0 2px 4px rgba(0,0,0,.15);${rasgado(10, 0)};clip-path:polygon(0 8%,3% 50%,0 92%,100% 100%,97% 50%,100% 0)"></div>`;
const tira = (txt, x, y, rot, bg, color, fs) => `<div style="position:absolute;left:${x}px;top:${y}px;transform:rotate(${rot}deg);background:${bg};${papel};color:${color};font-family:'Archivo Black';font-size:${fs}px;line-height:1;padding:14px 26px 18px;box-shadow:0 8px 14px rgba(40,20,0,.35)">${txt}</div>`;
// fotos reales de máscaras hechas en el taller (fotos/), como fotos impresas pegadas con cinta
const foto = n => 'data:image/jpeg;base64,' + fs.readFileSync(path.join(DIR, 'fotos', n + '.jpg')).toString('base64');
const impresa = (n, x, y, w, h, rot, z) => `<div style="position:absolute;left:${x}px;top:${y}px;width:${w}px;height:${h}px;background:#fbf8f0;padding:12px;transform:rotate(${rot}deg);box-shadow:0 14px 24px rgba(40,20,0,.45);z-index:${z}"><img src="${foto(n)}" style="width:100%;height:100%;object-fit:cover;display:block"></div>`;
const DATOS = [['Fechas', '14 y 21 de diciembre'], ['Horario', 'Lunes · 11:00 a 12:45'], ['Guía · psicólogo y arteterapeuta', 'Vicente Bernal'], ['Lugar', 'Providencia']];
const html = `<!DOCTYPE html><html><head><meta charset="utf-8">
<link href="https://fonts.googleapis.com/css2?family=Archivo+Black&family=Permanent+Marker&family=Montserrat:wght@600;700;800&display=block" rel="stylesheet">
<style>*{margin:0;box-sizing:border-box}
body{width:1080px;height:1350px;overflow:hidden;position:relative;font-family:Montserrat,sans-serif;color:${TN};
 background:${ruido(.75, .22)},repeating-linear-gradient(90deg,rgba(90,50,10,.06) 0 9px,rgba(255,240,210,.05) 9px 18px),radial-gradient(circle at 30% 20%,#d3a56d,#b8864e 75%)}
.mk{font-family:'Permanent Marker'}
</style></head><body>
<img src="${logo}" style="position:absolute;left:60px;top:36px;width:98px;filter:brightness(0) invert(1) drop-shadow(0 3px 0 rgba(60,30,0,.35))">
<div class="mk" style="position:absolute;left:185px;top:58px;font-size:32px;color:#fff;transform:rotate(-4deg);text-shadow:0 3px 0 rgba(60,30,0,.35)">Talleres de verano</div>
${tira('TALLER DE', 60, 160, -3, TN, '#fff', 36)}
${tira('Creación de', 52, 222, 1.5, AM, TN, 88)}
${tira('máscaras', 330, 330, -1.5, RO, '#fff', 88)}
${impresa('mascara-papel-mache', 56, 488, 300, 336, -6, 1)}
${impresa('mascara-blanca', 724, 488, 300, 336, 6, 1)}
${impresa('mascara-pintada', 350, 458, 380, 412, 1.5, 2)}
${cinta(135, 470, 140, -12)}${cinta(805, 470, 140, 10)}${cinta(468, 438, 150, -3)}
<div style="position:absolute;left:58px;right:58px;top:878px;background:#fffdf6;${papel};padding:18px 38px 16px;transform:rotate(-.8deg);box-shadow:0 10px 20px rgba(40,20,0,.35);${rasgado(30, 1.2)}">
 <div class="mk" style="font-size:28px;color:#e0233b;margin-bottom:4px">✂ Arte Terapia</div>
 <p style="font-size:24px;font-weight:700;line-height:1.3">Fomentar la expresión personal, la comunicación y la regulación emocional a través del arteterapia, construyendo y pintando una máscara tridimensional en <b style="background:${AM};padding:0 6px">cartón y papel</b> en un entorno libre de juicios.</p>
</div>
<div style="position:absolute;left:58px;right:58px;top:1100px;display:grid;grid-template-columns:1fr 1fr;gap:10px 18px">
${DATOS.map(([e, v], j) => `<div style="background:${[AZ, VE, RJ, '#fff'][j]};${papel};color:${j === 3 ? TN : '#fff'};padding:6px 20px 8px;transform:rotate(${[-1.2, 1, .8, -1][j]}deg);box-shadow:0 6px 12px rgba(40,20,0,.32)">
 <div class="mk" style="font-size:19px;opacity:.9">${e}</div><div style="font-family:'Archivo Black';font-size:27px;line-height:1.08">${v}</div></div>`).join('')}
</div>
<div style="position:absolute;left:0;right:0;bottom:14px;text-align:center"><span style="display:inline-block;background:${TN};${papel};color:${AM};font-family:'Archivo Black';font-size:36px;padding:10px 40px 14px;transform:rotate(-1.5deg);box-shadow:0 8px 14px rgba(40,20,0,.35)">¡Inscríbete! · link en la bio</span></div>
</body></html>`;
(async () => {
  const b = await chromium.launch(); const p = await b.newPage({ viewport: { width: 1080, height: 1350 } });
  await p.setContent(html, { waitUntil: 'networkidle' }); await p.evaluate(() => document.fonts.ready);
  console.log(await p.evaluate(() => [...document.querySelectorAll('body>div')].map(d => Math.round(d.getBoundingClientRect().bottom)).join(' ')));
  await p.screenshot({ path: path.join(DIR, 'post-taller-mascaras-craft.png') }); await b.close();
})();
